from beanie import Document
from enum import Enum

class FeedbackType(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"

class Feedback(Document):
    user_id: str
    conversation_id: str
    message_id: str
    feedback_type: FeedbackType
    comment: str = ""

    class Settings:
        name = "feedbacks"