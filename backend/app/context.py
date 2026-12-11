"""Build the source context used for one chat turn.

The curated ISSDC knowledge base is authoritative for official portal facts.
For general and time-sensitive questions we additionally search the live web.
Both kinds of evidence are merged into a single numbered context so the model
can cite sources consistently.
"""

from __future__ import annotations

from typing import Dict, List, Sequence
from urllib.parse import urlparse

from . import config
from .rag.embedder import truncate
from .rag.retriever import RetrievalResult, Retriever
from .web_search import (
    WebResult,
    build_search_query,
    local_is_relevant,
    search_web,
    should_search_web,
    wants_news,
)

MAX_CONTEXT_CHARS = 6500
MAX_LOCAL_SOURCES = 2
MAX_WEB_SOURCES_WITH_LOCAL = 3
MAX_WEB_SOURCES_ALONE = 4
MAX_CHUNKS_PER_LOCAL_SOURCE = 2


def _local_blocks(retrieval: RetrievalResult, start_number: int):
    """Return (sources, blocks) for the best local sources."""
    by_url: Dict[str, List[dict]] = {}
    for hit in retrieval.hits:
        url = hit.chunk.get("url", "")
        if not url:
            continue
        by_url.setdefault(url, [])
        if len(by_url[url]) < MAX_CHUNKS_PER_LOCAL_SOURCE:
            by_url[url].append(hit.chunk)

    sources: List[dict] = []
    blocks: List[str] = []
    number = start_number
    for url, chunks in list(by_url.items())[:MAX_LOCAL_SOURCES]:
        first = chunks[0]
        title = first.get("title", "ISSDC source")
        text = " ".join(chunk.get("text", "") for chunk in chunks)
        text = truncate(text, 1100)
        if not text:
            continue
        sources.append(
            {
                "title": title,
                "url": url,
                "doc_type": first.get("doc_type", "page"),
                "snippet": truncate(text, 280),
                "kind": "official",
            }
        )
        blocks.append(f"[{number}] {title} — {url}\n{text}")
        number += 1
    return sources, blocks


def _web_blocks(results: Sequence[WebResult], start_number: int):
    sources: List[dict] = []
    blocks: List[str] = []
    number = start_number
    for result in results:
        text = result.text or result.snippet or ""
        text = truncate(text, 1100)
        if not text:
            continue
        domain = (urlparse(result.url).netloc or "").replace("www.", "")
        header = f"[{number}] {result.title}"
        if domain:
            header += f" — {domain}"
        if result.published:
            header += f" (published {result.published})"
        sources.append(
            {
                "title": result.title,
                "url": result.url,
                "doc_type": result.kind,
                "snippet": truncate(text, 280),
                "published": result.published,
                "kind": "web",
            }
        )
        blocks.append(f"{header}\n{text}")
        number += 1
    return sources, blocks


def _fit_blocks(blocks: List[str], budget: int = MAX_CONTEXT_CHARS) -> List[str]:
    selected: List[str] = []
    used = 0
    for block in blocks:
        if selected and used + len(block) > budget:
            break
        selected.append(block)
        used += len(block)
    return selected


def prepare_context(
    question: str,
    history: Sequence[dict],
    retriever: Retriever,
) -> RetrievalResult:
    """Retrieve official context and, when appropriate, live web context."""
    retrieval = retriever.retrieve(question, history)
    # News/current-event questions must use dated live sources, not the older
    # official archive pages that happen to mention the same organisation.
    local_relevant = local_is_relevant(question, retrieval) and not wants_news(question)

    search_query = build_search_query(question)
    web_results: List[WebResult] = []
    if should_search_web(question, retrieval):
        try:
            web_results = search_web(
                search_query,
                include_news=wants_news(question),
            )
        except Exception as exc:  # noqa: BLE001 - never fail a chat over the web
            print(f"[context] web search failed: {exc}")
            web_results = []

    retrieval.web_used = bool(web_results)
    retrieval.web_count = len(web_results)
    retrieval.search_query = search_query
    retrieval.strict_grounding = local_relevant and not web_results

    local_sources: List[dict] = []
    local_blocks: List[str] = []
    if local_relevant:
        local_sources, local_blocks = _local_blocks(retrieval, 1)
    else:
        # Irrelevant local hits (e.g. a stray mention of "France" in a mission
        # page) must not pollute a general-knowledge answer.
        retrieval.hits = []

    web_limit = (
        MAX_WEB_SOURCES_WITH_LOCAL if local_sources else MAX_WEB_SOURCES_ALONE
    )
    web_sources, web_blocks = _web_blocks(web_results[:web_limit], len(local_sources) + 1)

    blocks = _fit_blocks(local_blocks + web_blocks)
    # Blocks and sources are 1:1 and _fit_blocks only cuts from the end, so the
    # kept sources are simply the first len(blocks) entries.
    sources = (local_sources + web_sources)[: len(blocks)]

    retrieval.sources = sources
    retrieval.context = "\n\n---\n\n".join(blocks)
    if not retrieval.sources:
        retrieval.context = ""
    return retrieval
