"""ComfyUI engine adapter."""

import asyncio
import json
from pathlib import Path

from app.core.config import settings
from app.engines.comfyui.client import ComfyUIClient
from app.engines.comfyui.mapper import map_image_request, map_video_request
from app.modules.image.schemas import ImageGenerationRequest
from app.modules.jobs.manager import jobs
from app.modules.video.schemas import VideoGenerationRequest


class ComfyUIAdapter:
    def __init__(self, client: ComfyUIClient | None = None):
        self.client = client or ComfyUIClient()

    def load_workflow(self, relative_path: str) -> dict:
        base = Path(settings.comfyui_workflow_dir)
        workflow_path = base / relative_path
        with workflow_path.open("r", encoding="utf-8") as workflow_file:
            return json.load(workflow_file)

    async def execute_video(
        self,
        job_id: str,
        request: VideoGenerationRequest,
        timeout_seconds: int = 1800,
    ) -> dict:
        jobs.update_status(job_id, "PROCESSING")
        try:
            workflow = self.load_workflow("video/minimax-h3-image-to-video.json")
            first_frame_filename = None
            if request.image_url:
                first_frame_filename = await self.client.upload_image_url(request.image_url)
            mapped = map_video_request(workflow, request, first_frame_filename)
            prompt_id = await self.client.submit_prompt(mapped)

            deadline = asyncio.get_running_loop().time() + timeout_seconds
            while asyncio.get_running_loop().time() < deadline:
                history = await self.client.get_history(prompt_id)
                entry = history.get(prompt_id)
                if entry:
                    if entry.get("status", {}).get("status_str") == "error":
                        messages = entry["status"].get("messages", [])
                        raise RuntimeError(f"ComfyUI execution failed: {messages}")
                    if entry.get("outputs"):
                        output = self._find_video_output(entry["outputs"])
                        if not output:
                            raise RuntimeError("ComfyUI completed without a video output")
                        return await self._save_output(job_id, prompt_id, output)
                await asyncio.sleep(2)

            raise TimeoutError(f"ComfyUI job timed out after {timeout_seconds} seconds")
        except Exception as exc:
            message = str(exc)
            jobs.fail(job_id, message)
            return {"kind": "video-generation", "status": "failed", "error": message}

    @staticmethod
    def _find_video_output(outputs: dict) -> dict | None:
        for node_output in outputs.values():
            for key in ("videos", "gifs", "images"):
                items = node_output.get(key)
                if items:
                    return items[0]
        return None

    async def _save_output(self, job_id: str, prompt_id: str, output: dict) -> dict:
        content = await self.client.download_output(output)
        output_dir = Path(settings.storage_dir) / "generated" / "videos"
        output_dir.mkdir(parents=True, exist_ok=True)
        filename = f"{job_id}_{Path(output['filename']).name}"
        (output_dir / filename).write_bytes(content)

        result = {
            "kind": "video-generation",
            "status": "completed",
            "output": f"/api/v1/videos/output/{job_id}",
            "prompt_id": prompt_id,
        }
        jobs.complete(job_id, result)
        return result

    async def execute_image(
        self,
        job_id: str,
        request: ImageGenerationRequest,
        timeout_seconds: int = 600,
    ) -> dict:
        jobs.update_status(job_id, "PROCESSING")
        try:
            workflow = self.load_workflow("image/minimax-h3-image.json")
            mapped = map_image_request(workflow, request)
            prompt_id = await self.client.submit_prompt(mapped)

            deadline = asyncio.get_running_loop().time() + timeout_seconds
            while asyncio.get_running_loop().time() < deadline:
                history = await self.client.get_history(prompt_id)
                entry = history.get(prompt_id)
                if entry:
                    if entry.get("status", {}).get("status_str") == "error":
                        messages = entry["status"].get("messages", [])
                        raise RuntimeError(f"ComfyUI execution failed: {messages}")
                    if entry.get("outputs"):
                        output = self._find_image_output(entry["outputs"])
                        if not output:
                            raise RuntimeError("ComfyUI completed without an image output")
                        return await self._save_image_output(job_id, prompt_id, output)
                await asyncio.sleep(2)

            raise TimeoutError(f"ComfyUI job timed out after {timeout_seconds} seconds")
        except Exception as exc:
            message = str(exc)
            jobs.fail(job_id, message)
            return {"kind": "image-generation", "status": "failed", "error": message}

    @staticmethod
    def _find_image_output(outputs: dict) -> dict | None:
        for node_output in outputs.values():
            items = node_output.get("images")
            if items:
                return items[0]
        return None

    async def _save_image_output(self, job_id: str, prompt_id: str, output: dict) -> dict:
        content = await self.client.download_output(output)
        output_dir = Path(settings.storage_dir) / "generated" / "images"
        output_dir.mkdir(parents=True, exist_ok=True)
        filename = f"{job_id}_{Path(output['filename']).name}"
        (output_dir / filename).write_bytes(content)

        result = {
            "kind": "image-generation",
            "status": "completed",
            "output": f"/api/v1/images/output/{job_id}",
            "prompt_id": prompt_id,
        }
        jobs.complete(job_id, result)
        return result


comfyui_adapter = ComfyUIAdapter()
