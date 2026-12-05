from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class PartnerBase(BaseModel):
    denomination: str
    activite: str
    ice: Optional[str] = None
    if_number: Optional[str] = None
    rc: Optional[str] = None
    ville: Optional[str] = None
    capital: Optional[str] = None
    adresse: Optional[str] = None
    statut: Optional[str] = None
    tel: Optional[str] = None
    tel2: Optional[str] = None
    site_web: Optional[str] = None
    mail: Optional[str] = None
    is_active: Optional[bool] = True

class PartnerCreate(PartnerBase):
    pass

class PartnerUpdate(PartnerBase):
    denomination: Optional[str] = None
    activite: Optional[str] = None

class Partner(PartnerBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Logs Schemas
class PartnerLogBase(BaseModel):
    partner_id: int
    user_id: Optional[int] = None
    action: str
    details: Optional[str] = None

class PartnerLogCreate(PartnerLogBase):
    pass

class PartnerLog(PartnerLogBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
