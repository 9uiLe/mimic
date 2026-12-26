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

  for (const phase of CI_PHASES) {
    if (phase.mode === "serial") {
      for (const name of phase.tasks) {
        const status = await runTask(taskByName(name), spawnJob);
        results.push(status);
        if (status.code !== 0) {
          return { code: 1, results };
        }
      }
      continue;
    }

    const build = results.find((result) => result.name === "build-site");
    const scheduled = phase.tasks.filter((name) => {
      if (name !== "design-gate") return true;
      return build?.code === 0;
    });
    if (phase.tasks.some((name) => name === "design-gate") && build?.code !== 0) {
      results.push({ name: "design-gate", code: 1, skipped: true });
      console.error("design-gate skipped because build-site failed");
    }

    const phaseResults = await Promise.all(
      scheduled.map((name) => runTask(taskByName(name), spawnJob)),
    );
    results.push(...phaseResults);
  }

  const failed = results.filter((result) => result.code !== 0);
  return { code: failed.length ? 1 : 0, results };
}

if (import.meta.main) {
  const { code } = await runCiVerify();
  process.exit(code);
}
