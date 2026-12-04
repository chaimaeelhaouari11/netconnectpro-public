from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.partner import Partner
from models.favorite import Favorite
from dependencies import get_current_user
from typing import List
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/favorites", tags=["Favorites"])

class FavoriteCreate(BaseModel):
    partner_id: int

class FavoriteResponse(BaseModel):
    id: int
    partner_id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

@router.get("/")
async def get_my_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Récupérer mes favoris"""
    favorites = db.query(Favorite).filter(Favorite.user_id == current_user.id).all()
    
    # Optional: fetch partner details for the frontend to display directly
    favorite_partners = []
    for fav in favorites:
        partner = db.query(Partner).filter(Partner.id == fav.partner_id).first()
        if partner:
            partner_data = {
                "id": partner.id,
                "denomination": partner.denomination,
                "activite": partner.activite,
                "ville": partner.ville,
                "ice": partner.ice,
                "statut": partner.statut,
                "adresse": partner.adresse,
                "tel": partner.tel,
                "mail": partner.mail,
                "capital": partner.capital,
                "rc": partner.rc,
                "if_number": partner.if_number
            }
            favorite_partners.append({
                "id": fav.id,
                "partner_id": fav.partner_id,
                "created_at": fav.created_at.isoformat(),
                "partner": partner_data
            })
    
    return {"favorites": favorite_partners, "count": len(favorite_partners)}

@router.post("/")
async def add_favorite(
    favorite: FavoriteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Ajouter un partenaire aux favoris"""
    partner = db.query(Partner).filter(Partner.id == favorite.partner_id).first()
    if not partner:
        raise HTTPException(status_code=404, detail="Partenaire non trouvé")
    
    existing = db.query(Favorite).filter(Favorite.user_id == current_user.id, Favorite.partner_id == favorite.partner_id).first()
    if existing:
        return {"message": "Partenaire déjà dans les favoris", "partner_id": favorite.partner_id}
        
    new_fav = Favorite(user_id=current_user.id, partner_id=favorite.partner_id)
    db.add(new_fav)
    db.commit()

    from models.notification import Notification
    notif = Notification(
        user_id=current_user.id,
        type="system",
        title="Favori Ajouté",
        message=f"Le partenaire '{partner.denomination}' a été ajouté à vos favoris."
    )
    db.add(notif)
    db.commit()
    
    return {
        "message": "Partenaire ajouté aux favoris",
        "partner_id": favorite.partner_id
    }

@router.delete("/{partner_id}")
async def remove_favorite(
    partner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retirer un partenaire des favoris"""
    fav = db.query(Favorite).filter(Favorite.user_id == current_user.id, Favorite.partner_id == partner_id).first()
    if fav:
        db.delete(fav)
        db.commit()
    
    return {
        "message": "Partenaire retiré des favoris",
        "partner_id": partner_id
    }

@router.get("/check/{partner_id}")
async def check_favorite(
    partner_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Vérifier si un partenaire est en favori"""
    fav = db.query(Favorite).filter(Favorite.user_id == current_user.id, Favorite.partner_id == partner_id).first()
    
    return {
        "partner_id": partner_id,
        "is_favorite": fav is not None
    }
