import chromadb
from chromadb.config import Settings
import os

CHROMA_DIR = os.path.join(os.getcwd(), "chroma_db")

_client = None
_collection = None

def get_collection():
    global _client, _collection

    if _collection is not None:
        return _collection

    _client = chromadb.Client(
        Settings(
            persist_directory=CHROMA_DIR,
            anonymized_telemetry=False
        )
    )

    _collection = _client.get_or_create_collection(
        name="protocol_collection"
    )

    print("📦 CHROMA COLLECTION LOADED | COUNT:", _collection.count())
    return _collection
