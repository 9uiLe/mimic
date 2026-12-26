export {};

const jobs = [
  { name: "validate", cmd: ["bun", "tools/validate.ts"] },
  { name: "tsc", cmd: ["bunx", "tsc", "--noEmit"] },
  { name: "astro-check", cmd: ["bunx", "astro", "check", "--root", "site"] },
  { name: "biome", cmd: ["bunx", "biome", "check", "."] },
] as const;

const results = await Promise.all(
  jobs.map(async (job) => {
    const proc = Bun.spawn([...job.cmd], {
      stdout: "inherit",
      stderr: "inherit",
      stdin: "inherit",
    });
    const code = await proc.exited;
    return { name: job.name, code };
  }),
);

const failed = results.filter((result) => result.code !== 0);
if (failed.length) {
  for (const result of failed) {
    console.error(`${result.name} failed with exit ${result.code}`);
  }
  process.exit(1);
}

console.log("quality check passed");
