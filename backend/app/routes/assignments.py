from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from pydantic import BaseModel
from app.database import get_db
from app.models.models import ASSIGNMENTS, COMPLAINTS, USERS, AssignmentStatus, UserRole
from app.utils.auth import require_role
from app.utils.helpers import log_action, create_notification

router = APIRouter(prefix="/assignments", tags=["Assignments"])


def _oid(id_str: str):
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


class AssignmentStatusUpdate(BaseModel):
    status: AssignmentStatus


@router.put("/{assignment_id}/status")
async def update_assignment_status(
    assignment_id: str,
    payload: AssignmentStatusUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.fieldworker, UserRole.officer, UserRole.admin)),
):
    a = await db[ASSIGNMENTS].find_one({"_id": _oid(assignment_id)})
    if not a:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")

    if current_user.get("role") == UserRole.fieldworker.value and a.get("assigned_worker_id") != current_user["id"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    await db[ASSIGNMENTS].update_one({"_id": _oid(assignment_id)}, {"$set": {"assignment_status": payload.status.value}})
    await log_action(db, current_user["id"], "Assignment Status Updated", "Assignment", assignment_id, f"New status: {payload.status.value}")

    # Send notifications when field worker completes a task
    if payload.status == AssignmentStatus.completed:
        complaint_id = a.get("complaint_id")
        complaint = await db[COMPLAINTS].find_one({"_id": _oid(complaint_id)}) if complaint_id else None
        title = complaint.get("complaint_title", "your complaint") if complaint else "your complaint"

        # Notify the citizen
        if complaint and complaint.get("citizen_id"):
            await create_notification(
                db, complaint["citizen_id"],
                f"Good news! The field worker has completed the task for your complaint '{title}'. Please review and confirm.",
                complaint_id,
            )

        # Notify all officers assigned to this complaint
        officer_assignments = await db[ASSIGNMENTS].find(
            {"complaint_id": complaint_id, "assigned_officer_id": {"$ne": None}}
        ).to_list(None)
        notified_officers = set()
        for oa in officer_assignments:
            oid = oa.get("assigned_officer_id")
            if oid and oid not in notified_officers:
                await create_notification(
                    db, oid,
                    f"Field worker has completed the task for complaint '{title}'. Please review and close.",
                    complaint_id,
                )
                notified_officers.add(oid)

        # Also notify officers in the complaint's department
        if complaint and complaint.get("department_id"):
            dept_officers = await db[USERS].find(
                {"role": UserRole.officer.value, "department_id": complaint["department_id"], "is_active": True}
            ).to_list(None)
            for officer in dept_officers:
                oid = str(officer["_id"])
                if oid not in notified_officers:
                    await create_notification(
                        db, oid,
                        f"Field worker has completed the task for complaint '{title}'. Please review and close.",
                        complaint_id,
                    )
                    notified_officers.add(oid)

    return {"id": assignment_id, "assignment_status": payload.status.value}
