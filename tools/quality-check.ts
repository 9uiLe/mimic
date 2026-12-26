import { CI_TASKS, LOCAL_QUALITY_TASKS } from "./ci-manifest";

export type QualityJobResult = { name: string; code: number };
export type SpawnJob = (cmd: readonly string[]) => Promise<number>;
export type ErrorReporter = (message: string) => void;

const silentReporter: ErrorReporter = () => {};

export function qualityJobs() {
  return LOCAL_QUALITY_TASKS.map((name) => CI_TASKS[name]);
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
  jobs = qualityJobs(),
  spawnJob: SpawnJob = defaultSpawn,
  report: ErrorReporter = silentReporter,
): Promise<{ code: number; results: QualityJobResult[] }> {
  const results = await Promise.all(
    jobs.map(async (job) => ({
      name: job.name,
      code: await spawnJob(job.cmd),
    })),
  );
  const failed = results.filter((result) => result.code !== 0);
  for (const result of failed) {
    report(`${result.name} failed with exit ${result.code}`);
  }
  return { code: failed.length ? 1 : 0, results };
}

if (import.meta.main) {
  const { code } = await runQualityJobs(qualityJobs(), defaultSpawn, console.error);
  if (code !== 0) process.exit(code);
  console.log("quality check passed");
}
