"""
Upload Route - File uploads to GCS with user-scoped subfolders
POST /api/upload
"""

import json
import logging
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Header
from fastapi.responses import JSONResponse
from typing import Optional
from datetime import datetime
from src.services.gcs_service import upload_to_gcs

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/upload", tags=["upload"])


@router.post("")
async def upload_files(
    user_id: str = Form(..., description="Firebase UID of the authenticated user"),
    domain: str = Form("other", description="Task domain: hiring | loan | healthcare | other"),
    model_file: Optional[UploadFile] = File(None, description="ML model file (optional)"),
    data_file: Optional[UploadFile] = File(None, description="Dataset file (optional)"),
    protected_attributes: Optional[str] = Form(
        None,
        description='JSON array of protected attributes e.g. [{"id":"1","name":"gender"}]'
    ),
):
    """
    Upload model and/or data files to GCS under the authenticated user's subfolder.

    Files are stored at:
      - gs://aiunbaisedd/{user_id}/model/{filename}
      - gs://aiunbaisedd/{user_id}/data/{filename}

    Protected attributes are accepted as a JSON string and returned parsed.
    """
    if not user_id:
        raise HTTPException(status_code=400, detail="user_id is required")

    if not model_file and not data_file:
        raise HTTPException(
            status_code=400,
            detail="At least one file (model_file or data_file) is required"
        )

    # Parse protected_attributes JSON
    parsed_attributes = []
    if protected_attributes:
        try:
            parsed_attributes = json.loads(protected_attributes)
            if not isinstance(parsed_attributes, list):
                raise ValueError("protected_attributes must be a JSON array")
        except (json.JSONDecodeError, ValueError) as e:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid protected_attributes JSON: {str(e)}"
            )

    upload_results = {}

    # Upload model file
    if model_file and model_file.filename:
        try:
            content = await model_file.read()
            result = upload_to_gcs(
                user_id=user_id,
                file_type="model",
                file_bytes=content,
                filename=model_file.filename,
                content_type=model_file.content_type or "application/octet-stream"
            )
            upload_results["model"] = result
            logger.info(f"✅ Model uploaded: {result['gcs_path']}")
        except Exception as e:
            logger.error(f"❌ Model upload failed: {e}")
            raise HTTPException(status_code=500, detail=f"Model upload failed: {str(e)}")

    # Upload data file
    if data_file and data_file.filename:
        try:
            content = await data_file.read()
            result = upload_to_gcs(
                user_id=user_id,
                file_type="data",
                file_bytes=content,
                filename=data_file.filename,
                content_type=data_file.content_type or "application/octet-stream"
            )
            upload_results["data"] = result
            logger.info(f"✅ Data file uploaded: {result['gcs_path']}")
        except Exception as e:
            logger.error(f"❌ Data upload failed: {e}")
            raise HTTPException(status_code=500, detail=f"Data upload failed: {str(e)}")

    return JSONResponse(
        status_code=200,
        content={
            "success": True,
            "upload_id": f"{user_id}_{datetime.utcnow().strftime('%Y%m%d%H%M%S')}",
            "user_id": user_id,
            "domain": domain,
            "protected_attributes": parsed_attributes,
            "uploads": upload_results,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "message": f"Successfully uploaded {len(upload_results)} file(s)"
        }
    )


@router.get("/files/{user_id}")
async def list_user_files(user_id: str):
    """List all files uploaded by a specific user"""
    from src.services.gcs_service import list_user_files
    try:
        files = list_user_files(user_id)
        return {
            "success": True,
            "user_id": user_id,
            "count": len(files),
            "files": files
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
