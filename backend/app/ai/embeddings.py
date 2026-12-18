from google import genai
from google.genai import types
from ..core.config import settings
import logging
from typing import List
import time

logger = logging.getLogger(__name__)

def get_gemini_client():
    if settings.GEMINI_API_KEY:
        return genai.Client(
            api_key=settings.GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=45000),
        )
    return None

def generate_embeddings(texts: List[str]) -> List[List[float]]:
    client = get_gemini_client()
    if not client:
        logger.error("Cannot generate embeddings, no API key.")
        return [[0.0] * 3072 for _ in texts]

    # Keep each embedding payload compact (~1800 chars ≈ 450 tokens) to avoid Gemini TPM throttling
    # while full source_code remains preserved in Qdrant payload for RAG and viewer display
    safe_texts = [t[:1800] if len(t) > 1800 else t for t in texts]
    
    max_retries = 5
    backoff = 2.0
    for attempt in range(max_retries):
        try:
            response = client.models.embed_content(
                model='gemini-embedding-001',
                contents=safe_texts
            )
            return [emb.values for emb in response.embeddings]
        except Exception as e:
            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                logger.warning(f"Embedding rate limit hit, backing off {backoff}s (attempt {attempt + 1}/{max_retries})...")
                time.sleep(backoff)
                backoff = min(backoff * 2, 25.0)
            else:
                logger.error(f"Error generating embeddings: {e}")
                break
                
    return [[0.0] * 3072 for _ in texts]
