from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from app.database import get_db
from app.models.models import NOTIFICATIONS
from app.utils.auth import get_current_user

router = APIRouter(prefix="/notifications", tags=["Notifications"])


def _oid(id_str: str):
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


def _fmt(n: dict) -> dict:
    n["id"] = str(n.pop("_id"))
    return n


@router.get("")
async def get_notifications(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    notes = await db[NOTIFICATIONS].find({"user_id": current_user["id"]}).sort("created_at", -1).limit(50).to_list(None)
    return [_fmt(n) for n in notes]


@router.put("/{notification_id}/read")
async def mark_read(
    notification_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    n = await db[NOTIFICATIONS].find_one({"_id": _oid(notification_id), "user_id": current_user["id"]})
    if not n:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")
    await db[NOTIFICATIONS].update_one({"_id": _oid(notification_id)}, {"$set": {"is_read": True}})
    n = await db[NOTIFICATIONS].find_one({"_id": _oid(notification_id)})
    return _fmt(n)


@router.put("/read-all")
async def mark_all_read(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    await db[NOTIFICATIONS].update_many({"user_id": current_user["id"], "is_read": False}, {"$set": {"is_read": True}})
    return {"message": "All notifications marked as read"}
