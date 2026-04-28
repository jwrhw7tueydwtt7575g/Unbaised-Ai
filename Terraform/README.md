# Terraform Infrastructure: Vertex AI Pipeline

This directory contains the Infrastructure as Code (IaC) setup for the Unbiased AI data pipeline using Terraform. It provisions a Google Cloud Function (Gen 2) triggered automatically by file uploads event to a Google Cloud Storage bucket, which in turn acts as a trigger to launch jobs on Vertex AI.

## 🏗️ Architecture

1. **Input Bucket (`aiunbaisedd`)**: An existing Google Cloud Storage bucket where the frontend Next.js application uploads user datasets & models.
2. **EventArc Trigger**: Listens for `google.cloud.storage.object.v1.finalized` events on the input bucket.
3. **Cloud Function (Gen 2)**: A Python 3.11 serverless function invoked whenever an upload completes.
4. **Vertex AI Job**: The Cloud Function dynamically launches a `CustomContainerTrainingJob` in Vertex AI, passing the GCS paths of the uploaded file.
5. **Output Bucket (`aiunbaisedd-outputs`)**: A dynamically provisioned GCS bucket where the Vertex AI job writes the final, processed biased/unbiased analysis results.

## 📁 Directory Structure

```text
Terraform/
├── main.tf          # Core infrastructure constraints, IAM permissions, Resources
├── variables.tf     # Configurable variables (Project, Region, Bucket Names)
├── outputs.tf       # Exported resource URLs and metadata
├── README.md        # This file
└── src/             # Cloud Function Source Code
    ├── main.py      # Entry point handling GCS events and launching Vertex AI
    └── requirements.txt # Python dependencies for the function
```

## 🔐 IAM and Security

The setup generates a dedicated Service Account (`cf-vertex-trigger-sa`) assigned exclusively to the Cloud Function with the principle of least privilege. The following roles are inherently granted via Terraform:
- `roles/storage.admin`: To read input data and write predictions.
- `roles/aiplatform.user`: Required to initialize and dispatch Vertex AI Custom Jobs.
- `roles/eventarc.eventReceiver`: Authorizes the EventArc trigger to hit the function endpoint.
- `roles/pubsub.publisher` (On the GCS service agent): Necessary specifically for EventArc to listen to Cloud Storage events.

## 🚀 Setup & Deployment

### Prerequisites

Ensure you have authenticated your terminal utilizing the Google Cloud SDK so Terraform has the permissions needed to construct the infrastructure.

```bash
gcloud auth application-default login
```

### Applying Changes

1. **Initialize Terraform:** Downloads necessary provider plugins (e.g., `hashicorp/google`).
   ```bash
   terraform init
   ```
2. **Review the Plan:** Optionally, review the resources that Terraform intends to create or update.
   ```bash
   terraform plan
   ```
3. **Deploy the Infrastructure:** Execute the deployment.
   ```bash
   terraform apply
   ```

### State Management
Currently, the state is stored locally within `terraform.tfstate`. For production deployments involving multiple contributors, it is strongly recommended to configure a remote GCS backend for the Terraform state file.

## 🧠 Modifying the Vertex AI Logic

Currently, the Cloud Function (`src/main.py`) acts as a bridge. It spawns a placeholder ML container:

```python
placeholder_image_uri = "us-docker.pkg.dev/vertex-ai/training/tf-cpu.2-12.py310:latest"
```

Once the core Python logic for bias detection is ready:
1. Dockerize your ML application.
2. Push your container to Google Artifact Registry.
3. Replace `placeholder_image_uri` with your Artifact Registry URL.
4. Run `terraform apply` to deploy your new Cloud Function logic!
