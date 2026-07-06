"""Authentication API — guest and phone OTP auth."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.models.database import get_db, User
from app.core.config import settings
from typing import Optional
import uuid, jwt
from datetime import datetime, timedelta

router = APIRouter()


class GuestSessionRequest(BaseModel):
    language: str = "hi"
    state: Optional[str] = None
    district: Optional[str] = None


class UpgradeSessionRequest(BaseModel):
    session_id: str
    phone: str
    name: Optional[str] = None


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    district_code: Optional[str] = None
    occupation: Optional[str] = None
    caste_category: Optional[str] = None
    income_annual: Optional[float] = None


def create_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


@router.post("/guest")
async def create_guest_session(payload: GuestSessionRequest, db: Session = Depends(get_db)):
    """Create anonymous guest session — zero friction, no sign-up required."""
    user = User(
        id=str(uuid.uuid4()),
        language=payload.language,
        state=payload.state,
        district=payload.district,
        is_guest=True,
    )
    db.add(user)
    db.commit()
    
    token = create_token(user.id)
    
    return {
        "user_id": user.id,
        "token": token,
        "is_guest": True,
        "message": "Guest session created. No sign-up required."
    }


@router.post("/upgrade")
async def upgrade_guest(payload: UpgradeSessionRequest, db: Session = Depends(get_db)):
    """Upgrade guest to registered user with phone number."""
    # Check if phone already registered
    existing = db.query(User).filter(User.phone == payload.phone).first()
    if existing:
        existing.is_guest = False
        token = create_token(existing.id)
        db.add(existing)
        db.commit()
        return {"user_id": existing.id, "token": token, "is_guest": False}
    
    # Create new registered user
    user = User(
        id=str(uuid.uuid4()),
        phone=payload.phone,
        name=payload.name,
        is_guest=False,
    )
    db.add(user)
    db.commit()
    
    token = create_token(user.id)
    return {"user_id": user.id, "token": token, "is_guest": False, "message": "Account created!"}


@router.patch("/profile/{user_id}")
async def update_profile(user_id: str, payload: UpdateProfileRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if payload.name: user.name = payload.name
    if payload.age: user.age = payload.age
    if payload.gender: user.gender = payload.gender
    if payload.state: user.state = payload.state
    if payload.district: user.district = payload.district
    if payload.district_code: user.district_code = payload.district_code
    if payload.occupation:
        if not user.profile_data: user.profile_data = {}
        user.profile_data["occupation"] = payload.occupation
    if payload.caste_category: user.caste_category = payload.caste_category
    if payload.income_annual: user.income_annual = payload.income_annual
    
    db.add(user)
    db.commit()
    return {"user_id": user.id, "message": "Profile updated"}


@router.get("/profile/{user_id}")
async def get_profile(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "user_id": user.id,
        "name": user.name,
        "phone": user.phone,
        "language": user.language,
        "state": user.state,
        "district": user.district,
        "is_guest": user.is_guest,
        "profile_data": user.profile_data or {},
    }
