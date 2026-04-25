"""
User Service - Firestore user record operations
Uses Firebase UID as the primary document ID (trackingId == uid)
"""

import uuid
from datetime import datetime
from typing import Optional, List, Dict
from src.config.firebase import get_firestore, get_db
import hashlib
import secrets


async def create_user(
    uid: str,
    email: str,
    name: str,
    company: str = "",
    ip_address: str = "",
    browser: str = "",
    password: str = ""
) -> Dict:
    """
    Create a new user tracking record in Firestore.
    Uses the Firebase UID as the document ID so GCS paths can be derived from uid.
    Stores password hash for fallback authentication.
    """
    try:
        timestamp = datetime.utcnow().isoformat() + "Z"

        # Hash password for fallback authentication
        password_hash = None
        if password:
            salt = secrets.token_hex(16)
            hash_obj = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
            password_hash = f"{salt}${hash_obj.hex()}"

        user_data = {
            "uid": uid,
            "trackingId": uid,   # keep backward compat alias
            "email": email,
            "name": name,
            "company": company,
            "password_hash": password_hash,  # For fallback auth when Firebase unavailable
            "createdAt": timestamp,
            "updatedAt": timestamp,
            "lastLogin": None,
            "loginCount": 0,
            "status": "active",
            "metadata": {
                "signupSource": "web",
                "browser": browser or "unknown",
                "ipAddress": ip_address or "unknown"
            }
        }

        firestore_client = get_firestore()
        if firestore_client:
            firestore_client.collection('users').document(uid).set(user_data)
            print(f'✅ User created in Firestore: {uid}')
        else:
            print('⚠️ Firestore not available — user record not persisted')

        db_ref = get_db()
        if db_ref:
            db_ref.child('users').child(uid).set(user_data)
            print(f'✅ User created in Realtime Database: {uid}')

        return user_data

    except Exception as e:
        print(f'❌ Error creating user: {str(e)}')
        raise Exception(f"Failed to create user: {str(e)}")


def get_user_by_tracking_id(tracking_id: str) -> Optional[Dict]:
    """Get user by tracking ID (= Firebase UID)"""
    try:
        firestore_client = get_firestore()
        if firestore_client:
            doc = firestore_client.collection('users').document(tracking_id).get()
            if doc.exists:
                return doc.to_dict()

        db_ref = get_db()
        if db_ref:
            snapshot = db_ref.child('users').child(tracking_id).get()
            if snapshot.val():
                return snapshot.val()

        return None

    except Exception as e:
        print(f'❌ Error fetching user: {str(e)}')
        raise Exception(f"Failed to fetch user: {str(e)}")


async def get_user_by_email(email: str) -> Optional[Dict]:
    """Get user record by email address"""
    try:
        firestore_client = get_firestore()
        if firestore_client:
            query = firestore_client.collection('users').where('email', '==', email).limit(1)
            docs = query.stream()
            for doc in docs:
                return doc.to_dict()

        return None

    except Exception as e:
        print(f'❌ Error fetching user by email: {str(e)}')
        raise Exception(f"Failed to fetch user by email: {str(e)}")


async def update_user_login(tracking_id: str) -> Dict:
    """Update lastLogin timestamp and increment loginCount"""
    try:
        timestamp = datetime.utcnow().isoformat() + "Z"

        update_data = {
            "lastLogin": timestamp,
            "updatedAt": timestamp,
        }

        firestore_client = get_firestore()
        if firestore_client:
            doc_ref = firestore_client.collection('users').document(tracking_id)
            doc = doc_ref.get()
            if doc.exists:
                current = doc.to_dict()
                update_data["loginCount"] = (current.get("loginCount", 0) or 0) + 1
                doc_ref.update(update_data)

        db_ref = get_db()
        if db_ref:
            db_ref.child('users').child(tracking_id).update(update_data)

        print(f'✅ User login updated: {tracking_id}')
        return update_data

    except Exception as e:
        print(f'❌ Error updating user login: {str(e)}')
        raise Exception(f"Failed to update user login: {str(e)}")


def get_user_session(tracking_id: str) -> Optional[Dict]:
    """Get user session info"""
    try:
        user = get_user_by_tracking_id(tracking_id)
        if not user:
            return None

        return {
            "uid": user.get("uid"),
            "trackingId": user.get("trackingId"),
            "email": user.get("email"),
            "name": user.get("name"),
            "company": user.get("company", ""),
            "lastLogin": user.get("lastLogin"),
            "loginCount": user.get("loginCount"),
            "status": user.get("status"),
            "createdAt": user.get("createdAt")
        }

    except Exception as e:
        print(f'❌ Error getting user session: {str(e)}')
        raise Exception(f"Failed to get user session: {str(e)}")


async def validate_user_password(uid: str, password: str) -> bool:
    """
    Validate user password against stored hash.
    Used for fallback authentication when Firebase API is unavailable.
    Returns True if password matches, False otherwise.
    """
    try:
        user = get_user_by_tracking_id(uid)
        if not user:
            return False
        
        password_hash = user.get("password_hash")
        if not password_hash:
            return False
        
        # Extract salt and hash
        salt, stored_hash = password_hash.split("$", 1)
        
        # Compute hash with provided password
        hash_obj = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
        computed_hash = hash_obj.hex()
        
        # Compare hashes
        return computed_hash == stored_hash
        
    except Exception as e:
        print(f'❌ Error validating password: {str(e)}')
        return False


def list_users(limit: int = 100) -> List[Dict]:
    """List all users"""
    try:
        users = []
        firestore_client = get_firestore()

        if firestore_client:
            query = firestore_client.collection('users').limit(limit)
            docs = query.stream()
            for doc in docs:
                users.append(doc.to_dict())

        return users

    except Exception as e:
        print(f'❌ Error listing users: {str(e)}')
        raise Exception(f"Failed to list users: {str(e)}")


def delete_user(tracking_id: str) -> None:
    """Delete user from database"""
    try:
        firestore_client = get_firestore()
        if firestore_client:
            firestore_client.collection('users').document(tracking_id).delete()

        db_ref = get_db()
        if db_ref:
            db_ref.child('users').child(tracking_id).remove()

        print(f'✅ User deleted: {tracking_id}')

    except Exception as e:
        print(f'❌ Error deleting user: {str(e)}')
        raise Exception(f"Failed to delete user: {str(e)}")
