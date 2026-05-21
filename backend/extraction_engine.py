# extraction_engine.py
from vectordb import get_collection
from embeddings import get_embedding
from llm_client import ask_llm
from review_db import save_extraction

SECTIONS = [
    "Inclusion Criteria",
    "Exclusion Criteria",
    "Study Design",
    "Primary Endpoint",
    "Secondary Endpoints"
]

def extract_sections():
    collection = get_collection()

    for section in SECTIONS:
        query = f"Extract the {section} from the protocol"

        query_emb = get_embedding(query)

        results = collection.query(
            query_embeddings=[query_emb],
            n_results=8,
            include=["documents", "metadatas"]
        )

        documents = results["documents"][0]
        metadatas = results["metadatas"][0]

        if not documents:
            continue

        context = "\n\n".join(documents)

        prompt = f"""
You are a clinical protocol expert.

Extract ONLY the section titled "{section}" from the protocol text below.
Use exact wording from the document.
Do NOT summarize.
If the section is not present, return an empty response.

Protocol Text:
{context}

Extracted {section}:
"""

        extracted_text = ask_llm(prompt).strip()

        if extracted_text:
            sources = sorted(
                set(m["page"] for m in metadatas if "page" in m)
            )

            save_extraction(
                section=section,
                text=extracted_text,
                sources=sources
            )
