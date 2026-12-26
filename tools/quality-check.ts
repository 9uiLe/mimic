import { LOCAL_QUALITY_TASKS, taskByName } from "./ci-manifest";

export type QualityJobResult = { name: string; code: number };
export type SpawnJob = (cmd: readonly string[]) => Promise<number>;

export function qualityJobs(mode: "local" | "ci-static" = "local") {
  const names =
    mode === "ci-static"
      ? LOCAL_QUALITY_TASKS.filter((name) => name !== "astro-check")
      : LOCAL_QUALITY_TASKS;
  return names.map((name) => taskByName(name));
}

async function defaultSpawn(cmd: readonly string[]): Promise<number> {
  const proc = Bun.spawn([...cmd], {
    stdout: "inherit",
    stderr: "inherit",
    stdin: "inherit",
  });
  return proc.exited;
}

export async function runQualityJobs(
  jobs = qualityJobs("local"),
  spawnJob: SpawnJob = defaultSpawn,
): Promise<{ code: number; results: QualityJobResult[] }> {
  const results = await Promise.all(
    jobs.map(async (job) => ({
      name: job.name,
      code: await spawnJob(job.cmd),
    })),
  );
  const failed = results.filter((result) => result.code !== 0);
  for (const result of failed) {
    console.error(`${result.name} failed with exit ${result.code}`);
  }
  return { code: failed.length ? 1 : 0, results };
}

if (import.meta.main) {
  const mode = process.argv.includes("--ci-static") ? "ci-static" : "local";
  const { code } = await runQualityJobs(qualityJobs(mode));
  if (code !== 0) process.exit(code);
  console.log("quality check passed");
}
