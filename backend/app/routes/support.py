from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config.database import SessionLocal
from app.models.support import SupportRequest
from app.schemas.support import SupportRequestCreate

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/support-requests")
def create_support_request(
    data: SupportRequestCreate,
    db: Session = Depends(get_db)
):
    new_request = SupportRequest(
        name=data.name,
        email=data.email,
        subject=data.subject,
        message=data.message,
        status="Open"
    )

    try:
        db.add(new_request)
        db.commit()
        db.refresh(new_request)

        return {
            "message": "Support request submitted successfully!",
            "id": new_request.id,
            "name": new_request.name,
            "email": new_request.email,
            "subject": new_request.subject,
            "status": new_request.status
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to submit support request."
        )

    

@router.get("/support-requests")
def get_support_requests(db: Session = Depends(get_db)):
    requests = db.query(SupportRequest).order_by(
        SupportRequest.id.desc()
    ).all()

    return [
        {
            "id": request.id,
            "name": request.name,
            "email": request.email,
            "subject": request.subject,
            "message": request.message,
            "status": request.status
        }
        for request in requests
    ]


@router.patch("/support-requests/{request_id}/status")
def update_support_request_status(
    request_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    support_request = db.query(SupportRequest).filter(
        SupportRequest.id == request_id
    ).first()

    if not support_request:
        raise HTTPException(
            status_code=404,
            detail="Support request not found."
        )

    if status not in ["Open", "Resolved"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Open or Resolved."
        )

    support_request.status = status
    db.commit()
    db.refresh(support_request)

    return {
        "message": "Support request status updated successfully!",
        "id": support_request.id,
        "status": support_request.status
    }