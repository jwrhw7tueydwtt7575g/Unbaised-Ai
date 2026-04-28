import os
import functions_framework
from google.cloud import aiplatform

# Initialize Vertex AI globally for performance
PROJECT_ID = os.getenv("PROJECT_ID")
REGION = os.getenv("REGION")
OUTPUT_BUCKET_NAME = os.getenv("OUTPUT_BUCKET_NAME")
CONTAINER_URI = os.getenv("CONTAINER_URI")

@functions_framework.cloud_event
def trigger_vertex_job(cloud_event):
    data = cloud_event.data
    bucket_name = data["bucket"]
    file_name = data["name"]
    
    print(f"Triggered by {file_name} in {bucket_name}")
    
    # We only trigger on .csv (data) or .pkl (model/scaler)
    if not (file_name.endswith(".csv") or file_name.endswith(".pkl")):
        print(f"File {file_name} is not a CSV or PKL. Skipping.")
        return

    aiplatform.init(project=PROJECT_ID, location=REGION)
    
    input_gcs_path = f"gs://{bucket_name}/{file_name}"
    # Use the filename (without extension) as the output folder name
    prefix = file_name.rsplit(".", 1)[0]
    output_gcs_path = f"gs://{OUTPUT_BUCKET_NAME}/{prefix}_bias_report/"
    
    env_vars = {
        "OUTPUT_DATA_PATH": output_gcs_path,
        "PROJECT_ID": PROJECT_ID
    }
    
    if file_name.endswith(".csv"):
        env_vars["INPUT_DATA_PATH"] = input_gcs_path
    elif "scaler" in file_name.lower():
        env_vars["INPUT_SCALER_PATH"] = input_gcs_path
    else:
        env_vars["INPUT_MODEL_PATH"] = input_gcs_path

    print(f"Submitting Custom Job with Container: {CONTAINER_URI}")
    
    job = aiplatform.CustomContainerTrainingJob(
        display_name=f"bias-audit-{prefix}",
        container_uri=CONTAINER_URI
    )
    
    job.run(
        machine_type="n1-standard-4",
        replica_count=1,
        environment_variables=env_vars,
        sync=False
    )
    
    print(f"Job submitted for {file_name}. Results will be in {output_gcs_path}")
