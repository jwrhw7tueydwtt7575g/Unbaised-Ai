variable "project_id" {
  description = "The GCP project ID"
  type        = string
  default     = "celtic-client-463515-s0"
}

variable "region" {
  description = "The GCP region"
  type        = string
  default     = "us-central1"
}

variable "input_bucket_name" {
  description = "The existing bucket where files are uploaded"
  type        = string
  default     = "aiunbaisedd"
}

variable "output_bucket_name" {
  description = "The new bucket for Vertex AI outputs"
  type        = string
  default     = "aiunbaisedd-outputs"
}

variable "cf_source_bucket_name" {
  description = "Bucket for Cloud Function source code"
  type        = string
  default     = "aiunbaisedd-cf-source"
}

variable "container_image_uri" {
  description = "URI of the container image in Artifact Registry"
  type        = string
  default     = "us-central1-docker.pkg.dev/celtic-client-463515-s0/unbiased-ai-repo/bias-engine:latest"
}
