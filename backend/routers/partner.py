from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.orm import Session
from typing import List
import pandas as pd
import io

try:
    from database import get_db
    from schemas import partner as schemas
    from crud import partner as crud
    from routers.auth import get_current_user
    import models.user as user_models
except ImportError:
    from ..database import get_db
    from ..schemas import partner as schemas
    from ..crud import partner as crud
    from .auth import get_current_user
    from ..models import user as user_models

router = APIRouter(
    prefix="/partners",
    tags=["partners"]
)

@router.post("/", response_model=schemas.Partner, status_code=status.HTTP_201_CREATED)
def create_partner(partner: schemas.PartnerCreate, db: Session = Depends(get_db), current_user: user_models.User = Depends(get_current_user)):
    db_partner = crud.create_partner(db=db, partner=partner, user_id=current_user.id)
    
    from models.notification import Notification
    notif = Notification(
        user_id=current_user.id,
        type="system",
        title="Partenaire Créé",
        message=f"Le partenaire '{db_partner.denomination}' a été ajouté avec succès."
    )
    db.add(notif)
    db.commit()
    
    return db_partner

@router.post("/import")
async def import_partners(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: user_models.User = Depends(get_current_user)):
    try:
        contents = await file.read()
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        elif file.filename.endswith(('.xls', '.xlsx')):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Format de fichier non supporté. Utilisez CSV ou Excel.")

        # Basic mapping of column names (French to English/Database)
        column_mapping = {
            'Dénomination': 'denomination',
            'Denomination': 'denomination',
            'Nom': 'denomination',
            'Activité': 'activite',
            'Activite': 'activite',
            'Secteur': 'activite',
            'ICE': 'ice',
            'IF': 'if_number',
            'RC': 'rc',
            'Ville': 'ville',
            'Capital': 'capital',
            'Adresse': 'adresse',
            'Statut': 'statut',
            'Tel': 'tel',
            'Téléphone': 'tel',
            'Telephone': 'tel',
            'Email': 'mail',
            'Mail': 'mail',
            'Site Web': 'site_web'
        }
        
        df = df.rename(columns=column_mapping)
        
        # Ensure required columns exist
        required_cols = ['denomination', 'activite']
        for col in required_cols:
            if col not in df.columns:
                raise HTTPException(status_code=400, detail=f"La colonne requise '{col}' est manquante.")

        # Fill NaNs with None for DB compatibility
        df = df.where(pd.notnull(df), None)
        
        partners_created = 0
        partners_skipped = 0
        for i, row in df.iterrows():
            try:
                # Basic validation
                denom = str(row.get('denomination', '')).strip()
                act = str(row.get('activite', '')).strip()
                
                if not denom or denom.lower() == 'nan' or not act or act.lower() == 'nan':
                    partners_skipped += 1
                    continue

                partner_data = schemas.PartnerCreate(
                    denomination=denom,
                    activite=act,
                    ice=str(row['ice']) if row.get('ice') and str(row['ice']).lower() != 'nan' else None,
                    if_number=str(row['if_number']) if row.get('if_number') and str(row['if_number']).lower() != 'nan' else None,
                    rc=str(row['rc']) if row.get('rc') and str(row['rc']).lower() != 'nan' else None,
                    ville=str(row['ville']) if row.get('ville') and str(row['ville']).lower() != 'nan' else None,
                    capital=str(row['capital']) if row.get('capital') and str(row['capital']).lower() != 'nan' else None,
                    adresse=str(row['adresse']) if row.get('adresse') and str(row['adresse']).lower() != 'nan' else None,
                    statut=str(row['statut']) if row.get('statut') and str(row['statut']).lower() != 'nan' else 'Actif',
                    tel=str(row['tel']) if row.get('tel') and str(row['tel']).lower() != 'nan' else None,
                    mail=str(row['mail']) if row.get('mail') and str(row['mail']).lower() != 'nan' else None,
                    site_web=str(row['site_web']) if row.get('site_web') and str(row['site_web']).lower() != 'nan' else None
                )
                crud.create_partner(db=db, partner=partner_data, user_id=current_user.id)
                partners_created += 1
            except Exception as row_error:
                print(f"Error importing row {i}: {str(row_error)}")
                partners_skipped += 1
                continue

        from models.notification import Notification
        notif = Notification(
            user_id=current_user.id,
            type="system",
            title="Importation Réussie",
            message=f"{partners_created} sociétés importées avec succès ({partners_skipped} ignorées)."
        )
        db.add(notif)
        db.commit()

        return {
            "message": f"{partners_created} sociétés importées avec succès.",
            "skipped": partners_skipped
        }
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'import : {str(e)}")

@router.get("/", response_model=List[schemas.Partner])
def read_partners(skip: int = 0, limit: int = 1000, db: Session = Depends(get_db)):
    return crud.get_partners(db, skip=skip, limit=limit)

@router.get("/{partner_id}", response_model=schemas.Partner)
def read_partner(partner_id: int, db: Session = Depends(get_db)):
    db_partner = crud.get_partner(db, partner_id=partner_id)
    if db_partner is None:
        raise HTTPException(status_code=404, detail="Partner not found")
    return db_partner

@router.get("/{partner_id}/logs", response_model=List[schemas.PartnerLog])
def read_partner_logs(partner_id: int, db: Session = Depends(get_db)):
    return crud.get_partner_logs(db, partner_id=partner_id)

@router.put("/{partner_id}", response_model=schemas.Partner)
def update_partner(partner_id: int, partner: schemas.PartnerUpdate, db: Session = Depends(get_db), current_user: user_models.User = Depends(get_current_user)):
    db_partner = crud.update_partner(db, partner_id=partner_id, partner=partner, user_id=current_user.id)
    if db_partner is None:
        raise HTTPException(status_code=404, detail="Partner not found")
    return db_partner

@router.delete("/{partner_id}", response_model=schemas.Partner)
def delete_partner(partner_id: int, db: Session = Depends(get_db), current_user: user_models.User = Depends(get_current_user)):
    db_partner = crud.delete_partner(db, partner_id=partner_id, user_id=current_user.id)
    if db_partner is None:
        raise HTTPException(status_code=404, detail="Partner not found")
    return db_partner
