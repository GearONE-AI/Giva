from fastapi import APIRouter

from app.modules.embeddings.schemas import EmbeddingRequest
from app.modules.embeddings.service import embeddings

router = APIRouter()


@router.post("/embeddings")
async def create_embeddings(request: EmbeddingRequest):
    return await embeddings.create(request)
