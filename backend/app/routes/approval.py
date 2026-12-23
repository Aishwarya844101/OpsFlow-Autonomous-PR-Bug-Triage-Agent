from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.models.approval import Approval
from app.schemas.approval import ApprovalCreate, ApprovalReview

router = APIRouter()


@router.post("/approvals")
def create_approval(data: ApprovalCreate, db: Session = Depends(get_db)):

    approval = Approval(
        bug_id=data.bug_id,
        patch=data.patch,
        status="Pending"
    )

    db.add(approval)
    db.commit()
    db.refresh(approval)

    return approval


@router.get("/approvals")
def get_approvals(db: Session = Depends(get_db)):

    return db.query(Approval).all()


@router.patch("/approvals/{approval_id}")
def review_approval(
    approval_id: int,
    data: ApprovalReview,
    db: Session = Depends(get_db)
):

    approval = db.query(Approval).filter(
        Approval.id == approval_id
    ).first()

    if not approval:
        raise HTTPException(status_code=404, detail="Approval not found")

    if data.status not in ["Approved", "Rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Approved or Rejected"
        )

    approval.status = data.status
    approval.reviewed_by = data.reviewed_by

    db.commit()
    db.refresh(approval)

    return approval