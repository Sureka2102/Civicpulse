"""
Notification service — MongoDB-based notification creation helpers.
"""
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.utils.helpers import create_notification


async def notify_status_change(db: AsyncIOMotorDatabase, citizen_id: str,
                                complaint_title: str, new_status: str, complaint_id: str):
    await create_notification(
        db, citizen_id,
        f"Your complaint '{complaint_title}' status updated to: {new_status}",
        complaint_id,
    )


async def notify_department_assigned(db: AsyncIOMotorDatabase, citizen_id: str,
                                      complaint_title: str, complaint_id: str):
    await create_notification(
        db, citizen_id,
        f"Your complaint '{complaint_title}' has been assigned to a department.",
        complaint_id,
    )


async def notify_officer_assigned(db: AsyncIOMotorDatabase, officer_id: str,
                                   complaint_title: str, complaint_id: str):
    await create_notification(
        db, officer_id,
        f"Complaint '{complaint_title}' has been assigned to you for review.",
        complaint_id,
    )


async def notify_worker_assigned(db: AsyncIOMotorDatabase, worker_id: str,
                                  citizen_id: str, complaint_title: str, complaint_id: str):
    await create_notification(db, worker_id, f"New task assigned: '{complaint_title}'.", complaint_id)
    await create_notification(
        db, citizen_id,
        f"A field worker has been assigned to your complaint '{complaint_title}'.",
        complaint_id,
    )


async def notify_resolved(db: AsyncIOMotorDatabase, citizen_id: str,
                           complaint_title: str, complaint_id: str):
    await create_notification(
        db, citizen_id,
        f"Your complaint '{complaint_title}' has been resolved.",
        complaint_id,
    )
