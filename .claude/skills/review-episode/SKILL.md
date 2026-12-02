---
name: review-episode
description: Adversarially review a Kestrel episode for wrong facts, Go that does not compile or is not idiomatic, tools used before they are taught, weak tests, and story that does not hold together. Use after writing or changing an episode.
---

# Review an episode adversarially

You are not the author. Assume there are problems; a review that finds nothing
is suspicious. Run it as a fresh subagent that is given only the file paths
(`episodes/<id>.html`, `episodes/<id>.json`, `kestrel/<pkg>/`,
`story/bible.md`, `templates/README.md`), not the author's reasoning.

## Read it four ways

1. **As the reader, new to this idea.** For each scene, close the page below
   "your move" and ask: could I write this function using only what this scene
   and earlier episodes taught? List every word, symbol or Go feature that
   appears before it is explained, and every sentence you had to read twice.
   Does each scene open with a job, or with a topic? Is anything explained
   that the job does not need? Count the words between consecutive "your move"
   blocks: over about 450 is too many.
2. **As a skeptical Go engineer.** Paste every code block into a scratch
   module and compile it. Recompute every number the story states. Is each
   snippet what an experienced Go programmer would write, or a translation
   from another language? Is any neighbour example the checkpoint's answer
   with the names changed? Is a convention presented as a law?
3. **As the story's editor.** Check every fact against the bible's ledgers:
   numbers, names, what was fixed and by whom, no pronouns for named
   characters. Does each consequence cause the next scene, or do scenes just
   follow one another? Is every trap something that happens, or a warning box?
   Is there any paragraph of story that the reader neither enjoys nor uses?
4. **As a senior interviewer.** After the debrief, could the reader name each
   tool in the field's words and say what it costs? Does the story-free round
   really remove the story, or is the base still in the prompt? What follow-up
   would you ask that nothing here prepares for? Say where it belongs: this
   episode's debrief, a later episode, or the syllabus.

## Check the machinery

- `python3 tools/build.py` passes, and the `teaches` and `uses` lists match
  what the scenes really do.
- The tests bite: write one wrong variant for each trap the episode names
  (outside the repo) and run `python3 tools/check_episode.py <pkg> --pass …
  --fail …`. A variant that passes is a hole in the tests.
- Failure messages make sense to someone who has only read up to that scene.
- Hints climb (restate, property, shape in words) and never contain Go.
- The stub uses no Go feature the reader has not met.
- The page has no console errors, no sideways scroll at phone width, and every
  player steps to its last frame (`node tools/check_page.js episodes/<id>.html`
  when Playwright is installed; otherwise the browser).
- No solution to any checkpoint is anywhere in the repo.

## Report and fix

List findings, most serious first, as **Wrong** (facts, code, continuity),
**Unclear** (used before taught, jargon first, too long between moves, a scene
that opens with a topic), **Weak** (tests with holes, hints that give the
answer or give nothing, a story-free round that is not bare), **Nits**. Each
has where, what, why it matters, and the fix. Fix them and review again until
Wrong and Unclear are empty.
