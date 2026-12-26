import { describe, expect, test } from "bun:test";
import {
  ancestorNames,
  assertDagAcyclic,
  assertNoParallelConflicts,
  CI_TASK_NAMES,
  CI_TASKS,
  canRunConcurrently,
  concurrentTaskPairs,
  findConflictsBetween,
  findDagCycles,
  findParallelConflicts,
  isCiTaskName,
  LOCAL_QUALITY_TASKS,
  requiredSuccess,
  SHARED_ARTIFACTS,
  taskByName,
} from "../tools/ci-manifest";
import { runCiVerify } from "../tools/ci-verify";

function commandName(cmd: readonly string[]): string {
  const joined = cmd.join(" ");
  const match = CI_TASK_NAMES.find((name) => CI_TASKS[name].cmd.join(" ") === joined);
  return match ?? joined;
}

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((next) => {
    resolve = next;
  });
  return { promise, resolve };
}

describe("CI DAG", () => {
  test("shared artifact union stays closed", () => {
    expect([...SHARED_ARTIFACTS]).toEqual(["site/.astro", "tokens.css", "crap.css", "site/dist"]);
  });

  test("task graph is acyclic and every dependsOn name is typed", () => {
    expect(findDagCycles()).toEqual([]);
    expect(() => assertDagAcyclic()).not.toThrow();
    expect(CI_TASK_NAMES).not.toContain("design-gate");
    for (const name of CI_TASK_NAMES) {
      expect(taskByName(name).name).toBe(name);
      for (const dep of CI_TASKS[name].dependsOn) {
        expect(CI_TASK_NAMES).toContain(dep);
      }
    }
  });

  test("concurrent DAG tasks have no Write-Write or Read-Write conflicts", () => {
    expect(findParallelConflicts()).toEqual([]);
    expect(findConflictsBetween(LOCAL_QUALITY_TASKS, "local-quality")).toEqual([]);
    expect(() => assertNoParallelConflicts()).not.toThrow();
    expect(
      concurrentTaskPairs().some(
        ([left, right]) =>
          (left === "tsc" && right === "astro-check") ||
          (left === "astro-check" && right === "tsc"),
      ),
    ).toBe(true);
    expect(canRunConcurrently("build-site", "astro-check")).toBe(true);
    expect(canRunConcurrently("tokens", "build-site")).toBe(false);
    expect(canRunConcurrently("tsc", "astro-check")).toBe(true);
    expect(CI_TASKS["astro-check"].cmd).toContain("--noSync");
    expect(CI_TASKS["astro-check"].cmd).toContain("--tsconfig");
    expect(CI_TASKS["astro-check"].cmd).toContain("tsconfig.json");
    expect(CI_TASKS.tsc.cmd).toEqual(["bun", "tools/typecheck.ts"]);
    expect(CI_TASKS["astro-check"].writes).toEqual([]);
    expect(CI_TASKS["astro-check"].requireSuccess).toBeUndefined();
    expect(requiredSuccess("astro-check")).toEqual(["tokens"]);
  });

  test("keeps --noSync astro check from writing site/.astro beside the build", () => {
    expect(findConflictsBetween(["build-site", "astro-check"], "racy")).toEqual([]);
    expect(CI_TASKS["build-site"].writes).toContain("site/.astro");
    expect(CI_TASKS["astro-check"].writes).toEqual([]);
  });

  test("detects a tokens.css writer racing a tokens.css reader", () => {
    const conflicts = findConflictsBetween(["tokens", "build-site"], "racy-tokens");
    expect(conflicts.some((item) => item.includes("Read-Write conflict on tokens.css"))).toBe(true);
  });
});

describe("CI verify runner", () => {
  test("runs every task strictly after its dependsOn ancestors", async () => {
    const finished = new Set<string>();
    const { code } = await runCiVerify(async (cmd) => {
      const name = commandName(cmd);
      expect(isCiTaskName(name)).toBe(true);
      if (!isCiTaskName(name)) return 1;
      for (const dep of ancestorNames(name)) {
        expect(finished.has(dep)).toBe(true);
      }
      await Promise.resolve();
      finished.add(name);
      return 0;
    });
    expect(code).toBe(0);
    expect([...finished].sort()).toEqual([...CI_TASK_NAMES].sort());
  });

  test("skips astro check when tokens fail and still keeps it independent of the build", async () => {
    const launched: string[] = [];
    const { code, results } = await runCiVerify(async (cmd) => {
      launched.push(cmd.join(" "));
      if (commandName(cmd) === "tokens") return 1;
      return 0;
    });
    expect(code).toBe(1);
    expect(launched.some((item) => item.includes("astro check"))).toBe(false);
    expect(results.find((item) => item.name === "astro-check")?.skipped).toBe(true);
    expect(launched.some((item) => item.includes("build:site"))).toBe(false);
  });

  test("waits for every running job and still runs astro check after a failed build", async () => {
    const launched: string[] = [];
    const { code } = await runCiVerify(async (cmd) => {
      launched.push(cmd.join(" "));
      if (cmd.join(" ").includes("build:site")) return 1;
      return 0;
    });
    expect(code).toBe(1);
    expect(launched.some((item) => item.includes("validate.ts"))).toBe(true);
    expect(launched.some((item) => item.includes("typecheck.ts"))).toBe(true);
    expect(launched.some((item) => item.includes("biome"))).toBe(true);
    expect(launched.some((item) => item.includes("quality:test"))).toBe(true);
    expect(launched.some((item) => item.includes("astro check"))).toBe(true);
    expect(launched.some((item) => item.includes("design:gate"))).toBe(false);
  });

  test("runs astro check after a successful build and never runs design gate", async () => {
    const launched: string[] = [];
    const { code } = await runCiVerify(async (cmd) => {
      launched.push(cmd.join(" "));
      return 0;
    });
    expect(code).toBe(0);
    expect(launched.some((item) => item.includes("astro check"))).toBe(true);
    expect(launched.some((item) => item.includes("design:gate"))).toBe(false);
  });

  test("starts astro check with the build without waiting for tsc", async () => {
    const tscHold = deferred();
    const buildHold = deferred();
    const events: string[] = [];
    const verify = runCiVerify(async (cmd) => {
      const name = commandName(cmd);
      events.push(`start:${name}`);
      if (name === "tsc") await tscHold.promise;
      if (name === "build-site") await buildHold.promise;
      if (name === "astro-check") {
        events.push("astro-before-build-and-tsc-release");
        tscHold.resolve();
        buildHold.resolve();
      }
      events.push(`end:${name}`);
      return 0;
    });
    const { code } = await verify;
    expect(code).toBe(0);
    expect(events).toContain("astro-before-build-and-tsc-release");
    expect(events.indexOf("start:astro-check")).toBeGreaterThan(events.indexOf("end:tokens"));
    expect(events.indexOf("start:astro-check")).toBeLessThan(events.indexOf("end:build-site"));
    expect(events.indexOf("start:astro-check")).toBeLessThan(events.indexOf("end:tsc"));
  });
});
