import os
import sys
from celery import Celery
from datetime import datetime
import logging

# Ensure path is set up to import backend packages correctly
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.config import settings
from app.models.database import SessionLocal, User, Scheme

logger = logging.getLogger(__name__)

# Initialize Celery app
celery_app = Celery("tasks", broker=settings.REDIS_URL, backend=settings.REDIS_URL)

# Configure Celery Beat scheduler
celery_app.conf.beat_schedule = {
    "send-seasonal-nudges-every-minute": {
        "task": "app.tasks.send_seasonal_nudges",
        "schedule": 60.0,  # Run every 60 seconds for demo/testing purposes
    }
}
celery_app.conf.timezone = "Asia/Kolkata"

@celery_app.task
def send_seasonal_nudges():
    """
    Celery task to check upcoming scheme deadlines and add notifications
    proactively to eligible users in the database.
    """
    logger.info("Executing Celery Beat seasonal nudges checker...")
    db = SessionLocal()
    try:
        # Get active schemes
        schemes = db.query(Scheme).filter(Scheme.is_active == True).all()
        farmer_scheme_names = [s.name for s in schemes if "farmer" in s.tags or "agriculture" in s.tags]
        
        if not farmer_scheme_names:
            logger.info("No active farming/agricultural schemes found.")
            return

        # Query all users
        users = db.query(User).all()
        nudges_sent = 0
        
        for user in users:
            # Check if user is a farmer (check occupation or profile_data)
            is_farmer = (
                user.occupation == "farmer" or 
                (user.profile_data and user.profile_data.get("occupation") == "farmer")
            )
            
            if is_farmer:
                logger.info(f"🌾 Proactive nudge triggered for Farmer {user.name or user.phone} (ID: {user.id})")
                
                # Retrieve current notifications list
                notifications = (user.profile_data or {}).get("notifications", [])
                
                # Check for duplicates
                if not any(n.get("id") == "pm-kisan-opener" for n in notifications):
                    notifications.append({
                        "id": "pm-kisan-opener",
                        "title": "🌾 PM-KISAN & PMFBY Season Opener",
                        "message": f"The Crop Insurance (PMFBY) & PM-KISAN installment windows are now open! Register before the upcoming deadline.",
                        "timestamp": datetime.utcnow().isoformat(),
                        "read": False
                    })
                    
                    # Update profile data JSON in sqlite db
                    p_data = dict(user.profile_data or {})
                    p_data["notifications"] = notifications
                    user.profile_data = p_data
                    db.add(user)
                    nudges_sent += 1
                    logger.info(f"Added nudge notification to profile_data for user {user.id}")
        
        if nudges_sent > 0:
            db.commit()
            logger.info(f"✅ Committed {nudges_sent} proactive nudges to database.")
        else:
            logger.info("No new nudges needed for users.")
            
    except Exception as e:
        logger.error(f"Error in send_seasonal_nudges celery task: {e}")
    finally:
        db.close()
