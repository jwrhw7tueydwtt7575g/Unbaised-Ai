# Unbiased AI Dashboard Backend

FastAPI-based backend service for the Unbiased AI platform, handling authentication, user management, and secure file uploads to Google Cloud Storage.

## 🚀 Key Features

- **User Authentication**: Integrated with Firebase Admin SDK for secure signup, login, and token verification.
- **User Scoped GCS Uploads**: Automatic organization of uploaded models and datasets by Firebase UID (`gs://bucket/{uid}/{type}/{filename}`).
- **Profile Hydration**: API for fetching complete user profiles (including Firestore metadata) for frontend personalization.
- **CORS Config**: Modular origin management for seamless communication with the frontend.
- **Health Monitoring**: Built-in health check and request logging.

## 🛠️ Tech Stack

- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Authentication**: [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- **Storage**: [Google Cloud Storage (GCS)](https://cloud.google.com/storage)
- **Language**: Python 3.9+
- **Server**: Uvicorn

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
# Firebase Admin SDK
FIREBASE_SERVICE_ACCOUNT_KEY=./path-to-firebase-adminsdk.json
FIREBASE_PROJECT_ID=your-project-id

# GCS Configuration
GCS_SERVICE_ACCOUNT_JSON=./path-to-gcs-sa.json
GCS_BUCKET_NAME=your-bucket-name
GCS_PROJECT_ID=your-gcp-project-id

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3001
CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

## 🏁 Getting Started

### 1. Setup Virtual Environment

```bash
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run the Server

```bash
python3 -m src.main
```

The API will be available at [http://localhost:5000](http://localhost:5000).

## 📁 API Endpoints

- **Auth**: `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/verify`
- **Users**: `GET /api/users/{uid}` - Fetch user profile metadata.
- **Upload**: `POST /api/upload` - Secure multipart upload to GCS.
- **Docs**: `GET /docs` - Interactive Swagger UI.

## 📄 License

MIT
