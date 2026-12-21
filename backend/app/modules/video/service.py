from app.modules.jobs.manager import jobs
from app.modules.video.schemas import VideoGenerationRequest


class VideoService:
    def create_generation(self, request: VideoGenerationRequest):
        job = jobs.create()
        return job, {
            "kind": "video-generation",
            "payload": request.model_dump(),
        }


video_service = VideoService()
