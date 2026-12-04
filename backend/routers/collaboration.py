from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.collaboration import CollaborationRequest
from models.partner import Partner
from models.user import User
from dependencies import get_current_user
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/collaborations", tags=["Collaborations"])


class CollaborationCreate(BaseModel):
    partner_id: int
    message: Optional[str] = ""


class CollaborationUpdate(BaseModel):
    # pending, negotiating, active, finished, refused
    status: str


# ─── Envoyer une demande ──────────────────────────────────────────────────────
@router.post("/")
def send_request(req: CollaborationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Vérifier que le partenaire existe
    partner = db.query(Partner).filter(Partner.id == req.partner_id).first()
    if not partner:
        raise HTTPException(status_code=404, detail="Partenaire introuvable.")

    # Vérifier si une demande est déjà en cours
    existing = db.query(CollaborationRequest).filter(
        CollaborationRequest.sender_id == current_user.id,
        CollaborationRequest.partner_id == req.partner_id,
        CollaborationRequest.status == "pending"
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Une demande est déjà en attente pour ce partenaire.")

    collab = CollaborationRequest(
        sender_id=current_user.id,
        partner_id=req.partner_id,
        message=req.message,
        status="pending"
    )
    db.add(collab)
    db.commit()
    db.refresh(collab)
    return {"message": "Demande envoyée avec succès.", "id": collab.id}


# ─── Mes demandes (envoyées) ──────────────────────────────────────────────────
@router.get("/mine")
def get_my_requests(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    requests_list = db.query(CollaborationRequest).filter(
        CollaborationRequest.sender_id == current_user.id
    ).order_by(CollaborationRequest.created_at.desc()).all()

    result = []
    for r in requests_list:
        partner = db.query(Partner).filter(Partner.id == r.partner_id).first()
        result.append({
            "id": r.id,
            "partner_id": r.partner_id,
            "partner_name": partner.denomination if partner else "Inconnu",
            "partner_activite": partner.activite if partner else "",
            "partner_ville": partner.ville if partner else "",
            "message": r.message,
            "status": r.status,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        })
    return result


# ─── Demandes reçues (adressées à l'entreprise de l'utilisateur) ─────────────
@router.get("/received")
def get_received_requests(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Retourne les demandes envoyées vers le partenaire qui correspond au nom d'entreprise de l'utilisateur."""
    query = db.query(CollaborationRequest).filter(
        CollaborationRequest.sender_id != current_user.id
    )

    if not current_user.company_name:
        return []
        
    matching_partners = db.query(Partner).filter(
        Partner.denomination.ilike(f"%{current_user.company_name}%")
    ).all()
    partner_ids = [p.id for p in matching_partners]
    if not partner_ids:
        return []
        
    query = query.filter(CollaborationRequest.partner_id.in_(partner_ids))
    requests_list = query.order_by(CollaborationRequest.created_at.desc()).all()

    result = []
    for r in requests_list:
        partner = db.query(Partner).filter(Partner.id == r.partner_id).first()
        sender = db.query(User).filter(User.id == r.sender_id).first()
        result.append({
            "id": r.id,
            "partner_id": r.partner_id,
            "partner_name": partner.denomination if partner else "Inconnu",
            "partner_activite": partner.activite if partner else "",
            "partner_ville": partner.ville if partner else "",
            "sender_name": sender.full_name if sender else "Inconnu",
            "sender_email": sender.email if sender else "",
            "message": r.message,
            "status": r.status,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        })
    return result


# ─── Toutes les demandes (Admin) ──────────────────────────────────────────────
@router.get("/all")
def get_all_requests(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "Administrateur":
        raise HTTPException(status_code=403, detail="Accès réservé à l'administrateur.")

    requests_list = db.query(CollaborationRequest).order_by(CollaborationRequest.created_at.desc()).all()
    result = []
    for r in requests_list:
        partner = db.query(Partner).filter(Partner.id == r.partner_id).first()
        sender = db.query(User).filter(User.id == r.sender_id).first()
        result.append({
            "id": r.id,
            "sender_name": sender.full_name if sender else "Inconnu",
            "partner_name": partner.denomination if partner else "Inconnu",
            "partner_activite": partner.activite if partner else "",
            "message": r.message,
            "status": r.status,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        })
    return result


@router.patch("/{request_id}")
def update_request(request_id: int, data: CollaborationUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    valid_statuses = ("pending", "negotiating", "active", "finished", "refused", "accepted")
    if data.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Statut invalide. Utilisez {valid_statuses}.")

    collab = db.query(CollaborationRequest).filter(CollaborationRequest.id == request_id).first()
    if not collab:
        raise HTTPException(status_code=404, detail="Demande introuvable.")

    # Autorisation : 
    # Pour accepter/refuser/négocier : le destinataire de la demande
    # Pour activer/terminer : soit le destinataire soit le demandeur
    # On va simplifier pour la démo : demandeur, destinataire ou admin.
    
    collab.status = data.status
    collab.updated_at = datetime.utcnow()
    db.commit()
    return {"message": f"Statut mis à jour vers {data.status}."}


# ─── Supprimer une demande ────────────────────────────────────────────────────
@router.delete("/{request_id}")
def delete_request(request_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    collab = db.query(CollaborationRequest).filter(CollaborationRequest.id == request_id).first()
    if not collab:
        raise HTTPException(status_code=404, detail="Demande introuvable.")
    if collab.sender_id != current_user.id and current_user.role != "Administrateur":
        raise HTTPException(status_code=403, detail="Non autorisé.")

    db.delete(collab)
    db.commit()
    return {"message": "Demande supprimée."}


# ─── Partenaires avec collaborations acceptées (pour messagerie) ───────────────
@router.get("/accepted-partners")
def get_accepted_collaboration_partners(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Récupère les partenaires avec qui l'utilisateur a une collaboration acceptée/active"""
    
    # Requêtes envoyées par l'utilisateur et acceptées
    sent_accepted = db.query(CollaborationRequest).filter(
        CollaborationRequest.sender_id == current_user.id,
        CollaborationRequest.status.in_(["accepted", "active"])
    ).all()
    
    # Requêtes reçues (où l'utilisateur est le destinataire via son entreprise)
    received_accepted = []
    if current_user.company_name:
        # Trouver les partenaires qui correspondent au nom de l'entreprise de l'utilisateur
        matching_partners = db.query(Partner).filter(
            Partner.denomination.ilike(f"%{current_user.company_name}%")
        ).all()
        partner_ids = [p.id for p in matching_partners]
        if partner_ids:
            # Trouver les collaborations envoyées PAR d'autres utilisateurs VERS ces partenaires
            received_accepted = db.query(CollaborationRequest).filter(
                CollaborationRequest.partner_id.in_(partner_ids),
                CollaborationRequest.sender_id != current_user.id,  # Exclure ses propres demandes
                CollaborationRequest.status.in_(["accepted", "active"])
            ).all()
    
    # Combiner et formater les résultats
    result = []
    seen_chat_users = set()
    
    # DEBUG: Log pour voir ce qui est trouvé
    print(f"DEBUG: User {current_user.id} ({current_user.email}) - sent_accepted: {len(sent_accepted)}, received_accepted: {len(received_accepted)}")
    
    # Pour les demandes envoyées, l'utilisateur veut parler à l'entreprise cible
    for collab in sent_accepted:
        partner = db.query(Partner).filter(Partner.id == collab.partner_id).first()
        if not partner: 
            print(f"DEBUG: Partner not found for collab {collab.id}")
            continue
        
        # Chercher l'utilisateur associé à cette entreprise
        partner_user = db.query(User).filter(
            User.company_name.ilike(f"%{partner.denomination}%")
        ).first()
        
        print(f"DEBUG: Collab {collab.id} - Partner: {partner.denomination}, User found: {partner_user.full_name if partner_user else 'None'}")
        
        if partner_user and partner_user.id not in seen_chat_users:
            seen_chat_users.add(partner_user.id)
            result.append({
                "collaboration_id": collab.id,
                "partner_id": partner.id,
                "partner_name": partner.denomination,
                "partner_activite": partner.activite,
                "partner_ville": partner.ville,
                "status": collab.status,
                "user_id": partner_user.id,
                "user_name": partner_user.full_name,
                "user_email": partner_user.email,
                "collaboration_created_at": collab.created_at.isoformat() if collab.created_at else None,
            })
            
    # Pour les demandes reçues, l'utilisateur veut parler à l'expéditeur de la demande
    for collab in received_accepted:
        sender = db.query(User).filter(User.id == collab.sender_id).first()
        if not sender: continue
        
        if sender.id not in seen_chat_users:
            seen_chat_users.add(sender.id)
            # On peut afficher le nom de l'entreprise de l'expéditeur s'il en a une, sinon son nom
            company_name = sender.company_name if sender.company_name else sender.full_name
            result.append({
                "collaboration_id": collab.id,
                "partner_id": collab.partner_id, # The user's own partner ID
                "partner_name": company_name,
                "partner_activite": "Partenaire", # We don't necessarily have the partner profile for the sender
                "partner_ville": "",
                "status": collab.status,
                "user_id": sender.id,
                "user_name": sender.full_name,
                "user_email": sender.email,
                "collaboration_created_at": collab.created_at.isoformat() if collab.created_at else None,
            })
    
    return {"partners": result, "count": len(result)}
