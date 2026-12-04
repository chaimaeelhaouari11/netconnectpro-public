from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from models.message import Message as MessageModel
from models.user import User as UserModel
from schemas.message import Message, MessageCreate
from database import get_db
from dependencies import get_current_user
from jose import jwt, JWTError
import auth_utils

router = APIRouter(
    prefix="/messages",
    tags=["messages"]
)

@router.post("/", response_model=Message)
async def send_message(message: MessageCreate, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    # Verify receiver exists
    receiver = db.query(UserModel).filter(UserModel.id == message.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="Receiver not found")
    
    db_message = MessageModel(
        sender_id=current_user.id,
        receiver_id=message.receiver_id,
        content=message.content
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    
    
    return db_message


@router.get("/", response_model=List[Message])
def get_messages(partner_id: int = None, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    query = db.query(MessageModel).filter(
        (MessageModel.sender_id == current_user.id) | (MessageModel.receiver_id == current_user.id)
    )
    
    if partner_id:
        query = query.filter(
            (MessageModel.sender_id == partner_id) | (MessageModel.receiver_id == partner_id)
        )
        
    return query.order_by(MessageModel.created_at.asc()).all()

@router.get("/conversations")
def get_conversations(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    # Simplified: Get unique list of people I chatted with
    sent_to = db.query(MessageModel.receiver_id).filter(MessageModel.sender_id == current_user.id).distinct().all()
    received_from = db.query(MessageModel.sender_id).filter(MessageModel.receiver_id == current_user.id).distinct().all()
    
    partner_ids = set([r[0] for r in sent_to] + [r[0] for r in received_from])
    
    conversations = []
    for pid in partner_ids:
        partner = db.query(UserModel).filter(UserModel.id == pid).first()
        if partner:
            last_msg = db.query(MessageModel).filter(
                ((MessageModel.sender_id == current_user.id) & (MessageModel.receiver_id == pid)) |
                ((MessageModel.sender_id == pid) & (MessageModel.receiver_id == current_user.id))
            ).order_by(MessageModel.created_at.desc()).first()
            
            conversations.append({
                "id": pid,
                "partner_name": partner.full_name,
                "partner_email": partner.email,
                "partner_company": partner.company_name,
                "last_message": last_msg.content if last_msg else "",
                "time": last_msg.created_at.isoformat() if last_msg else None,
                "unread": db.query(MessageModel).filter(MessageModel.sender_id == pid, MessageModel.receiver_id == current_user.id, MessageModel.is_read == False).count()
            })
            
    return sorted(conversations, key=lambda x: x['time'] or "", reverse=True)

@router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(message_id: int, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    db_message = db.query(MessageModel).filter(MessageModel.id == message_id).first()
    if not db_message:
        raise HTTPException(status_code=404, detail="Message not found")
    
    if db_message.sender_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this message")
        
    db.delete(db_message)
    db.commit()
    return None
