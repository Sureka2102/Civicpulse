from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from app.ai.scpi import calculate_scpi
from app.ai.civictrust import assess_civictrust
from app.utils.auth import get_current_user

router = APIRouter(prefix="/ai", tags=["AI Services"])


class SCPIRequest(BaseModel):
    description: str
    category: str
    location_address: Optional[str] = None
    recurrence_count: int = 0
    duplicate_count: int = 0


class CivicTrustRequest(BaseModel):
    description: str
    has_image: bool = False
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    recent_submission_count: int = 0


@router.post("/scpi")
def scpi_calculate(
    payload: SCPIRequest,
    _: dict = Depends(get_current_user),
):
    return calculate_scpi(
        description=payload.description,
        category=payload.category,
        location_address=payload.location_address,
        recurrence_count=payload.recurrence_count,
        duplicate_count=payload.duplicate_count,
    )


@router.post("/civictrust")
def civictrust_assess(
    payload: CivicTrustRequest,
    _: dict = Depends(get_current_user),
):
    return assess_civictrust(
        description=payload.description,
        has_image=payload.has_image,
        latitude=payload.latitude,
        longitude=payload.longitude,
        recent_submission_count=payload.recent_submission_count,
    )
