from beanie import Document
from pydantic import Field
from datetime import datetime

class Conversation(Document):
    user_id: str
    message_ids: list[str] = []
    summary: str = ""
    title: str = ""
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)
    tags: list[str] = []

    class Settings:
        name = "conversations"