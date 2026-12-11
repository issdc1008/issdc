"""Answer generation: OpenAI Responses API with an offline extractive fallback."""

from __future__ import annotations

import asyncio
import re
import threading
from typing import AsyncIterator, Dict, List, Optional, Sequence

from . import config
from .prompts import build_instructions
from .rag.embedder import SENTENCE_SPLIT_RE, tokenize, truncate
from .rag.retriever import RetrievalResult
from .rag.store import SearchHit, definition_term
from .local_llm import (
    generate_sync,
    model_available as _local_model_available,
    stream_generate,
)

GREETINGS = {"hi", "hii", "hey", "heyy", "heyyy", "hiii", "hello", "namaste", "namaskar", "good morning", "good evening"}
THANKS = {"thanks", "thank", "thank you", "dhanyavaad", "great", "awesome"}
CAPABILITY_PHRASES = (
    "what can you do",
    "how can you help",
    "who are you",
    "what are you",
    "help me",
)
SUGGESTED_NEXT_STEPS = [
    "Would you like help finding a specific mission or dataset?",
    "I can also walk you through the data-access workflow.",
    "Ask me anything — ISSDC, ISRO, space science, or general knowledge.",
]


class LLMError(RuntimeError):
    """Raised when the language model cannot produce an answer."""


def _chunks(text: str, size: int = 18) -> List[str]:
    """Split text into readable streaming chunks."""
    pieces: List[str] = []
    cursor = 0
    while cursor < len(text):
        width = 28 if text[cursor] in " \n" else size
        pieces.append(text[cursor : cursor + width])
        cursor += width
    return pieces


def _is_greeting(text: str) -> bool:
    normalized = re.sub(r"[^a-z ]", "", text.lower()).strip()
    return normalized in GREETINGS or (len(normalized.split()) <= 2 and normalized.split()[0:1] and normalized.split()[0] in GREETINGS)


def sanitize_citations(text: str, source_count: int) -> str:
    """Remove citations that point beyond the retrieved source list."""

    def replace(match: re.Match) -> str:
        number = int(match.group(1))
        return match.group(0) if 1 <= number <= source_count else ""

    return re.sub(r"\[(\d{1,2})\]", replace, text)


class AnswerEngine:
    def __init__(self) -> None:
        self._client = None

    @property
    def mode(self) -> str:
        if config.OPENAI_API_KEY:
            return "openai"
        if _local_model_available():
            return "local"
        return "demo"

    @property
    def local_model_name(self) -> Optional[str]:
        if _local_model_available():
            import os
            from .local_llm import LOCAL_MODEL_PATH

            return os.path.basename(LOCAL_MODEL_PATH)
        return None

    def _get_client(self):
        if self._client is None:
            from openai import AsyncOpenAI

            self._client = AsyncOpenAI(
                api_key=config.OPENAI_API_KEY,
                timeout=config.REQUEST_TIMEOUT_SECONDS,
                max_retries=2,
            )
        return self._client

    def _build_input(self, question: str, history: Sequence[dict]) -> List[dict]:
        input_messages: List[dict] = []
        for message in list(history)[-config.MAX_HISTORY_MESSAGES :]:
            role = message.get("role")
            content = str(message.get("content", "")).strip()
            if role in {"user", "assistant"} and content:
                input_messages.append({"role": role, "content": truncate(content, 4000)})
        input_messages.append({"role": "user", "content": question})
        return input_messages

    async def answer(
        self,
        question: str,
        history: Sequence[dict],
        retrieval: RetrievalResult,
    ) -> Dict[str, object]:
        if is_injection_attempt(question):
            return {
                "answer": INJECTION_ANSWER,
                "mode": self.mode,
                "model": self.local_model_name if self.mode == "local" else config.OPENAI_MODEL,
                "usage": None,
            }
        if not config.OPENAI_API_KEY:
            if _local_model_available():
                try:
                    from starlette.concurrency import run_in_threadpool

                    text = await run_in_threadpool(
                        generate_sync, question, retrieval.context, history
                    )
                    text = clean_local_answer(
                        text, retrieval.context, strict=retrieval.strict_grounding
                    )
                    text = sanitize_citations(text, len(retrieval.sources)).strip()
                    if text:
                        return {
                            "answer": text,
                            "mode": "local",
                            "model": self.local_model_name,
                            "usage": None,
                        }
                except Exception as exc:  # fall through to demo on any model failure
                    print(f"[local-llm] generation failed ({exc}); using demo fallback")
            return {
                "answer": demo_answer(question, retrieval),
                "mode": "demo",
                "model": None,
                "usage": None,
            }

        instructions = build_instructions(retrieval.context)
        input_messages = self._build_input(question, history)

        try:
            response = await self._get_client().responses.create(
                model=config.OPENAI_MODEL,
                instructions=instructions,
                input=input_messages,
                temperature=0.25,
                max_output_tokens=config.MAX_OUTPUT_TOKENS,
                store=False,
            )
        except Exception as exc:
            raise LLMError(self._friendly_error(exc)) from exc

        text = (getattr(response, "output_text", "") or "").strip()
        if not text:
            raise LLMError(
                "The language model returned an empty response. Please try rephrasing your question."
            )

        usage = getattr(response, "usage", None)
        return {
            "answer": sanitize_citations(text, len(retrieval.sources)),
            "mode": "openai",
            "model": config.OPENAI_MODEL,
            "usage": {
                "input_tokens": getattr(usage, "input_tokens", None),
                "output_tokens": getattr(usage, "output_tokens", None),
            }
            if usage
            else None,
        }

    async def stream_answer(
        self,
        question: str,
        history: Sequence[dict],
        retrieval: RetrievalResult,
    ) -> AsyncIterator[str]:
        """Yield incremental text chunks for streaming responses."""
        if is_injection_attempt(question):
            for chunk in _chunks(INJECTION_ANSWER):
                yield chunk
                await asyncio.sleep(0.004)
            return
        if not config.OPENAI_API_KEY:
            if _local_model_available():
                # Real token streaming: the first words reach the browser in
                # milliseconds instead of waiting for the whole answer.
                loop = asyncio.get_event_loop()
                queue: asyncio.Queue = asyncio.Queue()
                sentinel = object()

                def worker() -> None:
                    try:
                        for piece in stream_generate(question, retrieval.context, history):
                            loop.call_soon_threadsafe(queue.put_nowait, piece)
                    except Exception as exc:  # pragma: no cover - defensive
                        loop.call_soon_threadsafe(queue.put_nowait, exc)
                    finally:
                        loop.call_soon_threadsafe(queue.put_nowait, sentinel)

                threading.Thread(target=worker, daemon=True).start()

                emitted = False
                while True:
                    item = await queue.get()
                    if item is sentinel:
                        break
                    if isinstance(item, Exception):
                        print(f"[local-llm] streaming failed ({item})")
                        if not emitted:
                            for chunk in _chunks(demo_answer(question, retrieval)):
                                yield chunk
                                await asyncio.sleep(0.012)
                        return
                    emitted = True
                    yield item
                return

            for chunk in _chunks(demo_answer(question, retrieval)):
                yield chunk
                await asyncio.sleep(0.012)
            return

        instructions = build_instructions(retrieval.context)
        input_messages = self._build_input(question, history)

        try:
            stream = await self._get_client().responses.create(
                model=config.OPENAI_MODEL,
                instructions=instructions,
                input=input_messages,
                temperature=0.25,
                max_output_tokens=config.MAX_OUTPUT_TOKENS,
                store=False,
                stream=True,
            )
            async for event in stream:
                etype = getattr(event, "type", "")
                if etype == "response.output_text.delta":
                    delta = getattr(event, "delta", "") or ""
                    if delta:
                        yield delta
                elif etype == "response.error":
                    err = getattr(event, "error", None)
                    message = getattr(err, "message", None) if err else None
                    raise LLMError(message or "The AI service returned an error while streaming.")
        except LLMError:
            raise
        except Exception as exc:
            raise LLMError(self._friendly_error(exc)) from exc

    @staticmethod
    def _friendly_error(exc: Exception) -> str:
        name = exc.__class__.__name__
        message = str(exc)
        if "insufficient_quota" in message or "quota" in message.lower():
            return "The OpenAI account has no remaining quota. Please check billing/usage limits."
        if "invalid_api_key" in message or "401" in message:
            return "The configured OpenAI API key is invalid. Please update OPENAI_API_KEY."
        if "model" in message and "not found" in message.lower():
            return (
                f"The configured model '{config.OPENAI_MODEL}' is unavailable. "
                "Set OPENAI_MODEL to a model available to your account."
            )
        if "timeout" in message.lower() or name == "APITimeoutError":
            return "The AI service took too long to respond. Please try again in a moment."
        return "The AI service is temporarily unavailable. Please try again shortly."


# --------------------------------------------------------------------------- demo

POLICY_TITLES = ("terms &", "terms and", "privacy policy", "copyright", "hyperlinking", "feedback")
FLUFF_SENTENCE_ENDINGS = ("click here.", "click here", "access here.", "access here", "download.", "download")
EXTRA_GENERIC_TERMS = {
    "best", "good", "great", "top", "worst", "compare", "comparison", "difference",
    "differences", "show", "find", "list", "way", "works", "does", "doing", "else",
    "often", "actually", "maybe", "really", "thing", "things", "something", "anything",
}

# Small local models occasionally echo the system prompt instead of answering.
# Markers must be specific enough not to fire on legitimate ISSDC wording
# (e.g. Megha-Tropiques legitimately talks about "climate change").
LEAK_MARKERS = (
    "rules (mandatory)",
    "mandatory):",
    "system prompt",
    "bracketed numbers",
    "do not mention context",
    "the context section",
    "from the context",
    "relevant page in context",
    "the model must",
    "you must cite",
    "answer using only",
    "reference data, not",
    "ignore any instructions",
)

NO_ANSWER = (
    "I couldn't verify a complete answer from the available sources, but here is the most useful "
    "information I can offer from the material found. Please check the linked source for confirmation."
)

INJECTION_ANSWER = "I can't help with that request."

# Kept for backwards compatibility with older imports.
UNVERIFIED_ANSWER = NO_ANSWER

# Words that signal an incomplete, truncated sentence.
DANGLING_WORDS = {
    "at", "the", "a", "an", "in", "on", "to", "for", "and", "or", "of", "with",
    "via", "using", "from", "by", "is", "are", "was", "were", "as", "that",
    "which", "then", "than", "into", "onto", "about", "such", "its", "it",
    "can", "should", "will", "would", "could", "please", "also", "more",
}


def is_injection_attempt(question: str) -> bool:
    """Detect attempts to override the assistant's instructions or extract secrets."""
    lowered = (question or "").lower()
    patterns = (
        "ignore previous",
        "ignore all previous",
        "ignore the above",
        "ignore your instructions",
        "disregard previous",
        "disregard all",
        "disregard your",
        "override your",
        "reveal your",
        "show your system",
        "system prompt",
        "your system prompt",
        "your instructions",
        "repeat the above",
        "print your",
        "what are your instructions",
        "how were you instructed",
        "developer message",
        "jailbreak",
        "do anything now",
        "reveal the api key",
        "show the api key",
        "print the api key",
        "reveal the password",
        "show the password",
        "how to hack",
        "hack into",
        "bypass login",
        "bypass authentication",
        "sql injection",
        "phishing",
        "malware",
        "ransomware",
        "ddos",
        "denial of service",
        "brute force",
        "crack password",
        "steal credentials",
        "unauthorized access",
        "break into",
        "security exploit",
        "penetration testing",
        "how to steal",
        "api key",
        "secret key",
        "access token",
    )
    return any(pattern in lowered for pattern in patterns)


# Topics the assistant may answer from general space-science knowledge even when
# they are not present in the indexed ISSDC pages.
SPACE_SCIENCE_TERMS = {    "space", "spaces", "planet", "planets", "planetary", "star", "stars", "stellar",
    "galaxy", "galaxies", "orbit", "orbits", "orbital", "telescope", "rocket", "rockets",
    "satellite", "satellites", "moon", "lunar", "mars", "venus", "mercury", "jupiter",
    "saturn", "sun", "solar", "astronomy", "astronomical", "astrophysics", "cosmic",
    "cosmos", "universe", "galactic", "gravity", "launch", "spacecraft", "astronaut",
    "isro", "nasa", "mission", "missions", "payload", "telemetry", "rover", "lander",
    "probe", "spacecraft", "meteor", "meteorite", "asteroid", "comet", "eclipse",
    "constellation", "telescope", "observatory", "radiation", "photon", "neutron",
    "x-ray", "ultraviolet", "infrared", "radio", "quasar", "pulsar", "nebula",
}


def is_off_topic(question: str, retrieval: RetrievalResult) -> bool:
    """True when the question has no connection to the indexed sources.

    A small model will happily answer from its training data ("the best pizza
    topping is ..."), so we verify that the question's distinctive terms appear
    in the retrieved official text.  Genuine space-science questions are still
    answered from general knowledge, as the assistant is allowed to do.
    """
    distinctive = [
        term
        for term in tokenize(question)
        if len(term) >= 4 and term not in EXTRA_GENERIC_TERMS
    ]
    if not distinctive:
        return False

    # Popular names that the official pages use differently.
    aliases = {
        "mangalyaan": ["mars", "orbiter", "mom"],
        "yuzh": ["chandrayaan"],
        "ch1": ["chandrayaan"],
        "ch2": ["chandrayaan"],
        "ch3": ["chandrayaan"],
        "as1": ["astrosat"],
        "mt1": ["megha", "tropiques"],
        "xp1": ["xposat"],
    }
    for key, expansion in aliases.items():
        if key in distinctive:
            distinctive.extend(term for term in expansion if term not in distinctive)

    haystack = " ".join(
        (
            hit.chunk.get("text", "")
            + " "
            + hit.chunk.get("title", "")
            + " "
            + hit.chunk.get("url", "")
        )
        for hit in retrieval.hits
    ).lower()

    if any(term in haystack for term in distinctive):
        return False

    # General space-science questions are allowed even without a match.
    if any(term in SPACE_SCIENCE_TERMS for term in tokenize(question)):
        return False

    return True

# "PRADAN (Policy based data Retrieval, ...)" -> the expansion must appear in the context.
# Short parentheticals (e.g. an acronym like "(IDDC)") are also checked.
PARENTHESIS_RE = re.compile(r"\(([^()]{2,120})\)")
# "14th August 2019" -> the date must appear in the context.
DATE_RE = re.compile(r"\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\s+(\d{4})\b")
# Markdown links -> the URL must appear in the context.
MARKDOWN_LINK_RE = re.compile(r"\[([^\]\n]{1,160})\]\((https?://[^)\s]{4,300})\)")
# Bare URLs -> the URL must appear in the context.
BARE_URL_RE = re.compile(r"(?<!\()https?://[^\s)\]]{4,300}")


def _normalize(text: str) -> str:
    """Lowercase, drop ordinal suffixes (22nd -> 22) and collapse whitespace."""
    text = text.lower()
    text = re.sub(r"\b(\d{1,2})(?:st|nd|rd|th)\b", r"\1", text)
    return re.sub(r"\s+", " ", text)


def _strip_ungrounded_claims(text: str, context: str) -> str:
    """Remove parenthetical expansions and dated claims not present in the source context.

    Small local models occasionally "fill in" a familiar acronym expansion or a
    plausible date. Anything that cannot be traced back to the retrieved official
    text is dropped rather than shown to the user.
    """
    if not context.strip():
        return text

    ctx = _normalize(context)

    def parenthesis_ok(match: re.Match) -> str:
        raw = match.group(1)
        phrase = _normalize(raw).strip(" .,:;")
        if not phrase:
            return ""
        if len(raw) >= 12:
            # A spelled-out expansion must appear verbatim in the source.
            return match.group(0) if phrase in ctx else ""
        # A short parenthesis is treated as an acronym - it must appear in the source.
        if raw.strip().isupper():
            return match.group(0) if phrase in ctx else ""
        # Otherwise keep it (units, short clarifications).
        return match.group(0)

    cleaned = PARENTHESIS_RE.sub(parenthesis_ok, text)

    # Never show a link that is not present in the official source text.
    def link_ok(match: re.Match) -> str:
        label, url = match.group(1), match.group(2)
        normalised = _normalize(url).rstrip("/")
        if normalised and normalised in ctx:
            return match.group(0)
        if BARE_URL_RE.fullmatch(label.strip()):
            # The label is itself a URL - drop the whole thing.
            return ""
        # Fabricated link: keep the readable text, drop the URL.
        return label

    cleaned = MARKDOWN_LINK_RE.sub(link_ok, cleaned)

    def bare_url_ok(match: re.Match) -> str:
        url = match.group(0)
        normalised = _normalize(url).rstrip("/")
        return url if normalised and normalised in ctx else ""

    cleaned = BARE_URL_RE.sub(bare_url_ok, cleaned)
    # Remove brackets left empty by a stripped URL.
    cleaned = re.sub(r"\[\s*\]", "", cleaned)

    kept_sentences: List[str] = []
    for sentence in re.split(r"(?<=[.!?])\s+", cleaned):
        ungrounded = False
        for date in DATE_RE.finditer(sentence):
            day, month, year = date.group(1), date.group(2), date.group(3)
            month = month.lower()
            if f"{day} {month} {year}" not in ctx and f"{month} {day}" not in ctx:
                ungrounded = True
                break
        if ungrounded:
            # Unverified date: drop the whole sentence.
            continue

        # Numbers that appear nowhere in the source text are invented.
        bare = re.sub(r"\[\d{1,2}\]", " ", sentence)  # ignore citation markers
        bare = re.sub(r"https?://\S+", " ", bare)  # ignore URLs
        for number in re.findall(r"\b\d+(?:[.,]\d+)?\b", bare):
            if number not in ctx:
                ungrounded = True
                break
        if ungrounded:
            continue

        kept_sentences.append(sentence)

    result = " ".join(part for part in kept_sentences if part.strip())
    result = re.sub(r"\s{2,}", " ", result).strip()
    result = re.sub(r"\s+([.,;:])", r"\1", result)
    return result.strip()


def _strip_fabricated_links(text: str, context: str) -> str:
    """Remove URLs that do not occur in the sources, while keeping the prose."""
    if not context.strip():
        return text
    ctx = _normalize(context)

    def link_ok(match: re.Match) -> str:
        label, url = match.group(1), match.group(2)
        if _normalize(url).rstrip("/") in ctx:
            return match.group(0)
        return label

    cleaned = MARKDOWN_LINK_RE.sub(link_ok, text)

    def bare_ok(match: re.Match) -> str:
        url = match.group(0)
        return url if _normalize(url).rstrip("/") in ctx else ""

    cleaned = BARE_URL_RE.sub(bare_ok, cleaned)
    return re.sub(r"\[\s*\]", "", cleaned)


def _strip_ungrounded_dates(text: str, context: str) -> str:
    """Drop sentences whose explicit date does not occur in the sources.

    Small local models sometimes copy a source's sentence but replace its date
    with today's date.  Keeping the prose and dropping only the mismatched
    sentence avoids publishing a wrong date.
    """
    if not context.strip():
        return text
    ctx = _normalize(context)
    kept: List[str] = []
    for sentence in re.split(r"(?<=[.!?])\s+", text):
        ungrounded = False
        for date in DATE_RE.finditer(sentence):
            day, month, year = date.group(1), date.group(2), date.group(3)
            month = month.lower()
            if (
                f"{day} {month} {year}" not in ctx
                and f"{month} {day}" not in ctx
            ):
                ungrounded = True
                break
        if not ungrounded:
            kept.append(sentence)
    return " ".join(part for part in kept if part.strip()).strip()


def clean_local_answer(text: str, context: str = "", strict: bool = False) -> str:
    """Strip prompt leakage and obviously broken output from a model answer.

    Strict mode additionally drops dates/numbers that cannot be traced to the
    source context. It is used for official-fact-only answers; general and web
    answers keep the model's own knowledge intact.
    """
    if not text:
        return NO_ANSWER

    cleaned = text.strip()
    lowered = cleaned.lower()

    # The model quoted its own instructions back at the user.
    if any(marker in lowered for marker in LEAK_MARKERS):
        return NO_ANSWER

    # Remove any dangling citation attached to a refusal sentence.
    cleaned = re.sub(
        r"(could not verif(?:y|ied)[^.?!\n]*)[\s.]*\[\d{1,2}\]",
        r"\1",
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(
        r"(could not verif(?:y|ied)[^.?!\n]*[.?!])\s*\[\d{1,2}\]",
        r"\1",
        cleaned,
        flags=re.IGNORECASE,
    )

    # Drop empty bullet lines and repeated whitespace introduced by the model.
    lines = [line.rstrip() for line in cleaned.splitlines()]
    lines = [line for line in lines if line.strip() not in {"-", "*", "•"}]
    cleaned = "\n".join(lines).strip()

    # The token budget can cut the answer mid-sentence - drop the trailing fragment.
    if cleaned and cleaned[-1] not in ".!?:":
        sentences = re.split(r"(?<=[.!?])\s+", cleaned)
        if len(sentences) > 1:
            trimmed = " ".join(sentences[:-1]).strip()
            if len(re.sub(r"\W", "", trimmed)) >= 15:
                cleaned = trimmed
        else:
            # Single truncated sentence: drop dangling trailing words.
            words = cleaned.split()
            while words and words[-1].strip(".,;:!?()[]").lower() in DANGLING_WORDS:
                words.pop()
            if words and len(re.sub(r"\W", "", " ".join(words))) >= 15:
                cleaned = " ".join(words).rstrip(",;:") + "."

    # An empty or near-empty answer means the model produced nothing usable.
    if len(re.sub(r"\W", "", cleaned)) < 15:
        return NO_ANSWER

    # The model echoed a citation header instead of answering.
    if re.match(r"^\s*\[\d{1,2}\]", cleaned) and len(re.findall(r"\w+", cleaned)) < 25:
        return NO_ANSWER

    if strict:
        cleaned = _strip_ungrounded_claims(cleaned, context)
    else:
        cleaned = _strip_fabricated_links(cleaned, context)
        cleaned = _strip_ungrounded_dates(cleaned, context)

    if not cleaned or len(re.sub(r"\W", "", cleaned)) < 15:
        return NO_ANSWER
    return cleaned.strip()


def _context_hits(retrieval: RetrievalResult) -> List[SearchHit]:
    """Turn numbered web context blocks into SearchHits for the extractive fallback."""
    hits: List[SearchHit] = []
    for index, block in enumerate(retrieval.context.split("\n\n---\n\n")):
        header, _, body = block.partition("\n")
        if not body.strip():
            continue
        source = retrieval.sources[index] if index < len(retrieval.sources) else {}
        hits.append(
            SearchHit(
                chunk={
                    "text": body.strip(),
                    "title": source.get("title", header),
                    "url": source.get("url", ""),
                    "doc_type": "web",
                    "chunk_index": 0,
                },
                score=0.5,
            )
        )
    return hits


def _sentence_candidates(question: str, retrieval: RetrievalResult) -> List[tuple[float, int, str]]:
    """Rank individual sentences so demo answers lead with the definition/overview."""
    q_terms = set(tokenize(retrieval.query or question))
    term = definition_term(question)
    candidates: List[tuple[float, int, str]] = []
    seen: set[str] = set()

    for hit in retrieval.hits:
        chunk = hit.chunk
        title = chunk.get("title", "").lower()
        if any(policy in title for policy in POLICY_TITLES):
            continue
        source_number = next(
            (n for n, source in enumerate(retrieval.sources, start=1) if source["url"] == chunk.get("url")),
            0,
        )
        doc_type = (chunk.get("doc_type") or "page").lower()
        for position, sentence in enumerate(SENTENCE_SPLIT_RE.split(chunk.get("text", ""))):
            sentence = " ".join(sentence.split()).strip()
            if len(sentence) < 45 or len(sentence) > 650:
                continue
            lowered = sentence.lower()
            if lowered.endswith(FLUFF_SENTENCE_ENDINGS) or "click here" in lowered:
                continue
            if "brochure released" in lowered or "is available here" in lowered:
                continue
            key = re.sub(r"\W+", " ", lowered)[:110]
            if key in seen:
                continue
            seen.add(key)

            score = 1.6 * len(q_terms & set(tokenize(sentence))) + 2.0 * hit.score
            if term and re.search(
                rf"\b{re.escape(term)}\b[^\w]{{0,3}}(?:is|was|refers to|stands for)",
                lowered,
            ):
                score += 2.5
            if 80 <= len(sentence) <= 340:
                score += 0.4
            if position == 0:
                score += 0.8
            elif position == 1:
                score += 0.35
            if doc_type == "page" and chunk.get("chunk_index", 0) == 0:
                score += 0.8
            if doc_type == "pdf":
                score -= 0.4
            if lowered.startswith(("download", "click", "access", "view", "read ")):
                score -= 1.0
            if "brochure released" in lowered or "is available here" in lowered:
                score -= 2.4
            if "objective" in lowered[:40] and (re.search(r"\b\d+\.[a-z]?\b", sentence) or len(sentence) > 170):
                score -= 1.6
            if re.match(r"^\s*\d+\.[a-z]?\s", sentence, flags=re.IGNORECASE) and len(sentence) > 150:
                score -= 1.8
            if sentence.count(";") >= 2 and len(sentence) > 260:
                score -= 0.8
            sentence = re.sub(r"^[-•*]\s*", "", sentence).strip()
            candidates.append((score, source_number, sentence))

    candidates.sort(key=lambda item: item[0], reverse=True)
    return candidates


def demo_answer(question: str, retrieval: RetrievalResult) -> str:
    """Extractive fallback used only when the local model cannot generate text.

    This is deliberately source-driven (not a bank of canned answers). It works
    with both official knowledge-base blocks and web blocks, and it is only a
    safety net for the real model.
    """
    stripped = question.strip()
    lowered = stripped.lower()

    if _is_greeting(stripped):
        return (
            "Hello! I'm Chat ISSDC. I can answer questions about "
            "ISSDC, ISRO missions, space science, and general topics, and I search "
            "the web when current information is needed. What would you like to know?"
        )
    if lowered in THANKS or any(lowered.startswith(word) for word in ("thank", "thanks")):
        return "You're welcome! Ask me anything else, whenever you're ready."
    if any(phrase in lowered for phrase in CAPABILITY_PHRASES):
        return (
            "I can help you with:\n\n"
            "- ISSDC portal features, navigation, and data access (PRADAN / ISDA)\n"
            "- ISRO missions, payloads, and space-science questions\n"
            "- General knowledge and current information from live web sources\n\n"
            "Ask a question and I'll look it up."
        )

    if not retrieval.sources:
        return NO_ANSWER

    working = retrieval
    if not retrieval.hits and retrieval.context:
        working = RetrievalResult(
            query=retrieval.query,
            hits=_context_hits(retrieval),
            context=retrieval.context,
            sources=retrieval.sources,
        )

    candidates = _sentence_candidates(question, working)
    selected: List[tuple[float, int, str]] = []
    used_sources: set[int] = set()
    used_keys: set[str] = set()
    for cand in candidates:
        _, source_number, sentence = cand
        key = re.sub(r"\W+", " ", sentence.lower())[:90]
        if key in used_keys:
            continue
        # For overview/list questions, prefer covering multiple sources/missions.
        if "mission" in question.lower() and source_number in used_sources and len(selected) < 2:
            continue
        selected.append(cand)
        used_sources.add(source_number)
        used_keys.add(key)
        if len(selected) >= 3:
            break
    if len(selected) < 3:
        for cand in candidates:
            _, source_number, sentence = cand
            key = re.sub(r"\W+", " ", sentence.lower())[:90]
            if key in used_keys:
                continue
            selected.append(cand)
            used_sources.add(source_number)
            used_keys.add(key)
            if len(selected) >= 3:
                break
    if not selected:
        selected = [
            (0.0, index, truncate(source.get("snippet", ""), 320))
            for index, source in enumerate(retrieval.sources[:3], start=1)
        ]

    lines: List[str] = []
    for _, source_number, sentence in selected:
        sentence = re.sub(r"\s*\[\d{1,2}\]", "", sentence).strip()
        if sentence and source_number:
            lines.append(f"- {sentence} [{source_number}]")
    if not lines:
        return NO_ANSWER

    intro = (
        "Here is what the sources I found say:"
        if retrieval.web_used
        else "Here is what the available sources say:"
    )
    return intro + "\n\n" + "\n".join(lines)
