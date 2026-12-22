import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.core.exceptions import GatewayException
from app.engines.ollama.client import ollama_client
from app.modules.llm.schemas import CompletionRequest
from app.modules.llm.service import llm

router = APIRouter()


@router.post("/completions")
async def text_completion(request: CompletionRequest):
    if not request.stream:
        return await llm.completion(request)
    if not await ollama_client.health():
        raise GatewayException("Ollama provider is unavailable", 503)

    payload = {
        "model": request.model,
        "prompt": request.prompt,
        "stream": True,
        "options": {
            "temperature": request.temperature,
            **({"num_predict": request.max_tokens} if request.max_tokens else {}),
        },
    }

    async def chunks():
        async for line in ollama_client.generate_stream(payload):
            data = json.loads(line)
            if data.get("response"):
                yield f"data: {json.dumps({'choices': [{'text': data['response']}]})}\n\n"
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
