"""ComfyUI WebSocket progress handling."""

import asyncio
import json
import logging
from urllib.parse import urlparse

import websockets

from app.modules.jobs.manager import jobs

logger = logging.getLogger(__name__)


def _to_ws_url(base_url: str, client_id: str) -> str:
    parsed = urlparse(base_url)
    scheme = "wss" if parsed.scheme == "https" else "ws"
    netloc = parsed.netloc
    path = parsed.path.rstrip("/")
    return f"{scheme}://{netloc}{path}/ws?clientId={client_id}"


async def track_comfyui_progress(
    base_url: str,
    client_id: str,
    prompt_id: str,
    job_id: str,
    stop_event: asyncio.Event,
    has_live_progress: dict[str, bool],
) -> None:
    """Subscribe to ComfyUI WebSocket and update job progress & ETA from real step events."""
    ws_url = _to_ws_url(base_url, client_id)
    loop = asyncio.get_running_loop()
    step_start_mono: float | None = None
    last_node: str | None = None

    try:
        async with websockets.connect(ws_url, open_timeout=5, close_timeout=2) as ws:
            while not stop_event.is_set():
                try:
                    raw = await asyncio.wait_for(ws.recv(), timeout=1.0)
                except asyncio.TimeoutError:
                    continue

                if not isinstance(raw, str):
                    # Binary preview frame; skip.
                    continue

                try:
                    message = json.loads(raw)
                except json.JSONDecodeError:
                    continue

                msg_type = message.get("type")
                data = message.get("data") or {}
                if data.get("prompt_id") not in (None, prompt_id):
                    continue

                if msg_type == "progress":
                    value = data.get("value")
                    max_val = data.get("max")
                    node = data.get("node")
                    if not isinstance(value, (int, float)) or not isinstance(max_val, (int, float)) or max_val <= 0:
                        continue

                    now = loop.time()
                    if node != last_node or step_start_mono is None or value <= 1:
                        last_node = node
                        step_start_mono = now

                    pct = max(1, min(95, int(round((value / max_val) * 100))))
                    elapsed = max(0.0, now - step_start_mono)
                    if value > 0 and value < max_val and elapsed > 0.05:
                        eta_seconds = max(0, int(round((elapsed / value) * (max_val - value))))
                    elif value >= max_val:
                        eta_seconds = 1
                    else:
                        eta_seconds = None

                    has_live_progress["active"] = True
                    jobs.update_progress(
                        job_id,
                        progress=pct,
                        eta_seconds=eta_seconds,
                        stage=f"Step {int(value)}/{int(max_val)}",
                    )
                elif msg_type == "executing":
                    node = data.get("node")
                    if node is None:
                        # Finished executing prompt.
                        has_live_progress["active"] = True
                        jobs.update_progress(job_id, progress=96, eta_seconds=1, stage="Finalizing output")
                        return
                    if not has_live_progress["active"]:
                        jobs.update_progress(job_id, stage="Running workflow")
    except asyncio.CancelledError:
        raise
    except Exception as exc:
        logger.debug("ComfyUI WebSocket progress listener stopped for %s: %s", job_id, exc)
