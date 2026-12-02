import threading
import time
import pytest

from mini_scheduler import TaskScheduler


def test_validation_and_shutdown_reject():
    with pytest.raises(ValueError):
        TaskScheduler(workers=0, rate_per_sec=10, burst=5)
    with pytest.raises(ValueError):
        TaskScheduler(workers=1, rate_per_sec=0, burst=5)
    with pytest.raises(ValueError):
        TaskScheduler(workers=1, rate_per_sec=10, burst=0)

    s = TaskScheduler(workers=2, rate_per_sec=100, burst=10)
    fut = s.submit("t1", 1, lambda: 42)
    assert fut.result(timeout=2.0) == 42
    s.shutdown(wait=True)
    with pytest.raises(RuntimeError):
        s.submit("t1", 1, lambda: 1)


def test_priority_ordering_and_fifo_ties():
    gate = threading.Event()
    order: list[str] = []
    lock = threading.Lock()

    s = TaskScheduler(workers=1, rate_per_sec=1000, burst=100)
    try:
        # Hold the single worker briefly so remaining tasks queue up cleanly
        blocker = s.submit("t1", 0, lambda: gate.wait(timeout=2.0))
        time.sleep(0.03)

        def record(name: str):
            def _run():
                with lock:
                    order.append(name)
                return name
            return _run

        f_low = s.submit("t1", 10, record("low"))
        f_hi1 = s.submit("t1", 1, record("hi1"))
        f_med = s.submit("t1", 5, record("med"))
        f_hi2 = s.submit("t1", 1, record("hi2"))
        gate.set()

        for f in (blocker, f_low, f_hi1, f_med, f_hi2):
            f.result(timeout=3.0)
        assert order == ["hi1", "hi2", "med", "low"]
    finally:
        gate.set()
        s.shutdown(wait=True)


def test_idempotency_deduplication_per_tenant():
    calls = {"a": 0, "b": 0}
    lock = threading.Lock()

    def make_work(tag: str, val: str):
        def _run():
            time.sleep(0.02)
            with lock:
                calls[tag] += 1
            return val
        return _run

    s = TaskScheduler(workers=3, rate_per_sec=100, burst=10)
    try:
        f1 = s.submit("tenantA", 1, make_work("a", "resA"), idempotency_key="order-99")
        f2 = s.submit("tenantA", 1, make_work("a", "resA-dup"), idempotency_key="order-99")
        # Same key on a DIFFERENT tenant must run independently
        f3 = s.submit("tenantB", 1, make_work("b", "resB"), idempotency_key="order-99")

        assert f1 is f2
        assert f1.result(timeout=2.0) == "resA"
        assert f3.result(timeout=2.0) == "resB"
        assert calls["a"] == 1
        assert calls["b"] == 1
    finally:
        s.shutdown(wait=True)


def test_retries_with_backoff_and_terminal_failure():
    attempts = {"ok": 0, "fail": 0}

    def flaky():
        attempts["ok"] += 1
        if attempts["ok"] < 3:
            raise ValueError(f"boom {attempts['ok']}")
        return "recovered"

    def always_bad():
        attempts["fail"] += 1
        raise KeyError("permanent")

    s = TaskScheduler(workers=2, rate_per_sec=100, burst=10, max_retries=2, base_backoff_sec=0.015)
    try:
        f_ok = s.submit("t1", 1, flaky)
        f_bad = s.submit("t1", 1, always_bad)
        assert f_ok.result(timeout=3.0) == "recovered"
        assert attempts["ok"] == 3
        with pytest.raises(KeyError):
            f_bad.result(timeout=3.0)
        assert attempts["fail"] == 3  # 1 initial + 2 retries
    finally:
        s.shutdown(wait=True)


def test_per_tenant_rate_limit_does_not_starve_other_tenants():
    # Burst 1, slow refill 4/sec (250ms per token)
    s = TaskScheduler(workers=2, rate_per_sec=4.0, burst=1, max_retries=0)
    try:
        t0 = time.monotonic()
        fa1 = s.submit("A", 1, lambda: "A1")
        fa2 = s.submit("A", 1, lambda: "A2")
        fa3 = s.submit("A", 1, lambda: "A3")
        fb1 = s.submit("B", 1, lambda: "B1")

        # Tenant B must finish immediately despite A being throttled
        assert fb1.result(timeout=0.18) == "B1"
        b_elapsed = time.monotonic() - t0
        assert b_elapsed < 0.18

        assert fa1.result(timeout=2.0) == "A1"
        assert fa2.result(timeout=2.0) == "A2"
        assert fa3.result(timeout=2.0) == "A3"
        a_elapsed = time.monotonic() - t0
        # 3 tasks with burst 1 at 4/s needs >= ~0.45s (2 refills of 0.25s minus jitter)
        assert a_elapsed >= 0.40
    finally:
        s.shutdown(wait=True)


def test_parallel_execution_does_not_hold_lock_during_fn():
    started = threading.Barrier(3, timeout=2.0)
    s = TaskScheduler(workers=3, rate_per_sec=100, burst=10)
    try:
        futs = [s.submit("t1", 1, lambda: started.wait()) for _ in range(3)]
        for f in futs:
            f.result(timeout=2.0)
    finally:
        s.shutdown(wait=True)
