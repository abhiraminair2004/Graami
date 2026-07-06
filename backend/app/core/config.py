"""
Configuration and environment settings for Graami backend.
"""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # App
    APP_NAME: str = "Graami"
    DEBUG: bool = False

    # OpenAI
    OPENAI_API_KEY: str = ""

    # Database (Supabase or SQLite for demo)
    DATABASE_URL: str = "sqlite:///./graami.db"
    SUPABASE_URL: Optional[str] = None
    SUPABASE_KEY: Optional[str] = None

    # Redis (for Celery)
    REDIS_URL: str = "redis://localhost:6379/0"

    # WhatsApp / Twilio (optional)
    WHATSAPP_TOKEN: Optional[str] = None
    TWILIO_SID: Optional[str] = None
    TWILIO_TOKEN: Optional[str] = None
    TWILIO_FROM: Optional[str] = None

    # JWT
    SECRET_KEY: str = "graami-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 43200  # 30 days

    # Languages supported
    SUPPORTED_LANGUAGES: list = [
        "hi", "mr", "ta", "te", "kn", "bn", "gu", "or", "pa", "ml", "as", "ur", "en"
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
