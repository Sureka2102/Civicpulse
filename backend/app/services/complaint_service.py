"""
Complaint service — business logic layer.
Routes call these functions; keeps route handlers thin.
"""
from sqlalchemy.orm import Session
from app.models.models import Complaint, ComplaintAssignment, UserRole
from app.ai.scpi import calculate_scpi
from app.ai.civictrust import assess_civictrust


def get_scpi_and_trust(
    db: Session,
    description: str,
    category: str,
    location_address: str | None,
    latitude: float | None,
    longitude: float | None,
    citizen_id: int,
    has_image: bool = False,
) -> tuple[float, object]:
    """Return (scpi_score, trust_status) for a new complaint."""
    recent_count = db.query(Complaint).filter(Complaint.citizen_id == citizen_id).count()
    recurrence = db.query(Complaint).filter(Complaint.category == category).count()

    trust = assess_civictrust(
        description=description,
        has_image=has_image,
        latitude=latitude,
        longitude=longitude,
        recent_submission_count=recent_count,
    )
    scpi = calculate_scpi(
        description=description,
        category=category,
        location_address=location_address,
        recurrence_count=recurrence,
        duplicate_count=0,
    )
    return scpi["scpi_score"], trust["trust_status"]


def get_worker_assignments(db: Session, worker_id: int):
    """Return all assignments for a field worker."""
    return (
        db.query(ComplaintAssignment)
        .filter(ComplaintAssignment.assigned_worker_id == worker_id)
        .all()
    )
