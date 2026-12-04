from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
try:
    from database import get_db
    from models.role import Role as RoleModel
    from schemas.role import Role, RoleCreate, RoleUpdate
except ImportError:
    from ..database import get_db
    from ..models.role import Role as RoleModel
    from ..schemas.role import Role, RoleCreate, RoleUpdate

from dependencies import get_current_user, get_current_admin
try:
    from models.user import User
except ImportError:
    from ..models.user import User

router = APIRouter(
    prefix="/role",
    tags=["role"]
)

@router.get("/", response_model=List[Role])
def get_roles(db: Session = Depends(get_db), current_user: User = Depends(get_current_admin)):
    return db.query(RoleModel).all()

@router.post("/", response_model=Role)
def create_role(role: RoleCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_admin)):
    db_role = RoleModel(**role.model_dump())
    db.add(db_role)
    db.commit()
    db.refresh(db_role)
    return db_role

@router.put("/{role_id}", response_model=Role)
def update_role(role_id: int, role_update: RoleUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_admin)):
    db_role = db.query(RoleModel).filter(RoleModel.id == role_id).first()
    if not db_role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    update_data = role_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_role, key, value)
    
    db.commit()
    db.refresh(db_role)
    return db_role

@router.delete("/{role_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_role(role_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_admin)):
    db_role = db.query(RoleModel).filter(RoleModel.id == role_id).first()
    if not db_role:
        raise HTTPException(status_code=404, detail="Role not found")
    db.delete(db_role)
    db.commit()
    return {"ok": True}
