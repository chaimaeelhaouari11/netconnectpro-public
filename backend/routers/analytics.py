from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, case
from database import get_db
from models.partner import Partner
from models.user import User
from models.collaboration import CollaborationRequest as Collaboration
from models.notification import Notification
from dependencies import get_current_admin
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime, timedelta

router = APIRouter(prefix="/analytics", tags=["Analytics"])

class DashboardStats(BaseModel):
    total_partners: int
    total_users: int
    total_collaborations: int
    new_partners_this_month: int
    new_users_this_month: int
    top_cities: List[dict]
    top_activities: List[dict]

@router.get("/dashboard")
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Statistiques pour le dashboard admin"""
    
    # Count totals
    total_partners = db.query(Partner).count()
    total_users = db.query(User).count()
    total_collaborations = db.query(Collaboration).count()
    
    # This month stats
    first_day = datetime.now().replace(day=1)
    new_partners = db.query(Partner).filter(Partner.created_at >= first_day).count()
    new_users = db.query(User).filter(User.created_at >= first_day).count()
    
    # Top cities
    top_cities = db.query(
        Partner.ville,
        func.count(Partner.id).label("count")
    ).filter(Partner.ville.isnot(None)).group_by(Partner.ville).order_by(func.count(Partner.id).desc()).limit(5).all()
    
    # Top activities
    top_activities = db.query(
        Partner.activite,
        func.count(Partner.id).label("count")
    ).filter(Partner.activite.isnot(None)).group_by(Partner.activite).order_by(func.count(Partner.id).desc()).limit(5).all()
    
    return {
        "total_partners": total_partners,
        "total_users": total_users,
        "total_collaborations": total_collaborations,
        "new_partners_this_month": new_partners,
        "new_users_this_month": new_users,
        "top_cities": [{"name": c[0], "count": c[1]} for c in top_cities],
        "top_activities": [{"name": a[0], "count": a[1]} for a in top_activities]
    }

@router.get("/growth")
async def get_growth_stats(
    period: str = "monthly",  # daily, weekly, monthly
    months: int = 6,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Statistiques de croissance sur plusieurs mois"""
    
    results = []
    for i in range(months - 1, -1, -1):
        month_date = datetime.now() - timedelta(days=i*30)
        month_start = month_date.replace(day=1, hour=0, minute=0, second=0)
        
        partners_count = db.query(Partner).filter(
            extract('year', Partner.created_at) == month_start.year,
            extract('month', Partner.created_at) == month_start.month
        ).count()
        
        users_count = db.query(User).filter(
            extract('year', User.created_at) == month_start.year,
            extract('month', User.created_at) == month_start.month
        ).count()
        
        results.append({
            "month": month_start.strftime("%Y-%m"),
            "partners": partners_count,
            "users": users_count
        })
    
    return {"growth_data": results}

@router.get("/activity")
async def get_activity_stats(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Statistiques d'activité (notifications, collaborations)"""
    
    since = datetime.now() - timedelta(days=days)
    
    notifications_count = db.query(Notification).filter(Notification.created_at >= since).count()
    collaborations_count = db.query(Collaboration).filter(Collaboration.created_at >= since).count()
    
    # By status
    collab_by_status = db.query(
        Collaboration.status,
        func.count(Collaboration.id).label("count")
    ).group_by(Collaboration.status).all()
    
    return {
        "period_days": days,
        "notifications_sent": notifications_count,
        "collaborations_created": collaborations_count,
        "collaborations_by_status": [{"status": s[0], "count": s[1]} for s in collab_by_status]
    }
