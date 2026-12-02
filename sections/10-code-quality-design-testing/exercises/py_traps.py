"""
Python interview traps for TypeScript engineers: diagnose & fix 6 classic bugs
Topic: 10.10  |  Also: 10.11, 10.14  |  Priority: P0
Chapters: sections/10-code-quality-design-testing/concepts/python-memory-model.html

Problem
-------
Coming from TypeScript, six silent Python semantics trip up senior engineers
in bare-editor interviews (mutable defaults, 2D list aliasing, dict mutation
during iteration, late-binding loop closures, floor vs truncation division,
and shallow copies). Implement clean, bug-free versions of all six helpers.

Functions
---------
append_tag(tag: str, bucket: list[str] | None = None) -> list[str]
    Buggy version: `def append_tag(tag, bucket=[]): bucket.append(tag); return bucket`
    Return a list containing existing items in `bucket` (or a fresh list if
    `bucket` is None) plus `tag`. Calling twice with no `bucket` must NEVER
    share state across calls.

make_grid(rows: int, cols: int, fill: int = 0) -> list[list[int]]
    Buggy version: `return [[fill] * cols] * rows`
    Return an independent `rows x cols` 2D list filled with `fill`. Mutating
    `grid[0][0]` must NEVER alter `grid[1][0]`. Raise ValueError if rows < 0 or cols < 0.

prune_below(scores: dict[str, int], threshold: int) -> dict[str, int]
    Buggy version: `for k, v in scores.items(): if v < threshold: del scores[k]`
    Return a NEW dict keeping only entries with `v >= threshold`, without
    raising RuntimeError and without mutating the caller's `scores` dict.

make_multipliers(factors: list[int]) -> list
    Buggy version: `return [lambda x: x * f for f in factors]`
    Return a list of 1-arg callables where the i-th callable multiplies its
    input by `factors[i]` (no late-binding closure leak).

trunc_div(a: int, b: int) -> int
    Buggy version: `return a // b`  (Python floors toward -inf: -7 // 2 == -4!)
    Return integer division truncated toward zero (like JS Math.trunc(a / b):
    trunc_div(-7, 2) == -3, trunc_div(7, -2) == -3, trunc_div(-6, 2) == -3).
    Must still raise ZeroDivisionError when b == 0.

clone_and_patch(config: dict[str, dict], section: str, key: str, value) -> dict[str, dict]
    Buggy version: `out = config.copy(); out[section][key] = value; return out`
    Return an independent deep copy of `config` with `out[section][key] = value`
    (creating `out[section]` if missing) without mutating `config` or any nested dict.

Run:  pytest -k py_traps
"""

from __future__ import annotations


def append_tag(tag: str, bucket: list[str] | None = None) -> list[str]:
    raise NotImplementedError


def make_grid(rows: int, cols: int, fill: int = 0) -> list[list[int]]:
    raise NotImplementedError


def prune_below(scores: dict[str, int], threshold: int) -> dict[str, int]:
    raise NotImplementedError


def make_multipliers(factors: list[int]) -> list:
    raise NotImplementedError


def trunc_div(a: int, b: int) -> int:
    raise NotImplementedError


def clone_and_patch(
    config: dict[str, dict], section: str, key: str, value
) -> dict[str, dict]:
    raise NotImplementedError
