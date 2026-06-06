from typing import Optional
from beanie import Document
from pydantic import Field
from enum import Enum
from datetime import datetime

class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"

class Message(Document):
    role: MessageRole
    conversation_id: str
    token_count: int
    document_id: Optional[str] = None
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "messages"