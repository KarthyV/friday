from beanie import Document as BeanieDocument
from pydantic import Field
from enum import Enum
from datetime import datetime

from typing import Optional

class ProcessingStatus(str, Enum):
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    PENDING = "pending"


class Document(BeanieDocument):
    file_name: str
    file_size: int
    file_type: str
    user_id: str
    conversation_id: str
    message_id: Optional[str] = None
    status: ProcessingStatus
    pinecone_namespace: str = ""
    chunk_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "documents"