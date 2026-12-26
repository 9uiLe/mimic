import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  assertNoParallelConflicts,
  CI_PHASES,
  findParallelConflicts,
  LOCAL_QUALITY_TASKS,
  SHARED_ARTIFACTS,
} from "../tools/ci-manifest";
import { runCiVerify } from "../tools/ci-verify";

describe("CI artifact exclusivity", () => {
  test("shared artifact union stays closed", () => {
    expect([...SHARED_ARTIFACTS]).toEqual(["site/.astro", "tokens.css", "crap.css", "site/dist"]);
  });

  test("parallel phases have no Write-Write or Read-Write conflicts", () => {
    expect(findParallelConflicts()).toEqual([]);
    expect(() => assertNoParallelConflicts()).not.toThrow();
  });

  test("local quality-check tasks have no parallel RW conflicts", () => {
    expect(
      findParallelConflicts([
        { name: "local-quality", mode: "parallel", tasks: [...LOCAL_QUALITY_TASKS] },
      ]),
    ).toEqual([]);
  });

  test("detects astro build and astro check writing site/.astro together", () => {
    const conflicts = findParallelConflicts([
      {
        name: "racy",
        mode: "parallel",
        tasks: ["build-site", "astro-check"],
      },
    ]);
    expect(conflicts.some((item) => item.includes("Write-Write conflict on site/.astro"))).toBe(
      true,
    );
  });

  test("detects a tokens.css writer racing a tokens.css reader", () => {
    const conflicts = findParallelConflicts([
      {
        name: "racy-tokens",
        mode: "parallel",
        tasks: ["tokens", "build-site"],
      },
    ]);
    expect(conflicts.some((item) => item.includes("Read-Write conflict on tokens.css"))).toBe(true);
  });

  test("workflow Verify step runs the typed orchestrator", async () => {
    const workflow = await readFile(join(import.meta.dir, "../.github/workflows/ci.yml"), "utf8");
    expect(workflow).toContain("bun tools/ci-verify.ts");
    expect(CI_PHASES.map((phase) => phase.name)).toEqual([
      "setup",
      "static-and-build",
      "astro-and-gate",
    ]);
  });
});

describe("CI verify runner", () => {
  test("waits for every phase-1 job and still runs astro check after a failed build", async () => {
    const launched: string[] = [];
    const { code, results } = await runCiVerify(async (cmd) => {
      const joined = cmd.join(" ");
      launched.push(joined);
      if (joined.includes("build:site")) return 1;
      return 0;
    });
    expect(code).toBe(1);
    expect(launched.some((item) => item.includes("validate.ts"))).toBe(true);
    expect(launched.some((item) => item.includes("tsc"))).toBe(true);
    expect(launched.some((item) => item.includes("biome"))).toBe(true);
    expect(launched.some((item) => item.includes("quality:test"))).toBe(true);
    expect(launched.some((item) => item.includes("astro check"))).toBe(true);
    expect(launched.some((item) => item.includes("design:gate"))).toBe(false);
    expect(results.find((result) => result.name === "design-gate")?.skipped).toBe(true);
  });

  test("runs astro check and design gate after a successful build", async () => {
    const launched: string[] = [];
    const { code } = await runCiVerify(async (cmd) => {
      launched.push(cmd.join(" "));
      return 0;
    });
    expect(code).toBe(0);
    expect(launched.some((item) => item.includes("astro check"))).toBe(true);
    expect(launched.some((item) => item.includes("design:gate"))).toBe(true);
  });

  test("starts design gate after build without waiting for tsc", async () => {
    let tscRunning = false;
    let gateStartedDuringTsc = false;
    const { code } = await runCiVerify(async (cmd) => {
      const joined = cmd.join(" ");
      if (joined.includes("tsc")) {
        tscRunning = true;
        await Bun.sleep(40);
        tscRunning = false;
        return 0;
      }
      if (joined.includes("design:gate") && tscRunning) gateStartedDuringTsc = true;
      return 0;
    });
    expect(code).toBe(0);
    expect(gateStartedDuringTsc).toBe(true);
  });
});
