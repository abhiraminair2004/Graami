"""
Documents API — document verification and checklist PDF generation.
"""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.database import get_db, User
from app.services.ai_service import verify_document
from app.services.pdf_service import generate_scheme_checklist

router = APIRouter()


class VerifyDocumentRequest(BaseModel):
    image_b64: str
    document_type: str  # aadhaar|ration_card|caste_cert|income_cert
    user_id: Optional[str] = None
    user_name: Optional[str] = None
    user_dob: Optional[str] = None


class GenerateChecklistRequest(BaseModel):
    user_name: str = "Citizen"
    schemes: List[dict]
    language: str = "en"


@router.post("/verify")
async def verify_doc(payload: VerifyDocumentRequest, db: Session = Depends(get_db)):
    """
    Verify a photographed document against user profile.
    Extracts name, DOB, ID number using GPT-4o Vision and checks for mismatches.
    """
    user_profile = {}
    
    if payload.user_id:
        user = db.query(User).filter(User.id == payload.user_id).first()
        if user:
            user_profile = {
                "name": user.name,
                "dob": user.profile_data.get("dob") if user.profile_data else None,
            }
    
    if payload.user_name:
        user_profile["name"] = payload.user_name
    if payload.user_dob:
        user_profile["dob"] = payload.user_dob
    
    result = await verify_document(
        image_b64=payload.image_b64,
        document_type=payload.document_type,
        user_profile=user_profile
    )
    
    return result


@router.post("/checklist/pdf")
async def generate_pdf(payload: GenerateChecklistRequest):
    """
    Generate a downloadable PDF checklist for matched schemes.
    """
    try:
        pdf_bytes = generate_scheme_checklist(
            user_name=payload.user_name,
            schemes=payload.schemes,
            language=payload.language
        )
        
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=graami-checklist.pdf",
                "Content-Length": str(len(pdf_bytes))
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")
