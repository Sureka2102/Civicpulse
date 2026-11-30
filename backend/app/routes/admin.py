from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from typing import List
from datetime import datetime, timezone
from app.database import get_db
from app.models.models import USERS, DEPARTMENTS, UserRole
from app.schemas.schemas import DepartmentCreate, UserUpdate
from app.utils.auth import require_role, get_current_user
from app.utils.helpers import log_action

dept_router = APIRouter(prefix="/departments", tags=["Departments"])
users_router = APIRouter(prefix="/users", tags=["Users"])


def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _oid(id_str: str):
    try:
        return ObjectId(id_str)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


def _fmt_dept(d: dict) -> dict:
    d["id"] = str(d.pop("_id"))
    return d


def _fmt_user(u: dict) -> dict:
    u["id"] = str(u.pop("_id"))
    u.pop("hashed_password", None)
    return u


# ── Departments ───────────────────────────────────────────────────────────────

@dept_router.get("")
async def list_departments(db: AsyncIOMotorDatabase = Depends(get_db), _: dict = Depends(get_current_user)):
    depts = await db[DEPARTMENTS].find().sort("department_name", 1).to_list(None)
    return [_fmt_dept(d) for d in depts]


@dept_router.post("", status_code=status.HTTP_201_CREATED)
async def create_department(
    payload: DepartmentCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    if await db[DEPARTMENTS].find_one({"department_name": payload.department_name}):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Department already exists")
    now = _now()
    doc = {**payload.model_dump(), "created_at": now, "updated_at": now}
    result = await db[DEPARTMENTS].insert_one(doc)
    doc["_id"] = result.inserted_id
    await log_action(db, current_user["id"], "Department Created", "Department", details=payload.department_name)
    return _fmt_dept(doc)


@dept_router.put("/{dept_id}")
async def update_department(
    dept_id: str,
    payload: DepartmentCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    dept = await db[DEPARTMENTS].find_one({"_id": _oid(dept_id)})
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    updates = {**payload.model_dump(exclude_unset=True), "updated_at": _now()}
    await db[DEPARTMENTS].update_one({"_id": _oid(dept_id)}, {"$set": updates})
    await log_action(db, current_user["id"], "Department Updated", "Department", dept_id)
    dept = await db[DEPARTMENTS].find_one({"_id": _oid(dept_id)})
    return _fmt_dept(dept)


# ── Users (Admin) ─────────────────────────────────────────────────────────────

@users_router.get("/fieldworkers")
async def list_fieldworkers(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    workers = await db[USERS].find({"role": "fieldworker", "is_active": True}).to_list(None)
    return [_fmt_user(w) for w in workers]


@users_router.get("")
async def list_users(
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    users = await db[USERS].find().sort("created_at", -1).to_list(None)
    return [_fmt_user(u) for u in users]


@users_router.get("/{user_id}")
async def get_user(
    user_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    user = await db[USERS].find_one({"_id": _oid(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return _fmt_user(user)


@users_router.put("/{user_id}/role")
async def update_user_role(
    user_id: str,
    role: UserRole,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    user = await db[USERS].find_one({"_id": _oid(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    old_role = user["role"]
    await db[USERS].update_one({"_id": _oid(user_id)}, {"$set": {"role": role.value, "updated_at": _now()}})
    await log_action(db, current_user["id"], "Role Changed", "User", user_id, f"{old_role} → {role.value}")
    return {"message": f"Role updated to {role.value}"}


@users_router.put("/{user_id}/deactivate")
async def deactivate_user(
    user_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    user = await db[USERS].find_one({"_id": _oid(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await db[USERS].update_one({"_id": _oid(user_id)}, {"$set": {"is_active": False, "updated_at": _now()}})
    await log_action(db, current_user["id"], "User Deactivated", "User", user_id)
    return {"message": "User deactivated"}


@users_router.put("/{user_id}/activate")
async def activate_user(
    user_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    user = await db[USERS].find_one({"_id": _oid(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await db[USERS].update_one({"_id": _oid(user_id)}, {"$set": {"is_active": True, "updated_at": _now()}})
    await log_action(db, current_user["id"], "User Activated", "User", user_id)
    return {"message": "User activated"}


@users_router.put("/{user_id}/department")
async def assign_user_department(
    user_id: str,
    department_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(require_role(UserRole.admin)),
):
    user = await db[USERS].find_one({"_id": _oid(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await db[USERS].update_one({"_id": _oid(user_id)}, {"$set": {"department_id": department_id, "updated_at": _now()}})
    await log_action(db, current_user["id"], "Department Assigned to User", "User", user_id, f"Department ID: {department_id}")
    return {"message": f"Department {department_id} assigned to user {user_id}"}
