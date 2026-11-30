from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, field_validator, ConfigDict
from app.models.models import UserRole, ComplaintStatus, TrustStatus, AssignmentStatus


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    phone_number: Optional[str] = None
    role: UserRole = UserRole.citizen

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

    @field_validator("full_name")
    @classmethod
    def name_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Full name cannot be empty")
        return v.strip()


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    full_name: str
    email: str
    phone_number: Optional[str] = None
    role: UserRole
    department_id: Optional[str] = None
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    department_id: Optional[str] = None


# ── Department ────────────────────────────────────────────────────────────────

class DepartmentCreate(BaseModel):
    department_name: str
    description: Optional[str] = None
    contact_email: Optional[str] = None


class DepartmentOut(BaseModel):
    id: str
    department_name: str
    description: Optional[str] = None
    contact_email: Optional[str] = None
    created_at: datetime


# ── Complaint ─────────────────────────────────────────────────────────────────

class ComplaintCreate(BaseModel):
    complaint_title: str
    description: str
    category: str
    location_address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    @field_validator("description")
    @classmethod
    def description_min_length(cls, v):
        if len(v.strip()) < 20:
            raise ValueError("Description must be at least 20 characters")
        return v.strip()

    @field_validator("complaint_title")
    @classmethod
    def title_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Complaint title cannot be empty")
        return v.strip()


class ComplaintStatusUpdate(BaseModel):
    status: ComplaintStatus
    remarks: Optional[str] = None


class ComplaintTrustUpdate(BaseModel):
    trust_status: TrustStatus
    remarks: Optional[str] = None


class ComplaintAssignDepartment(BaseModel):
    department_id: str


class ComplaintAssignOfficer(BaseModel):
    officer_id: str


class ComplaintAssignWorker(BaseModel):
    worker_id: str


class ComplaintUpdateOut(BaseModel):
    id: str
    complaint_id: str
    previous_status: Optional[str] = None
    new_status: str
    remarks: Optional[str] = None
    created_at: datetime
    updated_by: str


class AssignmentOut(BaseModel):
    id: str
    complaint_id: str
    assigned_officer_id: Optional[str] = None
    assigned_worker_id: Optional[str] = None
    assigned_at: datetime
    assignment_status: AssignmentStatus


class ComplaintOut(BaseModel):
    id: str
    complaint_title: str
    description: str
    category: str
    citizen_id: str
    department_id: Optional[str] = None
    location_address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_path: Optional[str] = None
    status: ComplaintStatus
    trust_status: TrustStatus
    scpi_score: float
    created_at: datetime
    updated_at: datetime
    citizen_name: Optional[str] = None
    department_name: Optional[str] = None


# ── Resolution Evidence ───────────────────────────────────────────────────────

class EvidenceOut(BaseModel):
    id: str
    complaint_id: str
    uploaded_by: str
    before_image: Optional[str] = None
    after_image: Optional[str] = None
    resolution_notes: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    uploaded_at: datetime


# ── Notification ──────────────────────────────────────────────────────────────

class NotificationOut(BaseModel):
    id: str
    user_id: str
    complaint_id: Optional[str] = None
    message: str
    is_read: bool
    created_at: datetime


# ── Audit Log ─────────────────────────────────────────────────────────────────

class AuditLogOut(BaseModel):
    id: str
    user_id: Optional[str] = None
    action: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    details: Optional[str] = None
    created_at: datetime


# ── Dashboard ─────────────────────────────────────────────────────────────────

class CategoryCount(BaseModel):
    category: str
    count: int


class DeptCount(BaseModel):
    department: str
    count: int


class MonthlyCount(BaseModel):
    month: str
    count: int


# ── GIS ───────────────────────────────────────────────────────────────────────

class GISMarker(BaseModel):
    id: str
    complaint_title: str
    category: str
    status: ComplaintStatus
    latitude: float
    longitude: float
    scpi_score: float
    trust_status: TrustStatus


# ── SCPI ──────────────────────────────────────────────────────────────────────

class SCPIFactors(BaseModel):
    severity: float
    urgency: float
    public_impact: float
    location_criticality: float
    recurrence: float
    duplicate_density: float


class SCPIResult(BaseModel):
    scpi_score: float
    priority: str
    factors: SCPIFactors
    weights: SCPIFactors
    explanation: List[str]
    disclaimer: str


# ── CivicTrust ────────────────────────────────────────────────────────────────

class CivicTrustResult(BaseModel):
    trust_status: TrustStatus
    score: float
    flags: List[str]
    reasoning: str
    disclaimer: str
