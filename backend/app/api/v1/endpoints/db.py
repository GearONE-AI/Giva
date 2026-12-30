import hashlib
import secrets
from typing import Any

import httpx
from fastapi import APIRouter, Header, HTTPException, Query, status
from pydantic import BaseModel, Field

from app.core.config import settings

router = APIRouter(prefix="/db", tags=["database"])


def _extract_bearer(authorization: str | None) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header.",
        )
    return authorization.split(" ", 1)[1].strip()


def _rest_headers(access_token: str, *, prefer: str | None = None) -> dict[str, str]:
    api_key = settings.supabase_anon_key
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase is not configured on the backend. Set SUPABASE_ANON_KEY.",
        )
    headers = {
        "apikey": api_key,
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


def _extract_error(response: httpx.Response) -> str:
    try:
        payload = response.json()
        if isinstance(payload, dict):
            return (
                payload.get("message")
                or payload.get("details")
                or payload.get("hint")
                or payload.get("error")
                or f"Database request failed ({response.status_code})"
            )
    except ValueError:
        pass
    return response.text or f"Database request failed ({response.status_code})"


async def _supabase_rest(
    method: str,
    table: str,
    access_token: str,
    *,
    params: dict[str, str] | None = None,
    json: Any = None,
    prefer: str | None = None,
) -> Any:
    url = f"{settings.supabase_url}/rest/v1/{table}"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.request(
                method,
                url,
                headers=_rest_headers(access_token, prefer=prefer),
                params=params,
                json=json,
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to reach Supabase: {exc}",
        ) from exc

    if response.status_code >= 400:
        raise HTTPException(
            status_code=response.status_code,
            detail=_extract_error(response),
        )

    if response.status_code == 204 or not response.content:
        return None
    return response.json()


async def _get_current_user_id(access_token: str) -> str:
    url = f"{settings.supabase_url}/auth/v1/user"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(url, headers=_rest_headers(access_token))
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to verify user with Supabase: {exc}",
        ) from exc

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
        )
    user = response.json()
    user_id = user.get("id")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not resolve user ID from token.",
        )
    return user_id


# ---------- Schemas ----------

class ProfileUpdate(BaseModel):
    full_name: str | None = None
    avatar_url: str | None = None


class UserSettingsUpdate(BaseModel):
    default_chat_model: str | None = None
    default_image_model: str | None = None
    default_video_model: str | None = None
    preferences: dict[str, Any] | None = None


class ApiKeyCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)


class ConversationCreate(BaseModel):
    title: str = "New chat"
    model: str | None = None


class MessageCreate(BaseModel):
    role: str = Field(..., pattern="^(system|user|assistant)$")
    content: str = Field(..., min_length=1)


class JobCreate(BaseModel):
    id: str = Field(..., min_length=1)
    job_type: str = Field(..., min_length=1)
    model: str | None = None
    prompt: str | None = None
    params: dict[str, Any] = Field(default_factory=dict)
    status: str = "queued"


class JobUpdate(BaseModel):
    status: str | None = None
    error: str | None = None
    duration_ms: int | None = None
    completed_at: str | None = None


class UsageEventCreate(BaseModel):
    event_type: str = Field(..., min_length=1)
    model: str | None = None
    tokens_in: int = 0
    tokens_out: int = 0


# ---------- Profiles ----------

@router.get("/profile")
async def get_profile(authorization: str | None = Header(default=None)) -> Any:
    token = _extract_bearer(authorization)
    rows = await _supabase_rest("GET", "profiles", token, params={"select": "*"})
    return rows[0] if isinstance(rows, list) and rows else None


@router.patch("/profile")
async def update_profile(
    payload: ProfileUpdate,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    user_id = await _get_current_user_id(token)
    body = payload.model_dump(exclude_none=True)
    rows = await _supabase_rest(
        "PATCH",
        "profiles",
        token,
        params={"id": f"eq.{user_id}"},
        json=body,
        prefer="return=representation",
    )
    return rows[0] if isinstance(rows, list) and rows else None


# ---------- User Settings ----------

@router.get("/settings")
async def get_settings(authorization: str | None = Header(default=None)) -> Any:
    token = _extract_bearer(authorization)
    rows = await _supabase_rest("GET", "user_settings", token, params={"select": "*"})
    return rows[0] if isinstance(rows, list) and rows else None


@router.put("/settings")
async def upsert_settings(
    payload: UserSettingsUpdate,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    user_id = await _get_current_user_id(token)
    body = {"user_id": user_id, **payload.model_dump(exclude_none=True)}
    rows = await _supabase_rest(
        "POST",
        "user_settings",
        token,
        json=body,
        prefer="resolution=merge-duplicates,return=representation",
    )
    return rows[0] if isinstance(rows, list) and rows else None


# ---------- API Keys ----------

@router.get("/api-keys")
async def list_api_keys(authorization: str | None = Header(default=None)) -> Any:
    token = _extract_bearer(authorization)
    return await _supabase_rest(
        "GET",
        "api_keys",
        token,
        params={
            "select": "id,name,key_prefix,last_used_at,revoked_at,created_at",
            "order": "created_at.desc",
        },
    )


@router.post("/api-keys", status_code=status.HTTP_201_CREATED)
async def create_api_key(
    payload: ApiKeyCreate,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    token = _extract_bearer(authorization)
    user_id = await _get_current_user_id(token)
    raw_key = f"gv_{secrets.token_urlsafe(24)}"
    key_prefix = f"{raw_key[:10]}..."
    key_hash = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()

    rows = await _supabase_rest(
        "POST",
        "api_keys",
        token,
        json={
            "user_id": user_id,
            "name": payload.name.strip(),
            "key_prefix": key_prefix,
            "key_hash": key_hash,
        },
        prefer="return=representation",
    )
    record = rows[0] if isinstance(rows, list) and rows else {}
    return {**record, "api_key": raw_key}


@router.delete("/api-keys/{key_id}")
async def delete_api_key(
    key_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, bool]:
    token = _extract_bearer(authorization)
    await _supabase_rest("DELETE", "api_keys", token, params={"id": f"eq.{key_id}"})
    return {"deleted": True}


# ---------- Conversations & Messages ----------

@router.get("/conversations")
async def list_conversations(authorization: str | None = Header(default=None)) -> Any:
    token = _extract_bearer(authorization)
    return await _supabase_rest(
        "GET",
        "conversations",
        token,
        params={"select": "*", "order": "updated_at.desc"},
    )


@router.post("/conversations", status_code=status.HTTP_201_CREATED)
async def create_conversation(
    payload: ConversationCreate,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    user_id = await _get_current_user_id(token)
    rows = await _supabase_rest(
        "POST",
        "conversations",
        token,
        json={"user_id": user_id, "title": payload.title, "model": payload.model},
        prefer="return=representation",
    )
    return rows[0] if isinstance(rows, list) and rows else None


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    authorization: str | None = Header(default=None),
) -> dict[str, bool]:
    token = _extract_bearer(authorization)
    await _supabase_rest(
        "DELETE", "conversations", token, params={"id": f"eq.{conversation_id}"}
    )
    return {"deleted": True}


@router.get("/conversations/{conversation_id}/messages")
async def list_messages(
    conversation_id: str,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    return await _supabase_rest(
        "GET",
        "messages",
        token,
        params={
            "select": "*",
            "conversation_id": f"eq.{conversation_id}",
            "order": "created_at.asc",
        },
    )


@router.post("/conversations/{conversation_id}/messages", status_code=status.HTTP_201_CREATED)
async def create_message(
    conversation_id: str,
    payload: MessageCreate,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    user_id = await _get_current_user_id(token)
    rows = await _supabase_rest(
        "POST",
        "messages",
        token,
        json={
            "conversation_id": conversation_id,
            "user_id": user_id,
            "role": payload.role,
            "content": payload.content,
        },
        prefer="return=representation",
    )
    return rows[0] if isinstance(rows, list) and rows else None


# ---------- Queue Status ----------

@router.get("/queue")
async def get_queue_status(
    job_id: str | None = Query(default=None),
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    url = f"{settings.supabase_url}/rest/v1/rpc/get_queue_status"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                url,
                headers=_rest_headers(token),
                json={"p_job_id": job_id},
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to reach Supabase: {exc}",
        ) from exc

    if response.status_code >= 400:
        raise HTTPException(
            status_code=response.status_code,
            detail=_extract_error(response),
        )
    return response.json()


# ---------- Jobs Metadata ----------

@router.get("/jobs")
async def list_jobs(
    limit: int = Query(default=50, ge=1, le=200),
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    return await _supabase_rest(
        "GET",
        "jobs",
        token,
        params={"select": "*", "order": "created_at.desc", "limit": str(limit)},
    )


@router.post("/jobs", status_code=status.HTTP_201_CREATED)
async def create_job(
    payload: JobCreate,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    user_id = await _get_current_user_id(token)
    rows = await _supabase_rest(
        "POST",
        "jobs",
        token,
        json={"user_id": user_id, **payload.model_dump()},
        prefer="return=representation",
    )
    return rows[0] if isinstance(rows, list) and rows else None


@router.patch("/jobs/{job_id}")
async def update_job(
    job_id: str,
    payload: JobUpdate,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    rows = await _supabase_rest(
        "PATCH",
        "jobs",
        token,
        params={"id": f"eq.{job_id}"},
        json=payload.model_dump(exclude_none=True),
        prefer="return=representation",
    )
    return rows[0] if isinstance(rows, list) and rows else None


# ---------- Usage Events ----------

@router.get("/usage")
async def list_usage(
    limit: int = Query(default=100, ge=1, le=500),
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    return await _supabase_rest(
        "GET",
        "usage_events",
        token,
        params={"select": "*", "order": "created_at.desc", "limit": str(limit)},
    )


@router.post("/usage", status_code=status.HTTP_201_CREATED)
async def record_usage(
    payload: UsageEventCreate,
    authorization: str | None = Header(default=None),
) -> Any:
    token = _extract_bearer(authorization)
    user_id = await _get_current_user_id(token)
    rows = await _supabase_rest(
        "POST",
        "usage_events",
        token,
        json={"user_id": user_id, **payload.model_dump()},
        prefer="return=representation",
    )
    return rows[0] if isinstance(rows, list) and rows else None
