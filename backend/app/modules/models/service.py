from app.modules.models.schemas import RegisteredModel


class ModelRegistry:
    def __init__(self):
        self._models = [
            RegisteredModel(
                id="llm-default",
                name="Ollama default",
                type="llm",
                engine="ollama",
                capabilities=["chat", "text-completion", "embeddings"],
            ),
            RegisteredModel(
                id="image-flux",
                name="FLUX",
                type="image",
                engine="comfyui",
                capabilities=["text-to-image", "image-to-image"],
            ),
            RegisteredModel(
                id="video-default",
                name="ComfyUI Video",
                type="video",
                engine="comfyui",
                capabilities=["text-to-video", "image-to-video"],
            ),
        ]

    def list(self, model_type: str | None = None) -> list[RegisteredModel]:
        if model_type is None:
            return list(self._models)
        return [model for model in self._models if model.type == model_type]


models = ModelRegistry()
