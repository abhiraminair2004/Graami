"""
Schemes API — search, list, get by ID.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.models.database import get_db, Scheme
from app.models.seed_data import SCHEMES
from typing import Optional

router = APIRouter()


@router.get("/")
async def list_schemes(
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List all active schemes, optionally filtered."""
    schemes = db.query(Scheme).filter(Scheme.is_active == True)
    
    if category:
        schemes = schemes.filter(Scheme.category == category)
    
    results = schemes.all()
    
    if search:
        search_lower = search.lower()
        results = [
            s for s in results
            if search_lower in s.name.lower()
            or (s.description and search_lower in s.description.lower())
            or any(search_lower in t.lower() for t in (s.tags or []))
        ]
    
    return {"schemes": [scheme_to_dict(s) for s in results], "total": len(results)}


@router.get("/{scheme_id}")
async def get_scheme(scheme_id: str, db: Session = Depends(get_db)):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        return {"error": "Scheme not found"}
    return scheme_to_dict(scheme)


def scheme_to_dict(s):
    return {
        "id": s.id,
        "name": s.name,
        "name_hindi": s.name_hindi,
        "ministry": s.ministry,
        "category": s.category,
        "benefit_amount": s.benefit_amount,
        "benefit_type": s.benefit_type,
        "description": s.description,
        "eligibility_criteria": s.eligibility_criteria or [],
        "required_documents": s.required_documents or [],
        "application_process": s.application_process,
        "deadline": s.deadline,
        "website": s.website,
        "tags": s.tags or [],
    }
