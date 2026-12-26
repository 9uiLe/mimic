import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import ts from "typescript";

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

let cached: CacheEntry | undefined;
const sourceCache = new Map<string, ts.SourceFile>();
const fileAnalyzers = new Map<string, GuardrailAnalyzer>();

export function parseCached(fileName: string, source: string, kind?: ts.ScriptKind): ts.SourceFile {
  const cacheKey = `${fileName}\0${source.length}\0${source.slice(0, 64)}`;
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

export function resetAstProgramCache(): void {
  cached = undefined;
  sourceCache.clear();
  fileAnalyzers.clear();
}

function compilerOptions(): ts.CompilerOptions {
  return {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    noEmit: true,
    noLib: false,
    noResolve: true,
    types: [],
    jsxImportSource: "react",
    allowImportingTsExtensions: true,
    strict: false,
  };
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
  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
    const text = virtualText(fileName);
    if (text !== undefined) {
      const resolvedName = virtual.has(fileName)
        ? fileName
        : ([...virtual.keys()].find((candidate) => candidate.startsWith(fileName)) ?? fileName);
      const kind =
        resolvedName.endsWith(".tsx") || resolvedName.endsWith(".jsx")
          ? ts.ScriptKind.TSX
          : ts.ScriptKind.TS;
      return ts.createSourceFile(resolvedName, text, languageVersion, true, kind);
    }
    return originalGet(fileName, languageVersion, onError, shouldCreateNewSourceFile);
  };
  host.resolveModuleNameLiterals = (moduleLiterals, containingFile) =>
    moduleLiterals.map((moduleLiteral) =>
      ts.resolveModuleName(moduleLiteral.text, containingFile, options, host),
    );
  return host;
}

export function getFileAnalyzer(fileName: string, source: string): GuardrailAnalyzer {
  const key = `${fileName}\0${source.length}\0${source.slice(0, 64)}`;
  const hit = fileAnalyzers.get(key);
  if (hit) return hit;
  const options = { ...compilerOptions(), noResolve: false };
  const virtual = new Map([[fileName, source]]);
  const host = createHost(options, virtual);
  const program = ts.createProgram({ rootNames: [fileName], options, host });
  const analyzer = {
    program,
    checker: program.getTypeChecker(),
    root: fileName,
    files: [fileName],
  };
  fileAnalyzers.set(key, analyzer);
  return analyzer;
}

export function createVirtualAnalyzer(
  files: Record<string, string>,
  root = "/virtual",
): GuardrailAnalyzer {
  const virtual = new Map(
    Object.entries(files).map(([file, text]) => [resolve(root, file), text] as const),
  );
  const options = { ...compilerOptions(), noResolve: false };
  const host = createHost(options, virtual);
  const rootNames = [...virtual.keys()];
  const program = ts.createProgram({ rootNames, options, host });
  return { program, checker: program.getTypeChecker(), root, files: rootNames };
}

async function walkTsx(dir: string, files: string[]): Promise<void> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "dist" || entry.name === "node_modules") continue;
      await walkTsx(path, files);
      continue;
    }
    if (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts")) files.push(path);
  }
}

export async function listGuardrailSources(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const scanRoot of ["site/src", "content"]) {
    try {
      await walkTsx(join(root, scanRoot), files);
    } catch {
      // Missing optional roots are ignored; callers decide whether that is fatal.
    }
  }
  return files.sort();
}

export async function getSharedAnalyzer(root: string): Promise<GuardrailAnalyzer> {
  const files = await listGuardrailSources(root);
  const key = `${root}\0${files.join("|")}`;
  if (cached?.key === key) return cached.analyzer;
  const virtual = new Map<string, string>();
  for (const file of files) {
    virtual.set(resolve(file), await readFile(file, "utf8"));
  }
  const options = compilerOptions();
  const host = createHost(options, virtual);
  const program = ts.createProgram({ rootNames: [...virtual.keys()], options, host });
  const analyzer = {
    program,
    checker: program.getTypeChecker(),
    root,
    files: [...virtual.keys()],
  };
  cached = { key, analyzer };
  return analyzer;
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
