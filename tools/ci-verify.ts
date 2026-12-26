import { assertNoParallelConflicts, CI_PHASES, type CiTask, taskByName } from "./ci-manifest";

export type SpawnJob = (cmd: readonly string[]) => Promise<number>;
export type TaskStatus = { name: string; code: number; skipped?: boolean };

async function defaultSpawn(cmd: readonly string[]): Promise<number> {
  const proc = Bun.spawn([...cmd], {
    stdout: "inherit",
    stderr: "inherit",
    stdin: "inherit",
  });
  return proc.exited;
}

async function runTask(task: CiTask, spawnJob: SpawnJob): Promise<TaskStatus> {
  const code = await spawnJob(task.cmd);
  if (code !== 0) console.error(`${task.name} failed with exit ${code}`);
  return { name: task.name, code };
}

export async function runCiVerify(spawnJob: SpawnJob = defaultSpawn): Promise<{
  code: number;
  results: TaskStatus[];
}> {
  assertNoParallelConflicts();
  const results: TaskStatus[] = [];

  const setup = CI_PHASES.find((phase) => phase.name === "setup");
  const staticAndBuild = CI_PHASES.find((phase) => phase.name === "static-and-build");
  if (!setup || !staticAndBuild) throw new Error("CI phases are incomplete");

  for (const name of setup.tasks) {
    const status = await runTask(taskByName(name), spawnJob);
    results.push(status);
    if (status.code !== 0) {
      return { code: 1, results };
    }
  }

  const pending = new Map(
    staticAndBuild.tasks.map((name) => [name, runTask(taskByName(name), spawnJob)]),
  );
  const buildPromise = pending.get("build-site");
  if (!buildPromise) throw new Error("build-site is missing from the static-and-build phase");

  const build = await buildPromise;
  results.push(build);

  const followups: Promise<TaskStatus>[] = [runTask(taskByName("astro-check"), spawnJob)];
  if (build.code === 0) {
    followups.push(runTask(taskByName("design-gate"), spawnJob));
  } else {
    results.push({ name: "design-gate", code: 1, skipped: true });
    console.error("design-gate skipped because build-site failed");
  }

  const remaining = staticAndBuild.tasks
    .filter((name) => name !== "build-site")
    .map((name) => pending.get(name))
    .filter((job): job is Promise<TaskStatus> => job !== undefined);

  results.push(...(await Promise.all([...remaining, ...followups])));

  const failed = results.filter((result) => result.code !== 0);
  return { code: failed.length ? 1 : 0, results };
}

if (import.meta.main) {
  const { code } = await runCiVerify();
  process.exit(code);
}
