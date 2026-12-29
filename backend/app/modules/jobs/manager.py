from datetime import datetime, timezone
import json
from pathlib import Path
from threading import Lock
from uuid import uuid4

from app.core.exceptions import NotFoundException
from app.modules.jobs.schemas import Job
from app.core.config import settings


DEFAULT_ESTIMATED_SECONDS: dict[str, int] = {
    "image-generation": 35,
    "image-edit": 45,
    "video-generation": 180,
}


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

    def create(self, result: dict | None = None, user_id: str | None = None) -> Job:
        job = Job(
            job_id=f"job_{uuid4().hex}",
            user_id=user_id,
            status="QUEUED",
            created_at=datetime.now(timezone.utc),
            result=result,
        )
        with self._lock:
            self._jobs[job.job_id] = job
        self._save()
        return job

    def set_owner(self, job_id: str, user_id: str | None) -> Job:
        job = self.get(job_id)
        if user_id:
            job.user_id = user_id
            self._save()
        return job

    def get(self, job_id: str) -> Job:
        with self._lock:
            job = self._jobs.get(job_id)
        if job is None:
            raise NotFoundException(f"Job '{job_id}' was not found")
        return job

    def list(self, user_id: str | None = None) -> list[Job]:
        with self._lock:
            items = self._jobs.values()
            if user_id is not None:
                items = [job for job in items if job.user_id == user_id]
            return sorted(
                items,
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

    def delete(self, job_id: str) -> dict:
        with self._lock:
            if job_id not in self._jobs:
                raise NotFoundException(f"Job '{job_id}' was not found")
            del self._jobs[job_id]

        files_removed = 0
        generated_dir = self._state_path.parent / "generated"
        for subdir in ("images", "videos"):
            target_dir = generated_dir / subdir
            if not target_dir.exists():
                continue
            for file_path in target_dir.glob(f"{job_id}_*"):
                if file_path.is_file():
                    file_path.unlink(missing_ok=True)
                    files_removed += 1

        self._save()
        return {"deleted": True, "job_id": job_id, "files_removed": files_removed}

    def estimate_duration(self, job_type: str) -> int:
        with self._lock:
            samples: list[float] = []
            for job in self._jobs.values():
                if (
                    job.status == "COMPLETED"
                    and job.job_type == job_type
                    and job.started_at is not None
                    and job.completed_at is not None
                ):
                    duration = (job.completed_at - job.started_at).total_seconds()
                    if 2 <= duration <= 3600:
                        samples.append(duration)
        if samples:
            recent = samples[-10:]
            return max(5, int(round(sum(recent) / len(recent))))
        return DEFAULT_ESTIMATED_SECONDS.get(job_type, 45)

    def complete(self, job_id: str, result: dict) -> Job:
        job = self.get(job_id)
        job.status = "COMPLETED"
        job.completed_at = datetime.now(timezone.utc)
        job.progress = 100
        job.eta_seconds = 0
        job.stage = "Completed"
        job.result = result
        self._save()
        return job

    def update_status(self, job_id: str, status: str) -> Job:
        job = self.get(job_id)
        job.status = status
        self._save()
        return job

    def update_progress(
        self,
        job_id: str,
        *,
        status: str | None = None,
        progress: int | None = None,
        stage: str | None = None,
        estimated_seconds: int | None = None,
        eta_seconds: int | None = None,
        started_at: datetime | None = None,
        job_type: str | None = None,
    ) -> Job:
        job = self.get(job_id)
        if status is not None:
            job.status = status
        if progress is not None:
            job.progress = max(0, min(100, int(progress)))
        if stage is not None:
            job.stage = stage
        if estimated_seconds is not None:
            job.estimated_seconds = max(1, int(estimated_seconds))
        if eta_seconds is not None:
            job.eta_seconds = max(0, int(eta_seconds))
        if started_at is not None:
            job.started_at = started_at
        if job_type is not None:
            job.job_type = job_type
        self._save()
        return job

    def fail(self, job_id: str, error: str) -> Job:
        job = self.get(job_id)
        job.status = "FAILED"
        job.completed_at = datetime.now(timezone.utc)
        job.eta_seconds = None
        job.stage = "Failed"
        job.error = error
        self._save()
        return job


jobs = JobManager()
