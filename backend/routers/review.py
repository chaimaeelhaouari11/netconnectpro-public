from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.review import Review
from models.user import User
from pydantic import BaseModel
from typing import List
from dependencies import get_current_user

router = APIRouter(prefix="/reviews", tags=["Ratings"])

class ReviewCreate(BaseModel):
    partner_id: int
    rating: int
    comment: str

class ReviewUpdate(BaseModel):
    rating: int
    comment: str

@router.post("/")
def create_review(review: ReviewCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not (1 <= review.rating <= 5):
        raise HTTPException(status_code=400, detail="La note doit être comprise entre 1 et 5.")
    
    db_review = Review(
        partner_id=review.partner_id,
        user_id=current_user.id,
        rating=review.rating,
        comment=review.comment
    )
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    return db_review

# IMPORTANT: /user/mine DOIT être déclaré AVANT /{partner_id}
# sinon FastAPI tente de convertir "user" en int → erreur 422
@router.get("/user/mine")
def get_my_reviews(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    reviews = db.query(Review).filter(Review.user_id == current_user.id).all()
    # On va récupérer le nom du partenaire pour l'affichage
    from models.partner import Partner
    result = []
    for r in reviews:
        partner = db.query(Partner).filter(Partner.id == r.partner_id).first()
        result.append({
            "id": r.id,
            "partner_id": r.partner_id,
            "partner_name": partner.denomination if partner else "Inconnu",
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at
        })
    return result

@router.get("/{partner_id}")
def get_partner_reviews(partner_id: int, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.partner_id == partner_id).all()
    if not reviews:
        return {"avg": 0, "count": 0, "items": []}
    
    items = []
    for r in reviews:
        user = db.query(User).filter(User.id == r.user_id).first()
        items.append({
            "id": r.id,
            "partner_id": r.partner_id,
            "reviewer_name": user.full_name if user else "Utilisateur",
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at
        })
    
    avg = sum(r.rating for r in reviews) / len(reviews)
    return {
        "avg": round(avg, 1),
        "count": len(reviews),
        "items": items
    }

@router.put("/{review_id}")
def update_review(review_id: int, review_data: ReviewUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_review = db.query(Review).filter(Review.id == review_id).first()
    if not db_review:
        raise HTTPException(status_code=404, detail="Avis introuvable")
    
    if db_review.user_id != current_user.id and current_user.role != "Administrateur":
        raise HTTPException(status_code=403, detail="Non autorisé")
        
    if not (1 <= review_data.rating <= 5):
        raise HTTPException(status_code=400, detail="La note doit être comprise entre 1 et 5.")
        
    db_review.rating = review_data.rating
    db_review.comment = review_data.comment
    db.commit()
    db.refresh(db_review)
    return db_review

@router.delete("/{review_id}")
def delete_review(review_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_review = db.query(Review).filter(Review.id == review_id).first()
    if not db_review:
        raise HTTPException(status_code=404, detail="Avis introuvable")
        
    if db_review.user_id != current_user.id and current_user.role != "Administrateur":
        raise HTTPException(status_code=403, detail="Non autorisé")
        
    db.delete(db_review)
    db.commit()
    return {"detail": "Avis supprimé"}
