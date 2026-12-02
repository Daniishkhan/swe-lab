"""
Capstone 2: Thread-Safe Rate-Limited Priority Task Scheduler
Topic: 03.14  |  Also: 03.05, 03.07  |  Priority: P1

Problem
-------
Fuses heaps, concurrency locks/conditions, per-tenant token-bucket rate
limiting, exponential-backoff retries, and idempotency deduplication into one
realistic Senior SWE backend component.

Requirements
------------
Class `TaskScheduler`:
    __init__(
        self,
        workers: int,
        rate_per_sec: float,
        burst: int,
        max_retries: int = 2,
        base_backoff_sec: float = 0.01,
    )
    - `workers` >= 1, `rate_per_sec` > 0, `burst` >= 1, `max_retries` >= 0,
      `base_backoff_sec` >= 0 (raise ValueError on invalid arguments).
    - Starts `workers` daemon background worker threads that pull ready tasks.

    submit(
        self,
        tenant_id: str,
        priority: int,
        fn: Callable[[], T],
        idempotency_key: str | None = None,
    ) -> Future[T]
    - Raise RuntimeError if the scheduler has been shut down.
    - Idempotency: if `idempotency_key` is not None and `(tenant_id, idempotency_key)`
      was already submitted, do NOT enqueue or run `fn` again; return the original Future.
    - Priority: lower numeric `priority` runs first (e.g., 0 before 10); break
      ties FIFO by submission order.
    - Per-tenant rate limit: each `tenant_id` has its own token bucket
      (`rate_per_sec`, capacity `burst`, starting full at `burst`). When a
      tenant is out of tokens, workers must NOT spin-busy or starve other
      tenants that still have tokens available.
    - Retries: if `fn()` raises an Exception and retries remain (`attempt <= max_retries`),
      re-enqueue/reschedule after `base_backoff_sec * (2 ** (attempt - 1))`.
      If all retries fail, resolve the Future with the final exception.
    - NEVER hold the scheduler lock while executing `fn()` or sleeping.

    shutdown(self, wait: bool = True) -> None
    - Reject any future `submit()` calls with RuntimeError.
    - If `wait=True`, finish all already-accepted tasks (including scheduled retries)
      and join all worker threads before returning.

Before you code (say it out loud)
---------------------------------
1. How do you avoid head-of-line blocking when Tenant A is rate-limited while
   Tenant B has ready tasks?
2. How does a Condition variable let workers sleep cleanly until the next
   delayed retry or token refill time instead of busy-looping?
3. Where could a deadlock happen if you hold the lock while calling `fn()` or
   `future.set_result()`?

Run:  pytest -k mini_scheduler
"""

from __future__ import annotations

from concurrent.futures import Future
from typing import Callable, TypeVar

T = TypeVar("T")


class TaskScheduler:
    def __init__(
        self,
        workers: int,
        rate_per_sec: float,
        burst: int,
        max_retries: int = 2,
        base_backoff_sec: float = 0.01,
    ) -> None:
        raise NotImplementedError

    def submit(
        self,
        tenant_id: str,
        priority: int,
        fn: Callable[[], T],
        idempotency_key: str | None = None,
    ) -> Future[T]:
        raise NotImplementedError

    def shutdown(self, wait: bool = True) -> None:
        raise NotImplementedError
