from vectordb import get_collection
from embeddings import get_embedding
from llm_client import ask_llm

def log_chunks(title, documents, metadatas):
    print("\n" + "=" * 10, title, "=" * 10)
    if not documents:
        print("❌ NO DOCUMENTS RETRIEVED")
        return

    for i, (doc, meta) in enumerate(zip(documents, metadatas)):
        page = meta.get("page")
        preview = doc[:300].replace("\n", " ")
        print(f"\n--- CHUNK {i} ---")
        print(f"PAGE: {page}")
        print(f"TEXT PREVIEW: {preview}")
    print("=" * 40 + "\n")

def answer_question(question: str):
    collection = get_collection()
    print("🔍 COLLECTION COUNT DURING QUERY:", collection.count())

    if not question or not question.strip():
        return {"answer": "", "sources": [], "confidence": "Low"}

    # ---------- 1. Semantic retrieval ----------
    query_embedding = get_embedding(question)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=8,
        include=["documents", "metadatas"]
    )


    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    log_chunks(
        "SEMANTIC RETRIEVAL",
        documents,
        metadatas
    )


    # ---------- 2. Keyword fallback ----------
    keyword_hits = []
    keyword_sources = []

    KEYWORDS = ["phase", "Phase", "TITLE", "Title:", "STUDY NUMBER"]

    for doc, meta in zip(documents, metadatas):
        if any(k in doc for k in KEYWORDS):
            keyword_hits.append(doc)
            keyword_sources.append(meta)

    # Prefer keyword hits if available
    if keyword_hits:
        context_docs = keyword_hits[:3]
        context_meta = keyword_sources[:3]
    else:
        context_docs = documents[:3]
        context_meta = metadatas[:3]

    if not context_docs:
        return {"answer": "", "sources": [], "confidence": "Low"}

    context = "\n\n".join(context_docs)

    # ---------- 3. LLM answer ----------
    prompt = f"""
You are a clinical protocol expert.

Answer ONLY using the text below.
If the answer is not explicitly present, respond with:
"Not specified in the protocol."

Protocol text:
{context}

Question:
{question}

Answer:
""".strip()

    try:
        answer = ask_llm(prompt).strip()
    except Exception as e:
        print("⚠️ LLM FAILURE:", e)
        return {"answer": "", "sources": [], "confidence": "Low"}

    if not answer or "Not specified" in answer:
        return {"answer": "", "sources": [], "confidence": "Low"}

    # ---------- 4. Sources ----------
    sources = [
        {"page": meta.get("page"), "chunk_id": f"chunk_{i}"}
        for i, meta in enumerate(context_meta)
    ]

    return {
        "answer": answer,
        "sources": sources,
        "confidence": "High" if keyword_hits else "Medium"
    }
