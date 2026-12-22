"""ComfyUI workflow request and output mappings."""

import copy
import secrets

from app.modules.image.schemas import ImageGenerationRequest
from app.modules.video.schemas import VideoGenerationRequest


def map_image_request(
    workflow: dict,
    request: ImageGenerationRequest,
) -> dict:
    """Map a public image request onto the MiniMax H3 image workflow graph."""
    mapped = copy.deepcopy(workflow)

    width = max(64, request.width - (request.width % 16))
    height = max(64, request.height - (request.height % 16))

    if "positive" in mapped:
        mapped["positive"]["inputs"]["prompt"] = request.prompt
        mapped["positive"]["inputs"]["width"] = width
        mapped["positive"]["inputs"]["height"] = height
    if "ks1" in mapped:
        mapped["ks1"]["inputs"]["seed"] = (
            secrets.randbits(64) if request.seed < 0 else request.seed
        )
        mapped["ks1"]["inputs"]["steps"] = request.steps
        mapped["ks1"]["inputs"]["cfg"] = request.cfg
        mapped["ks1"]["inputs"]["sampler_name"] = request.sampler_name
        mapped["ks1"]["inputs"]["scheduler"] = request.scheduler
        mapped["ks1"]["inputs"]["denoise"] = request.denoise
    if request.unet_name and "unet" in mapped:
        mapped["unet"]["inputs"]["unet_name"] = request.unet_name
    if request.clip_name and "clip" in mapped:
        mapped["clip"]["inputs"]["clip_name"] = request.clip_name
    if request.vae_name and "vae" in mapped:
        mapped["vae"]["inputs"]["vae_name"] = request.vae_name

    return mapped


def map_video_request(
    workflow: dict,
    request: VideoGenerationRequest,
    first_frame_filename: str | None = None,
) -> dict:
    """Map a public video request onto the MiniMax H3 workflow graph."""
    mapped = copy.deepcopy(workflow)

    width = max(64, request.width - (request.width % 16))
    height = max(64, request.height - (request.height % 16))
    fps = 24
    target_length = max(5, int(request.duration * fps))
    length = 5 + 17 * max(0, (target_length - 5 + 16) // 17)
    length = min(3600, length)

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
        if first_frame_filename:
            mapped["first_frame"] = {
                "inputs": {"image": first_frame_filename},
                "class_type": "LoadImage",
                "_meta": {"title": "Load Image"},
            }
            mapped["cond"]["inputs"]["first_frame"] = ["first_frame", 0]
        else:
            mapped["cond"]["inputs"].pop("first_frame", None)
    if "video" in mapped:
        mapped["video"]["inputs"]["fps"] = fps

    return mapped
