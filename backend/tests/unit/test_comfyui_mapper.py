import json
from pathlib import Path

from app.engines.comfyui.mapper import map_video_request
from app.modules.video.schemas import VideoGenerationRequest


def test_maps_video_request_to_workflow():
    workflow_path = (
        Path(__file__).resolve().parents[3]
        / "configs"
        / "workflows"
        / "video"
        / "minimax-h3-image-to-video.json"
    )
    workflow = json.loads(workflow_path.read_text(encoding="utf-8"))
    request = VideoGenerationRequest(
        prompt="A drone moves over a forest.",
        duration=5,
        width=1281,
        height=721,
        seed=42,
    )

    mapped = map_video_request(workflow, request)

    assert mapped["cond"]["inputs"]["prompt"] == "A drone moves over a forest."
    assert mapped["cond"]["inputs"]["width"] == 1280
    assert mapped["cond"]["inputs"]["height"] == 720
    assert mapped["cond"]["inputs"]["length"] == 124
    assert mapped["noise"]["inputs"]["noise_seed"] == 42
    assert mapped["lora"]["inputs"]["lora_name"] == "minimax_h3_fl2v_turbo_8step_v1.0_comfyui_bf16.safetensors"
    assert mapped["sigmas"]["inputs"]["steps"] == 8
    assert mapped["sigmas"]["inputs"]["model"] == ["lora", 0]
    assert mapped["guide"]["inputs"]["model"] == ["lora", 0]


def test_maps_optional_first_frame_to_workflow():
    workflow_path = (
        Path(__file__).resolve().parents[3]
        / "configs"
        / "workflows"
        / "video"
        / "minimax-h3-image-to-video.json"
    )
    workflow = json.loads(workflow_path.read_text(encoding="utf-8"))
    request = VideoGenerationRequest(
        prompt="A person begins to walk.",
        image_url="https://example.com/start-frame.jpg",
    )

    mapped = map_video_request(workflow, request, "giva-video-test.jpg")

    assert mapped["first_frame"]["class_type"] == "LoadImage"
    assert mapped["first_frame"]["inputs"]["image"] == "giva-video-test.jpg"
    assert mapped["cond"]["inputs"]["first_frame"] == ["first_frame", 0]
