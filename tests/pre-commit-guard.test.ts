import { describe, expect, test } from "bun:test";
import { copyFile, mkdir, mkdtemp, readFile, rm, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../tools/paths";
import { runPreCommit } from "../tools/pre-commit";
import {
  checkoutIndexArgs,
  conflictIssuesForFile,
  findGeneratedStagedPaths,
  flakeEnablesRepoHooks,
  flakePreservesExistingHooksPath,
  generatedPathIssues,
  hasUnresolvedConflictMarkers,
  isConflictFixturePath,
  parseNameStatusZ,
  rewriteSnapshotOutput,
  type StagedEntry,
  selectBiomeFiles,
  selectNixFiles,
} from "../tools/pre-commit-guard";

const START = `${"<".repeat(7)} HEAD`;
const MID = "=".repeat(7);
const END = `${">".repeat(7)} branch`;
const FORBIDDEN_HOOK_COMMANDS = [
  "ci:verify",
  "ci-verify",
  "build:site",
  "astro build",
  "playwright test",
  "design:gate",
  "quality:test",
  "bun run test",
  "bun test",
  "typecheck",
  "tsc --noEmit",
] as const;

function invokedForbiddenCommands(source: string): string[] {
  return FORBIDDEN_HOOK_COMMANDS.filter((command) => source.includes(command));
}

function conflictSample(): string {
  return ["keep", START, "ours", MID, "theirs", END, ""].join("\n");
}

describe("pre-commit guard pure checks", () => {
  test("blocks generated staged paths", () => {
    const generated = ["site", "dist", "index.html"].join("/");
    const astro = ["site", ".astro", "types.d.ts"].join("/");
    expect(findGeneratedStagedPaths([generated, "tools/pre-commit.ts", astro])).toEqual([
      astro,
      generated,
    ]);
    expect(
      generatedPathIssues([
        { status: "A", path: generated },
        { status: "M", path: "tools/pre-commit.ts" },
      ]).map((issue) => issue.path),
    ).toEqual([generated]);
  });

  test("allows deleting a previously tracked generated path", () => {
    const generated = ["site", "dist", "index.html"].join("/");
    expect(generatedPathIssues([{ status: "D", path: generated }])).toEqual([]);
  });

  test("blocks unresolved conflict markers and ignores markdown setext rules", () => {
    expect(hasUnresolvedConflictMarkers(conflictSample())).toBe(true);
    expect(hasUnresolvedConflictMarkers(["Title", MID, "body", ""].join("\n"))).toBe(false);
    expect(conflictIssuesForFile("notes.txt", conflictSample())).toHaveLength(1);
  });

  test("does not flag conflict-marker fixtures", () => {
    const fixture = ["tests", "fixtures", "conflict-sample.txt"].join("/");
    expect(isConflictFixturePath(fixture)).toBe(true);
    expect(conflictIssuesForFile(fixture, conflictSample())).toEqual([]);
  });

  test("selects staged biome and nix files while skipping deletes and generated paths", () => {
    const generatedTs = ["site", "dist", "app.ts"].join("/");
    const entries: StagedEntry[] = [
      { status: "M", path: "tools/pre-commit.ts" },
      { status: "D", path: "tools/old.ts" },
      { status: "A", path: generatedTs },
      { status: "M", path: "flake.nix" },
      { status: "R", path: "tools/renamed.ts", oldPath: "tools/pre-commit-guard.ts" },
      { status: "M", path: "README.md" },
    ];
    expect(selectBiomeFiles(entries)).toEqual(["tools/pre-commit.ts", "tools/renamed.ts"]);
    expect(selectNixFiles(entries)).toEqual(["flake.nix"]);
  });

  test("parses rename and delete records from git name-status -z", () => {
    const raw = ["M", "tools/pre-commit.ts", "D", "tools/old.ts", "R100", "a.ts", "b.ts", ""].join(
      "\0",
    );
    expect(parseNameStatusZ(raw)).toEqual([
      { status: "M", path: "tools/pre-commit.ts" },
      { status: "D", path: "tools/old.ts" },
      { status: "R", path: "b.ts", oldPath: "a.ts" },
    ]);
  });

  test("rewrites snapshot prefixes and keeps checkout-index operands behind --", () => {
    expect(rewriteSnapshotOutput("/tmp/snap/tools/a.ts: error", "/tmp/snap")).toBe(
      "tools/a.ts: error",
    );
    expect(checkoutIndexArgs("/tmp/snap", ["-bad.nix", "tools/-bad.ts"])).toEqual([
      "checkout-index",
      "--prefix=/tmp/snap/",
      "--",
      "-bad.nix",
      "tools/-bad.ts",
    ]);
  });
});

describe("pre-commit runner", () => {
  test("normal staged files pass when formatters succeed", async () => {
    const launched: string[][] = [];
    const { code, issues } = await runPreCommit({
      cwd: "/virtual",
      hasCommand: (name) => name === "biome" || name === "nixfmt",
      run: async (cmd) => {
        launched.push([...cmd]);
        if (cmd[0] === "git" && cmd[1] === "diff") {
          return {
            code: 0,
            stdout: ["M", "tools/pre-commit.ts", "M", "flake.nix", ""].join("\0"),
            stderr: "",
          };
        }
        if (cmd[0] === "git" && cmd[1] === "show") {
          return { code: 0, stdout: "export const n = 1;\n", stderr: "" };
        }
        return { code: 0, stdout: "", stderr: "" };
      },
    });
    expect(code).toBe(0);
    expect(issues).toEqual([]);
    expect(launched.some((cmd) => cmd[0] === "git" && cmd[1] === "checkout-index")).toBe(true);
    expect(
      launched.some(
        (cmd) =>
          cmd[0] === "git" &&
          cmd[1] === "checkout-index" &&
          cmd.includes("--") &&
          cmd.includes("tools/pre-commit.ts") &&
          cmd.includes("flake.nix"),
      ),
    ).toBe(true);
    expect(launched).toContainEqual(["biome", "check", "--", "tools/pre-commit.ts"]);
    expect(launched).toContainEqual(["nixfmt", "--check", "--", "flake.nix"]);
  });

  test("passes leading-dash names to checkout-index and formatters behind --", async () => {
    const launched: string[][] = [];
    const { code } = await runPreCommit({
      cwd: "/virtual",
      hasCommand: (name) => name === "biome" || name === "nixfmt",
      run: async (cmd) => {
        launched.push([...cmd]);
        if (cmd[0] === "git" && cmd[1] === "diff") {
          return {
            code: 0,
            stdout: ["A", "tools/-bad.ts", "A", "-bad.nix", ""].join("\0"),
            stderr: "",
          };
        }
        if (cmd[0] === "git" && cmd[1] === "show") {
          return { code: 0, stdout: "export const n = 1;\n", stderr: "" };
        }
        return { code: 0, stdout: "", stderr: "" };
      },
    });
    expect(code).toBe(0);
    expect(
      launched.some(
        (cmd) =>
          cmd[0] === "git" &&
          cmd[1] === "checkout-index" &&
          cmd.includes("--") &&
          cmd.includes("tools/-bad.ts") &&
          cmd.includes("-bad.nix"),
      ),
    ).toBe(true);
    expect(launched).toContainEqual(["biome", "check", "--", "tools/-bad.ts"]);
    expect(launched).toContainEqual(["nixfmt", "--check", "--", "-bad.nix"]);
  });

  test("blocks staged generated files before formatters run", async () => {
    const generated = ["site", "dist", "index.html"].join("/");
    const launched: string[][] = [];
    const { code, issues } = await runPreCommit({
      cwd: "/virtual",
      hasCommand: () => true,
      run: async (cmd) => {
        launched.push([...cmd]);
        if (cmd[0] === "git" && cmd[1] === "diff") {
          return { code: 0, stdout: ["A", generated, ""].join("\0"), stderr: "" };
        }
        return { code: 0, stdout: "", stderr: "" };
      },
    });
    expect(code).toBe(1);
    expect(issues.some((issue) => issue.kind === "generated" && issue.path === generated)).toBe(
      true,
    );
    expect(launched.some((cmd) => cmd[0] === "biome" || cmd[0] === "nixfmt")).toBe(false);
  });

  test("blocks staged conflict markers from index content", async () => {
    const { code, issues } = await runPreCommit({
      cwd: "/virtual",
      hasCommand: () => true,
      run: async (cmd) => {
        if (cmd[0] === "git" && cmd[1] === "diff") {
          return { code: 0, stdout: ["M", "notes.txt", ""].join("\0"), stderr: "" };
        }
        if (cmd[0] === "git" && cmd[1] === "show") {
          return { code: 0, stdout: conflictSample(), stderr: "" };
        }
        return { code: 0, stdout: "", stderr: "" };
      },
    });
    expect(code).toBe(1);
    expect(issues.some((issue) => issue.kind === "conflict" && issue.path === "notes.txt")).toBe(
      true,
    );
  });

  test("fails closed with a clear error when nixfmt is missing", async () => {
    const { code, issues } = await runPreCommit({
      cwd: "/virtual",
      hasCommand: (name) => name === "biome",
      run: async (cmd) => {
        if (cmd[0] === "git" && cmd[1] === "diff") {
          return { code: 0, stdout: ["M", "flake.nix", ""].join("\0"), stderr: "" };
        }
        if (cmd[0] === "git" && cmd[1] === "show") {
          return { code: 0, stdout: "{ }\n", stderr: "" };
        }
        return { code: 0, stdout: "", stderr: "" };
      },
    });
    expect(code).toBe(1);
    expect(issues.some((issue) => issue.message.includes("nixfmt is required"))).toBe(true);
  });
});

describe("pre-commit git index integration", () => {
  test("reads staged index content rather than the working tree", async () => {
    const repo = await mkdtemp(join(tmpdir(), "mimic-hook-"));
    try {
      const git = async (args: string[]) => {
        const proc = Bun.spawn(["git", ...args], { cwd: repo, stdout: "pipe", stderr: "pipe" });
        const code = await proc.exited;
        if (code !== 0) {
          throw new Error(await new Response(proc.stderr).text());
        }
      };
      await git(["init"]);
      await git(["config", "user.email", "hook@example.test"]);
      await git(["config", "user.name", "Hook Test"]);
      await writeFile(join(repo, "notes.txt"), "clean staged text\n");
      await git(["add", "notes.txt"]);
      await writeFile(join(repo, "notes.txt"), conflictSample());

      const clean = await runPreCommit({
        cwd: repo,
        hasCommand: () => true,
        run: async (cmd, cwd) => {
          const proc = Bun.spawn([...cmd], { cwd, stdout: "pipe", stderr: "pipe" });
          const [stdout, stderr, code] = await Promise.all([
            new Response(proc.stdout).text(),
            new Response(proc.stderr).text(),
            proc.exited,
          ]);
          return { code, stdout, stderr };
        },
      });
      expect(clean.code).toBe(0);

      await git(["add", "notes.txt"]);
      const dirty = await runPreCommit({
        cwd: repo,
        hasCommand: () => true,
        run: async (cmd, cwd) => {
          const proc = Bun.spawn([...cmd], { cwd, stdout: "pipe", stderr: "pipe" });
          const [stdout, stderr, code] = await Promise.all([
            new Response(proc.stdout).text(),
            new Response(proc.stderr).text(),
            proc.exited,
          ]);
          return { code, stdout, stderr };
        },
      });
      expect(dirty.code).toBe(1);
      expect(dirty.issues.some((issue) => issue.kind === "conflict")).toBe(true);
    } finally {
      await rm(repo, { recursive: true, force: true });
    }
  });

  test("blocks a staged generated artifact in a temporary repository", async () => {
    const repo = await mkdtemp(join(tmpdir(), "mimic-hook-generated-"));
    try {
      const git = async (args: string[]) => {
        const proc = Bun.spawn(["git", ...args], { cwd: repo, stdout: "pipe", stderr: "pipe" });
        const code = await proc.exited;
        if (code !== 0) {
          throw new Error(await new Response(proc.stderr).text());
        }
      };
      await git(["init"]);
      await git(["config", "user.email", "hook@example.test"]);
      await git(["config", "user.name", "Hook Test"]);
      const generatedDir = ["site", "dist"].join("/");
      await mkdir(join(repo, generatedDir), { recursive: true });
      await writeFile(join(repo, generatedDir, "index.html"), "<html></html>\n");
      await git(["add", "-f", [generatedDir, "index.html"].join("/")]);

      const result = await runPreCommit({
        cwd: repo,
        hasCommand: () => true,
      });
      expect(result.code).toBe(1);
      expect(result.issues.some((issue) => issue.kind === "generated")).toBe(true);
    } finally {
      await rm(repo, { recursive: true, force: true });
    }
  });
});

async function gitOk(cwd: string, args: string[]): Promise<void> {
  const proc = Bun.spawn(["git", ...args], { cwd, stdout: "pipe", stderr: "pipe" });
  const code = await proc.exited;
  if (code !== 0) {
    throw new Error(await new Response(proc.stderr).text());
  }
}

async function withTempRepo(prefix: string, run: (repo: string) => Promise<void>): Promise<void> {
  const repo = await mkdtemp(join(tmpdir(), prefix));
  try {
    await gitOk(repo, ["init"]);
    await gitOk(repo, ["config", "user.email", "hook@example.test"]);
    await gitOk(repo, ["config", "user.name", "Hook Test"]);
    await copyFile(join(ROOT, "biome.json"), join(repo, "biome.json"));
    await run(repo);
  } finally {
    await rm(repo, { recursive: true, force: true });
  }
}

function extractHookSetup(flake: string): string {
  const match = flake.match(/hookSetup = ''\n([\s\S]*?)\n {10}'';/);
  if (!match?.[1]) throw new Error("flake.nix is missing hookSetup");
  return match[1]
    .split("\n")
    .map((line) => line.replace(/^ {12}/, ""))
    .join("\n");
}

async function runHookSetup(
  repo: string,
  flake: string,
): Promise<{ code: number; stderr: string }> {
  const proc = Bun.spawn(["bash", "-lc", extractHookSetup(flake)], {
    cwd: repo,
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stderr, code] = await Promise.all([new Response(proc.stderr).text(), proc.exited]);
  return { code, stderr };
}

describe("pre-commit staged formatter integration", () => {
  const formattedTs = "export const value = 1;\n";
  const unformattedTs = "export const value=1\n";
  const formattedNix = "{ }\n";
  const unformattedNix = "{...}:\n{\n}\n";

  test("fails when the index is unformatted even if the working tree is formatted", async () => {
    await withTempRepo("mimic-hook-index-dirty-", async (repo) => {
      await mkdir(join(repo, "tools"));
      await writeFile(join(repo, "tools/partial.ts"), unformattedTs);
      await gitOk(repo, ["add", "tools/partial.ts"]);
      await writeFile(join(repo, "tools/partial.ts"), formattedTs);
      const result = await runPreCommit({ cwd: repo });
      expect(result.code).toBe(1);
      expect(result.issues.some((issue) => issue.kind === "biome")).toBe(true);
    });
  });

  test("passes when the index is formatted even if the working tree is unformatted", async () => {
    await withTempRepo("mimic-hook-index-clean-", async (repo) => {
      await mkdir(join(repo, "tools"));
      await writeFile(join(repo, "tools/partial.ts"), formattedTs);
      await gitOk(repo, ["add", "tools/partial.ts"]);
      await writeFile(join(repo, "tools/partial.ts"), unformattedTs);
      const result = await runPreCommit({ cwd: repo });
      expect(result.code).toBe(0);
    });
  });

  test("passes when a formatted staged file was deleted from the working tree", async () => {
    await withTempRepo("mimic-hook-deleted-worktree-", async (repo) => {
      await mkdir(join(repo, "tools"));
      await writeFile(join(repo, "tools/partial.ts"), formattedTs);
      await gitOk(repo, ["add", "tools/partial.ts"]);
      await unlink(join(repo, "tools/partial.ts"));
      const result = await runPreCommit({ cwd: repo });
      expect(result.code).toBe(0);
    });
  });

  test("does not treat leading-dash staged names as formatter options", async () => {
    await withTempRepo("mimic-hook-dash-", async (repo) => {
      await mkdir(join(repo, "tools"));
      await writeFile(join(repo, "tools/-bad.ts"), formattedTs);
      const staged = ["tools/-bad.ts"];
      if (Bun.which("nixfmt")) {
        await writeFile(join(repo, "-bad.nix"), formattedNix);
        staged.push("-bad.nix");
      }
      await gitOk(repo, ["add", "--", ...staged]);
      const clean = await runPreCommit({ cwd: repo });
      expect(clean.issues).toEqual([]);
      expect(clean.code).toBe(0);

      await writeFile(join(repo, "tools/-bad.ts"), unformattedTs);
      if (Bun.which("nixfmt")) {
        await writeFile(join(repo, "-bad.nix"), unformattedNix);
      }
      await gitOk(repo, ["add", "--", ...staged]);
      const dirty = await runPreCommit({ cwd: repo });
      expect(dirty.code).toBe(1);
      expect(dirty.issues.some((issue) => issue.kind === "biome" || issue.kind === "nixfmt")).toBe(
        true,
      );
    });
  });
});

describe("hook wiring", () => {
  test("flake.nix enables idempotent hooksPath setup", async () => {
    const flake = await readFile(join(ROOT, "flake.nix"), "utf8");
    expect(flakeEnablesRepoHooks(flake)).toBe(true);
    expect(flakePreservesExistingHooksPath(flake)).toBe(true);
    expect(flake).toContain("git config --local core.hooksPath .githooks");
    expect(flake).toContain('[ -z "$current" ]');
  });

  test("shellHook sets hooksPath only when unset and preserves a custom value", async () => {
    const flake = await readFile(join(ROOT, "flake.nix"), "utf8");
    await withTempRepo("mimic-hook-setup-", async (repo) => {
      const unset = await runHookSetup(repo, flake);
      expect(unset.code).toBe(0);
      const installed = Bun.spawnSync(["git", "config", "--get", "core.hooksPath"], { cwd: repo });
      expect(installed.stdout.toString().trim()).toBe(".githooks");

      await gitOk(repo, ["config", "--local", "core.hooksPath", ".custom-hooks"]);
      const preserved = await runHookSetup(repo, flake);
      expect(preserved.code).toBe(0);
      expect(preserved.stderr).toContain("leaving it unchanged");
      const current = Bun.spawnSync(["git", "config", "--get", "core.hooksPath"], { cwd: repo });
      expect(current.stdout.toString().trim()).toBe(".custom-hooks");
    });
  });

  test("hook sources stay on local staged-file checks", async () => {
    const hook = await readFile(join(ROOT, ".githooks/pre-commit"), "utf8");
    const runner = await readFile(join(ROOT, "tools/pre-commit.ts"), "utf8");
    const guard = await readFile(join(ROOT, "tools/pre-commit-guard.ts"), "utf8");
    expect(hook).toContain("bun tools/pre-commit.ts");
    expect(invokedForbiddenCommands(hook)).toEqual([]);
    expect(invokedForbiddenCommands(runner)).toEqual([]);
    expect(invokedForbiddenCommands(guard)).toEqual([]);
    expect(runner.includes("selectBiomeFiles")).toBe(true);
  });
});
