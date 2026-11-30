from fastapi import APIRouter, Depends, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, List
from app.database import get_db
from app.models.models import COMPLAINTS, AUDIT_LOGS, UserRole
from app.utils.auth import get_current_user, require_role

gis_router = APIRouter(prefix="/gis", tags=["GIS"])
audit_router = APIRouter(prefix="/audit", tags=["Audit Logs"])


# ── GIS ───────────────────────────────────────────────────────────────────────

@gis_router.get("/markers")
async def get_markers(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
    department_id: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    min_lat: Optional[float] = Query(None),
    max_lat: Optional[float] = Query(None),
    min_lng: Optional[float] = Query(None),
    max_lng: Optional[float] = Query(None),
):
    q = {"latitude": {"$ne": None}, "longitude": {"$ne": None}}
    if department_id:
        q["department_id"] = department_id
    if status_filter:
        q["status"] = status_filter
    if min_lat is not None:
        q.setdefault("latitude", {})
        if isinstance(q["latitude"], dict):
            q["latitude"]["$gte"] = min_lat
        else:
            q["latitude"] = {"$gte": min_lat}
    if max_lat is not None:
        if isinstance(q.get("latitude"), dict):
            q["latitude"]["$lte"] = max_lat
        else:
            q["latitude"] = {"$lte": max_lat}
    if min_lng is not None:
        q["longitude"] = {"$gte": min_lng}
    if max_lng is not None:
        if isinstance(q.get("longitude"), dict):
            q["longitude"]["$lte"] = max_lng
        else:
            q["longitude"] = {"$lte": max_lng}

    complaints = await db[COMPLAINTS].find(q).limit(500).to_list(None)
    return [
        {
            "id": str(c["_id"]),
            "complaint_title": c.get("complaint_title"),
            "category": c.get("category"),
            "status": c.get("status"),
            "latitude": c.get("latitude"),
            "longitude": c.get("longitude"),
            "scpi_score": c.get("scpi_score"),
            "trust_status": c.get("trust_status"),
        }
        for c in complaints
    ]


# ── Audit Logs ────────────────────────────────────────────────────────────────

@audit_router.get("")
async def get_audit_logs(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=500),
):
    logs = await db[AUDIT_LOGS].find().sort("created_at", -1).skip(skip).limit(limit).to_list(None)
    for log in logs:
        log["id"] = str(log.pop("_id"))
    return logs
