"""Knowledge-base persistence and hybrid retrieval.

Two interchangeable backends are supported:

* ``chroma`` – ChromaDB persistent collection (used automatically when the
  optional ``chromadb`` package is installed).
* ``json``   – a portable, zero-dependency-on-services store that keeps the
  vectors in ``data/kb.json``.  This is the fallback so the project always
  runs, even on a machine without ChromaDB.

Both backends share the same BM25 lexical index, and results are merged with
cosine similarity for robust retrieval of both paraphrased and exact-keyword
questions (e.g. "PRADAN", "AstroSat").
"""

from __future__ import annotations

import json
import math
import os
import re
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional, Sequence

from .. import config
from .embedder import normalize, tokenize

CHROMA_COLLECTION = "issdc_knowledge"

GENERIC_TITLE_TERMS = {
    "mission", "missions", "data", "science", "scientific", "space", "indian",
    "india", "isro", "portal", "website", "about", "access", "download",
    "information", "details", "overview", "guide", "help", "page",
}

DEFINITION_QUERY_RE = re.compile(
    r"^\s*(?:what|who)\s+(?:is|are|was|were)\s+(?:the\s+)?(.+?)\s*\?*\s*$", re.IGNORECASE
)


def definition_term(query: str) -> str:
    match = DEFINITION_QUERY_RE.match(query.strip())
    if not match:
        return ""
    term = re.sub(r"\s+", " ", match.group(1)).strip().lower()
    if term.startswith(("a ", "an ")):
        term = term.split(" ", 1)[1]
    return term[:70]


def _definition_boost(text: str, term: str) -> float:
    if not term:
        return 0.0
    window = text.lower()[:520]
    pattern = rf"\b{re.escape(term)}\b[^\w]{{0,3}}(?:is|are|was|were|refers to|stands for|provides|hosts)"
    return 0.18 if re.search(pattern, window) else 0.0


def _quality_adjustment(text: str) -> float:
    """Small prior that favours substantive prose over link-list fragments."""
    length = len(text)
    adjustment = 0.0
    if length >= 400:
        adjustment += 0.04
    elif length >= 220:
        adjustment += 0.02
    lowered = text.lower()
    linky = lowered.count("click here") + lowered.count("access here") + lowered.count("download")
    if length < 200 and linky >= 1:
        adjustment -= 0.12
    if linky >= 3:
        adjustment -= 0.06
    return adjustment



@dataclass
class SearchHit:
    chunk: Dict[str, Any]
    score: float
    vector_score: float = 0.0
    lexical_score: float = 0.0


@dataclass
class _BM25Index:
    doc_tokens: List[List[str]] = field(default_factory=list)
    idf: Dict[str, float] = field(default_factory=dict)
    avg_len: float = 1.0

    @classmethod
    def build(cls, documents: Sequence[str]) -> "_BM25Index":
        index = cls()
        freq: Dict[str, int] = {}
        total = 0
        for document in documents:
            tokens = tokenize(document)
            index.doc_tokens.append(tokens)
            total += len(tokens)
            for token in set(tokens):
                freq[token] = freq.get(token, 0) + 1
        count = max(len(documents), 1)
        index.avg_len = (total / count) or 1.0
        index.idf = {
            token: math.log(1 + (count - df + 0.5) / (df + 0.5)) for token, df in freq.items()
        }
        return index

    def scores(self, query: str) -> List[float]:
        query_tokens = tokenize(query)
        if not query_tokens:
            return [0.0] * len(self.doc_tokens)
        k1, b = 1.5, 0.75
        results: List[float] = []
        for tokens in self.doc_tokens:
            length = len(tokens) or 1
            counts: Dict[str, int] = {}
            for token in tokens:
                counts[token] = counts.get(token, 0) + 1
            score = 0.0
            for token in query_tokens:
                tf = counts.get(token, 0)
                if not tf:
                    continue
                idf = self.idf.get(token, 0.0)
                score += idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * length / self.avg_len))
            results.append(score)
        return results


class KnowledgeBase:
    def __init__(
        self,
        path: Optional[Path] = None,
        backend: Optional[str] = None,
    ) -> None:
        self.path = Path(path or config.KB_PATH)
        self.requested_backend = (backend or config.VECTOR_BACKEND or "auto").lower()
        self.backend = "json"
        self.meta: Dict[str, Any] = {}
        self.chunks: List[Dict[str, Any]] = []
        self._bm25: Optional[_BM25Index] = None
        self._chroma_collection = None
        self._chroma_client = None
        self._docs: List[Dict[str, Any]] = []

        if self.requested_backend in {"auto", "chroma"}:
            try:
                import chromadb  # noqa: F401  (probe only)

                self.backend = "chroma"
            except Exception:  # pragma: no cover - depends on optional package
                if self.requested_backend == "chroma":
                    print("[kb] chromadb not installed; falling back to the JSON store.")
                self.backend = "json"

    # ------------------------------------------------------------------ setup
    def load(self) -> "KnowledgeBase":
        if self.backend == "chroma":
            try:
                self._load_chroma()
                if self.chunks:
                    return self
                print("[kb] Chroma collection is empty; trying the JSON store.")
                self.backend = "json"
            except Exception as exc:  # pragma: no cover - optional backend
                print(f"[kb] Chroma unavailable ({exc}); using the JSON store.")
                self.backend = "json"

        self._load_json()
        return self

    def _load_json(self) -> None:
        if not self.path.exists():
            self.meta, self.chunks = {}, []
            return
        try:
            payload = json.loads(self.path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            print(f"[kb] Could not read {self.path}: {exc}")
            self.meta, self.chunks = {}, []
            return
        self.meta = payload.get("meta", {})
        self.chunks = payload.get("chunks", [])
        self._refresh()

    def _refresh(self) -> None:
        self._docs = [
            {
                "id": chunk.get("id", ""),
                "text": chunk.get("text", ""),
                "title": chunk.get("title", ""),
                "url": chunk.get("url", ""),
                "section": chunk.get("section", ""),
                "doc_type": chunk.get("doc_type", "page"),
                "chunk_index": int(chunk.get("chunk_index", 0) or 0),
            }
            for chunk in self.chunks
        ]
        # Repeat the title/section to give them extra weight in BM25 — chunks
        # are short, so one mention of "AstroSat" in a link label would
        # otherwise outrank the actual mission overview.
        self._bm25 = _BM25Index.build(
            [
                f"{doc['title']} {doc['title']} {doc['section']} {doc['text']}"
                for doc in self._docs
            ]
        )

    # --------------------------------------------------------------- chroma
    def _get_chroma_collection(self, create: bool = False):
        if self._chroma_collection is not None:
            return self._chroma_collection
        try:
            import chromadb
        except Exception as exc:  # pragma: no cover
            raise RuntimeError("chromadb is not installed") from exc

        config.CHROMA_DIR.mkdir(parents=True, exist_ok=True)
        self._chroma_client = chromadb.PersistentClient(path=str(config.CHROMA_DIR))
        if create:
            try:
                self._chroma_client.delete_collection(CHROMA_COLLECTION)
            except Exception:
                pass
            self._chroma_collection = self._chroma_client.create_collection(
                name=CHROMA_COLLECTION, metadata={"hnsw:space": "cosine"}
            )
        else:
            self._chroma_collection = self._chroma_client.get_collection(CHROMA_COLLECTION)
        return self._chroma_collection

    def _load_chroma(self) -> None:  # pragma: no cover - optional backend
        meta_path = config.CHROMA_DIR / "kb_meta.json"
        if not meta_path.exists():
            self.meta, self.chunks = {}, []
            return
        self.meta = json.loads(meta_path.read_text(encoding="utf-8"))
        collection = self._get_chroma_collection(create=False)
        count = collection.count()
        if not count:
            self.meta, self.chunks = {}, []
            return
        payload = collection.get(include=["documents", "metadatas"])
        for doc_id, text, metadata in zip(
            payload.get("ids", []),
            payload.get("documents", []),
            payload.get("metadatas", []),
        ):
            metadata = metadata or {}
            self.chunks.append(
                {
                    "id": doc_id,
                    "text": text or "",
                    "title": metadata.get("title", ""),
                    "url": metadata.get("url", ""),
                    "section": metadata.get("section", ""),
                    "doc_type": metadata.get("doc_type", "page"),
                    "chunk_index": int(metadata.get("chunk_index", 0) or 0),
                }
            )
        self._refresh()

    # ---------------------------------------------------------------- rebuild
    def rebuild(self, chunks: List[Dict[str, Any]], meta: Dict[str, Any]) -> None:
        """Replace the whole knowledge base (used by the ingestion script)."""
        if self.backend == "chroma":
            try:
                self._rebuild_chroma(chunks, meta)
                self.meta, self.chunks = meta, chunks
                self._refresh()
                return
            except Exception as exc:  # pragma: no cover
                print(f"[kb] Chroma write failed ({exc}); writing JSON instead.")
                self.backend = "json"

        self.path.parent.mkdir(parents=True, exist_ok=True)
        payload = {"meta": meta, "chunks": chunks}
        tmp_path = self.path.with_suffix(".tmp")
        tmp_path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp_path, self.path)
        self.meta, self.chunks = meta, chunks
        self._refresh()

    def _rebuild_chroma(self, chunks: List[Dict[str, Any]], meta: Dict[str, Any]) -> None:  # pragma: no cover
        collection = self._get_chroma_collection(create=True)
        batch_size = 100
        for start in range(0, len(chunks), batch_size):
            batch = chunks[start : start + batch_size]
            collection.add(
                ids=[chunk["id"] for chunk in batch],
                embeddings=[chunk["embedding"] for chunk in batch],
                documents=[chunk["text"] for chunk in batch],
                metadatas=[
                    {
                        "title": chunk.get("title", ""),
                        "url": chunk.get("url", ""),
                        "section": chunk.get("section", ""),
                        "doc_type": chunk.get("doc_type", "page"),
                        "chunk_index": int(chunk.get("chunk_index", 0) or 0),
                    }
                    for chunk in batch
                ],
            )
        config.CHROMA_DIR.mkdir(parents=True, exist_ok=True)
        (config.CHROMA_DIR / "kb_meta.json").write_text(
            json.dumps(meta, ensure_ascii=False), encoding="utf-8"
        )
        # Keep a lightweight JSON copy (without vectors) for portability.
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(
            json.dumps({"meta": meta, "chunks": []}, ensure_ascii=False), encoding="utf-8"
        )

    # ----------------------------------------------------------------- search
    def _vector_scores(self, query_vector: Sequence[float], limit: int) -> Dict[str, float]:
        if not query_vector:
            return {}
        expected_dim = int(self.meta.get("embedding_dim") or 0)
        if expected_dim and len(query_vector) != expected_dim:
            return {}

        if self.backend == "chroma":  # pragma: no cover - optional backend
            try:
                collection = self._get_chroma_collection(create=False)
                result = collection.query(
                    query_embeddings=[list(query_vector)],
                    n_results=max(limit, 1),
                    include=["distances"],
                )
                ids = (result.get("ids") or [[]])[0]
                distances = (result.get("distances") or [[]])[0]
                return {
                    doc_id: max(0.0, min(1.0, 1.0 - float(distance)))
                    for doc_id, distance in zip(ids, distances)
                }
            except Exception as exc:  # pragma: no cover
                print(f"[kb] Chroma query failed ({exc}); using lexical search only.")
                return {}

        query_vector = normalize(query_vector)
        scored: List[tuple[str, float]] = []
        for chunk in self.chunks:
            embedding = chunk.get("embedding") or []
            if len(embedding) != len(query_vector):
                continue
            similarity = sum(
                float(left) * float(right) for left, right in zip(query_vector, embedding)
            )
            scored.append((chunk.get("id", ""), max(0.0, similarity)))
        scored.sort(key=lambda item: (-item[1], item[0]))
        return {doc_id: score for doc_id, score in scored[: max(limit, 1)]}

    def search(
        self,
        query: str,
        query_vector: Optional[Sequence[float]] = None,
        k: int = 6,
        doc_type_weights: Optional[Dict[str, float]] = None,
    ) -> List[SearchHit]:
        if not self._docs:
            return []

        candidate_count = max(k * 4, 20)
        vector_scores = self._vector_scores(query_vector or [], candidate_count)
        lexical = self._bm25.scores(query) if self._bm25 else [0.0] * len(self._docs)
        lexical_max = max(lexical) if lexical else 0.0
        lexical_norm = [score / lexical_max if lexical_max > 0 else 0.0 for score in lexical]

        query_terms = set(tokenize(query))
        definition = definition_term(query)
        local_embeddings = self.embedding_model.startswith("local-hash")
        vector_weight, lexical_weight = (0.35, 0.65) if local_embeddings else (0.72, 0.28)
        doc_type_weights = doc_type_weights or {}

        hits: List[SearchHit] = []
        for index, doc in enumerate(self._docs):
            doc_id = doc.get("id", "")
            vector_score = vector_scores.get(doc_id, 0.0)
            lexical_score = lexical_norm[index] if index < len(lexical_norm) else 0.0

            if vector_scores:
                score = vector_weight * vector_score + lexical_weight * lexical_score
            else:
                score = lexical_score

            score += float(doc_type_weights.get((doc.get("doc_type") or "page").lower(), 0.0))

            # Reward pages whose title contains a distinctive question term
            # (e.g. "chandrayaan" matching "Chandrayaan-3").
            title_lower = doc.get("title", "").lower()
            for term in query_terms:
                if len(term) >= 4 and term not in GENERIC_TITLE_TERMS and term in title_lower:
                    score += 0.10
                    break

            score += _definition_boost(doc.get("text", ""), definition)
            score += _quality_adjustment(doc.get("text", ""))
            if doc.get("chunk_index", 0) == 0 and (doc.get("doc_type") or "page") in {"page", "guide"}:
                # Lead chunks usually contain the page's overview/definition.
                section = (doc.get("section") or "").lower()
                title_text = (doc.get("title") or "").lower()
                score += 0.10 if section and section == title_text else 0.05

            hits.append(
                SearchHit(
                    chunk=doc,
                    score=min(1.0, max(0.0, score)),
                    vector_score=vector_score,
                    lexical_score=lexical_score,
                )
            )

        hits.sort(key=lambda hit: (-hit.score, hit.chunk.get("id", ""), hit.chunk.get("title", "")))

        # Drop weak matches only when we have plenty of better candidates.
        top = hits[:k]
        if len(top) >= 3:
            floor = max(0.05, top[0].score * 0.25)
            filtered = [hit for hit in top if hit.score >= floor]
            if len(filtered) >= 2:
                top = filtered
        return top

    # ------------------------------------------------------------------ stats
    @property
    def chunk_count(self) -> int:
        return len(self.chunks)

    @property
    def document_count(self) -> int:
        return len({chunk.get("url", "") for chunk in self.chunks})

    @property
    def embedding_model(self) -> str:
        return str(self.meta.get("embedding_model") or "unknown")

    @property
    def built_at(self) -> str:
        return str(self.meta.get("built_at") or "")

    def status(self) -> Dict[str, Any]:
        return {
            "backend": self.backend,
            "chunks": self.chunk_count,
            "documents": self.document_count,
            "embedding_model": self.embedding_model,
            "built_at": self.built_at,
            "ready": self.chunk_count > 0,
        }

    def record_chat_meta(self) -> Dict[str, Any]:
        return {
            "backend": self.backend,
            "chunks": self.chunk_count,
            "embedding_model": self.embedding_model,
        }
