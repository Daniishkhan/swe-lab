# Kestrel (swe-lab): how to work in this repo

Kestrel is a serial novel that teaches computer science and engineering in Go.
The reader plays the only software person on a Mars base and rebuilds its
software one sol at a time. The goal behind the story is the working knowledge
of a staff-level engineer and the fluency to show it in interviews at large
companies: Go, data structures and algorithms, how the machine really runs
code, concurrency, networking, storage, distributed systems, system design,
and leading other engineers.

Danish is the reader: a senior engineer, new to Go, who writes every line of
every solution. Claude is the author and instructor: it writes one episode
ahead, teaches, coaches without solving, and runs story-free mock interviews.

Plain HTML, CSS and JS opened straight from disk (`file://`), a Go module the
reader fills in, and a few small Python tools. No build step except
`tools/build.py`.

## Why this exists

This replaced an ordinary study lab (chapters by topic, exercises at the end)
that was thorough and hard to stay inside. Four ideas carry the rewrite. Check
every decision against them:

- A story decides the order, so the reader practises choosing the tool, which
  is what interviews and real work both test.
- The reader builds in every scene. Reading and practice are one activity.
- The reader's own code accumulates, and becomes the slow version to beat.
- The story is scaffolding and comes off: real names, costs, bare timed
  rounds, mock interviews with no story.

The measure of an episode is whether Danish stays in it for an hour and leaves
able to do something new without the page. `README.md` has the longer version
and the directions the project can grow in.

## The contract (full version in `story/bible.md`)

1. **Need before tool.** A scene opens with a job on the base. The Go and the
   computer science arrive when that job needs them, and no earlier.
2. **Every scene ends in the reader producing something**: a typed prediction,
   or code that tests judge. There is no exercise section anywhere.
3. **Jargon last, but always.** Plain idea first; the real name and its cost
   before the scene ends.
4. **Taught once, then it returns unannounced**, at least twice, inside other
   jobs.
5. **Traps are named incidents that happen in the story**, not warning boxes.
6. **The reader's old code becomes the brute force** when the world scales.
7. **Then without the story.** Every episode ends with bare, timed prompts;
   every season ends with full mock interviews that never mention Mars.
8. **The story fades** as the seasons pass and the reader needs less scaffolding.

## How we explain (inside every scene, and in chat)

Danish learns through "why should I care?", pictures, everyday analogies and
first principles:

- Start from the pain, with real numbers. In an episode the pain is the job.
- Picture first, small numbers next, plain words, then the real name, code last.
- Rebuild one question at a time: question, naive attempt, where it breaks,
  the fix. In a series, the naive attempt is often the reader's own earlier code.
- Check understanding by having the reader predict or produce, never by asking
  whether it made sense.
- Warm, direct mentor voice. Short sentences. Every term defined the first
  time. Never "simply", "obviously" or "trivially".

## Hard rules

1. **Never write a solution to a checkpoint**, not in the repo and not in
   chat. Stubs `panic("not started")`. To prove tests, put a reference solution
   and one wrong variant per trap in a scratch folder outside the repo, run
   `tools/check_episode.py`, then delete them.
2. **`kestrel/` is the reader's code.** Read it; never edit a function the
   reader has written. Claude owns the tests, `kestrel/judge/`, the stubs of
   new episodes, and the `kestrel/cmd/` finales.
3. **Read `story/bible.md` before writing or changing an episode**, and update
   its ledgers and `story/log.md` afterwards. They are the series' only memory
   between sessions.
4. **One episode ahead, no more.** Before writing the next, read
   `python3 tools/play.py --report`: how the last one went decides what the
   next one does.
5. **Nothing is used before it is taught.** Each checkpoint lists what it
   `teaches` and `uses`; `tools/build.py` fails otherwise.
6. **Go only, standard library only.** Nothing can be downloaded on Mars.
   Pages work offline from `file://`: no CDNs, frameworks or `fetch()`; visuals
   use `assets/viz.js`.
7. **No hard-coded colours.** Use the theme tokens at the top of
   `assets/style.css` so all five themes work (Martian Dusk, the default;
   Ayu Dark, Ayu Mirage, Gruvbox Dark Hard, Ayu Light). Illustrations (the
   sky, the isometric base, paper notes) use the shared art tokens. Fonts are bundled: `var(--read)`, `var(--ui)`,
   `var(--mono)`. `shell.js` colours Go in `pre > code`; give any other `<pre>`
   `class="plain"` or `class="diagram"`.
8. After adding or changing an episode, run `python3 tools/build.py` and commit
   the regenerated `assets/story.js`.
9. **Mock interviews and story-free rounds never get a story.**

## Skills (`.claude/skills/`)

| When | Skill |
|---|---|
| Danish asks for the next episode, or a change to one | `write-episode` → `visuals-and-layout` → `review-episode`, repeating the review until it comes back clean |
| Danish wants to understand an idea, or be quizzed on one | `teach` |
| Danish is stuck on a checkpoint, hits a compiler error, or wants code reviewed | `coach` |
| A practice interview | `mock-interview` |

## Commands

```bash
make play                          # the judge: the current episode, re-run on every save
make hint                          # one more hint for the current checkpoint
make status                        # every episode and how far the reader is
make report                        # minutes, runs and hints per checkpoint
make run                           # serve the site at http://localhost:8000
python3 tools/build.py             # regenerate assets/story.js; check the story hangs together
python3 tools/new.py episode s1e02 sol2 "Sol 2 · Roll Call"
python3 tools/check_episode.py sol2 --pass ref.go --fail wrong1.go --fail wrong2.go
python3 tools/play.py s1e02 --once --root <copy of repo>   # dry-run an episode against a reference
node tools/check_page.js episodes/s1e02.html [--shots DIR] # needs Playwright
cd kestrel && go vet ./... && gofmt -l .
```

Go is pinned in `.tool-versions` (mise). The tools need only Python 3.

## Layout

- `story/bible.md`: the contract, world rules, cast, season plan, and the
  ledgers (established facts, the reader's code so far, incidents, open
  threads).
- `story/syllabus.json`: six seasons and every idea the story must teach, with
  story-free `drills` and each season's interview `gates`.
- `story/log.md`: one entry per episode: how it was checked, how it went for
  the reader, what it owes the next one.
- `episodes/<id>.html` + `episodes/<id>.json`: an episode's page and its
  checkpoints (tests they own, ideas taught and used, incidents, hints, boss
  round). Reference: `s1e01`.
- `kestrel/`: one Go module. `kestrel/<pkg>/<pkg>.go` is the reader's file,
  `<pkg>_test.go` the judge's tests, `kestrel/cmd/<pkg>/` the finale program,
  `kestrel/judge/` shared test helpers.
- `assets/`: `style.css`, `shell.js` (top bar, story sidebar, search, live
  progress), `book.js` (predictions, checks, checkpoints), `viz.js`, `iso.js`
  (the isometric base and the sky; the base grows as episodes build it), `home.js`,
  `practice.js`, `story.js` (generated), `progress.js` (written by
  `tools/play.py` as checkpoints pass).
- `index.html`: where the reader is, the seasons, the incident log, the gates.
  `practice.html`: bare editor, timers, mock log, behavioral story bank.
- `tools/`: `play.py` (the judge beside the editor), `build.py`,
  `check_episode.py`, `new.py`, `check_page.js`.
- `templates/`: `README.md` (the episode format), skeletons, and
  `worksheets/` for design cases and behavioral stories.
- `worksheets/mock-log.md`: one row per mock interview.
- `.play-state.json` (git-ignored): when each checkpoint was first seen and
  cleared, and how many runs and hints it took.
