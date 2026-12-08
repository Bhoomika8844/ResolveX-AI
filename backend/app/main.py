
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.session import Base, engine

# ==========================================
# DATABASE MODELS
# ==========================================

from app.models import (
    User,
    Ticket,
    Review,
    AgentActivity
)

# ==========================================
# API ROUTERS
# ==========================================

from app.api.auth import router as auth_router
from app.api.tickets import router as tickets_router
from app.api.ai import router as ai_router
from app.api.reviews import router as reviews_router
from app.api.knowledge import router as knowledge_router
from app.api.analytics import router as analytics_router
from app.api.agent_activity import router as agent_activity_router

# ==========================================
# CREATE DATABASE TABLES
# ==========================================

Base.metadata.create_all(bind=engine)

# ==========================================
# INITIALIZE FASTAPI
# ==========================================

app = FastAPI(
    title="ResolveX AI",
    description="AI-Powered Multi-Agent Customer Support Platform",
    version="1.0.0"
)

# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# HOME ENDPOINT
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Welcome to ResolveX AI!",
        "status": "running"
    }

# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

# ==========================================
# REGISTER API ROUTERS
# ==========================================

app.include_router(auth_router)
app.include_router(tickets_router)
app.include_router(ai_router)
app.include_router(reviews_router)
app.include_router(knowledge_router)
app.include_router(analytics_router)
app.include_router(agent_activity_router)
