import { describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("agent output determinism", () => {
  test("generate-agent writes stable files", async () => {
    const first = Bun.spawnSync(["bun", "tools/generate-agent.ts"], {
      cwd: join(import.meta.dir, ".."),
    });
    expect(first.exitCode).toBe(0);
    const rulesA = readFileSync(join(import.meta.dir, "../site/public/agent/rules.json"), "utf8");
    const llmsA = readFileSync(join(import.meta.dir, "../site/public/agent/llms.txt"), "utf8");
    const second = Bun.spawnSync(["bun", "tools/generate-agent.ts"], {
      cwd: join(import.meta.dir, ".."),
    });
    expect(second.exitCode).toBe(0);
    const rulesB = readFileSync(join(import.meta.dir, "../site/public/agent/rules.json"), "utf8");
    const llmsB = readFileSync(join(import.meta.dir, "../site/public/agent/llms.txt"), "utf8");
    expect(rulesA).toBe(rulesB);
    expect(llmsA).toBe(llmsB);
    expect(rulesA).toContain("touch-target-min");
    expect(llmsA).toContain("/mimic/agent/rules.json");
    rmSync(mkdtempSync(join(tmpdir(), "mimic-")), { recursive: true, force: true });
  });
});
