"""
GCS Service - handles file uploads to Google Cloud Storage
Files are stored in user-specific subfolders: {user_id}/{file_type}/{filename}
"""

import os
import logging
from datetime import datetime
from google.cloud import storage
from src.config.firebase import get_gcs_client

logger = logging.getLogger(__name__)

GCS_BUCKET_NAME = os.getenv('GCS_BUCKET_NAME', 'aiunbaisedd')


def upload_to_gcs(
    user_id: str,
    file_type: str,   # 'model' | 'data'
    file_bytes: bytes,
    filename: str,
    content_type: str = 'application/octet-stream'
) -> dict:
    """
    Upload a file to GCS under a user-specific subfolder.

    Path format: {user_id}/{file_type}/{filename}

    Args:
        user_id:      Firebase UID of the authenticated user
        file_type:    'model' or 'data'
        file_bytes:   Raw file content
        filename:     Original filename
        content_type: MIME type of the file

    Returns:
        dict with gcs_path, public_url, size, uploaded_at
    """
    try:
        client = get_gcs_client()
        bucket = client.bucket(GCS_BUCKET_NAME)

        # Build subfolder path: e.g. "abc123uid/model/my_model.pkl"
        gcs_path = f"{user_id}/{file_type}/{filename}"
        blob = bucket.blob(gcs_path)

        blob.upload_from_string(file_bytes, content_type=content_type)

        logger.info(f'✅ Uploaded to GCS: gs://{GCS_BUCKET_NAME}/{gcs_path}')

        return {
            'gcs_path': gcs_path,
            'bucket': GCS_BUCKET_NAME,
            'filename': filename,
            'file_type': file_type,
            'size': len(file_bytes),
            'content_type': content_type,
            'uploaded_at': datetime.utcnow().isoformat() + 'Z',
            # Note: bucket has public access prevention enabled, so no public URL
            'gs_uri': f'gs://{GCS_BUCKET_NAME}/{gcs_path}',
        }

    except Exception as e:
        logger.error(f'❌ GCS upload failed for user {user_id}: {e}')
        raise Exception(f'GCS upload failed: {str(e)}')


def list_user_files(user_id: str) -> list:
    """
    List all files uploaded by a specific user.

    Args:
        user_id: Firebase UID

    Returns:
        List of file metadata dicts
    """
    try:
        client = get_gcs_client()
        bucket = client.bucket(GCS_BUCKET_NAME)

        prefix = f"{user_id}/"
        blobs = bucket.list_blobs(prefix=prefix)

        files = []
        for blob in blobs:
            files.append({
                'gcs_path': blob.name,
                'filename': blob.name.split('/')[-1],
                'file_type': blob.name.split('/')[1] if len(blob.name.split('/')) > 2 else 'unknown',
                'size': blob.size,
                'uploaded_at': blob.time_created.isoformat() if blob.time_created else None,
                'gs_uri': f'gs://{GCS_BUCKET_NAME}/{blob.name}',
            })

        return files

    except Exception as e:
        logger.error(f'❌ Failed to list files for user {user_id}: {e}')
        raise Exception(f'Failed to list files: {str(e)}')
