# The episode format

`python3 tools/new.py episode s1e02 sol2 "Sol 2 · Roll Call"` copies the
skeletons in this folder into place. This page is the house style that keeps
episodes consistent. The reference episode is `episodes/s1e01.html` with
`episodes/s1e01.json` and `kestrel/sol1/`. The world, cast and continuity live
in `story/bible.md`.

## The idea

The story is not a wrapper around a lesson. It *is* the lesson's order. A
situation creates a job, the job creates the need for a tool, the tool is
taught at that moment, and the reader builds the thing straight away. What they
build causes the next situation. Nothing is taught before the story needs it,
and nothing is practised afterwards: there is no exercise section, because
every scene ends in one.

## An episode is four things

| File | What it is |
|---|---|
| `episodes/<id>.html` | The page: scenes, visuals, predictions, "your move" blocks |
| `episodes/<id>.json` | The checkpoints: which tests each owns, what it teaches and uses, its incidents and hints, the boss round |
| `kestrel/<pkg>/<pkg>.go` | The reader's file: documented functions that `panic("not started")` |
| `kestrel/<pkg>/<pkg>_test.go` | The judge: ordinary table-driven Go tests wrapped in `judge.Run` |

Plus, when the episode has a finale, `kestrel/cmd/<pkg>/main.go`: a small
program that runs the reader's functions on the story's data.

Ids are `s<season>e<two digits>`. Packages are named for the sol (`sol1`,
`sol2`, …) or the thing being built. One episode is one sitting: 60 to 90
minutes, most of it typing.

## Arc of the page

1. **Cold open** (under 150 words, in the world, no learning outcomes, no
   code): where we are, what broke, who is at risk, the deadline. Real numbers.
2. **Status board** (`div.mission` > `div.sysboard` of `a.sys[data-cp-light]`
   tiles): the 5 to 7 things the reader will bring online, each phrased as the
   story's question, never as a topic. Then the three windows: this page, the
   editor, `make play`.
3. **Scenes** (5 to 7). Each `h2` is the story's question, followed by a
   `p.stamp` with the time and place. Inside a scene, always in this order:
   - **Situation.** The job, its actual data, and what goes wrong if nobody
     does it.
   - **By hand first.** A picture of the data and, where it fits, a
     `div.predict` the reader answers for small numbers before any syntax.
   - **The tool.** The Go this job needs and no more, picture before code.
     Teach it on a *neighbouring* job in the same world (the airlock door
     while the task is the air sensor), so the worked example is never the
     checkpoint's answer. Plain words first, then the real name.
   - **Your move** (`div.checkpoint[data-cp="N"]`). One paragraph: the
     function, what goes in, what comes out, the edge that bites.
   - **Consequence.** Two or three sentences in which the thing just built
     changes the story and hands over the next question.
4. **Finale.** The last checkpoint composes the earlier ones, so the reader's
   own functions run together; the runner then runs the finale program.
5. **Debrief** (`h2#summary`). One table translating the day into the
   vocabulary: what the story needed · what Go (or the field) calls it · the
   trap. From Season 2 it also carries the cost of each tool, and the report
   to Okafor.
6. **Now without the story** (`h2#boss`). Two or three bare, timed prompts:
   write it again from memory with no compiler, change one condition and
   predict what breaks.

## Rules

- **At most about 450 words between two "your move" blocks.** If a scene needs
  more, tighten it or split it into two scenes.
- **A visual in every scene, or every second scene**: inline SVG, a
  `pre.diagram`, or a `V.player` stepper. Tables and code do not count.
- **Every trap is a named event in the story**, named explicitly in the scene
  prose (not only in JSON), and recorded in the episode's JSON and bible ledger.
- **Neighbour examples must have a different shape from the checkpoint** — never
  a copy-paste template with renamed variables.
- **Mix checkpoint archetypes (`kind`)** as seasons advance: `"build"` (default,
  `panic("not started")`), `"debug"` (broken recovered code that compiles,
  never hangs/OOMs unmodified, and fails real tests), `"open"` (behavior-tested
  interface/CLI from S2), `"perf"` (step/alloc/race/fault-injection budgets from
  S2–S5), and `"review"` (PR/RFC/postmortem defense from S3–S6).
- **Tests stay context-free and vary their parameters.** Never hardcode one
  constant across every test for a parameterized function (e.g., always passing
  `limit = 5`). Verify nil/zero values on error paths. Failure messages say what
  was called, what came back, what was wanted, and name the trap when relevant.
- **"Now without the story" must have zero story coupling.** Never mention Mars,
  rovers, tanks, or episode function names in `#boss`.
- **Prove the tests** with `python3 tools/check_episode.py <pkg> --pass ref.go
  --fail <one file per trap>`, with every solution kept outside the repo.
  Solutions never enter the repo or the chat.
- **Go only, standard library only.** Nothing can be downloaded on Mars.
  Pages work offline from `file://`: no CDNs, no `fetch()`.
- **Colours only through the theme tokens** at the top of `assets/style.css`,
  so all five themes work. Martian Dusk is the default. The sky, the base and
  the paper notes are illustrations: they use the shared art tokens
  (`--sky-*`, `--iso-*`, `--paper-*`, `--art-*`) and look the same in every
  theme. `shell.js` colours Go in `pre > code`; give any
  other `<pre>` `class="plain"` (commands, output) or `class="diagram"`.
- **First-day readers.** Until the syllabus says a Go feature has been taught,
  do not make a stub depend on it, and explain every Go syntax form (including
  1-variable `range` or `import`) before using it in a snippet.

## `episodes/<id>.json`

```json
{
  "id": "s1e02", "season": "s1", "sol": 2,
  "title": "Sol 2 · Roll Call",
  "package": "sol2",
  "requires": ["s1e01"],
  "demo": "./cmd/sol2",
  "brief": ["Two short paragraphs the runner prints at the start."],
  "checkpoints": [
    {
      "title": "The system, as on the status board",
      "kind": "build",
      "match": "TestWhoIsOutside",
      "build": "WhoIsOutside(roster, pings []string) []string",
      "read": "#s1",
      "story": "The scene in two sentences, for the terminal.",
      "teaches": ["go.sets"],
      "uses": ["go.loops", "go.slices"],
      "incidents": [{"name": "The Empty Bunk", "rule": "One sentence the reader can carry into an interview."}],
      "hints": ["A question that points at the idea.", "The property that unlocks it.", "The shape, in words, never in Go."]
    }
  ],
  "boss": ["Truly bare, timed prompts with zero Mars references for after the last checkpoint."]
}
```

- `kind` is optional (defaults to `"build"`): `"build"`, `"debug"`, `"open"`,
  `"perf"`, or `"review"`.
- `match` is a substring (or list of substrings) of the test function names
  the checkpoint owns. Every test must belong to exactly one checkpoint.
- `teaches` and `uses` are concept ids from `story/syllabus.json`.
  `tools/build.py` fails if a checkpoint uses an idea that nothing has taught
  yet, and reports which taught ideas are still owed their two callbacks.
- `hints` climb three rungs: restate, the unlocking property, the shape in
  words. `make hint` reveals them one at a time and records that it did.
- `requires` lists episodes whose code this one imports.

## Page pieces (`assets/book.js`, `assets/style.css`)

- `<body data-root=".." data-page="episode" data-episode="s1e02">`, with
  `<meta name="episode" content="s1e02">` in the head, and the scripts
  `story.js`, `progress.js`, `viz.js`, `iso.js`, `shell.js`, `book.js` in
  that order.
- `header.sky.sky-hero`: the episode's title over a Martian dusk sky, with the
  base drawn in it (`svg[data-iso]`) and a progress ring (`svg[data-cp-ring]`).
  `book.js` paints the sky, draws the base, lights each structure as its
  checkpoint passes, and scrolls to a scene when its structure is clicked.
- `p.dropcap` on the cold open's first paragraph.
- `div.paper-note` with a `small` signature: a note taped into the story
  (Vega's notes, logs, letters).
- `p.stamp`: the scene's time and place.
- `div.mission` + `div.sysboard` + `a.sys[data-cp-light="N"]` with a
  `span.sys-state`; `p[data-cp-count]`.
- `div.checkpoint[data-cp="N"]`: "your move". The label and the green state
  are added by `book.js` and update by themselves as tests pass.
- `div.predict[data-answer]` with `p.q`, `.fb.right`, `.fb.wrong`: a typed
  answer; alternatives split by `|`; spacing, quotes and brackets ignored.
  Prefer it to a quick check whenever the question is "what comes out?".
- `div.check` with `p.q`, three buttons in `.opts` (one `data-correct`),
  `.fb.right`, `.fb.wrong`: for "what happens?" questions whose wrong answers
  are instructive. `.fb.wrong` re-teaches from a different angle and must make
  sense to someone who picked either wrong option.
- `div.keyidea`: one per scene, the rule in two sentences.
- `details.aside.deeper`: optional depth (a second spelling, a language
  detail), closed by default, never needed for the checkpoint.
- `div.figure` with a `.cap` that says what to look at.

## The base (`assets/iso.js`)

Kestrel Base is drawn as an isometric diorama. Its structures are numbered by
the checkpoints of the episode that builds them, so the base lights up as the
reader works. When an episode builds something new (a rover bay, a second
dome, an outpost), add it to `SYSTEMS` in `iso.js` and draw it there with the
`box`, `cyl` and `dome` helpers; give each lit-able part a class that
`style.css` already colours (`win`, `screen`, `door`, `lvl`, `glass`,
`beacon`, `ring`). The base should grow across the series, never be redrawn.

## Visualizations (`assets/viz.js`, no libraries)

- `V.player(el, { frames, draw, speed, extraControls })`: step-through player.
  Build the frames up front; each carries a `msg` caption that says what just
  happened, with the actual values.
- `V.cells(values, { cls, ptrs, idx })`: a row of cells with pointer labels.
- `V.binaryTree(svg, root, { cls })`, `V.graph(svg, nodes, edges, { directed })`.
- `V.el`, `V.s` build HTML and SVG elements.

Cell and node states mean the same thing everywhere: `cmp` being compared,
`hl` current, `done` finished, `win` in the window, `pivot`, `warn`, `bad`,
`dim`. One IIFE per figure in the script at the bottom of the page.

## Tests (`kestrel/<pkg>/<pkg>_test.go`)

- Ordinary Go: a table of cases, a loop, `t.Errorf` with the call, what came
  back, and what was wanted. The reader will read these, so write them the way
  good Go tests are written.
- Wrap each test body in `judge.Run(t, func() { … })`. It turns "not started",
  a panic and a loop that never ends into ordinary failures, so one broken
  function cannot hide the others. Inside it, report with `t.Errorf`, never
  `t.Fatalf`.
- Cover the scene's example, the smallest input, the boundary, and every trap
  the scene names. From Season 2, measure work as well as answers: count steps
  through a wrapper type or use `testing.AllocsPerRun`, so a correct but slow
  solution fails.
- Name tests `Test<Function>_<WhatItChecks>`, so the checkpoint's `match` can
  be the function's name.

## Worksheets (`templates/worksheets/`)

For the story-free side: `design-case.md` (45-minute system design),
`lld-worksheet.md` (object design), `star-story.md` and `deep-dive.md` (the
reader's own behavioral stories). `python3 tools/new.py case "Rate limiter"`
copies one into `worksheets/`. Mock interviews are logged in
`worksheets/mock-log.md`.
