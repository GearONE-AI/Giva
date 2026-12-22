import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.core.exceptions import GatewayException
from app.engines.ollama.client import ollama_client
from app.modules.llm.schemas import ChatCompletionRequest
from app.modules.llm.service import llm

router = APIRouter()


@router.post("/chat/completions")
async def chat_completion(request: ChatCompletionRequest):
    if not request.stream:
        return await llm.chat(request)
    if not await ollama_client.health():
        raise GatewayException("Ollama provider is unavailable", 503)

    payload = {
        "model": request.model,
        "messages": [message.model_dump() for message in request.messages],
        "stream": True,
        "options": {
            "temperature": request.temperature,
            **({"num_predict": request.max_tokens} if request.max_tokens else {}),
        },
    }

    async def chunks():
        async for line in ollama_client.chat_stream(payload):
            data = json.loads(line)
            message = data.get("message", {})
            content = message.get("content", "")
            if content:
                yield f"data: {json.dumps({'choices': [{'delta': {'content': content}}]})}\n\n"
            if data.get("done"):
                yield "data: [DONE]\n\n"

    return StreamingResponse(
        chunks(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
