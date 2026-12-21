from app.modules.models.service import ModelRegistry


def test_model_registry_filters_by_type():
    registry = ModelRegistry()

    assert registry.list("image")
    assert all(model.type == "image" for model in registry.list("image"))
