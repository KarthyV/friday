from pymongo import AsyncMongoClient
from beanie import init_beanie
from app.core.config import settings
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.document import Document
from app.models.feedback import Feedback


async def init_db():
    """Initialize database connection and Beanie ODM"""
    global client
    try:
        client = AsyncMongoClient(settings.MONGO_DB_URL)
        
        # Initialize Beanie with all document models
        await init_beanie(
            database=client[settings.MONGO_DB_NAME],
            document_models=[
                User,
                Conversation,
                Message,
                Document,
                Feedback
            ]
        )
        
        print("✅ Database connected and Beanie initialized successfully")
        return True
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        raise

async def close_db():
    """Close database connection"""
    global client
    if client:
        await client.aclose()
        print("Database connection closed")

