#!/usr/bin/env python3
"""
Prove an episode's tests do their job, without putting a solution in the repo.

  python3 tools/check_episode.py sol1 --pass ~/scratch/ref.go --fail ~/scratch/two_ifs.go

Checks that:
  - the stub in the repo is still unwritten (every function panics "not started")
    and fails its tests,
  - every --pass file (a reference solution) passes the tests,
  - every --fail file (one deliberate mistake per file, ideally one per trap the
    episode teaches) fails them.

Each solution replaces kestrel/<package>/<package>.go in its own temporary copy
of the kestrel module, so nothing in the repo changes. Solution files must live
outside the repo. If the package imports the reader's earlier packages, hand in
references for those too:  --also sol1=~/scratch/ref_sol1.go
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODULE = ROOT / "kestrel"


def run_tests(module: Path, package: str) -> tuple[bool, str]:
    proc = subprocess.run(["go", "test", "-count=1", "-timeout", "120s", f"./{package}/"],
                          cwd=module, capture_output=True, text=True)
    lines = [l for l in (proc.stdout + proc.stderr).splitlines() if l.strip()]
    failed = [l.strip() for l in lines if l.startswith("--- FAIL")]
    build = [l for l in lines if re.match(r"^\S+\.go:\d+", l)]
    return proc.returncode == 0, "\n".join((build or failed)[:8] + lines[-1:])


def check(package: str, solution: Path | None, also: dict[str, Path], want_pass: bool) -> bool:
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / "kestrel"
        shutil.copytree(MODULE, work)
        shutil.copy(ROOT / ".tool-versions", Path(tmp) / ".tool-versions")
        for name, path in also.items():
            shutil.copy(path, work / name / f"{name}.go")
        if solution:
            shutil.copy(solution, work / package / f"{package}.go")
        ok, summary = run_tests(work, package)
    good = ok == want_pass
    label = solution.name if solution else "stub"
    print(f"{'ok  ' if good else 'FAIL'} {label}: expected {'pass' if want_pass else 'fail'}")
    print("     " + summary.replace("\n", "\n     "))
    return good


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("package", help="the episode's Go package under kestrel/, e.g. sol1")
    ap.add_argument("--pass", dest="passing", type=Path, action="append", default=[], help="solution that must pass")
    ap.add_argument("--fail", dest="failing", type=Path, action="append", default=[], help="solution that must fail")
    ap.add_argument("--also", action="append", default=[], metavar="PKG=FILE", help="reference for an earlier package this one imports")
    args = ap.parse_args()

    stub = MODULE / args.package / f"{args.package}.go"
    if not stub.exists():
        sys.exit(f"No {stub.relative_to(ROOT)}.")
    also = {}
    for item in args.also:
        name, _, path = item.partition("=")
        also[name] = Path(path).expanduser()
    for p in args.passing + args.failing + list(also.values()):
        if not p.is_file():
            sys.exit(f"{p} is not a file.")
        if p.resolve().is_relative_to(ROOT):
            sys.exit(f"{p} is inside the repo. Keep solutions in a scratch folder outside it.")

    ok = True
    text = stub.read_text(encoding="utf-8")
    funcs = len(re.findall(r"^func ", text, re.M))
    todo = text.count('panic("not started")')
    expected_todo = funcs
    for ef in sorted((ROOT / "episodes").glob("*.json")):
        ep = json.loads(ef.read_text(encoding="utf-8"))
        if ep.get("package") == args.package:
            cps = ep.get("checkpoints", [])
            expected_todo = sum(1 for cp in cps if cp.get("kind", "build") == "build")
            break
    if todo < expected_todo:
        print(f"note {stub.relative_to(ROOT)}: {todo} of {expected_todo} build stubs are still unwritten (the reader has started, or a solution is in the repo)")
    else:
        ok &= check(args.package, None, also, want_pass=False)
    for p in args.passing:
        ok &= check(args.package, p, also, want_pass=True)
    for p in args.failing:
        ok &= check(args.package, p, also, want_pass=False)
    if not args.passing:
        print("note: no --pass solution given, so only the stub was checked.")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
