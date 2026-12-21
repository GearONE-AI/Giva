from app.core.config import settings
from app.modules.providers.registry import Provider


class ProviderService:
    def __init__(self):
        self._providers = [
            Provider(id="ollama", name="Ollama", engine="ollama", base_url=settings.ollama_base_url),
            Provider(id="comfyui", name="ComfyUI", engine="comfyui", base_url=settings.comfyui_base_url),
        ]

    def list(self) -> list[Provider]:
        return list(self._providers)

    def get(self, provider_id: str) -> Provider | None:
        return next((provider for provider in self._providers if provider.id == provider_id), None)


providers = ProviderService()
