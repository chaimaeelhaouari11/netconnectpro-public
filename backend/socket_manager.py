import socketio
from sqlalchemy.orm import Session
from database import SessionLocal
from models.message import Message as MessageModel
from datetime import datetime

# Création du serveur Socket.IO Async
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins='*',  # À restreindre en production
    logger=True,
    engineio_logger=True
)

# user_id -> sid (pour retrouver les sockets d'un utilisateur)
user_sessions = {}

@sio.event
async def connect(sid, environ):
    print(f"Client connecté: {sid}")

@sio.event
async def disconnect(sid):
    # Retirer l'utilisateur des sessions actives
    user_id_to_remove = None
    for uid, sids in user_sessions.items():
        if sid in sids:
            sids.remove(sid)
            if not sids:
                user_id_to_remove = uid
            break
    
    if user_id_to_remove:
        del user_sessions[user_id_to_remove]
        await sio.emit('user_offline', {'user_id': user_id_to_remove})
    
    print(f"Client déconnecté: {sid}")

@sio.event
async def register(sid, data):
    """Enregistre un utilisateur avec son ID"""
    user_id = data.get('user_id')
    if user_id:
        if user_id not in user_sessions:
            user_sessions[user_id] = []
        user_sessions[user_id].append(sid)
        
        # Rejoindre une room personnelle pour cet utilisateur
        await sio.enter_room(sid, f"user_{user_id}")
        
        # Notifier que l'utilisateur est en ligne
        await sio.emit('user_online', {'user_id': user_id})
        print(f"Utilisateur {user_id} enregistré avec le sid {sid}")

@sio.event
async def send_message(sid, data):
    """Gère l'envoi d'un message et sa sauvegarde"""
    sender_id = data.get('sender_id')
    receiver_id = data.get('receiver_id')
    content = data.get('message')

    if not sender_id or not receiver_id or not content:
        return

    # 1. Sauvegarde en base de données
    db = SessionLocal()
    try:
        db_message = MessageModel(
            sender_id=sender_id,
            receiver_id=receiver_id,
            content=content,
            created_at=datetime.utcnow()
        )
        db.add(db_message)
        db.commit()
        db.refresh(db_message)

        message_payload = {
            "id": db_message.id,
            "sender_id": sender_id,
            "receiver_id": receiver_id,
            "content": content,
            "created_at": db_message.created_at.isoformat(),
            "is_read": False
        }

        # 2. Envoyer au destinataire (via sa room personnelle)
        await sio.emit('receive_message', message_payload, room=f"user_{receiver_id}")
        
        # 3. Envoyer confirmation à l'expéditeur (pour ses autres onglets)
        await sio.emit('receive_message', message_payload, room=f"user_{sender_id}")
        
    except Exception as e:
        print(f"Erreur lors de la sauvegarde du message: {e}")
    finally:
        db.close()

@sio.event
async def typing(sid, data):
    """Notifie qu'un utilisateur est en train d'écrire"""
    receiver_id = data.get('receiver_id')
    sender_id = data.get('sender_id')
    is_typing = data.get('typing', False)
    
    if receiver_id:
        await sio.emit('user_typing', {
            'user_id': sender_id,
            'typing': is_typing
        }, room=f"user_{receiver_id}")
