"""
Database models using SQLAlchemy with SQLite (demo) or PostgreSQL (production).
"""

from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import uuid
from app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    phone = Column(String, unique=True, nullable=True)
    name = Column(String, nullable=True)
    language = Column(String, default="hi")
    state = Column(String, nullable=True)
    district = Column(String, nullable=True)
    district_code = Column(String, nullable=True)
    age = Column(Integer, nullable=True)
    gender = Column(String, nullable=True)
    caste_category = Column(String, nullable=True)
    income_annual = Column(Float, nullable=True)
    occupation = Column(String, nullable=True)
    is_guest = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    profile_data = Column(JSON, default=dict)


class Session(Base):
    __tablename__ = "sessions"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=True)
    conversation_history = Column(JSON, default=list)
    collected_facts = Column(JSON, default=dict)
    matched_schemes = Column(JSON, default=list)
    is_helper_mode = Column(Boolean, default=False)
    helper_user_id = Column(String, nullable=True)
    language = Column(String, default="hi")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)


class Scheme(Base):
    __tablename__ = "schemes"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    name_hindi = Column(String, nullable=True)
    ministry = Column(String, nullable=True)
    category = Column(String, nullable=True)
    benefit_amount = Column(String, nullable=True)
    benefit_type = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    eligibility_criteria = Column(JSON, default=list)
    required_documents = Column(JSON, default=list)
    application_process = Column(Text, nullable=True)
    deadline = Column(String, nullable=True)
    website = Column(String, nullable=True)
    states = Column(JSON, default=list)  # empty = all India
    tags = Column(JSON, default=list)
    is_active = Column(Boolean, default=True)


class Application(Base):
    __tablename__ = "applications"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=False)
    scheme_id = Column(String, nullable=False)
    scheme_name = Column(String, nullable=False)
    status = Column(String, default="applied")  # applied|review|approved|received|rejected
    rejection_reason = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Story(Base):
    __tablename__ = "stories"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    district_code = Column(String, nullable=True)
    district_name = Column(String, nullable=True)
    state = Column(String, nullable=True)
    scheme_name = Column(String, nullable=False)
    benefit_amount = Column(String, nullable=True)
    story_text = Column(Text, nullable=False)
    beneficiary_type = Column(String, nullable=True)
    month_year = Column(String, nullable=True)
    verified = Column(Boolean, default=True)
    is_user_submitted = Column(Boolean, default=False)


class GovernmentOffice(Base):
    __tablename__ = "government_offices"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    district_code = Column(String, nullable=False)
    district_name = Column(String, nullable=False)
    state = Column(String, nullable=False)
    scheme_category = Column(String, nullable=False)
    office_name = Column(String, nullable=False)
    address = Column(Text, nullable=False)
    phone = Column(String, nullable=True)
    timing = Column(String, nullable=True)
    maps_url = Column(String, nullable=True)
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)


def create_tables():
    Base.metadata.create_all(bind=engine)
