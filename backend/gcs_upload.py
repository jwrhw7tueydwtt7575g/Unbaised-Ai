from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.responses import JSONResponse
from google.cloud import storage
from google.oauth2 import service_account
import os
from typing import List
import asyncio
import logging
import traceback

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# GCS Configuration
GCS_CONFIG = {
    "bucket_name": os.getenv("GCS_BUCKET_NAME", "aiunbaisedd"),
    "project_id": os.getenv("GCS_PROJECT_ID", "celtic-client-463515-s0"),
    "location": "asia",  # Multiple regions in Asia
    "location_type": "multi-region",
    "storage_class": "STANDARD",
    "hierarchical_namespace": False,
    "rapid_cache": False,
    "public_access_prevention": "enabled",
    "access_control": "uniform",
    "data_protection": {
        "enabled": True,
        "soft_delete_retention_days": 7,
        "versioning_enabled": True
    }
}

app = FastAPI(
    title="GCS File Upload Service",
    description="Upload, manage, and delete files in Google Cloud Storage",
    version="1.0.0"
)

# Initialize GCS client
def get_gcs_client():
    """Initialize GCS client with service account"""
    try:
        # Option 1: Using service account JSON file
        credentials = service_account.Credentials.from_service_account_file(
            os.getenv('GCS_SERVICE_ACCOUNT_JSON', '/home/vivek/Desktop/gdg/celtic-client-463515-s0-b75d3e731f44.json')
        )
        return storage.Client(credentials=credentials, project=credentials.project_id)
    except Exception as e:
        # Option 2: Using default credentials (if running on GCP)
        try:
            return storage.Client()
        except Exception:
            raise HTTPException(status_code=500, detail=f"Failed to initialize GCS client: {str(e)}")

def get_bucket(bucket_name: str):
    """Get bucket from GCS"""
    try:
        client = get_gcs_client()
        bucket = client.bucket(bucket_name)
        if not bucket.exists():
            raise HTTPException(status_code=404, detail=f"Bucket '{bucket_name}' does not exist")
        return bucket
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error accessing bucket: {str(e)}\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Bucket error: {str(e)}")

# Single file upload
@app.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    bucket_name: str = Query(GCS_CONFIG["bucket_name"])
):
    """Upload a single file to GCS"""
    try:
        bucket = get_bucket(bucket_name)
        blob = bucket.blob(file.filename)
        
        # Read file content
        content = await file.read()
        
        # Upload to GCS
        blob.upload_from_string(
            content,
            content_type=file.content_type
        )
        
        return JSONResponse(
            status_code=200,
            content={
                "message": "File uploaded successfully",
                "filename": file.filename,
                "size": len(content),
                "bucket": bucket_name,
                "location": GCS_CONFIG["location"],
                "storage_class": GCS_CONFIG["storage_class"],
                "versioning_enabled": GCS_CONFIG["data_protection"]["versioning_enabled"],
                "public_url": f"https://storage.googleapis.com/{bucket_name}/{file.filename}"
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload failed: {str(e)}\n{traceback.format_exc()}")
        raise HTTPException(status_code=400, detail=f"Upload failed: {str(e)}")

# Multiple file upload
@app.post("/upload-multiple")
async def upload_multiple_files(
    files: List[UploadFile] = File(...),
    bucket_name: str = Query(GCS_CONFIG["bucket_name"])
):
    """Upload multiple files to GCS"""
    uploaded_files = []
    errors = []
    
    try:
        bucket = get_bucket(bucket_name)
        
        for file in files:
            try:
                content = await file.read()
                blob = bucket.blob(file.filename)
                blob.upload_from_string(
                    content,
                    content_type=file.content_type
                )
                uploaded_files.append({
                    "filename": file.filename,
                    "size": len(content),
                    "url": f"https://storage.googleapis.com/{bucket_name}/{file.filename}"
                })
            except Exception as e:
                errors.append({"filename": file.filename, "error": str(e)})
        
        return JSONResponse(
            status_code=200,
            content={
                "message": f"Uploaded {len(uploaded_files)} files",
                "uploaded": uploaded_files,
                "errors": errors,
                "bucket": bucket_name,
                "location": GCS_CONFIG["location"],
                "storage_class": GCS_CONFIG["storage_class"]
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Upload with progress tracking
@app.post("/upload-with-progress")
async def upload_with_progress(
    file: UploadFile = File(...),
    bucket_name: str = Query(GCS_CONFIG["bucket_name"])
):
    """Upload file with progress tracking"""
    try:
        bucket = get_bucket(bucket_name)
        blob = bucket.blob(file.filename)
        
        # Read file in chunks for progress tracking
        chunk_size = 1024 * 1024  # 1MB chunks
        content = b""
        chunks_read = 0
        
        while True:
            chunk = await file.read(chunk_size)
            if not chunk:
                break
            content += chunk
            chunks_read += 1
        
        # Upload to GCS
        blob.upload_from_string(
            content,
            content_type=file.content_type
        )
        
        return JSONResponse(
            status_code=200,
            content={
                "message": "File uploaded successfully with progress tracking",
                "filename": file.filename,
                "size": len(content),
                "chunks": chunks_read,
                "bucket": bucket_name,
                "location": GCS_CONFIG["location"],
                "storage_class": GCS_CONFIG["storage_class"],
                "versioning_enabled": GCS_CONFIG["data_protection"]["versioning_enabled"],
                "public_url": f"https://storage.googleapis.com/{bucket_name}/{file.filename}"
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# List files in bucket
@app.get("/list-files")
async def list_files(bucket_name: str = Query(GCS_CONFIG["bucket_name"])):
    """List all files in a GCS bucket"""
    try:
        bucket = get_bucket(bucket_name)
        blobs = bucket.list_blobs()
        
        files = []
        for blob in blobs:
            files.append({
                "name": blob.name,
                "size": blob.size,
                "created": blob.time_created.isoformat() if blob.time_created else None,
                "updated": blob.updated.isoformat() if blob.updated else None,
                "url": f"https://storage.googleapis.com/{bucket_name}/{blob.name}"
            })
        
        return JSONResponse(
            status_code=200,
            content={
                "bucket": bucket_name,
                "location": GCS_CONFIG["location"],
                "storage_class": GCS_CONFIG["storage_class"],
                "access_control": GCS_CONFIG["access_control"],
                "versioning_enabled": GCS_CONFIG["data_protection"]["versioning_enabled"],
                "file_count": len(files),
                "files": files
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Delete file from bucket
@app.delete("/delete-file")
async def delete_file(
    filename: str = Query(...),
    bucket_name: str = Query(GCS_CONFIG["bucket_name"])
):
    """Delete a file from GCS bucket"""
    try:
        bucket = get_bucket(bucket_name)
        blob = bucket.blob(filename)
        
        if not blob.exists():
            raise HTTPException(status_code=404, detail=f"File '{filename}' not found in bucket")
        
        blob.delete()
        
        return JSONResponse(
            status_code=200,
            content={
                "message": "File deleted successfully",
                "filename": filename,
                "bucket": bucket_name
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Delete multiple files
@app.delete("/delete-multiple")
async def delete_multiple_files(
    filenames: List[str] = Query(...),
    bucket_name: str = Query(GCS_CONFIG["bucket_name"])
):
    """Delete multiple files from GCS bucket"""
    deleted = []
    errors = []
    
    try:
        bucket = get_bucket(bucket_name)
        
        for filename in filenames:
            try:
                blob = bucket.blob(filename)
                if blob.exists():
                    blob.delete()
                    deleted.append(filename)
                else:
                    errors.append({"filename": filename, "error": "File not found"})
            except Exception as e:
                errors.append({"filename": filename, "error": str(e)})
        
        return JSONResponse(
            status_code=200,
            content={
                "message": f"Deleted {len(deleted)} files",
                "deleted": deleted,
                "errors": errors,
                "bucket": bucket_name
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Health check
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "service": "GCS Upload Service"}

# Get bucket configuration
@app.get("/bucket-config")
async def get_bucket_config():
    """Get GCS bucket configuration"""
    return JSONResponse(
        status_code=200,
        content={
            "bucket_name": GCS_CONFIG["bucket_name"],
            "location": GCS_CONFIG["location"],
            "location_type": GCS_CONFIG["location_type"],
            "storage_class": GCS_CONFIG["storage_class"],
            "hierarchical_namespace": GCS_CONFIG["hierarchical_namespace"],
            "rapid_cache": GCS_CONFIG["rapid_cache"],
            "public_access_prevention": GCS_CONFIG["public_access_prevention"],
            "access_control": GCS_CONFIG["access_control"],
            "data_protection": GCS_CONFIG["data_protection"]
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
