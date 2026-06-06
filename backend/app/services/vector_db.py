from pinecone import Pinecone
from app.core.config import settings

vector_db = Pinecone(
    api_key=settings.PINECONE_API_KEY
)

pc_index = vector_db.Index(settings.PINECONE_INDEX_NAME)