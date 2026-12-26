export const GENERATED_PATH_PREFIXES = [
  "site/dist/",
  "site/.astro/",
  ".astro/",
  "node_modules/",
  "site/node_modules/",
  "playwright-report/",
  "test-results/",
  "blob-report/",
  "coverage-report/",
  "dist/",
  "_site/",
] as const;

export const GENERATED_PATH_FILES = [
  "site/src/styles/tokens.css",
  "site/src/styles/crap.css",
] as const;

export const BIOME_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".jsonc",
  ".css",
] as const;

export const BIOME_INCLUDE_PREFIXES = [
  "content/",
  "schema/",
  "tools/",
  "tests/",
  "site/src/",
] as const;

export const BIOME_INCLUDE_FILES = [
  "site/astro.config.ts",
  "package.json",
  "tsconfig.json",
  "biome.json",
] as const;

export type StagedStatus = "A" | "C" | "M" | "R" | "D" | "T" | "U" | "X" | "B";

export type StagedEntry = {
  status: StagedStatus;
  path: string;
  oldPath?: string;
};

export type GuardIssue = {
  kind: "generated" | "conflict" | "biome" | "nixfmt" | "tool";
  message: string;
  path?: string;
};

const TEXT_SKIP_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".pdf",
  ".zip",
  ".gz",
  ".br",
  ".wasm",
  ".mp4",
  ".webm",
  ".mp3",
]);

export function normalizeRepoPath(path: string): string {
  return path.replaceAll("\\", "/").replace(/^\.\//, "");
}

export function isGeneratedPath(path: string): boolean {
  const normalized = normalizeRepoPath(path);
  if ((GENERATED_PATH_FILES as readonly string[]).includes(normalized)) return true;
  if (
    GENERATED_PATH_PREFIXES.some(
      (prefix) => normalized === prefix.slice(0, -1) || normalized.startsWith(prefix),
    )
  ) {
    return true;
  }
  const segments = normalized.split("/");
  return segments.includes("node_modules") || segments.includes(".astro");
}

export function findGeneratedStagedPaths(paths: readonly string[]): string[] {
  return [...new Set(paths.map(normalizeRepoPath).filter(isGeneratedPath))].sort();
}

export function isConflictFixturePath(path: string): boolean {
  const normalized = normalizeRepoPath(path);
  return /(^|\/)fixtures\//.test(normalized) || /\.fixture\.[^/]+$/.test(normalized);
}

export function isProbablyBinaryPath(path: string): boolean {
  const normalized = normalizeRepoPath(path).toLowerCase();
  const dot = normalized.lastIndexOf(".");
  if (dot === -1) return false;
  return TEXT_SKIP_EXTENSIONS.has(normalized.slice(dot));
}

export function containsNullByte(content: string): boolean {
  return content.includes("\0");
}

export function conflictMarkerHits(content: string): string[] {
  const hits: string[] = [];
  const lines = content.split(/\r?\n/);
  let sawStart = false;
  let sawSeparator = false;
  let sawEnd = false;
  for (const line of lines) {
    if (line.startsWith("<<<<<<< ")) {
      sawStart = true;
      hits.push("<<<<<<<");
    } else if (line === "=======") {
      sawSeparator = true;
    } else if (line.startsWith(">>>>>>> ")) {
      sawEnd = true;
      hits.push(">>>>>>>");
    }
  }
  if (sawStart || sawEnd) {
    if (sawSeparator) hits.push("=======");
    return [...new Set(hits)];
  }
  return [];
}

export function hasUnresolvedConflictMarkers(content: string): boolean {
  return conflictMarkerHits(content).length > 0;
}

export function shouldScanConflictMarkers(path: string, content: string): boolean {
  if (isConflictFixturePath(path) || isProbablyBinaryPath(path) || containsNullByte(content)) {
    return false;
  }
  return true;
}

export function extensionOf(path: string): string {
  const normalized = normalizeRepoPath(path);
  const base = normalized.slice(normalized.lastIndexOf("/") + 1);
  const dot = base.lastIndexOf(".");
  return dot === -1 ? "" : base.slice(dot).toLowerCase();
}

export function isBiomeExtension(path: string): boolean {
  return (BIOME_EXTENSIONS as readonly string[]).includes(extensionOf(path));
}

export function isBiomeIncludedPath(path: string): boolean {
  const normalized = normalizeRepoPath(path);
  if ((BIOME_INCLUDE_FILES as readonly string[]).includes(normalized)) return true;
  if (normalized.startsWith("site/src/") && normalized.endsWith(".astro")) return false;
  return BIOME_INCLUDE_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

export function isNixPath(path: string): boolean {
  return extensionOf(path) === ".nix";
}

export function isInspectableStatus(status: StagedStatus): boolean {
  return status !== "D";
}

export function stagedPathsForInspection(entries: readonly StagedEntry[]): string[] {
  return entries.filter((entry) => isInspectableStatus(entry.status)).map((entry) => entry.path);
}

export function selectBiomeFiles(entries: readonly StagedEntry[]): string[] {
  return stagedPathsForInspection(entries)
    .filter((path) => isBiomeExtension(path) && isBiomeIncludedPath(path) && !isGeneratedPath(path))
    .sort();
}

export function selectNixFiles(entries: readonly StagedEntry[]): string[] {
  return stagedPathsForInspection(entries)
    .filter((path) => isNixPath(path) && !isGeneratedPath(path))
    .sort();
}

export function selectConflictScanPaths(entries: readonly StagedEntry[]): string[] {
  return stagedPathsForInspection(entries)
    .filter(
      (path) =>
        !isGeneratedPath(path) && !isConflictFixturePath(path) && !isProbablyBinaryPath(path),
    )
    .sort();
}

export function parseNameStatusZ(buffer: string): StagedEntry[] {
  const tokens = buffer.split("\0").filter((token) => token.length > 0);
  const entries: StagedEntry[] = [];
  for (let i = 0; i < tokens.length; ) {
    const statusToken = tokens[i];
    if (!statusToken) break;
    const status = statusToken[0] as StagedStatus;
    if (status === "R" || status === "C") {
      const oldPath = tokens[i + 1];
      const path = tokens[i + 2];
      if (!oldPath || !path) break;
      entries.push({ status, path: normalizeRepoPath(path), oldPath: normalizeRepoPath(oldPath) });
      i += 3;
      continue;
    }
    const path = tokens[i + 1];
    if (!path) break;
    entries.push({ status, path: normalizeRepoPath(path) });
    i += 2;
  }
  return entries;
}

export function generatedPathIssues(entries: readonly StagedEntry[]): GuardIssue[] {
  const paths = entries.flatMap((entry) => {
    if (entry.status === "D") return [];
    return entry.oldPath ? [entry.path, entry.oldPath] : [entry.path];
  });
  return findGeneratedStagedPaths(paths).map((path) => ({
    kind: "generated" as const,
    path,
    message: `generated path is staged: ${path}`,
  }));
}

export function conflictIssuesForFile(path: string, content: string): GuardIssue[] {
  if (!shouldScanConflictMarkers(path, content) || !hasUnresolvedConflictMarkers(content)) {
    return [];
  }
  return [
    {
      kind: "conflict",
      path,
      message: `unresolved conflict markers in staged file: ${path}`,
    },
  ];
}

export function flakeEnablesRepoHooks(flakeSource: string): boolean {
  return (
    flakeSource.includes("shellHook") &&
    flakeSource.includes("core.hooksPath") &&
    flakeSource.includes(".githooks")
  );
}

export function flakePreservesExistingHooksPath(flakeSource: string): boolean {
  return (
    flakeEnablesRepoHooks(flakeSource) &&
    flakeSource.includes('[ -z "$current" ]') &&
    flakeSource.includes("leaving it unchanged")
  );
}

export function rewriteSnapshotOutput(output: string, snapshotRoot: string): string {
  const normalized = snapshotRoot.replaceAll("\\", "/").replace(/\/+$/, "");
  if (!normalized) return output;
  return output.replaceAll(`${normalized}/`, "").replaceAll(normalized, "");
}

export function checkoutIndexArgs(snapshotRoot: string, files: readonly string[]): string[] {
  const prefix = snapshotRoot.endsWith("/") ? snapshotRoot : `${snapshotRoot}/`;
  return ["checkout-index", `--prefix=${prefix}`, "--", ...files];
}
