from app.api.routes.chat import chat_router
from app.api.routes.documents import document_router
from app.api.routes.auth import auth_router
from app.api.routes.user import user_router
from app.api.routes.voice_transcribe import voice_transcribe_router

ALL = ["chat_router", "document_router", "auth_router", "user_router", "voice_transcribe_router"]