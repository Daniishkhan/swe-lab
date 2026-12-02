# Low-level & component design: {{TITLE}}

## Clarify & bound the contract
- Callers, actors, and core use cases:
- Hard constraints (concurrency/thread-safety, memory/allocation budget, persistence, error contract):
- Explicit non-goals for v1:

## Core types & responsibilities
| Type / Package | Responsibility | Collaborators |
|---|---|---|
| | | |

## Key Go interfaces & structs
Keep interfaces small and defined by the consumer.
```go
type ... interface {
	...(ctx context.Context, ...) (..., error)
}

type ... struct {
	...
}
```

## Concurrency & failure invariants
- Lock ordering / channel ownership (no lock held across slow I/O):
- Cancellation, timeouts, and backpressure behavior:

## Extension points (the Level 2–4 requirements)
What will the interviewer add next (TTL, quotas, transactions, retries, persistence), and where does it plug in without rewriting v1?

## Trade-offs & why not overkill
What pattern did I deliberately reject to keep the design simple?

## Tests I would write first (including `-race` and edge cases)
-
