from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime, timezone
from app.database import get_db
from app.models.models import USERS, COMPLAINTS, ASSIGNMENTS, DEPARTMENTS, UserRole, ComplaintStatus
from app.utils.auth import require_role

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def _oid(id_str: str):
    try:
        return ObjectId(id_str)
    except Exception:
        return None


async def _enrich_list(db, complaints):
    result = []
    for c in complaints:
        c["id"] = str(c.pop("_id"))
        if c.get("citizen_id"):
            u = await db[USERS].find_one({"_id": _oid(c["citizen_id"])}, {"full_name": 1})
            c["citizen_name"] = u["full_name"] if u else None
        if c.get("department_id"):
            d = await db[DEPARTMENTS].find_one({"_id": _oid(c["department_id"])}, {"department_name": 1})
            c["department_name"] = d["department_name"] if d else None
        result.append(c)
    return result


@router.get("/citizen")
async def citizen_dashboard(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.citizen)),
):
    q = {"citizen_id": current_user["id"]}
    total = await db[COMPLAINTS].count_documents(q)
    submitted = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.submitted.value})
    in_progress = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.in_progress.value})
    resolved = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.resolved.value})
    recent = await db[COMPLAINTS].find(q).sort("created_at", -1).limit(5).to_list(None)
    return {"total": total, "submitted": submitted, "in_progress": in_progress, "resolved": resolved, "recent": await _enrich_list(db, recent)}


@router.get("/officer")
async def officer_dashboard(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.officer)),
):
    q = {}
    if current_user.get("department_id"):
        q["department_id"] = current_user["department_id"]
    total = await db[COMPLAINTS].count_documents(q)
    new = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.submitted.value})
    under_review = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.under_review.value})
    assigned = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.assigned.value})
    in_progress = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.in_progress.value})
    resolved = await db[COMPLAINTS].count_documents({**q, "status": ComplaintStatus.resolved.value})
    recent = await db[COMPLAINTS].find(q).sort("scpi_score", -1).limit(5).to_list(None)
    return {"total": total, "new": new, "under_review": under_review, "assigned": assigned, "in_progress": in_progress, "resolved": resolved, "recent": await _enrich_list(db, recent)}


@router.get("/worker")
async def worker_dashboard(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.fieldworker)),
):
    assignments = await db[ASSIGNMENTS].find({"assigned_worker_id": current_user["id"]}).to_list(None)
    tasks = []
    for a in assignments:
        a["id"] = str(a.pop("_id"))
        # enrich with complaint details
        complaint = await db[COMPLAINTS].find_one({"_id": _oid(a["complaint_id"])})
        if complaint:
            a["complaint_title"] = complaint.get("complaint_title", "")
            a["description"] = complaint.get("description", "")
            a["category"] = complaint.get("category", "")
            a["location_address"] = complaint.get("location_address", "")
            a["latitude"] = complaint.get("latitude")
            a["longitude"] = complaint.get("longitude")
            a["scpi_score"] = complaint.get("scpi_score", 0)
            a["complaint_status"] = complaint.get("status", "")
        tasks.append(a)
    total = len(tasks)
    pending = sum(1 for a in tasks if a.get("assignment_status") == "Pending")
    in_progress = sum(1 for a in tasks if a.get("assignment_status") == "In Progress")
    completed = sum(1 for a in tasks if a.get("assignment_status") == "Completed")
    return {"total_tasks": total, "pending": pending, "in_progress": in_progress, "completed": completed, "tasks": tasks}


@router.get("/admin")
async def admin_dashboard(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    total_users = await db[USERS].count_documents({})
    total_citizens = await db[USERS].count_documents({"role": UserRole.citizen.value})
    total_officers = await db[USERS].count_documents({"role": UserRole.officer.value})
    total_fieldworkers = await db[USERS].count_documents({"role": UserRole.fieldworker.value})
    total_complaints = await db[COMPLAINTS].count_documents({})
    pending = await db[COMPLAINTS].count_documents({"status": {"$in": [ComplaintStatus.submitted.value, ComplaintStatus.under_review.value]}})
    resolved = await db[COMPLAINTS].count_documents({"status": ComplaintStatus.resolved.value})

    dept_pipeline = [
        {"$lookup": {"from": DEPARTMENTS, "localField": "department_id", "foreignField": "_id", "as": "dept"}},
        {"$group": {"_id": "$department_id", "count": {"$sum": 1}}},
    ]
    dept_rows = await db[COMPLAINTS].aggregate(dept_pipeline).to_list(None)
    by_department = []
    for row in dept_rows:
        dept_name = "Unassigned"
        if row["_id"]:
            d = await db[DEPARTMENTS].find_one({"_id": _oid(row["_id"])}, {"department_name": 1})
            if d:
                dept_name = d["department_name"]
        by_department.append({"department": dept_name, "count": row["count"]})

    cat_pipeline = [{"$group": {"_id": "$category", "count": {"$sum": 1}}}]
    cat_rows = await db[COMPLAINTS].aggregate(cat_pipeline).to_list(None)
    by_category = [{"category": r["_id"], "count": r["count"]} for r in cat_rows]

    year = datetime.now(timezone.utc).year
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    monthly_pipeline = [
        {"$match": {"created_at": {"$gte": datetime(year, 1, 1), "$lt": datetime(year + 1, 1, 1)}}},
        {"$group": {"_id": {"$month": "$created_at"}, "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}},
    ]
    monthly_rows = await db[COMPLAINTS].aggregate(monthly_pipeline).to_list(None)
    monthly_stats = [{"month": month_names[r["_id"] - 1], "count": r["count"]} for r in monthly_rows]

    return {
        "total_users": total_users, "total_citizens": total_citizens,
        "total_officers": total_officers, "total_fieldworkers": total_fieldworkers,
        "total_complaints": total_complaints, "pending_complaints": pending,
        "resolved_complaints": resolved, "by_department": by_department,
        "by_category": by_category, "monthly_stats": monthly_stats,
    }
