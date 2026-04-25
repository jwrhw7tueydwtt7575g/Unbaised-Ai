"""
Authentication Service - Firebase Auth operations
Uses Firebase Admin SDK for user creation and Firebase REST API for sign-in
(Firebase Admin SDK cannot verify passwords directly — must use REST API)
"""

import firebase_admin
from firebase_admin import auth
import requests
import os
from dotenv import load_dotenv
import logging
import uuid
from datetime import datetime

load_dotenv()
logger = logging.getLogger(__name__)

FIREBASE_WEB_API_KEY = os.getenv('FIREBASE_WEB_API_KEY', os.getenv('FIREBASE_API_KEY', ''))
FIREBASE_SIGNIN_URL = (
    f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={FIREBASE_WEB_API_KEY}"
)

# Check if Firebase Admin SDK is initialized
_firebase_available = False
try:
    if len(firebase_admin._apps) > 0:
        _firebase_available = True
        logger.info("✅ Firebase Admin SDK is available")
    else:
        logger.warning("⚠️ Firebase Admin SDK not initialized - using mock mode")
except:
    logger.warning("⚠️ Firebase Admin SDK not available - using mock mode")


async def signup_user(email: str, password: str, name: str) -> dict:
    """
    Create a new Firebase Auth user or mock user for dev/test.
    Returns the Firebase UID (used as tracking ID) and user info.
    """
    try:
        if _firebase_available:
            user = auth.create_user(
                email=email,
                password=password,
                display_name=name
            )
            logger.info(f'✅ Firebase user created: {email} (uid={user.uid})')
            return {
                "uid": user.uid,
                "email": user.email,
                "name": user.display_name,
                "createdAt": (
                    user.user_metadata.creation_timestamp
                    if user.user_metadata
                    else None
                ),
            }
        else:
            # Mock mode for development
            mock_uid = str(uuid.uuid4())
            logger.info(f'🔧 Mock user created: {email} (uid={mock_uid})')
            return {
                "uid": mock_uid,
                "email": email,
                "name": name,
                "createdAt": datetime.utcnow().isoformat(),
                "_mock": True
            }

    except Exception as error:
        if _firebase_available:
            if hasattr(auth, 'EmailAlreadyExistsError') and isinstance(error, auth.EmailAlreadyExistsError):
                raise Exception("Email already in use")
            if isinstance(error, ValueError):
                error_msg = str(error).lower()
                if 'email' in error_msg:
                    raise Exception("Invalid email format")
                elif 'password' in error_msg:
                    raise Exception("Password must be at least 6 characters")
        logger.error(f"❌ Signup error: {str(error)}")
        raise Exception(f"Signup failed: {str(error)}")


async def signin_user(email: str, password: str) -> dict:
    """
    Sign in a user via Firebase REST API (returns a real idToken).
    Falls back to checking user database if Firebase API key is invalid.
    CRITICAL: Always validates against registered users - never accepts unknown emails!
    """
    try:
        payload = {
            "email": email,
            "password": password,
            "returnSecureToken": True
        }

        response = requests.post(FIREBASE_SIGNIN_URL, json=payload, timeout=10)
        data = response.json()

        if not response.ok:
            error_msg = data.get('error', {}).get('message', 'Sign in failed')
            
            # If API key invalid, check against user database
            if 'API key' in error_msg or 'INVALID_API_KEY' in error_msg:
                logger.warning(f"⚠️ Firebase REST API key invalid - validating against user database")
                
                # Import here to avoid circular imports
                from src.services.user_service import get_user_by_email, validate_user_password
                
                # Check if user exists in database
                existing_user = await get_user_by_email(email)
                if not existing_user:
                    raise Exception(f"No account found with email: {email}")
                
                # Validate password
                if not await validate_user_password(existing_user.get('uid'), password):
                    raise Exception("Incorrect password")
                
                # Return user data with token
                logger.info(f'✅ User signed in (database mode): {email}')
                uid = existing_user.get('uid')
                return {
                    "uid": uid,
                    "email": email,
                    "name": existing_user.get("name", ""),
                    "idToken": uid,  # Use UID as token in fallback mode
                    "refreshToken": uid,
                    "expiresIn": "3600",
                    "_database_mode": True
                }
            
            # Map Firebase error codes to friendly messages
            friendly = {
                'EMAIL_NOT_FOUND': 'No account found with this email',
                'INVALID_PASSWORD': 'Incorrect password',
                'USER_DISABLED': 'Account has been disabled',
                'INVALID_LOGIN_CREDENTIALS': 'Invalid email or password',
                'TOO_MANY_ATTEMPTS_TRY_LATER': 'Too many failed attempts. Try again later',
            }
            raise Exception(friendly.get(error_msg, error_msg))

        logger.info(f'✅ User signed in: {email}')

        return {
            "uid": data.get("localId"),
            "email": data.get("email"),
            "name": data.get("displayName", ""),
            "idToken": data.get("idToken"),
            "refreshToken": data.get("refreshToken"),
            "expiresIn": data.get("expiresIn"),
        }

    except Exception as error:
        logger.error(f"❌ Sign in error: {str(error)}")
        raise Exception(str(error))


async def signout_user() -> None:
    """Sign out is handled client-side by Firebase SDK"""
    logger.info("✅ Server-side sign out acknowledged")


def verify_id_token(id_token: str) -> dict:
    """
    Verify a Firebase ID token.
    Returns the decoded token claims including uid, email, etc.
    """
    try:
        decoded_token = auth.verify_id_token(id_token)
        return decoded_token
    except auth.InvalidIdTokenError:
        raise Exception("Invalid ID token")
    except auth.ExpiredIdTokenError:
        raise Exception("ID token has expired")
    except Exception as e:
        logger.error(f'❌ Token verification error: {str(e)}')
        raise Exception(f"Token verification failed: {str(e)}")


def get_user_by_uid(uid: str) -> dict:
    """Get Firebase user by UID"""
    try:
        user = auth.get_user(uid)
        return {
            "uid": user.uid,
            "email": user.email,
            "name": user.display_name
        }
    except auth.UserNotFoundError:
        raise Exception("User not found")
    except Exception as e:
        logger.error(f'❌ Error getting user: {str(e)}')
        raise Exception(f"Failed to get user: {str(e)}")


def delete_firebase_user(uid: str) -> None:
    """Delete user from Firebase Auth"""
    try:
        auth.delete_user(uid)
        logger.info(f'✅ Firebase user deleted: {uid}')
    except auth.UserNotFoundError:
        raise Exception("User not found")
    except Exception as e:
        logger.error(f'❌ Error deleting user: {str(e)}')
        raise Exception(f"Failed to delete user: {str(e)}")
