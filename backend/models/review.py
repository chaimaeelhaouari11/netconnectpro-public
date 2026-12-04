from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey
from sqlalchemy.sql import func
from database import Base

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    partner_id = Column(Integer, index=True) # ID du partenaire noté (annuaire)
    user_id = Column(Integer, index=True)    # ID de l'utilisateur qui note
    rating = Column(Integer)                 # 1-5 étoiles
    comment = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
