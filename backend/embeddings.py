import requests

OLLAMA_URL = "http://localhost:11434/api/embeddings"
MODEL = "nomic-embed-text"

def get_embedding(text: str):
    payload = {
        "model": MODEL,
        "prompt": text
    }

    r = requests.post(
        OLLAMA_URL,
        json=payload,
        timeout=300  # increased timeout for local inference
    )

    r.raise_for_status()
    data = r.json()

    if "embedding" not in data:
        raise Exception(f"Embedding error: {data}")

    return data["embedding"]
