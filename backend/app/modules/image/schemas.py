from pydantic import BaseModel, Field


class ImageGenerationRequest(BaseModel):
    model: str = "minimax-h3-image"
    prompt: str = Field(min_length=1)
    negative_prompt: str | None = None
    width: int = Field(default=1024, ge=64, le=4096)
    height: int = Field(default=1024, ge=64, le=4096)
    seed: int = -1
    steps: int = Field(default=6, ge=1, le=100)
    cfg: float = Field(default=1.0, ge=0.0, le=30.0)
    sampler_name: str = "euler"
    scheduler: str = "simple"
    denoise: float = Field(default=1.0, ge=0.0, le=1.0)
    unet_name: str | None = None
    clip_name: str | None = None
    vae_name: str | None = None

