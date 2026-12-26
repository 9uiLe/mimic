import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadScanCorpus, resetScanCorpusCache } from "../tools/ast-scan";
import { ROOT } from "../tools/paths";

async function writeScanFixture(root: string, source: string): Promise<void> {
  await mkdir(join(root, "site/src"), { recursive: true });
  await mkdir(join(root, "content"), { recursive: true });
  await mkdir(join(root, "tools"), { recursive: true });
  await writeFile(join(root, "site/src/fixture.ts"), source);
}

describe("scan corpus cache", () => {
  test("rescans a temporary root after files change", async () => {
    resetScanCorpusCache();
    const tmpRoot = await mkdtemp(join(tmpdir(), "mimic-scan-"));
    try {
      await writeScanFixture(tmpRoot, "export const version = 1;\n");
      const first = await loadScanCorpus(tmpRoot);
      expect(first.some((file) => file.source.includes("version = 1"))).toBe(true);

      await writeFile(join(tmpRoot, "site/src/fixture.ts"), "export const version = 2;\n");
      const second = await loadScanCorpus(tmpRoot);
      expect(second.some((file) => file.source.includes("version = 2"))).toBe(true);
      expect(second.some((file) => file.source.includes("version = 1"))).toBe(false);
    } finally {
      await rm(tmpRoot, { recursive: true, force: true });
    }
  });

  test("keeps the default ROOT corpus independent of a failed temporary scan", async () => {
    resetScanCorpusCache();
    const missing = join(tmpdir(), `mimic-scan-missing-${Date.now()}`);
    await expect(loadScanCorpus(missing)).rejects.toThrow();
    const corpus = await loadScanCorpus(ROOT);
    expect(corpus.length).toBeGreaterThan(0);
    await expect(loadScanCorpus(missing)).rejects.toThrow();
    expect(await loadScanCorpus(ROOT)).toBe(corpus);
  });
});
