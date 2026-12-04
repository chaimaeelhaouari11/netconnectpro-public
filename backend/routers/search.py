from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from database import get_db
from models.partner import Partner
from models.user import User
from models.collaboration import CollaborationRequest as Collaboration
from dependencies import get_current_user
from typing import Optional, List
from pydantic import BaseModel

router = APIRouter(prefix="/search", tags=["Search"])

class SearchResult(BaseModel):
    type: str
    id: int
    title: str
    subtitle: str
    match_score: float

@router.get("/")
async def global_search(
    q: str = Query(..., min_length=2, description="Terme de recherche"),
    type: Optional[str] = Query(None, description="Filtrer par type: partner, user, collaboration"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Recherche globale cross-entités"""
    results = []
    
    # Search partners
    if not type or type == "partner":
        partners = db.query(Partner).filter(
            or_(
                Partner.denomination.ilike(f"%{q}%"),
                Partner.activite.ilike(f"%{q}%"),
                Partner.ville.ilike(f"%{q}%"),
                Partner.ice.ilike(f"%{q}%")
            )
        ).limit(10).all()
        
        for p in partners:
            results.append({
                "type": "partner",
                "id": p.id,
                "title": p.denomination,
                "subtitle": f"{p.activite} - {p.ville}",
                "match_score": 1.0
            })
    
    # Search users
    if not type or type == "user":
        users = db.query(User).filter(
            or_(
                User.full_name.ilike(f"%{q}%"),
                User.email.ilike(f"%{q}%")
            )
        ).limit(10).all()
        
        for u in users:
            results.append({
                "type": "user",
                "id": u.id,
                "title": u.full_name,
                "subtitle": u.email,
                "match_score": 0.9
            })
    
    return {"results": results, "total": len(results)}

@router.get("/advanced/partners")
async def advanced_partner_search(
    denomination: Optional[str] = None,
    activite: Optional[str] = None,
    ville: Optional[str] = None,
    min_capital: Optional[float] = None,
    max_capital: Optional[float] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Recherche avancée partenaires avec filtres multiples"""
    query = db.query(Partner)
    
    if denomination:
        query = query.filter(Partner.denomination.ilike(f"%{denomination}%"))
    if activite:
        query = query.filter(Partner.activite.ilike(f"%{activite}%"))
    if ville:
        query = query.filter(Partner.ville.ilike(f"%{ville}%"))
    if min_capital:
        query = query.filter(Partner.capital_social >= min_capital)
    if max_capital:
        query = query.filter(Partner.capital_social <= max_capital)
    
    partners = query.all()
    return {"count": len(partners), "results": partners}
