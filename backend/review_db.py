import sqlite3

DB = "reviews.db"

def init_db():
    with sqlite3.connect(DB) as conn:
        conn.execute("""
        CREATE TABLE IF NOT EXISTS extractions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            section TEXT,
            text TEXT,
            sources TEXT,
            status TEXT
        )
        """)

def save_extraction(section, text, sources):
    with sqlite3.connect(DB) as conn:
        conn.execute(
            """
            INSERT INTO extractions (section, text, sources, status)
            VALUES (?, ?, ?, ?)
            """,
            (
                section,
                text,
                ",".join(map(str, sources)),
                "pending"
            )
        )

def get_extractions():
    with sqlite3.connect(DB) as conn:
        rows = conn.execute(
            "SELECT id, section, text, sources, status FROM extractions"
        ).fetchall()

    return [
        {
            "id": r[0],
            "section": r[1],
            "text": r[2],
            "sources": r[3],
            "status": r[4]
        }
        for r in rows
    ]

def save_review_decision(extraction_id, decision):
    with sqlite3.connect(DB) as conn:
        conn.execute(
            "UPDATE extractions SET status=? WHERE id=?",
            (decision, extraction_id)
        )

def get_approved_summary():
    with sqlite3.connect(DB) as conn:
        rows = conn.execute(
            """
            SELECT section, text
            FROM extractions
            WHERE status='approved'
            """
        ).fetchall()

    return "\n\n".join(
        f"{section}:\n{text}" for section, text in rows
    )
