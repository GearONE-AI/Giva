from typing import Any

from pydantic import BaseModel, Field


class RegisteredModel(BaseModel):
    id: str
    name: str
    type: str
    engine: str
    version: str | None = None
    capabilities: list[str] = Field(default_factory=list)
    status: str = "available"
    configuration: dict[str, Any] = Field(default_factory=dict)
