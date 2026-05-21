from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import os

from pdf_loader import load_pdf_pages
from text_chunker import chunk_text
from embeddings import get_embedding
from vectordb import get_collection
from rag_query import answer_question
from review_db import (
    init_db,
    get_extractions,
    save_review_decision,
    get_approved_summary
)

# ---------------------------
# App setup
# ---------------------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded PDF
app.mount(
    "/dataset",
    StaticFiles(directory=".", html=False),
    name="dataset"
)

init_db()

# ---------------------------
# Constants
# ---------------------------
PROTOCOL_ID = 1
DATASET_PATH = "uploaded_protocol.pdf"

# ---------------------------
# Schemas
# ---------------------------
class QueryRequest(BaseModel):
    protocol_id: int
    question: str


class ReviewRequest(BaseModel):
    extraction_id: int
    decision: str


# ---------------------------
# Upload + Index
# ---------------------------
@app.post("/upload")
def upload_protocol(file: UploadFile = File(...)):
    # 1. Save PDF
    with open(DATASET_PATH, "wb") as f:
        f.write(file.file.read())

    collection = get_collection()
    print("🔍 COLLECTION COUNT BEFORE:", collection.count())

    # 2. Idempotency
    if collection.count() > 0:
        return {
            "protocol_id": PROTOCOL_ID,
            "status": "already_indexed",
            "chunks": collection.count()
        }

    # 3. Load pages
    pages = load_pdf_pages(DATASET_PATH)
    chunk_count = 0

    for page_index, page in enumerate(pages):
        page_number = page_index + 1
        chunks = chunk_text(page["text"])

        for chunk_index, chunk in enumerate(chunks):
            embedding = get_embedding(chunk)

            collection.add(
                documents=[chunk],
                embeddings=[embedding],
                metadatas=[{
                    "page": page_number
                }],
                ids=[f"p{page_number}_c{chunk_index}"]
            )

            chunk_count += 1
            print(f"✅ STORED | Page {page_number} | Chunk {chunk_index}")

    print("🔍 COLLECTION COUNT AFTER:", collection.count())

    return {
        "protocol_id": PROTOCOL_ID,
        "status": "indexed",
        "chunks": chunk_count
    }


# ---------------------------
# Query (RAG)
# ---------------------------
@app.post("/query")
def query_protocol(req: QueryRequest):
    print("REQ PROTOCOL ID:", req.protocol_id)
    print("EXPECTED PROTOCOL ID:", PROTOCOL_ID)

    if req.protocol_id != PROTOCOL_ID:
        raise HTTPException(status_code=404, detail="Protocol not found")

    return answer_question(req.question)


# ---------------------------
# Extractions
# ---------------------------
@app.get("/extractions/{protocol_id}")
def get_protocol_extractions(protocol_id: int):
    if protocol_id != PROTOCOL_ID:
        raise HTTPException(status_code=404, detail="Protocol not found")

    return get_extractions()


# ---------------------------
# Review
# ---------------------------
@app.post("/review")
def review_extraction(req: ReviewRequest):
    save_review_decision(req.extraction_id, req.decision)
    return {"status": "saved"}


# ---------------------------
# Summary
# ---------------------------
@app.get("/summary/{protocol_id}")
def summary(protocol_id: int):
    if protocol_id != PROTOCOL_ID:
        raise HTTPException(status_code=404, detail="Protocol not found")

    return {
        "summary": get_approved_summary()
    }
