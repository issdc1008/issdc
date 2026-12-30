"""Text embedding helpers.

Uses OpenAI embeddings when an API key is configured.  When no key is
available (for example while building an offline knowledge base) it falls
back to a deterministic, dependency-free hashing embedder so that the
whole retrieval pipeline still works offline.
"""

from __future__ import annotations

import hashlib
import math
import re
from typing import Iterable, List, Sequence

from .. import config

TOKEN_RE = re.compile(r"[a-z0-9]+")
SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?])\s+")

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "been", "but", "by", "can",
    "could", "did", "do", "does", "for", "from", "had", "has", "have", "how",
    "i", "if", "in", "into", "is", "it", "its", "may", "me", "my", "of", "on",
    "or", "our", "please", "so", "that", "the", "their", "them", "then",
    "there", "these", "they", "this", "to", "was", "we", "were", "what",
    "when", "where", "which", "who", "why", "will", "with", "would", "you",
    "your", "about", "tell", "give", "know", "want", "need", "help",
}

HASH_DIM = 768


def tokenize(text: str) -> List[str]:
    """Lowercase word tokens with stopwords removed (used by BM25 + hashing)."""
    return [
        token
        for token in TOKEN_RE.findall(text.lower())
        if len(token) > 1 and token not in STOPWORDS
    ]


def content_tokens(text: str) -> List[str]:
    """Tokens without stopword filtering, useful for exact phrase checks."""
    return TOKEN_RE.findall(text.lower())


def _hash_index(feature: str, dim: int) -> tuple[int, float]:
    digest = hashlib.blake2b(feature.encode("utf-8"), digest_size=8).digest()
    value = int.from_bytes(digest, "big")
    return value % dim, 1.0 if value & 1 else -1.0


def hash_embed(text: str, dim: int = HASH_DIM) -> List[float]:
    """Hashing-trick TF vector (unigrams + bigrams), L2 normalised.

    This is deliberately simple and deterministic: it is not a replacement
    for semantic embeddings, but it keeps retrieval useful in offline deployments.
    """
    tokens = tokenize(text)
    if not tokens:
        return [0.0] * dim

    counts: dict[str, float] = {}
    for token in tokens:
        key = "w:" + token
        counts[key] = counts.get(key, 0.0) + 1.0
    for left, right in zip(tokens, tokens[1:]):
        key = "b:" + left + "_" + right
        counts[key] = counts.get(key, 0.0) + 0.6

    vector = [0.0] * dim
    for feature, count in counts.items():
        weight = 1.0 + math.log(count)
        index, sign = _hash_index(feature, dim)
        vector[index] += sign * weight

    norm = math.sqrt(sum(value * value for value in vector)) or 1.0
    return [value / norm for value in vector]


def normalize(vector: Sequence[float]) -> List[float]:
    norm = math.sqrt(sum(float(value) * float(value) for value in vector)) or 1.0
    return [float(value) / norm for value in vector]


class Embedder:
    """Embeds documents and queries with a single, consistent model."""

    def __init__(self, model: str | None = None, api_key: str | None = None):
        self.api_key = (api_key if api_key is not None else config.OPENAI_API_KEY).strip()
        self.model = model or config.EMBEDDING_MODEL
        self._client = None
        self._dim: int | None = None

    @property
    def is_openai(self) -> bool:
        return bool(self.api_key)

    @property
    def name(self) -> str:
        return self.model if self.is_openai else f"local-hash-{HASH_DIM}"

    @property
    def dim(self) -> int:
        if self._dim is not None:
            return self._dim
        return config.EMBEDDING_DIM if self.is_openai else HASH_DIM

    def _openai_client(self):
        if self._client is None:
            from openai import OpenAI

            self._client = OpenAI(api_key=self.api_key, timeout=90.0, max_retries=3)
        return self._client

    def embed_documents(self, texts: Sequence[str]) -> List[List[float]]:
        if not self.is_openai:
            return [hash_embed(text) for text in texts]

        vectors: List[List[float]] = []
        batch_size = 64
        for start in range(0, len(texts), batch_size):
            batch = [text[:8000] for text in texts[start : start + batch_size]]
            response = self._openai_client().embeddings.create(
                model=self.model, input=batch, encoding_format="float"
            )
            ordered = sorted(response.data, key=lambda item: item.index)
            vectors.extend(normalize(item.embedding) for item in ordered)
        if vectors:
            self._dim = len(vectors[0])
        return vectors

    def embed_query(self, text: str) -> List[float]:
        if not self.is_openai:
            return hash_embed(text)
        response = self._openai_client().embeddings.create(
            model=self.model, input=[text[:8000]], encoding_format="float"
        )
        vector = normalize(response.data[0].embedding)
        self._dim = len(vector)
        return vector


def split_sentences(text: str) -> List[str]:
    return [sentence.strip() for sentence in SENTENCE_SPLIT_RE.split(text) if sentence.strip()]


def truncate(text: str, limit: int) -> str:
    text = " ".join(text.split())
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def unique_preserve_order(values: Iterable[str]) -> List[str]:
    seen = set()
    result = []
    for value in values:
        if value and value not in seen:
            seen.add(value)
            result.append(value)
    return result
