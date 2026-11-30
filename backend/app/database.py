from motor.motor_asyncio import AsyncIOMotorClient
from app.config import get_settings

settings = get_settings()

_client: AsyncIOMotorClient = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(settings.MONGO_URI)
    return _client


def get_database():
    return get_client()[settings.MONGO_DB_NAME]


async def get_db():
    yield get_database()


async def close_db():
    global _client
    if _client:
        _client.close()
        _client = None
