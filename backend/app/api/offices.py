"""Government Offices API"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.models.database import get_db, GovernmentOffice
from typing import Optional

router = APIRouter()


@router.get("/")
async def get_offices(
    district_code: Optional[str] = None,
    scheme_category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(GovernmentOffice)
    if district_code:
        query = query.filter(GovernmentOffice.district_code == district_code)
    if scheme_category:
        query = query.filter(GovernmentOffice.scheme_category == scheme_category)
    offices = query.all()
    
    return {
        "offices": [
            {
                "id": o.id,
                "district_name": o.district_name,
                "state": o.state,
                "scheme_category": o.scheme_category,
                "office_name": o.office_name,
                "address": o.address,
                "phone": o.phone,
                "timing": o.timing,
                "maps_url": o.maps_url,
            }
            for o in offices
        ]
    }
