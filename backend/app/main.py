from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import chat_router, document_router, auth_router, user_router, voice_transcribe_router
from app.core.config import settings
from contextlib import asynccontextmanager
from app.core.database import init_db, close_db
from app.core.logging import configure_logging

configure_logging()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    await close_db()

app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION,
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    prefix="/api",
    router=chat_router,
)

app.include_router(
    prefix="/api",
    router=document_router,
)

app.include_router(
    prefix="/auth",
    router=auth_router,
)

app.include_router(
    prefix="/api",
    router=user_router,
)

app.include_router(
    prefix="/api",
    router=voice_transcribe_router,
)


@app.get("/")
async def root():
    return {"message": "Hello, World!"}