from app.modules.image.schemas import ImageGenerationRequest
from app.modules.jobs.manager import jobs


class ImageService:
    def create_generation(self, request: ImageGenerationRequest):
        job = jobs.create()
        return job, {
            "kind": "image-generation",
            "payload": request.model_dump(),
        }

    def create_edit(self, payload: dict):
        job = jobs.create()
        return job, {
            "kind": "image-edit",
            "payload": payload,
        }


image_service = ImageService()
