import { describe, expect, test } from "bun:test";
import { qualityJobs, runQualityJobs } from "../tools/quality-check";

describe("quality-check runner", () => {
  test("local mode launches validate, tsc, astro check, and biome", () => {
    expect(qualityJobs("local").map((job) => job.name)).toEqual([
      "validate",
      "tsc",
      "astro-check",
      "biome",
    ]);
  });

  test("ci-static mode omits astro check", () => {
    expect(qualityJobs("ci-static").map((job) => job.name)).toEqual(["validate", "tsc", "biome"]);
  });

  test("returns non-zero when any single job fails", async () => {
    for (const failing of qualityJobs("local")) {
      const launched: string[] = [];
      const { code, results } = await runQualityJobs(qualityJobs("local"), async (cmd) => {
        const name = qualityJobs("local").find((job) => job.cmd.join(" ") === cmd.join(" "))?.name;
        launched.push(name ?? cmd.join(" "));
        return name === failing.name ? 1 : 0;
      });
      expect(launched.sort()).toEqual(["astro-check", "biome", "tsc", "validate"]);
      expect(code).toBe(1);
      expect(results.find((result) => result.name === failing.name)?.code).toBe(1);
    }
  });

  test("returns zero when every job succeeds", async () => {
    const { code, results } = await runQualityJobs(qualityJobs("local"), async () => 0);
    expect(code).toBe(0);
    expect(results).toHaveLength(4);
  });
});
