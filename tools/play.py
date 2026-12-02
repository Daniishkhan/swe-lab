#!/usr/bin/env python3
"""
Play an episode: the judge that sits beside your editor.

  python3 tools/play.py              # the episode you are on, re-run on every save
  python3 tools/play.py --once       # run once and stop
  python3 tools/play.py --hint       # one more hint for the checkpoint you are on
  python3 tools/play.py --status     # every episode and how far you are
  python3 tools/play.py --report     # time, runs and hints per checkpoint
  python3 tools/play.py s1e01        # a particular episode

An episode is a page (episodes/<id>.html), a Go package of yours
(kestrel/<package>/) and a list of checkpoints (episodes/<id>.json). This
script runs `go test` on the package and shows the tests as that list: every
checkpoint that is green, then the detail of the FIRST one that is not (its
scene, what to build, the first failing check, any hints you asked for), then
only the titles of the rest.

When every checkpoint is green it runs the episode's finale program (your code
on the story's data) and prints the boss round: the same skills with the story
taken off.

It keeps two files up to date:
  assets/progress.js   what the pages read to light up tiles and checkpoints
  .play-state.json     when each checkpoint was first seen and cleared, how many
                       runs and hints it took (git-ignored; the next episode is
                       written with this in hand)
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import textwrap
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

COLOR = sys.stdout.isatty() and not os.environ.get("NO_COLOR")


def paint(code: str, s: str) -> str:
    return f"\033[{code}m{s}\033[0m" if COLOR else s


def bold(s): return paint("1", s)
def dim(s): return paint("2", s)
def green(s): return paint("32", s)
def red(s): return paint("31", s)
def yellow(s): return paint("33", s)
def cyan(s): return paint("36", s)


def width() -> int:
    return max(60, min(shutil.get_terminal_size((96, 30)).columns, 100))


def wrap(text, indent: str) -> str:
    paras = text if isinstance(text, list) else str(text).split("\n\n")
    return "\n\n".join(textwrap.fill(" ".join(p.split()), width() - 2, initial_indent=indent, subsequent_indent=indent) for p in paras)


# ------------------------------------------------------------------ episodes

def load_episodes(root: Path) -> list[dict]:
    eps = []
    for f in sorted((root / "episodes").glob("*.json")):
        try:
            ep = json.loads(f.read_text(encoding="utf-8"))
        except ValueError as e:
            sys.exit(f"{f.name} is not valid JSON: {e}")
        ep.setdefault("id", f.stem)
        eps.append(ep)
    return eps


def load(path: Path) -> dict:
    try:
        return json.loads(path.read_text())
    except (OSError, ValueError):
        return {}


def pick(eps: list[dict], state: dict, wanted: str | None) -> dict:
    if not eps:
        sys.exit("No episodes yet (episodes/*.json).")
    if wanted:
        hit = [e for e in eps if wanted in (e["id"], e.get("package"))]
        if not hit:
            sys.exit(f"No episode called {wanted}. Try --status.")
        return hit[0]
    return next((e for e in eps if not state.get(e["id"], {}).get("done")), eps[-1])


# ------------------------------------------------------------------ running go test

TEST_FUNC = re.compile(r"^func (Test\w+)\(", re.M)
NOISE = re.compile(r"^(=== |--- |PASS$|FAIL$|FAIL\t|ok  \t|exit status )")
WHERE = re.compile(r"^\s*\S+_test\.go:\d+: ")


def declared_tests(pkg: Path) -> list[str]:
    names = []
    for f in sorted(pkg.glob("*_test.go")):
        names += TEST_FUNC.findall(f.read_text(encoding="utf-8"))
    return names


def go_test(module: Path, package: str, timeout: int) -> tuple[list[dict], list[str], str]:
    """Returns (tests in file order, compiler complaints, why the run was cut short)."""
    names = declared_tests(module / package)
    tests = {n: {"name": n, "ok": False, "ran": False, "lines": []} for n in names}
    try:
        proc = subprocess.run(["go", "test", "-json", "-count=1", "-timeout", f"{timeout}s", f"./{package}/"],
                              cwd=module, capture_output=True, text=True, timeout=timeout + 30)
    except FileNotFoundError:
        sys.exit("Go is not on your PATH. This repo pins it in .tool-versions: run `mise install`, then try again.")
    except subprocess.TimeoutExpired:
        return list(tests.values()), [], f"The tests ran for over {timeout} seconds and were stopped."
    build, stopped = [], ""
    for raw in proc.stdout.splitlines():
        try:
            ev = json.loads(raw)
        except ValueError:
            continue
        action, out = ev.get("Action"), ev.get("Output", "")
        if action == "build-output":
            if out.strip() and not out.startswith("#"):
                build.append(out.rstrip())
            continue
        if "JUDGE-STOP:" in out:
            stopped = out.split("JUDGE-STOP:", 1)[1].strip()
        if "panic: test timed out" in out:
            stopped = f"The tests ran for over {timeout} seconds and were stopped. A loop with no way out?"
        name = (ev.get("Test") or "").split("/")[0]
        if not name:
            continue
        t = tests.setdefault(name, {"name": name, "ok": False, "ran": False, "lines": []})
        t["ran"] = True
        if action == "output":
            line = out.rstrip("\n")
            if line.strip() and not NOISE.match(line.strip()) and "JUDGE-STOP:" not in line:
                t["lines"].append(WHERE.sub("", line).strip())
        elif action == "pass" and "/" not in ev["Test"]:
            t["ok"] = True
    if proc.returncode != 0 and not build and not any(t["ran"] for t in tests.values()) and not stopped:
        build = [l for l in (proc.stdout + proc.stderr).splitlines() if l.strip()][-8:]
    return list(tests.values()), build, stopped


# ------------------------------------------------------------------ the ladder

def build_ladder(ep: dict, tests: list[dict]) -> list[dict]:
    rungs = [dict(cp, tests=[]) for cp in ep.get("checkpoints", [])]
    loose = []
    for t in tests:
        for r in rungs:
            pats = r.get("match", [])
            pats = [pats] if isinstance(pats, str) else pats
            if any(p in t["name"] for p in pats):
                r["tests"].append(t)
                break
        else:
            loose.append(t)
    if loose or not rungs:
        rungs.append({"title": "Loose ends (tests no checkpoint claims)", "tests": loose})
    return rungs


def is_green(r: dict) -> bool:
    return bool(r["tests"]) and all(t["ok"] for t in r["tests"])


def not_started(t: dict) -> bool:
    return any(l.startswith("not started") for l in t["lines"])


# ------------------------------------------------------------------ progress

def save(root: Path, ep: dict, rungs: list[dict], count_run: bool) -> list[int]:
    """Update .play-state.json and assets/progress.js. Returns checkpoints cleared just now."""
    path = root / ".play-state.json"
    state = load(path)
    mine = state.setdefault(ep["id"], {})
    for key in ("seen", "cleared", "runs", "hints"):
        mine.setdefault(key, {})
    now = dt.datetime.now().isoformat(timespec="seconds")
    cur = next((i for i, r in enumerate(rungs) if not is_green(r)), None)
    fresh = []
    for i, r in enumerate(rungs):
        k = str(i + 1)
        if is_green(r) and k not in mine["cleared"]:
            mine["cleared"][k] = now
            mine["seen"].setdefault(k, now)
            if count_run:
                mine["runs"][k] = mine["runs"].get(k, 0) + 1
            fresh.append(i)
    if cur is not None:
        k = str(cur + 1)
        # Only mark a checkpoint seen/counted on an actual save that was aimed at it
        # (not on initial startup and not on the save that just cleared an earlier one).
        if count_run and not fresh:
            mine["seen"].setdefault(k, now)
            mine["runs"][k] = mine["runs"].get(k, 0) + 1
    elif "done" not in mine:
        mine["done"] = now
    mine["last"] = [{"passed": sum(t["ok"] for t in r["tests"]), "total": len(r["tests"])} for r in rungs]
    path.write_text(json.dumps(state, indent=1))
    write_progress(root, state)
    return fresh


def write_progress(root: Path, state: dict) -> None:
    out = {eid: {"checkpoints": s["last"], "done": "done" in s} for eid, s in sorted(state.items()) if s.get("last")}
    text = "// Written by tools/play.py as checkpoints pass. The pages read it to light up tiles.\nwindow.PROGRESS = " + json.dumps(out, indent=1) + ";\n"
    path = root / "assets" / "progress.js"
    if not path.exists() or path.read_text() != text:
        path.write_text(text)


# ------------------------------------------------------------------ printing

def show(root: Path, ep: dict, rungs: list[dict], fresh: list[int], hints: int, brief: bool, next_ep: dict | None) -> None:
    done = [is_green(r) for r in rungs]
    cur = next((i for i, ok in enumerate(done) if not ok), None)
    page = root / "episodes" / f"{ep['id']}.html"
    print()
    print(" " + bold(cyan("KESTREL")) + "  " + bold(ep.get("title", ep["id"])) + dim(f"   {ep['id']} · kestrel/{ep['package']}/{ep['package']}.go"))
    bar = "".join(green("■") if ok else dim("□") for ok in done)
    print(f" {bar}  {sum(done)} of {len(rungs)} online")
    if ep.get("brief") and (brief or (cur == 0 and not fresh)):
        print()
        print(wrap(ep["brief"], "   "))
    print()
    for i in fresh:
        print(" " + green(bold(f"★ Online: {rungs[i]['title']}")))
    if fresh:
        print()

    pad = max(len(r["title"]) for r in rungs) + 2
    for i, r in enumerate(rungs):
        n_ok, n = sum(t["ok"] for t in r["tests"]), len(r["tests"])
        kind = r.get("kind", "build")
        tag = f" [{kind}]" if kind != "build" else ""
        if done[i]:
            print(f" {green('✔')} {i + 1:>2}  {r['title']:<{pad}}{dim(f'{n_ok}/{n}')}")
        elif i == cur:
            print(f" {yellow('▶')} {bold(f'{i + 1:>2}  ' + r['title'].ljust(pad))}{n_ok}/{n}   {yellow('← you are here')}{dim(tag)}")
            print()
            if r.get("story"):
                print(wrap(r["story"], "       "))
                print()
            if r.get("build"):
                label = "Debug: " if kind == "debug" else "Build: "
                target = r["build"].removeprefix("Debug ").removeprefix("debug ") if kind == "debug" else r["build"]
                print("       " + bold(label) + target)
            if r.get("read") and page.exists():
                print("       " + dim("Scene: ") + f"file://{page}{r['read']}")
            failing = [t for t in r["tests"] if not t["ok"]]
            if failing:
                t = failing[0]
                print()
                print("       " + red("✖ " + t["name"]))
                if not t["ran"]:
                    lines = ["did not run: the tests were stopped before reaching it"]
                elif not_started(t):
                    lines = ['not started: replace the panic("not started") line with your code']
                else:
                    lines = t["lines"][:6] or ["failed without a message"]
                for line in lines:
                    for part in textwrap.wrap(line, width() - 11, subsequent_indent="  ")[:5] or [""]:
                        print("         " + part)
                if len(failing) > 1:
                    print("       " + dim(f"(+{len(failing) - 1} more check{'s' if len(failing) > 2 else ''} waiting in this checkpoint)"))
            all_hints = r.get("hints", [])
            for k, hint in enumerate(all_hints[:hints]):
                print()
                print(wrap(f"Hint {k + 1} of {len(all_hints)}: {hint}", "       "))
            if all_hints and hints < len(all_hints):
                print()
                print("       " + dim(f"Stuck for more than ten minutes? `make hint` ({len(all_hints) - hints} left)"))
            print()
        else:
            mark = green("✔") if n and n_ok == n else dim("·")
            print(f" {mark} {dim(f'{i + 1:>2}  ' + r['title'] + tag)}")

    if cur is None:
        print()
        print(" " + green(bold("Every system is online.")))
        if ep.get("demo"):
            out = run_demo(root, ep["demo"])
            if out:
                print()
                print(textwrap.indent(out.rstrip(), "   "))
        if ep.get("boss"):
            print()
            print(" " + bold(yellow("NOW WITHOUT THE STORY")) + dim("  blank editor, timer on, no running the code"))
            for item in ep["boss"]:
                print(wrap("• " + item, "   "))
        print()
        if next_ep:
            print(" " + dim(f"Next: {next_ep.get('title', next_ep['id'])}. Open episodes/{next_ep['id']}.html and keep `make play` running."))
        else:
            print(wrap("That is the last episode written so far. They are written one ahead, using how this one went: "
                       "ask Claude for the next episode.", " "))
    print()


def run_demo(root: Path, target: str) -> str:
    try:
        p = subprocess.run(["go", "run", target], cwd=root / "kestrel", capture_output=True, text=True, timeout=60)
    except (subprocess.TimeoutExpired, FileNotFoundError):
        return ""
    return p.stdout if p.returncode == 0 else ""


def show_broken(ep: dict, build: list[str]) -> None:
    print()
    print(" " + red(bold(f"kestrel/{ep['package']} does not compile yet")) + dim("  (Go checks the whole file before running any of it)"))
    for line in build[:10]:
        print("   " + line[: width() - 4])
    print()
    print(wrap("Each line is file:line:column and the complaint. Fix the first one and save; later ones are often echoes of it.", "   "))
    print()


# ------------------------------------------------------------------ commands

def once(root: Path, ep: dict, eps: list[dict], timeout: int, brief: bool, keep: bool, add_hint: bool = False, count_run: bool = True) -> None:
    module = root / "kestrel"
    if not (module / ep["package"]).is_dir():
        sys.exit(f"No package kestrel/{ep['package']}/ for {ep['id']}.")
    state = load(root / ".play-state.json")
    for need in ep.get("requires", []):
        if not state.get(need, {}).get("done") and keep:
            print(f"\n {yellow('This episode builds on ' + need)}, which is not finished yet. Run: make play K={need}\n")
            return
    tests, build, stopped = go_test(module, ep["package"], timeout)
    if build:
        show_broken(ep, build)
        return
    rungs = build_ladder(ep, tests)
    fresh = save(root, ep, rungs, count_run) if keep else []
    cur = next((i for i, r in enumerate(rungs) if not is_green(r)), None)
    hints = 0
    if cur is not None and keep:
        path = root / ".play-state.json"
        state = load(path)
        used = state[ep["id"]]["hints"]
        k = str(cur + 1)
        if add_hint:
            used[k] = min(used.get(k, 0) + 1, len(rungs[cur].get("hints", [])))
            path.write_text(json.dumps(state, indent=1))
        hints = used.get(k, 0)
    elif cur is not None and add_hint:
        hints = 1
    if stopped:
        print("\n " + red(bold("The run was cut short. ")) + stopped)
    later = eps[eps.index(ep) + 1:] if ep in eps else []
    show(root, ep, rungs, fresh, hints, brief, later[0] if later else None)


def watch(root: Path, ep: dict, eps: list[dict], timeout: int, keep: bool) -> None:
    pkg = root / "kestrel" / ep["package"]
    meta = root / "episodes" / f"{ep['id']}.json"
    seen = None
    try:
        while True:
            stamp = tuple(sorted((str(f), f.stat().st_mtime) for f in list(pkg.glob("*.go")) + [meta] if f.exists()))
            if stamp != seen:
                first = seen is None
                seen = stamp
                if COLOR:
                    print("\033[2J\033[H", end="")
                once(root, ep, eps, timeout, brief=False, keep=keep, count_run=not first)
                print(dim(f" watching kestrel/{ep['package']}/ : save to re-run, Ctrl+C to stop"))
            time.sleep(0.4)
    except KeyboardInterrupt:
        print()


def status(root: Path, eps: list[dict]) -> None:
    state = load(root / ".play-state.json")
    print()
    for ep in eps:
        s = state.get(ep["id"], {})
        n, total = len(s.get("cleared", {})), len(ep.get("checkpoints", []))
        mark = green("✔") if s.get("done") else (yellow("▶") if n else dim("·"))
        print(f"   {mark} {ep['id']:<8}{f'{n}/{total}':<7}{ep.get('title', '')}")
    print()


def minutes(a: str | None, b: str | None) -> str:
    if not a or not b:
        return "–"
    return str(round((dt.datetime.fromisoformat(b) - dt.datetime.fromisoformat(a)).total_seconds() / 60))


def report(root: Path, eps: list[dict]) -> None:
    state = load(root / ".play-state.json")
    print()
    for ep in eps:
        s = state.get(ep["id"])
        if not s:
            continue
        print(" " + bold(f"{ep['id']}  {ep.get('title', '')}") + (dim("   finished " + s["done"][:10]) if s.get("done") else ""))
        print(dim(f"   {'checkpoint':<28}{'minutes':>8}{'runs':>6}{'hints':>7}"))
        for i, cp in enumerate(ep.get("checkpoints", [])):
            k = str(i + 1)
            cleared = s.get("cleared", {}).get(k)
            mins = minutes(s.get("seen", {}).get(k), cleared) if cleared else ("…" if k in s.get("seen", {}) else "–")
            print(f"   {cp['title'][:27]:<28}{mins:>8}{s.get('runs', {}).get(k, 0):>6}{s.get('hints', {}).get(k, 0):>7}")
        print()
    if not state:
        print("   Nothing played yet.\n")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("episode", nargs="?", help="episode id or package (default: the one you are on)")
    ap.add_argument("--once", action="store_true", help="run once instead of watching for saves")
    ap.add_argument("--hint", action="store_true", help="reveal one more hint for the current checkpoint")
    ap.add_argument("--status", action="store_true", help="list every episode and its progress")
    ap.add_argument("--report", action="store_true", help="time, runs and hints per checkpoint")
    ap.add_argument("--brief", action="store_true", help="show the episode's brief again")
    ap.add_argument("--timeout", type=int, default=60, help="stop the tests after this many seconds (default 60)")
    ap.add_argument("--root", type=Path, help="play a copy of the repo (kestrel/ and episodes/ under this folder); saves no progress")
    args = ap.parse_args()
    root = args.root.resolve() if args.root else ROOT
    keep = args.root is None
    eps = load_episodes(root)
    if args.status:
        status(root, eps)
        return 0
    if args.report:
        report(root, eps)
        return 0
    ep = pick(eps, load(root / ".play-state.json"), args.episode)
    if args.hint or args.once or args.brief or not sys.stdout.isatty():
        once(root, ep, eps, args.timeout, brief=args.brief, keep=keep, add_hint=args.hint, count_run=not args.hint)
    else:
        watch(root, ep, eps, args.timeout, keep)
    return 0


if __name__ == "__main__":
    sys.exit(main())
