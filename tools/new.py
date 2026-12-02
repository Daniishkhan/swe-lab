#!/usr/bin/env python3
"""
Scaffold a new episode, or a worksheet for the story-free side, from templates/.

  python3 tools/new.py episode s1e02 sol2 "Sol 2 · Roll Call"
  python3 tools/new.py case     "Distributed rate limiter"
  python3 tools/new.py lld      "Parking lot"
  python3 tools/new.py story    "Led the payments migration"
  python3 tools/new.py deepdive "Checkout service rewrite"

An episode gets four files plus a finale program:
  episodes/<id>.html, episodes/<id>.json,
  kestrel/<pkg>/<pkg>.go, kestrel/<pkg>/<pkg>_test.go, kestrel/cmd/<pkg>/main.go
"""
from __future__ import annotations

import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
T = ROOT / "templates"


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def fill(text: str, **kw) -> str:
    for k, v in kw.items():
        text = text.replace("{{" + k + "}}", str(v))
    return text


def write(path: Path, text: str) -> None:
    if path.exists():
        sys.exit(f"{path.relative_to(ROOT)} already exists; not overwriting.")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    print("created", path.relative_to(ROOT))


def main(argv: list[str]) -> None:
    if len(argv) < 2:
        sys.exit(__doc__)
    kind = argv[0]
    if kind == "episode":
        if len(argv) < 4 or not re.fullmatch(r"s\d+e\d\d", argv[1]) or not re.fullmatch(r"[a-z][a-z0-9]*", argv[2]):
            sys.exit(__doc__)
        eid, pkg, title = argv[1], argv[2], argv[3]
        season = eid.split("e")[0]
        seasons = {s["id"]: (k, s) for k, s in enumerate(json.loads((ROOT / "story" / "syllabus.json").read_text())["seasons"], 1)}
        if season not in seasons:
            sys.exit(f"No season {season} in story/syllabus.json.")
        no, s = seasons[season]
        kw = dict(ID=eid, PKG=pkg, TITLE=title, SEASON=season, SEASON_NO=no, SEASON_TITLE=s["title"], EP_NO=int(eid.split("e")[1]))
        write(ROOT / "episodes" / f"{eid}.html", fill((T / "episode.html").read_text(), **kw))
        write(ROOT / "episodes" / f"{eid}.json", fill((T / "episode.json").read_text(), **kw))
        write(ROOT / "kestrel" / pkg / f"{pkg}.go", fill((T / "stub.go.tmpl").read_text(), **kw))
        write(ROOT / "kestrel" / pkg / f"{pkg}_test.go", fill((T / "stub_test.go.tmpl").read_text(), **kw))
        write(ROOT / "kestrel" / "cmd" / pkg / "main.go", fill((T / "main.go.tmpl").read_text(), **kw))
        print("next: write the episode (see templates/README.md), then python3 tools/build.py")
    elif kind in ("case", "lld", "story", "deepdive"):
        tpl = {"case": "design-case.md", "lld": "lld-worksheet.md", "story": "star-story.md", "deepdive": "deep-dive.md"}[kind]
        title = argv[1]
        write(ROOT / "worksheets" / kind / f"{slugify(title)}.md",
              fill((T / "worksheets" / tpl).read_text(), TITLE=title, DATE=dt.date.today().isoformat()))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
