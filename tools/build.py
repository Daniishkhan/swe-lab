#!/usr/bin/env python3
"""
Regenerate assets/story.js, the data file every page reads, and check that the
story still hangs together.

It combines:
  story/syllabus.json      the seasons and every concept the story must teach
  episodes/<id>.json       an episode's checkpoints: what each teaches and uses,
                           its named incidents, its hints
  episodes/<id>.html       the episode's page
  kestrel/<package>/       the reader's Go package and its tests

It fails (exit 1) when:
  - an episode has no page, names an unknown season, or its package is missing
  - a checkpoint has no "your move" block on the page, or the page has one too many
  - a test belongs to no checkpoint, or a checkpoint matches no test
  - a checkpoint teaches or uses a concept the syllabus does not list
  - a checkpoint uses a concept that no earlier checkpoint has taught

and it reports, without failing, which taught concepts are still owed a
callback: every tool should come back at least twice, unannounced, after the
scene that taught it.

Usage:  python3 tools/build.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEST_FUNC = re.compile(r"^func (Test\w+)\(", re.M)


def main() -> int:
    syllabus = json.loads((ROOT / "story" / "syllabus.json").read_text(encoding="utf-8"))
    seasons = {s["id"]: s for s in syllabus["seasons"]}
    concepts = {c["id"]: dict(c, season=s["id"]) for s in syllabus["seasons"] for c in s["concepts"]}
    errors, warnings = [], []

    episodes = []
    taught: dict[str, tuple[str, int]] = {}  # concept -> (episode, checkpoint) that taught it
    uses: dict[str, int] = {}                # concept -> later uses
    per_season: dict[str, int] = {}
    for f in sorted((ROOT / "episodes").glob("*.json")):
        ep = json.loads(f.read_text(encoding="utf-8"))
        eid = ep.get("id", f.stem)
        if eid != f.stem:
            errors.append(f"{f.name}: id is {eid!r}, expected {f.stem!r}")
        page = f.with_suffix(".html")
        html = page.read_text(encoding="utf-8") if page.exists() else ""
        if not html:
            errors.append(f"{eid}: no page {page.name}")
        elif f'name="episode" content="{eid}"' not in html:
            errors.append(f'{eid}: {page.name} lacks <meta name="episode" content="{eid}">')
        if ep.get("season") not in seasons:
            errors.append(f"{eid}: unknown season {ep.get('season')!r}")
            continue
        per_season[ep["season"]] = per_season.get(ep["season"], 0) + 1

        cps = ep.get("checkpoints", [])
        on_page = sorted({int(n) for n in re.findall(r'class="checkpoint" data-cp="(\d+)"', html)})
        if html and on_page != list(range(1, len(cps) + 1)):
            errors.append(f"{eid}: page has 'your move' blocks {on_page}, the episode has checkpoints 1..{len(cps)}")

        pkg = ROOT / "kestrel" / ep.get("package", "")
        tests = []
        if not ep.get("package") or not (pkg / f"{ep['package']}.go").exists():
            errors.append(f"{eid}: no kestrel/{ep.get('package')}/{ep.get('package')}.go")
        else:
            for tf in sorted(pkg.glob("*_test.go")):
                tests += TEST_FUNC.findall(tf.read_text(encoding="utf-8"))
        claimed = set()
        valid_kinds = {"build", "debug", "open", "perf", "review"}
        for i, cp in enumerate(cps, 1):
            kind = cp.get("kind", "build")
            if kind not in valid_kinds:
                errors.append(f"{eid} checkpoint {i}: unknown kind {kind!r} (expected one of {sorted(valid_kinds)})")
            pats = cp.get("match", [])
            pats = [pats] if isinstance(pats, str) else pats
            mine = [t for t in tests if t not in claimed and any(p in t for p in pats)]
            claimed.update(mine)
            if tests and not mine:
                errors.append(f"{eid} checkpoint {i} ({cp.get('title')}): no test matches {pats}")
            for cid in cp.get("teaches", []):
                if cid not in concepts:
                    errors.append(f"{eid} checkpoint {i}: teaches unknown concept {cid}")
                elif cid in taught:
                    warnings.append(f"{eid} checkpoint {i}: {cid} was already taught in {taught[cid][0]}")
                else:
                    taught[cid] = (eid, i)
            for cid in cp.get("uses", []):
                if cid not in concepts:
                    errors.append(f"{eid} checkpoint {i}: uses unknown concept {cid}")
                elif cid not in taught:
                    errors.append(f"{eid} checkpoint {i}: uses {cid} before any checkpoint has taught it")
                elif cid not in cp.get("teaches", []):
                    uses[cid] = uses.get(cid, 0) + 1
        for t in tests:
            if t not in claimed:
                errors.append(f"{eid}: test {t} belongs to no checkpoint")

        episodes.append({
            "id": eid, "season": ep["season"], "no": per_season[ep["season"]], "sol": ep.get("sol"),
            "title": ep.get("title", eid), "file": f"episodes/{page.name}", "package": ep.get("package"),
            "checkpoints": [{"title": cp.get("title", ""), "kind": cp.get("kind", "build"), "build": cp.get("build", ""), "anchor": cp.get("read", ""),
                             "incidents": cp.get("incidents", [])} for cp in cps],
        })

    out = {
        "title": syllabus["title"], "premise": syllabus["premise"],
        "parallel_track": syllabus.get("parallel_track", []),
        "seasons": [{"id": s["id"], "no": k, "title": s["title"], "sols": s["sols"], "language": s["language"],
                     "world": s["world"], "forces": s["forces"], "gates": s.get("gates", []),
                     "concepts": len(s["concepts"]),
                     "taught": sum(1 for c in s["concepts"] if c["id"] in taught)}
                    for k, s in enumerate(syllabus["seasons"], 1)],
        "episodes": episodes,
        "concepts": [{"id": cid, "name": concepts[cid]["name"], "detail": concepts[cid]["detail"], "episode": e, "cp": i}
                     for cid, (e, i) in taught.items()],
    }
    for w in warnings:
        print("warning:", w)
    if errors:
        print("The story does not hang together:", *errors, sep="\n  ")
        return 1
    js = "// Generated by tools/build.py from story/syllabus.json and episodes/*.json. Do not edit.\n"
    js += "window.STORY = " + json.dumps(out, indent=1, ensure_ascii=False) + ";\n"
    (ROOT / "assets" / "story.js").write_text(js, encoding="utf-8")

    progress = ROOT / "assets" / "progress.js"
    if not progress.exists():
        progress.write_text("// Written by tools/play.py as checkpoints pass. The pages read it to light up tiles.\nwindow.PROGRESS = {};\n")

    print(f"assets/story.js: {len(out['seasons'])} seasons, {len(episodes)} episode{'s' if len(episodes) != 1 else ''}, "
          f"{len(taught)} of {len(concepts)} concepts taught")
    owed = [f"{cid} ({uses.get(cid, 0)}/2)" for cid in taught if uses.get(cid, 0) < 2]
    if owed:
        print("callbacks owed (a taught tool should return twice, unannounced): " + ", ".join(owed))
    return 0


if __name__ == "__main__":
    sys.exit(main())
