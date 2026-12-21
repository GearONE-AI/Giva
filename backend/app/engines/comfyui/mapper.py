"""ComfyUI workflow request and output mappings."""

import copy
import secrets

from app.modules.video.schemas import VideoGenerationRequest


def map_video_request(workflow: dict, request: VideoGenerationRequest) -> dict:
    """Map a public video request onto the MiniMax H3 workflow graph."""
    mapped = copy.deepcopy(workflow)

    width = max(64, request.width - (request.width % 16))
    height = max(64, request.height - (request.height % 16))
    fps = 24
    length = max(1, int(request.duration * fps))

    if "noise" in mapped:
        mapped["noise"]["inputs"]["noise_seed"] = (
            secrets.randbits(64) if request.seed < 0 else request.seed
        )
    if "sigmas" in mapped:
        mapped["sigmas"]["inputs"]["steps"] = max(1, min(100, mapped["sigmas"]["inputs"].get("steps", 20)))
    if "cond" in mapped:
        mapped["cond"]["inputs"]["prompt"] = request.prompt
        mapped["cond"]["inputs"]["width"] = width
        mapped["cond"]["inputs"]["height"] = height
        mapped["cond"]["inputs"]["length"] = length
    if "video" in mapped:
        mapped["video"]["inputs"]["fps"] = fps

    return mapped
