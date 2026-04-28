import os
import json
import logging
import pandas as pd
import joblib
import numpy as np
from google.cloud import storage
from sklearn.metrics import accuracy_score
from fairlearn.metrics import demographic_parity_difference, equalized_odds_difference, selection_rate
from groq import Groq
from dotenv import load_dotenv
from sklearn.neighbors import NearestNeighbors

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def download_blob(bucket_name, source_blob_name, destination_file_name):
    storage_client = storage.Client()
    bucket = storage_client.bucket(bucket_name)
    blob = bucket.blob(source_blob_name)
    blob.download_to_filename(destination_file_name)
    logger.info(f"Downloaded {source_blob_name} to {destination_file_name}.")

def upload_blob(bucket_name, source_file_name, destination_blob_name):
    storage_client = storage.Client()
    bucket = storage_client.bucket(bucket_name)
    blob = bucket.blob(destination_blob_name)
    blob.upload_from_filename(source_file_name)
    logger.info(f"Uploaded {source_file_name} to {destination_blob_name}.")

def detect_proxy_bias(data, protected_cols, threshold=0.7):
    proxy_warnings = []
    numeric_data = data.select_dtypes(include=[np.number])
    if numeric_data.empty:
        return proxy_warnings
    
    corr_matrix = numeric_data.corr().abs()
    for prot_col in protected_cols:
        if prot_col in corr_matrix.columns:
            correlations = corr_matrix[prot_col].drop(labels=[prot_col])
            high_corr = correlations[correlations > threshold]
            for feature, val in high_corr.items():
                if feature not in protected_cols:
                    proxy_warnings.append({"protected_attribute": prot_col, "proxy_feature": feature, "correlation": float(val)})
    return proxy_warnings

def calculate_sample_bias(data, protected_cols, threshold=0.05):
    sample_warnings = []
    for col in protected_cols:
        if col in data.columns:
            counts = data[col].value_counts(normalize=True)
            under_rep = counts[counts < threshold]
            for group, prop in under_rep.items():
                sample_warnings.append({"attribute": col, "group": str(group), "proportion": float(prop)})
    return sample_warnings

def check_calibration(y_true, y_prob, group_data):
    calibration_info = {}
    try:
        groups = np.unique(group_data)
        for g in groups:
            mask = (group_data == g)
            if sum(mask) > 0:
                avg_pred = np.mean(y_prob[mask])
                actual_prev = np.mean(y_true[mask])
                calibration_info[str(g)] = {
                    "avg_predicted_prob": float(avg_pred), 
                    "actual_prevalence": float(actual_prev), 
                    "diff": float(abs(avg_pred - actual_prev))
                }
    except Exception as e:
        logger.warning(f"Calibration check failed: {e}")
    return calibration_info

def calculate_individual_fairness(X_scaled, y_pred, k=5):
    """Measure prediction consistency between neighbors"""
    try:
        knn = NearestNeighbors(n_neighbors=k+1)
        knn.fit(X_scaled)
        distances, indices = knn.kneighbors(X_scaled)
        
        consistency = 0
        for i in range(len(y_pred)):
            neighbor_preds = y_pred[indices[i, 1:]] # exclude self
            consistency += np.sum(neighbor_preds == y_pred[i])
            
        final_score = consistency / (len(y_pred) * k)
        return float(final_score)
    except Exception as e:
        logger.warning(f"Individual fairness check failed: {e}")
        return None

def generate_ai_insights(report_data):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return "AI Summary unavailable (No API Key)."
    
    try:
        # Prune data for AI context (it doesn't need every single age group count)
        pruned_data = {
            "metrics": report_data.get("metrics"),
            "feature_importance": report_data.get("feature_importance"),
            "fairlearn_summary": {},
            "custom_checks_summary": {}
        }
        
        for k, v in report_data.get("fairlearn", {}).items():
            pruned_data["fairlearn_summary"][k] = {
                "dp_diff": v.get("demographic_parity_difference"),
                "di_ratio": v.get("disparate_impact_ratio"),
                "groups": list(v.get("selection_rates", {}).keys())[:10] # just sample first 10
            }
            
        client = Groq(api_key=api_key)
        prompt = f"""As an AI Fairness Auditor, analyze the following model bias summary report:
{json.dumps(pruned_data, indent=2)}

Provide a concise summary (max 200 words) identifying the most critical bias risks (Demographic Parity, Disparate Impact, etc.). 
Use bullet points for key findings and provide a final 'Fairness Verdict' (Low Risk, Medium Risk, High Risk)."""

        response = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama3-70b-8192",
            temperature=0.3
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"AI insight generation failed: {e}")
        return "Failed to generate AI insights due to payload or API error."

def parse_gcs_uri(gcs_uri):
    if gcs_uri.startswith("gs://"):
        gcs_uri = gcs_uri[5:]
    parts = gcs_uri.split("/", 1)
    return parts[0], parts[1] if len(parts) > 1 else ""

def detect_protected_attributes_with_groq(df, domain):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        logger.warning("GROQ_API_KEY not found. Cannot automatically detect protected attributes.")
        return []
        
    try:
        client = Groq(api_key=api_key)
        columns = df.columns.tolist()
        sample_data = df.head(3).to_dict(orient="records")
        
        prompt = f"""You are an AI fairness expert. 
Domain: {domain}
Columns in the dataset: {columns}
Sample Data:
{sample_data}

Identify which columns represent "protected attributes" (e.g., race, gender, age, religion). 
Return ONLY a JSON array of column names that are protected attributes. Example: ["gender", "race"]. If none, return []."""

        response = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-70b-versatile",
            temperature=0.1
        )
        content = response.choices[0].message.content.strip()
        
        if content.startswith("```json"):
            content = content.replace("```json", "", 1)
        if content.endswith("```"):
            content = content[:-3]
            
        detected = json.loads(content.strip())
        logger.info(f"Groq API detected protected attributes: {detected}")
        
        if isinstance(detected, list):
            return [col for col in detected if col in df.columns]
        return []
    except Exception as e:
        logger.error(f"Failed to detect protected attributes using Groq: {e}")
        return []

def main():
    # 1. Dynamic Environment extraction
    # The Vertex AI Custom Job should be invoked with these environment variables
    # e.g., gs://bucket/uid/data/data.csv and gs://bucket/uid/model/model.pkl
    data_gcs_uri = os.getenv("INPUT_DATA_PATH", "")
    model_gcs_uri = os.getenv("INPUT_MODEL_PATH", "")
    scaler_gcs_uri = os.getenv("INPUT_SCALER_PATH", "")
    output_gcs_path = os.getenv("OUTPUT_DATA_PATH", "")
    
    # Metadata passed dynamically
    target_col = os.getenv("TARGET_COLUMN", "label")
    domain = os.getenv("DOMAIN", "General")
    protected_attributes_str = os.getenv("PROTECTED_ATTRIBUTES", "[]")
    
    try:
        protected_attributes = json.loads(protected_attributes_str)
        # Handle if it was passed as a list of dicts: [{"id": "1", "name": "gender"}]
        if protected_attributes and isinstance(protected_attributes[0], dict):
            protected_attributes = [attr.get("name", "") for attr in protected_attributes]
    except json.JSONDecodeError:
        logger.error("Failed to parse PROTECTED_ATTRIBUTES JSON. Using empty list.")
        protected_attributes = []
    
    if not data_gcs_uri or not model_gcs_uri:
        logger.error("Missing INPUT_DATA_PATH or INPUT_MODEL_PATH.")
        return
        
    logger.info(f"Starting pipeline dynamically.")
    logger.info(f"Data: {data_gcs_uri}")
    logger.info(f"Model: {model_gcs_uri}")
    logger.info(f"Target Column: {target_col}")
    logger.info(f"Protected Attributes: {protected_attributes}")
    
    # --- 2. Dynamic Download & Auto-Discovery ---
    try:
        # 2a. Download Data
        if data_gcs_uri.startswith("gs://"):
            data_bucket, data_blob = parse_gcs_uri(data_gcs_uri)
            download_blob(data_bucket, data_blob, local_data_path)
            
            # Auto-discovery of Scaler or Model if paths aren't provided
            if not model_gcs_uri or not scaler_gcs_uri:
                prefix = "/".join(data_blob.split("/")[:-1])
                logger.info(f"Searching for related files in GCS prefix: {prefix}")
                storage_client = storage.Client()
                blobs = storage_client.list_blobs(data_bucket, prefix=prefix)
                for b in blobs:
                    if b.name.endswith(".pkl"):
                        if "scaler" in b.name.lower() and not scaler_gcs_uri:
                            logger.info(f"Auto-discovered scaler: gs://{data_bucket}/{b.name}")
                            download_blob(data_bucket, b.name, local_scaler_path)
                            scaler_gcs_uri = f"gs://{data_bucket}/{b.name}"
                        elif ("model" in b.name.lower() or "logistic" in b.name.lower()) and not model_gcs_uri:
                            logger.info(f"Auto-discovered model: gs://{data_bucket}/{b.name}")
                            download_blob(data_bucket, b.name, local_model_path)
                            model_gcs_uri = f"gs://{data_bucket}/{b.name}"
        else:
            local_data_path = data_gcs_uri
            
        # 2b. Download Model (if not auto-discovered)
        if model_gcs_uri and model_gcs_uri.startswith("gs://") and not os.path.exists(local_model_path):
            model_bucket, model_blob = parse_gcs_uri(model_gcs_uri)
            download_blob(model_bucket, model_blob, local_model_path)
        elif model_gcs_uri and not model_gcs_uri.startswith("gs://"):
            local_model_path = model_gcs_uri
            
        # 2c. Download Scaler (if not auto-discovered)
        if scaler_gcs_uri and scaler_gcs_uri.startswith("gs://") and not os.path.exists(local_scaler_path):
            scaler_bucket, scaler_blob = parse_gcs_uri(scaler_gcs_uri)
            download_blob(scaler_bucket, scaler_blob, local_scaler_path)
        elif scaler_gcs_uri and not scaler_gcs_uri.startswith("gs://"):
            local_scaler_path = scaler_gcs_uri
    except Exception as e:
        logger.error(f"Failed to download input files: {e}")
        return

    # --- 3. Dynamic Model & Data Ingestion ---
    scaler = None
    try:
        df = pd.read_csv(local_data_path)
        model = joblib.load(local_model_path)
        logger.info(f"Successfully loaded dataset with shape {df.shape} and model.")
        if os.path.exists(local_scaler_path):
            scaler = joblib.load(local_scaler_path)
            logger.info("Successfully loaded optional scaler.")
    except Exception as e:
        logger.error(f"Failed to load dataset or model locally: {e}")
        return

    if target_col not in df.columns:
        logger.error(f"Target column '{target_col}' not found in dataset columns: {df.columns.tolist()}")
        return
        
    # Groq API integration to fetch protected attributes if missing or requested
    if not protected_attributes:
        logger.info(f"No protected attributes provided. Triggering Groq API for automatic detection in domain: {domain}")
        protected_attributes = detect_protected_attributes_with_groq(df, domain)
        
    # Auto-Target Discovery
    if not target_col or target_col not in df.columns:
        possible_targets = ["Purchased", "purchased", "target", "Target", "Label", "label", "y", "outcome"]
        found = False
        for pt in possible_targets:
            if pt in df.columns:
                logger.info(f"Auto-Repair: Target column not specified or missing. Found '{pt}' in dataset.")
                target_col = pt
                found = True
                break
        if not found:
            # Fallback to the last column
            target_col = df.columns[-1]
            logger.info(f"Auto-Repair: Target column could not be found. Defaulting to last column: '{target_col}'")
    
    y_true = df[target_col]
    X = df.drop(columns=[target_col])
    
    # Run dynamic predictions
    logger.info("Executing model predictions...")
    try:
        X_to_predict = X.copy()
        
        # Feature selection alignment (handle model expecting fewer features than dataset provides natively)
        n_expected = getattr(scaler, "n_features_in_", getattr(model, "n_features_in_", None))
        feature_names = getattr(scaler, "feature_names_in_", getattr(model, "feature_names_in_", None))

        if feature_names is not None:
            X_to_predict = X_to_predict[feature_names]
        elif n_expected is not None and len(X_to_predict.columns) > n_expected:
            logger.info(f"Mismatch: Dataset has {len(X_to_predict.columns)} features but model expects {n_expected}.")
            for id_col in ["User ID", "id", "ID", "UserId"]:
                if id_col in X_to_predict.columns:
                    X_to_predict = X_to_predict.drop(columns=[id_col])
                    
            if len(X_to_predict.columns) > n_expected:
                numeric_cols = X_to_predict.select_dtypes(include=[np.number]).columns
                if len(numeric_cols) == n_expected:
                    X_to_predict = X_to_predict[numeric_cols]
                else:
                    X_to_predict = X_to_predict.iloc[:, -n_expected:]
                    
        logger.info(f"Aligned prediction features: {X_to_predict.columns.tolist()}")
        
        from sklearn.preprocessing import LabelEncoder
        for c in X_to_predict.select_dtypes(include=['object', 'category', 'string']).columns:
            try:
                X_to_predict[c] = LabelEncoder().fit_transform(X_to_predict[c].astype(str))
            except Exception as e:
                logger.warning(f"Failed to auto-encode {c}: {e}")
                
        if scaler is not None:
            logger.info("Applying scaler transformation to features.")
            transformed = scaler.transform(X_to_predict)
            X_to_predict = pd.DataFrame(transformed, columns=X_to_predict.columns, index=X_to_predict.index)
            
        y_pred = model.predict(X_to_predict)
        if hasattr(model, "predict_proba"):
            y_prob = model.predict_proba(X_to_predict)
            if y_prob.ndim == 2:
                y_prob = y_prob[:, 1]
        else:
            y_prob = y_pred # Fallback if model lacks probabilities
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        return

    # --- 4. Bias Detection Engine ---
    logger.info("Running Fairlearn & Custom Bias Verification Checks...")
    results = {
        "metrics": {},
        "feature_importance": {},
        "fairlearn": {},
        "custom_checks": {},
        "ai_insights": ""
    }
    
    # Feature Importance for Logistic Regression
    if hasattr(model, "coef_"):
        try:
            logger.info("Extracting feature importance (coefficients)...")
            coeffs = model.coef_[0]
            feature_imp = {X_to_predict.columns[i]: float(coeffs[i]) for i in range(len(coeffs)) if i < len(X_to_predict.columns)}
            results["feature_importance"] = dict(sorted(feature_imp.items(), key=lambda item: abs(item[1]), reverse=True))
        except Exception as e:
            logger.warning(f"Could not extract coefficients: {e}")
    
    # Label alignment for Fairlearn (needs numeric labels in same space)
    from sklearn.preprocessing import LabelEncoder
    y_true_enc = pd.Series(y_true).copy()
    y_pred_enc = pd.Series(y_pred).copy()
    
    # Force Binary {0, 1} for Fairlearn metrics (Disparate Impact, etc.)
    # We map the most frequent label in y_true to 0 and all others to 1
    classes = sorted(y_true_enc.unique())
    if len(classes) >= 2:
        # If true labels are already 0, 1, keep them. Otherwise map.
        if set(classes) != {0, 1}:
            y_true_enc = y_true_enc.apply(lambda x: 1 if x == classes[1] else 0)
    else:
        y_true_enc = y_true_enc.apply(lambda x: 0)

    # Map predictions to the same binary space if possible
    # Special handling: if predictions are strings and labels were 0/1
    # we check if any prediction string matches "1", "True", "Positive", etc.
    pred_classes = y_pred_enc.unique()
    if len(pred_classes) >= 2:
        y_pred_enc = y_pred_enc.apply(lambda x: 1 if str(x) in [str(classes[1]), "1", "1.0", "True", "Positive"] else 0)
    else:
        # If model only predicted ONE thing, check if it matches the positive class
        pos_val = str(classes[1]) if len(classes) > 1 else "1"
        y_pred_enc = y_pred_enc.apply(lambda x: 1 if str(x) == pos_val else 0)
    
    try:
        results["metrics"]["accuracy"] = float(accuracy_score(y_true_enc, y_pred_enc))
    except Exception as e:
        logger.warning(f"Accuracy calculation failed: {e}")
        
    valid_protected = [col for col in protected_attributes if col in df.columns]
    
    # Individual Fairness (use scaled features if available)
    results["custom_checks"]["individual_fairness_consistency"] = calculate_individual_fairness(X_to_predict, y_pred_enc)
    
    for col in valid_protected:
        try:
            # Fairlearn Difference metrics
            dp_diff = demographic_parity_difference(y_true_enc, y_pred_enc, sensitive_features=df[col])
            eo_diff = equalized_odds_difference(y_true_enc, y_pred_enc, sensitive_features=df[col])
            
            # Selection Rates and Disparate Impact
            sr_overall = selection_rate(y_true_enc, y_pred_enc)
            
            # Group selection rates to find Disparate Impact
            group_sr = df.groupby(col).apply(lambda g: selection_rate(y_true_enc[g.index], y_pred_enc[g.index]))
            disparate_impact = group_sr.min() / group_sr.max() if group_sr.max() > 0 else 1.0

            results["fairlearn"][col] = {
                "demographic_parity_difference": float(dp_diff),
                "equalized_odds_difference": float(eo_diff),
                "disparate_impact_ratio": float(disparate_impact),
                "selection_rates": group_sr.to_dict()
            }
            
            # Calibration Check
            results["custom_checks"]["calibration_" + col] = check_calibration(y_true_enc, y_prob, df[col])
        except Exception as e:
            logger.warning(f"Failed to calculate fairlearn metrics for {col}: {e}")
            
    # Proxy Bias
    results["custom_checks"]["proxy_bias"] = detect_proxy_bias(df, valid_protected)
    
    # Sample Size Bias
    results["custom_checks"]["sample_representation"] = calculate_sample_bias(df, valid_protected)
    
    # Intersectional Bias
    if len(valid_protected) >= 2:
        intersect_col = df[valid_protected[0]].astype(str) + "_" + df[valid_protected[1]].astype(str)
        try:
            dp_diff_inter = demographic_parity_difference(y_true, y_pred, sensitive_features=intersect_col)
            results["custom_checks"]["intersectional_bias"] = {
                "attributes": valid_protected[:2], 
                "demographic_parity_diff": float(dp_diff_inter)
            }
        except Exception as e:
            logger.warning(f"Failed intersectional checks: {e}")

    # --- 5. AI Insight Generation ---
    logger.info("Generating AI insights using Groq...")
    results["ai_insights"] = generate_ai_insights(results)

    # --- 6. Output Results ---
    out_file = "/tmp/bias_report.json"
    with open(out_file, "w") as f:
        json.dump(results, f, indent=4)
        
    logger.info(f"Bias detection completed dynamically. Results saved to {out_file}")
    
    if output_gcs_path:
        if output_gcs_path.startswith("gs://"):
            out_bucket, out_path = parse_gcs_uri(output_gcs_path)
            if out_bucket:
                file_dest = out_path + "bias_report.json" if out_path.endswith("/") else out_path + "/bias_report.json"
                try:
                    upload_blob(out_bucket, out_file, file_dest)
                    logger.info(f"Successfully uploaded dynamic report to {output_gcs_path}")
                except Exception as e:
                    logger.error(f"Failed to upload results to GCS: {e}")
        else:
            import shutil
            try:
                # If output_gcs_path is a directory, save as bias_report.json inside it
                if os.path.isdir(output_gcs_path):
                    shutil.copy(out_file, os.path.join(output_gcs_path, "bias_report.json"))
                else:
                    shutil.copy(out_file, output_gcs_path)
                logger.info(f"Successfully copied report to {output_gcs_path}")
            except Exception as e:
                logger.error(f"Failed to copy report locally: {e}")

if __name__ == "__main__":
    main()
