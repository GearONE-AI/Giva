"""ComfyUI engine adapter."""

import asyncio
from datetime import datetime, timezone
import json
from pathlib import Path

from app.core.config import settings
from app.engines.comfyui.client import ComfyUIClient
from app.engines.comfyui.mapper import (
    map_image_edit_request,
    map_image_request,
    map_video_reference_request,
    map_video_request,
)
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

    def _start_job(self, job_id: str, job_type: str, stage: str) -> tuple[datetime, int, float]:
        started_at = datetime.now(timezone.utc)
        estimated = jobs.estimate_duration(job_type)
        jobs.update_progress(
            job_id,
            status="PROCESSING",
            job_type=job_type,
            started_at=started_at,
            estimated_seconds=estimated,
            eta_seconds=estimated,
            progress=4,
            stage=stage,
        )
        return started_at, estimated, asyncio.get_running_loop().time()

    def _update_poll_progress(self, job_id: str, start_mono: float, estimated: int) -> None:
        elapsed = max(0.0, asyncio.get_running_loop().time() - start_mono)
        ratio = elapsed / max(estimated, 1)
        # Smooth curve that approaches 92% without falsely completing before ComfyUI returns output.
        if ratio <= 0.9:
            progress = 12 + int(ratio * 80)
        else:
            overflow = min(1.0, (ratio - 0.9) / 1.5)
            progress = 84 + int(overflow * 8)
        eta = max(0, int(round(estimated - elapsed)))
        stage = "Rendering on GearONE GPU" if progress < 86 else "Finalizing output"
        jobs.update_progress(job_id, progress=progress, eta_seconds=eta, stage=stage)

    async def execute_video(
        self,
        job_id: str,
        request: VideoGenerationRequest,
        timeout_seconds: int = 1800,
    ) -> dict:
        _, estimated, start_mono = self._start_job(job_id, "video-generation", "Preparing video workflow")
        try:
            workflow = self.load_workflow("video/minimax-h3-image-to-video.json")
            first_frame_filename = None
            if request.image_url:
                jobs.update_progress(job_id, progress=8, stage="Uploading start frame")
                first_frame_filename = await self.client.upload_image_url(request.image_url)
            mapped = map_video_request(workflow, request, first_frame_filename)
            jobs.update_progress(job_id, progress=12, stage="Submitting to GearONE GPU")
            prompt_id = await self.client.submit_prompt(mapped)

            deadline = asyncio.get_running_loop().time() + timeout_seconds
            while asyncio.get_running_loop().time() < deadline:
                self._update_poll_progress(job_id, start_mono, estimated)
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
                        jobs.update_progress(job_id, progress=96, eta_seconds=2, stage="Saving video output")
                        return await self._save_output(job_id, prompt_id, output, prompt=request.prompt)
                await asyncio.sleep(2)

            raise TimeoutError(f"ComfyUI job timed out after {timeout_seconds} seconds")
        except Exception as exc:
            message = str(exc)
            jobs.fail(job_id, message)
            return {"kind": "video-generation", "status": "failed", "error": message}

    async def execute_video_reference(
        self,
        job_id: str,
        payload: dict,
        image_bytes: bytes | None = None,
        image_filename: str | None = None,
        image_content_type: str | None = None,
        timeout_seconds: int = 1800,
    ) -> dict:
        _, estimated, start_mono = self._start_job(job_id, "video-reference", "Preparing reference video workflow")
        try:
            workflow = self.load_workflow("video/minimax-h3-reference-to-video.json")
            jobs.update_progress(job_id, progress=8, stage="Uploading reference image")
            if image_bytes is not None:
                ref_name = await self.client.upload_image_bytes(
                    image_bytes,
                    image_filename or "reference.png",
                    image_content_type or "image/png",
                )
            elif payload.get("image_url"):
                ref_name = await self.client.upload_image_url(payload["image_url"])
            else:
                raise ValueError("Either an uploaded image file or image_url is required")

            mapped = map_video_reference_request(workflow, payload, ref_name)
            jobs.update_progress(job_id, progress=12, stage="Submitting to GearONE GPU")
            prompt_id = await self.client.submit_prompt(mapped)

            deadline = asyncio.get_running_loop().time() + timeout_seconds
            while asyncio.get_running_loop().time() < deadline:
                self._update_poll_progress(job_id, start_mono, estimated)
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
                        jobs.update_progress(job_id, progress=96, eta_seconds=2, stage="Saving video output")
                        return await self._save_output(job_id, prompt_id, output, prompt=payload.get("prompt"))
                await asyncio.sleep(2)

            raise TimeoutError(f"ComfyUI job timed out after {timeout_seconds} seconds")
        except Exception as exc:
            message = str(exc)
            jobs.fail(job_id, message)
            return {"kind": "video-reference", "status": "failed", "error": message}

    @staticmethod
    def _find_video_output(outputs: dict) -> dict | None:
        for node_output in outputs.values():
            for key in ("videos", "gifs", "images"):
                items = node_output.get(key)
                if items:
                    return items[0]
        return None

    async def _save_output(
        self,
        job_id: str,
        prompt_id: str,
        output: dict,
        prompt: str | None = None,
    ) -> dict:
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
        if prompt:
            result["prompt"] = prompt
        jobs.complete(job_id, result)
        return result

    async def execute_image(
        self,
        job_id: str,
        request: ImageGenerationRequest,
        timeout_seconds: int = 600,
    ) -> dict:
        _, estimated, start_mono = self._start_job(job_id, "image-generation", "Preparing image workflow")
        try:
            workflow = self.load_workflow("image/minimax-h3-image.json")
            mapped = map_image_request(workflow, request)
            jobs.update_progress(job_id, progress=12, stage="Submitting to GearONE GPU")
            prompt_id = await self.client.submit_prompt(mapped)

            deadline = asyncio.get_running_loop().time() + timeout_seconds
            while asyncio.get_running_loop().time() < deadline:
                self._update_poll_progress(job_id, start_mono, estimated)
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
                        jobs.update_progress(job_id, progress=96, eta_seconds=1, stage="Saving image output")
                        return await self._save_image_output(job_id, prompt_id, output, prompt=request.prompt)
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

    async def _save_image_output(
        self,
        job_id: str,
        prompt_id: str,
        output: dict,
        prompt: str | None = None,
    ) -> dict:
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
        if prompt:
            result["prompt"] = prompt
        jobs.complete(job_id, result)
        return result

    async def execute_image_edit(
        self,
        job_id: str,
        payload: dict,
        image_bytes: bytes | None = None,
        image_filename: str | None = None,
        image_content_type: str | None = None,
        timeout_seconds: int = 600,
    ) -> dict:
        _, estimated, start_mono = self._start_job(job_id, "image-edit", "Preparing edit workflow")
        try:
            workflow = self.load_workflow("image/minimax-h3-image-edit.json")
            jobs.update_progress(job_id, progress=8, stage="Uploading reference image")
            if image_bytes is not None:
                ref_name = await self.client.upload_image_bytes(
                    image_bytes,
                    image_filename or "reference.png",
                    image_content_type or "image/png",
                )
            elif payload.get("image_url"):
                ref_name = await self.client.upload_image_url(payload["image_url"])
            else:
                raise ValueError("Either an uploaded image file or image_url is required")

            mapped = map_image_edit_request(workflow, payload, ref_name)
            jobs.update_progress(job_id, progress=12, stage="Submitting to GearONE GPU")
            prompt_id = await self.client.submit_prompt(mapped)

            deadline = asyncio.get_running_loop().time() + timeout_seconds
            while asyncio.get_running_loop().time() < deadline:
                self._update_poll_progress(job_id, start_mono, estimated)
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
                        jobs.update_progress(job_id, progress=96, eta_seconds=1, stage="Saving edited image")
                        return await self._save_image_output(job_id, prompt_id, output, prompt=payload.get("prompt"))
                await asyncio.sleep(2)

            raise TimeoutError(f"ComfyUI job timed out after {timeout_seconds} seconds")
        except Exception as exc:
            message = str(exc)
            jobs.fail(job_id, message)
            return {"kind": "image-edit", "status": "failed", "error": message}


comfyui_adapter = ComfyUIAdapter()
