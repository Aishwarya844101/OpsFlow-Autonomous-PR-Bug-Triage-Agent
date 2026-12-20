from pydantic import BaseModel
from typing import Optional

class BugReport(BaseModel):
    title: str
    description: str
    stack_trace: Optional[str] = None
    severity: str = "medium"