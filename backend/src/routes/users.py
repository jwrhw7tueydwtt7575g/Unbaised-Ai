"""
User Routes
"""

from fastapi import APIRouter, HTTPException
from typing import List, Optional
from src.services.user_service import (
    get_user_by_tracking_id,
    get_user_session,
    list_users
)

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/{tracking_id}")
async def get_user(tracking_id: str):
    """
    Get user profile by tracking ID
    
    Response:
    {
        "success": true,
        "user": {...}
    }
    """
    try:
        if not tracking_id:
            raise HTTPException(
                status_code=400,
                detail="Tracking ID is required"
            )
        
        user = get_user_by_tracking_id(tracking_id)
        
        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )
        
        return {
            "success": True,
            "user": user
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f'❌ Error fetching user: {str(e)}')
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.get("/{tracking_id}/session")
async def get_session(tracking_id: str):
    """
    Get user session information
    
    Response:
    {
        "success": true,
        "session": {...}
    }
    """
    try:
        if not tracking_id:
            raise HTTPException(
                status_code=400,
                detail="Tracking ID is required"
            )
        
        session = get_user_session(tracking_id)
        
        if not session:
            raise HTTPException(
                status_code=404,
                detail="User session not found"
            )
        
        return {
            "success": True,
            "session": session
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f'❌ Error fetching user session: {str(e)}')
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.get("/")
async def list_all_users(limit: int = 100):
    """
    List all users (admin only - should be protected)
    
    Query params:
        - limit: number (default 100)
    
    Response:
    {
        "success": true,
        "count": 10,
        "users": [...]
    }
    """
    try:
        # TODO: Add authentication check for admin access
        users = list_users(limit)
        
        return {
            "success": True,
            "count": len(users),
            "users": users
        }
        
    except Exception as e:
        print(f'❌ Error listing users: {str(e)}')
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
