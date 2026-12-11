"""Live web search for the ISSDC Virtual Assistant.

The assistant keeps a curated knowledge base for official ISSDC/ISRO facts.
This module adds a key-free, general-purpose web layer so that questions
outside that knowledge base (and time-sensitive questions) can still get a
real, sourced answer.

Sources, in order of reliability from this deployment:

* Wikipedia search API - encyclopaedic summaries for definitions and entities,
* Google News RSS - current headlines and dated news items,
* Open-Meteo - exact live weather for a named place (no API key),
* Bing HTML search - best-effort general web results (filtered for relevance),
* Bing News RSS - fallback when Google News is unreachable.

Everything here is best-effort.  A network/search failure must never break a
chat request; the caller falls back to the local knowledge base and/or the
model's own general knowledge.  All network work has a hard deadline so a slow
site cannot hold a chat response open for tens of seconds.
"""

from __future__ import annotations

import base64
import ipaddress
import re
import socket
import threading
import time
import xml.etree.ElementTree as ET
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from dataclasses import dataclass
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import Dict, List, Optional, Sequence, Tuple
from urllib.parse import parse_qs, quote, urlparse

import httpx
from bs4 import BeautifulSoup

from . import config
from .rag.embedder import tokenize, truncate
from .rag.retriever import RetrievalResult

SEARCH_USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/157.0 Safari/537.36"
)

# Words that say nothing about what the user is actually asking.
GENERIC_QUERY_TERMS = {
    "about", "actually", "answer", "best", "briefly", "capital", "could",
    "current", "currently", "describe", "detail", "details", "does", "explain",
    "find", "give", "good", "great", "hello", "help", "information", "know",
    "latest", "list", "many", "much", "need", "news", "please", "provide",
    "question", "really", "recent", "show", "tell", "thanks", "thing", "things",
    "today", "top", "want", "what", "when", "where", "which", "who", "why",
    "work", "works", "world", "worth", "year", "years",
}

# Words that only indicate recency; they confuse a keyword search engine.
TIME_NOISE_TERMS = {
    "latest", "current", "currently", "recent", "recently", "today", "tonight",
    "now", "live", "breaking", "update", "updates", "news", "new",
}

# Terms that identify the ISSDC/ISRO domain.  Questions containing these are
# answered from the curated official knowledge base first.
ISSDC_ENTITY_TERMS = {
    "issdc", "isro", "istrac", "isda", "pradan", "pradan1", "astrobrowse",
    "bhoonidhi", "mosdac", "bhuvan", "chandrayaan", "astrosat", "aditya",
    "xposat", "megha", "tropiques", "youthsat", "mangalyaan", "gaganyaan",
    "gslv", "pslv", "lvm3", "sslv", "risat", "resourcesat", "cartosat",
    "oceansat", "insat", "nisar", "shukrayaan", "mars", "moon", "lunar",
    "payload", "spacecraft", "satellite", "satellites", "rocket", "launch",
    "orbit", "space", "astronomy", "astrophysics",
}

# General-fact markers.  When one of these appears and the question does not
# name an ISSDC/ISRO entity, live web search is the better source.
GENERAL_FACT_MARKERS = (
    "capital of", "population of", "president of", "prime minister",
    "chief minister", "weather", "temperature", "forecast", "stock price",
    "share price", "exchange rate", "net worth", "height of", "age of",
    "born", "birthday", "who won", "winner of", "score", "match result",
    "election", "movie", "film", "recipe", "history of", "meaning of",
    "definition of", "country", "city", "currency", "gdp", "pin code",
    "ifsc", "railway", "flight", "hotel", "restaurant", "cricket",
    "football", "olympic", "award", "salary", "biography",
)

CURRENT_MARKERS = (
    "latest", "today", "tonight", "current", "currently", "right now",
    "news", "recent", "recently", "update", "updates", "live", "breaking",
    "this week", "this month", "this year", "weather", "temperature",
    "forecast", "stock price", "share price", "exchange rate", "score",
    "match result", "election result", "who won", "winner", "release date",
    "launch date", "schedule", "deadline", "price", "rate today", "2026",
    "2027",
)

CONVERSATIONAL_PATTERNS = (
    "hello", "hi", "hey", "namaste", "good morning", "good evening",
    "how are you", "who are you", "what are you", "what can you do",
    "how can you help", "thank you", "thanks", "tell me a joke",
    "say something", "are you human", "are you an ai", "what is your name",
)

# Acronyms whose Wikipedia search page is a disambiguation list.  Searching the
# expanded name returns the actual article.
WIKI_ALIASES = {
    "issdc": "Indian Space Science Data Centre",
    "isda": "ISRO Science Data Archive",
    "istrac": "ISRO Telemetry Tracking and Command Network",
    "pradan": "PRADAN ISRO",
    "xposat": "XPoSat",
    "astrosat": "AstroSat",
    "aditya-l1": "Aditya-L1",
    "mangalyaan": "Mars Orbiter Mission",
}

WMO_CODES = {
    0: "clear sky",
    1: "mainly clear",
    2: "partly cloudy",
    3: "overcast",
    45: "fog",
    48: "depositing rime fog",
    51: "light drizzle",
    53: "moderate drizzle",
    55: "dense drizzle",
    56: "light freezing drizzle",
    57: "dense freezing drizzle",
    61: "slight rain",
    63: "moderate rain",
    65: "heavy rain",
    66: "light freezing rain",
    67: "heavy freezing rain",
    71: "slight snowfall",
    73: "moderate snowfall",
    75: "heavy snowfall",
    77: "snow grains",
    80: "slight rain showers",
    81: "moderate rain showers",
    82: "violent rain showers",
    85: "slight snow showers",
    86: "heavy snow showers",
    95: "thunderstorm",
    96: "thunderstorm with slight hail",
    99: "thunderstorm with heavy hail",
}


@dataclass
class WebResult:
    title: str
    url: str
    snippet: str
    text: str = ""
    kind: str = "web"  # web | wikipedia | news | weather
    published: str = ""


_cache: Dict[str, Tuple[float, List[WebResult]]] = {}
_cache_lock = threading.RLock()
_url_safety_cache: Dict[str, bool] = {}
_geo_cache: Dict[str, dict] = {}


# --------------------------------------------------------------------- helpers


def _http_client(timeout: Optional[float] = None) -> httpx.Client:
    return httpx.Client(
        timeout=timeout or config.WEB_SEARCH_TIMEOUT_SECONDS,
        follow_redirects=True,
        headers={
            "User-Agent": SEARCH_USER_AGENT,
            "Accept-Language": "en-US,en;q=0.9",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
    )


def _get_with_retry(
    client: httpx.Client, url: str, *, attempts: int = 3, **kwargs
) -> Optional[httpx.Response]:
    last_error: Optional[Exception] = None
    for attempt in range(attempts):
        try:
            response = client.get(url, **kwargs)
            if response.status_code < 500:
                return response
            last_error = RuntimeError(f"HTTP {response.status_code}")
        except Exception as exc:  # noqa: BLE001 - network failures are expected
            last_error = exc
        if attempt + 1 < attempts:
            time.sleep(0.25)
    print(f"[web] request failed for {url}: {last_error}")
    return None


def _decode_bing_url(href: str) -> str:
    """Bing wraps result links in redirect URLs; recover the real target."""
    if not href:
        return ""
    parsed = urlparse(href)
    if "bing.com" not in parsed.netloc:
        return href

    query = parse_qs(parsed.query)

    # Normal web results: /ck/a?...&u=a1<base64>
    candidate = (query.get("u") or [""])[0]
    if candidate.startswith("a1"):
        candidate = candidate[2:]
    if candidate:
        padded = candidate + "=" * (-len(candidate) % 4)
        try:
            decoded = base64.urlsafe_b64decode(padded).decode("utf-8", "ignore")
            if decoded.startswith(("http://", "https://")):
                return decoded
        except Exception:  # noqa: BLE001
            pass

    # Bing News RSS: /news/apiclick.aspx?...&url=<encoded target>
    candidate = (query.get("url") or [""])[0]
    if candidate.startswith(("http://", "https://")):
        return candidate

    return href


def _is_public_url(url: str) -> bool:
    """Block local/private targets when fetching third-party pages."""
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        return False
    if parsed.username or parsed.password:
        return False
    host = parsed.hostname.lower()
    if host in {"localhost", "127.0.0.1", "::1"} or host.endswith(".local"):
        return False

    cached = _url_safety_cache.get(host)
    if cached is not None:
        return cached

    safe = True
    try:
        infos = socket.getaddrinfo(host, parsed.port or 443, proto=socket.IPPROTO_TCP)
        for info in infos:
            address = ipaddress.ip_address(info[4][0])
            if (
                address.is_private
                or address.is_loopback
                or address.is_link_local
                or address.is_reserved
                or address.is_multicast
            ):
                safe = False
                break
    except Exception:  # noqa: BLE001
        safe = False
    _url_safety_cache[host] = safe
    return safe


def _clean_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def _is_conversational(question: str) -> bool:
    lowered = _clean_ws(question).lower().rstrip("?!. ")
    if lowered in {"hi", "hii", "hey", "hello", "namaste"}:
        return True
    for pattern in CONVERSATIONAL_PATTERNS:
        if " " in pattern:
            if lowered.startswith(pattern):
                return True
        elif lowered == pattern:
            return True
    return False


def _is_simple_math(question: str) -> bool:
    compact = re.sub(r"[\s?!]+", "", question.lower())
    return bool(
        re.fullmatch(r"(whatis|calculate|compute|solve)?[-+*/^().0-9=]+", compact)
        and re.search(r"\d", compact)
        and re.search(r"[-+*/^]", compact)
    )


def wants_current_info(question: str) -> bool:
    lowered = _clean_ws(question).lower()
    return any(marker in lowered for marker in CURRENT_MARKERS)


NEWS_MARKERS = (
    "news", "headline", "headlines", "breaking", "latest", "update",
    "updates", "this week", "this month", "recent", "recently", "today",
    "current events", "what happened", "announced",
)


def wants_news(question: str) -> bool:
    """Whether the question is explicitly about news/current events."""
    lowered = _clean_ws(question).lower()
    return any(marker in lowered for marker in NEWS_MARKERS)


def _strip_leading_articles(text: str) -> str:
    return re.sub(r"^(?:the|a|an)\s+", "", text.strip(), flags=re.IGNORECASE)


def build_search_query(question: str) -> str:
    """Turn a conversational question into a useful web query."""
    query = _clean_ws(question)
    query = re.sub(
        r"^(?:please\s+)?(?:can you|could you|would you|tell me|explain to me|"
        r"explain|describe|give me|show me|what is|what are|what was|what were|"
        r"who is|who are|who was|who were|who won|who wins|winner of|"
        r"when is|when did|where is|where are|"
        r"why is|why are|why does|how does|how do|how is|how are|list|define)\s+",
        "",
        query,
        flags=re.IGNORECASE,
    )
    query = _strip_leading_articles(query.strip(" ?!."))
    if not query:
        query = _clean_ws(question).strip(" ?!.")
    return query[:400]


def _has_issdc_entity(question: str) -> bool:
    terms = set(tokenize(question))
    return bool(terms & ISSDC_ENTITY_TERMS)


def _query_terms(query: str) -> List[str]:
    return [
        term
        for term in tokenize(query)
        if len(term) >= 3 and term not in GENERIC_QUERY_TERMS
    ]


def _relevance_ok(query: str, *fields: str) -> bool:
    """Keep only results that actually mention the subject of the question."""
    terms = _query_terms(query)
    if not terms:
        return True
    haystack = " ".join(field or "" for field in fields).lower()
    matched = sum(1 for term in terms if term in haystack)
    needed = 1 if len(terms) == 1 else min(2, len(terms))
    return matched >= needed


def local_is_relevant(question: str, retrieval: RetrievalResult) -> bool:
    """Whether the curated official knowledge base plausibly covers the question."""
    if not retrieval.hits:
        return False

    lowered = question.lower()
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

    # Named missions/programmes are handled by the official pages.
    entities = {term for term in tokenize(question) if term in ISSDC_ENTITY_TERMS}
    if entities:
        return any(entity in haystack for entity in entities)

    # General-fact and general-explanation questions should go to the web even
    # if a stray local page happens to mention a word like "France" or "India".
    if any(marker in lowered for marker in GENERAL_FACT_MARKERS):
        return False
    if re.search(r"\b(how|why)\s+(does|do|did|is|are)\b", lowered) and not _has_issdc_entity(question):
        return False

    terms = [
        term
        for term in tokenize(question)
        if len(term) >= 4 and term not in GENERIC_QUERY_TERMS
    ]
    if not terms:
        return retrieval.hits[0].score >= 0.5
    return any(term in haystack for term in terms)


def should_search_web(question: str, retrieval: RetrievalResult) -> bool:
    """Search for every factual question.

    Greetings, thanks and simple arithmetic are handled by the model without a
    network round-trip.  Everything else gets a live search attempt; if the
    network is unavailable the curated knowledge base and the model's own
    knowledge are still used.
    """
    del retrieval  # kept in the signature for a stable call site
    if not config.WEB_SEARCH_ENABLED:
        return False
    if _is_conversational(question) or _is_simple_math(question):
        return False
    return True


# -------------------------------------------------------------------- searching


def _bing_web_search(query: str, limit: int) -> List[WebResult]:
    results: List[WebResult] = []
    with _http_client(timeout=min(config.WEB_SEARCH_TIMEOUT_SECONDS, 6)) as client:
        response = _get_with_retry(
            client,
            "https://www.bing.com/search",
            params={"q": query, "setlang": "en", "cc": "us", "count": max(limit, 5)},
        )
    if response is None or response.status_code >= 400:
        return results

    soup = BeautifulSoup(response.text, "html.parser")
    containers = soup.select("li.b_algo") or soup.select("div.b_algo")
    for container in containers:
        link = container.select_one("h2 a") or container.select_one("h3 a")
        if link is None:
            continue
        title = _clean_ws(link.get_text(" ", strip=True))
        url = _decode_bing_url(link.get("href", ""))
        if not title or not url.startswith(("http://", "https://")):
            continue
        snippet_node = (
            container.select_one(".b_caption p")
            or container.select_one(".b_snippet")
            or container.select_one(".b_algoSlug")
            or container.select_one("p")
        )
        snippet = _clean_ws(snippet_node.get_text(" ", strip=True)) if snippet_node else ""
        if not _relevance_ok(query, title, snippet, url):
            continue
        results.append(WebResult(title=title, url=url, snippet=snippet[:500], kind="web"))
        if len(results) >= limit:
            break
    return results


def _wikipedia_search_text(query: str) -> str:
    """Wikipedia ranks topic phrases better than conversational questions."""
    text = _strip_leading_articles(_clean_ws(query))
    words = [
        word
        for word in text.split()
        if word.lower().strip(".,") not in TIME_NOISE_TERMS
    ]
    cleaned = _clean_ws(" ".join(words)) or text
    cleaned = re.sub(r"\babout\b", "", cleaned, flags=re.IGNORECASE).strip()
    alias = WIKI_ALIASES.get(cleaned.lower())
    return alias or cleaned


def _wikipedia_search(query: str, limit: int) -> List[WebResult]:
    results: List[WebResult] = []
    search_text = _wikipedia_search_text(query)
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": search_text,
        "gsrlimit": max(1, min(limit + 2, 4)),
        "prop": "extracts|info",
        "exintro": "1",
        "explaintext": "1",
        "inprop": "url",
        "format": "json",
        "formatversion": "2",
    }
    with _http_client(timeout=min(config.WEB_SEARCH_TIMEOUT_SECONDS, 7)) as client:
        response = _get_with_retry(
            client,
            "https://en.wikipedia.org/w/api.php",
            params=params,
            headers={"Accept": "application/json"},
        )
    if response is None or response.status_code >= 400:
        return results

    try:
        payload = response.json()
    except Exception:  # noqa: BLE001
        return results

    pages = payload.get("query", {}).get("pages", [])
    if isinstance(pages, dict):
        pages = list(pages.values())
    pages.sort(key=lambda page: page.get("index", 999))

    for page in pages:
        title = _clean_ws(page.get("title", ""))
        extract = _clean_ws(page.get("extract", ""))
        if not title or not extract:
            continue
        # A short "X may refer to" page is a disambiguation list, not an answer.
        if "may refer to" in extract[:300].lower() and len(extract) < 500:
            continue
        if not _relevance_ok(query, title, extract[:900]):
            continue
        url = page.get("fullurl") or (
            "https://en.wikipedia.org/wiki/" + quote(title.replace(" ", "_"))
        )
        results.append(
            WebResult(
                title=title,
                url=url,
                snippet=truncate(extract, 520),
                text=truncate(extract, 1800),
                kind="wikipedia",
            )
        )
        if len(results) >= limit:
            break
    return results


def _google_news_search(query: str, limit: int) -> List[WebResult]:
    results: List[Tuple[datetime, WebResult]] = []
    with _http_client(timeout=min(config.WEB_SEARCH_TIMEOUT_SECONDS, 7)) as client:
        response = _get_with_retry(
            client,
            "https://news.google.com/rss/search",
            params={"q": query, "hl": "en-IN", "gl": "IN", "ceid": "IN:en"},
            headers={"Accept": "application/rss+xml,application/xml;q=0.9,*/*;q=0.8"},
        )
    if response is None or response.status_code >= 400:
        return []

    try:
        root = ET.fromstring(response.content)
    except ET.ParseError:
        return []

    for item in root.findall(".//item"):
        title = _clean_ws(item.findtext("title") or "")
        url = item.findtext("link") or ""
        description = _clean_ws(
            BeautifulSoup(item.findtext("description") or "", "html.parser").get_text(" ")
        )
        source_node = item.find("source")
        publisher = _clean_ws(source_node.text if source_node is not None else "")
        if not title or not url.startswith(("http://", "https://")):
            continue
        if not _relevance_ok(query, title, description, publisher, url):
            continue
        published_raw = item.findtext("pubDate") or ""
        published = ""
        sort_key = datetime.min.replace(tzinfo=timezone.utc)
        if published_raw:
            try:
                parsed = parsedate_to_datetime(published_raw)
                if parsed.tzinfo is None:
                    parsed = parsed.replace(tzinfo=timezone.utc)
                sort_key = parsed.astimezone(timezone.utc)
                published = sort_key.strftime("%d %b %Y")
            except Exception:  # noqa: BLE001
                pass
        snippet = description[:460]
        if publisher and publisher.lower() not in snippet.lower():
            snippet = f"{snippet} ({publisher})".strip()
        results.append(
            (
                sort_key,
                WebResult(
                    title=title,
                    url=url,
                    snippet=snippet,
                    kind="news",
                    published=published,
                ),
            )
        )

    results.sort(key=lambda pair: pair[0], reverse=True)
    return [result for _, result in results[:limit]]


def _bing_news_search(query: str, limit: int) -> List[WebResult]:
    """Fallback news feed used only when Google News returns nothing."""
    results: List[Tuple[datetime, WebResult]] = []
    with _http_client(timeout=min(config.WEB_SEARCH_TIMEOUT_SECONDS, 6)) as client:
        response = _get_with_retry(
            client,
            "https://www.bing.com/news/search",
            params={"q": query, "format": "rss", "setlang": "en", "cc": "us"},
        )
    if response is None or response.status_code >= 400:
        return []

    try:
        root = ET.fromstring(response.content)
    except ET.ParseError:
        return []

    for item in root.findall(".//item"):
        title = _clean_ws(item.findtext("title") or "")
        url = _decode_bing_url(item.findtext("link") or "")
        description = _clean_ws(
            BeautifulSoup(item.findtext("description") or "", "html.parser").get_text(" ")
        )
        if not title or not url.startswith(("http://", "https://")):
            continue
        if not _relevance_ok(query, title, description, url):
            continue
        published_raw = item.findtext("pubDate") or ""
        published = ""
        sort_key = datetime.min.replace(tzinfo=timezone.utc)
        if published_raw:
            try:
                parsed = parsedate_to_datetime(published_raw)
                if parsed.tzinfo is None:
                    parsed = parsed.replace(tzinfo=timezone.utc)
                sort_key = parsed.astimezone(timezone.utc)
                published = sort_key.strftime("%d %b %Y")
            except Exception:  # noqa: BLE001
                pass
        results.append(
            (
                sort_key,
                WebResult(
                    title=title,
                    url=url,
                    snippet=description[:500],
                    kind="news",
                    published=published,
                ),
            )
        )

    results.sort(key=lambda pair: pair[0], reverse=True)
    return [result for _, result in results[:limit]]


# --------------------------------------------------------------------- weather


def _weather_location(question: str) -> str:
    text = _clean_ws(question)
    if not re.search(r"\b(weather|temperature|forecast|rain|raining|humidity)\b", text, re.I):
        return ""

    location = ""
    match = re.search(
        r"(?:weather|temperature|forecast|rain|raining|humidity)\s+"
        r"(?:in|at|for|of)\s+([^?.!,]+)",
        text,
        re.IGNORECASE,
    )
    if match:
        location = match.group(1)
    if not location:
        match = re.search(
            r"\b(?:in|at)\s+([^?.!,]+?)\s+(?:weather|temperature|forecast|rain|humidity)\b",
            text,
            re.IGNORECASE,
        )
        if match:
            location = match.group(1)
    if not location:
        match = re.fullmatch(
            r"([A-Za-z .'-]{2,50}?)\s+(?:weather|temperature|forecast)"
            r"(?:\s+(?:today|tonight|now|currently|this week|tomorrow))?",
            _strip_leading_articles(text.strip(" ?!.")),
            re.IGNORECASE,
        )
        if match:
            location = match.group(1)

    location = re.sub(
        r"\b(today|tonight|now|currently|right now|this week|tomorrow|please)\b",
        " ",
        location,
        flags=re.IGNORECASE,
    )
    return _clean_ws(location).strip(" ,.")[:80]


def _weather_lookup(question: str) -> Optional[WebResult]:
    location = _weather_location(question)
    if not location:
        return None

    try:
        with _http_client(timeout=3) as client:
            place = _geo_cache.get(location.lower())
            if place is None:
                geo_response = _get_with_retry(
                    client,
                    "https://geocoding-api.open-meteo.com/v1/search",
                    attempts=1,
                    params={"name": location, "count": 1, "language": "en", "format": "json"},
                )
                if geo_response is None or geo_response.status_code >= 400:
                    return None
                places = (geo_response.json() or {}).get("results") or []
                if not places:
                    return None
                place = places[0]
                _geo_cache[location.lower()] = place

            forecast_response = _get_with_retry(
                client,
                "https://api.open-meteo.com/v1/forecast",
                attempts=1,
                params={
                    "latitude": place.get("latitude"),
                    "longitude": place.get("longitude"),
                    "current": (
                        "temperature_2m,relative_humidity_2m,apparent_temperature,"
                        "precipitation,weather_code,wind_speed_10m"
                    ),
                    "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
                    "forecast_days": 1,
                    "timezone": "auto",
                },
            )
            if forecast_response is None or forecast_response.status_code >= 400:
                return None
            payload = forecast_response.json() or {}
    except Exception as exc:  # noqa: BLE001 - weather is optional
        print(f"[web] weather lookup failed: {exc}")
        return None

    current = payload.get("current") or {}
    daily = payload.get("daily") or {}
    if current.get("temperature_2m") is None:
        return None

    place_name = ", ".join(
        part
        for part in (
            _clean_ws(place.get("name", "")),
            _clean_ws(place.get("admin1", "")),
            _clean_ws(place.get("country", "")),
        )
        if part
    )
    code = current.get("weather_code")
    description = WMO_CODES.get(code, f"weather code {code}")
    observed = _clean_ws(str(current.get("time", "")))
    tz = payload.get("timezone_abbreviation") or payload.get("timezone") or "local time"

    parts = [
        f"Current weather in {place_name} at {observed} {tz}: "
        f"{current.get('temperature_2m')}°C "
        f"(feels like {current.get('apparent_temperature')}°C), {description}, "
        f"humidity {current.get('relative_humidity_2m')}%, "
        f"wind {current.get('wind_speed_10m')} km/h, "
        f"precipitation {current.get('precipitation')} mm."
    ]
    highs = daily.get("temperature_2m_max") or []
    lows = daily.get("temperature_2m_min") or []
    rain = daily.get("precipitation_probability_max") or []
    if highs and lows:
        today = f"Today's forecast: high {highs[0]}°C, low {lows[0]}°C"
        if rain:
            today += f", chance of precipitation {rain[0]}%"
        parts.append(today + ".")
    text = " ".join(parts)

    return WebResult(
        title=f"Current weather — {place_name}",
        url="https://open-meteo.com/",
        snippet=truncate(text, 500),
        text=text,
        kind="weather",
    )


# ------------------------------------------------------------------ page fetch


def _fetch_page_text(url: str, max_chars: int = 1600) -> str:
    if not _is_public_url(url):
        return ""
    try:
        with _http_client(timeout=5) as client:
            response = client.get(url)
        if response.status_code >= 400:
            return ""
        content_type = response.headers.get("content-type", "").lower()
        if "html" not in content_type:
            return ""
        html = response.text[:1_500_000]
    except Exception:  # noqa: BLE001
        return ""

    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(
        ["script", "style", "noscript", "nav", "footer", "header", "aside", "form", "svg", "iframe"]
    ):
        tag.decompose()

    root = (
        soup.find("article")
        or soup.find("main")
        or soup.find(attrs={"role": "main"})
        or soup.find(id=re.compile(r"(content|article|main)", re.I))
        or soup.body
        or soup
    )

    lines: List[str] = []
    for node in root.find_all(["p", "h2", "h3", "li"]):
        text = _clean_ws(node.get_text(" ", strip=True))
        if len(text) < 45:
            continue
        lowered = text.lower()
        if any(
            noise in lowered
            for noise in (
                "cookie",
                "subscribe",
                "sign in",
                "sign up",
                "advertisement",
                "all rights reserved",
                "privacy policy",
                "terms of use",
                "skip to content",
                "javascript",
            )
        ):
            continue
        lines.append(text)
        if sum(len(line) for line in lines) >= max_chars:
            break

    if not lines:
        lines = [_clean_ws(root.get_text(" ", strip=True))]
    return truncate(" ".join(lines), max_chars)


def _dedupe(results: Sequence[WebResult]) -> List[WebResult]:
    seen_urls: set = set()
    seen_titles: set = set()
    output: List[WebResult] = []
    for result in results:
        url = result.url.rstrip("/").lower()
        title_key = re.sub(r"\W+", " ", result.title.lower()).strip()[:90]
        if not url or url in seen_urls or (title_key and title_key in seen_titles):
            continue
        seen_urls.add(url)
        if title_key:
            seen_titles.add(title_key)
        output.append(result)
    return output


def _strong_wikipedia_match(query: str, results: Sequence[WebResult]) -> bool:
    """True when the first Wikipedia article is clearly about the subject."""
    if not results:
        return False
    terms = _query_terms(query)
    if not terms:
        return False
    subject = terms[-1]
    first = results[0]
    if subject in first.title.lower():
        return True
    # Acronym expansions (for example ISSDC) may not repeat the acronym in the
    # article title, but the article body still identifies it.
    return subject in (first.text or first.snippet).lower()


def search_web(
    query: str,
    *,
    max_results: Optional[int] = None,
    include_news: bool = False,
) -> List[WebResult]:
    """Search the web and return deduplicated, ranked results.

    Never raises for ordinary network failures; returns an empty list instead.
    A hard deadline keeps a slow search engine from delaying the chat.
    """
    if not config.WEB_SEARCH_ENABLED:
        return []

    query = _clean_ws(query)
    if not query:
        return []

    limit = max_results or config.WEB_SEARCH_MAX_RESULTS
    cache_key = f"{query.lower()}|{int(include_news)}|{limit}"
    now = time.time()
    with _cache_lock:
        cached = _cache.get(cache_key)
        if cached and now - cached[0] < config.WEB_SEARCH_CACHE_SECONDS:
            return list(cached[1])

    # Weather has an exact answer; no need to ask search engines.
    weather_intent = bool(_weather_location(query))
    weather = _weather_lookup(query)
    if weather is not None:
        with _cache_lock:
            _cache[cache_key] = (time.time(), [weather])
        return [weather]

    # If a live weather lookup failed, fall back to a short general search
    # (news/forecast pages) instead of keeping the user waiting.
    budget = 6.0 if weather_intent else min(config.WEB_SEARCH_TIMEOUT_SECONDS, 9)
    deadline = time.monotonic() + max(4.0, budget)
    groups: Dict[str, List[WebResult]] = {"news": [], "wikipedia": [], "web": []}

    pool = ThreadPoolExecutor(max_workers=3)
    futures: Dict[object, Optional[str]] = {
        pool.submit(_wikipedia_search, query, 2): "wikipedia",
        pool.submit(_bing_web_search, query, limit): "web",
    }
    if include_news:
        futures[pool.submit(_google_news_search, query, min(4, limit))] = "news"
    pending = set(futures)
    try:
        while pending:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                break
            done, _ = wait(pending, timeout=remaining, return_when=FIRST_COMPLETED)
            if not done:
                break
            for future in done:
                pending.discard(future)
                group = futures[future]
                if group is None:
                    continue
                try:
                    groups[group] = future.result()
                except Exception as exc:  # noqa: BLE001
                    print(f"[web] {group} search failed: {exc}")

                # A clean Wikipedia match already answers most definitional
                # questions; don't wait for slower engines.
                if (
                    group == "wikipedia"
                    and not include_news
                    and _strong_wikipedia_match(query, groups["wikipedia"])
                ):
                    groups["wikipedia"] = groups["wikipedia"][:1]
                    pending.clear()
                    break
    finally:
        pool.shutdown(wait=False, cancel_futures=True)

    # Google News is the primary feed; do not block on a second news provider.
    if include_news:
        ranked = groups["news"] + groups["wikipedia"] + groups["web"]
    else:
        ranked = groups["wikipedia"] + groups["web"]

    combined = _dedupe(
        result
        for result in ranked
        if result
        and _relevance_ok(
            query,
            result.title,
            result.snippet,
            result.text[:600],
            result.url,
        )
    )[:limit]

    # Fetch at most one page, and only when Wikipedia did not already provide
    # a full summary.  Snippets are enough for everything else.
    if not weather_intent and not any(result.kind == "wikipedia" for result in combined):
        to_fetch = [
            result
            for result in combined
            if result.kind == "web" and not result.text and result.snippet
        ][: max(0, min(config.WEB_SEARCH_FETCH_PAGES, 1))]
        if to_fetch:
            fetch_pool = ThreadPoolExecutor(max_workers=len(to_fetch))
            fetch_futures = {
                fetch_pool.submit(_fetch_page_text, result.url): result
                for result in to_fetch
            }
            try:
                done, _ = wait(fetch_futures, timeout=4.5, return_when=FIRST_COMPLETED)
                for future in done:
                    try:
                        text = future.result()
                    except Exception:  # noqa: BLE001
                        continue
                    if text:
                        fetch_futures[future].text = text
            finally:
                fetch_pool.shutdown(wait=False, cancel_futures=True)

    with _cache_lock:
        _cache[cache_key] = (time.time(), list(combined))
    return combined
