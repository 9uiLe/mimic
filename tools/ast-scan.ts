import { access, readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { ROOT } from "./paths";
import { isTypographyExemptReason } from "./typography";

export const SCAN_ROOTS = ["site/src", "content", "tools"] as const;
export const SCAN_EXTENSIONS = new Set([".css", ".astro", ".ts", ".tsx"]);

export type StyleHit = {
  line: number;
  property: string;
  value: string;
  exempt: string | null;
};

export async function assertScanRoots(
  root: string,
  roots: readonly string[] = SCAN_ROOTS,
): Promise<void> {
  for (const scanRoot of roots) {
    await access(join(root, scanRoot));
  }
}

export async function listScanFiles(
  root: string,
  roots: readonly string[] = SCAN_ROOTS,
  extensions: Set<string> = SCAN_EXTENSIONS,
): Promise<string[]> {
  await assertScanRoots(root, roots);
  const files: string[] = [];
  for (const scanRoot of roots) {
    await walk(join(root, scanRoot), files, extensions);
  }
  return files.sort();
}

async function walk(dir: string, files: string[], extensions: Set<string>): Promise<void> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "dist" || entry.name === "node_modules") continue;
      await walk(path, files, extensions);
      continue;
    }
    const ext = path.slice(path.lastIndexOf("."));
    if (extensions.has(ext)) files.push(path);
  }
}

export function lineAt(source: string, index: number): number {
  return source.slice(0, Math.max(0, index)).split("\n").length;
}

export function stripCssCommentsPreservingLines(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "));
}

export type ScanFile = {
  file: string;
  rel: string;
  source: string;
};

const parseCache = new Map<string, ts.SourceFile>();
const focusScanCache = new WeakMap<ts.SourceFile, FocusPreventScrollHit[]>();
const corpusCache = new Map<string, Promise<ScanFile[]>>();

export function parseSource(fileName: string, source: string): ts.SourceFile {
  const kind =
    fileName.endsWith(".tsx") || fileName.endsWith(".jsx")
      ? ts.ScriptKind.TSX
      : fileName.endsWith(".js")
        ? ts.ScriptKind.JS
        : ts.ScriptKind.TS;
  const key = `${fileName}\0${kind}\0${source}`;
  const cached = parseCache.get(key);
  if (cached) return cached;
  const sourceFile = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind);
  parseCache.set(key, sourceFile);
  return sourceFile;
}

export function resetScanCorpusCache(): void {
  corpusCache.clear();
}

function scanCorpusKey(root: string, roots: readonly string[], extensions: Set<string>): string {
  return `${resolve(root)}\0${roots.join("\0")}\0${[...extensions].sort().join("\0")}`;
}

function isDefaultScanCorpus(
  root: string,
  roots: readonly string[],
  extensions: Set<string>,
): boolean {
  return resolve(root) === resolve(ROOT) && roots === SCAN_ROOTS && extensions === SCAN_EXTENSIONS;
}

async function loadScanCorpusUncached(
  root: string,
  roots: readonly string[],
  extensions: Set<string>,
): Promise<ScanFile[]> {
  const files = await listScanFiles(root, roots, extensions);
  return Promise.all(
    files.map(async (file) => ({
      file,
      rel: relative(root, file),
      source: await readFile(file, "utf8"),
    })),
  );
}

export async function loadScanCorpus(
  root: string,
  roots: readonly string[] = SCAN_ROOTS,
  extensions: Set<string> = SCAN_EXTENSIONS,
): Promise<ScanFile[]> {
  if (!isDefaultScanCorpus(root, roots, extensions)) {
    return loadScanCorpusUncached(root, roots, extensions);
  }
  const key = scanCorpusKey(root, roots, extensions);
  const cached = corpusCache.get(key);
  if (cached) return cached;
  const pending = loadScanCorpusUncached(resolve(ROOT), SCAN_ROOTS, SCAN_EXTENSIONS).catch(
    (error: unknown) => {
      corpusCache.delete(key);
      throw error;
    },
  );
  corpusCache.set(key, pending);
  return pending;
}

export type FocusPreventScrollHit = {
  line: number;
  call: string;
  message: string;
};

export function scanFocusPreventScroll(fileName: string, source: string): FocusPreventScrollHit[] {
  const sourceFile = parseSource(fileName, source);
  const cached = focusScanCache.get(sourceFile);
  if (cached) return cached;
  const hits: FocusPreventScrollHit[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && isFocusCall(node) && !hasStaticPreventScrollTrue(node)) {
      const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
      hits.push({
        line,
        call: node.getText(sourceFile),
        message: `GR-008 ${fileName}:${line} .focus() must pass an object literal with preventScroll: true`,
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  focusScanCache.set(sourceFile, hits);
  return hits;
}

function isFocusCall(node: ts.CallExpression): boolean {
  const callee = node.expression;
  if (ts.isPropertyAccessExpression(callee) && callee.name.text === "focus") return true;
  return (
    ts.isElementAccessExpression(callee) &&
    callee.argumentExpression !== undefined &&
    ts.isStringLiteral(callee.argumentExpression) &&
    callee.argumentExpression.text === "focus"
  );
}

function hasStaticPreventScrollTrue(node: ts.CallExpression): boolean {
  const [options] = node.arguments;
  if (!options || !ts.isObjectLiteralExpression(options)) return false;
  let sawPreventScroll = false;
  for (const property of options.properties) {
    if (ts.isSpreadAssignment(property)) return false;
    if (!ts.isPropertyAssignment(property)) return false;
    if (ts.isComputedPropertyName(property.name)) return false;
    const name = propertyNameText(property.name);
    if (name !== "preventScroll") continue;
    if (sawPreventScroll) return false;
    if (property.initializer.kind !== ts.SyntaxKind.TrueKeyword) return false;
    sawPreventScroll = true;
  }
  return sawPreventScroll;
}

function propertyNameText(name: ts.PropertyName): string | null {
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNoSubstitutionTemplateLiteral(name)
  ) {
    return name.text;
  }
  return null;
}

const THEME_DEMO_FILE = /^content\/themes\/[^/]+\/demos\/[^/]+\.(?:ts|tsx)$/;

export async function checkThemeDemoFocusPreventScroll(
  root: string = ROOT,
): Promise<FocusPreventScrollHit[]> {
  const corpus = await loadScanCorpus(root);
  const hits: FocusPreventScrollHit[] = [];
  for (const file of corpus) {
    const rel = file.rel.replaceAll("\\", "/");
    if (!THEME_DEMO_FILE.test(rel) || !file.source.includes("focus")) continue;
    hits.push(...scanFocusPreventScroll(rel, file.source));
  }
  return hits;
}

export function scanScriptStyles(
  fileName: string,
  source: string,
  kind: "typography" | "spacing",
): StyleHit[] {
  const sourceFile = parseSource(fileName, source);
  const hits: StyleHit[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node)) {
      collectJsxAttribute(sourceFile, node, kind, hits);
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
      collectStyleAssignment(sourceFile, node, kind, hits);
    }
    if (ts.isCallExpression(node)) {
      collectSetProperty(sourceFile, node, kind, hits);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return hits;
}

export function scanAstroStyles(
  fileName: string,
  source: string,
  kind: "typography" | "spacing",
): { css: Array<{ css: string; offset: number }>; hits: StyleHit[] } {
  const css: Array<{ css: string; offset: number }> = [];
  const hits: StyleHit[] = [];
  const frontmatter = extractFrontmatter(source);
  if (frontmatter) {
    hits.push(
      ...scanScriptStyles(`${fileName}.ts`, frontmatter.text, kind).map((hit) => ({
        ...hit,
        line: lineAt(source, frontmatter.offset) + hit.line - 1,
      })),
    );
  }

  for (const block of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    css.push({
      css: block[1] ?? "",
      offset: (block.index ?? 0) + block[0].indexOf(block[1] ?? ""),
    });
  }
  for (const block of source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const text = block[1] ?? "";
    const offset = (block.index ?? 0) + block[0].indexOf(text);
    hits.push(
      ...scanScriptStyles(`${fileName}.ts`, text, kind).map((hit) => ({
        ...hit,
        line: lineAt(source, offset) + hit.line - 1,
      })),
    );
  }

  const attr = /\sstyle\s*=\s*(?:(["'])([\s\S]*?)\1|\{`([\s\S]*?)`\}|\{\{([\s\S]*?)\}\})/gi;
  for (const match of source.matchAll(attr)) {
    if (match[2] !== undefined) {
      css.push({ css: `x{${match[2]}}`, offset: match.index ?? 0 });
      continue;
    }
    if (match[3] !== undefined) {
      css.push({ css: `x{${match[3]}}`, offset: match.index ?? 0 });
      continue;
    }
    if (match[4] !== undefined) {
      const objectStart = (match.index ?? 0) + match[0].indexOf(match[4]);
      const wrapped = `<div style={{${match[4]}}} />`;
      hits.push(
        ...scanScriptStyles(`${fileName}.tsx`, wrapped, kind).map((hit) => ({
          ...hit,
          line: lineAt(source, objectStart) + hit.line - 1,
        })),
      );
    }
  }

  const exemptAttr =
    kind === "typography"
      ? /\sdata-typography-exempt\s*=\s*(?:(["'])(.*?)\1|\{([^}]+)\})/gi
      : /\sdata-spacing-exempt\s*=\s*(?:(["'])(.*?)\1|\{([^}]+)\})/gi;
  for (const match of source.matchAll(exemptAttr)) {
    const value = (match[2] ?? match[3] ?? "").replace(/["']/g, "").trim();
    if (
      kind === "typography" &&
      value &&
      !value.includes("?") &&
      !isTypographyExemptReason(value)
    ) {
      hits.push({
        line: lineAt(source, match.index ?? 0),
        property: "data-typography-exempt",
        value,
        exempt: null,
      });
    }
    if (kind === "spacing" && value && value !== "before-demo" && !value.includes("?")) {
      hits.push({
        line: lineAt(source, match.index ?? 0),
        property: "data-spacing-exempt",
        value,
        exempt: null,
      });
    }
  }

  return { css, hits };
}

function extractFrontmatter(source: string): { text: string; offset: number } | null {
  if (!source.startsWith("---")) return null;
  const end = source.indexOf("\n---", 3);
  if (end < 0) return null;
  return { text: source.slice(3, end), offset: 3 };
}

function collectJsxAttribute(
  sourceFile: ts.SourceFile,
  node: ts.JsxAttribute,
  kind: "typography" | "spacing",
  hits: StyleHit[],
): void {
  const name = node.name.getText(sourceFile);
  const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const exempt = enclosingExempt(node, sourceFile, kind);

  if (kind === "typography" && name === "data-typography-exempt") {
    const value = jsxAttrLiteral(node, sourceFile);
    if (value && !isTypographyExemptReason(value)) {
      hits.push({ line, property: name, value, exempt: null });
    }
    return;
  }
  if (kind === "spacing" && name === "data-spacing-exempt") {
    const value = jsxAttrLiteral(node, sourceFile);
    if (value && value !== "before-demo") {
      hits.push({ line, property: name, value, exempt: null });
    }
    return;
  }

  if (name === "style") {
    collectStyleInitializer(sourceFile, node.initializer, kind, hits, exempt);
    return;
  }

  const property = jsxAttrToCss(name, kind);
  if (!property) return;
  const value = jsxAttrValue(node, sourceFile);
  hits.push({ line, property, value, exempt });
}

function collectStyleInitializer(
  sourceFile: ts.SourceFile,
  initializer: ts.JsxAttributeValue | undefined,
  kind: "typography" | "spacing",
  hits: StyleHit[],
  exempt: string | null,
): void {
  if (!initializer) return;
  if (ts.isStringLiteral(initializer)) {
    collectCssText(
      sourceFile,
      initializer.text,
      initializer.getStart(sourceFile),
      kind,
      hits,
      exempt,
    );
    return;
  }
  if (!ts.isJsxExpression(initializer) || !initializer.expression) return;
  const expression = initializer.expression;
  if (ts.isNoSubstitutionTemplateLiteral(expression) || ts.isStringLiteral(expression)) {
    collectCssText(
      sourceFile,
      expression.text,
      expression.getStart(sourceFile),
      kind,
      hits,
      exempt,
    );
    return;
  }
  if (ts.isObjectLiteralExpression(expression)) {
    collectObjectLiteral(sourceFile, expression, kind, hits, exempt);
    return;
  }
  hits.push({
    line: sourceFile.getLineAndCharacterOfPosition(expression.getStart(sourceFile)).line + 1,
    property: "style",
    value: expression.getText(sourceFile),
    exempt,
  });
}

function collectObjectLiteral(
  sourceFile: ts.SourceFile,
  object: ts.ObjectLiteralExpression,
  kind: "typography" | "spacing",
  hits: StyleHit[],
  exempt: string | null,
): void {
  for (const property of object.properties) {
    const line = sourceFile.getLineAndCharacterOfPosition(property.getStart(sourceFile)).line + 1;
    if (ts.isSpreadAssignment(property)) {
      hits.push({ line, property: "style", value: property.getText(sourceFile), exempt });
      continue;
    }
    if (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) {
      continue;
    }
    const rawName = property.name;
    if (ts.isComputedPropertyName(rawName)) {
      hits.push({ line, property: "style", value: rawName.getText(sourceFile), exempt });
      continue;
    }
    const name = rawName.getText(sourceFile).replace(/["']/g, "");
    const cssName = jsxAttrToCss(name, kind) ?? camelToKebab(name);
    if (!isTrackedProperty(cssName, kind) && !isTrackedProperty(name, kind)) continue;
    const value = ts.isPropertyAssignment(property)
      ? expressionValue(property.initializer, sourceFile)
      : name;
    hits.push({
      line,
      property: isTrackedProperty(cssName, kind) ? cssName : name,
      value,
      exempt,
    });
  }
}

function collectStyleAssignment(
  sourceFile: ts.SourceFile,
  node: ts.BinaryExpression,
  kind: "typography" | "spacing",
  hits: StyleHit[],
): void {
  const left = node.left;
  let property: string | null = null;
  if (ts.isPropertyAccessExpression(left) && isStyleTarget(left.expression, sourceFile)) {
    property = jsxAttrToCss(left.name.text, kind) ?? camelToKebab(left.name.text);
  } else if (
    ts.isElementAccessExpression(left) &&
    isStyleTarget(left.expression, sourceFile) &&
    left.argumentExpression
  ) {
    if (ts.isStringLiteral(left.argumentExpression)) {
      property =
        jsxAttrToCss(left.argumentExpression.text, kind) ??
        camelToKebab(left.argumentExpression.text);
    } else {
      hits.push({
        line: sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1,
        property: "style",
        value: left.getText(sourceFile),
        exempt: enclosingExempt(node, sourceFile, kind),
      });
      return;
    }
  }
  if (!property || !isTrackedProperty(property, kind)) return;
  hits.push({
    line: sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1,
    property,
    value: expressionValue(node.right, sourceFile),
    exempt: enclosingExempt(node, sourceFile, kind),
  });
}

function collectSetProperty(
  sourceFile: ts.SourceFile,
  node: ts.CallExpression,
  kind: "typography" | "spacing",
  hits: StyleHit[],
): void {
  if (!ts.isPropertyAccessExpression(node.expression)) return;
  if (node.expression.name.text !== "setProperty") return;
  if (!isStyleTarget(node.expression.expression, sourceFile)) return;
  const [nameArg, valueArg] = node.arguments;
  const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const exempt = enclosingExempt(node, sourceFile, kind);
  if (!nameArg || !ts.isStringLiteral(nameArg)) {
    hits.push({ line, property: "style", value: node.getText(sourceFile), exempt });
    return;
  }
  const property = jsxAttrToCss(nameArg.text, kind) ?? camelToKebab(nameArg.text);
  if (!isTrackedProperty(property, kind)) return;
  hits.push({
    line,
    property,
    value: valueArg ? expressionValue(valueArg, sourceFile) : "",
    exempt,
  });
}

function collectCssText(
  sourceFile: ts.SourceFile,
  css: string,
  start: number,
  kind: "typography" | "spacing",
  hits: StyleHit[],
  exempt: string | null,
): void {
  const declaration =
    kind === "typography"
      ? /(?:^|[{;}])\s*(font-size|line-height|font-weight|letter-spacing|font)\s*:\s*([^;}{]+)/gi
      : /(?:^|[{;}])\s*(padding(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|gap|row-gap|column-gap)\s*:\s*([^;}{]+)/gi;
  for (const match of css.matchAll(declaration)) {
    hits.push({
      line: sourceFile.getLineAndCharacterOfPosition(start).line + 1,
      property: (match[1] ?? "").toLowerCase(),
      value: (match[2] ?? "").trim(),
      exempt,
    });
  }
}

function enclosingExempt(
  node: ts.Node,
  sourceFile: ts.SourceFile,
  kind: "typography" | "spacing",
): string | null {
  const attrName = kind === "typography" ? "data-typography-exempt" : "data-spacing-exempt";
  let current: ts.Node | undefined = node;
  while (current) {
    const opening = ts.isJsxElement(current)
      ? current.openingElement
      : ts.isJsxSelfClosingElement(current)
        ? current
        : ts.isJsxOpeningElement(current)
          ? current
          : null;
    if (opening) {
      for (const attr of opening.attributes.properties) {
        if (!ts.isJsxAttribute(attr)) continue;
        if (attr.name.getText(sourceFile) !== attrName) continue;
        return jsxAttrLiteral(attr, sourceFile) ?? attr.getText(sourceFile);
      }
    }
    current = current.parent;
  }
  return null;
}

function jsxAttrLiteral(node: ts.JsxAttribute, sourceFile: ts.SourceFile): string | null {
  if (!node.initializer) return "";
  if (ts.isStringLiteral(node.initializer)) return node.initializer.text;
  if (ts.isJsxExpression(node.initializer) && node.initializer.expression) {
    return literalFromExpression(node.initializer.expression);
  }
  return node.initializer.getText(sourceFile);
}

function literalFromExpression(expression: ts.Expression): string | null {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return expression.text;
  }
  if (expression.kind === ts.SyntaxKind.UndefinedKeyword) return null;
  if (ts.isConditionalExpression(expression)) {
    const whenTrue = literalFromExpression(expression.whenTrue);
    const whenFalse = literalFromExpression(expression.whenFalse);
    return whenTrue ?? whenFalse;
  }
  return null;
}

function jsxAttrValue(node: ts.JsxAttribute, sourceFile: ts.SourceFile): string {
  if (!node.initializer) return "";
  if (ts.isStringLiteral(node.initializer)) return node.initializer.text;
  if (ts.isJsxExpression(node.initializer) && node.initializer.expression) {
    return expressionValue(node.initializer.expression, sourceFile);
  }
  return node.initializer.getText(sourceFile);
}

function expressionValue(expression: ts.Expression, sourceFile: ts.SourceFile): string {
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return expression.text;
  }
  if (ts.isNumericLiteral(expression)) return expression.text;
  if (ts.isConditionalExpression(expression)) {
    return `${expressionValue(expression.whenTrue, sourceFile)} | ${expressionValue(expression.whenFalse, sourceFile)}`;
  }
  return expression.getText(sourceFile);
}

function isStyleTarget(expression: ts.Expression, sourceFile: ts.SourceFile): boolean {
  if (ts.isPropertyAccessExpression(expression) && expression.name.text === "style") return true;
  return expression.getText(sourceFile).endsWith(".style");
}

export function scanScriptMotion(fileName: string, source: string): StyleHit[] {
  const sourceFile = parseSource(fileName, source);
  const hits: StyleHit[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && node.name.getText(sourceFile) === "style") {
      collectMotionStyleInitializer(sourceFile, node.initializer, hits);
    }
    if (ts.isObjectLiteralExpression(node) && isStyleObject(node)) {
      collectMotionObject(sourceFile, node, hits);
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return hits;
}

export function scanAstroMotion(
  fileName: string,
  source: string,
): { css: Array<{ css: string; offset: number }>; hits: StyleHit[] } {
  const css: Array<{ css: string; offset: number }> = [];
  const hits: StyleHit[] = [];
  const frontmatter = extractFrontmatter(source);
  if (frontmatter) {
    hits.push(
      ...scanScriptMotion(`${fileName}.ts`, frontmatter.text).map((hit) => ({
        ...hit,
        line: lineAt(source, frontmatter.offset) + hit.line - 1,
      })),
    );
  }
  for (const block of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    css.push({
      css: block[1] ?? "",
      offset: (block.index ?? 0) + block[0].indexOf(block[1] ?? ""),
    });
  }
  for (const block of source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const text = block[1] ?? "";
    const offset = (block.index ?? 0) + block[0].indexOf(text);
    hits.push(
      ...scanScriptMotion(`${fileName}.ts`, text).map((hit) => ({
        ...hit,
        line: lineAt(source, offset) + hit.line - 1,
      })),
    );
  }
  const attr = /\sstyle\s*=\s*(?:(["'])([\s\S]*?)\1|\{`([\s\S]*?)`\}|\{\{([\s\S]*?)\}\})/gi;
  for (const match of source.matchAll(attr)) {
    if (match[2] !== undefined) {
      css.push({ css: `x{${match[2]}}`, offset: match.index ?? 0 });
      continue;
    }
    if (match[3] !== undefined) {
      css.push({ css: `x{${match[3]}}`, offset: match.index ?? 0 });
      continue;
    }
    if (match[4] !== undefined) {
      const objectStart = (match.index ?? 0) + match[0].indexOf(match[4]);
      const wrapped = `<div style={{${match[4]}}} />`;
      hits.push(
        ...scanScriptMotion(`${fileName}.tsx`, wrapped).map((hit) => ({
          ...hit,
          line: lineAt(source, objectStart) + hit.line - 1,
        })),
      );
    }
  }
  return { css, hits };
}

function collectMotionStyleInitializer(
  sourceFile: ts.SourceFile,
  initializer: ts.JsxAttributeValue | undefined,
  hits: StyleHit[],
): void {
  if (!initializer) return;
  if (ts.isStringLiteral(initializer)) {
    collectMotionCssText(sourceFile, initializer.text, initializer.getStart(sourceFile), hits);
    return;
  }
  if (!ts.isJsxExpression(initializer) || !initializer.expression) return;
  const expression = initializer.expression;
  if (ts.isNoSubstitutionTemplateLiteral(expression) || ts.isStringLiteral(expression)) {
    collectMotionCssText(sourceFile, expression.text, expression.getStart(sourceFile), hits);
    return;
  }
  if (ts.isObjectLiteralExpression(expression)) {
    collectMotionObject(sourceFile, expression, hits);
  }
}

function collectMotionObject(
  sourceFile: ts.SourceFile,
  object: ts.ObjectLiteralExpression,
  hits: StyleHit[],
): void {
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) continue;
    const rawName = property.name;
    if (!rawName || ts.isComputedPropertyName(rawName)) continue;
    const name = rawName.getText(sourceFile).replace(/["']/g, "");
    const cssName = camelToKebab(name);
    if (!isMotionProperty(cssName) && !isMotionProperty(name)) continue;
    const value = ts.isPropertyAssignment(property)
      ? expressionValue(property.initializer, sourceFile)
      : name;
    hits.push({
      line: sourceFile.getLineAndCharacterOfPosition(property.getStart(sourceFile)).line + 1,
      property: cssName,
      value,
      exempt: null,
    });
  }
}

function collectMotionCssText(
  sourceFile: ts.SourceFile,
  css: string,
  start: number,
  hits: StyleHit[],
): void {
  const declaration =
    /(?:^|[{;}])\s*(transition-duration|animation-duration|transition-delay|animation-delay|transition|animation)\s*:\s*([^;}{]+)/gi;
  for (const match of css.matchAll(declaration)) {
    hits.push({
      line: sourceFile.getLineAndCharacterOfPosition(start).line + 1,
      property: (match[1] ?? "").toLowerCase(),
      value: (match[2] ?? "").trim(),
      exempt: null,
    });
  }
}

function isStyleObject(node: ts.ObjectLiteralExpression): boolean {
  const parent = node.parent;
  return Boolean(
    parent &&
      ((ts.isJsxExpression(parent) &&
        parent.parent &&
        ts.isJsxAttribute(parent.parent) &&
        parent.parent.name.getText() === "style") ||
        (ts.isVariableDeclaration(parent) &&
          ts.isIdentifier(parent.name) &&
          /style/i.test(parent.name.text))),
  );
}

function isMotionProperty(name: string): boolean {
  return /^(?:transition(?:-duration|-delay)?|animation(?:-duration|-delay)?|transitionDuration|animationDuration|transitionDelay|animationDelay)$/.test(
    name,
  );
}

function camelToKebab(name: string): string {
  return name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

function jsxAttrToCss(name: string, kind: "typography" | "spacing"): string | null {
  const kebab = camelToKebab(name);
  return isTrackedProperty(kebab, kind) || isTrackedProperty(name, kind) ? kebab : null;
}

function isTrackedProperty(name: string, kind: "typography" | "spacing"): boolean {
  if (kind === "typography") {
    return (
      name === "font-size" ||
      name === "line-height" ||
      name === "font-weight" ||
      name === "letter-spacing" ||
      name === "font" ||
      name === "fontSize" ||
      name === "lineHeight" ||
      name === "fontWeight" ||
      name === "letterSpacing"
    );
  }
  return /^(?:padding|margin|gap|row-gap|column-gap|rowGap|columnGap)/.test(name);
}
