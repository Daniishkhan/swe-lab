# Production log

One entry per episode, newest last. Before writing the next episode, read the
last entry and run `make report`. After writing one, add its entry.

## s1e01 · Sol 1 at Kestrel Base

- **Written** 2026-12-02. First as a Python pilot, rewritten in Go the same day,
  then upgraded for the Staff (L6) curriculum: 5 greenfield builds + 2
  recovered broken controller functions to debug (`VentSteps`, `FindLeak`),
  tightened prose with explicit Go terminology and named incidents, de-cloned
  neighbour examples, hardened tests (varying `limit`, `nil`-on-error checks,
  `(0, 0)` edge case, shorter later rows), and a 100% story-free Boss Round.
- **Teaches** functions and types, branching, zero values and the comma-ok
  idiom, slices, range loops (including 1-variable `range`), constants,
  three-part `for` and `append`, guard clauses and error values, early return,
  multiple returns, error handling, parsing text, condition-only loops and
  termination invariants, composition.
- **Checked**: verified via `tools/build.py` and `tools/check_episode.py`
  against a reference solution and deliberate bug variants (including hardcoded
  `limit = 5`, non-nil slice on error, `(0, 0)` guard order, and Vega's broken
  starter code). All solutions kept outside the repo and deleted.
- **How it went for the reader**: The Go version has not been played yet. Play
  `s1e01` before writing `s1e02` so `make report` shapes Sol 2.
- **Owed to the next episodes**
  - Callbacks, unannounced: three-part `for`, early return, error handling,
    condition-only loops, composition, parsing (see `python3 tools/build.py`).
  - Go basics mentioned in passing and not yet practised deeply: exported vs
    unexported identifiers, `:=` versus `=`, `fmt.Println`, compiler "declared
    and not used". Sol 2 should make at least two of them matter, and include
    another recovered-bug debugging checkpoint.
  - Parallel L6 Weekly Track: start 1 L6 System Design case (`tools/new.py
    case`) and 1 real-career Staff STAR story (`practice.html` / `tools/new.py
    story`) this week alongside Sol 1.
  - If `make report` shows a checkpoint over 15 minutes or 8 runs, open Sol 2
    with a small job that reuses that tool before anything new.
