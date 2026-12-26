import { ROOT } from "./paths";
import {
  conflictIssuesForFile,
  type GuardIssue,
  generatedPathIssues,
  parseNameStatusZ,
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
  if (hasCommand("biome")) return ["biome", "check", ...files];
  if (hasCommand("bunx")) return ["bunx", "biome", "check", ...files];
  if (hasCommand("bun")) return ["bun", "x", "biome", "check", ...files];
  return null;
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
  if (biomeFiles.length > 0) {
    const cmd = biomeCommand(hasCommand, biomeFiles);
    if (!cmd) {
      issues.push({
        kind: "tool",
        message: "biome is required to check staged files. Enter nix develop or install biome.",
      });
    } else {
      const result = await run(cmd, cwd);
      if (result.code !== 0) {
        issues.push({
          kind: "biome",
          message: (result.stderr || result.stdout).trim() || "biome check failed for staged files",
        });
      }
    }
  }

  const nixFiles = selectNixFiles(entries);
  if (nixFiles.length > 0) {
    if (!hasCommand("nixfmt")) {
      issues.push({
        kind: "tool",
        message:
          "nixfmt is required to check staged .nix files. Enter nix develop so nixfmt is on PATH.",
      });
    } else {
      const result = await run(["nixfmt", "--check", ...nixFiles], cwd);
      if (result.code !== 0) {
        issues.push({
          kind: "nixfmt",
          message:
            (result.stderr || result.stdout).trim() || "nixfmt --check failed for staged files",
        });
      }
    }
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
