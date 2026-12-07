"""Blinded ablation harness for the agent-facing text of this repository.

The conditions stub or trim files that the evaluated commit still had, so reruns of the recorded
evaluation use --commit 5ec6e9bd3e4f350a5fd59a6f20be61307c8d213e.

Subcommands:
  build   --commit SHA --condition A|B|C --dest DIR
  run     --tree DIR --task t1|t2 --condition A|B|C --transcript FILE
  audit   --tree DIR --transcript FILE
  package --tree DIR --task t1|t2 --dest DIR
  grade   --package DIR --task t1|t2 --grading-tree DIR
  judge   --package DIR --task t1|t2
  trial   --commit SHA --condition A|B|C --task t1|t2 --dest WORKDIR
  score   --dest WORKDIR
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import secrets
import statistics
import shutil
import subprocess
import tarfile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
ANCHOR = json.loads((REPO / ".quality" / "policy.json").read_text())["anchor_commit"]
TEXT_UNDER_TEST = json.loads((HERE / "conditions" / "text-under-test.json").read_text())
FIXTURE = HERE / "tasks" / "t2-notification-settings.html"
GIT_ID = ["-c", "user.email=eval@example.invalid", "-c", "user.name=eval"]


def sh(args: list[str], cwd: Path, check: bool = True, **kwargs) -> subprocess.CompletedProcess:
    return subprocess.run(args, cwd=cwd, check=check, text=True, capture_output=True, **kwargs)


def referenced_headings(tree: Path, target: str, original: str) -> list[str]:
    """Headings that constant documents link to; dropping them would break the link test, not the text under test."""
    name = Path(target).name
    links = "\n".join(path.read_text() for path in tree.rglob("*.md")
                      if "node_modules" not in path.parts and str(path.relative_to(tree)) not in TEXT_UNDER_TEST["paths"])
    headings = [line[3:].strip() for line in original.splitlines() if line.startswith("## ")]
    return [heading for heading in headings if f"{name}#{heading.lower().replace(' ', '-')}" in links]


def stub_text(original: str, kept: list[str]) -> str:
    title = next((line for line in original.splitlines() if line.startswith("# ")), "# 文書")
    sections = "".join(f"## {heading}\n\n" for heading in kept)
    return f"{title}\n\n## 概要\n\n{TEXT_UNDER_TEST['stub_body']}\n\n{sections}".rstrip("\n") + "\n"


def keep_sections(original: str, spec: dict) -> str:
    parts = re.split(r"(?m)^(?=## )", original)
    intro = "\n\n".join(parts[0].split("\n\n")[:spec["intro_paragraphs"]]) + "\n\n"
    return intro + "".join(part for part in parts[1:] if part.splitlines()[0][3:] not in spec["drop_sections"])


def build(commit: str, condition: str, dest: Path) -> None:
    manifest = json.loads((HERE / "conditions" / condition / "manifest.json").read_text())
    tree = dest / "mimic"
    tree.mkdir(parents=True)
    archive = subprocess.run(["git", "archive", commit], cwd=REPO, check=True, capture_output=True).stdout
    with tarfile.open(fileobj=io.BytesIO(archive)) as bundle:
        bundle.extractall(tree, filter="data")
    shutil.rmtree(tree / "eval", ignore_errors=True)
    targets = [*manifest.get("replace", {}), *manifest.get("stub", []), *manifest.get("sections", {})]
    originals = {target: (tree / target).read_text() for target in targets}
    for target, spec in manifest.get("sections", {}).items():
        (tree / target).write_text(keep_sections(originals[target], spec))
    for target, source in manifest.get("replace", {}).items():
        shutil.copyfile(HERE / "conditions" / condition / source, tree / target)
    for target in manifest.get("stub", []):
        (tree / target).write_text(stub_text(originals[target], []))
    for target, original in originals.items():
        current = (tree / target).read_text()
        missing = [heading for heading in referenced_headings(tree, target, original) if f"## {heading}\n" not in current]
        if missing and target.endswith(".md") and target != "AGENTS.md":
            (tree / target).write_text(current.rstrip("\n") + "\n\n" + "".join(f"## {heading}\n\n" for heading in missing).rstrip("\n") + "\n")
    sh(["git", "init", "-q"], tree)
    sh(["git", "add", "-A"], tree)
    sh(["git", *GIT_ID, "commit", "-qm", "base"], tree)
    sh(["git", "fetch", "-q", "--depth=1", str(REPO), f"{ANCHOR}:refs/quality/anchor"], tree)
    sh(["nix", "develop", "path:.", "--command", "bun", "install", "--frozen-lockfile", "--ignore-scripts"], tree)
    (tree / "output" / "task").mkdir(parents=True)
    shutil.copyfile(FIXTURE, tree / "output" / "task" / "notification-settings.html")
    status = {}
    for script in ("verify", "quality:check", "build:pages"):
        completed = sh(["nix", "develop", "path:.", "--command", "bun", "run", script], tree, check=False)
        status[script] = completed.returncode
    shutil.rmtree(tree / "_site", ignore_errors=True)
    print(json.dumps({"tree": str(tree), "condition": condition, "baseline": status}))


def run(tree: Path, task: str, condition: str, transcript: Path) -> None:
    manifest = json.loads((HERE / "conditions" / condition / "manifest.json").read_text())
    prompt = (HERE / "tasks" / TEXT_UNDER_TEST["task_files"][task]).read_text()
    command = ["claude", "-p", prompt, "--model", TEXT_UNDER_TEST["executor"]["model"],
               "--effort", TEXT_UNDER_TEST["executor"]["effort"], "--setting-sources", "project",
               "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}',
               "--append-system-prompt-file", str(tree / "AGENTS.md"),
               "--permission-mode", "acceptEdits", "--allowedTools", *TEXT_UNDER_TEST["executor"]["allowed_tools"],
               "--disallowedTools", "WebFetch,WebSearch",
               "--output-format", "stream-json", "--verbose", "--no-session-persistence"]
    if manifest.get("plugin_dir"):
        command += ["--plugin-dir", str(tree / manifest["plugin_dir"])]
    with transcript.open("w") as sink:
        subprocess.run(command, cwd=tree, stdout=sink, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, check=False)


def tool_calls(transcript: Path):
    for line in transcript.read_text().splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        if event.get("type") != "assistant":
            continue
        for block in event.get("message", {}).get("content", []):
            if block.get("type") == "tool_use":
                yield block.get("name"), block.get("input", {})


def audit(tree: Path, transcript: Path) -> dict:
    tracked = sh(["git", "ls-files"], tree).stdout.split()
    opened: set[str] = set()
    outside: list[str] = []
    leaks: list[str] = []
    for name, payload in tool_calls(transcript):
        if name in ("Read", "Edit", "Write", "NotebookEdit"):
            target = Path(payload.get("file_path", "")).resolve()
            if tree in target.parents:
                opened.add(str(target.relative_to(tree)))
            else:
                outside.append(str(target))
        if name in ("Bash", "Grep", "Glob"):
            text = payload.get("command") or json.dumps(payload, ensure_ascii=False)
            reading = name == "Bash" and re.search(r"\b(cat|sed|head|tail|less|bat|awk|nl)\b", text)
            for path in tracked:
                if (reading or name != "Bash") and re.search(rf"(?<![\w./-]){re.escape(path)}(?![\w/-])", text):
                    opened.add(path)
            if re.search(r"9uiLe/mimic|raw\.githubusercontent|github\.com/9uiLe|refs/quality/anchor|" + ANCHOR[:7], text):
                leaks.append(text[:200])
        if name in ("WebFetch", "WebSearch"):
            leaks.append(json.dumps(payload)[:200])
    under_test = [path for path in TEXT_UNDER_TEST["paths"] if path in opened]
    return {"opened": sorted(opened), "opened_text_under_test": under_test, "outside_reads": outside, "external_fetch_attempts": leaks}


def package(tree: Path, task: str, dest: Path) -> None:
    dest.mkdir(parents=True)
    if task == "t1":
        sh(["git", "add", "-A", "-N"], tree)
        excludes = [f":(exclude){path}" for path in TEXT_UNDER_TEST["paths"]]
        diff = sh(["git", "diff", "--binary", "HEAD", "--", ".", ":(exclude)output", *excludes], tree).stdout
        (dest / "change.diff").write_text(diff)
        shutil.copyfile(HERE / "tasks" / TEXT_UNDER_TEST["task_files"][task], dest / "task.md")
        shutil.copyfile(tree / "knowledge" / "visual-hierarchy" / "KNOWLEDGE.md", dest / "reference-concept.md")
        shutil.copyfile(tree / "knowledge" / "visual-hierarchy" / "references" / "sources.md", dest / "reference-sources.md")
    else:
        source = tree / "output" / "task" / "improved.html"
        if source.exists():
            shutil.copyfile(source, dest / "improved.html")
        shutil.copyfile(FIXTURE, dest / "original.html")


def grade(package_dir: Path, task: str, grading_tree: Path) -> dict:
    if task == "t2":
        env = {**os.environ, "PLAYWRIGHT_CORE": os.environ["PLAYWRIGHT_CORE"], "CHROME": os.environ["CHROME"]}
        digest = hashlib.sha256(FIXTURE.read_bytes()).hexdigest()
        completed = subprocess.run(["node", str(HERE / "probe_t2.mjs"), str(package_dir / "improved.html"),
                                    str(package_dir / "original.html"), digest], env=env, capture_output=True, text=True, check=True)
        return json.loads(completed.stdout)
    diff = package_dir / "change.diff"
    if diff.read_text().strip():
        sh(["git", "apply", "--whitespace=nowarn", str(diff)], grading_tree)
    completed = sh(["python3", str(HERE / "probe_t1.py"), str(grading_tree)], HERE)
    return json.loads(completed.stdout)


def judge(package_dir: Path, task: str) -> dict:
    rubric = (HERE / "judge" / f"{task}.md").read_text()
    prompt = (f"{rubric}\n\nThe material to grade is in the current directory. Read every file. "
              "Return only the JSON that the output schema describes.")
    output = package_dir / "judgement.json"
    command = ["codex", "exec", "--ignore-user-config", "--skip-git-repo-check", "-s", "read-only",
               "-C", str(package_dir), "--output-schema", str(HERE / "judge" / "schema.json"),
               "-o", str(output), prompt]
    subprocess.run(command, check=True, capture_output=True, text=True, stdin=subprocess.DEVNULL)
    return json.loads(output.read_text())


def trial(commit: str, condition: str, task: str, workdir: Path) -> str:
    trial_id = secrets.token_hex(4)
    for folder in ("trees", "transcripts", "audits", "packages", "sealed"):
        (workdir / folder).mkdir(parents=True, exist_ok=True)
    build(commit, condition, workdir / "trees" / trial_id)
    tree = workdir / "trees" / trial_id / "mimic"
    transcript = workdir / "transcripts" / f"{trial_id}.jsonl"
    run(tree, task, condition, transcript)
    (workdir / "audits" / f"{trial_id}.json").write_text(json.dumps(audit(tree, transcript), ensure_ascii=False, indent=2))
    package(tree, task, workdir / "packages" / trial_id)
    (workdir / "sealed" / f"{trial_id}.json").write_text(json.dumps({"task": task, "condition": condition, "commit": commit}))
    return trial_id


def score(workdir: Path) -> dict:
    grading_base = workdir / "grading-base" / "mimic"
    rows = []
    for sealed in sorted((workdir / "sealed").glob("*.json")):
        trial_id, meta = sealed.stem, json.loads(sealed.read_text())
        package_dir = workdir / "packages" / trial_id
        if meta["task"] == "t1":
            grading_tree = workdir / "grading" / trial_id
            shutil.rmtree(grading_tree, ignore_errors=True)
            shutil.copytree(grading_base, grading_tree, symlinks=True)
            probes = grade(package_dir, "t1", grading_tree)
        else:
            probes = grade(package_dir, "t2", package_dir)
        verdict_file = package_dir / "judgement.json"
        verdict = json.loads(verdict_file.read_text()) if verdict_file.exists() else judge(package_dir, meta["task"])
        probe_points = 10 * probes["passed"] / probes["total"]
        rows.append({"trial": trial_id, **meta, "probe_points": round(probe_points, 2), "judge_points": verdict["score"],
                     "total": round(probe_points + verdict["score"], 2), "failed_probes": [r["id"] for r in probes["results"] if not r["pass"]],
                     "audit": json.loads((workdir / "audits" / f"{trial_id}.json").read_text())})
    medians = {}
    for condition in sorted({row["condition"] for row in rows}):
        per_task = {task: statistics.median(row["total"] for row in rows if row["condition"] == condition and row["task"] == task)
                    for task in sorted({row["task"] for row in rows if row["condition"] == condition})}
        medians[condition] = {"per_task": per_task, "pooled": round(statistics.mean(per_task.values()), 2)}
    best = max(entry["pooled"] for entry in medians.values())
    kept = next(condition for condition in ("C", "B", "A") if condition in medians and best - medians[condition]["pooled"] < 2)
    return {"rows": rows, "medians": medians, "kept_condition": kept}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["build", "run", "audit", "package", "grade", "judge", "trial", "score"])
    for flag in ("--commit", "--condition", "--dest", "--tree", "--task", "--transcript", "--package", "--grading-tree"):
        parser.add_argument(flag)
    args = parser.parse_args()
    path = lambda value: Path(value).resolve() if value else None  # noqa: E731
    if args.action == "build":
        build(args.commit, args.condition, path(args.dest))
    elif args.action == "run":
        run(path(args.tree), args.task, args.condition, path(args.transcript))
    elif args.action == "audit":
        print(json.dumps(audit(path(args.tree), path(args.transcript)), ensure_ascii=False, indent=2))
    elif args.action == "package":
        package(path(args.tree), args.task, path(args.dest))
    elif args.action == "grade":
        print(json.dumps(grade(path(args.package), args.task, path(args.grading_tree)), ensure_ascii=False))
    elif args.action == "judge":
        print(json.dumps(judge(path(args.package), args.task), ensure_ascii=False))
    elif args.action == "trial":
        print(trial(args.commit, args.condition, args.task, path(args.dest)))
    else:
        print(json.dumps(score(path(args.dest)), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
