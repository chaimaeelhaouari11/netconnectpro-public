from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from database import get_db
from models.partner import Partner
from models.user import User
from models.collaboration import CollaborationRequest as Collaboration
from dependencies import get_current_user
from typing import Optional
import csv
import io
from datetime import datetime

router = APIRouter(prefix="/export", tags=["Export"])

@router.get("/partners/csv")
async def export_partners_csv(
    format: str = "csv",  # csv, json
    ville: Optional[str] = None,
    activite: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Export partenaires en CSV ou JSON"""
    
    query = db.query(Partner)
    if ville:
        query = query.filter(Partner.ville == ville)
    if activite:
        query = query.filter(Partner.activite == activite)
    
    partners = query.all()
    
    if format == "json":
        from models.notification import Notification
        notif = Notification(
            user_id=current_user.id,
            type="system",
            title="Exportation de Données",
            message="L'exportation des données partenaires (JSON) a été effectuée avec succès."
        )
        db.add(notif)
        db.commit()
        return [{"id": p.id, "denomination": p.denomination, "activite": p.activite, 
                "ville": p.ville, "ice": p.ice, "tel": p.tel, "mail": p.mail} for p in partners]
    
    # CSV export
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Denomination", "Activite", "Ville", "ICE", "Telephone", "Email", "Adresse"])
    
    for p in partners:
        writer.writerow([p.id, p.denomination, p.activite, p.ville, p.ice, p.tel, p.mail, p.adresse])
    
    from models.notification import Notification
    notif = Notification(
        user_id=current_user.id,
        type="system",
        title="Exportation de Données",
        message=f"L'exportation des données partenaires ({format.upper()}) a été effectuée avec succès."
    )
    db.add(notif)
    db.commit()

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=partners_{datetime.now().strftime('%Y%m%d')}.csv"}
    )

@router.get("/users/csv")
async def export_users_csv(
    format: str = "csv",
    role: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Export utilisateurs (admin uniquement)"""
    
    if current_user.role != "Administrateur":
        raise HTTPException(status_code=403, detail="Accès réservé aux administrateurs")
    
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    
    users = query.all()
    
    from models.notification import Notification
    if format == "json":
        notif = Notification(
            user_id=current_user.id,
            type="system",
            title="Exportation de Données",
            message="L'exportation des données utilisateurs (JSON) a été effectuée avec succès."
        )
        db.add(notif)
        db.commit()
        return [{"id": u.id, "full_name": u.full_name, "email": u.email, "role": u.role} for u in users]
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Nom", "Email", "Role", "Actif"])
    
    for u in users:
        writer.writerow([u.id, u.full_name, u.email, u.role, u.is_active])
    
    notif = Notification(
        user_id=current_user.id,
        type="system",
        title="Exportation de Données",
        message="L'exportation des données utilisateurs (CSV) a été effectuée avec succès."
    )
    db.add(notif)
    db.commit()

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=users_{datetime.now().strftime('%Y%m%d')}.csv"}
    )

@router.get("/collaborations/csv")
async def export_collaborations_csv(
    format: str = "csv",
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Export collaborations"""
    
    query = db.query(Collaboration)
    if status:
        query = query.filter(Collaboration.status == status)
    
    collaborations = query.all()
    
    from models.notification import Notification
    if format == "json":
        notif = Notification(
            user_id=current_user.id,
            type="system",
            title="Exportation de Données",
            message="L'exportation des données collaborations (JSON) a été effectuée avec succès."
        )
        db.add(notif)
        db.commit()
        return [{"id": c.id, "title": c.title, "status": c.status, 
                "initiator_id": c.initiator_id, "partner_id": c.partner_id} for c in collaborations]
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Titre", "Statut", "Initiateur ID", "Partenaire ID", "Date creation"])
    
    for c in collaborations:
        writer.writerow([c.id, c.title, c.status, c.initiator_id, c.partner_id, c.created_at])
    
    notif = Notification(
        user_id=current_user.id,
        type="system",
        title="Exportation de Données",
        message="L'exportation des données collaborations (CSV) a été effectuée avec succès."
    )
    db.add(notif)
    db.commit()

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=collaborations_{datetime.now().strftime('%Y%m%d')}.csv"}
    )
