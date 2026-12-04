from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from datetime import datetime
try:
    from database import Base
except ImportError:
    from ..database import Base

class Partner(Base):
    __tablename__ = "partners"

    id = Column(Integer, primary_key=True, index=True)
    denomination = Column(String(255), index=True, nullable=False)
    activite = Column(String(255), index=True, nullable=False)
    ice = Column(String(50), nullable=True)
    if_number = Column(String(50), nullable=True)
    rc = Column(String(50), nullable=True)
    ville = Column(String(100), index=True, nullable=True)
    capital = Column(String(100), nullable=True)
    adresse = Column(Text, nullable=True)
    statut = Column(String(100), nullable=True)
    tel = Column(String(50), nullable=True)
    tel2 = Column(String(50), nullable=True)
    site_web = Column(String(255), nullable=True)
    mail = Column(String(255), nullable=True)
    
    # Keeping these for system use
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
