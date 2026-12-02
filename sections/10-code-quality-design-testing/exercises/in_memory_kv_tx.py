"""
Capstone 1: In-Memory Transactional Key-Value Store (nested transactions + TTL)
Topic: 10.04  |  Priority: P0

Problem
-------
A classic 4-level Big Tech Senior SWE practical coding round (Google / Stripe /
Databricks / Coinbase). Build an in-memory KV store supporting basic CRUD,
optional per-key TTL expiration, value counting, and nested transactions
(`begin`, `commit`, `rollback`).

Requirements
------------
Class `TransactionalKVStore(clock=time.monotonic)`:
- `set(key: str, value: object, ttl: float | None = None) -> None`
    Store `value` under `key`. If `ttl` is given, it must be > 0 (else raise
    ValueError); the entry expires once `clock() >= set_time + ttl`.
- `get(key: str) -> object | None`
    Return the current live value for `key`, or None if missing or expired.
- `delete(key: str) -> bool`
    Delete `key` if it currently exists (and is not expired). Return True if a
    live key was deleted, else False.
- `count_value(value: object) -> int`
    Return the number of currently live keys whose value equals `value`.
- `begin() -> None`
    Start a new nested transaction frame.
- `rollback() -> None`
    Discard all writes/deletes in the innermost active transaction.
    Raise RuntimeError if no transaction is active.
- `commit() -> None`
    Merge the innermost active transaction into its parent transaction (or into
    the base store if outermost). Raise RuntimeError if no transaction is active.
    IMPORTANT: Deleting a key inside a child transaction must shadow the parent
    value (using a tombstone sentinel), and rolling back must restore the parent's
    value cleanly.

Target Complexity
-----------------
- `get`, `set`, `delete`, `begin`: O(depth) or O(1) amortized
- `rollback`: O(1)
- `commit`: O(keys touched in innermost transaction)

Before you code (say it out loud)
---------------------------------
1. Why is a stack of delta dicts + a unique `_DELETED = object()` tombstone
   cleaner than deep-copying the entire store on every `begin()`?
2. How does a key's expiration behave if set with a TTL inside a transaction,
   committed, and read later?
3. What happens to `count_value(v)` when a child transaction overwrites or
   deletes a key that previously held `v` in the parent?

Run:  pytest -k in_memory_kv_tx
"""

from __future__ import annotations

import time
from typing import Callable


class TransactionalKVStore:
    def __init__(self, clock: Callable[[], float] = time.monotonic) -> None:
        raise NotImplementedError

    def set(self, key: str, value: object, ttl: float | None = None) -> None:
        raise NotImplementedError

    def get(self, key: str) -> object | None:
        raise NotImplementedError

    def delete(self, key: str) -> bool:
        raise NotImplementedError

    def count_value(self, value: object) -> int:
        raise NotImplementedError

    def begin(self) -> None:
        raise NotImplementedError

    def rollback(self) -> None:
        raise NotImplementedError

    def commit(self) -> None:
        raise NotImplementedError
