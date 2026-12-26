export const SHARED_ARTIFACTS = ["site/.astro", "tokens.css", "crap.css", "site/dist"] as const;
export type SharedArtifact = (typeof SHARED_ARTIFACTS)[number];

export type CiTask = {
  name: string;
  cmd: readonly string[];
  reads: readonly SharedArtifact[];
  writes: readonly SharedArtifact[];
};

export type CiPhase = {
  name: string;
  mode: "serial" | "parallel";
  tasks: readonly string[];
};

export const CI_TASKS = {
  install: {
    name: "install",
    cmd: ["bun", "install", "--frozen-lockfile"],
    reads: [],
    writes: [],
  },
  tokens: {
    name: "tokens",
    cmd: ["bun", "run", "tokens"],
    reads: [],
    writes: ["tokens.css", "crap.css"],
  },
  validate: {
    name: "validate",
    cmd: ["bun", "tools/validate.ts"],
    reads: ["tokens.css", "crap.css"],
    writes: [],
  },
  tsc: {
    name: "tsc",
    cmd: ["bunx", "tsc", "--noEmit"],
    reads: [],
    writes: [],
  },
  biome: {
    name: "biome",
    cmd: ["bunx", "biome", "check", "."],
    reads: ["tokens.css", "crap.css"],
    writes: [],
  },
  "quality-test": {
    name: "quality-test",
    cmd: ["bun", "run", "quality:test"],
    reads: ["tokens.css", "crap.css"],
    writes: [],
  },
  "build-site": {
    name: "build-site",
    cmd: ["bun", "run", "build:site"],
    reads: ["tokens.css", "crap.css"],
    writes: ["site/.astro", "site/dist"],
  },
  "astro-check": {
    name: "astro-check",
    cmd: ["bunx", "astro", "check", "--root", "site"],
    reads: ["tokens.css", "crap.css"],
    writes: ["site/.astro"],
  },
  "design-gate": {
    name: "design-gate",
    cmd: ["bun", "run", "design:gate"],
    reads: ["site/dist"],
    writes: [],
  },
} as const satisfies Record<string, CiTask>;

export type CiTaskName = keyof typeof CI_TASKS;

export const LOCAL_QUALITY_TASKS = [
  "validate",
  "tsc",
  "astro-check",
  "biome",
] as const satisfies readonly CiTaskName[];

export const CI_PHASES = [
  { name: "setup", mode: "serial", tasks: ["install", "tokens"] },
  {
    name: "static-and-build",
    mode: "parallel",
    tasks: ["validate", "tsc", "biome", "quality-test", "build-site"],
  },
  { name: "astro-and-gate", mode: "parallel", tasks: ["astro-check", "design-gate"] },
] as const satisfies readonly CiPhase[];

export const CI_CONCURRENT_SETS = [
  {
    name: "static-and-build",
    mode: "parallel",
    tasks: ["validate", "tsc", "biome", "quality-test", "build-site"],
  },
  {
    name: "after-build",
    mode: "parallel",
    tasks: ["validate", "tsc", "biome", "quality-test", "astro-check", "design-gate"],
  },
] as const satisfies readonly CiPhase[];

export function taskByName(name: string): CiTask {
  const task = CI_TASKS[name as CiTaskName];
  if (!task) throw new Error(`Unknown CI task: ${name}`);
  return task;
}

export function findParallelConflicts(phases: readonly CiPhase[] = CI_CONCURRENT_SETS): string[] {
  const conflicts: string[] = [];
  for (const phase of phases) {
    if (phase.mode !== "parallel") continue;
    const tasks = phase.tasks.map(taskByName);
    for (let i = 0; i < tasks.length; i += 1) {
      for (let j = i + 1; j < tasks.length; j += 1) {
        const left = tasks[i];
        const right = tasks[j];
        if (!left || !right) continue;
        for (const artifact of SHARED_ARTIFACTS) {
          const leftWrites = left.writes.includes(artifact);
          const rightWrites = right.writes.includes(artifact);
          const leftReads = left.reads.includes(artifact);
          const rightReads = right.reads.includes(artifact);
          if (leftWrites && rightWrites) {
            conflicts.push(
              `${phase.name}: Write-Write conflict on ${artifact} between ${left.name} and ${right.name}`,
            );
          } else if ((leftWrites && rightReads) || (rightWrites && leftReads)) {
            conflicts.push(
              `${phase.name}: Read-Write conflict on ${artifact} between ${left.name} and ${right.name}`,
            );
          }
        }
      }
    }
  }
  return conflicts;
}

export function assertNoParallelConflicts(phases: readonly CiPhase[] = CI_PHASES): void {
  const conflicts = findParallelConflicts(phases);
  if (conflicts.length) {
    throw new Error(conflicts.join("\n"));
  }
}
