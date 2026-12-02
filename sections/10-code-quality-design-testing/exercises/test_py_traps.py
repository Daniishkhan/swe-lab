import pytest

from py_traps import (
    append_tag,
    clone_and_patch,
    make_grid,
    make_multipliers,
    prune_below,
    trunc_div,
)


def test_append_tag_no_shared_default():
    a = append_tag("python")
    b = append_tag("systems")
    assert a == ["python"]
    assert b == ["systems"]
    assert a is not b

    existing = ["l5"]
    c = append_tag("senior", existing)
    assert c == ["l5", "senior"]


def test_make_grid_independent_rows():
    g = make_grid(3, 4, fill=7)
    assert len(g) == 3 and all(len(r) == 4 for r in g)
    assert g[0] == [7, 7, 7, 7]
    g[0][0] = 99
    assert g[1][0] == 7
    assert g[2][0] == 7
    assert make_grid(0, 3) == []
    assert make_grid(2, 0) == [[], []]
    with pytest.raises(ValueError):
        make_grid(-1, 2)
    with pytest.raises(ValueError):
        make_grid(2, -1)


def test_prune_below_non_mutating():
    orig = {"a": 10, "b": 4, "c": 7, "d": 2}
    snapshot = dict(orig)
    kept = prune_below(orig, 7)
    assert kept == {"a": 10, "c": 7}
    assert orig == snapshot
    assert prune_below({}, 5) == {}


def test_make_multipliers_captures_each_factor():
    fns = make_multipliers([2, 3, 5, 0])
    assert [fn(10) for fn in fns] == [20, 30, 50, 0]
    assert make_multipliers([]) == []


def test_trunc_div_toward_zero():
    assert trunc_div(7, 2) == 3
    assert trunc_div(-7, 2) == -3
    assert trunc_div(7, -2) == -3
    assert trunc_div(-7, -2) == 3
    assert trunc_div(-6, 2) == -3
    assert trunc_div(0, 5) == 0
    # Large integer precision check (avoid float inaccuracy for > 2**53)
    big = 10**25 + 7
    assert trunc_div(-big, 2) == -(big // 2)
    with pytest.raises(ZeroDivisionError):
        trunc_div(5, 0)


def test_clone_and_patch_deep_isolation():
    base = {"db": {"host": "localhost", "ports": [5432]}, "cache": {"ttl": 60}}
    patched = clone_and_patch(base, "db", "host", "prod.internal")
    assert patched["db"]["host"] == "prod.internal"
    assert base["db"]["host"] == "localhost"
    patched["db"]["ports"].append(5433)
    assert base["db"]["ports"] == [5432]

    added = clone_and_patch(base, "queue", "max_size", 100)
    assert added["queue"] == {"max_size": 100}
    assert "queue" not in base
