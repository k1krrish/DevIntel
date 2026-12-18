from google import genai
from google.genai import types
from ..core.config import settings
import hashlib
import logging
import math
import re
import time
from typing import List

logger = logging.getLogger(__name__)

# Short cooldown after repeated 429 rate-limit responses so large repos don't stall for 40+ minutes
_rate_limit_cooldown_until: float = 0.0

def get_gemini_client():
    if settings.GEMINI_API_KEY:
        return genai.Client(
            api_key=settings.GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=20000, api_version='v1beta'),
        )
    return None

def _fallback_token_embedding(text: str, dim: int = 3072) -> List[float]:
    """
    Generate a deterministic L2-normalized 3072-dim lexical hash embedding
    when Gemini embedding API quota is unavailable or rate-limited.
    """
    vec = [0.0] * dim
    # Split camelCase/PascalCase, snake_case, and word tokens
    expanded = re.sub(r"([a-z])([A-Z])", r"\1 \2", text)
    tokens = re.findall(r"[a-zA-Z0-9_]{2,}", expanded.lower())
    if not tokens:
        vec[0] = 1.0
        return vec

    for i, tok in enumerate(tokens[:400]):
        h1 = int.from_bytes(hashlib.blake2b(tok.encode("utf-8"), digest_size=4).digest(), "little")
        idx = h1 % dim
        sign = 1.0 if ((h1 >> 31) & 1) == 0 else -1.0
        vec[idx] += sign

        if i + 1 < len(tokens):
            bigram = f"{tok}_{tokens[i + 1]}"
            h2 = int.from_bytes(hashlib.blake2b(bigram.encode("utf-8"), digest_size=4).digest(), "little")
            vec[h2 % dim] += 0.5 if ((h2 >> 31) & 1) == 0 else -0.5

    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]

def generate_embeddings(texts: List[str], is_query: bool = False) -> List[List[float]]:
    global _rate_limit_cooldown_until
    client = get_gemini_client()
    if not client:
        logger.error("Cannot generate embeddings, no API key; using deterministic fallback embeddings.")
        return [_fallback_token_embedding(t) for t in texts]

    # If Gemini embedding quota recently hit 429, use deterministic fallback during cooldown
    if time.time() < _rate_limit_cooldown_until:
        return [_fallback_token_embedding(t) for t in texts]

    # Keep each embedding payload compact (~700 chars ≈ 175 tokens) to minimize TPM usage
    safe_texts = [t[:700] if len(t) > 700 else t for t in texts]
    
    backoffs = [1.5] if is_query else [3.0, 6.0]
    for attempt in range(len(backoffs) + 1):
        try:
            response = client.models.embed_content(
                model='gemini-embedding-001',
                contents=safe_texts
            )
            return [emb.values for emb in response.embeddings]
        except Exception as e:
            if ("429" in str(e) or "RESOURCE_EXHAUSTED" in str(e)) and attempt < len(backoffs):
                wait_s = backoffs[attempt]
                logger.warning(f"Embedding rate limit hit, backing off {wait_s}s (attempt {attempt + 1}/{len(backoffs)})...")
                time.sleep(wait_s)
            else:
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                    logger.warning("Gemini embedding quota throttled; enabling 60s deterministic fallback cooldown.")
                    _rate_limit_cooldown_until = time.time() + 60.0
                else:
                    logger.error(f"Error generating embeddings: {e}")
                break
                
    return [_fallback_token_embedding(t) for t in texts]
