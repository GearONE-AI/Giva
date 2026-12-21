from pydantic import BaseModel, Field


class ImageGenerationRequest(BaseModel):
    model: str = "flux"
    prompt: str = Field(min_length=1)
    negative_prompt: str | None = None
    width: int = Field(default=1024, ge=64, le=4096)
    height: int = Field(default=1024, ge=64, le=4096)
    seed: int = -1
