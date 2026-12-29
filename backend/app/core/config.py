import os
from dataclasses import dataclass
from pathlib import Path


REPOSITORY_ROOT = Path(__file__).resolve().parents[3]


@dataclass(frozen=True)
class Settings:
    app_name: str = "Inference Gateway"
    backend_host: str = os.getenv("BACKEND_HOST", "127.0.0.1")
    backend_port: int = int(os.getenv("BACKEND_PORT", "8000"))
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
    comfyui_base_url: str = os.getenv("COMFYUI_BASE_URL", "http://127.0.0.1:8188")
    comfyui_workflow_dir: str = os.getenv(
        "COMFYUI_WORKFLOW_DIR",
        str(REPOSITORY_ROOT / "configs" / "workflows"),
    )
    storage_dir: str = os.getenv("STORAGE_DIR", str(REPOSITORY_ROOT / "storage"))
    api_key: str | None = os.getenv("API_KEY") or None
    supabase_url: str = os.getenv(
        "SUPABASE_URL", "https://fbkcyvzxcnhoayzkylek.supabase.co"
    ).rstrip("/")
    supabase_anon_key: str = os.getenv("SUPABASE_ANON_KEY") or os.getenv(
        "SUPABASE_PUBLISHABLE_KEY", ""
    )
    supabase_service_role_key: str | None = (
        os.getenv("SUPABASE_SERVICE_ROLE_KEY") or None
    )
    cors_origins: tuple[str, ...] = tuple(
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "*").split(",")
        if origin.strip()
    )


settings = Settings()
