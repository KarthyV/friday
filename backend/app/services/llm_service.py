from langchain_google_genai import ChatGoogleGenerativeAI
from app.core.config import settings

chat_client = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash-lite",
    api_key=settings.GEMINI_API_KEY,
    temperature=0.7,
    max_tokens=1000
)