from pydantic import BaseModel, Field


class VideoGenerationRequest(BaseModel):
    model: str = "default"
    prompt: str = Field(min_length=1)
    duration: int = Field(default=5, ge=1, le=120)
    width: int = Field(default=1280, ge=64, le=4096)
    height: int = Field(default=720, ge=64, le=4096)
    image_url: str | None = None
    seed: int = -1
    steps: int = Field(default=20, ge=1, le=100)
