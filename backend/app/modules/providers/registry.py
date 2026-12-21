from pydantic import BaseModel


class Provider(BaseModel):
    id: str
    name: str
    engine: str
    base_url: str
    status: str = "unknown"
