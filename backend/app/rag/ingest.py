"""Build the ISSDC knowledge base from official public sources.

Usage
-----
    python -m app.rag.ingest                  # crawl + embed + store
    python -m app.rag.ingest --skip-pdfs      # pages only (faster)
    python -m app.rag.ingest --start-url ...  # add an extra seed
    python -m app.rag.ingest --reuse-cache    # avoid re-downloading pages

Only publicly accessible, official ISSDC / ISRO pages are indexed.  The
script is idempotent: running it again replaces the previous knowledge base.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import re
import sys
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable, List, Optional, Sequence, Tuple
from urllib.parse import urldefrag, urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

from .. import config
from .chunker import chunk_text, clean_text, infer_section
from .embedder import Embedder, truncate
from .store import KnowledgeBase

ISSDC_HOSTS = {"www.issdc.gov.in", "issdc.gov.in"}
PRADAN_HOSTS = {"pradan.issdc.gov.in", "pradan1.issdc.gov.in", "pradan2.issdc.gov.in"}
OFFICIAL_ISRO_PAGES = [
    "https://www.isro.gov.in/ISRO_EN/ISSDC.html",
    "https://www.isro.gov.in/Sciencedata.html",
]
PRADAN_PAGES = [
    "https://pradan.issdc.gov.in/",
    "https://pradan.issdc.gov.in/as1",
    "https://pradan.issdc.gov.in/ch2",
    "https://pradan.issdc.gov.in/ch3",
    "https://pradan1.issdc.gov.in/al1",
]

SEED_URLS = [
    "https://www.issdc.gov.in/",
    "https://www.issdc.gov.in/about.html",
    "https://www.issdc.gov.in/help.html",
    "https://www.issdc.gov.in/sitemap.html",
    "https://www.issdc.gov.in/contactus.html",
    "https://www.issdc.gov.in/astro.html",
    "https://www.issdc.gov.in/adityal1.html",
    "https://www.issdc.gov.in/chandrayaan1.html",
    "https://www.issdc.gov.in/chandrayaan2.html",
    "https://www.issdc.gov.in/chandrayaan3.html",
    "https://www.issdc.gov.in/marsmission.html",
    "https://www.issdc.gov.in/megha.html",
    "https://www.issdc.gov.in/xposat.html",
    "https://www.issdc.gov.in/youthsat.html",
    "https://www.issdc.gov.in/others.html",
    "https://www.issdc.gov.in/isda.html",
    "https://www.issdc.gov.in/upcoming.html",
    "https://www.issdc.gov.in/archive_announcements.html",
    "https://www.issdc.gov.in/ch2_documents_posters.html",
    "https://www.issdc.gov.in/papers.html",
    "https://www.issdc.gov.in/privacy_policy.html",
    "https://www.issdc.gov.in/terms_conditions.html",
    "https://www.issdc.gov.in/copyright.html",
    "https://www.issdc.gov.in/Hyperlinking_policy.html",
]

SKIP_PATTERNS = [
    "/gallery", "_gallery", "_images", "/images/", "/css/", "/scripts/", "/videos/",
    ".zip", ".tex", ".flv", ".mp4", ".jpg", ".jpeg", ".png", ".gif", ".svg",
    "mailto:", "javascript:", "tel:", "/hi_", "#",
]

MAX_PDF_BYTES = 13 * 1024 * 1024
MAX_PDF_PAGES = 150
REQUEST_DELAY = 0.35
CACHE_DIR = config.DATA_DIR / "cache"

HEADERS = {
    "User-Agent": config.USER_AGENT,
    "Accept": "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-IN,en;q=0.9",
}

BLOCK_TAGS = ["h1", "h2", "h3", "h4", "p", "li", "td", "th", "blockquote", "dd", "dt", "pre"]
NOISE_TAGS = [
    "script", "style", "noscript", "svg", "iframe", "header", "footer",
    "nav", "button", "select", "input",
]
NOISE_SELECTORS = [
    "#headerDiv", "#footerDiv", ".carousel", ".navbar", ".breadcrumb", ".modal",
    ".social", ".share", ".pagination",
]
JUNK_LINES = {
    "home", "home (current)", "menu", "previous", "next", "skip to main content",
    "हिंदी", "font size", "a- a a+", "back to top", "download", "view", "read more",
    "click here", "more", "close", "search", "toggle navigation",
}


def _is_official(url: str) -> bool:
    host = urlparse(url).netloc.lower()
    return (
        host in ISSDC_HOSTS
        or host in PRADAN_HOSTS
        or host in {"www.isro.gov.in", "isro.gov.in"}
    )


def _should_skip(url: str) -> bool:
    lowered = url.lower()
    return any(pattern in lowered for pattern in SKIP_PATTERNS)


def normalize_url(base: str, href: str) -> Optional[str]:
    href = (href or "").strip()
    if not href or href.startswith(("#", "mailto:", "javascript:", "tel:")):
        return None
    absolute, _ = urldefrag(urljoin(base, href))
    absolute = absolute.strip()
    if not absolute.startswith(("http://", "https://")):
        return None
    if not _is_official(absolute):
        return None
    if absolute.startswith("http://") and urlparse(absolute).netloc.lower() in ISSDC_HOSTS:
        absolute = "https://" + absolute[len("http://") :]
    parsed = urlparse(absolute)
    if not parsed.path:
        absolute = absolute.rstrip("/") + "/"
    return absolute


def clean_title(raw: str) -> str:
    title = " ".join((raw or "").split())
    title = re.split(r"\s+Home\s*/", title, maxsplit=1)[0]
    for suffix in [" - ISSDC", " | ISSDC", " – ISSDC", " - Indian Space Science Data Center"]:
        if title.endswith(suffix):
            title = title[: -len(suffix)]
    return title.strip() or "ISSDC"


JUNK_PDF_TITLES = {
    "download", "download pdf", "downloads", "pdf", "untitled", "document", "brochure",
    "click here", "read more", "know more", "webpage", "powerpoint presentation",
}


def usable_pdf_title(raw: str) -> str:
    """Reject generic PDF metadata like \"Download\" or \"Microsoft Word - ...\"."""
    title = " ".join((raw or "").split())
    if not title:
        return ""
    title = re.sub(r"^microsoft (word|powerpoint)\s*-\s*", "", title, flags=re.IGNORECASE)
    title = re.sub(r"\.(pdf|docx?|pptx?)$", "", title, flags=re.IGNORECASE)
    lowered = title.lower().strip(" .:-_")
    if lowered in JUNK_PDF_TITLES or lowered.startswith(
        ("download", "click here", "know more", "read more", "view ")
    ):
        return ""
    if len(title) < 5:
        return ""
    return clean_title(title)


def pdf_title_from_url(url: str) -> str:
    """Derive a readable title from the PDF filename when metadata is useless."""
    stem = Path(urlparse(url).path).stem
    words = re.sub(r"[_-]+", " ", stem).strip()
    words = re.sub(r"\s+", " ", words)
    if not words:
        return "ISSDC PDF"
    return words[0].upper() + words[1:]


NAVIGATION_GUIDE = """The ISSDC portal at www.issdc.gov.in is organised around a top navigation menu, a missions menu and a page-specific set of data links.

Main navigation:
- Home: mission highlights, news and archive announcements.
- Missions: opens the individual mission pages for Aditya-L1, AstroSat, Chandrayaan-1, Chandrayaan-2, Chandrayaan-3, Mars Orbiter Mission (MOM), Megha-Tropiques, XPoSat, YouthSat, Other Missions and Upcoming Missions.
- ISDA: explains the ISRO Science Data Archive, which preserves science data from Indian missions using Planetary Data System (PDS) standards.
- About: describes ISSDC, its location at the IDSN Byalalu campus of ISTRAC, and its ingestion, processing, archival and dissemination role.
- Contact Us: ISSDC/ISTRAC address, phone numbers and email contacts.
- Help and Sitemap: the Help page explains file formats such as PDF, ZIP and TeX; the Sitemap lists every mission page, document and data link.
- Footer: Site Map, Hyperlinking Policy, Privacy Policy, Copyright Policy, Terms & Conditions and Help.

Finding data:
1. Open the Missions menu and choose the mission.
2. On the mission page, use the Data, Data Products, Download Data or PRADAN links.
3. AstroSat data can be searched with AstroBrowse and downloaded through PRADAN. AstroSat also links to SSM Web, Astroviewer and the schedule viewer (ASV).
4. Chandrayaan-2 and Mars Orbiter Mission data have dedicated browse portals (CHBrowse and MOMLTA).
5. PRADAN provides a single sign-on account for its hosted data sets; users log in or sign up before downloading data.
6. Mission pages also link to payload descriptions, brochures, proposal guides and data-usage guidelines.

This guide is derived from the official ISSDC sitemap and navigation links. If a menu item is not visible on the live site, use the Sitemap page as the authoritative index.
"""



def extract_blocks(html: str, url: str) -> Tuple[str, List[Tuple[str, str]]]:
    """Return (title, [(section, paragraph), ...]) for an HTML page."""
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup.find_all(NOISE_TAGS):
        tag.decompose()
    for selector in NOISE_SELECTORS:
        for node in soup.select(selector):
            node.decompose()

    title_tag = soup.find("title")
    title = clean_title(title_tag.get_text(" ", strip=True) if title_tag else "")

    content_nodes = soup.find_all(id="content")
    container = (
        min(content_nodes, key=lambda node: len(node.get_text(" ", strip=True)))
        if content_nodes
        else (soup.find(id="main_content") or soup.find("main") or soup.body or soup)
    )
    sections: List[Tuple[str, str]] = []
    current_section = title
    seen: set[str] = set()

    for element in container.find_all(BLOCK_TAGS):
        if element.find_parent(NOISE_TAGS):
            continue
        if element.name in {"p", "dd", "dt", "li"} and element.find_parent(["li", "td", "th", "blockquote"]):
            continue
        text = " ".join(element.get_text(" ", strip=True).split())
        if not text or len(text) < 3:
            continue
        lowered = text.lower().strip(" .:")
        if lowered in JUNK_LINES or re.fullmatch(r"[\W_]+", text):
            continue
        if element.name in {"h1", "h2", "h3", "h4"}:
            if len(text) <= 120:
                current_section = re.split(r"\s+Home\s*/", text, maxsplit=1)[0].strip()
                if not title or title == "ISSDC":
                    title = current_section
            continue
        if text in seen:
            continue
        seen.add(text)
        sections.append((current_section, text))

    if not sections:
        fallback = " ".join((container.get_text(" ", strip=True) or "").split())
        # Drop a leading heading so the chunk starts with the actual prose.
        for heading in container.find_all(["h1", "h2", "h3", "h4"]):
            heading_text = " ".join(heading.get_text(" ", strip=True).split())
            if heading_text and fallback.startswith(heading_text):
                fallback = fallback[len(heading_text) :].strip()
                break
        if fallback:
            sections.append((title, truncate(fallback, 12000)))
    return title, sections


@dataclass
class Document:
    url: str
    title: str
    doc_type: str
    chunks: List[dict] = field(default_factory=list)


class Ingester:
    def __init__(self, skip_pdfs: bool = False, max_pages: int = 90, max_pdfs: int = 25):
        self.skip_pdfs = skip_pdfs
        self.max_pages = max_pages
        self.max_pdfs = max_pdfs
        self.client = httpx.Client(
            headers=HEADERS,
            timeout=httpx.Timeout(45.0, connect=20.0),
            follow_redirects=True,
        )
        self.pending_pdfs: dict[str, str] = {}
        self.visited_pages: set[str] = set()
        self.visited_pdfs: set[str] = set()
        self.documents: List[Document] = []
        self.failures: List[Tuple[str, str]] = []

    # ------------------------------------------------------------------ fetch
    def _cache_path(self, url: str) -> Path:
        digest = hashlib.sha1(url.encode("utf-8")).hexdigest()
        return CACHE_DIR / digest

    def fetch_text(self, url: str, reuse_cache: bool = False) -> Optional[str]:
        cache_path = self._cache_path(url)
        if reuse_cache and cache_path.exists():
            return cache_path.read_text(encoding="utf-8", errors="ignore")
        try:
            response = self.client.get(url)
            response.raise_for_status()
            content_type = response.headers.get("content-type", "")
            if "pdf" in content_type:
                return None
            text = response.text
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            cache_path.write_text(text, encoding="utf-8")
            return text
        except Exception as exc:
            self.failures.append((url, f"GET failed: {exc}"))
            return None

    def fetch_pdf(self, url: str, reuse_cache: bool = False) -> Optional[bytes]:
        cache_path = self._cache_path(url).with_suffix(".pdf")
        if reuse_cache and cache_path.exists():
            return cache_path.read_bytes()
        try:
            with self.client.stream("GET", url) as response:
                response.raise_for_status()
                declared = int(response.headers.get("content-length") or 0)
                if declared and declared > MAX_PDF_BYTES:
                    self.failures.append((url, f"PDF too large ({declared / 1e6:.1f} MB)"))
                    return None
                buffer = bytearray()
                for chunk in response.iter_bytes():
                    buffer.extend(chunk)
                    if len(buffer) > MAX_PDF_BYTES:
                        self.failures.append((url, "PDF exceeded size limit while downloading"))
                        return None
            data = bytes(buffer)
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            cache_path.write_bytes(data)
            return data
        except Exception as exc:
            self.failures.append((url, f"PDF GET failed: {exc}"))
            return None

    # --------------------------------------------------------------- crawling
    def collect_links(self, html: str, base_url: str, depth: int) -> Tuple[List[str], List[str]]:
        soup = BeautifulSoup(html, "html.parser")
        pages: List[str] = []
        pdfs: List[str] = []
        for anchor in soup.find_all("a", href=True):
            url = normalize_url(base_url, anchor["href"])
            if not url or _should_skip(url):
                continue
            if url.lower().endswith(".pdf"):
                if urlparse(url).netloc.lower() in ISSDC_HOSTS:
                    label = " ".join(anchor.get_text(" ", strip=True).split())
                    pdfs.append(url)
                    self.pending_pdfs.setdefault(url, label)
            elif depth < 1 and urlparse(url).netloc.lower() in ISSDC_HOSTS:
                pages.append(url)
        return pages, pdfs

    def ingest(self, start_urls: Sequence[str], reuse_cache: bool = False) -> None:
        queue: List[Tuple[str, int]] = [(url, 0) for url in start_urls]
        queued = {url for url, _ in queue}

        # Sitemap is a compact directory of almost every official page and PDF.
        sitemap_html = self.fetch_text("https://www.issdc.gov.in/sitemap.html", reuse_cache)
        if sitemap_html:
            page_links, pdf_links = self.collect_links(sitemap_html, "https://www.issdc.gov.in/", 0)
            for url in page_links:
                if url not in queued:
                    queued.add(url)
                    queue.append((url, 0))
            for url in pdf_links:
                self.pending_pdfs.setdefault(url, "")

        while queue and len(self.visited_pages) < self.max_pages:
            url, depth = queue.pop(0)
            if url in self.visited_pages:
                continue
            self.visited_pages.add(url)
            print(f"[pages] {len(self.visited_pages):02d} {url}")
            html = self.fetch_text(url, reuse_cache)
            if not html:
                continue

            title, blocks = extract_blocks(html, url)
            chunks: List[dict] = []
            section_buffer: dict[str, List[str]] = {}
            for section, text in blocks:
                section_buffer.setdefault(section, []).append(text)

            for section, paragraphs in section_buffer.items():
                body = "\n\n".join(paragraphs)
                chunks.extend(
                    chunk_text(
                        body,
                        title=title,
                        url=url,
                        section=section,
                        doc_type="page",
                    )
                )
            if chunks:
                self.documents.append(
                    Document(url=url, title=title, doc_type="page", chunks=finalize_chunks(chunks, url))
                )

            if depth < 1:
                more_pages, more_pdfs = self.collect_links(html, url, depth)
                for link in more_pages:
                    if link not in queued and len(queue) < self.max_pages * 3:
                        queued.add(link)
                        queue.append((link, depth + 1))
                for link in more_pdfs:
                    self.pending_pdfs.setdefault(link, "")
            time.sleep(REQUEST_DELAY)

        if not self.skip_pdfs:
            self._ingest_pdfs(reuse_cache)

    def _ingest_pdfs(self, reuse_cache: bool = False) -> None:
        urls = sorted(self.pending_pdfs)
        print(f"[pdfs] discovered {len(urls)} official PDFs")
        for url in urls:
            if len(self.visited_pdfs) >= self.max_pdfs:
                break
            if url in self.visited_pdfs:
                continue
            self.visited_pdfs.add(url)
            print(f"[pdfs] {len(self.visited_pdfs):02d} {url}")
            data = self.fetch_pdf(url, reuse_cache)
            if not data:
                continue
            try:
                chunks = self.extract_pdf(data, url, self.pending_pdfs.get(url, ""))
            except Exception as exc:
                self.failures.append((url, f"PDF parse failed: {exc}"))
                continue
            if chunks:
                title = chunks[0]["title"]
                self.documents.append(
                    Document(
                        url=url,
                        title=title,
                        doc_type="pdf",
                        chunks=finalize_chunks(chunks, url),
                    )
                )
            time.sleep(REQUEST_DELAY)

    def extract_pdf(self, data: bytes, url: str, link_text: str = "") -> List[dict]:
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(data))
        metadata = reader.metadata or {}
        raw_title = str(metadata.get("/Title") or "").strip()
        title = usable_pdf_title(raw_title) or usable_pdf_title(link_text) or pdf_title_from_url(url)

        page_count = min(len(reader.pages), MAX_PDF_PAGES)
        chunks: List[dict] = []
        for index in range(page_count):
            try:
                page_text = reader.pages[index].extract_text() or ""
            except Exception:
                continue
            page_text = clean_text(page_text)
            if len(page_text) < 80:
                continue
            chunks.extend(
                chunk_text(
                    page_text,
                    title=title,
                    url=url,
                    section=f"Page {index + 1}",
                    doc_type="pdf",
                    max_chars=1000,
                )
            )
        return chunks


def deduplicate(chunks: Iterable[dict]) -> List[dict]:
    seen: set[str] = set()
    unique: List[dict] = []
    for chunk in chunks:
        key = hashlib.sha1(
            re.sub(r"\s+", " ", chunk["text"].lower()).encode("utf-8")
        ).hexdigest()
        if key in seen:
            continue
        seen.add(key)
        unique.append(chunk)
    return unique


def finalize_chunks(chunks: List[dict], url: str) -> List[dict]:
    """Give every chunk a page-unique id and a page-level position index."""
    for index, chunk in enumerate(chunks):
        chunk["chunk_index"] = index
        chunk["id"] = hashlib.sha1(f"{url}#{index}".encode("utf-8")).hexdigest()[:16]
    return chunks


def build_knowledge_base(
    extra_urls: Sequence[str] = (),
    skip_pdfs: bool = False,
    max_pages: int = 90,
    max_pdfs: int = 25,
    reuse_cache: bool = False,
    backend: Optional[str] = None,
) -> None:
    started = time.time()
    ingester = Ingester(skip_pdfs=skip_pdfs, max_pages=max_pages, max_pdfs=max_pdfs)
    seeds = list(SEED_URLS) + list(PRADAN_PAGES) + list(OFFICIAL_ISRO_PAGES) + list(extra_urls)
    print(f"[ingest] starting with {len(seeds)} seed URLs")
    try:
        ingester.ingest(seeds, reuse_cache=reuse_cache)
    finally:
        ingester.client.close()

    guide_chunks = chunk_text(
        NAVIGATION_GUIDE,
        title="ISSDC Portal Guide",
        url="https://www.issdc.gov.in/sitemap.html#portal-guide",
        section="Navigation and data access",
        doc_type="guide",
    )
    guide_chunks = finalize_chunks(guide_chunks, "https://www.issdc.gov.in/sitemap.html#portal-guide")
    if guide_chunks:
        ingester.documents.append(
            Document(
                url="https://www.issdc.gov.in/sitemap.html#portal-guide",
                title="ISSDC Portal Guide",
                doc_type="guide",
                chunks=guide_chunks,
            )
        )

    chunks = deduplicate(
        chunk for document in ingester.documents for chunk in document.chunks if chunk["text"]
    )
    if not chunks:
        raise SystemExit(
            "No chunks were extracted. Check your network connection or run with --reuse-cache."
        )

    embedder = Embedder()
    print(f"[embed] {len(chunks)} chunks with {embedder.name} ({embedder.dim} dims)")
    texts = [
        f"{chunk['title']}. {chunk['section']}. {chunk['text']}" if chunk.get("section") else f"{chunk['title']}. {chunk['text']}"
        for chunk in chunks
    ]
    vectors = embedder.embed_documents(texts)
    for chunk, vector in zip(chunks, vectors):
        chunk["embedding"] = vector

    sources = []
    for document in ingester.documents:
        sources.append({"title": document.title, "url": document.url, "doc_type": document.doc_type})
    unique_sources = list({source["url"]: source for source in sources}.values())
    unique_sources.sort(key=lambda item: item["url"])

    meta = {
        "embedding_model": embedder.name,
        "embedding_dim": len(vectors[0]) if vectors else 0,
        "built_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "chunk_count": len(chunks),
        "document_count": len(unique_sources),
        "page_count": len(ingester.visited_pages),
        "pdf_count": len(ingester.visited_pdfs),
        "sources": unique_sources,
        "failures": [{"url": url, "reason": reason} for url, reason in ingester.failures][:50],
        "generator": "backend/app/rag/ingest.py",
    }

    kb = KnowledgeBase(backend=backend or config.VECTOR_BACKEND)
    kb.rebuild(chunks, meta)
    print(f"[store] backend={kb.backend} chunks={len(chunks)} documents={len(unique_sources)}")
    print(f"[done] finished in {time.time() - started:.1f}s")
    if ingester.failures:
        print(f"[warn] {len(ingester.failures)} URLs could not be ingested:")
        for url, reason in ingester.failures[:10]:
            print(f"       - {url}: {reason}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest official ISSDC sources into the vector store.")
    parser.add_argument("--reuse-cache", action="store_true", help="reuse previously downloaded pages")
    parser.add_argument("--skip-pdfs", action="store_true", help="index HTML pages only")
    parser.add_argument("--max-pages", type=int, default=90)
    parser.add_argument("--max-pdfs", type=int, default=25)
    parser.add_argument("--start-url", action="append", default=[], help="extra seed URL (repeatable)")
    parser.add_argument("--backend", choices=["auto", "json", "chroma"], default=None)
    args = parser.parse_args()

    build_knowledge_base(
        extra_urls=args.start_url,
        skip_pdfs=args.skip_pdfs,
        max_pages=args.max_pages,
        max_pdfs=args.max_pdfs,
        reuse_cache=args.reuse_cache,
        backend=args.backend,
    )


if __name__ == "__main__":
    main()
