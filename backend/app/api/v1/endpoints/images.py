from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel, Field

from app.modules.image.schemas import ImageGenerationRequest
from app.modules.image.service import image_service
from app.modules.jobs.manager import jobs

router = APIRouter()


class ImageEditRequest(BaseModel):
    model: str = "flux"
    prompt: str = Field(min_length=1)
    image_url: str = Field(min_length=1)
    strength: float = Field(default=0.75, ge=0, le=1)


async def complete_image_job(job_id: str, kind: str, payload: dict):
    jobs.complete(job_id, {
        "kind": kind,
        "status": "completed",
        "payload": payload,
        "message": "Request accepted. ComfyUI workflow execution is ready for integration.",
    })


@router.post("/images/generations", status_code=202)
async def generate_image(request: ImageGenerationRequest, background_tasks: BackgroundTasks):
    job, result = image_service.create_generation(request)
    background_tasks.add_task(
        complete_image_job,
        job.job_id,
        result["kind"],
        result["payload"],
    )
    return job


@router.post("/images/edits", status_code=202)
async def edit_image(request: ImageEditRequest, background_tasks: BackgroundTasks):
    job, result = image_service.create_edit(request.model_dump())
    background_tasks.add_task(
        complete_image_job,
        job.job_id,
        result["kind"],
        result["payload"],
    )
    return job


@router.get("/images/models")
async def list_image_models():
    from app.modules.models.service import models
    return {"object": "list", "data": models.list("image")}
