import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  analyzeVirtualWrites,
  assertSafePackageScript,
  expandPackageScript,
  expandTaskCommand,
  findTestWriteViolations,
  findTestWriteViolationsInSources,
  loadPackageScripts,
  readVerifyRun,
  reconcileDeclaredWrites,
  repoAnalyzer,
  resetRepoAnalyzerCache,
  validateWorkflow,
} from "../tools/ci-ground-truth";
import { CI_TASKS } from "../tools/ci-manifest";
import { ROOT } from "../tools/paths";

const workflow = {
  jobs: {
    check: {
      steps: [{ uses: "actions/checkout@v7" }, { name: "Verify", run: "bun tools/ci-verify.ts" }],
    },
    "browser-gate": {
      if: "github.ref == 'refs/heads/main' && (github.event_name == 'push' || github.event_name == 'workflow_dispatch')",
      steps: [{ name: "Design gate", run: "bun run design:gate" }],
    },
    deploy: {
      needs: ["check", "browser-gate"],
      steps: [{ uses: "actions/deploy-pages@v5" }],
    },
  },
};

describe("CI manifest ground truth", () => {
  test("workflow Verify step is exactly the typed orchestrator", async () => {
    expect((await readVerifyRun()).trim()).toBe("bun tools/ci-verify.ts");
    expect(validateWorkflow(workflow)).toEqual([]);
  });

  test("workflow rejects extra run steps and continue-on-error", () => {
    expect(
      validateWorkflow({
        jobs: {
          check: {
            steps: [
              { name: "Verify", run: "bun tools/ci-verify.ts" },
              { name: "sneak", run: "bun test" },
            ],
          },
          "browser-gate": {
            if: "github.ref == 'refs/heads/main'",
            steps: [{ run: "bun run design:gate" }],
          },
          deploy: { needs: ["check", "browser-gate"], steps: [] },
        },
      }).some((issue) => issue.includes("exactly one run step")),
    ).toBe(true);
    expect(
      validateWorkflow({
        jobs: {
          check: {
            steps: [{ name: "Verify", run: "bun tools/ci-verify.ts" }],
          },
          deploy: { needs: "check", steps: [] },
        },
      }).some((issue) => issue.includes("browser-gate")),
    ).toBe(true);
    expect(
      validateWorkflow({
        jobs: {
          check: {
            steps: [{ name: "Verify", run: "bun tools/ci-verify.ts" }],
          },
          "browser-gate": {
            if: "github.ref == 'refs/heads/main'",
            steps: [{ run: "bun run design:gate" }],
          },
          deploy: { needs: "check", steps: [] },
        },
      }).some((issue) => issue.includes("deploy must need both check and browser-gate")),
    ).toBe(true);
    expect(
      validateWorkflow({
        jobs: {
          check: {
            "continue-on-error": true,
            steps: [{ name: "Verify", run: "bun tools/ci-verify.ts" }],
          },
          "browser-gate": {
            if: "github.ref == 'refs/heads/main'",
            steps: [{ run: "bun run design:gate" }],
          },
          deploy: { needs: ["check", "browser-gate"], steps: [] },
        },
      }).some((issue) => issue.includes("continue-on-error")),
    ).toBe(true);
    expect(
      validateWorkflow({
        jobs: {
          check: {
            steps: [
              {
                name: "Verify",
                run: "bun tools/ci-verify.ts",
                "continue-on-error": `\${{ true }}`,
              },
            ],
          },
          "browser-gate": {
            if: "github.ref == 'refs/heads/main'",
            steps: [{ run: "bun run design:gate" }],
          },
          deploy: { needs: ["check", "browser-gate"], steps: [] },
        },
      }).some((issue) => issue.includes("continue-on-error")),
    ).toBe(true);
    expect(
      validateWorkflow({
        jobs: {
          check: {
            "continue-on-error": false,
            steps: [{ name: "Verify", run: "bun tools/ci-verify.ts" }],
          },
          "browser-gate": {
            if: "github.ref == 'refs/heads/main'",
            "continue-on-error": false,
            steps: [{ run: "bun run design:gate" }],
          },
          deploy: { needs: ["check", "browser-gate"], steps: [] },
        },
      }),
    ).toEqual([]);
  });

  test("package.json expansion keeps build:site independent of tokens", async () => {
    const scripts = await loadPackageScripts();
    const build = expandTaskCommand(CI_TASKS["build-site"].cmd, scripts);
    expect(build).toEqual([{ kind: "astro-build" }]);
    expect(scripts["build:site"]).toBe("bunx astro build --root site");
    expect(expandTaskCommand(["bunx", "astro", "check", "--root", "site"], scripts)).toEqual([
      { kind: "astro-check", writesDotAstro: true },
    ]);
    expect(expandTaskCommand(CI_TASKS["astro-check"].cmd, scripts)).toEqual([
      { kind: "astro-check", writesDotAstro: false },
    ]);
    expect(expandTaskCommand(CI_TASKS.tsc.cmd, scripts)).toEqual([{ kind: "tsc" }]);
    expect(scripts.typecheck).toBe("bun tools/typecheck.ts");
    const tokens = expandTaskCommand(CI_TASKS.tokens.cmd, scripts);
    expect(tokens).toEqual([
      { kind: "tool", file: "tools/generate-tokens.ts" },
      { kind: "tool", file: "tools/layout-compiler.ts" },
    ]);
  });

  test("rejects unmodeled shell operators and unclassified commands", () => {
    expect(() => assertSafePackageScript("bad", "bun test; rm -rf site")).toThrow();
    expect(() => assertSafePackageScript("bad", "bun test || true")).toThrow();
    expect(() => assertSafePackageScript("bad", "bun test | cat")).toThrow();
    expect(() => assertSafePackageScript("bad", "bun test &")).toThrow();
    expect(() => assertSafePackageScript("bad", "bun test > site/dist/out.txt")).toThrow();
    expect(() => assertSafePackageScript("bad", "bun test >> site/dist/out.txt")).toThrow();
    expect(() => assertSafePackageScript("bad", "bun test < input.txt")).toThrow();
    expect(() => expandPackageScript("mystery", { mystery: "python tools/write.py" })).toThrow(
      /unclassified command/,
    );
  });

  test("declared writes match AST and Astro write targets", async () => {
    expect(await reconcileDeclaredWrites()).toEqual([]);
  });

  test("tests do not import writers or write shared generated paths", async () => {
    expect(await findTestWriteViolations()).toEqual([]);
  });

  test("catches aliased, namespaced, and dynamic writer access", () => {
    const hits = analyzeVirtualWrites({
      "alias.ts": `
        import { writeFile as wf } from "node:fs/promises";
        await wf("site/dist/alias.txt", "x");
      `,
      "variable.ts": `
        import * as fs from "node:fs/promises";
        const w = fs.writeFile;
        await w("site/dist/variable.txt", "x");
      `,
      "element.ts": `
        import * as fs from "node:fs/promises";
        await fs["writeFile"]("site/dist/element.txt", "x");
      `,
      "rename.ts": `
        import { rename, copyFile, cp, createWriteStream } from "node:fs";
        await rename("tmp.txt", "site/dist/renamed.txt");
        await copyFile("tmp.txt", "tokens.css");
        await cp("tmp.txt", "crap.css");
        createWriteStream("site/.astro/types.d.ts");
      `,
    });
    expect(hits.some((hit) => hit.file.endsWith("alias.ts") && hit.callee === "writeFile")).toBe(
      true,
    );
    expect(hits.some((hit) => hit.file.endsWith("variable.ts") && hit.callee === "writeFile")).toBe(
      true,
    );
    expect(hits.some((hit) => hit.file.endsWith("element.ts") && hit.callee === "writeFile")).toBe(
      true,
    );
    expect(hits.some((hit) => hit.callee === "rename")).toBe(true);
    expect(hits.some((hit) => hit.callee === "copyFile")).toBe(true);
    expect(hits.some((hit) => hit.callee === "cp")).toBe(true);
    expect(hits.some((hit) => hit.callee === "createWriteStream")).toBe(true);

    const violations = findTestWriteViolationsInSources({
      "alias-writer.ts": `
        import { writeTokens as wt } from "../tools/generate-tokens";
        await wt();
      `,
      "namespace-writer.ts": `
        import * as gen from "../tools/generate-tokens";
        await gen.writeTokens();
      `,
      "dynamic-writer.ts": `
        const gen = await import("../tools/generate-tokens");
        await gen.writeTokens();
      `,
      "shared-write.ts": `
        import { writeFile } from "node:fs/promises";
        await writeFile("site/src/styles/tokens.css", "x");
      `,
      "unresolved-agent.ts": `
        declare function outDir(): string;
        await generateAgentOutputs(outDir());
      `,
      "temp-agent.ts": `
        import { mkdtemp } from "node:fs/promises";
        import { tmpdir } from "node:os";
        import { join } from "node:path";
        const dir = await mkdtemp(join(tmpdir(), "mimic-agent-"));
        await generateAgentOutputs(dir);
      `,
    });
    expect(
      violations.some(
        (issue) => issue.includes("alias-writer.ts") && issue.includes("writeTokens"),
      ),
    ).toBe(true);
    expect(
      violations.some(
        (issue) => issue.includes("namespace-writer.ts") && issue.includes("writeTokens"),
      ),
    ).toBe(true);
    expect(violations.some((issue) => issue.includes("dynamic-writer.ts"))).toBe(true);
    expect(violations.some((issue) => issue.includes("shared-write.ts"))).toBe(true);
    expect(violations.some((issue) => issue.includes("unresolved-agent.ts"))).toBe(true);
    expect(violations.some((issue) => issue.includes("temp-agent.ts"))).toBe(false);
  });
});

describe("repo analyzer cache", () => {
  test("does not reuse the default ROOT analyzer for a temporary root", async () => {
    resetRepoAnalyzerCache();
    const rootAnalyzer = await repoAnalyzer(ROOT);
    const tmpRoot = await mkdtemp(join(tmpdir(), "mimic-analyzer-"));
    try {
      await mkdir(join(tmpRoot, "tests"));
      await writeFile(join(tmpRoot, "tests/fixture.ts"), "export const n = 1;\n");
      const tmpAnalyzer = await repoAnalyzer(tmpRoot);
      expect(tmpAnalyzer).not.toBe(rootAnalyzer);
      expect(resolve(tmpAnalyzer.root)).toBe(resolve(tmpRoot));
      expect(resolve(rootAnalyzer.root)).toBe(resolve(ROOT));
      expect(await repoAnalyzer(ROOT)).toBe(rootAnalyzer);
    } finally {
      await rm(tmpRoot, { recursive: true, force: true });
    }
  });

  test("does not poison the ROOT cache when a temporary analyzer fails", async () => {
    resetRepoAnalyzerCache();
    const missing = join(tmpdir(), `mimic-analyzer-missing-${Date.now()}`);
    await expect(repoAnalyzer(missing)).rejects.toThrow();
    const rootAnalyzer = await repoAnalyzer(ROOT);
    expect(resolve(rootAnalyzer.root)).toBe(resolve(ROOT));
    await expect(repoAnalyzer(missing)).rejects.toThrow();
    expect(await repoAnalyzer(ROOT)).toBe(rootAnalyzer);
  });
});
