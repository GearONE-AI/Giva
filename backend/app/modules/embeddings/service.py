from app.core.exceptions import GatewayException
from app.engines.ollama.client import ollama_client
from app.modules.embeddings.schemas import EmbeddingRequest


class EmbeddingService:
    async def create(self, request: EmbeddingRequest) -> dict:
        if not await ollama_client.health():
            raise GatewayException("Ollama provider is unavailable", 503)
        payload = {
            "model": request.model,
            "input": request.input if isinstance(request.input, list) else [request.input],
        }
        result = await ollama_client.embeddings(payload)
        embeddings = result.get("embeddings", [])
        return {
            "object": "list",
            "model": request.model,
            "data": [
                {"object": "embedding", "index": index, "embedding": embedding}
                for index, embedding in enumerate(embeddings)
            ],
        }


embeddings = EmbeddingService()
