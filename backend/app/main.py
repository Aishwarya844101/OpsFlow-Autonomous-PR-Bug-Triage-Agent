
from fastapi import FastAPI
from app.routes.bugs import router as bug_router
from app.config.database import Base, engine
from app.models.bug import Bug

app = FastAPI(
    title="OpsFlow API",
    description="Autonomous PR and Bug Triage Agent",
    version="1.0.0"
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
