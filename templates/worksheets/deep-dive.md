# {{TITLE}}

Written {{DATE}}.

## The 60-second version (Staff / L6 framing)
Say it out loud with a timer. One sentence each:
- **Context & org scope:** the product, the teams involved, and your Staff role.
- **Problem, with a number:** what was hurting the business or org, and how much.
- **What you drove:** the architectural shape and what you deliberately chose *not* to build.
- **Your hardest trade-off:** the constraint/cost that decided it, and how you aligned skeptics.
- **Result & lasting leverage:** the measured outcome, plus what changed across teams afterwards.

## The map (5 minutes)
Draw it: 4 to 7 boxes, arrows labelled with what flows (requests, events, rows), rough rates, and **team ownership boundaries**.

```text
(paste or sketch the diagram here)
```

| Number | Value | How you know it |
|---|---|---|
| Users or callers | | |
| Requests or events per second (peak) | | |
| Data size and growth | | |
| Latency, SLO, or infra cost target | | |
| Teams involved, timeline, migration constraint | | |

## What *I* drove (L6 scope)
Three to five things you personally framed, decided, aligned across teams, or built. Say "I". Name what other teams/engineers owned.

1.
2.
3.

## Decisions, build-vs-buy & alternatives I killed
One row per box or big choice. The reason is a constraint (scale, latency, team boundary, deadline, infra/ops cost), not a taste.

| Decision | Rejected alternative | Why, in terms of a constraint or cost | What it cost us |
|---|---|---|---|
| | | | |
| | | | |
| | | | |
| | | | |

## What broke (and the systemic fix)
One real incident or wrong call: what happened, how you diagnosed it under pressure, the fix, and the systemic change (tooling, test, SLO, or process) so the whole org doesn't hit it again.

## What I'd change now
Two things, each with why it's better and what it would cost to migrate.

## The follow-up ladder
For each box, the answers seven rungs deep: How does it scale 10×? What fails first? How was it tested (including fault/race tests)? How was it migrated and rolled back? How was it monitored? Who owned it? Who disagreed, and how was it settled?

| Box | 10× traffic | First failure | Testing | Migration / Rollback | Monitoring | Ownership & Disagreement |
|---|---|---|---|---|---|---|
| | | | | | | |

## Tell me about yourself (60 seconds, Staff calibration)
Present (Staff scope, domain, leverage) → past (the one or two ambiguous cross-team problems that shaped your judgment) → future (why this Staff role, now).
