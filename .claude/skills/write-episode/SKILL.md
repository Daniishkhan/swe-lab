---
name: write-episode
description: Write the next Kestrel episode, or rewrite one. An episode is a narrative-first sitting whose scenes each end in Go the reader builds, judged by tests. Use when Danish asks for the next episode, a new episode, or changes to one.
---

# Write an episode

Goal: one sitting of 60 to 90 minutes in which every idea arrives because the
story needs it, the reader builds something in every scene, and by the end
their own code runs the day's story. The format is in `templates/README.md`;
the world and its memory are in `story/bible.md`. The reference episode is
`episodes/s1e01.html` with `episodes/s1e01.json` and `kestrel/sol1/`.

Episodes are written serially, one ahead. If an unplayed episode already
exists, do not write another: ask how the last one went instead.

## 1. Read the series' memory

Before a word of story:

- `story/bible.md`: the contract with the reader, world rules, cast, and the
  ledgers (established facts, the reader's code, incidents, open threads).
- `story/log.md`, last entry: what the previous episode owes this one.
- `python3 tools/play.py --report`: minutes, runs and hints for each
  checkpoint the reader has played. This is the only measurement of how it
  really went.
- `python3 tools/build.py`: which taught ideas are still owed callbacks.
- `story/syllabus.json`: the ideas this season still has to teach.
- The reader's own code in `kestrel/<last package>/`. Read it; never change
  it. Their names, habits and near-misses tell you what to build on.

## 2. Plan before prose

Write a short blueprint and keep to it:

1. **The job list.** Five to seven jobs the base needs today. Each forces one
   new idea (two if they are small and belong together), chosen from the
   syllabus in an order the story makes natural. At least two jobs need a tool
   from an earlier episode without saying which one: those are the callbacks.
2. **Adapt to the reader.** A checkpoint that took over 15 minutes, over 8
   runs, or two or more hints was hard: open with a small job that reuses that
   tool in a new situation before anything new. If every checkpoint took under
   5 minutes, the episode was too easy: bigger steps, fewer worked examples,
   one optional harder job.
3. **The traps.** For each new idea, the mistake people really make with it,
   staged as something that happens on the base. Give each a name and a
   one-sentence rule.
4. **The through-line.** Why these jobs happen today, in this order. Each
   scene's consequence causes the next scene. The last job composes the
   others. Pay off one open thread from the bible if you can, and plant one.
5. **The neighbour examples.** For every tool, the nearby job you will teach
   it on, so the worked example is never the checkpoint's answer.
6. **The visual map.** One visual per scene or per two scenes, each showing
   something words struggle with: data changing step by step, a before and
   after, a shape.
7. **The reader's old code.** Which earlier functions today's code imports.
   From Season 2: which old function meets data it is too slow for.

If the plan teaches an idea that leans on something not yet taught, change the
plan. `tools/build.py` will refuse it anyway.

## 3. Build the judge first

The tests decide what the page has to teach, so they come first.

- `python3 tools/new.py episode <id> <pkg> "<Title>"`.
- **Stubs** (`kestrel/<pkg>/<pkg>.go`): one documented function per job, each
  `panic("not started")`. The doc comment is the specification: what goes in,
  what comes out, the cases that matter, one worked example. Use only Go the
  reader has been taught, in signatures as well as bodies.
- **Tests** (`<pkg>_test.go`): ordinary table-driven Go inside
  `judge.Run(t, func() { … })`, named `Test<Function>_<WhatItChecks>`. Cover
  the scene's example, the smallest input, the boundary, and every trap the
  scene names. A failure message says what was called, what came back, what
  was wanted, and, when the test exists to catch a trap, which one. From
  Season 2, measure work as well as answers.
- **Prove them.** In a scratch folder outside the repo, write a reference
  solution and one wrong variant per trap (each a full copy of the reference
  with a single mistake). Then
  `python3 tools/check_episode.py <pkg> --pass ref.go --fail …`.
  Every variant must fail. If one passes, the tests have a hole: fix the
  tests, not the variant. Delete the scratch folder afterwards.
- **Finale** (`kestrel/cmd/<pkg>/main.go`): a small program that prints the
  story's ending by calling the reader's functions. It must handle its own
  errors properly: the reader will read it.

## 4. Write the page

Follow the arc and rules in `templates/README.md`. The points that are easy
to get wrong:

- **Need before tool, every time.** If a paragraph explains something the
  current job does not need, move it to the scene that needs it, or into a
  closed `details.aside.deeper`.
- **By hand first.** Where the job can be done in the head for three numbers,
  ask for it with a `div.predict` before showing any syntax. Typed answers
  beat multiple choice.
- **Explain the way the `teach` skill explains**: picture, small numbers, plain
  words, then the real name, then code.
- **Jargon last, but always.** By the end of the scene the reader has the
  word an interviewer would use.
- **"Your move" is one paragraph**: the function, its inputs and outputs, and
  the one edge that bites. No hints there; hints live in the JSON.
- **Consequences are short and concrete**: a number on the wall, a door that
  opens, a person who stops worrying.
- **Debrief**: the day again in the field's vocabulary, with the trap beside
  each tool. From Season 2, add what each tool costs, and end with the report
  to Okafor: a 60-second spoken explanation, then the two follow-up questions
  an interviewer would ask.
- **Now without the story**: the bare version on a timer with no compiler,
  and one "change a condition and predict" question that does not give its
  answer.
- Compile every Go snippet on the page in a scratch module before you trust it.

## 5. Wire it up and verify

- `episodes/<id>.json`: for each checkpoint its `match`, `build`, `read`,
  two-sentence `story`, `teaches`, `uses`, `incidents`, and three `hints`
  (restate, the unlocking property, the shape in words, never in Go).
- `python3 tools/build.py` must pass.
- `python3 tools/play.py <id> --once` on the untouched stub shows checkpoint 1
  as not started. Copy `kestrel/` and `episodes/` to a scratch folder, drop
  the reference in, and run `python3 tools/play.py <id> --once --root <copy>`:
  every system online, and the finale prints.
- Look at the page in a browser (`make run`): no console errors, no sideways
  scroll at phone width, every player steps to its end.
- Then `visuals-and-layout`, then `review-episode` until it comes back clean.

## 6. Update the series' memory

- `story/bible.md`: new established facts, the reader's new functions and
  their signatures, new incidents, threads opened and closed.
- `story/log.md`: a new entry with what the episode teaches, how it was
  checked, and what it owes the next one.

## Never

- Never put a solution to a checkpoint in the repo or in chat. Not in a test
  comment, not in a hint, not as "the idiomatic version" in an aside.
- Never edit code the reader has written.
- Never write more than one episode ahead.
