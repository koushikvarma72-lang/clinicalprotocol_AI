import fitz  # PyMuPDF


def clean_text(text: str) -> str:
    lines = text.splitlines()
    lines = [l.strip() for l in lines if l.strip()]
    return "\n".join(lines)


def load_pdf_pages(pdf_path: str):
    doc = fitz.open(pdf_path)
    pages = []

    for page_num, page in enumerate(doc, start=1):
        raw_text = page.get_text()
        cleaned = clean_text(raw_text)

        pages.append({
            "page": page_num,
            "text": f"Page {page_num}.\n{cleaned}"
        })

    return pages
