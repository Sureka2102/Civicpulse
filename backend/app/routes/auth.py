from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime, timezone
from app.database import get_db
from app.models.models import USERS
from app.schemas.schemas import UserRegister, UserLogin, TokenResponse, UserOut, UserUpdate
from app.utils.auth import hash_password, verify_password, create_access_token, get_current_user
from app.utils.helpers import log_action

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _user_out(u: dict) -> UserOut:
    return UserOut(
        id=str(u["_id"]),
        full_name=u["full_name"],
        email=u["email"],
        phone_number=u.get("phone_number"),
        role=u["role"],
        department_id=u.get("department_id"),
        is_active=u.get("is_active", True),
        created_at=u["created_at"],
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister, db: AsyncIOMotorDatabase = Depends(get_db)):
    if await db[USERS].find_one({"email": payload.email.lower()}):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    now = _now()
    doc = {
        "full_name": payload.full_name.strip(),
        "email": payload.email.lower(),
        "hashed_password": hash_password(payload.password),
        "phone_number": payload.phone_number,
        "role": payload.role.value,
        "department_id": None,
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    }
    result = await db[USERS].insert_one(doc)
    doc["_id"] = result.inserted_id
    user_id = str(result.inserted_id)

    await log_action(db, user_id, "User Registered", "User", user_id, f"Role: {payload.role.value}")
    token = create_access_token({"sub": user_id, "role": payload.role.value})
    return TokenResponse(access_token=token, user=_user_out(doc))


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin, db: AsyncIOMotorDatabase = Depends(get_db)):
    user = await db[USERS].find_one({"email": payload.email.lower(), "is_active": True})
    if not user or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    user_id = str(user["_id"])
    await log_action(db, user_id, "User Login", "User", user_id)
    token = create_access_token({"sub": user_id, "role": user["role"]})
    return TokenResponse(access_token=token, user=_user_out(user))


@router.get("/me", response_model=UserOut)
async def get_me(current_user: dict = Depends(get_current_user)):
    return _user_out(current_user)


@router.put("/me", response_model=UserOut)
async def update_me(
    payload: UserUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    from bson import ObjectId
    updates = {"updated_at": _now()}
    if payload.full_name:
        updates["full_name"] = payload.full_name.strip()
    if payload.phone_number is not None:
        updates["phone_number"] = payload.phone_number
    if payload.department_id is not None:
        updates["department_id"] = payload.department_id

    await db[USERS].update_one({"_id": ObjectId(current_user["id"])}, {"$set": updates})
    updated = await db[USERS].find_one({"_id": ObjectId(current_user["id"])})
    await log_action(db, current_user["id"], "Profile Updated", "User", current_user["id"])
    return _user_out(updated)
