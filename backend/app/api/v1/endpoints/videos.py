from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pathlib import Path

from app.api.dependencies.supabase_auth import get_optional_user_id
from app.core.config import settings
from app.engines.comfyui.adapter import comfyui_adapter
from app.infrastructure.queue.manager import workflow_queue
from app.modules.jobs.manager import jobs
from app.modules.video.service import video_service
from app.modules.video.schemas import VideoGenerationRequest

router = APIRouter()


async def complete_video_job(job_id: str, payload: dict):
    await workflow_queue.run(
        lambda: comfyui_adapter.execute_video(job_id, VideoGenerationRequest(**payload))
    )


async def complete_video_reference_job(
    job_id: str,
    payload: dict,
    image_bytes: bytes | None = None,
    image_filename: str | None = None,
    image_content_type: str | None = None,
):
    await workflow_queue.run(
        lambda: comfyui_adapter.execute_video_reference(
            job_id,
            payload,
            image_bytes=image_bytes,
            image_filename=image_filename,
            image_content_type=image_content_type,
        )
    )


@router.post("/videos/generations", status_code=202)
async def generate_video(
    request: VideoGenerationRequest,
    background_tasks: BackgroundTasks,
    user_id: str | None = Depends(get_optional_user_id),
):
    job, result = video_service.create_generation(request)
    if user_id:
        jobs.set_owner(job.job_id, user_id)
    background_tasks.add_task(
        complete_video_job,
        job.job_id,
        result["payload"],
    )
    return job


@router.post("/videos/reference", status_code=202)
async def generate_video_from_reference(
    background_tasks: BackgroundTasks,
    prompt: str = Form(..., min_length=1),
    image: UploadFile | None = File(default=None),
    image_url: str | None = Form(default=None),
    duration: int = Form(default=5, ge=1, le=120),
    width: int = Form(default=864, ge=64, le=4096),
    height: int = Form(default=480, ge=64, le=4096),
    seed: int = Form(default=-1),
    steps: int = Form(default=20, ge=1, le=100),
    user_id: str | None = Depends(get_optional_user_id),
):
    if image is None and not image_url:
        raise HTTPException(status_code=400, detail="Provide either an image file or image_url")

    image_bytes = await image.read() if image is not None else None
    payload = {
        "prompt": prompt,
        "image_url": image_url,
        "duration": duration,
        "width": width,
        "height": height,
        "seed": seed,
        "steps": steps,
    }
    job = jobs.create(user_id=user_id)
    background_tasks.add_task(
        complete_video_reference_job,
        job.job_id,
        payload,
        image_bytes,
        image.filename if image is not None else None,
        image.content_type if image is not None else None,
    )
    return job


@router.get("/videos/models")
async def list_video_models():
    from app.modules.models.service import models
    return {"object": "list", "data": models.list("video")}


@router.get("/videos/output/{job_id}")
async def get_video_output(job_id: str):
    job = jobs.get(job_id)
    if job.status != "COMPLETED":
        from fastapi import HTTPException
        raise HTTPException(status_code=409, detail="Video generation is not completed")

    output_dir = Path(settings.storage_dir) / "generated" / "videos"
    matches = sorted(output_dir.glob(f"{job_id}_*"))
    if not matches:
        raise HTTPException(status_code=404, detail="Generated video was not found")
    return FileResponse(matches[-1], media_type="video/mp4")


@router.get("/videos/{job_id}")
async def get_video_status(job_id: str):
    return jobs.get(job_id)
