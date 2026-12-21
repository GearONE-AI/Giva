import httpx

from app.core.config import settings


class ComfyUIClient:
    def __init__(self, base_url: str | None = None):
        self.base_url = (base_url or settings.comfyui_base_url).rstrip("/")

    async def health(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=3) as client:
                response = await client.get(f"{self.base_url}/system_stats")
                return response.is_success
        except httpx.HTTPError:
            return False

    async def submit_prompt(self, workflow: dict) -> str:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{self.base_url}/prompt",
                json={"prompt": workflow},
            )
            response.raise_for_status()
            payload = response.json()
        prompt_id = payload.get("prompt_id")
        if not prompt_id:
            raise RuntimeError(f"ComfyUI did not return a prompt_id: {payload}")
        return prompt_id

    async def get_history(self, prompt_id: str) -> dict:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(f"{self.base_url}/history/{prompt_id}")
            response.raise_for_status()
            return response.json()

    async def download_output(self, output: dict) -> bytes:
        async with httpx.AsyncClient(timeout=300) as client:
            response = await client.get(
                f"{self.base_url}/view",
                params={
                    "filename": output["filename"],
                    "subfolder": output.get("subfolder", ""),
                    "type": output.get("type", "output"),
                },
            )
            response.raise_for_status()
            return response.content


comfyui_client = ComfyUIClient()
