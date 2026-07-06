"""
Applications API — track scheme application status.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.database import get_db, Application
from app.services.ai_service import explain_rejection
import uuid

router = APIRouter()


class CreateApplicationRequest(BaseModel):
    user_id: str
    scheme_id: str
    scheme_name: str
    notes: Optional[str] = None


class UpdateStatusRequest(BaseModel):
    status: str  # applied|review|approved|received|rejected
    rejection_reason: Optional[str] = None
    notes: Optional[str] = None


class ExplainRejectionRequest(BaseModel):
    rejection_text: str
    language: str = "hi"
    scheme_name: Optional[str] = None


@router.post("/")
async def create_application(payload: CreateApplicationRequest, db: Session = Depends(get_db)):
    app = Application(
        id=str(uuid.uuid4()),
        user_id=payload.user_id,
        scheme_id=payload.scheme_id,
        scheme_name=payload.scheme_name,
        status="applied",
        notes=payload.notes,
    )
    db.add(app)
    db.commit()
    return {"id": app.id, "status": app.status, "message": "Application tracked successfully"}


@router.get("/user/{user_id}")
async def get_user_applications(user_id: str, db: Session = Depends(get_db)):
    apps = db.query(Application).filter(Application.user_id == user_id).all()
    return {
        "applications": [
            {
                "id": a.id,
                "scheme_name": a.scheme_name,
                "scheme_id": a.scheme_id,
                "status": a.status,
                "notes": a.notes,
                "rejection_reason": a.rejection_reason,
                "created_at": a.created_at.isoformat() if a.created_at else None,
                "updated_at": a.updated_at.isoformat() if a.updated_at else None,
            }
            for a in apps
        ]
    }


@router.patch("/{app_id}")
async def update_application_status(app_id: str, payload: UpdateStatusRequest, db: Session = Depends(get_db)):
    app = db.query(Application).filter(Application.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    valid_statuses = ["applied", "review", "approved", "received", "rejected"]
    if payload.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    app.status = payload.status
    if payload.rejection_reason:
        app.rejection_reason = payload.rejection_reason
    if payload.notes:
        app.notes = payload.notes
    
    db.add(app)
    db.commit()
    return {"id": app.id, "status": app.status}


@router.post("/explain-rejection")
async def explain_rejection_endpoint(payload: ExplainRejectionRequest):
    """Explain a rejection letter in plain language."""
    result = await explain_rejection(
        rejection_text=payload.rejection_text,
        language=payload.language,
        scheme_name=payload.scheme_name or ""
    )
    return result
