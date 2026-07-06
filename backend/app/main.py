"""
Graami - AI-Powered Government Scheme Navigator
Main FastAPI Application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import chat, schemes, documents, applications, stories, offices, auth
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Graami API",
    description="AI-Powered Government Scheme Navigator for Every Indian",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat & Eligibility"])
app.include_router(schemes.router, prefix="/api/schemes", tags=["Schemes"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(applications.router, prefix="/api/applications", tags=["Applications"])
app.include_router(stories.router, prefix="/api/stories", tags=["Success Stories"])
app.include_router(offices.router, prefix="/api/offices", tags=["Government Offices"])


@app.get("/")
async def root():
    return {
        "app": "Graami",
        "tagline": "Speak your problem. Get your entitlement.",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
