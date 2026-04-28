output "output_bucket_name" {
  description = "The newly created bucket for Vertex AI outputs"
  value       = google_storage_bucket.output_bucket.name
}

output "cloud_function_uri" {
  description = "The URI of the newly created Cloud Function"
  value       = google_cloudfunctions2_function.vertex_trigger_cf.service_config[0].uri
}
