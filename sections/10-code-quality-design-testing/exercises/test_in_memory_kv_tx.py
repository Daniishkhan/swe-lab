import pytest

from in_memory_kv_tx import TransactionalKVStore


class FakeClock:
    def __init__(self, t: float = 0.0) -> None:
        self.t = t

    def __call__(self) -> float:
        return self.t

    def advance(self, dt: float) -> None:
        self.t += dt


def test_level1_basic_crud_and_falsy_values():
    kv = TransactionalKVStore()
    assert kv.get("missing") is None
    assert kv.delete("missing") is False

    kv.set("zero", 0)
    kv.set("empty", "")
    kv.set("flag", False)
    assert kv.get("zero") == 0
    assert kv.get("empty") == ""
    assert kv.get("flag") is False
    assert kv.delete("zero") is True
    assert kv.get("zero") is None
    assert kv.delete("zero") is False


def test_level2_count_value_and_ttl():
    clk = FakeClock(100.0)
    kv = TransactionalKVStore(clock=clk)
    kv.set("a", "blue", ttl=10.0)
    kv.set("b", "blue")
    kv.set("c", "red", ttl=5.0)
    assert kv.count_value("blue") == 2
    assert kv.count_value("red") == 1

    clk.advance(5.0)  # t = 105.0 -> c expired
    assert kv.get("c") is None
    assert kv.delete("c") is False
    assert kv.count_value("red") == 0
    assert kv.count_value("blue") == 2

    clk.advance(5.0)  # t = 110.0 -> a expired
    assert kv.get("a") is None
    assert kv.count_value("blue") == 1

    with pytest.raises(ValueError):
        kv.set("bad", 1, ttl=0)
    with pytest.raises(ValueError):
        kv.set("bad", 1, ttl=-5)


def test_level3_single_transaction_commit_and_rollback():
    kv = TransactionalKVStore()
    kv.set("x", 1)

    with pytest.raises(RuntimeError):
        kv.commit()
    with pytest.raises(RuntimeError):
        kv.rollback()

    kv.begin()
    kv.set("x", 2)
    kv.set("y", 10)
    assert kv.get("x") == 2
    assert kv.get("y") == 10
    assert kv.count_value(1) == 0
    assert kv.count_value(2) == 1
    kv.rollback()

    assert kv.get("x") == 1
    assert kv.get("y") is None
    assert kv.count_value(1) == 1

    kv.begin()
    kv.set("x", 3)
    kv.commit()
    assert kv.get("x") == 3


def test_level4_nested_transactions_with_tombstone_delete_and_ttl():
    clk = FakeClock(0.0)
    kv = TransactionalKVStore(clock=clk)
    kv.set("k", "base")
    kv.set("other", "base")
    assert kv.count_value("base") == 2

    kv.begin()  # tx 1
    kv.set("k", "tx1")
    assert kv.count_value("base") == 1
    assert kv.count_value("tx1") == 1

    kv.begin()  # tx 2 (nested)
    assert kv.delete("k") is True
    assert kv.get("k") is None
    assert kv.delete("k") is False  # already deleted in tx2
    assert kv.count_value("tx1") == 0
    kv.rollback()  # rollback tx 2 -> k returns to tx1

    assert kv.get("k") == "tx1"
    assert kv.count_value("tx1") == 1

    kv.begin()  # tx 2b
    assert kv.delete("k") is True
    kv.set("temp", "ephemeral", ttl=3.0)
    kv.commit()  # merge tx 2b into tx 1

    assert kv.get("k") is None
    assert kv.get("temp") == "ephemeral"
    kv.commit()  # merge tx 1 into base

    assert kv.get("k") is None
    assert kv.get("temp") == "ephemeral"
    clk.advance(3.0)
    assert kv.get("temp") is None
    assert kv.count_value("ephemeral") == 0


def test_nested_rollback_does_not_leak_commit_after_inner_commit():
    kv = TransactionalKVStore()
    kv.set("a", 1)
    kv.begin()  # outer
    kv.begin()  # inner
    kv.set("a", 2)
    kv.commit()  # commits to outer ONLY, not base
    assert kv.get("a") == 2
    kv.rollback()  # rolls back outer -> base stays 1
    assert kv.get("a") == 1
