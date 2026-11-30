from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.config import get_settings
from app.database import get_client, get_database
from app.middleware import RequestLoggingMiddleware
from app.routes.auth import router as auth_router
from app.routes.complaints import router as complaints_router
from app.routes.dashboard import router as dashboard_router
from app.routes.notifications import router as notifications_router
from app.routes.admin import dept_router, users_router
from app.routes.gis_audit import gis_router, audit_router
from app.routes.ai_routes import router as ai_router
from app.routes.assignments import router as assignments_router

settings = get_settings()


async def _ensure_defaults():
    """On every startup, create default accounts and departments if they don't exist."""
    from passlib.context import CryptContext
    from datetime import datetime
    pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
    db = get_database()
    now = datetime.utcnow()

    # Default accounts — never deleted
    default_users = [
        {"full_name": "Admin User",      "email": "admin@civicpulse.com",   "password": "admin123",   "role": "admin"},
        {"full_name": "Officer Ramesh",  "email": "officer@civicpulse.com", "password": "officer123", "role": "officer"},
        {"full_name": "Kumar Fieldwork", "email": "worker@civicpulse.com",  "password": "worker123",  "role": "fieldworker"},
        {"full_name": "Rahul Citizen",   "email": "citizen@civicpulse.com", "password": "citizen123", "role": "citizen"},
    ]
    for u in default_users:
        exists = await db["users"].find_one({"email": u["email"]})
        if not exists:
            await db["users"].insert_one({
                "full_name": u["full_name"],
                "email": u["email"],
                "hashed_password": pwd.hash(u["password"]),
                "phone_number": None,
                "role": u["role"],
                "department_id": None,
                "is_active": True,
                "created_at": now,
                "updated_at": now,
            })
            print(f"[INFO] Created default account: {u['email']}")

    # Default departments
    default_depts = [
        {"department_name": "Roads & Infrastructure", "description": "Road repairs, potholes, bridges", "contact_email": "roads@civic.gov"},
        {"department_name": "Water Supply",           "description": "Water pipelines and supply issues", "contact_email": "water@civic.gov"},
        {"department_name": "Sanitation & Garbage",   "description": "Garbage collection and sanitation", "contact_email": "sanitation@civic.gov"},
        {"department_name": "Drainage & Sewage",      "description": "Drainage systems and sewage", "contact_email": "drainage@civic.gov"},
        {"department_name": "Streetlights & Electrical", "description": "Public lighting and electrical", "contact_email": "lights@civic.gov"},
        {"department_name": "Public Health",          "description": "Public health and hygiene issues", "contact_email": "health@civic.gov"},
    ]
    for d in default_depts:
        exists = await db["departments"].find_one({"department_name": d["department_name"]})
        if not exists:
            await db["departments"].insert_one({**d, "created_at": now, "updated_at": now})
            print(f"[INFO] Created default department: {d['department_name']}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        client = get_client()
        await client.admin.command("ping")
        print("[INFO] MongoDB connected.")
    except Exception as e:
        print(f"[WARNING] MongoDB connection check failed: {e}")
    await _ensure_defaults()
    yield


app = FastAPI(
    title="CivicPulse AI",
    description="AI-Driven Smart Civic Priority Index and Trust Framework — Phase 2 Backend",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Request logging
app.add_middleware(RequestLoggingMiddleware)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Routers
API = "/api/v2"
app.include_router(auth_router, prefix=API)
app.include_router(complaints_router, prefix=API)
app.include_router(dashboard_router, prefix=API)
app.include_router(notifications_router, prefix=API)
app.include_router(dept_router, prefix=API)
app.include_router(users_router, prefix=API)
app.include_router(gis_router, prefix=API)
app.include_router(audit_router, prefix=API)
app.include_router(ai_router, prefix=API)
app.include_router(assignments_router, prefix=API)


@app.get("/", tags=["Health"])
def root():
    return {
        "app": settings.APP_NAME,
        "version": "2.0.0",
        "status": "running",
        "phase": "Phase 2 — Backend Development",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok"}
