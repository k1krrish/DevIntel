from qdrant_client.http.models import Filter, FieldCondition, MatchValue
from typing import List, Dict, Any, Optional
import re
from .embeddings import generate_embeddings
from ..integrations.qdrant_client import get_qdrant_client, qdrant_lock, COLLECTION_NAME

STOPWORDS = {
    "how", "does", "what", "why", "when", "where", "which", "who", "the", "and",
    "for", "with", "from", "that", "this", "are", "was", "were", "can", "will",
    "work", "works", "handle", "handles", "trace", "explain", "show", "about",
    "into", "using", "based", "code", "file", "files", "mode", "type", "types"
}

def _lexical_match_candidates(
    qdrant_client,
    search_filter: Filter,
    query: str,
    limit: int = 20,
) -> List[Dict[str, Any]]:
    """Fast payload scan inside Qdrant to guarantee exact identifier/symbol hits even under fallback embeddings."""
    raw_tokens = re.findall(r"[a-zA-Z0-9_]{3,}", query)
    # Keep exact identifiers (e.g. ZodObject, URLSafeTimedSerializer) as high-priority terms
    exact_identifiers = {t.lower() for t in raw_tokens if t.lower() not in STOPWORDS and (any(c.isupper() for c in t[1:]) or "_" in t or len(t) >= 8)}
    expanded = re.sub(r"([a-z])([A-Z])", r"\1 \2", query)
    terms = {t.lower() for t in re.findall(r"[a-zA-Z0-9_]{3,}", query + " " + expanded) if t.lower() not in STOPWORDS}
    if not terms:
        return []

    scored: List[tuple[float, Dict[str, Any]]] = []
    with qdrant_lock:
        if not hasattr(qdrant_client, "scroll"):
            return []
        points, _ = qdrant_client.scroll(
            collection_name=COLLECTION_NAME,
            scroll_filter=search_filter,
            limit=4000,
            with_payload=True,
            with_vectors=False,
        )

    for pt in points:
        payload = dict(pt.payload or {})
        file_path = str(payload.get("file_path", "")).lower()
        symbol = str(payload.get("symbol_name", "")).lower()
        code = str(payload.get("source_code", "")).lower()

        hits = 0.0
        for t in terms:
            weight = 3.0 if t in exact_identifiers else 1.0
            if t == symbol or (symbol and symbol != "anonymous" and t in symbol):
                hits += 0.45 * weight
            if t in file_path:
                hits += 0.25 * weight
            if t in code:
                hits += 0.15 * weight
        if hits > 0:
            payload["score"] = min(0.5 + hits * 0.15, 0.99)
            scored.append((hits, payload))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [item[1] for item in scored[:limit]]

def search_repository_vectors(
    repo_id: int,
    query: str,
    top_k: int = 10,
    language: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Perform hybrid vector + lexical search in Qdrant for a specific repository."""
    
    # 1. Embed query (fast interactive fallback if rate-limited)
    query_vector = generate_embeddings([query], is_query=True)[0]
    
    # 2. Search Qdrant (guarded by qdrant_lock for local disk thread-safety)
    qdrant_client = get_qdrant_client()
    
    # Filter by repo_id (and optional normalized language)
    must_conditions = [
        FieldCondition(
            key="repository_id",
            match=MatchValue(value=repo_id)
        )
    ]
    if language:
        must_conditions.append(
            FieldCondition(
                key="language",
                match=MatchValue(value=language)
            )
        )
    search_filter = Filter(must=must_conditions)
    
    with qdrant_lock:
        if hasattr(qdrant_client, "query_points"):
            response = qdrant_client.query_points(
                collection_name=COLLECTION_NAME,
                query=query_vector,
                query_filter=search_filter,
                limit=top_k,
                with_payload=True
            )
            hits = response.points
        else:
            hits = qdrant_client.search(
                collection_name=COLLECTION_NAME,
                query_vector=query_vector,
                query_filter=search_filter,
                limit=top_k,
                with_payload=True
            )
    
    # Extract payload
    chunks = []
    seen = set()
    for hit in hits:
        payload = dict(hit.payload or {})
        payload["score"] = hit.score
        key = f"{payload.get('file_path')}:{payload.get('start_line')}"
        if key not in seen:
            seen.add(key)
            chunks.append(payload)

    # Merge fast lexical Qdrant payload matches so exact identifiers (e.g. ZodObject) always surface
    lex_hits = _lexical_match_candidates(qdrant_client, search_filter, query, limit=max(10, top_k // 2))
    for lex in lex_hits:
        key = f"{lex.get('file_path')}:{lex.get('start_line')}"
        if key not in seen:
            seen.add(key)
            chunks.append(lex)
        
    return chunks
