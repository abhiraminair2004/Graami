"""Stories API"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.models.database import get_db, Story
from pydantic import BaseModel
from typing import Optional
import uuid

router = APIRouter()


class SubmitStoryRequest(BaseModel):
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    state: Optional[str] = None
    scheme_name: str
    benefit_amount: Optional[str] = None
    story_text: str
    beneficiary_type: Optional[str] = None


@router.get("/")
async def get_stories(
    district_code: Optional[str] = None,
    limit: int = 4,
    db: Session = Depends(get_db)
):
    query = db.query(Story).filter(Story.verified == True)
    if district_code:
        district_stories = query.filter(Story.district_code == district_code).limit(limit).all()
        if len(district_stories) >= 2:
            stories = district_stories
        else:
            stories = query.limit(limit).all()
    else:
        stories = query.limit(limit).all()
    
    return {
        "stories": [
            {
                "id": s.id,
                "district_name": s.district_name,
                "state": s.state,
                "scheme_name": s.scheme_name,
                "benefit_amount": s.benefit_amount,
                "story_text": s.story_text,
                "beneficiary_type": s.beneficiary_type,
                "month_year": s.month_year,
            }
            for s in stories
        ]
    }


@router.post("/")
async def submit_story(payload: SubmitStoryRequest, db: Session = Depends(get_db)):
    story = Story(
        id=str(uuid.uuid4()),
        district_code=payload.district_code,
        district_name=payload.district_name,
        state=payload.state,
        scheme_name=payload.scheme_name,
        benefit_amount=payload.benefit_amount,
        story_text=payload.story_text,
        beneficiary_type=payload.beneficiary_type,
        verified=False,
        is_user_submitted=True,
    )
    db.add(story)
    db.commit()
    return {"id": story.id, "message": "Story submitted for review. Thank you!"}
