from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from models.partner import Partner
from models.partner_log import PartnerLog
from dependencies import get_current_user, get_current_admin
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime, timedelta

router = APIRouter(prefix="/activity", tags=["Activity"])

class ActivityLog(BaseModel):
    id: int
    action: str
    entity_type: str
    entity_id: int
    user_id: int
    details: str
    created_at: datetime

@router.get("/logs")
async def get_activity_logs(
    entity_type: Optional[str] = None,  # partner, user, collaboration
    action: Optional[str] = None,      # create, update, delete, view
    user_id: Optional[int] = None,
    days: int = 30,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Logs d'activité (admin uniquement)"""
    
    since = datetime.now() - timedelta(days=days)
    query = db.query(PartnerLog).filter(PartnerLog.created_at >= since)
    
    if entity_type:
        query = query.filter(PartnerLog.action.like(f"{entity_type}_%"))
    if action:
        query = query.filter(PartnerLog.action.like(f"%_{action}"))
    if user_id:
        query = query.filter(PartnerLog.user_id == user_id)
    
    logs = query.order_by(PartnerLog.created_at.desc()).limit(limit).all()
    
    return {
        "count": len(logs),
        "logs": [{
            "id": log.id,
            "action": log.action,
            "partner_id": log.partner_id,
            "user_id": log.user_id,
            "details": log.details,
            "created_at": log.created_at.isoformat() if log.created_at else None
        } for log in logs]
    }

@router.get("/my-activity")
async def get_my_activity(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Activité de l'utilisateur connecté"""
    
    since = datetime.now() - timedelta(days=days)
    logs = db.query(PartnerLog).filter(
        PartnerLog.user_id == current_user.id,
        PartnerLog.created_at >= since
    ).order_by(PartnerLog.created_at.desc()).all()
    
    return {
        "user_id": current_user.id,
        "count": len(logs),
        "logs": [{
            "id": log.id,
            "action": log.action,
            "partner_id": log.partner_id,
            "details": log.details,
            "created_at": log.created_at.isoformat() if log.created_at else None
        } for log in logs]
    }

@router.get("/stats")
async def get_activity_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Statistiques d'activité globales"""
    
    today = datetime.now().replace(hour=0, minute=0, second=0)
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)
    
    today_actions = db.query(PartnerLog).filter(PartnerLog.created_at >= today).count()
    week_actions = db.query(PartnerLog).filter(PartnerLog.created_at >= week_ago).count()
    month_actions = db.query(PartnerLog).filter(PartnerLog.created_at >= month_ago).count()
    
    # Top users by activity
    from sqlalchemy import func
    top_users = db.query(
        PartnerLog.user_id,
        func.count(PartnerLog.id).label("count")
    ).group_by(PartnerLog.user_id).order_by(func.count(PartnerLog.id).desc()).limit(10).all()
    
    return {
        "today": today_actions,
        "this_week": week_actions,
        "this_month": month_actions,
        "top_active_users": [{"user_id": u[0], "actions": u[1]} for u in top_users]
    }
