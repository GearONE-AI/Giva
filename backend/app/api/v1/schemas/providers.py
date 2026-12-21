from pydantic import BaseModel


class ProviderInfo(BaseModel):
    id: str
    name: str
    engine: str
    base_url: str
    status: str = "unknown"
