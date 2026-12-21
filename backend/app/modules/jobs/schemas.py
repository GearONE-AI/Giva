from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel


JobStatus = Literal["QUEUED", "VALIDATING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED"]


class Job(BaseModel):
    job_id: str
    status: JobStatus = "QUEUED"
    created_at: datetime
    completed_at: datetime | None = None
    result: dict[str, Any] | None = None
    error: str | None = None
