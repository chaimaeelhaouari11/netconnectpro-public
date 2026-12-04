from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func
try:
    from database import Base
except ImportError:
    from ..database import Base

class PartnerLog(Base):
    __tablename__ = "partner_logs"

    id = Column(Integer, primary_key=True, index=True)
    partner_id = Column(Integer, ForeignKey("partners.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(100)) # Création, Modification, Suppression, Importation, Analyse IA
    details = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
