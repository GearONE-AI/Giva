from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel


JobStatus = Literal["QUEUED", "VALIDATING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED"]


class Job(BaseModel):
    job_id: str
    user_id: str | None = None
    status: JobStatus = "QUEUED"
    created_at: datetime
    started_at: datetime | None = None
    completed_at: datetime | None = None
    job_type: str | None = None
    progress: int | None = None
    stage: str | None = None
    estimated_seconds: int | None = None
    eta_seconds: int | None = None
    result: dict[str, Any] | None = None
    error: str | None = None
