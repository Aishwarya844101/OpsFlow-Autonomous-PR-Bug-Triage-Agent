from sqlalchemy import Column, Integer, String, Text, ForeignKey
from app.config.database import Base


class Approval(Base):
    __tablename__ = "approvals"

    id = Column(Integer, primary_key=True, index=True)
    bug_id = Column(Integer, ForeignKey("bugs.id"), nullable=False)
    patch = Column(Text, nullable=False)
    status = Column(String, default="Pending")
    reviewed_by = Column(String, nullable=True)