"""Text extraction from uploaded resume files (PDF, DOCX, TXT) with OCR fallback."""
import io
import os
import re

import numpy as np
import pdfplumber
import pypdf
import pypdfium2
from docx import Document

# Lazy load OCR engine
_OCR_ENGINE = None


def _get_ocr_engine():
    global _OCR_ENGINE
    if _OCR_ENGINE is None:
        try:
            from rapidocr_onnxruntime import RapidOCR
            _OCR_ENGINE = RapidOCR()
        except Exception:
            _OCR_ENGINE = False
    return _OCR_ENGINE if _OCR_ENGINE is not False else None


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


class UnsupportedFileError(ValueError):
    """Raised when the uploaded file type is not supported."""
    pass


def _extract_pdf(data: bytes) -> str:
    extracted_text = ""

    # Strategy 1: pdfplumber
    try:
        lines: list[str] = []
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    lines.append(text)
        candidate_text = "\n".join(lines).strip()
        if len(candidate_text.split()) > len(extracted_text.split()):
            extracted_text = candidate_text
    except Exception:
        pass

    # Strategy 2: pypdf (handles certain font/stream structures pdfplumber misses)
    try:
        reader = pypdf.PdfReader(io.BytesIO(data))
        pypdf_lines: list[str] = []
        for page in reader.pages:
            t = page.extract_text()
            if t:
                pypdf_lines.append(t)
        candidate_text = "\n".join(pypdf_lines).strip()
        if len(candidate_text.split()) > len(extracted_text.split()):
            extracted_text = candidate_text
    except Exception:
        pass

    # Strategy 3: pypdfium2 direct textpage extraction
    try:
        pdf_doc = pypdfium2.PdfDocument(io.BytesIO(data))
        pdfium_lines: list[str] = []
        for page in pdf_doc:
            tp = page.get_textpage()
            t = tp.get_text_range()
            if t:
                pdfium_lines.append(t)
        candidate_text = "\n".join(pdfium_lines).strip()
        if len(candidate_text.split()) > len(extracted_text.split()):
            extracted_text = candidate_text
    except Exception:
        pass

    # Strategy 4: RapidOCR Fallback for scanned/image PDFs (if words < 20)
    if len(extracted_text.split()) < 20:
        ocr = _get_ocr_engine()
        if ocr is not None:
            try:
                pdf_doc = pypdfium2.PdfDocument(io.BytesIO(data))
                ocr_lines: list[str] = []
                max_pages = min(len(pdf_doc), 5)
                for i in range(max_pages):
                    img = pdf_doc[i].render(scale=2).to_pil()
                    img_np = np.array(img.convert("RGB"))
                    res, _ = ocr(img_np)
                    if res:
                        page_text = "\n".join(line[1] for line in res if line and len(line) > 1)
                        if page_text:
                            ocr_lines.append(page_text)
                candidate_text = "\n".join(ocr_lines).strip()
                if len(candidate_text.split()) > len(extracted_text.split()):
                    extracted_text = candidate_text
            except Exception:
                pass

    return extracted_text


def _extract_docx(data: bytes) -> str:
    doc = Document(io.BytesIO(data))
    lines: list[str] = [p.text for p in doc.paragraphs if p.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                text = cell.text.strip()
                if text and text not in lines:
                    lines.append(text)
    return "\n".join(lines)


def _extract_txt(data: bytes) -> str:
    for encoding in ("utf-8", "latin-1", "cp1252"):
        try:
            return data.decode(encoding)
        except UnicodeDecodeError:
            continue
    return data.decode("utf-8", errors="replace")


def extract_text(filename: str, data: bytes) -> str:
    """Extract and normalise clean text from *data* based on *filename*'s extension."""
    ext = os.path.splitext(filename)[1].lower()
    if ext not in SUPPORTED_EXTENSIONS:
        raise UnsupportedFileError(f"Unsupported extension '{ext}'. Allowed: {sorted(SUPPORTED_EXTENSIONS)}")

    if ext == ".pdf":
        raw = _extract_pdf(data)
    elif ext == ".docx":
        raw = _extract_docx(data)
    else:
        raw = _extract_txt(data)

    cleaned = "\n".join(re.sub(r"[ \t]+", " ", line).strip() for line in raw.splitlines())
    return re.sub(r"\n{3,}", "\n\n", cleaned).strip()
