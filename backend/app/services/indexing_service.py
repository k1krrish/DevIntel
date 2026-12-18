import asyncio
import logging
import os
from qdrant_client.http.models import PointStruct
from typing import List, Dict, Any, Optional

from .repository_service import (
    update_repository_status,
    update_repository_branch,
    clone_repository,
    detect_cloned_branch,
)
from .parsing_service import discover_files, parse_file
from ..ai.embeddings import generate_embeddings
from ..integrations.qdrant_client import get_qdrant_client, qdrant_lock, COLLECTION_NAME
from ..models.repository import RepositoryStatus
from ..core.database import async_session

logger = logging.getLogger(__name__)

# Serialize heavy indexing jobs one at a time to protect Render memory, Qdrant local lock, and Gemini quota
_indexing_semaphore: Optional[asyncio.Semaphore] = None

def _get_indexing_semaphore() -> asyncio.Semaphore:
    global _indexing_semaphore
    if _indexing_semaphore is None:
        _indexing_semaphore = asyncio.Semaphore(1)
    return _indexing_semaphore

async def _set_status(repo_id: int, status: RepositoryStatus, error_message: str = None):
    """Open a fresh short-lived DB transaction for status transitions."""
    async with async_session() as db:
        await update_repository_status(db, repo_id, status, error_message)

async def _set_branch(repo_id: int, branch: str):
    async with async_session() as db:
        await update_repository_branch(db, repo_id, branch)

def _upsert_points_sync(qdrant_client, points: List[PointStruct]):
    with qdrant_lock:
        qdrant_client.upsert(collection_name=COLLECTION_NAME, points=points)

def _discover_and_parse_sync(repo_path: str, repo_id: int) -> List[Dict[str, Any]]:
    """Run file discovery and Tree-sitter parsing synchronously in a worker thread."""
    files = discover_files(repo_path)
    all_chunks: List[Dict[str, Any]] = []
    for file_path in files:
        chunks = parse_file(file_path, repo_id)
        rel_path = os.path.relpath(file_path, repo_path).replace("\\", "/")
        for chunk in chunks:
            chunk["file_path"] = rel_path
            all_chunks.append(chunk)
    return all_chunks

async def run_indexing_pipeline(repo_id: int, github_url: str):
    """The main background task for indexing a repository safely and non-blockingly."""
    semaphore = _get_indexing_semaphore()
    async with semaphore:
        try:
            # 1. Update status to CLONING
            await _set_status(repo_id, RepositoryStatus.CLONING)
            
            # 2. Clone Repository in worker thread
            repo_path = await asyncio.to_thread(clone_repository, github_url, repo_id)
            detected_branch = await asyncio.to_thread(detect_cloned_branch, repo_path)
            await _set_branch(repo_id, detected_branch)
            
            # 3. Update status to PARSING
            await _set_status(repo_id, RepositoryStatus.PARSING)
            
            # 4. File Discovery & Parsing in worker thread
            all_chunks = await asyncio.to_thread(_discover_and_parse_sync, repo_path, repo_id)
            
            # 5. Update status to EMBEDDING
            await _set_status(repo_id, RepositoryStatus.EMBEDDING)
            
            # 6. Generate Embeddings in paced batches (~8.7k tokens/batch) to avoid Gemini TPM 429 penalties
            batch_size = 50
            qdrant_client = get_qdrant_client()
            
            for i in range(0, len(all_chunks), batch_size):
                batch_chunks = all_chunks[i:i + batch_size]
                texts_to_embed = [
                    f"File: {c['file_path']}\nSymbol: {c['symbol_name']} ({c['symbol_type']})\nCode:\n{c['source_code']}" 
                    for c in batch_chunks
                ]
                
                # Update status to INDEXING to show progress
                if i == 0:
                    await _set_status(repo_id, RepositoryStatus.INDEXING)
                
                try:
                    embeddings = await asyncio.wait_for(
                        asyncio.to_thread(generate_embeddings, texts_to_embed),
                        timeout=90.0,
                    )
                except asyncio.TimeoutError:
                    logger.warning(f"Embedding batch {i} timed out for repo {repo_id}, using zero-vector fallback")
                    embeddings = [[0.0] * 3072 for _ in batch_chunks]
                
                # 7. Store in Qdrant under qdrant_lock
                points = []
                for idx, chunk in enumerate(batch_chunks):
                    points.append(
                        PointStruct(
                            id=chunk["chunk_id"],  # uuid string
                            vector=embeddings[idx],
                            payload={
                                "repository_id": chunk["repository_id"],
                                "file_path": chunk["file_path"],
                                "language": chunk["language"],
                                "symbol_name": chunk["symbol_name"],
                                "symbol_type": chunk["symbol_type"],
                                "start_line": chunk["start_line"],
                                "end_line": chunk["end_line"],
                                "source_code": chunk["source_code"]
                            }
                        )
                    )
                
                if points:
                    await asyncio.to_thread(_upsert_points_sync, qdrant_client, points)
                await asyncio.sleep(0.35)
            
            # 8. Mark as COMPLETED
            await _set_status(repo_id, RepositoryStatus.COMPLETED)
            logger.info(f"Successfully indexed repository {repo_id} ({len(all_chunks)} chunks)")
            
        except Exception as e:
            logger.error(f"Indexing failed for repository {repo_id}: {e}")
            try:
                await _set_status(repo_id, RepositoryStatus.FAILED, str(e))
            except Exception as status_err:
                logger.error(f"Failed to persist FAILED status for repository {repo_id}: {status_err}")
