from typing import Any

import httpx
from fastapi import APIRouter, Header, HTTPException, status
from pydantic import BaseModel, Field

from app.core.config import settings

router = APIRouter(prefix="/auth", tags=["auth"])


class SignupRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=8)
    name: str | None = None


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=1)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(..., min_length=1)


class RecoverRequest(BaseModel):
    email: str = Field(..., min_length=3)


def _supabase_headers(access_token: str | None = None) -> dict[str, str]:
    api_key = settings.supabase_anon_key
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase is not configured on the backend. Set SUPABASE_ANON_KEY.",
        )
    headers = {
        "apikey": api_key,
        "Content-Type": "application/json",
    }
    if access_token:
        headers["Authorization"] = f"Bearer {access_token}"
    return headers


def _extract_error_message(response: httpx.Response) -> str:
    try:
        payload = response.json()
        if isinstance(payload, dict):
            return (
                payload.get("msg")
                or payload.get("error_description")
                or payload.get("message")
                or payload.get("error")
                or f"Authentication request failed ({response.status_code})"
            )
    except ValueError:
        pass
    return response.text or f"Authentication request failed ({response.status_code})"


async def _proxy_supabase(
    method: str,
    path: str,
    *,
    json: dict[str, Any] | None = None,
    access_token: str | None = None,
) -> dict[str, Any]:
    url = f"{settings.supabase_url}/auth/v1{path}"
    headers = _supabase_headers(access_token)
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.request(method, url, headers=headers, json=json)
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to reach Supabase Auth: {exc}",
        ) from exc

    if response.status_code >= 400:
        raise HTTPException(
            status_code=response.status_code,
            detail=_extract_error_message(response),
        )

    if response.status_code == 204 or not response.content:
        return {"ok": True}

    data = response.json()
    return data if isinstance(data, dict) else {"data": data}


def _extract_bearer(authorization: str | None) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header.",
        )
    return authorization.split(" ", 1)[1].strip()


@router.post("/signup")
async def signup(payload: SignupRequest) -> dict[str, Any]:
    body: dict[str, Any] = {
        "email": payload.email.strip().lower(),
        "password": payload.password,
    }
    if payload.name and payload.name.strip():
        body["data"] = {"full_name": payload.name.strip()}
    return await _proxy_supabase("POST", "/signup", json=body)


@router.post("/login")
async def login(payload: LoginRequest) -> dict[str, Any]:
    body = {
        "email": payload.email.strip().lower(),
        "password": payload.password,
    }
    return await _proxy_supabase("POST", "/token?grant_type=password", json=body)


@router.post("/refresh")
async def refresh(payload: RefreshRequest) -> dict[str, Any]:
    return await _proxy_supabase(
        "POST",
        "/token?grant_type=refresh_token",
        json={"refresh_token": payload.refresh_token},
    )


@router.get("/me")
async def me(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    token = _extract_bearer(authorization)
    return await _proxy_supabase("GET", "/user", access_token=token)


@router.post("/logout")
async def logout(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    token = _extract_bearer(authorization)
    return await _proxy_supabase("POST", "/logout", access_token=token)


@router.post("/recover")
async def recover(payload: RecoverRequest) -> dict[str, Any]:
    return await _proxy_supabase(
        "POST",
        "/recover",
        json={"email": payload.email.strip().lower()},
    )


@router.delete("/me")
async def delete_account(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    token = _extract_bearer(authorization)
    user = await _proxy_supabase("GET", "/user", access_token=token)
    user_id = user.get("id")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not resolve user ID from token.",
        )

    service_key = settings.supabase_service_role_key
    if not service_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Account deletion requires SUPABASE_SERVICE_ROLE_KEY on the backend.",
        )

    url = f"{settings.supabase_url}/auth/v1/admin/users/{user_id}"
    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
    }
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.delete(url, headers=headers)
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to reach Supabase Auth: {exc}",
        ) from exc

    if response.status_code >= 400:
        raise HTTPException(
            status_code=response.status_code,
            detail=_extract_error_message(response),
        )
    return {"deleted": True}
