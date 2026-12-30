import time

import httpx
from fastapi import Header, HTTPException, Query, status

from app.core.config import settings

# Lightweight in-memory token -> (user_id, expires_at) cache to avoid hitting
# Supabase on every /api/v1/jobs poll.
_TOKEN_CACHE: dict[str, tuple[str, float]] = {}
_CACHE_TTL_SECONDS = 60.0


def _extract_bearer(authorization: str | None) -> str | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    return token or None


async def resolve_user_id_from_token(token: str) -> str:
    now = time.monotonic()
    cached = _TOKEN_CACHE.get(token)
    if cached and cached[1] > now:
        return cached[0]

    api_key = settings.supabase_anon_key
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase is not configured on the backend. Set SUPABASE_ANON_KEY.",
        )

    url = f"{settings.supabase_url}/auth/v1/user"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                url,
                headers={"apikey": api_key, "Authorization": f"Bearer {token}"},
            )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to verify user with Supabase: {exc}",
        ) from exc

    if response.status_code >= 400:
        _TOKEN_CACHE.pop(token, None)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
        )

    user_id = response.json().get("id")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not resolve user ID from token.",
        )

    # Keep cache bounded
    if len(_TOKEN_CACHE) > 512:
        expired = [k for k, (_, exp) in _TOKEN_CACHE.items() if exp <= now]
        for k in expired:
            _TOKEN_CACHE.pop(k, None)

    _TOKEN_CACHE[token] = (user_id, now + _CACHE_TTL_SECONDS)
    return user_id


async def get_optional_user_id(authorization: str | None = Header(default=None)) -> str | None:
    token = _extract_bearer(authorization)
    if not token:
        return None
    return await resolve_user_id_from_token(token)


async def get_required_user_id(
    authorization: str | None = Header(default=None),
    token: str | None = Query(default=None),
) -> str:
    bearer = _extract_bearer(authorization) or (token.strip() if token else None)
    if not bearer:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return await resolve_user_id_from_token(bearer)
