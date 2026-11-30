import enum
from datetime import datetime, timezone
from typing import Optional
from bson import ObjectId
from pydantic import BaseModel, Field, ConfigDict


def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


# ── Enums ─────────────────────────────────────────────────────────────────────

class UserRole(str, enum.Enum):
    citizen = "citizen"
    officer = "officer"
    fieldworker = "fieldworker"
    admin = "admin"


class ComplaintStatus(str, enum.Enum):
    submitted = "Submitted"
    under_review = "Under Review"
    assigned = "Assigned"
    in_progress = "In Progress"
    resolved = "Resolved"
    rejected = "Rejected"


class TrustStatus(str, enum.Enum):
    pending = "Pending"
    verified = "Verified"
    needs_verification = "Needs Verification"
    suspicious = "Suspicious"


class AssignmentStatus(str, enum.Enum):
    pending = "Pending"
    accepted = "Accepted"
    in_progress = "In Progress"
    completed = "Completed"


# ── Collection names ──────────────────────────────────────────────────────────

USERS = "users"
DEPARTMENTS = "departments"
COMPLAINTS = "complaints"
ASSIGNMENTS = "complaint_assignments"
UPDATES = "complaint_updates"
EVIDENCE = "resolution_evidence"
NOTIFICATIONS = "notifications"
AUDIT_LOGS = "audit_logs"
