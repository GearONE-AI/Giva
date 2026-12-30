"""Asynchronous single-runner workflow queue manager."""

import asyncio
from collections.abc import Awaitable, Callable
from typing import Any


class WorkflowQueueManager:
    """Serializes workflow execution so only one ComfyUI job runs at a time."""

    def __init__(self) -> None:
        self._lock = asyncio.Lock()

    @property
    def is_busy(self) -> bool:
        return self._lock.locked()

    async def run(self, task: Callable[[], Awaitable[Any]]) -> Any:
        async with self._lock:
            return await task()


workflow_queue = WorkflowQueueManager()
