import mimetypes
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app.api.dependencies.supabase_auth import get_optional_user_id
from app.core.config import settings
from app.engines.comfyui.adapter import comfyui_adapter
from app.infrastructure.queue.manager import workflow_queue
from app.modules.image.schemas import ImageGenerationRequest
from app.modules.image.service import image_service
from app.modules.jobs.manager import jobs

router = APIRouter()


class ImageEditRequest(BaseModel):
    model: str = "minimax-h3-image"
    prompt: str = Field(min_length=1)
    image_url: str = Field(min_length=1)
    strength: float = Field(default=0.75, ge=0, le=1)


async def run_image_generation_job(job_id: str, payload: dict):
    await workflow_queue.run(
        lambda: comfyui_adapter.execute_image(job_id, ImageGenerationRequest(**payload))
    )


async def run_image_edit_job(
    job_id: str,
    payload: dict,
    image_bytes: bytes | None = None,
    image_filename: str | None = None,
    image_content_type: str | None = None,
):
    await workflow_queue.run(
        lambda: comfyui_adapter.execute_image_edit(
            job_id,
            payload,
            image_bytes=image_bytes,
            image_filename=image_filename,
            image_content_type=image_content_type,
        )
    )


@router.post("/images/generations", status_code=202)
async def generate_image(
    request: ImageGenerationRequest,
    background_tasks: BackgroundTasks,
    user_id: str | None = Depends(get_optional_user_id),
):
    job, result = image_service.create_generation(request)
    if user_id:
        jobs.set_owner(job.job_id, user_id)
    background_tasks.add_task(
        run_image_generation_job,
        job.job_id,
        result["payload"],
    )
    return job


@router.post("/images/edits", status_code=202)
async def edit_image(
    background_tasks: BackgroundTasks,
    prompt: str = Form(..., min_length=1),
    image: UploadFile | None = File(default=None),
    image_url: str | None = Form(default=None),
    width: int = Form(default=896, ge=64, le=4096),
    height: int = Form(default=1184, ge=64, le=4096),
    seed: int = Form(default=-1),
    steps: int = Form(default=6, ge=1, le=100),
    cfg: float = Form(default=1.0, ge=0.0, le=30.0),
    sampler_name: str = Form(default="euler"),
    scheduler: str = Form(default="simple"),
    denoise: float = Form(default=1.0, ge=0.0, le=1.0),
    user_id: str | None = Depends(get_optional_user_id),
):
    if image is None and not image_url:
        raise HTTPException(status_code=400, detail="Provide either an image file or image_url")

    image_bytes = await image.read() if image is not None else None
    payload = {
        "prompt": prompt,
        "image_url": image_url,
        "width": width,
        "height": height,
        "seed": seed,
        "steps": steps,
        "cfg": cfg,
        "sampler_name": sampler_name,
        "scheduler": scheduler,
        "denoise": denoise,
    }
    job, _ = image_service.create_edit({k: v for k, v in payload.items() if k != "image_url" or v})
    if user_id:
        jobs.set_owner(job.job_id, user_id)
    background_tasks.add_task(
        run_image_edit_job,
        job.job_id,
        payload,
        image_bytes,
        image.filename if image is not None else None,
        image.content_type if image is not None else None,
    )
    return job


@router.get("/images/models")
async def list_image_models():
    from app.modules.models.service import models
    return {"object": "list", "data": models.list("image")}


@router.get("/images/output/{job_id}")
async def get_image_output(job_id: str):
    job = jobs.get(job_id)
    if job.status != "COMPLETED":
        raise HTTPException(status_code=409, detail="Image generation is not completed")

    output_dir = Path(settings.storage_dir) / "generated" / "images"
    matches = sorted(output_dir.glob(f"{job_id}_*"))
    if not matches:
        raise HTTPException(status_code=404, detail="Generated image was not found")
    path = matches[-1]
    media_type, _ = mimetypes.guess_type(path.name)
    return FileResponse(path, media_type=media_type or "image/png")


@router.get("/images/{job_id}")
async def get_image_status(job_id: str):
    return jobs.get(job_id)
