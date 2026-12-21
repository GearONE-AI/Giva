from fastapi import APIRouter

from app.engines.comfyui.client import comfyui_client
from app.engines.ollama.client import ollama_client
from app.modules.providers.service import providers

router = APIRouter()


@router.get("/providers")
async def list_providers():
    return {"object": "list", "data": providers.list()}


@router.get("/providers/health")
async def provider_health():
    ollama = await ollama_client.health()
    comfyui = await comfyui_client.health()
    return {
        "ollama": "available" if ollama else "unavailable",
        "comfyui": "available" if comfyui else "unavailable",
    }
