"""Semantic-ish chunking for HTML pages and PDFs."""

from __future__ import annotations

import hashlib
import re
from typing import Iterable, List

from .embedder import split_sentences

MAX_CHARS = 1100
MIN_CHARS = 120
OVERLAP_CHARS = 180


def clean_text(text: str) -> str:
    text = text.replace("\u00a0", " ").replace("\u200b", "")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n\s*\n\s*\n+", "\n\n", text)
    text = re.sub(r"^[ \t]+", "", text, flags=re.MULTILINE)
    return text.strip()


def chunk_text(
    text: str,
    *,
    title: str,
    url: str,
    section: str = "",
    doc_type: str = "page",
    max_chars: int = MAX_CHARS,
) -> List[dict]:
    """Split a document into overlapping chunks at paragraph/sentence boundaries."""
    text = clean_text(text)
    if not text:
        return []

    paragraphs = [p.strip() for p in re.split(r"\n{2,}", text) if p.strip()]
    if not paragraphs:
        paragraphs = [text]

    # Break very long paragraphs into sentence groups.
    units: List[str] = []
    for paragraph in paragraphs:
        if len(paragraph) <= max_chars:
            units.append(paragraph)
            continue
        buffer = ""
        for sentence in split_sentences(paragraph) or [paragraph]:
            # Hard-wrap pathological strings with no punctuation/whitespace breaks.
            while len(sentence) > max_chars:
                if buffer:
                    units.append(buffer)
                    buffer = ""
                units.append(sentence[:max_chars])
                sentence = sentence[max_chars:]
            if not sentence:
                continue
            if len(buffer) + len(sentence) + 1 <= max_chars:
                buffer = f"{buffer} {sentence}".strip()
            else:
                if buffer:
                    units.append(buffer)
                buffer = sentence
        if buffer:
            units.append(buffer)

    chunks: List[str] = []
    current = ""
    for unit in units:
        candidate = f"{current}\n\n{unit}".strip() if current else unit
        if len(candidate) <= max_chars:
            current = candidate
            continue
        if current:
            chunks.append(current)
            overlap = current[-OVERLAP_CHARS:].strip()
            current = f"{overlap}\n\n{unit}".strip()
        else:
            current = unit
    if current:
        chunks.append(current)

    # Merge tiny trailing chunks into the previous one.
    if len(chunks) > 1 and len(chunks[-1]) < MIN_CHARS:
        chunks[-2] = f"{chunks[-2]}\n\n{chunks[-1]}"
        chunks.pop()

    results: List[dict] = []
    for index, chunk in enumerate(chunks):
        chunk = clean_text(chunk)
        if len(chunk) < 40:
            continue
        digest = hashlib.sha1(f"{url}#{index}".encode("utf-8")).hexdigest()[:16]
        results.append(
            {
                "id": digest,
                "text": chunk,
                "title": title,
                "url": url,
                "section": section,
                "doc_type": doc_type,
                "chunk_index": index,
            }
        )
    return results


def infer_section(text: str) -> str:
    """Pick a likely section heading from the first lines of an extracted page."""
    for line in text.splitlines():
        line = line.strip()
        if 3 <= len(line) <= 70 and not line.endswith(".") and not line.lower().startswith(("home", "skip")):
            return line
    return ""


def join_blocks(blocks: Iterable[str]) -> str:
    return "\n\n".join(block.strip() for block in blocks if block.strip())
