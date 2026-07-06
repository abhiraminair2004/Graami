"""
Initialize database and seed data.
Run: python init_db.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.models.database import create_tables, SessionLocal, Scheme, Story, GovernmentOffice
from app.models.seed_data import SCHEMES, STORIES, OFFICES
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def seed_schemes(db):
    existing_ids = {s.id for s in db.query(Scheme.id).all()}
    added = 0
    for s in SCHEMES:
        if s["id"] not in existing_ids:
            scheme = Scheme(**s)
            db.add(scheme)
            added += 1
    db.commit()
    logger.info(f"Seeded {added} schemes")


def seed_stories(db):
    count = db.query(Story).count()
    if count == 0:
        for s in STORIES:
            story = Story(**s)
            db.add(story)
        db.commit()
        logger.info(f"Seeded {len(STORIES)} stories")


def seed_offices(db):
    count = db.query(GovernmentOffice).count()
    if count == 0:
        for o in OFFICES:
            office = GovernmentOffice(**o)
            db.add(office)
        db.commit()
        logger.info(f"Seeded {len(OFFICES)} offices")


if __name__ == "__main__":
    logger.info("Creating database tables...")
    create_tables()
    
    db = SessionLocal()
    try:
        seed_schemes(db)
        seed_stories(db)
        seed_offices(db)
        logger.info("✅ Database initialized successfully!")
    finally:
        db.close()
