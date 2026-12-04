from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from database import get_db
from models.notification import Notification
from models.user import User
from dependencies import get_current_user, get_current_admin
from pydantic import BaseModel

router = APIRouter(prefix="/notifications", tags=["Notifications"])

class NotificationCreate(BaseModel):
    user_id: int
    type: str
    title: str
    message: str


@router.get("/")
def get_my_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Notification).filter(Notification.user_id == current_user.id).order_by(Notification.created_at.desc()).limit(50).all()

@router.patch("/read-all")
def mark_all_read(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(Notification.user_id == current_user.id, Notification.is_read == False).update({"is_read": True})
    db.commit()
    return {"message": "Toutes les notifications ont été marquées comme lues."}

@router.patch("/{notif_id}/read")
def mark_read(notif_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notif_id, Notification.user_id == current_user.id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification introuvable.")
    notif.is_read = True
    db.commit()
    return {"message": "Notification marquée comme lue."}

@router.post("/")
async def create_notification(
    notif_data: NotificationCreate,
    current_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Create a new notification and send via WebSocket (admin only)"""
    db_notif = Notification(
        user_id=notif_data.user_id,
        type=notif_data.type,
        title=notif_data.title,
        message=notif_data.message
    )
    db.add(db_notif)
    db.commit()
    db.refresh(db_notif)
    
    
    return {"message": "Notification créée et envoyée.", "id": db_notif.id}
