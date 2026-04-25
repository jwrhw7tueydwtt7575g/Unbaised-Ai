"""
FastAPI Main Application
Unbiased AI Dashboard Backend
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from datetime import datetime
from dotenv import load_dotenv
from src.routes import auth, users, upload

load_dotenv()

app = FastAPI(
    title="Unbiased AI Dashboard Backend",
    description="Backend for Unbiased AI Dashboard with Firebase Auth and GCS uploads",
    version="1.0.0"
)

# ── CORS ────────────────────────────────────────────────────────

# CORS configuration from environment
# Expects a comma-separated string of origins: "http://localhost:3000,http://localhost:3001"
cors_origins_str = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001")
origins = [origin.strip() for origin in cors_origins_str.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request Logging ──────────────────────────────────────────────

@app.middleware("http")
async def log_requests(request: Request, call_next):
    print(f"{datetime.utcnow().isoformat()} - {request.method} {request.url.path}")
    response = await call_next(request)
    return response

# ── Health ───────────────────────────────────────────────────────

@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "message": "Unbiased AI Backend is running"
    }

@app.get("/")
async def root():
    return {
        "name": "Unbiased AI Dashboard Backend",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "auth": "/api/auth",
            "users": "/api/users",
            "upload": "/api/upload",
            "docs": "/docs"
        }
    }

# ── Routers ──────────────────────────────────────────────────────

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(upload.router)

# ── Error Handlers ───────────────────────────────────────────────

@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    return JSONResponse(
        status_code=404,
        content={"success": False, "error": "Route not found", "path": str(request.url.path)}
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    print(f"❌ Server error: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={"success": False, "error": "Internal server error"}
    )

# ── Startup ──────────────────────────────────────────────────────

@app.on_event("startup")
async def startup_event():
    port = os.getenv('PORT', '5000')
    print("\n")
    print("╔══════════════════════════════════════════════════════╗")
    print("║   🚀 Unbiased AI Backend Server Started             ║")
    print(f"║   🔗 Running on http://localhost:{port}               ║")
    print(f"║   🌍 Frontend: {os.getenv('FRONTEND_URL', 'http://localhost:3000'):41}║")
    print("║   ✅ Firebase Auth + GCS Uploads Ready              ║")
    print("╚══════════════════════════════════════════════════════╝")
    print("\n📝 Routes:")
    print("   POST /api/auth/signup   - Register user")
    print("   POST /api/auth/login    - Login (returns real idToken)")
    print("   POST /api/auth/logout   - Logout")
    print("   POST /api/auth/verify   - Verify Firebase token")
    print("   POST /api/upload        - Upload files to GCS (user subfolder)")
    print("   GET  /api/upload/files/{user_id} - List user files")
    print("   GET  /api/users/{id}    - Get user by ID")
    print("   GET  /docs              - Swagger UI\n")

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 5000))
    uvicorn.run("src.main:app", host="0.0.0.0", port=port, reload=True)
