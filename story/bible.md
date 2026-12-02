# Kestrel: series bible

Read this before writing or reviewing an episode. Update it after every
episode: the ledgers at the bottom are the series' memory.

## What this is

A serial novel that teaches computer science and engineering in Go. The reader
(Danish, a senior engineer who is new to Go) plays the only software person on
a Mars base and rebuilds its software one sol at a time.

The real goal is a staff-level engineer who interviews well at large
companies. The story is the delivery. If a scene is good fiction and teaches
nothing the reader then has to produce, cut it.

It exists because chapters arranged by topic were thorough and hard to stay
inside. The measure of an episode is whether the reader stays in it for an
hour and leaves able to do something new without the page.

## The contract with the reader

1. **Need before tool.** A scene opens with a job on the base. The Go and the
   computer science arrive only when that job needs them, and no earlier.
2. **Every scene ends in the reader producing something**: a typed prediction
   or code that tests judge. Never more than about 450 words between two
   "your move" blocks.
3. **Jargon last, but always.** The plain idea comes first; the real name and
   its cost are stated before the scene is over. Interviews are held in the
   vocabulary.
4. **Taught once, then it returns unannounced.** After its first scene, a tool
   comes back at least twice inside other jobs with no label saying which tool
   it is. `tools/build.py` lists which callbacks are still owed.
5. **Traps are events, not warnings.** Each rule gets one vivid incident with
   a name (the Airlock Note). The incident ledger below is the reader's
   edge-case checklist.
6. **The reader's old code becomes the brute force.** When the world scales, an
   earlier function of theirs is run against the new data, fails its step
   budget, and has to be replaced. The plot enforces "brute force first, then
   better".
7. **Then without the story.** Every episode ends with two or three bare,
   timed prompts. Every pattern eventually appears in two different
   situations and once bare. Season gates are full mock interviews and never
   get a story.
8. **The story fades.** Scaffolding comes off as the seasons pass: worked
   neighbour examples in Season 1, questions and hint ladders by Season 3,
   design defended in front of a review board by Season 6.

## Rules of the world (these make the computer science matter)

- **Kestrel Base, Mars.** Twelve crew on Sol 1. The resupply ship lands on
  Sol 400. A sol is a Martian day; the clock in the story is "Sol N · HH:MM".
- **Nothing can be downloaded.** The storm wiped the disks and Earth is far
  away. Any structure the base needs, the reader builds. This is why the lab
  uses only Go's standard library.
- **The base computer is slow and small**: a radiation-hardened machine, years
  behind a laptop, with little memory. Counting steps and bytes is survival,
  not style. Give it concrete numbers the first time a scene needs them, and
  record them under "Established facts".
- **Earth is 3 to 22 light-minutes away** each way, depending on the planets,
  and unreachable for about two weeks when the Sun sits between them. Saved for
  Seasons 4 and 5: latency, retries, partitions.
- **Oxygen.** Eight tanks; the regulator cannot draw from a tank under 5 kg;
  the crew burns about 10 kg a sol; the greenhouse returns 9 with the dome
  leaking and 10 patched.
- Physics and engineering stay honest. If a number is invented, it is
  plausible and it is recorded here.

## Cast

Refer to characters by name. Do not give them pronouns.

- **You**: second person, never named. The only person on Mars who writes
  software; new to Go on Sol 1; the base's lead engineer by Season 6.
- **Commander Okafor**: decides. Asks the questions an interviewer asks: "for
  how long?", "what if it doubles?", "why not just…?", "what breaks first?".
  Never technical; always consequences. From Season 2, each episode ends with
  a 60-second spoken report to Okafor.
- **Ines**: botanist, hands-on, the human cost of every bug. Runs the
  greenhouse; fixed the dome leak on Sol 1.
- **K. Vega**: your predecessor, rotated home on the last ship. Left paper
  notes taped around the base (the airlock incident note). A source of lore and
  of hints, used sparingly; never a live character.
- New people arrive only when a season needs them: rover operators (S3), a
  junior engineer and Earth's review board (S6). Add them here when introduced.

## Tone

Warm, dry, concrete. Short sentences. Adults doing a hard job with small
tools. No mascots, points, badges or jokes about coffee. The reward for a
scene is the system working and the story moving. Never "simply", "obviously"
or "trivially".

## Devices (use the same names every time)

- **Scene**: situation → by hand first → the tool (taught on a neighbouring
  job) → your move → consequence. See `templates/README.md`.
- **Stamp**: `Sol 1 · 06:10 · Hab module` under every scene heading.
- **Status board**: the episode's systems as tiles that turn green.
- **Incident**: a named trap that happened in the story, with its rule.
- **Debrief**: the day again in Go's vocabulary (need · Go · trap).
- **Now without the story**: the bare, timed round.
- **Finale program**: `kestrel/cmd/<pkg>` runs the reader's code on the
  story's data when the last checkpoint turns green.
- **Mystery episode**: for behaviour that looks haunted (two slices sharing one
  array, a captured loop variable): symptom, hypothesis, prediction, model.
- **Retrofit episode**: no new idea; a changed requirement forces the reader to
  rewrite earlier code with newer tools.
- **Report to Okafor** (from Season 2): the interview's spoken explanation.

## Season plan

The colony grows as the problems grow. Titles and the list of ideas each
season must cover are in `story/syllabus.json`; order inside a season is the
story's to choose.

| Season | Sols | The world | What it forces |
|---|---|---|---|
| 1 The Blank Prompt | 1 to 7 | One base, one computer | Go from nothing; how values, text and numbers are really stored |
| 2 Dust Season | 8 to 120 | A thousand times more data, nothing downloadable | Cost, the classic data structures built by hand, algorithm patterns |
| 3 Two Rovers | 120 to 200 | Two things happen at once | Memory, the scheduler, concurrency |
| 4 Light-Minutes | 200 to 300 | Messages arrive late, twice or never | Bytes, sockets, protocols, retries, APIs |
| 5 Three Bases | 300 to 400 | Data must survive and agree | Storage engines, transactions, replication, consensus |
| 6 Sol 400 | 400 onward | A colony, a junior, a review board | System design, operations, leadership |

Season 1 sketch (one episode per sol; adjust to how the reader is doing):
Sol 1 the morning check (done). Sol 2 roll call: who is where, the manifest,
the message log (maps, sets, strings). Sol 3 a mystery: a reading changes when
nobody touched it (slice internals, pointers, copying). Sol 4 the crew and
their records (structs, methods, sorting). Sol 5 the base's standing orders
(interfaces, closures, defer). Sol 6 numbers that run out of room (integers,
floats, NaN: the firmware update from the Sol 1 boss round). Sol 7 the base
checks its own software (packages, tests the reader writes), then the
bare-editor baseline gate.

## Ledgers

### Established facts

- Sol 1 tank gauges: 82, 0, 47, 100, 13, 3, 64, 91 kg. Usable at a 5 kg
  floor: 397 kg. Tanks 1 and 5 read low because their valves were iced shut;
  the EVA team freed them on Sol 1 (the gauges have not been re-read since).
- Safe oxygen band in the hab: 19.5% to 23.5%, both ends safe.
- The airlock vents from 100 kPa in holds of 20, ending on 0. Last year a vent
  program's last hold was 20 kPa: "Door released. Two cracked visors."
- The greenhouse dome: 23 panels in rows of 3, 5, 7, 5, 3. Normal seepage is
  up to 5 kPa/hour. The leak was row 2, position 4 (reading 9); Ines patched it.
- The rover parked outside radios readings as text, one a minute.
- Air supply: 39 sols with no greenhouse, 388 with the dome leaking, 400
  (the horizon) with it patched. The wall display reads "ok · 397 kg · 400 sols".
- The storm's static discharge went through the radio mast and wiped the base
  computer's storage. Backups were on the same disk.

### The reader's code so far

- `kestrel/sol1`: `AirStatus(o2 float64, ok bool) string`,
  `UsableOxygen(tanks []int, floor int) int`,
  `VentSteps(pressure, step int) ([]int, error)`,
  `FindLeak(panels [][]int, limit int) (int, int, bool)`,
  `ParseReading(text string) (float64, bool)`,
  `SolsOfAir(oxygen, burn, regrow, horizon int) int`,
  `MorningCheck(radioText string, tanks []int, burn, regrow int) (string, int, int)`;
  constants `RegulatorFloor = 5`, `Horizon = 400`.
- Neighbour examples shown on the page (not the reader's code): `DoorState`,
  `ReadyPacks`, `SuitMinimum`, `FirstOver`, `CrewCount`, `EvaReady`.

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

- The rover's firmware will start sending `NaN` (seeded in the Sol 1 boss
  round). It parses without an error and compares false with everything.
- The tank gauges on 1 and 5 have not been re-read since the valves were freed.
- Who else did Vega leave notes for, and where?
- The radio mast took the discharge. Nobody has inspected it.
