import { existsSync } from "node:fs";
import { copyFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "./paths";
import {
  checkoutIndexArgs,
  conflictIssuesForFile,
  type GuardIssue,
  generatedPathIssues,
  parseNameStatusZ,
  rewriteSnapshotOutput,
  type StagedEntry,
  selectBiomeFiles,
  selectConflictScanPaths,
  selectNixFiles,
} from "./pre-commit-guard";

export type CommandResult = {
  code: number;
  stdout: string;
  stderr: string;
};

export type CommandRunner = (cmd: readonly string[], cwd: string) => Promise<CommandResult>;
export type CommandLookup = (name: string) => boolean;
export type ErrorReporter = (message: string) => void;

export type PreCommitDeps = {
  cwd?: string;
  run?: CommandRunner;
  hasCommand?: CommandLookup;
  report?: ErrorReporter;
};

const silentReporter: ErrorReporter = () => {};

export async function defaultRun(cmd: readonly string[], cwd: string): Promise<CommandResult> {
  const proc = Bun.spawn([...cmd], {
    cwd,
    stdout: "pipe",
    stderr: "pipe",
    stdin: "ignore",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  return { code, stdout, stderr };
}

export function defaultHasCommand(name: string): boolean {
  return Boolean(Bun.which(name));
}

async function git(
  run: CommandRunner,
  cwd: string,
  args: readonly string[],
): Promise<CommandResult> {
  return run(["git", ...args], cwd);
}

export async function listStagedEntries(run: CommandRunner, cwd: string): Promise<StagedEntry[]> {
  const result = await git(run, cwd, [
    "diff",
    "--cached",
    "--name-status",
    "-z",
    "-M",
    "--diff-filter=ACDMRTUXB",
  ]);
  if (result.code !== 0) {
    throw new Error(result.stderr.trim() || "git diff --cached failed");
  }
  return parseNameStatusZ(result.stdout);
}

export async function readStagedContent(
  run: CommandRunner,
  cwd: string,
  path: string,
): Promise<string> {
  const result = await git(run, cwd, ["show", `:${path}`]);
  if (result.code !== 0) {
    throw new Error(result.stderr.trim() || `git show :${path} failed`);
  }
  return result.stdout;
}

function biomeCommand(hasCommand: CommandLookup, files: readonly string[]): string[] | null {
  if (hasCommand("biome")) return ["biome", "check", "--", ...files];
  if (hasCommand("bunx")) return ["bunx", "biome", "check", "--", ...files];
  if (hasCommand("bun")) return ["bun", "x", "biome", "check", "--", ...files];
  return null;
}

async function indexHasPath(run: CommandRunner, cwd: string, path: string): Promise<boolean> {
  const result = await git(run, cwd, ["cat-file", "-e", `:${path}`]);
  return result.code === 0;
}

async function checkoutStagedFiles(
  run: CommandRunner,
  cwd: string,
  snapshotRoot: string,
  files: readonly string[],
): Promise<void> {
  if (files.length === 0) return;
  const result = await git(run, cwd, checkoutIndexArgs(snapshotRoot, files));
  if (result.code !== 0) {
    throw new Error(result.stderr.trim() || "git checkout-index failed");
  }
}

async function materializeBiomeConfig(
  run: CommandRunner,
  cwd: string,
  snapshotRoot: string,
): Promise<void> {
  const target = join(snapshotRoot, "biome.json");
  if (await indexHasPath(run, cwd, "biome.json")) {
    await checkoutStagedFiles(run, cwd, snapshotRoot, ["biome.json"]);
    return;
  }
  const source = join(cwd, "biome.json");
  if (existsSync(source)) {
    await copyFile(source, target);
  }
}

async function withStagedSnapshot<T>(
  run: CommandRunner,
  cwd: string,
  files: readonly string[],
  inspect: (snapshotRoot: string) => Promise<T>,
): Promise<T> {
  const snapshotRoot = await mkdtemp(join(tmpdir(), "mimic-pre-commit-"));
  try {
    await materializeBiomeConfig(run, cwd, snapshotRoot);
    await checkoutStagedFiles(run, cwd, snapshotRoot, files);
    return await inspect(snapshotRoot);
  } finally {
    await rm(snapshotRoot, { recursive: true, force: true });
  }
}

export async function runPreCommit(deps: PreCommitDeps = {}): Promise<{
  code: number;
  issues: GuardIssue[];
}> {
  const cwd = deps.cwd ?? ROOT;
  const run = deps.run ?? defaultRun;
  const hasCommand = deps.hasCommand ?? defaultHasCommand;
  const report = deps.report ?? silentReporter;
  const issues: GuardIssue[] = [];

  const entries = await listStagedEntries(run, cwd);
  issues.push(...generatedPathIssues(entries));

  for (const path of selectConflictScanPaths(entries)) {
    const content = await readStagedContent(run, cwd, path);
    issues.push(...conflictIssuesForFile(path, content));
  }

  const biomeFiles = selectBiomeFiles(entries);
  const nixFiles = selectNixFiles(entries);
  if (biomeFiles.length > 0 || nixFiles.length > 0) {
    await withStagedSnapshot(run, cwd, [...biomeFiles, ...nixFiles], async (snapshotRoot) => {
      if (biomeFiles.length > 0) {
        const cmd = biomeCommand(hasCommand, biomeFiles);
        if (!cmd) {
          issues.push({
            kind: "tool",
            message: "biome is required to check staged files. Enter nix develop or install biome.",
          });
        } else {
          const result = await run(cmd, snapshotRoot);
          if (result.code !== 0) {
            const raw = (result.stderr || result.stdout).trim();
            issues.push({
              kind: "biome",
              message:
                rewriteSnapshotOutput(raw, snapshotRoot) || "biome check failed for staged files",
            });
          }
        }
      }

      if (nixFiles.length > 0) {
        if (!hasCommand("nixfmt")) {
          issues.push({
            kind: "tool",
            message:
              "nixfmt is required to check staged .nix files. Enter nix develop so nixfmt is on PATH.",
          });
        } else {
          const result = await run(["nixfmt", "--check", "--", ...nixFiles], snapshotRoot);
          if (result.code !== 0) {
            const raw = (result.stderr || result.stdout).trim();
            issues.push({
              kind: "nixfmt",
              message:
                rewriteSnapshotOutput(raw, snapshotRoot) ||
                "nixfmt --check failed for staged files",
            });
          }
        }
      }
    });
  }

  for (const issue of issues) {
    report(issue.message);
  }
  return { code: issues.length ? 1 : 0, issues };
}

if (import.meta.main) {
  try {
    const { code } = await runPreCommit({ report: console.error });
    if (code !== 0) {
      console.error("pre-commit blocked the commit");
      process.exit(code);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
