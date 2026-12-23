from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.config.database import SessionLocal
from app.models.bug import Bug
from app.schemas.bug import BugReport
from app.services.ai_triage import analyze_bug, analyze_root_cause, generate_fix_patch
from pydantic import BaseModel


router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# POST API - Create a new bug
@router.post("/bugs")
def create_bug(bug: BugReport, db: Session = Depends(get_db)):

    new_bug = Bug(
        title=bug.title,
        description=bug.description,
        stack_trace=bug.stack_trace,
        severity=bug.severity,
        status="Open"
    )

    db.add(new_bug)
    db.commit()
    db.refresh(new_bug)

    return {
        "id": new_bug.id,
        "title": new_bug.title,
        "description": new_bug.description,
        "stack_trace": new_bug.stack_trace,
        "severity": new_bug.severity,
        "category": new_bug.category,
        "priority": new_bug.priority,
        "fix_suggestions": [],
        "suggested_team": new_bug.suggested_team,
        "suggested_role": new_bug.suggested_role,
        "status": new_bug.status
    }


# GET API - Fetch all bugs with AI analysis
@router.get("/bugs")
def get_all_bugs(db: Session = Depends(get_db)):

    bugs = db.query(Bug).all()

    return {
        "total_bugs": len(bugs),
        "bugs": [
            {
                "id": bug.id,
                "title": bug.title,
                "description": bug.description,
                "stack_trace": bug.stack_trace,
                "severity": bug.severity,
                "category": bug.category,
                "priority": bug.priority,
                "fix_suggestions": bug.fix_suggestions.split("\n")
                if bug.fix_suggestions else [],
                "suggested_team": bug.suggested_team,
                "suggested_role": bug.suggested_role,
                "status": bug.status
            }
            for bug in bugs
        ]
    }


#update API
@router.put("/bugs/{bug_id}")
def update_bug(
    bug_id: int,
    bug: BugReport,
    db: Session = Depends(get_db)
):
    existing_bug = db.query(Bug).filter(Bug.id == bug_id).first()

    if not existing_bug:
        return {"message": "Bug not found"}

    existing_bug.title = bug.title
    existing_bug.description = bug.description
    existing_bug.stack_trace = bug.stack_trace
    existing_bug.severity = bug.severity

    db.commit()
    db.refresh(existing_bug)

    return {
        "message": "Bug updated successfully!",
        "bug_id": existing_bug.id
    }

#delete bug
@router.delete("/bugs/{bug_id}")
def delete_bug(bug_id: int, db: Session = Depends(get_db)):
    bug = db.query(Bug).filter(Bug.id == bug_id).first()

    if not bug:
        raise HTTPException(status_code=404, detail="Bug not found")

    db.delete(bug)
    db.commit()

    return {"message": "Bug deleted successfully"}


# AI Triage API
@router.post("/bugs/{bug_id}/triage")
def triage_bug(bug_id: int, db: Session = Depends(get_db)):

    bug = db.query(Bug).filter(Bug.id == bug_id).first()

    if not bug:
        raise HTTPException(status_code=404, detail="Bug not found")

    try:
        result = analyze_bug(
            title=bug.title,
            description=bug.description,
            stack_trace=bug.stack_trace
        )

        bug.category = result["category"]
        bug.severity = result["severity"]
        bug.priority = result["priority"]
        bug.fix_suggestions = "\n".join(result["fix_suggestions"])
        bug.suggested_team = result["suggested_team"]
        bug.suggested_role = result["suggested_role"]

        db.commit()
        db.refresh(bug)

        return {
            "message": "Bug analyzed and saved successfully!",
            "bug_id": bug.id,
            "ai_analysis": result
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=502,
            detail=f"AI analysis failed: {str(e)}"
        )

#root-cause
@router.post("/bugs/{bug_id}/root-cause")
def get_root_cause(bug_id: int, db: Session = Depends(get_db)):

    bug = db.query(Bug).filter(Bug.id == bug_id).first()

    if not bug:
        raise HTTPException(
            status_code=404,
            detail="Bug not found"
        )

    try:
        result = analyze_root_cause(
            bug.title,
            bug.description,
            bug.stack_trace
        )

        return result

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

#generate-fix
@router.post("/bugs/{bug_id}/generate-fix")
def get_fix_patch(bug_id: int, db: Session = Depends(get_db)):

    bug = db.query(Bug).filter(Bug.id == bug_id).first()

    if not bug:
        raise HTTPException(
            status_code=404,
            detail="Bug not found"
        )

    try:
        result = generate_fix_patch(
            bug.title,
            bug.description,
            bug.stack_trace,
            bug.fix_suggestions
        )

        return result

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )  
    
# Dashboard Analytics API
@router.get("/dashboard")
def get_dashboard_analytics(db: Session = Depends(get_db)):

    total_bugs = db.query(Bug).count()

    open_bugs = db.query(Bug).filter(
        Bug.status == "Open"
    ).count()

    resolved_bugs = db.query(Bug).filter(
        Bug.status == "Resolved"
    ).count()

    critical_bugs = db.query(Bug).filter(
        Bug.severity == "critical"
    ).count()

    high_bugs = db.query(Bug).filter(
        Bug.severity == "high"
    ).count()

    medium_bugs = db.query(Bug).filter(
        Bug.severity == "medium"
    ).count()

    low_bugs = db.query(Bug).filter(
        Bug.severity == "low"
    ).count()

    team_distribution = {
    "Backend": db.query(Bug).filter(
        Bug.suggested_team == "Backend"
    ).count(),

    "Frontend": db.query(Bug).filter(
        Bug.suggested_team == "Frontend"
    ).count(),

    "Database": db.query(Bug).filter(
        Bug.suggested_team == "Database"
    ).count(),

    "DevOps": db.query(Bug).filter(
        Bug.suggested_team == "DevOps"
    ).count()
}

    return {
        "total_bugs": total_bugs,
        "open_bugs": open_bugs,
        "resolved_bugs": resolved_bugs,
        "team_distribution": team_distribution,
        "severity_distribution": {
            "critical": critical_bugs,
            "high": high_bugs,
            "medium": medium_bugs,
            "low": low_bugs
        }
    }


# Update Bug Status API
class BugStatusUpdate(BaseModel):
    status: str

@router.patch("/bugs/{bug_id}/status")
def update_bug_status(
    bug_id: int,
    data: BugStatusUpdate,
    db: Session = Depends(get_db)
):
    bug = db.query(Bug).filter(Bug.id == bug_id).first()

    if not bug:
        raise HTTPException(status_code=404, detail="Bug not found")

    if data.status not in ["Open", "Resolved"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Open or Resolved"
        )

    bug.status = data.status

    db.commit()
    db.refresh(bug)

    return {
        "message": "Bug status updated successfully!",
        "bug_id": bug.id,
        "status": bug.status
    }



