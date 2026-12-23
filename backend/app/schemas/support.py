from pydantic import BaseModel, EmailStr

class SupportRequestCreate(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str