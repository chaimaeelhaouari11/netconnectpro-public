from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class SavedRecommendation(Base):
    __tablename__ = "saved_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    partner_id = Column(Integer, ForeignKey("partners.id"), index=True)
    reason = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    partner = relationship("Partner")

class IgnoredPartner(Base):
    __tablename__ = "ignored_partners"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    partner_id = Column(Integer, ForeignKey("partners.id"), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    partner = relationship("Partner")
