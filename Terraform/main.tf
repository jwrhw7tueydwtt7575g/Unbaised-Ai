provider "google" {
  project = var.project_id
  region  = var.region
}

# 1. Reference Existing Input Bucket
data "google_storage_bucket" "input_bucket" {
  name = var.input_bucket_name
}

# 2. Output Bucket
resource "google_storage_bucket" "output_bucket" {
  name          = var.output_bucket_name
  location      = var.region
  force_destroy = true
  uniform_bucket_level_access = true
}

# 3. Cloud Function Source Bucket
resource "google_storage_bucket" "cf_source_bucket" {
  name          = var.cf_source_bucket_name
  location      = var.region
  force_destroy = true
  uniform_bucket_level_access = true
}

# Archive the Cloud Function source code
data "archive_file" "cf_source_zip" {
  type        = "zip"
  source_dir  = "${path.module}/src"
  output_path = "${path.module}/function-source.zip"
}

# Upload the ZIP to the source bucket
resource "google_storage_bucket_object" "cf_source_zip_object" {
  name   = "function-source-${data.archive_file.cf_source_zip.output_md5}.zip"
  bucket = google_storage_bucket.cf_source_bucket.name
  source = data.archive_file.cf_source_zip.output_path
}

# 4. Service Account for Cloud Function
resource "google_service_account" "cf_sa" {
  account_id   = "cf-vertex-trigger-sa"
  display_name = "Cloud Function Vertex AI Trigger SA"
}

# Roles required: Storage Admin (to read/write buckets), Vertex AI User (to submit job)
resource "google_project_iam_member" "cf_sa_storage_admin" {
  project = var.project_id
  role    = "roles/storage.admin"
  member  = "serviceAccount:${google_service_account.cf_sa.email}"
}

resource "google_project_iam_member" "cf_sa_vertex_user" {
  project = var.project_id
  role    = "roles/aiplatform.user"
  member  = "serviceAccount:${google_service_account.cf_sa.email}"
}

# Eventarc requires pubsub publisher on the bucket or similar for EventArc, but Cloud Function v2 handles the P4SA automatically. 
# Allow eventarc to invoke the cloud function.
resource "google_project_iam_member" "cf_sa_event_receiver" {
  project = var.project_id
  role    = "roles/eventarc.eventReceiver"
  member  = "serviceAccount:${google_service_account.cf_sa.email}"
}

data "google_project" "project" {}

data "google_storage_project_service_account" "gcs_account" {
  project = var.project_id
}

resource "google_project_iam_member" "gcs_pubsub_publishing" {
  project = var.project_id
  role    = "roles/pubsub.publisher"
  member  = "serviceAccount:${data.google_storage_project_service_account.gcs_account.email_address}"
}

# 6. Artifact Registry for Container Image
resource "google_artifact_registry_repository" "pipeline_repo" {
  location      = var.region
  repository_id = "unbiased-ai-repo"
  description   = "Docker repository for Bias Detection Pipeline"
  format        = "DOCKER"
}

# Add IAM for CF to read from Registry
resource "google_project_iam_member" "cf_sa_artifact_reader" {
  project = var.project_id
  role    = "roles/artifactregistry.reader"
  member  = "serviceAccount:${google_service_account.cf_sa.email}"
}

# 5. Cloud Function v2
resource "google_cloudfunctions2_function" "vertex_trigger_cf" {
  name        = "vertex-trigger-function"
  location    = var.region
  description = "Triggers Vertex AI job on GCS upload"

  build_config {
    runtime     = "python311"
    entry_point = "trigger_vertex_job"

    source {
      storage_source {
        bucket = google_storage_bucket.cf_source_bucket.name
        object = google_storage_bucket_object.cf_source_zip_object.name
      }
    }
  }

  service_config {
    max_instance_count = 10
    min_instance_count = 0
    available_memory   = "256M"
    timeout_seconds    = 60
    service_account_email = google_service_account.cf_sa.email
    
    environment_variables = {
      PROJECT_ID         = var.project_id
      REGION             = var.region
      OUTPUT_BUCKET_NAME = google_storage_bucket.output_bucket.name
      CONTAINER_URI      = var.container_image_uri
    }
  }

  event_trigger {
    trigger_region = "asia"
    event_type     = "google.cloud.storage.object.v1.finalized"
    
    event_filters {
      attribute = "bucket"
      value     = data.google_storage_bucket.input_bucket.name
    }
    
    service_account_email = google_service_account.cf_sa.email
  }

  depends_on = [
    google_project_iam_member.cf_sa_storage_admin,
    google_project_iam_member.cf_sa_vertex_user,
    google_project_iam_member.cf_sa_event_receiver,
    google_project_iam_member.gcs_pubsub_publishing,
    google_project_iam_member.cf_sa_artifact_reader
  ]
}
