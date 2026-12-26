import { readFile } from "node:fs/promises";
import { relative } from "node:path";
import ts from "typescript";
import {
  type GuardrailAnalyzer,
  getFileAnalyzer,
  parseCached,
  sourceFileFromAnalyzer,
} from "./ast-program";
import {
  type ResolveContext,
  resolveObjectStringValues,
  resolveStaticStrings,
} from "./static-resolve";

export type HexIssue = {
  file: string;
  line: number;
  value: string;
  message: string;
};

const HEX_COLOR = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
const FRAGMENT_ATTRS = new Set(["href", "src", "id", "htmlFor", "formAction", "cite", "poster"]);

export async function checkRawHex(
  root: string,
  files: string[],
  analyzer?: GuardrailAnalyzer,
): Promise<HexIssue[]> {
  const issues: HexIssue[] = [];
  for (const file of files) {
    if (!file.endsWith(".tsx") && !file.endsWith(".jsx")) continue;
    const rel = relative(root, file);
    if (isTokensFile(rel)) continue;
    const source = await readFile(file, "utf8");
    issues.push(...scanRawHex(rel, source, analyzer));
  }
  return issues;
}

export function scanRawHex(file: string, source: string, analyzer?: GuardrailAnalyzer): HexIssue[] {
  if (isTokensFile(file)) return [];
  if (!needsHexScan(source)) return [];
  const sourceFile =
    (analyzer ? sourceFileFromAnalyzer(analyzer, file) : undefined) ?? parseCached(file, source);
  const ctx: ResolveContext = {
    sourceFile,
    checker: analyzer?.checker,
    ensureChecker: () => analyzer?.checker ?? getFileAnalyzer(file, source).checker,
  };
  const issues: HexIssue[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node)) {
      collectAttrHex(file, sourceFile, node, ctx, issues);
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (!isJsxAttrLiteral(node) && !isFragmentContext(node)) {
        collectHexInText(
          file,
          sourceFile,
          node.text,
          node.getStart(sourceFile),
          issues,
          contextOf(node),
        );
      }
    }
    if (ts.isTemplateExpression(node)) {
      collectHexInText(
        file,
        sourceFile,
        node.getText(sourceFile),
        node.getStart(sourceFile),
        issues,
        "template",
      );
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  const unresolved = issues.some((issue) =>
    issue.message.includes("could not be statically resolved"),
  );
  if (!analyzer && unresolved) {
    const lazy = getFileAnalyzer(file, source);
    const programFile = lazy.program.getSourceFile(file) ?? sourceFileFromAnalyzer(lazy, file);
    if (programFile) return scanRawHex(file, source, lazy);
  }
  return dedupe(issues);
}

function collectAttrHex(
  file: string,
  sourceFile: ts.SourceFile,
  attr: ts.JsxAttribute,
  ctx: ResolveContext,
  issues: HexIssue[],
): void {
  const name = attr.name.getText(sourceFile);
  if (FRAGMENT_ATTRS.has(name) || name.startsWith("aria-")) return;
  if (!attr.initializer) return;
  const raw = attr.initializer.getText(sourceFile);
  if (name !== "style" && !isColorAttr(name) && !raw.includes("#")) return;
  if (ts.isStringLiteral(attr.initializer)) {
    collectHexInText(
      file,
      sourceFile,
      attr.initializer.text,
      attr.getStart(sourceFile),
      issues,
      name === "style" || isColorAttr(name) ? "style" : "attr",
    );
    return;
  }
  if (!ts.isJsxExpression(attr.initializer) || !attr.initializer.expression) return;
  const expression = attr.initializer.expression;
  if (ts.isObjectLiteralExpression(expression) && name === "style") {
    collectStyleObject(file, sourceFile, expression, ctx, issues);
    return;
  }
  let resolved =
    resolveStaticStrings(expression, ctx) ?? resolveObjectStringValues(expression, ctx);
  if (!resolved && (isColorAttr(name) || name === "style")) {
    ctx.checker = ctx.checker ?? ctx.ensureChecker?.();
    resolved = resolveStaticStrings(expression, ctx) ?? resolveObjectStringValues(expression, ctx);
  }
  if (resolved) {
    for (const value of resolved) {
      collectHexInText(
        file,
        sourceFile,
        value,
        expression.getStart(sourceFile),
        issues,
        name === "style" || isColorAttr(name) ? "style" : "attr",
      );
    }
    return;
  }
  if (isColorAttr(name)) {
    issues.push({
      file,
      line: lineOf(sourceFile, attr),
      value: expression.getText(sourceFile),
      message: "raw hex color could not be statically resolved",
    });
  }
}

function collectStyleObject(
  file: string,
  sourceFile: ts.SourceFile,
  object: ts.ObjectLiteralExpression,
  ctx: ResolveContext,
  issues: HexIssue[],
): void {
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property)) continue;
    const resolved =
      resolveStaticStrings(property.initializer, ctx) ??
      resolveObjectStringValues(property.initializer, ctx);
    if (resolved) {
      for (const value of resolved) {
        collectHexInText(file, sourceFile, value, property.getStart(sourceFile), issues, "style");
      }
      continue;
    }
    const propertyName = property.name.getText(sourceFile).replace(/["']/g, "");
    if (
      /^(?:color|background|backgroundColor|borderColor|fill|stroke|outlineColor)$/i.test(
        propertyName,
      )
    ) {
      issues.push({
        file,
        line: lineOf(sourceFile, property),
        value: property.initializer.getText(sourceFile),
        message: "raw hex color could not be statically resolved",
      });
      continue;
    }
    if (
      ts.isStringLiteral(property.initializer) ||
      ts.isNoSubstitutionTemplateLiteral(property.initializer)
    ) {
      collectHexInText(
        file,
        sourceFile,
        property.initializer.text,
        property.getStart(sourceFile),
        issues,
        "style",
      );
    }
  }
}

function collectHexInText(
  file: string,
  sourceFile: ts.SourceFile,
  text: string,
  start: number,
  issues: HexIssue[],
  context: string,
): void {
  if (isUrlFragment(text)) return;
  for (const match of text.matchAll(HEX_COLOR)) {
    const value = match[0];
    if (!value) continue;
    if (context !== "style" && context !== "resolved" && !looksLikeColorLiteral(text, value)) {
      continue;
    }
    issues.push({
      file,
      line: sourceFile.getLineAndCharacterOfPosition(start).line + 1,
      value,
      message: "raw hex color literals are forbidden outside tokens.ts",
    });
  }
}

function looksLikeColorLiteral(text: string, value: string): boolean {
  const trimmed = text.trim();
  if (trimmed === value) return true;
  if (/(?:color|background|border|fill|stroke|outline|shadow|solid)\b/i.test(text)) return true;
  if (/^\s*#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\s*$/.test(text)) return true;
  return false;
}

function isUrlFragment(text: string): boolean {
  const trimmed = text.trim();
  if (
    /^#[A-Za-z][\w:-]*$/.test(trimmed) &&
    !/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)
  ) {
    return true;
  }
  if (/^[a-z]+:\/\//i.test(trimmed) && trimmed.includes("#")) return true;
  return false;
}

function needsHexScan(source: string): boolean {
  return source.includes("#");
}

function isTokensFile(file: string): boolean {
  return file.replace(/\\/g, "/").endsWith("tokens.ts");
}

function isColorAttr(name: string): boolean {
  return /^(?:color|background|backgroundColor|borderColor|fill|stroke|outlineColor|accentColor)$/i.test(
    name,
  );
}

function isJsxAttrLiteral(node: ts.Node): boolean {
  return Boolean(node.parent && ts.isJsxAttribute(node.parent));
}

function isFragmentContext(node: ts.Node): boolean {
  const attr = enclosingAttr(node);
  if (!attr) return false;
  const name = attr.name.getText();
  return FRAGMENT_ATTRS.has(name) || name.startsWith("aria-");
}

function enclosingAttr(node: ts.Node): ts.JsxAttribute | null {
  let current: ts.Node | undefined = node.parent;
  while (current) {
    if (ts.isJsxAttribute(current)) return current;
    current = current.parent;
  }
  return null;
}

function contextOf(node: ts.Node): string {
  if (isStyleOrColorContext(node)) return "style";
  return "literal";
}

function isStyleOrColorContext(node: ts.Node): boolean {
  let current: ts.Node | undefined = node.parent;
  while (current) {
    if (ts.isJsxAttribute(current)) {
      const name = current.name.getText();
      return name === "style" || isColorAttr(name);
    }
    if (
      ts.isPropertyAssignment(current) &&
      current.parent &&
      ts.isObjectLiteralExpression(current.parent)
    ) {
      const object = current.parent;
      if (
        object.parent &&
        ts.isJsxExpression(object.parent) &&
        object.parent.parent &&
        ts.isJsxAttribute(object.parent.parent) &&
        object.parent.parent.name.getText() === "style"
      ) {
        return true;
      }
    }
    current = current.parent;
  }
  return false;
}

function lineOf(sourceFile: ts.SourceFile, node: ts.Node): number {
  return sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
}

function dedupe(issues: HexIssue[]): HexIssue[] {
  const seen = new Set<string>();
  const result: HexIssue[] = [];
  for (const issue of issues) {
    const key = `${issue.file}:${issue.line}:${issue.value}:${issue.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(issue);
  }
  return result;
}
