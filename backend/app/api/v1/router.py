from fastapi import APIRouter, Depends

from app.api.dependencies.supabase_auth import get_required_user_id
from app.api.v1.endpoints import (
    auth,
    chat,
    completions,
    db,
    embeddings,
    health,
    images,
    jobs,
    models,
    providers,
    videos,
)

router = APIRouter(prefix="/api/v1")

# Public / self-authenticated routers
for module in (auth, health, db):
    router.include_router(module.router)

# All gateway APIs require a valid Supabase Bearer token
_auth_deps = [Depends(get_required_user_id)]
for module in (
    models,
    providers,
    jobs,
    images,
    videos,
    chat,
    completions,
    embeddings,
):
    router.include_router(module.router, dependencies=_auth_deps)
