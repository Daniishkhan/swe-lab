# §10 Python Fluency, Code Quality & Low-Level Design

Open `index.html` in this folder for the interactive chapter view (status tracking, links to concept pages and exercises).

## Topics

- [ ] `10.13` **[P0]** Python control flow, loops, and functions: indentation blocks, if/elif/else, chained comparisons, short-circuit truthiness, half-open range (forward & reverse), while loops, break/continue/for...else, tuple returns, default arguments, and explicit ValueError guards
- [ ] `10.14` **[P0]** Python's built-in data structures: list indexing/slicing and back vs front costs, immutable tuple records and str ''.join(), dict safe lookups (.get/.items/.pop), set O(1) membership and set algebra (& | - ^), and classic container traps
- [ ] `10.10` **[P0]** How Python holds data in memory: names vs objects, mutable vs immutable, 2D grid aliasing, shallow vs deep copy, hidden slicing cost, mutable default arguments, late-binding closures, truthiness, and mutating while iterating
- [ ] `10.11` **[P0]** Transforming and streaming data in Python: list/dict/set comprehensions, multi-key lambda sorting, enumerate/zip/zip(*matrix), lazy generator expressions, itertools (accumulate, islice, chain, groupby), and pausing generators (yield / yield from)
- [ ] `10.12` **[P0]** Python decorators and clean building blocks: how @ wraps objects, @dataclass(frozen=True, order=True), custom @memoize with @wraps and falsy-value safety, and exception-safe @contextmanager with try/finally
- [ ] `10.01` **[P0]** Clean, idiomatic code in your primary language; deep knowledge of its standard library
- [ ] `10.02` **[P0]** Object-oriented and functional design; composition over inheritance; SOLID as trade-offs, not rules
- [ ] `10.03` **[P0]** Testing strategy: unit, integration, end-to-end, contract; what to mock and what not to
- [ ] `10.04` **[P1]** Capstone 1 (Low-level design): In-memory transactional KV store with nested transactions & TTL (in_memory_kv_tx)
- [ ] `10.05` **[P1]** API and interface design: naming, error handling, extensibility, backward compatibility

## Layout

```
10-code-quality-design-testing/
├── index.html     chapter page (rendered from assets/curriculum.js)
├── concepts/      6 HTML concept page(s) (python3 tools/new.py concept <topic-id> <slug> "Title")
├── exercises/     6 Python exercise stub(s) + pytest suites
├── lld/           low-level design worksheets (python3 tools/new.py lld "Title")
└── notes.md       your own scratch notes
```
