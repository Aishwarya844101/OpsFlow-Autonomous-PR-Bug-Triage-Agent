from pydantic import BaseModel, EmailStr

class AdminSettings(BaseModel):
    name: str
    email: EmailStr