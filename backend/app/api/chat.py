"""
Chat API — main eligibility conversation endpoint.
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.database import get_db, Session as DBSession, User
from app.services.ai_service import process_chat
from datetime import datetime, timedelta
import uuid
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None
    language: str = "hi"
    is_helper_mode: bool = False
    user_id: Optional[str] = None


class ChatResponse(BaseModel):
    session_id: str
    message: str
    schemes: list = []
    needs_more_info: bool = True
    collected_facts: dict = {}
    transcribed_text: Optional[str] = None


@router.post("/message", response_model=ChatResponse)
async def send_message(request: Request, db: Session = Depends(get_db)):
    """
    Main chat endpoint. Creates guest session if none exists.
    Handles both JSON bodies and multipart/form-data audio uploads.
    """
    content_type = request.headers.get("content-type", "")
    
    # Default values
    message = ""
    session_id = None
    language = "hi"
    is_helper_mode = False
    user_id = None
    transcribed_text = None
    
    if "multipart/form-data" in content_type:
        form = await request.form()
        message = form.get("message", "")
        session_id = form.get("session_id")
        language = form.get("language", "hi")
        is_helper_mode = form.get("is_helper_mode") == "true"
        user_id = form.get("user_id")
        
        # Audio file upload
        audio_upload = form.get("audio")
        if audio_upload is not None:
            # Read audio bytes
            audio_bytes = await audio_upload.read()
            # Transcribe audio using Whisper
            from app.services.ai_service import transcribe_audio
            transcribed = await transcribe_audio(audio_bytes, audio_upload.filename)
            transcribed_text = transcribed
            message = transcribed
    else:
        # Standard JSON payload
        payload = await request.json()
        message = payload.get("message", "")
        session_id = payload.get("session_id")
        language = payload.get("language", "hi")
        is_helper_mode = payload.get("is_helper_mode", False)
        user_id = payload.get("user_id")
    
    # Translate message to English for keyword matching if it is not English
    english_message = message
    if language != "en" and message:
        from app.services.ai_service import translate_to_english
        english_message = await translate_to_english(message)
    
    # Get user and their district code
    district_code = None
    if user_id:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            district_code = user.district_code
            
    # Get or create session
    session = None
    if session_id:
        session = db.query(DBSession).filter(DBSession.id == session_id).first()
    
    if not session:
        session_id = str(uuid.uuid4())
        session = DBSession(
            id=session_id,
            user_id=user_id,
            conversation_history=[],
            collected_facts={},
            matched_schemes=[],
            language=language,
            is_helper_mode=is_helper_mode,
            expires_at=datetime.utcnow() + timedelta(days=30)
        )
        db.add(session)
        db.commit()
    
    # Link session with user if not already linked
    if user_id and not session.user_id:
        session.user_id = user_id
        
    # Update language and helper mode
    session.language = language
    session.is_helper_mode = is_helper_mode
    
    # Process with AI (we pass db and district_code for nearest office lookups)
    result = await process_chat(
        message=message,
        conversation_history=session.conversation_history or [],
        collected_facts=session.collected_facts or {},
        language=language,
        is_helper_mode=is_helper_mode,
        district_code=district_code,
        db=db
    )
    
    # Update session
    history = list(session.conversation_history or [])
    history.append({"role": "user", "content": message})
    history.append({"role": "assistant", "content": result["message"]})
    
    session.conversation_history = history
    session.collected_facts = result.get("collected_facts", session.collected_facts)
    if result.get("schemes"):
        session.matched_schemes = result["schemes"]
    
    db.add(session)
    db.commit()
    
    return ChatResponse(
        session_id=session.id,
        message=result["message"],
        schemes=result.get("schemes", []),
        needs_more_info=result.get("needs_more_info", True),
        collected_facts=result.get("collected_facts", {}),
        transcribed_text=transcribed_text
    )


@router.get("/session/{session_id}")
async def get_session(session_id: str, db: Session = Depends(get_db)):
    """Resume a previous session."""
    session = db.query(DBSession).filter(DBSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return {
        "session_id": session.id,
        "conversation_history": session.conversation_history,
        "collected_facts": session.collected_facts,
        "matched_schemes": session.matched_schemes,
        "language": session.language,
    }


@router.delete("/session/{session_id}")
async def clear_session(session_id: str, db: Session = Depends(get_db)):
    """Reset a session (start over)."""
    session = db.query(DBSession).filter(DBSession.id == session_id).first()
    if session:
        session.conversation_history = []
        session.collected_facts = {}
        session.matched_schemes = []
        db.add(session)
        db.commit()
    
    return {"status": "cleared"}
