from fastapi import APIRouter, BackgroundTasks
from fastapi.responses import FileResponse
from pathlib import Path

from app.core.config import settings
from app.engines.comfyui.adapter import comfyui_adapter
from app.modules.jobs.manager import jobs
from app.modules.video.service import video_service
from app.modules.video.schemas import VideoGenerationRequest

router = APIRouter()


async def complete_video_job(job_id: str, payload: dict):
    await comfyui_adapter.execute_video(job_id, VideoGenerationRequest(**payload))


@router.post("/videos/generations", status_code=202)
async def generate_video(request: VideoGenerationRequest, background_tasks: BackgroundTasks):
    job, result = video_service.create_generation(request)
    background_tasks.add_task(
        complete_video_job,
        job.job_id,
        result["payload"],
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
