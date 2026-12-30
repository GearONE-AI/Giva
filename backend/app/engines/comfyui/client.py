import httpx
import secrets
from urllib.parse import urlparse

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

    async def submit_prompt(self, workflow: dict, client_id: str | None = None) -> str:
        body: dict = {"prompt": workflow}
        if client_id:
            body["client_id"] = client_id
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{self.base_url}/prompt",
                json=body,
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

    async def upload_image_url(self, image_url: str) -> str:
        parsed = urlparse(image_url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            raise ValueError("image_url must be an http or https URL")

        async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
            response = await client.get(image_url)
            response.raise_for_status()

        content_type = response.headers.get("content-type", "").split(";", 1)[0].lower()
        if content_type not in ("image/jpeg", "image/png", "image/webp"):
            raise RuntimeError(f"image_url returned unsupported content type: {content_type or 'unknown'}")
        if len(response.content) > 20 * 1024 * 1024:
            raise RuntimeError("image_url content exceeds the 20 MB upload limit")

        extension = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
        }[content_type]
        filename = f"giva-video-{secrets.token_hex(8)}.{extension}"

        async with httpx.AsyncClient(timeout=60) as client:
            upload = await client.post(
                f"{self.base_url}/upload/image",
                data={"overwrite": "true", "type": "input"},
                files={"image": (filename, response.content, content_type)},
            )
            upload.raise_for_status()
            payload = upload.json()

        uploaded_name = payload.get("name")
        if not uploaded_name:
            raise RuntimeError(f"ComfyUI did not return an uploaded image name: {payload}")
        return uploaded_name

    async def upload_image_bytes(
        self,
        content: bytes,
        filename: str,
        content_type: str,
    ) -> str:
        if content_type not in ("image/jpeg", "image/png", "image/webp"):
            raise RuntimeError(f"Unsupported image content type: {content_type or 'unknown'}")
        if len(content) > 20 * 1024 * 1024:
            raise RuntimeError("Uploaded image exceeds the 20 MB upload limit")

        extension = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
        }[content_type]
        safe_name = f"giva-image-{secrets.token_hex(8)}.{extension}"

        async with httpx.AsyncClient(timeout=60) as client:
            upload = await client.post(
                f"{self.base_url}/upload/image",
                data={"overwrite": "true", "type": "input"},
                files={"image": (safe_name, content, content_type)},
            )
            upload.raise_for_status()
            payload = upload.json()

        uploaded_name = payload.get("name")
        if not uploaded_name:
            raise RuntimeError(f"ComfyUI did not return an uploaded image name: {payload}")
        return uploaded_name


comfyui_client = ComfyUIClient()
