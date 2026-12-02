# §03 Concurrency and Parallelism

> Core senior differentiator across Big Tech (Google, Meta, Stripe, Uber) in concurrency screens, coding follow-ups, and system design.

Open `index.html` in this folder for the interactive chapter view (status tracking, links to concept pages and exercises).

## Topics

- [ ] `03.01` **[P0]** Processes, threads, context switches, Python GIL & coroutines: when each is the right tool
- [ ] `03.02` **[P0]** Race conditions, critical sections, atomicity, visibility
- [ ] `03.03` **[P0]** Mutexes, read-write locks, semaphores, condition variables
- [ ] `03.04` **[P0]** Deadlock, livelock, starvation: the four deadlock conditions and how to break them
- [ ] `03.05` **[P0]** Thread pools, work queues, backpressure
- [ ] `03.06` **[P0]** Async I/O and event loops (epoll/kqueue model, async/await semantics, cancellation)
- [ ] `03.07` **[P0]** Classic concurrency patterns: producer-consumer, bounded buffer, thread-safe LRU, single-flight coalescing
- [ ] `03.10` **[P1]** Futures/promises, structured concurrency, cancellation and timeouts
- [ ] `03.11` **[P1]** Language specifics: Python GIL and multiprocessing, Go channels, C++ std::thread/std::atomic, Swift actors
- [ ] `03.14` **[P2]** Capstone 2: Thread-safe priority task scheduler with per-tenant rate limiting, idempotency keys & retries (mini_scheduler)

## Layout

```
03-concurrency/
├── index.html     chapter page (rendered from assets/curriculum.js)
├── concepts/      1 HTML concept page(s) (python3 tools/new.py concept <topic-id> <slug> "Title")
├── exercises/     4 Python exercise stub(s) + pytest suites
└── notes.md       your own scratch notes
```
