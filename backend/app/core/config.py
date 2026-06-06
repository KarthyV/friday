from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Friday"
    APP_VERSION: str = "0.1.0"
    APP_DESCRIPTION: str = "An AI assistant for you."
    GROQ_API_KEY: str
    MONGO_DB_URL: str
    MONGO_DB_NAME: str
    PINECONE_API_KEY: str
    PINECONE_INDEX_NAME: str
    JWT_SECRET_KEY: str
    REDIS_URL: str
    AES_SECRET_KEY: str
    JWT_ALGORITHM: str
    JWT_EXPIRATION_HOURS: int
    GEMINI_API_KEY: str

    class Config:
        env_file = ".env"

settings = Settings()