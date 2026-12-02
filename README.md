# Kestrel

A serial novel that teaches computer science and engineering. A dust storm has
wiped the computers of a Mars base, and you are the only person there who
writes software. You rebuild it in Go, one sol at a time.

Each scene opens with a job the base needs done, hands you the one tool that
job requires, and waits while you build it. Your code is judged by tests on
every save. What you build changes the story and causes the next job. Nothing
is taught before the story needs it, and there are no exercises at the end of
a chapter, because every scene ends in one.

The aim is the working knowledge of a **Staff-level engineer (Big Tech L6 —
Backend & Distributed Systems)** and the fluency to show it in interviews on a
3–6 month timeline: Go, data structures and algorithms, how the machine really
runs your code, concurrency and live profiling, deep networking and wire
debugging, fault-injected storage and distributed systems, L6 system design,
and leading across teams.

**Status:** early. Season 1, Episode 1 exists (5 greenfield builds + 2 broken
recovered controller subsystems to debug). Its tests are proven against a
reference solution and deliberate bug variants, and the rest of the six seasons
is mapped in `story/syllabus.json`.

## Why this exists

This began as an ordinary study lab: chapters by topic, a quiz in each,
exercises at the end, and a ten-week plan toward senior interviews. It was
thorough, and it was hard to stay inside. Forty minutes of reading about loops
followed by an unrelated exercise is not how anyone gets into flow.

The rewrite rests on four ideas.

- **A story decides the order.** A chapter tells you which tool to use before
  you start: you are in the loops chapter, so the answer is a loop. A story
  never does. You have to work out what the job needs, and that decision is
  what interviews and real engineering both test.
- **You build or debug in every scene.** You type within minutes, a test answers
  within seconds, and the thing you just built or repaired changes what happens
  next. Later seasons add open-contract designs, profiling under load, fault
  injection, and RFC/PR reviews — the work Staff engineers actually do.
- **Your own code is the curriculum.** What you wrote on Sol 1 is still running
  on Sol 100. When the base grows, that early code is the slow version you
  have to beat, so "brute force first, then better" is something the plot does
  to you instead of advice you are given.
- **The story is scaffolding, and it comes off.** Every idea gets its real name
  before the scene ends (and its cost from Season 2). Every episode finishes
  with a truly bare, timed round, every season with L6 mock interviews that
  never mention Mars, and a **Parallel L6 Weekly Track** (1 L6 system design
  case + 1 real-career Staff story per week) runs from Week 1 so Staff design
  and leadership are never gated behind Season 6.

The aim widened along the way, from passing senior interviews to the Staff (L6)
depth described above. Go was chosen because concurrency and networked systems
are first-class in it, and Season 1 keeps a thorough zero-assumptions Go
warm-up so language fluency is front-loaded and never slows down later seasons.

The world's rules are the lab's rules. Nothing can be downloaded on Mars, so
there are no dependencies: any structure the base needs, you build. Isolated
controller ROMs survived with your predecessor's buggy code, so real debugging
starts on Sol 1. The base computer is slow, so counting steps is survival.
Earth is light-minutes away, so delay, connection exhaustion, and lost messages
are physical facts by the time the story reaches networks.

## Play

You need Go (pinned in `.tool-versions`; with mise, `mise install`) and Python 3
for the small tools.

```bash
open index.html     # the story so far, and where you are in it
make play           # the judge: re-runs your tests every time you save
```

Three windows: the episode page, your editor on `kestrel/`, and a terminal
running `make play`. When you are stuck for more than ten minutes, `make hint`.

## Layout

```
index.html            where you are, the seasons, the incident log, the gates
practice.html         the story-free side: bare editor, timers, mock log
episodes/s1e01.html   an episode's page: scenes, visuals, predictions, "your move"
episodes/s1e01.json   its checkpoints: tests they own, ideas they teach, hints, incidents
kestrel/              YOUR code: one Go module, one package per episode
  sol1/sol1.go        the functions you write
  sol1/sol1_test.go   the judge's tests
  cmd/sol1/main.go    the finale: your code run on the story's data
  judge/              helpers the tests share
story/bible.md        the world, the cast, what has happened, the rules of the form
story/syllabus.json   the map: six seasons and every idea the story must teach
story/log.md          one entry per episode: how it went, what the next one owes
tools/                play.py (the judge), build.py, check_episode.py, new.py
templates/            the episode format, skeletons, interview worksheets
.claude/skills/       how Claude writes, reviews and teaches episodes
```

## How it is written

Serially, one episode ahead. When you finish an episode, ask Claude for the
next one. It is written from `story/bible.md` (so episode 20 agrees with
episode 3), `story/syllabus.json` (so nothing is missed and nothing is used
before it is taught) and `make report` (so it leans on whatever was slow for
you). Reference solutions never enter the repo.

Interviews arrive without a story, so every episode ends with a short
story-free round, and each season ends with full mock interviews.

## Where this can go

Today this is one reader, one world and one episode. The parts were built to
carry more. Nothing below exists yet unless it says so.

- **The rest of the story.** Six seasons are mapped in `story/syllabus.json`:
  about sixty episodes, from a first function to a small colony's distributed
  systems, covering 166 ideas. Each idea must be taught once and then return at
  least twice without being announced. `tools/build.py` already keeps count.
- **An author that adapts.** Episodes are written one ahead, from how the last
  one went: the minutes, runs and hints each checkpoint took are already
  recorded. The same record could schedule cold re-solves of old functions,
  widen or narrow the steps, and add harder side jobs for a reader who is
  coasting.
- **Other readers.** Each episode is written against one reader's code and
  timings, so a fork is a different run of the same series. The other route is
  a frozen edition that anyone can play with no author in the loop.
- **Other stories.** The format does not depend on Kestrel. It is a page arc, a
  checkpoint list, a judge that turns a test suite into one next step, and the
  skills that write and review episodes. Swap the bible and the syllabus, and
  the same engine could carry another world, another language, or another
  subject: databases, security, operating systems.
- **Simulated readers.** The review skill already reads each scene as someone
  who knows only what has been taught so far. Run automatically, with a model
  limited to the ideas the syllabus says it has met, that becomes a playtest:
  it finds a tool used before it is taught, or a hint that gives nothing,
  before a person does.
- **One toolchain.** The judge is a small Python program around `go test`. By
  Season 3 the reader can write it in Go, and the story has a place for that:
  the base needs its own test harness.
- **No setup.** The pages already work from `file://`, but the judge needs a
  terminal. A Go interpreter compiled to WebAssembly could move the editor and
  the judge onto the page.
