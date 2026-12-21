from fastapi import APIRouter

from app.api.v1.endpoints import (
    chat,
    completions,
    embeddings,
    health,
    images,
    jobs,
    models,
    providers,
    videos,
)

router = APIRouter(prefix="/api/v1")

for module in (
    health,
    models,
    providers,
    jobs,
    images,
    videos,
    chat,
    completions,
    embeddings,
):
    router.include_router(module.router)
