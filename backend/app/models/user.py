from beanie import Document
from pydantic import Field
from datetime import datetime

class User(Document):
    email: str
    hashed_password: str
    name: str
    language: str = "en"
    tone: str = "formal"
    feature_access: list[str] = []
    last_active: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
        indexes = [
            "email"
        ]