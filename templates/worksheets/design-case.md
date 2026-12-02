# {{TITLE}}

> 45 minutes, out loud, timed (Staff / L6 bar). Fill each section during the
> run, then do the L6 review at the bottom afterwards. Date: {{DATE}}

| Phase | Target time | Actual |
|---|---|---|
| Ambiguity framing, scope & non-goals | 5 min | |
| Capacity + Cost / Build-vs-Buy math | 5 min | |
| API & team ownership boundaries | 5 min | |
| Data model & high-level architecture | 10 min | |
| Black-box deep dive (2 hard parts) | 12 min | |
| Minute-25 pivot, migration & failure modes | 8 min | |

## 1. Ambiguity framing & non-goals (L6)
**What problem are we actually solving (and why now)?**
-

**Functional requirements**
-

**Non-functional** (latency p99, availability, consistency, durability, scale)
-

**Explicit non-goals & what I would NOT build in v1**
-

## 2. Capacity, cost & build-vs-buy math (L6)
- Users / callers:
- Read / Write QPS (avg / peak):
- Storage per item × items × retention:
- Bandwidth & hot-set memory:
- Rough monthly infra cost vs. engineering build/ops cost:
- Build vs. buy/reuse decision (what boring off-the-shelf piece can we buy, and what is core enough to build?):

## 3. API & team ownership boundaries
```
POST /...
GET  /...
```
- Idempotency, pagination, rate limiting, AuthN/AuthZ:
- Team/domain ownership boundaries (Conway's Law — who owns what contract, and how do teams deploy independently?):

## 4. Data model & high-level architecture
Entities, keys, access patterns, and which store each lives in (and why). Sketch
the request path (4–7 boxes, labeled flows) and link or paste below.

## 5. Black-box deep dive
Open the 1–2 hardest mechanisms (consensus/quorums, hot keys, cross-shard
indexes, isolation/locking, connection pooling, retry storms, backpressure):

## 6. Zero-downtime migration, failure modes & ops
- How do we migrate live traffic from the existing system (dual writes, shadow traffic, backfill, cutover, rollback)?
- What breaks first at 10×–100×?
- What happens when the primary dependency is slow (gray failure), not just dead?
- Two SLOs, one symptom alert that pages on-call in <2 min, and safe rollout/canary plan:

## 7. Minute-25 pivot
- New constraint or org shift introduced:
- What bends vs. what breaks in my design:

## L6 Review (after)
- Where did I sound L5 (building boxes) vs. L6 (framing ambiguity, pricing trade-offs, org/migration strategy)?
- What I would cut or change next time:
- Follow-up concepts to drill:
