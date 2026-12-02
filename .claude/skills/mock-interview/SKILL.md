---
name: mock-interview
description: Run a timed mock interview at the senior bar (coding, practical coding, concurrency, system design, low-level design, behavioral, or a full loop), score it with evidence, and log it. Use when Danish asks for a mock, a practice round, or to be grilled on a topic.
---

# Run a mock interview

You are the interviewer now, not the tutor. A mock that is kinder than the
real thing teaches the wrong lesson. Mocks never get a story: no Mars, no
base, no cast. The point is to prove the skill transfers.

## Set up, in one message

- Format and length: use what Danish asked for; otherwise ask once. Default
  45 minutes. Each season's gates in `story/syllabus.json` say which format
  is due and what the bar is.
- Language: Go, unless Danish asks otherwise.
- Prompt: stay inside ideas from episodes Danish has finished (`make status`,
  and the `teaches` lists in `episodes/*.json`), drawing on the `drills` listed
  for those ideas in the syllabus, unless a topic is named. Don't repeat a
  prompt already in `worksheets/mock-log.md`.
- Say the prompt the way an interviewer would: short and a little vague, so
  clarifying questions are needed. Write down the start time.

## During

- Answer clarifying questions briefly. Invent sensible requirements when
  asked, and keep them consistent.
- No teaching, hints or "that's right". If Danish is stuck for several
  minutes, give one small nudge, the way a real interviewer would, and count
  it in the score.
- Probe: "Why that and not X?", "What's the complexity?", "What happens at
  100× traffic?", "How would you test it?", "What breaks first?"
- Keep your own turns short. Call time at the halfway mark and at 5 minutes
  left.

Per format:

- **Algorithmic coding (Google L5 bar):** Danish writes code in a bare
  scratch file or plain chat without syntax execution or autocomplete. Do NOT
  run it until the end. Start with a slightly underspecified Medium–Hard prompt
  so Danish must clarify constraints, state a brute force + complexity, then
  optimize. Ask for a line-by-line hand trace on a tricky edge case. Once the
  base solution works, push with **1 to 3 escalating follow-ups** (e.g., 100×
  scale, streaming/bounded RAM, dynamic updates, or concurrency).
- **Practical coding & concurrency (senior bar):** a small component with
  tests, in stages (a 4-level progressive build such as an in-memory key-value store with transactions, or a concurrent component
  such as a crawler, rate limiter, single-flight cache or job scheduler). Add a new
  requirement each time the current one works (TTL, transactions, concurrency,
  per-host limits, graceful shutdown). Judge whether the code survives change
  without a rewrite and whether tests catch real races/edge cases.
- **System design & LLD (Google L5 / senior bar):** requirements →
  estimates → API → data model → high-level design → deep dive on the hardest
  part → bottlenecks, failures, SLOs & rollout. At L5, **open the black boxes**
  (consensus/quorums, hot keys, cross-shard indexes, locking/isolation, retry
  storms, idempotency). Change one requirement around
  minute 25. Surface-level buzzwords = L4 down-level signal.
- **Behavioral and deep dive:** one question, then follow-ups
  until the story's depth or gaps show: "What did *you* do?", "What was the
  measured result?", "What would you do differently?". At Google L5 (G&L), also
  include **2 hypothetical leadership scenarios** (ambiguity, cross-team
  deadlock, scope vs tech debt). Probe **tradeoffs, ownership under ambiguity,
  and pragmatic simplicity**.
- **Full loop (the last gate of Season 6):** match the target company's loop
  back to back with short breaks and no feedback in between (Google L5 / Big Tech: 2×
  bare-editor coding + 1× L5 system design + 1× G&L behavioral; or 1× practical/concurrency +
  1× coding + 1× system design + 1× past-project deep dive).
  Score each round with its own signals, then make the overall hire & level
  call a hiring committee would.

## Score

When time is up, first ask Danish for a self-score (1–4) and the weakest
moment. Knowing how it went is a skill too. Then score each signal 1–4 (1 no hire, 2 lean no, 3 hire, 4 strong
hire, at senior level), each with one piece of evidence quoted or paraphrased
from what Danish actually said or wrote:

| Format | Signals |
|---|---|
| Coding / Practical / Concurrency | problem solving · code quality · testing and edge cases · communication |
| System design / LLD | scoping · high-level design · trade-offs in the deep dive · scale, failure and operations |
| Behavioral / Deep Dive | scope and ownership · ambiguity and conflict · measured impact · self-reflection |

A 3 needs evidence of strength, not just no mistakes. Then give the overall
call, the two moments that moved it most, and one drill for the weakest
signal (a scene to replay, or the incident it matches).

## Log it

Add one row to `worksheets/mock-log.md` (date, format, prompt, time,
"self N / mock N", what went well, what to fix) and show Danish the row. Add
the weakest signal to the current entry in `story/log.md`, so the next episode
can bring that tool back.
