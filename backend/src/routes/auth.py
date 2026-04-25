"""
Authentication Routes
Handles signup, login, logout, and token verification
"""

from fastapi import APIRouter, HTTPException, status, Request
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from src.services.auth_service import signup_user, signin_user, signout_user, verify_id_token
from src.services.user_service import create_user, get_user_by_email, update_user_login
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    company: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class VerifyTokenRequest(BaseModel):
    idToken: str


@router.post("/signup")
async def signup(request: SignupRequest, req: Request):
    """
    Register a new user:
    1. Creates user in Firebase Auth → gets Firebase UID
    2. Creates tracking record in Firestore using UID as the document ID
    3. Returns uid + user info (frontend will sign in via Firebase Client SDK to get idToken)
    """
    try:
        if len(request.password) < 6:
            raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

        # Check if already registered
        existing_user = await get_user_by_email(request.email)
        if existing_user:
            raise HTTPException(status_code=409, detail="Email already registered")

        # Create Firebase Auth user — returns uid
        auth_user = await signup_user(request.email, request.password, request.name)
        uid = auth_user.get("uid")

        # Create Firestore tracking record using Firebase UID
        db_user = await create_user(
            uid=uid,
            email=request.email,
            name=request.name,
            company=request.company or "",
            password=request.password,  # Store password hash for fallback auth
            ip_address=req.client.host if req.client else "",
            browser=req.headers.get("user-agent", "")
        )

        logger.info(f"✅ User registered: {request.email} (uid={uid})")

        return {
            "success": True,
            "user": {
                "uid": uid,
                "email": auth_user.get("email"),
                "name": auth_user.get("name"),
                "company": request.company or "",
                "createdAt": auth_user.get("createdAt"),
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f'❌ Signup error: {str(e)}')
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
async def login(request: LoginRequest, req: Request):
    """
    Sign in user via Firebase REST API → returns real idToken.
    Also updates the Firestore tracking record (lastLogin, loginCount).
    """
    try:
        # Sign in via Firebase REST API — returns real idToken
        auth_user = await signin_user(request.email, request.password)
        uid = auth_user.get("uid")

        # Update tracking record
        db_user = await get_user_by_email(request.email)
        if db_user:
            await update_user_login(db_user.get("uid") or db_user.get("trackingId"))

        logger.info(f"✅ User logged in: {request.email}")

        return {
            "success": True,
            "user": {
                "uid": uid,
                "email": auth_user.get("email"),
                "name": auth_user.get("name"),
                "idToken": auth_user.get("idToken"),
                "refreshToken": auth_user.get("refreshToken"),
                "expiresIn": auth_user.get("expiresIn"),
                "loginCount": db_user.get("loginCount", 0) if db_user else 0,
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f'❌ Login error: {str(e)}')
        raise HTTPException(status_code=401, detail=str(e))


@router.post("/logout")
async def logout():
    """Sign out acknowledgement (actual signout done client-side by Firebase SDK)"""
    try:
        await signout_user()
        return {"success": True, "message": "Logged out successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/verify")
async def verify_token(request: VerifyTokenRequest):
    """Verify a Firebase ID token and return decoded claims"""
    try:
        if not request.idToken:
            raise HTTPException(status_code=400, detail="ID token is required")

        decoded = verify_id_token(request.idToken)
        return {
            "success": True,
            "valid": True,
            "uid": decoded.get("uid"),
            "email": decoded.get("email"),
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f'❌ Token verification error: {str(e)}')
        raise HTTPException(status_code=401, detail=str(e))
