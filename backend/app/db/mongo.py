from dataclasses import dataclass
from typing import Any

from pymongo import AsyncMongoClient

from app.core.config import Settings


@dataclass(frozen=True)
class MongoDatabases:
    client: AsyncMongoClient[Any]
    app_db: Any
    vector_db: Any


def create_mongo_databases(settings: Settings) -> MongoDatabases:
    client: AsyncMongoClient[Any] = AsyncMongoClient(settings.mongodb_uri)
    return MongoDatabases(
        client=client,
        app_db=client[settings.mongodb_app_database],
        vector_db=client[settings.mongodb_vector_database],
    )

