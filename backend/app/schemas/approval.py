from pydantic import BaseModel
from typing import Optional


class ApprovalCreate(BaseModel):
    bug_id: int
    patch: str


class ApprovalReview(BaseModel):
    status: str
    reviewed_by: Optional[str] = None