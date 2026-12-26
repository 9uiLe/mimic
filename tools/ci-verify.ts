import {
  assertDagAcyclic,
  assertNoParallelConflicts,
  CI_TASK_NAMES,
  CI_TASKS,
  type CiTask,
  type CiTaskName,
  requiredSuccess,
} from "./ci-manifest";

export type SpawnJob = (cmd: readonly string[]) => Promise<number>;
export type TaskStatus = { name: CiTaskName; code: number; skipped?: boolean };
export type ErrorReporter = (message: string) => void;

const silentReporter: ErrorReporter = () => {};

async function defaultSpawn(cmd: readonly string[]): Promise<number> {
  const proc = Bun.spawn([...cmd], {
    stdout: "inherit",
    stderr: "inherit",
    stdin: "inherit",
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
  });
  return proc.exited;
}

async function runTask(
  task: CiTask,
  spawnJob: SpawnJob,
  report: ErrorReporter,
  logTimings: boolean,
): Promise<TaskStatus> {
  const started = performance.now();
  const code = await spawnJob(task.cmd);
  if (logTimings) {
    const elapsed = ((performance.now() - started) / 1000).toFixed(2);
    console.log(`${task.name} ${elapsed}s exit ${code}`);
  }
  if (code !== 0) report(`${task.name} failed with exit ${code}`);
  return { name: task.name, code };
}

function depsFinished(name: CiTaskName, finished: Map<CiTaskName, TaskStatus>): boolean {
  return CI_TASKS[name].dependsOn.every((dep) => finished.has(dep));
}

function shouldSkip(name: CiTaskName, finished: Map<CiTaskName, TaskStatus>): string | null {
  for (const dep of CI_TASKS[name].dependsOn) {
    const status = finished.get(dep);
    if (!status || status.skipped) return `${name} skipped because ${dep} did not run`;
  }
  for (const dep of requiredSuccess(name)) {
    const status = finished.get(dep);
    if (status?.code !== 0) return `${name} skipped because ${dep} failed`;
  }
  return null;
}

export async function runCiVerify(
  spawnJob: SpawnJob = defaultSpawn,
  report: ErrorReporter = silentReporter,
  logTimings = false,
): Promise<{
  code: number;
  results: TaskStatus[];
}> {
  assertDagAcyclic();
  assertNoParallelConflicts();

  const pending = new Set<CiTaskName>(CI_TASK_NAMES);
  const running = new Map<CiTaskName, Promise<TaskStatus>>();
  const finished = new Map<CiTaskName, TaskStatus>();

  const launchReady = () => {
    for (const name of CI_TASK_NAMES) {
      if (!pending.has(name) || !depsFinished(name, finished)) continue;
      pending.delete(name);
      const skipReason = shouldSkip(name, finished);
      if (skipReason) {
        report(skipReason);
        finished.set(name, { name, code: 1, skipped: true });
        continue;
      }
      const job = runTask(CI_TASKS[name], spawnJob, report, logTimings).then((status) => {
        finished.set(name, status);
        running.delete(name);
        return status;
      });
      running.set(name, job);
    }
  };

  while (pending.size || running.size) {
    launchReady();
    if (!running.size) {
      if (pending.size) {
        throw new Error(`CI DAG stalled with pending tasks: ${[...pending].join(", ")}`);
      }
      break;
    }
    await Promise.race(running.values());
  }

  const results = CI_TASK_NAMES.map((name) => finished.get(name)).filter(
    (status): status is TaskStatus => status !== undefined,
  );
  const failed = results.filter((result) => result.code !== 0);
  return { code: failed.length ? 1 : 0, results };
}

if (import.meta.main) {
  const { code } = await runCiVerify(defaultSpawn, console.error, true);
  process.exit(code);
}
