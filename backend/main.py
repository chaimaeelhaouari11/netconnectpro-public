from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from models import partner, user, collaboration, message as message_model, role as role_model, partner_log
from routers import partner, user as user_router, auth, ai, collaboration as collab_router, review, notification, message, role, search, analytics, export, activity, favorites
from dependencies import get_current_user
from models.user import User
# import socketio
# from socket_manager import sio

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="NetConnectPro API", version="1.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Montage de Socket.IO (désactivé pour stabilité Docker)
# sio_app = socketio.ASGIApp(sio, socketio_path='socket.io')
# app.mount("/socket.io", sio_app)

# Include routers
app.include_router(partner.router)
app.include_router(user_router.router)
app.include_router(auth.router)
app.include_router(ai.router)
app.include_router(collab_router.router)
app.include_router(review.router)
app.include_router(notification.router)
app.include_router(message.router)
app.include_router(role.router)
app.include_router(search.router)
app.include_router(analytics.router)
app.include_router(export.router)
app.include_router(activity.router)
app.include_router(favorites.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to NetConnectPro API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
