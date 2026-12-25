from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.bugs import router as bug_router
from app.config.database import Base, engine
from app.models.bug import Bug
from app.models.admin import Admin
from app.routes.admin import router as admin_router
from app.models.support import SupportRequest
from app.routes.support import router as support_router
from app.routes.github import router as github_router
from app.models.approval import Approval
from app.routes.approval import router as approval_router

app = FastAPI(
    title="OpsFlow API",
    description="Autonomous PR and Bug Triage Agent",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://opsflow-amber.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {
        "message": "Welcome to OpsFlow!",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


app.include_router(bug_router)
app.include_router(admin_router)
app.include_router(support_router)
app.include_router(github_router)
app.include_router(approval_router)

