from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from typing import Optional, List
from datetime import datetime, timezone
from app.database import get_db
from app.models.models import COMPLAINTS, USERS, DEPARTMENTS, ASSIGNMENTS, UPDATES, EVIDENCE, UserRole, ComplaintStatus, TrustStatus
from app.schemas.schemas import ComplaintCreate, ComplaintStatusUpdate, ComplaintTrustUpdate, ComplaintAssignDepartment, ComplaintAssignOfficer, ComplaintAssignWorker
from app.utils.auth import get_current_user, require_role
from app.utils.files import save_upload
from app.utils.helpers import log_action, create_notification
from app.ai.scpi import calculate_scpi
from app.ai.civictrust import assess_civictrust

router = APIRouter(prefix="/complaints", tags=["Complaints"])


def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _oid(id_str: str):
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


async def _enrich(db, c: dict) -> dict:
    c["id"] = str(c.pop("_id"))
    if c.get("citizen_id"):
        u = await db[USERS].find_one({"_id": _oid(c["citizen_id"])}, {"full_name": 1})
        c["citizen_name"] = u["full_name"] if u else None
    if c.get("department_id"):
        d = await db[DEPARTMENTS].find_one({"_id": _oid(c["department_id"])}, {"department_name": 1})
        c["department_name"] = d["department_name"] if d else None
    return c


@router.post("", status_code=status.HTTP_201_CREATED)
async def submit_complaint(
    payload: ComplaintCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.citizen)),
):
    recent_count = await db[COMPLAINTS].count_documents({"citizen_id": current_user["id"]})
    trust = assess_civictrust(payload.description, False, payload.latitude, payload.longitude, recent_count)
    recurrence = await db[COMPLAINTS].count_documents({"category": payload.category})
    scpi = calculate_scpi(payload.description, payload.category, payload.location_address, recurrence, 0)

    now = _now()
    doc = {
        "complaint_title": payload.complaint_title,
        "description": payload.description,
        "category": payload.category,
        "citizen_id": current_user["id"],
        "department_id": None,
        "location_address": payload.location_address,
        "latitude": payload.latitude,
        "longitude": payload.longitude,
        "image_path": None,
        "status": ComplaintStatus.submitted.value,
        "trust_status": trust["trust_status"].value,
        "scpi_score": scpi["scpi_score"],
        "created_at": now,
        "updated_at": now,
    }
    result = await db[COMPLAINTS].insert_one(doc)
    doc["_id"] = result.inserted_id
    await log_action(db, current_user["id"], "Complaint Submitted", "Complaint", str(result.inserted_id), f"Title: {payload.complaint_title}")
    return await _enrich(db, doc)


@router.get("")
async def list_complaints(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
    category: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    department_id: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=200),
):
    q = {}
    role = current_user.get("role")
    if role == UserRole.citizen.value:
        q["citizen_id"] = current_user["id"]
    elif role == UserRole.officer.value:
        if current_user.get("department_id"):
            q["department_id"] = current_user["department_id"]
    elif role == UserRole.fieldworker.value:
        assigned = await db[ASSIGNMENTS].distinct("complaint_id", {"assigned_worker_id": current_user["id"]})
        q["_id"] = {"$in": [_oid(i) for i in assigned]}

    if category:
        q["category"] = category
    if status_filter:
        q["status"] = status_filter
    if department_id and role in [UserRole.admin.value, UserRole.officer.value]:
        q["department_id"] = department_id

    cursor = db[COMPLAINTS].find(q).sort("scpi_score", -1).skip(skip).limit(limit)
    return [await _enrich(db, c) async for c in cursor]


@router.get("/{complaint_id}")
async def get_complaint(
    complaint_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if current_user.get("role") == UserRole.citizen.value and c["citizen_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    return await _enrich(db, c)


@router.put("/{complaint_id}/status")
async def update_status(
    complaint_id: str,
    payload: ComplaintStatusUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.officer, UserRole.admin)),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")

    prev = c["status"]
    await db[COMPLAINTS].update_one({"_id": _oid(complaint_id)}, {"$set": {"status": payload.status.value, "updated_at": _now()}})
    await db[UPDATES].insert_one({"complaint_id": complaint_id, "updated_by": current_user["id"], "previous_status": prev, "new_status": payload.status.value, "remarks": payload.remarks, "created_at": _now()})
    await create_notification(db, c["citizen_id"], f"Your complaint '{c['complaint_title']}' status updated to: {payload.status.value}", complaint_id)
    await log_action(db, current_user["id"], "Status Updated", "Complaint", complaint_id, f"{prev} → {payload.status.value}")
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    return await _enrich(db, c)


@router.put("/{complaint_id}/trust")
async def update_trust(
    complaint_id: str,
    payload: ComplaintTrustUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.officer, UserRole.admin)),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    await db[COMPLAINTS].update_one({"_id": _oid(complaint_id)}, {"$set": {"trust_status": payload.trust_status.value, "updated_at": _now()}})
    await log_action(db, current_user["id"], "CivicTrust Updated", "Complaint", complaint_id, f"Set to: {payload.trust_status.value}")
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    return await _enrich(db, c)


@router.put("/{complaint_id}/assign/department")
async def assign_department(
    complaint_id: str,
    payload: ComplaintAssignDepartment,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.officer, UserRole.admin)),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    updates = {"department_id": payload.department_id, "updated_at": _now()}
    if c["status"] == ComplaintStatus.submitted.value:
        updates["status"] = ComplaintStatus.assigned.value
    await db[COMPLAINTS].update_one({"_id": _oid(complaint_id)}, {"$set": updates})
    await log_action(db, current_user["id"], "Department Assigned", "Complaint", complaint_id, f"Department ID: {payload.department_id}")
    await create_notification(db, c["citizen_id"], f"Your complaint '{c['complaint_title']}' has been assigned to a department.", complaint_id)
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    return await _enrich(db, c)


@router.post("/{complaint_id}/assign/officer")
async def assign_officer(
    complaint_id: str,
    payload: ComplaintAssignOfficer,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    officer = await db[USERS].find_one({"_id": _oid(payload.officer_id), "role": UserRole.officer.value})
    if not officer:
        raise HTTPException(status_code=404, detail="Officer not found")
    await db[ASSIGNMENTS].insert_one({"complaint_id": complaint_id, "assigned_officer_id": payload.officer_id, "assigned_worker_id": None, "assigned_at": _now(), "assignment_status": "Pending"})
    await create_notification(db, payload.officer_id, f"Complaint '{c['complaint_title']}' has been assigned to you for review.", complaint_id)
    await log_action(db, current_user["id"], "Officer Assigned", "Complaint", complaint_id, f"Officer ID: {payload.officer_id}")
    return {"message": "Officer assigned successfully"}


@router.post("/{complaint_id}/assign/worker")
async def assign_worker(
    complaint_id: str,
    payload: ComplaintAssignWorker,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.officer, UserRole.admin)),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    worker = await db[USERS].find_one({"_id": _oid(payload.worker_id), "role": UserRole.fieldworker.value})
    if not worker:
        raise HTTPException(status_code=404, detail="Field worker not found")
    await db[ASSIGNMENTS].insert_one({"complaint_id": complaint_id, "assigned_officer_id": None, "assigned_worker_id": payload.worker_id, "assigned_at": _now(), "assignment_status": "Pending"})
    await db[COMPLAINTS].update_one({"_id": _oid(complaint_id)}, {"$set": {"status": ComplaintStatus.in_progress.value, "updated_at": _now()}})
    await create_notification(db, payload.worker_id, f"New task assigned: '{c['complaint_title']}'.", complaint_id)
    await create_notification(db, c["citizen_id"], f"A field worker has been assigned to your complaint '{c['complaint_title']}'.", complaint_id)
    await log_action(db, current_user["id"], "Worker Assigned", "Complaint", complaint_id, f"Worker ID: {payload.worker_id}")
    return {"message": "Field worker assigned successfully"}


@router.get("/{complaint_id}/history")
async def get_history(
    complaint_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if current_user.get("role") == UserRole.citizen.value and c["citizen_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    updates = await db[UPDATES].find({"complaint_id": complaint_id}).sort("created_at", 1).to_list(None)
    for u in updates:
        u["id"] = str(u.pop("_id"))
    return updates


@router.post("/{complaint_id}/image")
async def upload_image(
    complaint_id: str,
    file: UploadFile = File(...),
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if current_user.get("role") == UserRole.citizen.value and c["citizen_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    path = await save_upload(file, "complaints")
    recent_count = await db[COMPLAINTS].count_documents({"citizen_id": c["citizen_id"]})
    trust = assess_civictrust(c["description"], True, c.get("latitude"), c.get("longitude"), recent_count)
    await db[COMPLAINTS].update_one({"_id": _oid(complaint_id)}, {"$set": {"image_path": path, "trust_status": trust["trust_status"].value, "updated_at": _now()}})
    await log_action(db, current_user["id"], "Image Uploaded", "Complaint", complaint_id)
    return {"image_path": path, "trust_status": trust["trust_status"].value}


@router.post("/{complaint_id}/evidence")
async def upload_evidence(
    complaint_id: str,
    resolution_notes: str = "",
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    before_image: Optional[UploadFile] = File(None),
    after_image: Optional[UploadFile] = File(None),
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.fieldworker, UserRole.officer)),
):
    c = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    before_path = await save_upload(before_image, "evidence") if before_image else None
    after_path = await save_upload(after_image, "evidence") if after_image else None
    now = _now()
    doc = {"complaint_id": complaint_id, "uploaded_by": current_user["id"], "before_image": before_path, "after_image": after_path, "resolution_notes": resolution_notes, "latitude": latitude, "longitude": longitude, "uploaded_at": now}
    result = await db[EVIDENCE].insert_one(doc)
    if after_path:
        await db[COMPLAINTS].update_one({"_id": _oid(complaint_id)}, {"$set": {"status": ComplaintStatus.resolved.value, "updated_at": _now()}})
        await create_notification(db, c["citizen_id"], f"Your complaint '{c['complaint_title']}' has been resolved.", complaint_id)
    await log_action(db, current_user["id"], "Evidence Uploaded", "Complaint", complaint_id)
    doc["id"] = str(result.inserted_id)
    doc.pop("_id", None)
    return doc
