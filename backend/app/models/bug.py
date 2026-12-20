from sqlalchemy import Column, Integer, String, Text
from app.config.database import Base

class Bug(Base):
    __tablename__ = "bugs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    stack_trace = Column(Text, nullable=True)
    severity = Column(String(50), default="medium")

    # AI Triage fields
    category = Column(String(100), nullable=True)
    priority = Column(String(20), nullable=True)
    fix_suggestions = Column(Text, nullable=True)
    suggested_team = Column(String(100), nullable=True)
    suggested_role = Column(String(100), nullable=True)

    # Add this at the bottom
    status = Column(String(50), default="Open")