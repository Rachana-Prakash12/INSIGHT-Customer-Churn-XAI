"""
Configuration and Firebase Admin SDK initialization for INSIGHT Backend.
Handles environment variables, CORS settings, and resilient Firestore initialization.
"""

import os
import logging
from pathlib import Path
from typing import Optional
from dotenv import load_dotenv

# Load root and backend .env files
load_dotenv()
backend_env = Path(__file__).resolve().parent.parent / ".env"
if backend_env.exists():
    load_dotenv(dotenv_path=backend_env)

logger = logging.getLogger("insight.config")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

# Environment & Server Settings
PORT = int(os.getenv("PORT", "8000"))
HOST = os.getenv("HOST", "0.0.0.0")
FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "churn-d46cb")
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    "*"
]

# Paths
APP_DIR = Path(__file__).resolve().parent
BACKEND_DIR = APP_DIR.parent
PROJECT_ROOT = BACKEND_DIR.parent
DATA_DIR = APP_DIR / "data"
MODELS_DIR = PROJECT_ROOT / "models"

# Firebase Admin SDK Initialization
_firestore_client = None
_firebase_initialized = False

def init_firebase() -> bool:
    global _firestore_client, _firebase_initialized
    if _firebase_initialized:
        return _firestore_client is not None

    try:
        import firebase_admin
        from firebase_admin import credentials, firestore

        if not firebase_admin._apps:
            # Check for service account key file
            cred_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS") or os.getenv("FIREBASE_CREDENTIALS")
            possible_keys = [
                cred_path,
                str(PROJECT_ROOT / "serviceAccountKey.json"),
                str(BACKEND_DIR / "serviceAccountKey.json"),
                str(APP_DIR / "serviceAccountKey.json")
            ]
            key_file = next((k for k in possible_keys if k and os.path.exists(k)), None)

            if key_file:
                logger.info(f"Initializing Firebase Admin with certificate: {key_file}")
                cred = credentials.Certificate(key_file)
                firebase_admin.initialize_app(cred, {"projectId": FIREBASE_PROJECT_ID})
            else:
                logger.info(f"Initializing Firebase Admin with project ID: {FIREBASE_PROJECT_ID}")
                firebase_admin.initialize_app(options={"projectId": FIREBASE_PROJECT_ID})

        try:
            from firebase_admin import firestore
            _firestore_client = firestore.client()
            logger.info("Firestore client connected successfully.")
        except Exception as client_err:
            logger.warning(
                f"Firestore client could not establish live cloud credentials: {client_err}. "
                "Backend will maintain in-memory telemetry buffer and mock fallback."
            )
            _firestore_client = None

        _firebase_initialized = True
        return _firestore_client is not None

    except Exception as e:
        logger.warning(f"Firebase Admin SDK initialization bypassed or failed: {e}")
        _firebase_initialized = True
        _firestore_client = None
        return False

def get_firestore_client():
    """Returns the connected Firestore client, or None if offline/unauthenticated."""
    if not _firebase_initialized:
        init_firebase()
    return _firestore_client

def is_firestore_available() -> bool:
    """Checks whether Firestore client is available for cloud operations."""
    return get_firestore_client() is not None
