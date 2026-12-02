# Kestrel

A serial novel that teaches computer science and engineering. A dust storm has
wiped the computers of a Mars base, and you are the only person there who
writes software. You rebuild it in Go, one sol at a time.

Each scene opens with a job the base needs done, hands you the one tool that
job requires, and waits while you build it. Your code is judged by tests on
every save. What you build changes the story and causes the next job. Nothing
is taught before the story needs it, and there are no exercises at the end of
a chapter, because every scene ends in one.

The aim is the working knowledge of a staff-level engineer, and the fluency to
show it in interviews at large companies: Go, data structures and algorithms,
how the machine really runs your code, concurrency, networking, storage,
distributed systems, system design, and leading other engineers.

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
