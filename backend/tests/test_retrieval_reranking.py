from app.ai.reranking import rerank_chunks

def test_reranking_keyword_overlap():
    chunks = [
        {
            "chunk_id": "1",
            "file_path": "src/utils/helpers.py",
            "symbol_name": "format_date",
            "source_code": "def format_date(): pass",
            "score": 0.7
        },
        {
            "chunk_id": "2",
            "file_path": "src/auth/service.py",
            "symbol_name": "authenticate_user",
            "source_code": "def authenticate_user(): pass",
            "score": 0.65
        }
    ]

    reranked = rerank_chunks("authenticate user password", chunks, top_k=2)
    # The second chunk should receive boost because 'authenticate' and 'user' match symbol and path
    assert reranked[0]["chunk_id"] == "2"
    assert reranked[0]["reranked_score"] > reranked[1]["reranked_score"]

def test_reranking_prefers_implementation_code_over_docs():
    chunks = [
        {
            "chunk_id": "doc",
            "file_path": "wiki/optionality.md",
            "language": "markdown",
            "symbol_name": "markdown_block_1",
            "source_code": "ZodObject schema parsing and strict mode.",
            "score": 0.78,
        },
        {
            "chunk_id": "code",
            "file_path": "packages/zod/src/v4/classic/schemas.ts",
            "language": "typescript",
            "symbol_name": "ZodObject",
            "source_code": "export interface ZodObject { parse(): void; }",
            "score": 0.72,
        },
    ]
    reranked = rerank_chunks("How does ZodObject handle schema parsing?", chunks, top_k=2)
    assert reranked[0]["chunk_id"] == "code"
