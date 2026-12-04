from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
try:
    from database import get_db
    from models import user as models
    from schemas import user as schemas
except ImportError:
    from ..database import get_db
    from ..models import user as models
    from ..schemas import user as schemas

from dependencies import get_current_user

router = APIRouter(
    prefix="/user",
    tags=["user"]
)

@router.get("/profile", response_model=schemas.User)
def get_user_profile(current_user: models.User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=schemas.User)
def update_user_profile(user_update: schemas.UserUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    update_data = user_update.model_dump(exclude_unset=True)
    
    if "password" in update_data:
        from auth_utils import get_password_hash
        new_pw = update_data.pop("password")
        if new_pw:
            update_data["hashed_password"] = get_password_hash(new_pw)

    for key, value in update_data.items():
        setattr(current_user, key, value)
    
    db.commit()
    db.refresh(current_user)
    return current_user

@router.get("/", response_model=List[schemas.User])
def get_users(db: Session = Depends(get_db)):
    return db.query(models.User).all()

@router.post("/", response_model=schemas.User)
def create_user(user: schemas.UserCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    from auth_utils import get_password_hash
    db_user = models.User(
        full_name=user.full_name,
        email=user.email,
        hashed_password=get_password_hash(user.password),
        role=user.role,
        phone=user.phone,
        bio=user.bio,
        avatar_url=user.avatar_url
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    from models.notification import Notification
    # Notification pour le créateur (l'admin)
    notif_admin = Notification(
        user_id=current_user.id,
        type="system",
        title="Nouvel Utilisateur",
        message=f"L'utilisateur '{db_user.full_name}' ({db_user.email}) a été ajouté avec succès."
    )
    # Notification pour l'utilisateur créé
    notif_user = Notification(
        user_id=db_user.id,
        type="system",
        title="Compte Créé",
        message=f"Bienvenue {db_user.full_name}! Votre compte a été créé avec succès."
    )
    db.add(notif_admin)
    db.add(notif_user)
    db.commit()

    return db_user

@router.put("/{user_id}", response_model=schemas.User)
def update_user_by_id(user_id: int, user_update: schemas.UserUpdate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = user_update.model_dump(exclude_unset=True)
    if "password" in update_data:
        new_password = update_data.pop("password")
        if new_password: # if they didn't leave it blank
            from auth_utils import get_password_hash
            update_data["hashed_password"] = get_password_hash(new_password)
            
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(db_user)
    db.commit()
    return {"ok": True}
