# Production log

One entry per episode, newest last. Before writing the next episode, read the
last entry and run `make report`. After writing one, add its entry.

## s1e01 · Sol 1 at Kestrel Base

- **Written** 2026-12-02. First as a Python pilot, then rewritten in Go the
  same day when the series moved to Go from the first episode.
- **Teaches** functions and types, branching, zero values and the value-and-ok
  pair, slices, range loops, constants, three-part for and append, making
  errors, early return, multiple returns, handling errors, parsing text,
  condition-only loops, composition.
- **Checked**: a reference solution passes all 20 tests; 18 deliberately wrong
  variants (one per trap) each fail; a runaway append loop is stopped by the
  judge's memory watchdog. All kept outside the repo and deleted.
- **How it went for the reader**: Danish read the Python pilot once ("felt
  nice, no objections") but had not yet run the build loop. There is no
  runner data yet. The Go version has not been played.
- **Owed to the next episodes**
  - Callbacks, unannounced: three-part for, early return, error handling,
    condition-only loops, composition, parsing (see `python3 tools/build.py`).
  - Go basics the page mentioned in passing and never practised: `import`,
    exported names, `:=` versus `=`, `fmt.Println`, the compiler's "declared
    and not used". Sol 2 should make at least two of them matter.
  - If `make report` shows a checkpoint over 15 minutes or 8 runs, open Sol 2
    with a small job that reuses that tool before anything new.
