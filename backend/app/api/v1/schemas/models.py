from typing import Any

from pydantic import BaseModel, Field


class ModelInfo(BaseModel):
    id: str
    name: str
    type: str
    engine: str
    capabilities: list[str] = Field(default_factory=list)
    status: str = "available"
    configuration: dict[str, Any] = Field(default_factory=dict)
