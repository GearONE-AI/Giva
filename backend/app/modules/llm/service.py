from app.core.exceptions import GatewayException
from app.engines.ollama.client import ollama_client
from app.modules.llm.schemas import ChatCompletionRequest, CompletionRequest


class LLMService:
    async def chat(self, request: ChatCompletionRequest) -> dict:
        if not await ollama_client.health():
            raise GatewayException("Ollama provider is unavailable", 503)
        payload = {
            "model": request.model,
            "messages": [message.model_dump() for message in request.messages],
            "stream": False,
            "options": {
                "temperature": request.temperature,
                **({"num_predict": request.max_tokens} if request.max_tokens else {}),
            },
        }
        result = await ollama_client.chat(payload)
        message = result.get("message", {})
        return {
            "id": result.get("created_at", "chatcmpl"),
            "object": "chat.completion",
            "model": request.model,
            "choices": [{
                "index": 0,
                "message": {"role": message.get("role", "assistant"), "content": message.get("content", "")},
                "finish_reason": "stop",
            }],
        }

    async def completion(self, request: CompletionRequest) -> dict:
        if not await ollama_client.health():
            raise GatewayException("Ollama provider is unavailable", 503)
        payload = {
            "model": request.model,
            "prompt": request.prompt,
            "stream": False,
            "options": {
                "temperature": request.temperature,
                **({"num_predict": request.max_tokens} if request.max_tokens else {}),
            },
        }
        result = await ollama_client.generate(payload)
        return {
            "id": "cmpl",
            "object": "text_completion",
            "model": request.model,
            "choices": [{"index": 0, "text": result.get("response", ""), "finish_reason": "stop"}],
        }


llm = LLMService()
