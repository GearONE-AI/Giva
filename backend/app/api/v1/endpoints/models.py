import httpx
from fastapi import APIRouter

from app.engines.ollama.client import ollama_client
from app.modules.models.service import models

router = APIRouter()


@router.get("/models")
async def list_models():
    try:
        ollama_models = await ollama_client.models()
    except httpx.HTTPError:
        ollama_models = []

    data = [
        {
            "id": model["name"],
            "name": model["name"],
            "type": "llm",
            "engine": "ollama",
            "capabilities": ["chat", "text-completion", "embeddings"],
            "status": "available",
        }
        for model in ollama_models
    ]
    data.extend(models.list("image"))
    data.extend(models.list("video"))
    return {"object": "list", "data": data}


@router.get("/llm/models")
async def list_llm_models():
    try:
        ollama_models = await ollama_client.models()
    except httpx.HTTPError:
        ollama_models = []

    data = [
        {
            "id": model["name"],
            "name": model["name"],
            "type": "llm",
            "engine": "ollama",
            "capabilities": ["chat", "text-completion", "embeddings"],
            "status": "available",
        }
        for model in ollama_models
    ]
    return {"object": "list", "data": data}
