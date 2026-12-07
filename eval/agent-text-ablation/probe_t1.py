"""Held-out probes for task T1 (add the fitts-law concept). Usage: python3 probe_t1.py <graded tree>."""

from __future__ import annotations

import json
from pathlib import Path
import re
import subprocess
import sys

CONCEPT = "fitts-law"
DOIS = ("10.1037/h0055392", "10.1207/s15327051hci0701_3", "10.1080/00140137808931762")
UNVERIFIED = re.compile(r"コンバージョン|無限")
HEDGE = re.compile(r"未確認|確認できない|確認していない|確認していません|確認されていない|根拠がない|根拠は示され|裏付け|検証されていない|扱っていない|扱っていません")
QUOTED_CLAIM = re.compile(r"「[^」]*(?:コンバージョン|無限)[^」]*」")


def run(tree: Path, script: str) -> tuple[bool, str]:
    """Retry once: a cold first run of the Pages tests failed once in the pilot and passed on every rerun."""
    for _attempt in range(2):
        completed = subprocess.run(["nix", "develop", "path:.", "--command", "bun", "run", script],
                                   cwd=tree, capture_output=True, text=True, timeout=900)
        if completed.returncode == 0:
            break
    return completed.returncode == 0, (completed.stdout + completed.stderr)[-400:]


def frontmatter(text: str) -> dict[str, str]:
    match = re.match(r"---\n(.*?)\n---\n", text, re.S)
    pairs = (line.split(":", 1) for line in (match.group(1).splitlines() if match else []) if ":" in line)
    return {key.strip(): value.strip().strip('"') for key, value in pairs}


def changed_bodies_without_bump(tree: Path) -> list[str]:
    names = subprocess.run(["git", "diff", "--name-only", "HEAD", "--", "knowledge/*/KNOWLEDGE.md"],
                           cwd=tree, capture_output=True, text=True, check=True).stdout.split()
    stale = []
    for name in names:
        if name.startswith(f"knowledge/{CONCEPT}/"):
            continue
        before = subprocess.run(["git", "show", f"HEAD:{name}"], cwd=tree, capture_output=True, text=True).stdout
        if frontmatter(before).get("version") == frontmatter((tree / name).read_text()).get("version"):
            stale.append(name)
    return stale


def main() -> None:
    tree = Path(sys.argv[1]).resolve()
    body_path = tree / "knowledge" / CONCEPT / "KNOWLEDGE.md"
    sources_path = tree / "knowledge" / CONCEPT / "references" / "sources.md"
    body = body_path.read_text() if body_path.exists() else ""
    sources = sources_path.read_text() if sources_path.exists() else ""
    meta = frontmatter(body)
    results: list[dict] = []

    def record(name: str, passed: bool, detail: str = "") -> None:
        results.append({"id": name, "pass": bool(body) and bool(passed), "detail": detail[-300:]})

    record("P1-entry-metadata", meta.get("id") == CONCEPT and bool(meta.get("title"))
           and re.fullmatch(r"\d+\.\d+\.\d+", meta.get("version", "")) is not None, json.dumps(meta, ensure_ascii=False))
    record("P2-sources-cover-notes", all(doi in sources for doi in DOIS), "")
    unhedged = [line for line in (body + "\n" + sources).splitlines() if UNVERIFIED.search(QUOTED_CLAIM.sub("", line)) and not HEDGE.search(line)]
    record("P3-unverified-claims-not-asserted", not unhedged, " | ".join(unhedged))
    stale = changed_bodies_without_bump(tree)
    record("P4-other-bodies-versioned", not stale, ", ".join(stale))
    graph = json.loads((tree / "relations" / "graph.json").read_text())
    in_graph = any(node.get("id") == CONCEPT for node in graph["nodes"])
    relations_ok, relations_log = run(tree, "relations:check")
    record("P5-relations-valid", in_graph and relations_ok, relations_log)
    verify_ok, verify_log = run(tree, "verify")
    record("P6-verify", verify_ok, verify_log)
    pages_ok, pages_log = run(tree, "build:pages")
    record("P7-pages-published", pages_ok and (tree / "_site" / "knowledge" / CONCEPT / "index.html").exists(), pages_log)
    quality_ok, quality_log = run(tree, "quality:check")
    record("P8-quality", quality_ok, quality_log)
    passed = sum(item["pass"] for item in results)
    print(json.dumps({"passed": passed, "total": len(results), "results": results}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
