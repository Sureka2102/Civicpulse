from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.models.models import AUDIT_LOGS, NOTIFICATIONS


def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


async def log_action(db: AsyncIOMotorDatabase, user_id: str, action: str,
                     entity_type: str = None, entity_id: str = None, details: str = None):
    await db[AUDIT_LOGS].insert_one({
        "user_id": user_id,
        "action": action,
        "entity_type": entity_type,
        "entity_id": entity_id,
        "details": details,
        "created_at": _now(),
    })


async def create_notification(db: AsyncIOMotorDatabase, user_id: str,
                               message: str, complaint_id: str = None):
    await db[NOTIFICATIONS].insert_one({
        "user_id": user_id,
        "complaint_id": complaint_id,
        "message": message,
        "is_read": False,
        "created_at": _now(),
    })
