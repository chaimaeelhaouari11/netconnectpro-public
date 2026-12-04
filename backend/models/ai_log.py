from sqlalchemy import Column, Integer, String, Text, DateTime, Float
from sqlalchemy.sql import func
from database import Base

class AILog(Base):
    __tablename__ = "ai_logs"

    id = Column(Integer, primary_key=True, index=True)
    endpoint = Column(String(100)) # /assistant, /recommend, etc.
    prompt_preview = Column(Text)
    response_preview = Column(Text)
    status = Column(String(50)) # success, error, fallback
    latency = Column(Float) # in seconds
    created_at = Column(DateTime(timezone=True), server_default=func.now())
