export const SHARED_ARTIFACTS = ["site/.astro", "tokens.css", "crap.css", "site/dist"] as const;
export type SharedArtifact = (typeof SHARED_ARTIFACTS)[number];

export const CI_TASK_NAMES = [
  "install",
  "tokens",
  "validate",
  "tsc",
  "biome",
  "quality-test",
  "build-site",
  "astro-check",
  "design-gate",
] as const;
export type CiTaskName = (typeof CI_TASK_NAMES)[number];

export type CiTask = {
  name: CiTaskName;
  cmd: readonly string[];
  reads: readonly SharedArtifact[];
  writes: readonly SharedArtifact[];
  dependsOn: readonly CiTaskName[];
  requireSuccess?: readonly CiTaskName[];
};

export const CI_TASKS: Record<CiTaskName, CiTask> = {
  install: {
    name: "install",
    cmd: ["bun", "install", "--frozen-lockfile"],
    reads: [],
    writes: [],
    dependsOn: [],
  },
  tokens: {
    name: "tokens",
    cmd: ["bun", "run", "tokens"],
    reads: [],
    writes: ["tokens.css", "crap.css"],
    dependsOn: ["install"],
  },
  validate: {
    name: "validate",
    cmd: ["bun", "tools/validate.ts"],
    reads: ["tokens.css", "crap.css"],
    writes: [],
    dependsOn: ["tokens"],
  },
  tsc: {
    name: "tsc",
    cmd: ["bunx", "tsc", "--noEmit"],
    reads: [],
    writes: [],
    dependsOn: ["tokens"],
  },
  biome: {
    name: "biome",
    cmd: ["bunx", "biome", "check", "."],
    reads: ["tokens.css", "crap.css"],
    writes: [],
    dependsOn: ["tokens"],
  },
  "quality-test": {
    name: "quality-test",
    cmd: ["bun", "run", "quality:test"],
    reads: ["tokens.css", "crap.css"],
    writes: [],
    dependsOn: ["tokens"],
  },
  "build-site": {
    name: "build-site",
    cmd: ["bun", "run", "build:site"],
    reads: ["tokens.css", "crap.css"],
    writes: ["site/.astro", "site/dist"],
    dependsOn: ["tokens"],
  },
  "astro-check": {
    name: "astro-check",
    cmd: ["bunx", "astro", "check", "--root", "site"],
    reads: ["tokens.css", "crap.css"],
    writes: ["site/.astro"],
    dependsOn: ["build-site"],
    requireSuccess: [],
  },
  "design-gate": {
    name: "design-gate",
    cmd: ["bun", "run", "design:gate"],
    reads: ["site/dist"],
    writes: [],
    dependsOn: ["build-site"],
  },
};

export const LOCAL_QUALITY_TASKS = [
  "validate",
  "tsc",
  "astro-check",
  "biome",
] as const satisfies readonly CiTaskName[];

export function isCiTaskName(name: string): name is CiTaskName {
  return (CI_TASK_NAMES as readonly string[]).includes(name);
}

export function taskByName(name: CiTaskName): CiTask {
  return CI_TASKS[name];
}

export function ancestorNames(name: CiTaskName, seen = new Set<CiTaskName>()): Set<CiTaskName> {
  for (const dep of CI_TASKS[name].dependsOn) {
    if (seen.has(dep)) continue;
    seen.add(dep);
    ancestorNames(dep, seen);
  }
  return seen;
}

export function findDagCycles(): string[] {
  const cycles: string[] = [];
  const visiting = new Set<CiTaskName>();
  const visited = new Set<CiTaskName>();

  const walk = (name: CiTaskName, stack: CiTaskName[]) => {
    if (visiting.has(name)) {
      cycles.push(`cycle: ${[...stack, name].join(" -> ")}`);
      return;
    }
    if (visited.has(name)) return;
    visiting.add(name);
    for (const dep of CI_TASKS[name].dependsOn) {
      if (!isCiTaskName(dep)) {
        cycles.push(`${name} depends on unknown task ${dep}`);
        continue;
      }
      walk(dep, [...stack, name]);
    }
    visiting.delete(name);
    visited.add(name);
  };

  for (const name of CI_TASK_NAMES) walk(name, []);
  return cycles;
}

export function assertDagAcyclic(): void {
  const cycles = findDagCycles();
  if (cycles.length) throw new Error(cycles.join("\n"));
}

export function canRunConcurrently(left: CiTaskName, right: CiTaskName): boolean {
  if (left === right) return false;
  return !ancestorNames(left).has(right) && !ancestorNames(right).has(left);
}

export function requiredSuccess(name: CiTaskName): readonly CiTaskName[] {
  return CI_TASKS[name].requireSuccess ?? CI_TASKS[name].dependsOn;
}

export function concurrentTaskPairs(): Array<readonly [CiTaskName, CiTaskName]> {
  const pairs: Array<readonly [CiTaskName, CiTaskName]> = [];
  for (let i = 0; i < CI_TASK_NAMES.length; i += 1) {
    for (let j = i + 1; j < CI_TASK_NAMES.length; j += 1) {
      const left = CI_TASK_NAMES[i];
      const right = CI_TASK_NAMES[j];
      if (!left || !right || !canRunConcurrently(left, right)) continue;
      pairs.push([left, right]);
    }
  }
  return pairs;
}

export function findConflictsBetween(names: readonly CiTaskName[], label = "concurrent"): string[] {
  const conflicts: string[] = [];
  for (let i = 0; i < names.length; i += 1) {
    for (let j = i + 1; j < names.length; j += 1) {
      const leftName = names[i];
      const rightName = names[j];
      if (!leftName || !rightName) continue;
      const left = CI_TASKS[leftName];
      const right = CI_TASKS[rightName];
      for (const artifact of SHARED_ARTIFACTS) {
        const leftWrites = left.writes.includes(artifact);
        const rightWrites = right.writes.includes(artifact);
        const leftReads = left.reads.includes(artifact);
        const rightReads = right.reads.includes(artifact);
        if (leftWrites && rightWrites) {
          conflicts.push(
            `${label}: Write-Write conflict on ${artifact} between ${left.name} and ${right.name}`,
          );
        } else if ((leftWrites && rightReads) || (rightWrites && leftReads)) {
          conflicts.push(
            `${label}: Read-Write conflict on ${artifact} between ${left.name} and ${right.name}`,
          );
        }
      }
    }
  }
  return conflicts;
}

export function findParallelConflicts(): string[] {
  return concurrentTaskPairs().flatMap(([left, right]) =>
    findConflictsBetween([left, right], "dag"),
  );
}

export function assertNoParallelConflicts(): void {
  const conflicts = [
    ...findParallelConflicts(),
    ...findConflictsBetween(LOCAL_QUALITY_TASKS, "local-quality"),
  ];
  if (conflicts.length) throw new Error(conflicts.join("\n"));
}
