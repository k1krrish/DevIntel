from typing import List, Dict, Any

CODE_LANGUAGES = {
    "python", "javascript", "typescript", "go", "rust", "java",
    "c", "cpp", "csharp", "ruby", "php", "kotlin", "lua", "sql", "bash"
}
DOC_LANGUAGES = {"markdown", "mdx", "rst", "text"}

def rerank_chunks(query: str, chunks: List[Dict[str, Any]], top_k: int = 5) -> List[Dict[str, Any]]:
    """
    Code-aware reranking combining Qdrant vector similarity with symbol/path
    overlap and prioritizing executable implementation code over docs/tests.
    """
    query_lower = query.lower()
    query_words = {w.strip(".,?!()[]{}\"'`") for w in query_lower.split() if len(w.strip(".,?!()[]{}\"'`")) > 1}
    
    for chunk in chunks:
        # Base score from vector similarity (usually 0 to 1)
        score = chunk.get("score", 0.0)
        
        file_path = str(chunk.get("file_path", "")).lower()
        symbol_name = str(chunk.get("symbol_name", "")).lower()
        language = str(chunk.get("language", "")).lower()
        source_lower = str(chunk.get("source_code", "")).lower()

        # Prioritize implementation source code over prose docs/wikis/tests
        if language in CODE_LANGUAGES:
            score += 0.14
        elif language in DOC_LANGUAGES:
            score -= 0.12

        if any(seg in file_path for seg in ("/docs/", "docs/", "/wiki/", "wiki/", "changelog")):
            score -= 0.08
        if any(seg in file_path for seg in ("/test", "tests/", ".test.", ".spec.", "/bench/")):
            score -= 0.06
        if any(seg in file_path for seg in ("src/", "lib/", "packages/", "app/")):
            score += 0.05
        
        # Boost if file path contains query words
        if any(word in file_path for word in query_words):
            score += 0.12
            
        # Boost if symbol name matches
        if symbol_name and symbol_name != "anonymous":
            if symbol_name in query_words or symbol_name.lstrip("$") in query_words:
                score += 0.35
            elif any(word in symbol_name for word in query_words):
                score += 0.2

        # Extra boost when source code contains a definition of a queried symbol
        for word in query_words:
            if len(word) >= 4 and any(
                decl in source_lower
                for decl in (f"class {word}", f"interface {word}", f"def {word}", f"function {word}", f"const {word}", f"type {word}")
            ):
                score += 0.25
                break

        # Boost if source code literally contains key query identifiers
        identifier_hits = sum(1 for word in query_words if len(word) >= 4 and word in source_lower)
        score += min(identifier_hits * 0.04, 0.12)
            
        chunk["reranked_score"] = score
        
    # Sort by reranked score descending
    reranked = sorted(chunks, key=lambda x: x.get("reranked_score", 0.0), reverse=True)
    
    return reranked[:top_k]
