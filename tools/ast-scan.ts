import { access, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import {
  type GuardrailAnalyzer,
  parseCached,
  safeWalk,
  sourceFileFromAnalyzer,
} from "./ast-program";
import { enclosingBeforeDemoExempt } from "./exempt-scope";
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
    await walk(join(root, scanRoot), files, extensions, root);
  }
  return files.sort();
}

async function walk(
  dir: string,
  files: string[],
  extensions: Set<string>,
  root = dir,
): Promise<void> {
  await safeWalk(root, dir, files, (name) => {
    const ext = name.slice(name.lastIndexOf("."));
    return extensions.has(ext);
  });
}

export function lineAt(source: string, index: number): number {
  return source.slice(0, Math.max(0, index)).split("\n").length;
}

export function stripCssCommentsPreservingLines(source: string): string {
  let stripped = "";
  let index = 0;
  while (index < source.length) {
    const char = source[index] ?? "";
    if (char === "'" || char === '"') {
      const quote = char;
      stripped += char;
      index += 1;
      while (index < source.length) {
        const current = source[index] ?? "";
        stripped += current;
        index += 1;
        if (current === "\\") {
          if (index < source.length) {
            stripped += source[index] ?? "";
            index += 1;
          }
          continue;
        }
        if (current === quote) break;
      }
      continue;
    }
    if (char === "/" && source[index + 1] === "*") {
      stripped += "  ";
      index += 2;
      while (index < source.length) {
        if (source[index] === "*" && source[index + 1] === "/") {
          stripped += "  ";
          index += 2;
          break;
        }
        stripped += source[index] === "\n" ? "\n" : " ";
        index += 1;
      }
      continue;
    }
    stripped += char;
    index += 1;
  }
  return stripped;
}

export type ScanFile = {
  file: string;
  rel: string;
  source: string;
};

const parseCache = new Map<string, ts.SourceFile>();
const corpusCache = new Map<string, Promise<ScanFile[]>>();

export function parseSource(
  fileName: string,
  source: string,
  setParentNodes = true,
  jsDocParsingMode: ts.JSDocParsingMode = ts.JSDocParsingMode.ParseAll,
): ts.SourceFile {
  if (setParentNodes && jsDocParsingMode === ts.JSDocParsingMode.ParseAll) {
    return parseCached(fileName, source);
  }
  const kind =
    fileName.endsWith(".tsx") || fileName.endsWith(".jsx")
      ? ts.ScriptKind.TSX
      : fileName.endsWith(".js")
        ? ts.ScriptKind.JS
        : ts.ScriptKind.TS;
  const key = `${fileName}\0${kind}\0${setParentNodes ? 1 : 0}\0${jsDocParsingMode}\0${source}`;
  const cached = parseCache.get(key);
  if (cached) return cached;
  const languageVersion =
    jsDocParsingMode === ts.JSDocParsingMode.ParseAll
      ? ts.ScriptTarget.Latest
      : { languageVersion: ts.ScriptTarget.Latest, jsDocParsingMode };
  const sourceFile = ts.createSourceFile(fileName, source, languageVersion, setParentNodes, kind);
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

export function scanScriptStyles(
  fileName: string,
  source: string,
  kind: "typography" | "spacing",
  analyzer?: GuardrailAnalyzer,
): StyleHit[] {
  const sourceFile =
    (analyzer ? sourceFileFromAnalyzer(analyzer, fileName) : undefined) ??
    parseSource(fileName, source);
  const hits: StyleHit[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node)) {
      collectJsxAttribute(sourceFile, node, kind, hits, analyzer);
    }
    if (
      ts.isBinaryExpression(node) &&
      (node.operatorToken.kind === ts.SyntaxKind.EqualsToken ||
        node.operatorToken.kind === ts.SyntaxKind.PlusEqualsToken)
    ) {
      collectStyleAssignment(sourceFile, node, kind, hits, analyzer);
    }
    if (ts.isCallExpression(node)) {
      collectSetProperty(sourceFile, node, kind, hits, analyzer);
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
  analyzer?: GuardrailAnalyzer,
): { css: Array<{ css: string; offset: number }>; hits: StyleHit[] } {
  const css: Array<{ css: string; offset: number }> = [];
  const hits: StyleHit[] = [];
  const frontmatter = extractFrontmatter(source);
  if (frontmatter) {
    hits.push(
      ...scanScriptStyles(`${fileName}.ts`, frontmatter.text, kind, analyzer).map((hit) => ({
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
      ...scanScriptStyles(`${fileName}.ts`, text, kind, analyzer).map((hit) => ({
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
        ...scanScriptStyles(`${fileName}.tsx`, wrapped, kind, analyzer).map((hit) => ({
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
  analyzer?: GuardrailAnalyzer,
): void {
  const name = node.name.getText(sourceFile);
  const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const exempt = enclosingExempt(node, sourceFile, kind, analyzer);

  if (kind === "typography" && name === "data-typography-exempt") {
    const value = jsxAttrLiteral(node, sourceFile);
    if (value && !isTypographyExemptReason(value)) {
      hits.push({ line, property: name, value, exempt: null });
    }
    return;
  }
  if (kind === "spacing" && name === "data-spacing-exempt") {
    const value = jsxAttrLiteral(node, sourceFile);
    if (value && value !== "before-demo" && value !== "preview-demo") {
      hits.push({ line, property: name, value, exempt: null });
    }
    return;
  }

  if (name === "style") {
    collectStyleInitializer(sourceFile, node.initializer, kind, hits, exempt);
    return;
  }

  if (kind === "spacing" && (name === "gap" || name === "inset")) {
    const jsxTag = node.parent?.parent;
    if (
      jsxTag &&
      (ts.isJsxOpeningElement(jsxTag) || ts.isJsxSelfClosingElement(jsxTag)) &&
      ts.isPropertyAccessExpression(jsxTag.tagName) &&
      (jsxTag.tagName.expression.getText(sourceFile) === "Layout" ||
        jsxTag.tagName.expression.getText(sourceFile) === "Inset" ||
        jsxTag.tagName.expression.getText(sourceFile) === "Surface" ||
        jsxTag.tagName.expression.getText(sourceFile) === "Content")
    ) {
      return;
    }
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
  analyzer?: GuardrailAnalyzer,
): void {
  const left = node.left;
  const isCssText =
    (ts.isPropertyAccessExpression(left) &&
      left.name.text === "cssText" &&
      isStyleTarget(left.expression, sourceFile)) ||
    (ts.isElementAccessExpression(left) &&
      isStyleTarget(left.expression, sourceFile) &&
      left.argumentExpression !== undefined &&
      ts.isStringLiteral(left.argumentExpression) &&
      left.argumentExpression.text === "cssText");
  if (isCssText) {
    const exempt = enclosingExempt(node, sourceFile, kind, analyzer);
    if (ts.isStringLiteral(node.right) || ts.isNoSubstitutionTemplateLiteral(node.right)) {
      collectCssText(
        sourceFile,
        node.right.text,
        node.right.getStart(sourceFile),
        kind,
        hits,
        exempt,
      );
    } else {
      hits.push({
        line: sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1,
        property: "style",
        value: node.right.getText(sourceFile),
        exempt,
      });
    }
    return;
  }
  if (node.operatorToken.kind !== ts.SyntaxKind.EqualsToken) return;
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
        exempt: enclosingExempt(node, sourceFile, kind, analyzer),
      });
      return;
    }
  }
  if (!property || !isTrackedProperty(property, kind)) return;
  hits.push({
    line: sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1,
    property,
    value: expressionValue(node.right, sourceFile),
    exempt: enclosingExempt(node, sourceFile, kind, analyzer),
  });
}

function collectSetProperty(
  sourceFile: ts.SourceFile,
  node: ts.CallExpression,
  kind: "typography" | "spacing",
  hits: StyleHit[],
  analyzer?: GuardrailAnalyzer,
): void {
  if (!ts.isPropertyAccessExpression(node.expression)) return;
  const methodName = node.expression.name.text;
  if (methodName === "setAttribute") {
    const [attrArg, valArg] = node.arguments;
    if (
      attrArg &&
      ts.isStringLiteral(attrArg) &&
      attrArg.text.toLowerCase() === "style" &&
      valArg
    ) {
      const exempt = enclosingExempt(node, sourceFile, kind, analyzer);
      if (ts.isStringLiteral(valArg) || ts.isNoSubstitutionTemplateLiteral(valArg)) {
        collectCssText(sourceFile, valArg.text, valArg.getStart(sourceFile), kind, hits, exempt);
      } else {
        hits.push({
          line: sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1,
          property: "style",
          value: valArg.getText(sourceFile),
          exempt,
        });
      }
    }
    return;
  }
  if (
    methodName === "assign" &&
    node.expression.expression.getText(sourceFile) === "Object" &&
    node.arguments.length >= 2 &&
    node.arguments[0] &&
    isStyleTarget(node.arguments[0], sourceFile)
  ) {
    const exempt = enclosingExempt(node, sourceFile, kind, analyzer);
    for (const sourceArg of node.arguments.slice(1)) {
      if (ts.isObjectLiteralExpression(sourceArg)) {
        collectObjectLiteral(sourceFile, sourceArg, kind, hits, exempt);
      } else {
        hits.push({
          line: sourceFile.getLineAndCharacterOfPosition(sourceArg.getStart(sourceFile)).line + 1,
          property: "style",
          value: sourceArg.getText(sourceFile),
          exempt,
        });
      }
    }
    return;
  }
  if (methodName !== "setProperty") return;
  if (!isStyleTarget(node.expression.expression, sourceFile)) return;
  const [nameArg, valueArg] = node.arguments;
  const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
  const exempt = enclosingExempt(node, sourceFile, kind, analyzer);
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
  analyzer?: GuardrailAnalyzer,
): string | null {
  return enclosingBeforeDemoExempt(node, sourceFile, kind, analyzer);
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
    return null;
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
