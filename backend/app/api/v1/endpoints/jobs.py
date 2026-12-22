from fastapi import APIRouter

from app.modules.jobs.manager import jobs

router = APIRouter()


@router.get("/jobs")
async def list_jobs():
    return {"object": "list", "data": jobs.list()}


@router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    return jobs.get(job_id)


@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str):
    return jobs.delete(job_id)
