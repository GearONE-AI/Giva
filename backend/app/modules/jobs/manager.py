from datetime import datetime, timezone
import json
from pathlib import Path
from threading import Lock
from uuid import uuid4

from app.core.exceptions import NotFoundException
from app.modules.jobs.schemas import Job
from app.core.config import settings


class JobManager:
    def __init__(self):
        self._jobs: dict[str, Job] = {}
        self._lock = Lock()
        self._state_path = Path(settings.storage_dir) / "jobs.json"
        self._load()

    def _load(self) -> None:
        self._state_path.parent.mkdir(parents=True, exist_ok=True)
        if not self._state_path.exists():
            self._discover_existing_video_jobs()
            return
        try:
            state = json.loads(self._state_path.read_text(encoding="utf-8"))
            self._jobs = {
                job_id: Job.model_validate(job)
                for job_id, job in state.items()
            }
        except (json.JSONDecodeError, OSError, ValueError):
            self._jobs = {}
        self._discover_existing_video_jobs()

    def _save(self) -> None:
        self._state_path.parent.mkdir(parents=True, exist_ok=True)
        state = {
            job_id: job.model_dump(mode="json")
            for job_id, job in self._jobs.items()
        }
        self._state_path.write_text(
            json.dumps(state, ensure_ascii=False),
            encoding="utf-8",
        )

    def _discover_existing_video_jobs(self) -> None:
        video_dir = self._state_path.parent / "generated" / "videos"
        if not video_dir.exists():
            return
        for video_path in sorted(video_dir.glob("job_*_video_*.mp4"), reverse=True):
            filename = video_path.stem
            job_id = filename.split("_video_", 1)[0]
            if job_id in self._jobs:
                continue
            self._jobs[job_id] = Job(
                job_id=job_id,
                status="COMPLETED",
                created_at=datetime.fromtimestamp(video_path.stat().st_mtime, tz=timezone.utc),
                completed_at=datetime.fromtimestamp(video_path.stat().st_mtime, tz=timezone.utc),
                result={
                    "kind": "video-generation",
                    "status": "completed",
                    "output": f"/api/v1/videos/output/{job_id}",
                },
            )
        self._save()

    def create(self, result: dict | None = None) -> Job:
        job = Job(
            job_id=f"job_{uuid4().hex}",
            status="QUEUED",
            created_at=datetime.now(timezone.utc),
            result=result,
        )
        with self._lock:
            self._jobs[job.job_id] = job
        self._save()
        return job

    def get(self, job_id: str) -> Job:
        with self._lock:
            job = self._jobs.get(job_id)
        if job is None:
            raise NotFoundException(f"Job '{job_id}' was not found")
        return job

    def list(self) -> list[Job]:
        with self._lock:
            return sorted(
                self._jobs.values(),
                key=lambda job: job.created_at,
                reverse=True,
            )

    def cancel(self, job_id: str) -> Job:
        job = self.get(job_id)
        if job.status in {"COMPLETED", "FAILED"}:
            return job
        job.status = "CANCELLED"
        job.completed_at = datetime.now(timezone.utc)
        self._save()
        return job

    def complete(self, job_id: str, result: dict) -> Job:
        job = self.get(job_id)
        job.status = "COMPLETED"
        job.completed_at = datetime.now(timezone.utc)
        job.result = result
        self._save()
        return job

    def update_status(self, job_id: str, status: str) -> Job:
        job = self.get(job_id)
        job.status = status
        self._save()
        return job

    def fail(self, job_id: str, error: str) -> Job:
        job = self.get(job_id)
        job.status = "FAILED"
        job.completed_at = datetime.now(timezone.utc)
        job.error = error
        self._save()
        return job


jobs = JobManager()
