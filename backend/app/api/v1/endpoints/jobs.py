from fastapi import APIRouter, Depends, HTTPException, status

from app.api.dependencies.supabase_auth import get_optional_user_id
from app.modules.jobs.manager import jobs

router = APIRouter()


@router.get("/jobs")
async def list_jobs(user_id: str | None = Depends(get_optional_user_id)):
    return {"object": "list", "data": jobs.list(user_id=user_id)}


@router.get("/jobs/{job_id}")
async def get_job(job_id: str, user_id: str | None = Depends(get_optional_user_id)):
    job = jobs.get(job_id)
    if user_id is not None and job.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Job '{job_id}' was not found")
    return job


@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str, user_id: str | None = Depends(get_optional_user_id)):
    job = jobs.get(job_id)
    if user_id is not None and job.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Job '{job_id}' was not found")
    return jobs.delete(job_id)
