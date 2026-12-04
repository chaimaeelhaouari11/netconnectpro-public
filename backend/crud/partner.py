from sqlalchemy.orm import Session
try:
    from models import partner as models, partner_log as log_models
    from schemas import partner as schemas
except ImportError:
    from ..models import partner as models, partner_log as log_models
    from ..schemas import partner as schemas

def get_partner(db: Session, partner_id: int):
    return db.query(models.Partner).filter(models.Partner.id == partner_id).first()

def get_partners(db: Session, skip: int = 0, limit: int = 1000):
    return db.query(models.Partner).offset(skip).limit(limit).all()

def create_partner_log(db: Session, partner_id: int, action: str, details: str = None, user_id: int = None):
    db_log = log_models.PartnerLog(partner_id=partner_id, user_id=user_id, action=action, details=details)
    db.add(db_log)
    db.commit()
    return db_log

def get_partner_logs(db: Session, partner_id: int):
    return db.query(log_models.PartnerLog).filter(log_models.PartnerLog.partner_id == partner_id).order_by(log_models.PartnerLog.created_at.desc()).all()

def create_partner(db: Session, partner: schemas.PartnerCreate, user_id: int = None):
    db_partner = models.Partner(**partner.model_dump())
    db.add(db_partner)
    db.commit()
    db.refresh(db_partner)
    create_partner_log(db, db_partner.id, "Création", f"Société '{db_partner.denomination}' ajoutée au système.", user_id)
    return db_partner

def update_partner(db: Session, partner_id: int, partner: schemas.PartnerUpdate, user_id: int = None):
    db_partner = get_partner(db, partner_id)
    if not db_partner:
        return None
    
    partner_data = partner.model_dump(exclude_unset=True)
    for key, value in partner_data.items():
        setattr(db_partner, key, value)
    
    db.commit()
    db.refresh(db_partner)
    create_partner_log(db, db_partner.id, "Modification", f"Mise à jour des informations de la société.", user_id)
    return db_partner

def delete_partner(db: Session, partner_id: int, user_id: int = None):
    db_partner = get_partner(db, partner_id)
    if not db_partner:
        return None
    
    partner_name = db_partner.denomination
    # We log BEFORE deleting to keep track of what was deleted
    create_partner_log(db, partner_id, "Suppression", f"Suppression de la société '{partner_name}'.", user_id)
    
    db.delete(db_partner)
    db.commit()
    return db_partner
