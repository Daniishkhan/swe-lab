# Kestrel: series bible

Read this before writing or reviewing an episode. Update it after every
episode: the ledgers at the bottom are the series' memory.

## What this is

A serial novel that teaches computer science and engineering in Go. The reader
(Danish, a senior engineer coming from Python and TypeScript, new to Go) plays
the only software person on a Mars base and rebuilds its software one sol at a
time.

The real goal is a **Staff-level engineer (Big Tech L6 — Google L6, Meta E6,
Stripe, Datadog; Backend & Distributed Systems)** ready to interview on a
**3–6 month timeline**. The story is the delivery. If a scene is good fiction
and teaches nothing the reader then has to produce, cut it.

Season 1 intentionally keeps a **zero-assumptions Go warm-up** so Go fluency is
front-loaded and never slows down Seasons 2–6. At the same time, real Staff
engineering is not just filling in blank stubs: the series mixes greenfield
builds with debugging broken recovered systems, underspecified design contracts,
profiling under load, fault injection, and design/code reviews — while running
L6 System Design and real-career Staff behavioral prep in parallel from Week 1.

## The contract with the reader

1. **Need before tool.** A scene opens with a job on the base. The Go and the
   computer science arrive only when that job needs them, and no earlier.
2. **Every scene ends in the reader producing something**: a typed prediction,
   a diagnosis/fix, code judged by tests, or a design/review memo. Never more
   than about 450 words between two "your move" blocks.
3. **Jargon last, but always.** The plain idea comes first; the real Go or CS
   name (`zero value`, `comma-ok`, `early return`, `guard clause`, `backpressure`)
   is explicitly stated in the scene before it ends. From Season 2, always state
   time, space, and allocation cost too. Interviews are held in the vocabulary.
4. **Taught once, then it returns unannounced.** After its first scene, a tool
   comes back at least twice inside other jobs with no label saying which tool
   it is. `tools/build.py` lists which callbacks are still owed.
5. **Traps are named events in the story, not warning boxes.** Each rule gets
   one vivid incident with a name (`The Airlock Note`, `The Wrong Panel`),
   named explicitly inside the scene prose and recorded in the incident ledger.
6. **The reader's old code becomes the brute force.** When the world scales, an
   earlier function of theirs is run against the new data, fails its step,
   memory, or latency budget, and has to be replaced or refactored.
7. **Then without the story — and L6 tracks in parallel from Week 1.** Every
   episode ends with bare, timed prompts with zero Mars framing. In parallel
   from Week 1, the reader runs **1 L6 System Design case** and **1 real-career
   Staff STAR / deep-dive story** per week in the Practice Hub (real Staff
   stories come from your actual career, never from Mars). Season gates are
   full L6 mock interviews and never get a story.
8. **The story fades, and drops cleanly in Season 6.** Scaffolding comes off as
   the seasons pass: zero-assumptions worked examples in Season 1, open
   contracts and profiling by Season 2–3, fault-injected networks and storage in
   Seasons 4–5, and **Season 6 openly drops the Mars framing** for real-world L6
   industry system design, technical strategy, and hiring-committee calibration
   (never stretch a 72-person Mars colony into an ad-click pipeline).

## Checkpoint & episode archetypes (The Staff Toolkit)

Not every checkpoint is a blank `panic("not started")` stub. Mix archetypes as
the seasons advance:

- **Build (`kind: "build"`, default — from S1):** Greenfield function or
  component. Stubs `panic("not started")`.
- **Debug / Recover (`kind: "debug"` — from S1):** Broken code recovered from a
  hardware controller ROM or partial backup. It compiles, passes nothing (or
  only happy paths), and fails on real edge cases, panics, or races. Never
  hangs or OOMs on the unmodified starter file. The reader diagnoses why it
  breaks, fixes it, and (from S1E7 onward) adds a regression test.
- **Open-Contract (`kind: "open"` — from S2):** Tests exercise behavior through
  a narrow public interface, CLI, or wire protocol rather than dictating every
  helper signature or internal data structure. The reader chooses the design
  and defends trade-offs.
- **Scale / Profile / Fault-Injection (`kind: "perf"` — from S2–S5):** Working
  code fails a step counter, `testing.AllocsPerRun` budget, `-race` check,
  latency p99 target, or deterministic fault-injecting transport/disk (dropped,
  duplicated, reordered packets; torn writes). Measure first, then fix without
  breaking callers.
- **Review / RFC / Postmortem (`kind: "review"` — from S3–S6):** Audit a flawed
  PR or design doc from another engineer, or write a 1-page ADR / blameless
  postmortem (options, cost/ROI, org boundaries, rollback) and defend it to
  Okafor or Earth's L6 review board.

## Rules of the world (these make the computer science matter)

- **Kestrel Base, Mars.** Twelve crew on Sol 1. The resupply ship lands on
  Sol 400. A sol is a Martian day; the clock in the story is "Sol N · HH:MM".
- **Nothing can be downloaded.** The storm wiped the main hab disks and Earth is
  far away. Any structure the base needs, the reader builds. This is why the lab
  uses only Go's standard library.
- **Controller ROMs survived where the main disk did not.** Isolated subsystems
  (airlock controller, greenhouse sensor board, rover firmware) still hold
  K. Vega's old, buggy code — a realistic source of broken code to debug and
  harden.
- **The base computer is slow and small**: a radiation-hardened machine, years
  behind a laptop, with little memory. Counting steps and bytes is survival,
  not style. Give it concrete numbers the first time a scene needs them, and
  record them under "Established facts".
- **Earth is 3 to 22 light-minutes away** each way, depending on the planets,
  and unreachable for about two weeks when the Sun sits between them. Saved for
  Seasons 4 and 5: latency, retries, partitions, connection lifecycles.
- **Oxygen.** Eight tanks; the regulator cannot draw from a tank under 5 kg;
  the crew burns about 10 kg a sol; the greenhouse returns 9 with the dome
  leaking and 10 patched.
- Physics and engineering stay honest. If a number is invented, it is
  plausible and it is recorded here.

## Cast

Refer to characters by name. Do not give them pronouns.

- **You**: second person, never named. The only person on Mars who writes
  software; new to Go on Sol 1; the colony's Staff engineer by Season 6.
- **Commander Okafor**: decides. Asks the questions a Staff interviewer asks:
  "for how long?", "what if it doubles?", "why build this instead of reusing?",
  "what breaks first?", "what does it cost to migrate?". Never technical; always
  consequences. From Season 2, each episode ends with a 60-second spoken report
  to Okafor.
- **Ines**: botanist, hands-on, the human cost of every bug. Runs the
  greenhouse; fixed the dome leak on Sol 1.
- **K. Vega**: your predecessor, rotated home on the last ship. Left paper
  notes taped around the base (the airlock incident note) and buggy code on
  surviving hardware controllers. A source of lore, real bugs to debug, and
  hints, used sparingly; never a live character.
- New people arrive only when a season needs them: rover operators (S3),
  outpost leads (S5), a junior engineer and Earth's L6 review board (S6). Add
  them here when introduced.

## Tone

Warm, dry, concrete. Short sentences. Adults doing a hard job with small
tools. No mascots, points, badges or jokes about coffee. The reward for a
scene is the system working and the story moving. Never "simply", "obviously"
or "trivially".

## Devices (use the same names every time)

- **Scene**: situation → by hand first → the tool (taught on a genuinely
  different neighbouring job, never a renamed clone) → your move (build, debug,
  open-contract, perf, or review) → consequence. See `templates/README.md`.
- **Stamp**: `Sol 1 · 06:10 · Hab module` under every scene heading.
- **Status board**: the episode's systems as tiles that turn green.
- **Incident**: a named trap that happened in the story, named explicitly in
  the scene prose and recorded in the ledger.
- **Debrief**: the day again in Go's and the field's vocabulary (need · term ·
  trap, plus cost from Season 2).
- **Now without the story**: the bare, timed round — zero Mars or base names.
- **Finale program**: `kestrel/cmd/<pkg>` runs the reader's code on the
  story's data when the last checkpoint turns green.
- **Mystery episode**: for behaviour that looks haunted (two slices sharing one
  array, a goroutine leak, a captured loop variable): symptom, hypothesis,
  prediction, model.
- **Retrofit episode**: no new idea; a changed requirement or scale jump forces
  the reader to profile, debug, or rewrite earlier code with newer tools.
- **Report to Okafor** (from Season 2): the interview's spoken explanation.

## Season plan

The colony grows as the problems grow. Titles and the list of ideas each
season must cover are in `story/syllabus.json`; order inside a season is the
story's to choose. In parallel from Week 1, the reader runs the **Parallel L6
Weekly Track** (1 L6 System Design case + 1 real-career Staff STAR/deep-dive
story per week in `practice.html`).

| Season | Sols | The world | What it forces |
|---|---|---|---|
| 1 The Blank Prompt | 1 to 7 | One base, one computer, surviving controller ROMs | Zero-assumptions Go from nothing; debugging broken code; how values, text and numbers are really stored |
| 2 Dust Season | 8 to 120 | A thousand times more data, nothing downloadable | Cost, classic data structures built by hand, algorithm patterns, open contracts |
| 3 Two Rovers | 120 to 200 | Two things happen at once | Memory, scheduler, concurrency, live profiling (`pprof`, `-race`, goroutine leaks) |
| 4 Light-Minutes | 200 to 300 | Messages arrive late, twice or never | Bytes, sockets, connection pooling & `TIME_WAIT`, wire debugging, fault-injection testing, protocols, retries, APIs |
| 5 Three Bases | 300 to 400 | Data must survive and agree across outposts | Storage engines, transactions, replication, consensus, crash recovery under fault injection |
| 6 Staff / L6 Track | Industry & Review Board | Story fades out into real-world Staff engineering | L6 ambiguity framing, build-vs-buy & cost math, cross-org architecture, industry system design cases, technical strategy, L6 full-loop calibration |

Season 1 sketch (one episode per sol; adjust to how the reader is doing):
Sol 1 the morning check (done: 5 build + 2 debug checkpoints). Sol 2 roll call:
who is where, the manifest, the message log (maps, sets, strings). Sol 3 a
mystery: a reading changes when nobody touched it (slice internals, pointers,
copying). Sol 4 the crew and their records (structs, methods, sorting). Sol 5
the base's standing orders (interfaces, closures, defer). Sol 6 numbers that
run out of room (integers, floats, NaN: the rover firmware update). Sol 7 the
base checks its own software (packages, tests the reader writes, writing
regression tests for recovered bugs), then the bare-editor baseline gate.

## Ledgers

### Established facts

- Sol 1 tank gauges: 82, 0, 47, 100, 13, 3, 64, 91 kg. Usable at a 5 kg
  floor: 397 kg. Tanks 1 and 5 read low because their valves were iced shut;
  the EVA team freed them on Sol 1 (the gauges have not been re-read since).
- Safe oxygen band in the hab: 19.5% to 23.5%, both ends safe.
- The airlock vents from 100 kPa in holds of 20, ending on 0. Its local
  controller ROM survived the storm with K. Vega's buggy `VentSteps` still on
  it (last hold was 20 kPa: "Door released. Two cracked visors.", plus a
  silent `[0]` return on invalid step and no check for negative pressure).
- The greenhouse dome: 23 panels in rows of 3, 5, 7, 5, 3. Normal seepage is
  up to 5 kPa/hour. Its local sensor board survived with K. Vega's buggy
  `FindLeak` (assumed rectangular rows using `len(panels[0])`, used `>=`
  instead of `>`, and used `break` which only left the inner loop). The leak
  was row 2, position 4 (reading 9); Ines patched it.
- The rover parked outside radios readings as text, one a minute.
- Air supply: 39 sols with no greenhouse, 388 with the dome leaking, 400
  (the horizon) with it patched. The wall display reads "ok · 397 kg · 400 sols".
- The storm's static discharge went through the radio mast and wiped the main
  hab computer's storage. Backups were on the same disk. Isolated controller
  ROMs (airlock, greenhouse) survived with K. Vega's unpatched code.

### The reader's code so far

- `kestrel/sol1`: `AirStatus(o2 float64, ok bool) string`,
  `UsableOxygen(tanks []int, floor int) int`,
  `VentSteps(pressure, step int) ([]int, error)` *(debugged from Vega's ROM)*,
  `FindLeak(panels [][]int, limit int) (int, int, bool)` *(debugged from Vega's sensor board)*,
  `ParseReading(text string) (float64, bool)`,
  `SolsOfAir(oxygen, burn, regrow, horizon int) int`,
  `MorningCheck(radioText string, tanks []int, burn, regrow int) (string, int, int)`;
  constants `RegulatorFloor = 5`, `Horizon = 400`.
- Neighbour examples shown on the page (not the reader's code): `DoorState`,
  `ReadyPacks`, `SuitMinimum`, `SuitPressure`, `FirstOver`, `ManifestCount`,
  `CanLaunchEVA`.

### Incident ledger

| Incident | Rule | Episode |
|---|---|---|
| The Quiet Alarm | Two separate ifs both run; one outcome needs one chain | s1e01 |
| The Breach Nobody Saw | Zero is data; "missing" needs an ok beside the value | s1e01 |
| The Airlock Note | A loop's condition is asked before every turn; the value that fails it never runs | s1e01 |
| The Wrong Panel | break leaves one loop; return leaves the search | s1e01 |
| The Zero That Wasn't | A discarded error leaves a zero value that looks like data | s1e01 |
| The Good-News Loop | Point at the line that ends the loop; if none, add a second exit | s1e01 |

### Open threads

- The rover's firmware will start sending `NaN` (mentioned in Sol 2's telemetry
  note, saved for Sol 6). It parses without an error and compares false with
  everything.
- The tank gauges on 1 and 5 have not been re-read since the valves were freed.
- What other controller ROMs survived with K. Vega's unpatched code, and where
  else did Vega leave notes?
- The radio mast took the discharge. Nobody has inspected it.
