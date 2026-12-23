from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config.database import SessionLocal
from app.models.admin import Admin
from app.schemas.admin import AdminSettings

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# GET API - Fetch Admin Settings
@router.get("/admin-settings")
def get_admin_settings(db: Session = Depends(get_db)):

    admin = db.query(Admin).first()

    if not admin:
        return {"message": "Admin settings not found"}

    return {
        "id": admin.id,
        "name": admin.name,
        "email": admin.email
    }

# PUT API - Save or Update Admin Settings
@router.put("/admin-settings")
def update_admin_settings(
    data: AdminSettings,
    db: Session = Depends(get_db)
):

    admin = db.query(Admin).first()

    if admin:
        admin.name = data.name
        admin.email = data.email
    else:
        admin = Admin(
            name=data.name,
            email=data.email
        )
        db.add(admin)

    try:
        db.commit()
        db.refresh(admin)

        return {
            "message": "Admin settings saved successfully!",
            "id": admin.id,
            "name": admin.name,
            "email": admin.email
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Unable to save admin settings. Check whether email already exists."
        )