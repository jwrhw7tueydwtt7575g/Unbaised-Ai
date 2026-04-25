"""
Firebase Admin Configuration for FastAPI Backend
Handles both Firebase Admin SDK (auth + firestore) and GCS client
"""

import firebase_admin
from firebase_admin import credentials, db, firestore, auth
from google.cloud import storage
from google.oauth2 import service_account
import os
import json
from dotenv import load_dotenv

load_dotenv()

# ──────────────────────────────────────────────
# Firebase Admin SDK initialization
# ──────────────────────────────────────────────

_firebase_app = None
_db_instance = None
_firestore_client = None

def _init_firebase():
    global _firebase_app, _db_instance, _firestore_client

    service_account_path = os.getenv('FIREBASE_SERVICE_ACCOUNT_KEY')

    if os.path.exists(service_account_path):
        try:
            # Check if already initialized
            if len(firebase_admin._apps) > 0:
                _firebase_app = firebase_admin._apps.get('default')
                print('✅ Firebase Admin SDK already initialized')
            else:
                cred = credentials.Certificate(service_account_path)
                _firebase_app = firebase_admin.initialize_app(
                    cred,
                    {
                        'databaseURL': f"https://{os.getenv('FIREBASE_PROJECT_ID')}-default-rtdb.firebaseio.com"
                    }
                )
                print('✅ Firebase Admin SDK initialized with service account')
            _firestore_client = firestore.client()
        except Exception as e:
            print(f'⚠️ Firebase Admin SDK error: {e}')
    else:
        print(f'⚠️ Firebase service account key not found at: {service_account_path}')
        print('   📝 To enable Firebase Auth, download from:')
        print('      Firebase Console → unbiased-ai-beefd → Project Settings → Service Accounts')
        print('      Then save as: backend/firebase-service-account.json')
        print('   🔧 For now, using mock/test mode for development')

# Initialize on import
try:
    _init_firebase()
except Exception as e:
    print(f'⚠️ Firebase initialization skipped: {e}')


def get_db():
    """Get Realtime Database reference"""
    return _db_instance


def get_firestore():
    """Get Firestore client"""
    return _firestore_client


def get_auth():
    """Get Firebase Auth module"""
    return auth


# ──────────────────────────────────────────────
# GCS Client (separate service account JSON)
# ──────────────────────────────────────────────

_gcs_client = None

def get_gcs_client() -> storage.Client:
    """Get or create GCS storage client using the GCS service account"""
    global _gcs_client
    if _gcs_client is not None:
        return _gcs_client

    gcs_sa_path = os.getenv('GCS_SERVICE_ACCOUNT_JSON')

    if os.path.exists(gcs_sa_path):
        try:
            creds = service_account.Credentials.from_service_account_file(gcs_sa_path)
            _gcs_client = storage.Client(
                credentials=creds,
                project=os.getenv('GCS_PROJECT_ID')
            )
            print('✅ GCS client initialized')
        except Exception as e:
            print(f'⚠️ GCS client error: {e}')
            raise
    else:
        # Fallback: application default credentials (works on GCP)
        try:
            _gcs_client = storage.Client()
            print('✅ GCS client initialized with application default credentials')
        except Exception as e:
            raise RuntimeError(f'GCS service account not found at {gcs_sa_path}: {e}')

    return _gcs_client
