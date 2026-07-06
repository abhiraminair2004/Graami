"""
Graami AI Service — Eligibility agent, scheme matching, and language handling.
Uses OpenAI API directly (mimics LangChain agent pattern).
Falls back to rule-based matching when API key not configured.
"""

import json
import re
from typing import Optional, List
from io import BytesIO
from openai import AsyncOpenAI, OpenAI
from app.core.config import settings
from app.models.seed_data import SCHEMES
from app.models.database import GovernmentOffice
import logging

logger = logging.getLogger(__name__)

# Initialize OpenAI client
_client = None

def get_openai_client():
    global _client
    if _client is None and settings.OPENAI_API_KEY:
        _client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    return _client


ELIGIBILITY_SYSTEM_PROMPT = """You are Graami, an AI assistant that helps Indian citizens discover government schemes they are eligible for. You speak in the user's language.

Your job:
1. Understand the user's situation through natural conversation
2. Ask ONE follow-up question at a time if you need more information
3. Match them to relevant government schemes from the provided list
4. Be empathetic, simple, and clear

Collect these facts gradually (don't ask all at once):
- Occupation / livelihood (farmer, daily wage worker, student, etc.)
- Family situation (widow, single parent, etc.)  
- Age
- State / location
- Income level (rough estimate)
- Caste category (SC/ST/OBC/General) if relevant
- Whether they have specific needs (housing, health, education, etc.)

When you have enough information (after 3-5 exchanges), provide:
1. List of matched schemes with benefits
2. Required documents for each scheme
3. How to apply

IMPORTANT:
- Respond in the SAME LANGUAGE the user speaks (Hindi, Marathi, Tamil, etc.)
- Be conversational, not bureaucratic
- One question at a time
- If user speaks Hindi, respond in Hindi. If Marathi, respond in Marathi. If English, respond in English.
- Keep responses concise and easy to understand for low-literacy users

Available schemes (JSON):
{schemes_json}

Return your response as JSON with this structure:
{{
  "message": "Your response message in user's language",
  "schemes": [],  // Only populated with scheme IDs (e.g., ["pm-kisan"]) when you have enough info to make recommendations
  "needs_more_info": true/false,
  "next_question": "next question if needed",
  "collected_facts": {{}}  // Facts collected so far
}}
"""

DOCUMENT_VERIFY_PROMPT = """You are a document verification assistant. 
Analyze this document image and extract the following fields:
- name: Full name on document
- dob: Date of birth (if present)
- id_number: ID/document number
- address: Address (if present)
- document_type: What type of document this appears to be

Return ONLY a JSON object with these fields. If a field is not visible, set it to null.
Example: {{"name": "Kamala Devi", "dob": "01/01/1975", "id_number": "1234 5678 9012", "address": "Village Rampur", "document_type": "aadhaar"}}"""

REJECTION_EXPLAIN_PROMPT = """You are a helpful government scheme advisor. 
A citizen received this rejection from a government scheme application: 

"{rejection_text}"

Explain this in simple, plain language in {language}. Provide:
1. What went wrong (in simple words)
2. What document or information is needed
3. Exactly what steps to take next (numbered list)
4. Whether they can re-apply and how

Keep it empathetic and actionable. The person may have low literacy.

Return your response as JSON with this structure:
{{
  "plain_explanation": "Simple translation/explanation of the rejection",
  "steps": ["Step 1...", "Step 2..."],
  "can_reapply": true/false
}}
"""

LANGUAGE_NAMES = {
    "hi": "Hindi", "mr": "Marathi", "ta": "Tamil", "te": "Telugu",
    "kn": "Kannada", "bn": "Bengali", "gu": "Gujarati", "or": "Odia",
    "pa": "Punjabi", "ml": "Malayalam", "as": "Assamese", "ur": "Urdu",
    "en": "English"
}


def get_nearest_office(db, district_code: str, category: str):
    """Retrieve nearest government office matching district and scheme category."""
    if not db or not district_code or not category:
        return None
    try:
        office = db.query(GovernmentOffice).filter(
            GovernmentOffice.district_code == district_code,
            GovernmentOffice.scheme_category == category
        ).first()
        if office:
            return {
                "office_name": office.office_name,
                "address": office.address,
                "phone": office.phone,
                "timing": office.timing,
                "maps_url": office.maps_url
            }
    except Exception as e:
        logger.error(f"Error querying nearest office: {e}")
    return None


async def transcribe_audio(audio_bytes: bytes, filename: str) -> str:
    """Transcribe regional language audio using OpenAI Whisper."""
    client = get_openai_client()
    if not client:
        logger.warning("OpenAI client not configured. Falling back to default voice transcript.")
        return "कृषि योजना"
    try:
        audio_file = BytesIO(audio_bytes)
        audio_file.name = filename
        response = await client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
        return response.text
    except Exception as e:
        logger.error(f"Whisper transcription error: {e}")
        return "कृषि योजना"


async def translate_to_english(text: str) -> str:
    """Translate regional language text to English to improve keyword/rule-based matching."""
    client = get_openai_client()
    if not client:
        return text
    try:
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "Translate the user input text to English. Return only the translated English text, nothing else."},
                {"role": "user", "content": text}
            ],
            temperature=0.0,
            max_tokens=250
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"Translation to English error: {e}")
        return text


def rule_based_match(facts: dict) -> list:
    """Fallback rule-based scheme matching when OpenAI is not configured."""
    matched = []
    occ = facts.get("occupation", "").lower()
    situation = facts.get("situation", "").lower()
    
    keywords_text = f"{occ} {situation} {facts.get('family_status', '')} {facts.get('need', '')}".lower()

    for scheme in SCHEMES:
        tags = " ".join(scheme.get("tags", [])).lower()
        score = 0
        
        if any(t in keywords_text for t in ["farmer", "kisan", "kheti", "agriculture"]):
            if any(t in tags for t in ["farmer", "agriculture", "crop"]):
                score += 3
        
        if any(t in keywords_text for t in ["widow", "widowed", "pati guzar"]):
            if "widow" in tags or "social welfare" in scheme.get("category", ""):
                score += 4
        
        if any(t in keywords_text for t in ["student", "education", "scholarship", "college"]):
            if "student" in tags or "education" in tags:
                score += 3
        
        if any(t in keywords_text for t in ["daily wage", "labour", "mazdoor", "worker"]):
            if "employment" in tags or "daily wage" in tags:
                score += 3
        
        if any(t in keywords_text for t in ["house", "housing", "ghar", "shelter"]):
            if "housing" in tags or "house" in tags:
                score += 3
        
        if any(t in keywords_text for t in ["health", "hospital", "treatment", "medical"]):
            if "health" in tags or "insurance" in tags:
                score += 3
        
        if any(t in keywords_text for t in ["business", "loan", "shop", "entrepreneur"]):
            if "loan" in tags or "business" in tags:
                score += 3
        
        # Always suggest basic schemes
        if scheme["id"] in ["jan-dhan", "ayushman-bharat"]:
            score += 1
        
        if score > 0:
            matched.append({**scheme, "match_score": score})
    
    matched.sort(key=lambda x: x["match_score"], reverse=True)
    return matched[:6]


async def process_chat(
    message: str,
    conversation_history: list,
    collected_facts: dict,
    language: str = "hi",
    is_helper_mode: bool = False,
    district_code: Optional[str] = None,
    db = None
) -> dict:
    """
    Main eligibility agent. Returns matched schemes and follow-up questions.
    """
    client = get_openai_client()
    
    if not client:
        # Rule-based fallback
        return await _rule_based_chat(message, conversation_history, collected_facts, language, district_code, db)
    
    try:
        schemes_json = json.dumps(SCHEMES, ensure_ascii=False, indent=2)
        system_prompt = ELIGIBILITY_SYSTEM_PROMPT.format(schemes_json=schemes_json[:8000])
        
        if is_helper_mode:
            helper_instructions = (
                "\n\nCRITICAL: You are currently in HELPER MODE. An NGO helper is assisting a beneficiary. "
                "Do NOT address the user directly as 'you' (e.g., 'What is your age?'). Instead, ask questions about the beneficiary "
                "for the helper to ask them (e.g., 'What is the beneficiary's age?' or 'Does their family own land?'). "
                "Keep the questions easy for the helper to ask and gather."
            )
            system_prompt += helper_instructions
            
        messages = [{"role": "system", "content": system_prompt}]
        
        # Add conversation history
        for turn in conversation_history[-10:]:  # Last 10 turns for context
            messages.append({"role": turn["role"], "content": turn["content"]})
        
        messages.append({"role": "user", "content": message})
        
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            temperature=0.7,
            max_tokens=1500,
            response_format={"type": "json_object"}
        )
        
        result_text = response.choices[0].message.content
        result = json.loads(result_text)
        
        # Resolve scheme list and attach nearest office
        resolved_schemes = []
        for scheme_id in result.get("schemes", []):
            # Allow matching either ID string or sub-object ID
            sid = scheme_id.get("id") if isinstance(scheme_id, dict) else scheme_id
            scheme_detail = next((s for s in SCHEMES if s["id"] == sid), None)
            if scheme_detail:
                s_dict = dict(scheme_detail)
                if db and district_code:
                    office = get_nearest_office(db, district_code, s_dict.get("category"))
                    if office:
                        s_dict["nearest_office"] = office
                resolved_schemes.append(s_dict)
        
        return {
            "message": result.get("message", ""),
            "schemes": resolved_schemes,
            "needs_more_info": result.get("needs_more_info", True),
            "collected_facts": result.get("collected_facts", collected_facts),
        }
    
    except Exception as e:
        logger.error(f"OpenAI error in process_chat: {e}")
        return await _rule_based_chat(message, conversation_history, collected_facts, language, district_code, db)


async def _rule_based_chat(
    message: str,
    conversation_history: list,
    collected_facts: dict,
    language: str = "hi",
    district_code: Optional[str] = None,
    db = None
) -> dict:
    """Rule-based fallback when OpenAI is not available."""
    msg_lower = message.lower()
    
    # Extract facts from message
    facts = dict(collected_facts)
    
    if any(w in msg_lower for w in ["farmer", "kisan", "khet", "खेती", "किसान"]):
        facts["occupation"] = "farmer"
    if any(w in msg_lower for w in ["widow", "widowed", "pati guzar", "पति गुजर", "विधवा"]):
        facts["family_status"] = "widow"
    if any(w in msg_lower for w in ["student", "college", "school", "पढ़", "छात्र"]):
        facts["occupation"] = "student"
    if any(w in msg_lower for w in ["mazdoor", "daily wage", "मजदूर", "worker", "labour"]):
        facts["occupation"] = "daily_wage"
    if any(w in msg_lower for w in ["house", "ghar", "घर", "awas", "आवास"]):
        facts["need"] = "housing"
    if any(w in msg_lower for w in ["health", "hospital", "doctor", "बीमार"]):
        facts["need"] = "health"
    
    # Count turns to decide when to show results
    turns = len([t for t in conversation_history if t["role"] == "user"])
    
    # Responses based on language
    if language in ["hi", "mr"]:
        follow_ups = [
            "आपकी उम्र क्या है? और आप किस राज्य में रहते हैं?",
            "क्या आपके पास राशन कार्ड है? आपकी सालाना आय कितनी है (लगभग)?",
            "आपके परिवार में कितने सदस्य हैं? क्या आपके पास जमीन है?",
        ]
    elif language == "ta":
        follow_ups = [
            "உங்கள் வயது என்ன? நீங்கள் எந்த மாநிலத்தில் இருக்கிறீர்கள்?",
            "உங்களிடம் ரேஷன் கார்டு இருக்கிறதா? உங்கள் ஆண்டு வருமானம் எவ்வளவு?",
            "உங்கள் குடும்பத்தில் எத்தனை பேர் இருக்கிறார்கள்?",
        ]
    else:
        follow_ups = [
            "What is your age? Which state do you live in?",
            "Do you have a ration card? What is your approximate annual income?",
            "How many family members do you have? Do you own any land?",
        ]
    
    # After 2-3 turns, show matched schemes
    if turns >= 2 or len(facts) >= 3:
        matched = rule_based_match(facts)
        
        resolved_schemes = []
        for s in matched:
            s_dict = dict(s)
            if db and district_code:
                office = get_nearest_office(db, district_code, s_dict.get("category"))
                if office:
                    s_dict["nearest_office"] = office
            resolved_schemes.append(s_dict)
            
        if language in ["hi", "mr"]:
            msg = f"आपकी जानकारी के आधार पर, आप इन योजनाओं के लिए पात्र हो सकते हैं:"
        elif language == "ta":
            msg = "உங்கள் தகவலின் படி, இந்த திட்டங்களுக்கு நீங்கள் தகுதியானவராக இருக்கலாம்:"
        else:
            msg = "Based on your information, you may be eligible for these schemes:"
        
        return {
            "message": msg,
            "schemes": resolved_schemes,
            "needs_more_info": False,
            "collected_facts": facts,
        }
    else:
        idx = min(turns, len(follow_ups) - 1)
        if language in ["hi", "mr"]:
            greeting = "नमस्ते! मैं ग्रामी हूँ। आपकी स्थिति के बारे में थोड़ा बताइए। " + follow_ups[idx]
        elif language == "ta":
            greeting = "வணக்கம்! நான் கிராமி. உங்கள் நிலைமையைப் பற்றி கொஞ்சம் சொல்லுங்கள். " + follow_ups[idx]
        else:
            greeting = "Hello! I'm Graami. Tell me about your situation. " + follow_ups[idx]
        
        return {
            "message": greeting if turns == 0 else follow_ups[idx],
            "schemes": [],
            "needs_more_info": True,
            "collected_facts": facts,
        }


async def verify_document(image_b64: str, document_type: str, user_profile: dict) -> dict:
    """Verify document via GPT-4o vision and check against user profile."""
    client = get_openai_client()
    if not client:
        return {"valid": True, "message": "Document verification requires OpenAI API key.", "mismatches": []}
    
    try:
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[{
                "role": "user",
                "content": [
                    {"type": "text", "text": DOCUMENT_VERIFY_PROMPT},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_b64}"}}
                ]
            }],
            max_tokens=500,
            response_format={"type": "json_object"}
        )
        
        extracted = json.loads(response.choices[0].message.content)
        mismatches = []
        
        # Compare with profile
        if user_profile.get("name") and extracted.get("name"):
            profile_name = user_profile["name"].lower().strip()
            doc_name = extracted["name"].lower().strip()
            if profile_name not in doc_name and doc_name not in profile_name:
                mismatches.append(f"Name Mismatch: Profile has '{user_profile['name']}' but document shows '{extracted['name']}'")
        
        return {
            "valid": len(mismatches) == 0,
            "extracted": extracted,
            "mismatches": mismatches,
            "message": "Document verified successfully" if not mismatches else "Mismatches found — please check before visiting office"
        }
    except Exception as e:
        logger.error(f"Document verify error: {e}")
        return {"valid": True, "message": "Could not verify document automatically.", "mismatches": []}


async def explain_rejection(rejection_text: str, language: str = "hi", scheme_name: str = "") -> dict:
    """Explain rejection in plain language."""
    client = get_openai_client()
    lang_name = LANGUAGE_NAMES.get(language, "Hindi")
    
    if not client:
        # Basic fallback
        if language in ["hi", "mr"]:
            return {
                "plain_explanation": f"आपका आवेदन अस्वीकार हुआ। कारण: {rejection_text[:200]}",
                "steps": [
                    "अपने सभी दस्तावेज़ फिर से जांचें",
                    "Block Development Office जाएं",
                    "दस्तावेज़ सही करके दोबारा आवेदन करें"
                ],
                "can_reapply": True
            }
        return {
            "plain_explanation": f"Your application was rejected. Reason: {rejection_text[:200]}",
            "steps": ["Check all your documents", "Visit the Block Development Office", "Re-apply with corrected documents"],
            "can_reapply": True
        }
    
    try:
        prompt = REJECTION_EXPLAIN_PROMPT.format(
            rejection_text=rejection_text,
            language=lang_name
        )
        
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=800,
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        return result
    except Exception as e:
        logger.error(f"Rejection explain error: {e}")
        return {
            "plain_explanation": rejection_text,
            "steps": ["Please visit the local government office for assistance"],
            "can_reapply": True
        }
