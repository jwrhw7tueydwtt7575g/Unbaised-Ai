# Backend Setup Guide - Firebase Authentication & User Tracking

## 📋 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Firebase Setup

#### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a project"
3. Enter project name: `unbiased-ai` (or your preferred name)
4. Accept terms and click "Create project"
5. Wait for project creation to complete

#### Step 2: Enable Firebase Services

**Authentication:**
1. In Firebase Console, go to "Build" → "Authentication"
2. Click "Get started"
3. Select "Email/Password" provider
4. Enable it and save

**Realtime Database:**
1. Go to "Build" → "Realtime Database"
2. Click "Create Database"
3. Choose location (default is fine)
4. Select "Start in test mode" for development
5. Click "Enable"

**Firestore Database (Optional):**
1. Go to "Build" → "Firestore Database"
2. Click "Create database"
3. Choose location and start in test mode
4. Click "Enable"

#### Step 3: Get Firebase Configuration

1. In Firebase Console, click the gear icon → "Project settings"
2. Under "Your apps", click "Web" (or add if not there)
3. Copy the configuration object

### 3. Environment Setup

1. Create `.env` file in backend directory:
```bash
cp .env.example .env
```

2. Fill in your Firebase credentials:
```env
# From Firebase Console → Project Settings
FIREBASE_API_KEY=your_api_key_here
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
FIREBASE_MEASUREMENT_ID=your_measurement_id

# Admin SDK setup (download from Firebase)
# FIREBASE_SERVICE_ACCOUNT_KEY=path/to/serviceAccountKey.json

PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 4. Firebase Admin SDK Setup (Optional but Recommended)

For full functionality, download the service account key:

1. Firebase Console → Project Settings
2. Go to "Service Accounts" tab
3. Click "Generate New Private Key"
4. Save as `serviceAccountKey.json` in backend directory
5. Update `.env`: `FIREBASE_SERVICE_ACCOUNT_KEY=./serviceAccountKey.json`

### 5. Start Backend Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Expected output:
```
╔═══════════════════════════════════════════════════════╗
║   🚀 Unbiased AI Backend Server Started              ║
║   🔗 Running on http://localhost:5000                ║
║   🌍 Frontend URL: http://localhost:3000             ║
║   ✅ Firebase Auth Ready                              ║
║   📍 Database Connected                               ║
╚═══════════════════════════════════════════════════════╝
```

---

## 🔐 API Endpoints

### Authentication Endpoints

#### 1. **Signup** - Register New User
```
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "user": {
    "uid": "firebase_uid_here",
    "trackingId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe",
    "idToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ...",
    "createdAt": "2026-04-25T10:00:00Z"
  }
}
```

**Errors:**
- 400: Missing required fields, invalid email, weak password
- 409: Email already registered

---

#### 2. **Login** - Sign In User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "uid": "firebase_uid_here",
    "trackingId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe",
    "idToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ...",
    "loginCount": 5
  }
}
```

**Errors:**
- 400: Missing credentials, invalid format
- 401: User not found, wrong password

---

#### 3. **Logout** - Sign Out User
```
POST /api/auth/logout
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

#### 4. **Verify Token** - Verify ID Token
```
POST /api/auth/verify
Content-Type: application/json

{
  "idToken": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ..."
}
```

**Response (200):**
```json
{
  "success": true,
  "valid": true,
  "message": "Token verification requires Firebase Admin SDK setup"
}
```

---

### User Endpoints

#### 5. **Get User Profile** - By Tracking ID
```
GET /api/users/:trackingId
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "trackingId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2026-04-25T10:00:00Z",
    "updatedAt": "2026-04-25T14:30:00Z",
    "lastLogin": "2026-04-25T14:30:00Z",
    "loginCount": 5,
    "status": "active",
    "metadata": {
      "signupSource": "web",
      "browser": "Mozilla/5.0...",
      "ipAddress": "192.168.1.1"
    }
  }
}
```

---

#### 6. **Get User Session** - Session Info
```
GET /api/users/:trackingId/session
```

**Response (200):**
```json
{
  "success": true,
  "session": {
    "trackingId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe",
    "lastLogin": "2026-04-25T14:30:00Z",
    "loginCount": 5,
    "status": "active",
    "createdAt": "2026-04-25T10:00:00Z"
  }
}
```

---

#### 7. **List All Users** - Admin Function
```
GET /api/users?limit=100
```

**Response (200):**
```json
{
  "success": true,
  "count": 25,
  "users": [
    {
      "trackingId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user1@example.com",
      "name": "User One",
      "loginCount": 5,
      "status": "active"
    },
    // ... more users
  ]
}
```

---

### System Endpoints

#### 8. **Health Check**
```
GET /health
```

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2026-04-25T10:00:00Z",
  "message": "Unbiased AI Backend is running"
}
```

---

#### 9. **API Info**
```
GET /
```

**Response (200):**
```json
{
  "name": "Unbiased AI Dashboard Backend",
  "version": "1.0.0",
  "description": "Backend for Unbiased AI Dashboard with Firebase Auth",
  "endpoints": {
    "health": "/health",
    "auth": "/api/auth",
    "users": "/api/users"
  },
  "documentation": "See API routes for details"
}
```

---

## 🗂️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── firebase-admin.js          # Firebase Admin SDK initialization
│   ├── services/
│   │   ├── auth.service.js            # Firebase Auth operations
│   │   └── user.service.js            # User database operations
│   ├── routes/
│   │   ├── auth.routes.js             # Auth endpoints
│   │   └── user.routes.js             # User endpoints
│   └── index.js                        # Express server setup
├── .env.example                        # Environment variables template
├── .env                                # Environment variables (git ignored)
├── .gitignore                          # Git ignore file
├── serviceAccountKey.json              # Firebase Admin SDK key (git ignored)
└── package.json                        # Dependencies and scripts
```

---

## 📊 Database Structure

### Firestore Collection: `users`

```javascript
{
  trackingId: "550e8400-e29b-41d4-a716-446655440000",
  email: "user@example.com",
  name: "John Doe",
  createdAt: "2026-04-25T10:00:00Z",
  updatedAt: "2026-04-25T14:30:00Z",
  lastLogin: "2026-04-25T14:30:00Z",
  loginCount: 5,
  status: "active",  // active, suspended, deleted
  metadata: {
    signupSource: "web",
    browser: "Mozilla/5.0...",
    ipAddress: "192.168.1.1"
  }
}
```

### Realtime Database Path: `/users/{trackingId}`

Same structure as Firestore for data consistency.

---

## 🔄 User Tracking Flow

```
User Signup
    ↓
Firebase Auth creates user (uid)
    ↓
Generate unique tracking ID (UUID)
    ↓
Store in Firestore & Realtime Database
    ↓
Return tracking ID to frontend
    ↓
---
User Login
    ↓
Firebase Auth verifies credentials
    ↓
Lookup user by email → get tracking ID
    ↓
Update lastLogin & increment loginCount
    ↓
Return tracking ID + session info
```

---

## 🔑 Key Features

### ✅ Implemented
- Email/Password Authentication via Firebase
- Unique User Tracking IDs (UUID v4)
- User Profile Management
- Login Tracking (lastLogin, loginCount)
- User Metadata Collection (browser, IP, signup source)
- Dual Database Support (Firestore + Realtime DB)
- CORS Support for Frontend
- Error Handling
- Request Logging

### 🚀 To Add Later
- OAuth (Google, GitHub, etc.)
- JWT Token Verification (Admin SDK)
- User Roles & Permissions
- Rate Limiting
- Advanced Analytics
- File Upload Endpoints
- Model Management
- Analysis Results Storage

---

## 🔒 Security Best Practices

### Current Setup
- ✅ Firebase Authentication (industry standard)
- ✅ Test mode for development
- ✅ CORS configured for frontend origin
- ✅ Input validation
- ✅ Error messages (non-sensitive)

### For Production
1. **Enable Security Rules** in Firebase:
   ```javascript
   {
     "rules": {
       "users": {
         "$uid": {
           ".read": "$uid === auth.uid",
           ".write": "$uid === auth.uid"
         }
       }
     }
   }
   ```

2. **Use Environment Variables** for all credentials

3. **Enable Password Reset** in Firebase Auth

4. **Set Strong Password Policy**

5. **Enable Multi-Factor Authentication**

6. **Add API Rate Limiting**

7. **Use HTTPS Only** in production

---

## 📱 Frontend Integration

### Update frontend to use backend:

**1. Update login page** (`frontend/app/login/page.tsx`):
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    
    const data = await response.json()
    
    if (data.success) {
      // Store token and tracking ID
      localStorage.setItem('idToken', data.user.idToken)
      localStorage.setItem('trackingId', data.user.trackingId)
      router.push('/')
    } else {
      setError(data.error)
    }
  } catch (error) {
    setError('Login failed')
  }
}
```

**2. Create API client** (`frontend/lib/api.ts`):
```typescript
const API_URL = 'http://localhost:5000'

export async function loginUser(email: string, password: string) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  return response.json()
}

export async function signupUser(email: string, password: string, name: string) {
  const response = await fetch(`${API_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name })
  })
  return response.json()
}
```

---

## 🧪 Testing Endpoints

### Using cURL

**Test Signup:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

**Test Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Get User Info:**
```bash
curl http://localhost:5000/api/users/{trackingId}
```

### Using Postman

1. Import the provided Postman collection
2. Set `{{base_url}}` to `http://localhost:5000`
3. Run requests in sequence

---

## 🐛 Troubleshooting

### Firebase Initialization Error
**Problem:** "Firebase not initialized"
**Solution:** 
1. Check `.env` file has all Firebase credentials
2. Verify Firebase project is created
3. Enable Authentication and Database

### CORS Error
**Problem:** "Access-Control-Allow-Origin" error
**Solution:**
1. Check `FRONTEND_URL` in `.env`
2. Ensure frontend is at correct URL
3. Restart backend server

### Database Connection Error
**Problem:** "Cannot connect to database"
**Solution:**
1. Download Firebase service account key
2. Update `.env` with path to key
3. Verify Realtime Database/Firestore is enabled

### Port Already in Use
**Problem:** "Port 5000 already in use"
**Solution:**
```bash
# Change port in .env
PORT=5001

# Or kill existing process
kill -9 $(lsof -t -i :5000)
```

---

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Auth Guide](https://firebase.google.com/docs/auth)
- [Firebase Realtime Database](https://firebase.google.com/docs/database)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Express.js Guide](https://expressjs.com/)
- [Node.js Best Practices](https://nodejs.org/en/docs/)

---

## ✅ Verification Checklist

- [ ] Firebase project created
- [ ] Authentication enabled
- [ ] Database created (Firestore or Realtime DB)
- [ ] Service account key downloaded
- [ ] `.env` file filled with credentials
- [ ] Dependencies installed (`npm install`)
- [ ] Backend server running (`npm run dev`)
- [ ] Can call `/health` endpoint
- [ ] Can signup new user
- [ ] Can login existing user
- [ ] User tracking ID generated
- [ ] User stored in database

---

**Backend Status: Ready for Development** ✅

The backend is fully set up with Firebase authentication and user tracking. You can now start integrating with the frontend!
