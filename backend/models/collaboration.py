from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from datetime import datetime
try:
    from database import Base
except ImportError:
    from ..database import Base

class CollaborationRequest(Base):
    __tablename__ = "collaboration_requests"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    partner_id = Column(Integer, ForeignKey("partners.id"), nullable=False)
    message = Column(Text, nullable=True)
    # status: pending / accepted / refused
    status = Column(String(20), default="pending", nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
