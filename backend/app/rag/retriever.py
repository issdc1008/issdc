"""Query understanding + retrieval for the ISSDC assistant."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Sequence

from .. import config
from .embedder import Embedder, tokenize, truncate
from .store import KnowledgeBase, SearchHit

FOLLOW_UP_HINTS = {
    "it", "this", "that", "these", "those", "they", "them", "more", "explain",
    "why", "how", "also", "and", "then", "there", "its",
}

ENTITY_TERMS = {
    "chandrayaan", "astrosat", "aditya", "xposat", "megha", "tropiques",
    "youthsat", "mars", "mangalyaan", "pradan", "isda", "grasp",
}


@dataclass
class RetrievalResult:
    query: str
    hits: List[SearchHit] = field(default_factory=list)
    context: str = ""
    sources: List[dict] = field(default_factory=list)
    web_used: bool = False
    web_count: int = 0
    search_query: str = ""
    strict_grounding: bool = False

    @property
    def has_context(self) -> bool:
        return bool(self.sources)


class Retriever:
    def __init__(self, kb: KnowledgeBase):
        self.kb = kb
        self.embedder = self._build_embedder()

    def _build_embedder(self) -> Optional[Embedder]:
        model = self.kb.embedding_model
        if not self.kb.chunk_count:
            return None
        if model.startswith("local-hash"):
            # The index was built without an API key: use the same offline model.
            return Embedder(api_key="")
        if not config.OPENAI_API_KEY:
            # Index needs OpenAI embeddings but no key is configured.
            return None
        return Embedder(model=model)

    @staticmethod
    def build_query(question: str, history: Sequence[dict]) -> str:
        """Expand short, context-dependent follow-ups with the previous turn."""
        question = question.strip()
        previous_user = ""
        for message in reversed(history):
            if message.get("role") == "user":
                previous_user = str(message.get("content", "")).strip()
                break

        expanded = question
        # Don't expand if the question is identical to the previous one (repeat, not follow-up).
        if previous_user and previous_user.lower().strip() == question.lower().strip():
            previous_user = ""
        if previous_user:
            words = re.findall(r"[a-zA-Z']+", question.lower())
            # Only expand genuinely referential follow-ups, not every short question.
            referential = bool(set(words) & FOLLOW_UP_HINTS) and len(words) <= 7
            if referential:
                expanded = f"{previous_user}\nFollow-up: {question}"

        lowered = expanded.lower()
        has_data = "data" in lowered or "dataset" in lowered
        wants_access = any(
            word in lowered for word in ("access", "download", "retrieve", "available", "obtain", "get ")
        )
        if has_data and wants_access and not any(
            mission in lowered for mission in ("chandrayaan", "astrosat", "aditya", "xposat", "mars", "megha")
        ):
            expanded += " PRADAN ISDA data archive search browse download"

        if any(word in lowered for word in ("navigate", "navigation", "menu", "sitemap", "portal")):
            expanded += " sitemap navigation missions about contact help"

        if any(word in lowered for word in ("how many", "how much", "count", "number of", "total")):
            expanded += " mission catalogue list missions supported"

        if any(word in lowered for word in ("where", "location", "located", "address", "place")):
            expanded += " located Byalalu IDSN ISTRAC Bangalore campus address"

        if any(
            phrase in lowered
            for phrase in ("tell me about", "overview of", "introduction to", "give me an overview")
        ):
            expanded += " mission overview objectives launch"

        ALIASES = {
            "mangalyaan": "mars orbiter mission mom",
            "moms": "mars orbiter mission mom",
        }
        for key, expansion in ALIASES.items():
            if key in lowered and expansion not in lowered:
                expanded += f" {expansion}"

        return expanded

    def retrieve(
        self,
        question: str,
        history: Optional[Sequence[dict]] = None,
        top_k: Optional[int] = None,
    ) -> RetrievalResult:
        history = history or []
        query = self.build_query(question, history)
        result = RetrievalResult(query=query)

        query_vector = None
        if self.embedder is not None:
            try:
                query_vector = self.embedder.embed_query(query)
            except Exception as exc:  # network / quota issues should not kill chat
                print(f"[retriever] query embedding failed ({exc}); using lexical search")

        overview_intent = any(
            phrase in question.lower()
            for phrase in ("tell me about", "overview", "introduction", "what is", "who is", "explain")
        )
        doc_type_weights = {"page": 0.03, "guide": 0.02}
        if overview_intent:
            # Handbooks/brochures are useful, but mission/page intros read better.
            doc_type_weights["pdf"] = -0.12

        hits = self.kb.search(
            query,
            query_vector=query_vector,
            k=(top_k or config.TOP_K) + 4,
            doc_type_weights=doc_type_weights,
        )

        if overview_intent:
            for hit in hits:
                if hit.chunk.get("chunk_index", 0) == 0 and hit.chunk.get("doc_type") in {"page", "guide"}:
                    hit.score = min(1.0, hit.score + 0.22)
            hits.sort(key=lambda item: (-item.score, item.chunk.get("id", ""), item.chunk.get("title", "")))

        # If the question names a mission/programme, keep the answer focused on
        # pages for that entity instead of unrelated pages that merely mention it.
        entities = {term for term in tokenize(question) if term in ENTITY_TERMS}
        if entities:
            focused = [
                hit
                for hit in hits
                if any(
                    entity in (hit.chunk.get("title", "") + " " + hit.chunk.get("url", "")).lower()
                    for entity in entities
                )
            ]
            if len(focused) >= 3:
                hits = focused

            # For mission overviews, make sure we include the lead page chunk of each
            # matching mission so answers can summarize them instead of brochures/PDFs.
            if overview_intent and "chandrayaan" in entities:
                present = {hit.chunk.get("url", "") for hit in hits}
                needed_urls = [
                    "https://www.issdc.gov.in/chandrayaan1.html",
                    "https://www.issdc.gov.in/chandrayaan2.html",
                    "https://www.issdc.gov.in/chandrayaan3.html",
                ]
                extra = []
                for url in needed_urls:
                    if url in present:
                        continue
                    for doc in self.kb._docs:
                        if doc.get("url") == url and int(doc.get("chunk_index", 0) or 0) == 0:
                            extra.append(SearchHit(chunk=doc, score=0.72, vector_score=0.0, lexical_score=0.0))
                            break
                if extra:
                    # Interleave so multiple missions can be represented.
                    hits = hits[:2] + extra + hits[2:]

        # Group by URL, keep at most two chunks per source, cap the context size.
        per_url: Dict[str, int] = {}
        selected: List[SearchHit] = []
        for hit in hits:
            url = hit.chunk.get("url", "")
            if per_url.get(url, 0) >= 2:
                continue
            per_url[url] = per_url.get(url, 0) + 1
            selected.append(hit)
            if len(selected) >= (top_k or config.TOP_K):
                break

        sources: List[dict] = []
        blocks: List[str] = []
        source_number: Dict[str, int] = {}
        for hit in selected:
            chunk = hit.chunk
            url = chunk.get("url", "")
            if url not in source_number:
                source_number[url] = len(sources) + 1
                sources.append(
                    {
                        "title": chunk.get("title", "ISSDC source"),
                        "url": url,
                        "doc_type": chunk.get("doc_type", "page"),
                        "snippet": truncate(chunk.get("text", ""), 260),
                    }
                )
            number = source_number[url]
            section = chunk.get("section", "")
            header = f"[{number}] {chunk.get('title', 'ISSDC')} — {url}"
            if section and section.lower() != chunk.get("title", "").lower():
                header += f" (section: {section})"
            blocks.append(f"{header}\n{chunk.get('text', '')}")

        result.hits = selected
        result.sources = sources
        result.context = "\n\n---\n\n".join(blocks)
        return result
