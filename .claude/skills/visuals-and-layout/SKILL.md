---
name: visuals-and-layout
description: Decide where an episode needs a visual, build it with assets/viz.js, then check how the page reads on desktop and phone. Use after an episode is drafted, or when a scene is hard to follow in words.
---

# Visuals, then layout

Two passes over a drafted episode: first what to show, then how it reads.

## 1. Find the spots for a visual

Danish learns visually first. Every scene has a visual, or at worst every
second scene. Tables and code blocks do not count.

In an episode the visual usually *is* the scene's data: the gauges, the dome,
the log, the map. A visual earns its place when it shows data changing step by
step, a before and after, a broken state, two things pulling apart, or a
shape that is hard to hold in the head. If a sentence says it as clearly,
don't force one.

Two visuals come with every episode and need no planning: the sky hero at
the top, and the isometric base inside it, which lights up as checkpoints pass
(`assets/iso.js`). If the episode builds a new structure, add it to the base
(see "The base" in `templates/README.md`) instead of drawing it separately.

Pick the lightest kind that works for everything else:

- **Static diagram** (inline SVG, `pre.diagram`, or `.cols` side by side): the
  scene's data, a pipeline, a before and after.
- **Stepper** (`V.player` with frames): a mechanism the reader will then have
  to write, shown on the story's own numbers. It may show the process; it
  must not show the code.
- **Slider or playground**: how something scales, or where it breaks.

Each sits right after the paragraph that raises its question, and before the
tool that answers it.

## 2. Build them

- `assets/viz.js` only (no libraries): `V.player(box, {frames, draw, speed,
  extraControls})`, `V.cells(values, {cls, ptrs, idx})`, `V.binaryTree`,
  `V.graph`, `V.el`, `V.s`.
- Cell states mean the same thing in every episode: `cmp` being compared,
  `hl` current, `done` or `win` finished or in the window, `pivot`, `dim`,
  `bad`, `warn`.
- Every frame's `msg` says what just happened and why, with the actual values:
  "Tank 5 reads 3 kg, under the 5 kg floor. Skip it: the total stays at 242."
- Wrap each in `<div class="figure">` with a `.cap` that says what to look at
  and what to try.
- Small inputs (5 to 30 items). The story's real numbers where they fit.
- Colours only through the theme tokens (`var(--accent)` and friends), so
  Martian Dusk and the four Ayu and Gruvbox themes all work. Illustrations
  use the shared art tokens (`--sky-*`, `--iso-*`, `--paper-*`).
- Text inside an SVG is small on a phone. Prefer HTML (`V.cells`, a grid of
  tiles) when labels must be read; keep SVG for shapes.
- One IIFE per figure in the script at the bottom of the page.

## 3. Check the layout

Run `node tools/check_page.js episodes/<id>.html --shots <scratch dir>` when
Playwright is installed, and look at the screenshots; otherwise `make run` and
look in the browser at desktop and phone width. Then check:

- **Rhythm.** No more than about four paragraphs in a row without a visual,
  code, a key idea, a prediction or a "your move".
- **Order in a scene.** Situation, then the picture or prediction, then the
  tool, then the key idea, then "your move", then the consequence.
- **Code.** At most about 15 lines, beside the prose that explains it. Go in
  `pre > code`; commands and output in `pre.plain`; drawings in `pre.diagram`.
- **Figures.** Controls fit on one line on desktop and wrap cleanly on a phone.
- **Tables** sit inside `.table-wrap`, so on a phone they scroll in their box,
  not the page.
- **Asides** are closed by default, with a summary that says what is inside,
  and are never needed for the checkpoint.
- **Outline.** The sidebar's list of scene headings reads as the day's
  questions, in order, with no topic names.
- **Consistency.** Same classes and patterns as `episodes/s1e01.html`. A new
  pattern goes in `assets/style.css` and in `templates/README.md`.

Fix what you find, check again, and report the changes by scene id.
