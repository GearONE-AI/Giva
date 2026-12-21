from fastapi import APIRouter

from app.engines.comfyui.client import comfyui_client
from app.engines.ollama.client import ollama_client

router = APIRouter()


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "services": {
            "ollama": "available" if await ollama_client.health() else "unavailable",
            "comfyui": "available" if await comfyui_client.health() else "unavailable",
        },
    }
