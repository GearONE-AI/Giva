from app.modules.jobs.manager import JobManager


def test_job_lifecycle():
    manager = JobManager()
    job = manager.create()

    assert job.status == "QUEUED"
    assert manager.get(job.job_id).job_id == job.job_id

    completed = manager.complete(job.job_id, {"output": "ok"})
    assert completed.status == "COMPLETED"
    assert completed.result == {"output": "ok"}


def test_job_failure():
    manager = JobManager()
    job = manager.create()

    failed = manager.fail(job.job_id, "ComfyUI unavailable")

    assert failed.status == "FAILED"
    assert failed.error == "ComfyUI unavailable"
