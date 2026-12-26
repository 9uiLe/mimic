import { describe, expect, test } from "bun:test";
import {
  expandTaskCommand,
  findTestWriteViolations,
  loadPackageScripts,
  readVerifyRun,
  reconcileDeclaredWrites,
} from "../tools/ci-ground-truth";
import { CI_TASKS } from "../tools/ci-manifest";

describe("CI manifest ground truth", () => {
  test("workflow Verify step is exactly the typed orchestrator", async () => {
    expect((await readVerifyRun()).trim()).toBe("bun tools/ci-verify.ts");
  });

  test("package.json expansion keeps build:site independent of tokens", async () => {
    const scripts = await loadPackageScripts();
    const build = expandTaskCommand(CI_TASKS["build-site"].cmd, scripts);
    expect(build).toEqual([{ kind: "astro-build" }]);
    expect(scripts["build:site"]).toBe("bunx astro build --root site");
    const tokens = expandTaskCommand(CI_TASKS.tokens.cmd, scripts);
    expect(tokens).toEqual([
      { kind: "tool", file: "tools/generate-tokens.ts" },
      { kind: "tool", file: "tools/layout-compiler.ts" },
    ]);
  });

  test("declared writes match AST and Astro write targets", async () => {
    expect(await reconcileDeclaredWrites()).toEqual([]);
  });

  test("tests do not import writers or write shared generated paths", async () => {
    expect(await findTestWriteViolations()).toEqual([]);
  });
});
