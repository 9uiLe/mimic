import { readdir, readFile, realpath } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import ts from "typescript";
import { ROOT } from "./paths";

export type GuardrailAnalyzer = {
  program: ts.Program;
  checker: ts.TypeChecker;
  root: string;
  files: string[];
};

type CacheEntry = {
  key: string;
  analyzer: GuardrailAnalyzer;
};

type FileAnalyzerEntry = {
  source: string;
  analyzer: GuardrailAnalyzer;
};

type ExternalSourceEntry = {
  text: string;
  sourceFile: ts.SourceFile;
};

let cached: CacheEntry | undefined;
let sharedAnalyzerPromise: Promise<GuardrailAnalyzer> | undefined;
const sourceCache = new Map<string, ts.SourceFile>();
const fileAnalyzers = new Map<string, FileAnalyzerEntry>();
const textCache = new Map<string, string>();
const externalSourceCache = new Map<string, ExternalSourceEntry>();

export function parseCached(fileName: string, source: string, kind?: ts.ScriptKind): ts.SourceFile {
  const cacheKey = `${fileName}\0${source}`;
  const hit = sourceCache.get(cacheKey);
  if (hit && hit.text === source) return hit;
  const scriptKind =
    kind ??
    (fileName.endsWith(".tsx") || fileName.endsWith(".jsx")
      ? ts.ScriptKind.TSX
      : fileName.endsWith(".js")
        ? ts.ScriptKind.JS
        : ts.ScriptKind.TS);
  const sourceFile = ts.createSourceFile(
    fileName,
    source,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  );
  sourceCache.set(cacheKey, sourceFile);
  return sourceFile;
}

export function resetSharedAnalyzerCache(): void {
  cached = undefined;
  sharedAnalyzerPromise = undefined;
}

export function resetAstProgramCache(): void {
  resetSharedAnalyzerCache();
  sourceCache.clear();
  fileAnalyzers.clear();
  textCache.clear();
}

export async function readSourceCached(file: string): Promise<string> {
  const hit = textCache.get(file);
  if (hit !== undefined) return hit;
  const text = await readFile(file, "utf8");
  textCache.set(file, text);
  return text;
}

function compilerOptions(): ts.CompilerOptions {
  return {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    skipDefaultLibCheck: true,
    noEmit: true,
    noLib: true,
    noResolve: false,
    types: [],
    jsxImportSource: "react",
    allowImportingTsExtensions: true,
    strict: true,
  };
}

function isExternalModule(fileName: string): boolean {
  const normalized = fileName.replace(/\\/g, "/");
  return normalized.includes("/node_modules/") || normalized.includes("/typescript/lib/");
}

function createHost(options: ts.CompilerOptions, virtual: Map<string, string>): ts.CompilerHost {
  const host = ts.createCompilerHost(options, true);
  const originalGet = host.getSourceFile.bind(host);
  const originalRead = host.readFile.bind(host);
  const originalExists = host.fileExists.bind(host);
  const originalDirectoryExists = host.directoryExists?.bind(host);
  const virtualText = (fileName: string): string | undefined => {
    if (virtual.has(fileName)) return virtual.get(fileName);
    for (const ext of [".ts", ".tsx", ".js", ".jsx"]) {
      const candidate = `${fileName}${ext}`;
      if (virtual.has(candidate)) return virtual.get(candidate);
    }
    return undefined;
  };
  host.fileExists = (fileName) =>
    virtual.has(fileName) || virtualText(fileName) !== undefined || originalExists(fileName);
  host.readFile = (fileName) => virtualText(fileName) ?? originalRead(fileName);
  host.directoryExists = (directoryName) => {
    for (const fileName of virtual.keys()) {
      if (fileName === directoryName || fileName.startsWith(`${directoryName}/`)) return true;
    }
    return originalDirectoryExists ? originalDirectoryExists(directoryName) : false;
  };
  const virtualSources = new Map<string, ts.SourceFile>();
  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
    const text = virtualText(fileName);
    if (text !== undefined) {
      const resolvedName = virtual.has(fileName)
        ? fileName
        : ([...virtual.keys()].find((candidate) => candidate.startsWith(fileName)) ?? fileName);
      const cachedSource = virtualSources.get(resolvedName);
      if (cachedSource && cachedSource.text === text && !shouldCreateNewSourceFile) {
        return cachedSource;
      }
      const kind =
        resolvedName.endsWith(".tsx") || resolvedName.endsWith(".jsx")
          ? ts.ScriptKind.TSX
          : ts.ScriptKind.TS;
      const sourceFile = ts.createSourceFile(resolvedName, text, languageVersion, true, kind);
      virtualSources.set(resolvedName, sourceFile);
      return sourceFile;
    }
    if (isExternalModule(fileName)) return undefined;
    const diskText = originalRead(fileName);
    if (diskText !== undefined && !shouldCreateNewSourceFile) {
      const hit = externalSourceCache.get(fileName);
      if (hit && hit.text === diskText) return hit.sourceFile;
    }
    const sourceFile = originalGet(fileName, languageVersion, onError, shouldCreateNewSourceFile);
    if (sourceFile && diskText !== undefined) {
      externalSourceCache.set(fileName, { text: diskText, sourceFile });
    }
    return sourceFile;
  };
  host.resolveModuleNameLiterals = (moduleLiterals, containingFile) =>
    moduleLiterals.map((moduleLiteral) => {
      const specifier = moduleLiteral.text;
      if (!specifier.startsWith(".") && !specifier.startsWith("/")) {
        return { resolvedModule: undefined };
      }
      const resolved = ts.resolveModuleName(specifier, containingFile, options, host);
      const fileName = resolved.resolvedModule?.resolvedFileName;
      if (fileName && isExternalModule(fileName)) return { resolvedModule: undefined };
      return resolved;
    });
  return host;
}

export function getFileAnalyzer(fileName: string, source: string): GuardrailAnalyzer {
  warmExternalSources();
  const hit = fileAnalyzers.get(fileName);
  if (hit && hit.source === source) return hit.analyzer;
  const options = compilerOptions();
  const virtual = new Map([[fileName, source]]);
  const host = createHost(options, virtual);
  const program = ts.createProgram({ rootNames: [fileName], options, host });
  const analyzer = {
    program,
    checker: program.getTypeChecker(),
    root: fileName,
    files: [fileName],
  };
  fileAnalyzers.set(fileName, { source, analyzer });
  return analyzer;
}

export function createVirtualAnalyzer(
  files: Record<string, string>,
  root = "/virtual",
): GuardrailAnalyzer {
  warmExternalSources();
  const virtual = new Map(
    Object.entries(files).map(([file, text]) => [resolve(root, file), text] as const),
  );
  const options = compilerOptions();
  const host = createHost(options, virtual);
  const rootNames = [...virtual.keys()];
  const program = ts.createProgram({ rootNames, options, host });
  return { program, checker: program.getTypeChecker(), root, files: rootNames };
}

let externalSourcesWarmed = false;

function warmExternalSources(): void {
  if (externalSourcesWarmed) return;
  externalSourcesWarmed = true;
  const options = compilerOptions();
  const virtual = new Map([["/guardrail-warmup/warmup.ts", "export {};"]]);
  const host = createHost(options, virtual);
  ts.createProgram({ rootNames: [...virtual.keys()], options, host });
}

export async function safeWalk(
  root: string,
  dir: string,
  files: string[],
  accept: (name: string) => boolean,
): Promise<void> {
  let rootReal = resolve(root);
  try {
    rootReal = await realpath(root);
  } catch {
    rootReal = resolve(root);
  }
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue;
    const path = join(dir, entry.name);
    const resolved = resolve(path);
    if (
      resolved !== rootReal &&
      !resolved.startsWith(rootReal + sep) &&
      !resolved.startsWith(resolve(root) + sep)
    ) {
      continue;
    }
    if (entry.isDirectory()) {
      if (entry.name === "dist" || entry.name === "node_modules") continue;
      await safeWalk(root, path, files, accept);
      continue;
    }
    if (entry.isFile() && accept(entry.name)) files.push(path);
  }
}

async function walkTsx(root: string, dir: string, files: string[]): Promise<void> {
  await safeWalk(root, dir, files, (name) => name.endsWith(".tsx") || name.endsWith(".ts"));
}

export async function listGuardrailSources(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const scanRoot of ["site/src", "content"]) {
    try {
      await walkTsx(root, join(root, scanRoot), files);
    } catch {
      // Missing optional roots are ignored; callers decide whether that is fatal.
    }
  }
  return files.sort();
}

async function snapshotSharedSources(root: string): Promise<{
  key: string;
  virtual: Map<string, string>;
}> {
  const files = await listGuardrailSources(root);
  const virtual = new Map<string, string>();
  const fingerprints: string[] = [];
  for (const file of files) {
    const text = await readSourceCached(file);
    const absolute = resolve(file);
    virtual.set(absolute, text);
    fingerprints.push(`${absolute}\0${text}`);
  }
  return { key: `${resolve(root)}\0${fingerprints.join("|")}`, virtual };
}

function buildSharedAnalyzer(root: string, virtual: Map<string, string>): GuardrailAnalyzer {
  warmExternalSources();
  const options = compilerOptions();
  const host = createHost(options, virtual);
  const program = ts.createProgram({ rootNames: [...virtual.keys()], options, host });
  return {
    program,
    checker: program.getTypeChecker(),
    root: resolve(root),
    files: [...virtual.keys()],
  };
}

export async function getSharedAnalyzer(root: string): Promise<GuardrailAnalyzer> {
  const isDefaultRoot = resolve(root) === resolve(ROOT);
  const snapshot = await snapshotSharedSources(root);
  if (isDefaultRoot && cached?.key === snapshot.key) return cached.analyzer;
  if (isDefaultRoot && sharedAnalyzerPromise) {
    try {
      const pending = await sharedAnalyzerPromise;
      if (cached?.key === snapshot.key) return pending;
    } catch {
      resetSharedAnalyzerCache();
    }
  }
  const create = async () => buildSharedAnalyzer(root, snapshot.virtual);
  if (!isDefaultRoot) return create();
  const pending = create();
  sharedAnalyzerPromise = pending;
  try {
    const analyzer = await pending;
    cached = { key: snapshot.key, analyzer };
    return analyzer;
  } catch (error) {
    resetSharedAnalyzerCache();
    throw error;
  } finally {
    if (sharedAnalyzerPromise === pending) sharedAnalyzerPromise = undefined;
  }
}

export function sourceFileFromAnalyzer(
  analyzer: GuardrailAnalyzer,
  fileName: string,
): ts.SourceFile | undefined {
  const absolute = resolve(analyzer.root, fileName);
  return (
    analyzer.program.getSourceFile(absolute) ??
    analyzer.program.getSourceFile(fileName) ??
    analyzer.program.getSourceFile(resolve(fileName))
  );
}

export function unwrapAlias(
  checker: ts.TypeChecker,
  symbol: ts.Symbol | undefined,
): ts.Symbol | undefined {
  if (!symbol) return undefined;
  if (symbol.flags & ts.SymbolFlags.Alias) return checker.getAliasedSymbol(symbol);
  return symbol;
}

export function relativeToRoot(root: string, file: string): string {
  return relative(root, file);
}

warmExternalSources();
