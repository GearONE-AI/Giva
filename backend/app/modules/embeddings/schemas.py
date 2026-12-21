from pydantic import BaseModel, Field


class EmbeddingRequest(BaseModel):
    model: str = "default"
    input: str | list[str] = Field(min_length=1)
