import { relative } from "node:path";
import ts from "typescript";
import { COUPLING_LEVELS, type CouplingLevel } from "../schema/crap";
import {
  type GuardrailAnalyzer,
  parseCached,
  readSourceCached,
  sourceFileFromAnalyzer,
} from "./ast-program";
import { isInsideTopLevelBeforePanel } from "./exempt-scope";
import { type ResolveContext, resolveStaticValues } from "./static-resolve";

export type CouplingIssue = {
  file: string;
  line: number;
  message: string;
};

type CouplingScenario = {
  keys: string[];
  value: CouplingLevel;
};

const RANK: Record<CouplingLevel, number> = {
  atom: 0,
  pair: 1,
  group: 2,
  cluster: 3,
  section: 4,
};

export async function checkCouplingNesting(
  root: string,
  files: string[],
  analyzer?: GuardrailAnalyzer,
): Promise<CouplingIssue[]> {
  const issues: CouplingIssue[] = [];
  for (const file of files) {
    const rel = relative(root, file);
    const source = await readSourceCached(file);
    if (!source.includes("data-coupling")) continue;
    if (file.endsWith(".astro")) issues.push(...scanAstroCoupling(rel, source));
    else if (file.endsWith(".tsx") || file.endsWith(".jsx")) {
      issues.push(...scanTsxCoupling(rel, source, analyzer));
    }
  }
  return issues;
}

export function scanTsxCoupling(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
): CouplingIssue[] {
  const sourceFile =
    (analyzer ? sourceFileFromAnalyzer(analyzer, file) : undefined) ?? parseCached(file, source);
  return scanSourceFileCoupling(
    file,
    sourceFile,
    { sourceFile, checker: analyzer?.checker },
    analyzer,
  );
}

function scanSourceFileCoupling(
  file: string,
  sourceFile: ts.SourceFile,
  ctx: ResolveContext = { sourceFile },
  analyzer?: GuardrailAnalyzer,
): CouplingIssue[] {
  const issues: CouplingIssue[] = [];
  const visit = (node: ts.Node, outer: CouplingScenario[] | null) => {
    let nextOuter = outer;
    const opening = openingOf(node);
    if (opening) {
      const attr = findAttr(opening, "data-coupling", sourceFile);
      if (attr) {
        const line = sourceFile.getLineAndCharacterOfPosition(attr.getStart(sourceFile)).line + 1;
        const resolved = resolveCouplingScenarios(attr, ctx);
        if (resolved.status === "unresolved") {
          issues.push({
            file,
            line,
            message: "data-coupling value could not be statically resolved",
          });
        } else if (resolved.status === "unknown") {
          issues.push({
            file,
            line,
            message: `data-coupling="${resolved.value}" is not one of atom, pair, group, cluster, section`,
          });
        } else {
          const scenarios = resolved.scenarios;
          const branchKeys = collectBranchKeys(attr);
          const keyed = scenarios.map((scenario) => ({
            ...scenario,
            keys: [...scenario.keys, ...branchKeys],
          }));
          if (outer) {
            const nested: CouplingIssue[] = [];
            for (const inner of keyed) {
              for (const parent of outer) {
                if (!keysCompatible(inner.keys, parent.keys)) continue;
                if (RANK[inner.value] >= RANK[parent.value]) {
                  nested.push({
                    file,
                    line,
                    message: `data-coupling="${inner.value}" is nested inside data-coupling="${parent.value}"`,
                  });
                }
              }
            }
            if (nested.length && !isInsideTopLevelBeforePanel(attr, sourceFile, analyzer)) {
              issues.push(...nested);
            }
          }
          nextOuter = keyed;
        }
      }
    }
    ts.forEachChild(node, (child) => visit(child, nextOuter));
  };
  visit(sourceFile, null);
  return dedupe(issues);
}

export function scanAstroCoupling(file: string, source: string): CouplingIssue[] {
  const issues: CouplingIssue[] = [];
  const stack: Array<{ coupling: CouplingLevel | null; panel: string | null }> = [];
  for (const tag of iterateAstroTags(source)) {
    if (tag.closing) {
      stack.pop();
      continue;
    }
    const coupling = readAstroAttr(tag.attrs, "data-coupling");
    const panel = readAstroAttr(tag.attrs, "data-demo-panel");
    const panels = [
      ...stack.map((item) => item.panel).filter((value): value is string => Boolean(value)),
      ...(typeof panel === "string" ? [panel] : []),
    ];
    const exempt = panels.length === 1 && panels[0] === "before";
    if (coupling !== undefined) {
      if (coupling === null) {
        issues.push({
          file,
          line: tag.line,
          message: "data-coupling value could not be statically resolved",
        });
      } else if (!isCouplingLevel(coupling)) {
        issues.push({
          file,
          line: tag.line,
          message: `data-coupling="${coupling}" is not one of atom, pair, group, cluster, section`,
        });
      } else if (!exempt) {
        const outer = [...stack].reverse().find((item) => item.coupling)?.coupling;
        if (outer && RANK[coupling] >= RANK[outer]) {
          issues.push({
            file,
            line: tag.line,
            message: `data-coupling="${coupling}" is nested inside data-coupling="${outer}"`,
          });
        }
      }
    }
    if (!tag.selfClosing) {
      stack.push({
        coupling: coupling && isCouplingLevel(coupling) ? coupling : null,
        panel: typeof panel === "string" ? panel : null,
      });
    }
  }
  return issues;
}

function iterateAstroTags(
  source: string,
): Array<{ closing: boolean; selfClosing: boolean; attrs: string; line: number }> {
  const tags: Array<{ closing: boolean; selfClosing: boolean; attrs: string; line: number }> = [];
  const start = source.startsWith("---") ? source.indexOf("---", 3) + 3 : 0;
  let index = Math.max(start, 0);
  let brace = 0;
  let quote: string | null = null;
  while (index < source.length) {
    const char = source[index] ?? "";
    if (quote) {
      if (char === quote && source[index - 1] !== "\\") quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === "{") {
      brace += 1;
      index += 1;
      continue;
    }
    if (char === "}") {
      brace = Math.max(0, brace - 1);
      index += 1;
      continue;
    }
    if (char === "<" && brace === 0) {
      const line = source.slice(0, index).split("\n").length;
      const closing = source[index + 1] === "/";
      const nameStart = closing ? index + 2 : index + 1;
      const nameMatch = source.slice(nameStart).match(/^[A-Za-z][\w:-]*/);
      if (!nameMatch) {
        index += 1;
        continue;
      }
      let cursor = nameStart + nameMatch[0].length;
      let tagQuote: string | null = null;
      let tagBrace = 0;
      while (cursor < source.length) {
        const current = source[cursor] ?? "";
        if (tagQuote) {
          if (current === tagQuote && source[cursor - 1] !== "\\") tagQuote = null;
          cursor += 1;
          continue;
        }
        if (current === '"' || current === "'" || current === "`") {
          tagQuote = current;
          cursor += 1;
          continue;
        }
        if (current === "{") tagBrace += 1;
        if (current === "}") tagBrace = Math.max(0, tagBrace - 1);
        if (current === ">" && tagBrace === 0) break;
        cursor += 1;
      }
      const raw = source.slice(index, cursor + 1);
      tags.push({
        closing,
        selfClosing: raw.endsWith("/>"),
        attrs: raw.slice(closing ? nameMatch[0].length + 2 : nameMatch[0].length + 1, -1),
        line,
      });
      index = cursor + 1;
      continue;
    }
    index += 1;
  }
  return tags;
}

type ResolvedCoupling =
  | { status: "ok"; scenarios: CouplingScenario[] }
  | { status: "unknown"; value: string }
  | { status: "unresolved" };

function resolveCouplingScenarios(attr: ts.JsxAttribute, ctx: ResolveContext): ResolvedCoupling {
  if (!attr.initializer) return { status: "unresolved" };
  if (ts.isStringLiteral(attr.initializer)) {
    return isCouplingLevel(attr.initializer.text)
      ? { status: "ok", scenarios: [{ keys: [], value: attr.initializer.text }] }
      : { status: "unknown", value: attr.initializer.text };
  }
  if (!ts.isJsxExpression(attr.initializer) || !attr.initializer.expression) {
    return { status: "unresolved" };
  }
  return scenariosFromExpression(attr.initializer.expression, ctx, new Set());
}

function scenariosFromExpression(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): ResolvedCoupling {
  if (seen.has(expression)) return { status: "unresolved" };
  seen.add(expression);
  if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) {
    return scenariosFromExpression(expression.expression, ctx, seen);
  }
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return isCouplingLevel(expression.text)
      ? { status: "ok", scenarios: [{ keys: [], value: expression.text }] }
      : { status: "unknown", value: expression.text };
  }
  if (expression.kind === ts.SyntaxKind.UndefinedKeyword) {
    return { status: "ok", scenarios: [] };
  }
  if (ts.isConditionalExpression(expression)) {
    const whenTrue = scenariosFromExpression(expression.whenTrue, ctx, new Set(seen));
    const whenFalse = scenariosFromExpression(expression.whenFalse, ctx, new Set(seen));
    if (whenTrue.status !== "ok" || whenFalse.status !== "ok") {
      return scenariosFromResolved(expression, ctx);
    }
    const key = normalizeKey(expression.condition.getText(ctx.sourceFile));
    return {
      status: "ok",
      scenarios: [
        ...whenTrue.scenarios.map((scenario) => ({
          ...scenario,
          keys: [...scenario.keys, `${key}=true`],
        })),
        ...whenFalse.scenarios.map((scenario) => ({
          ...scenario,
          keys: [...scenario.keys, `${key}=false`],
        })),
      ],
    };
  }
  if (ts.isIdentifier(expression)) {
    const declaration = findLocalDecl(expression);
    if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
      return scenariosFromExpression(declaration.initializer, ctx, seen);
    }
  }
  if (ts.isPropertyAccessExpression(expression)) {
    const keyed = keyedObjects(expression.expression, ctx, new Set(seen));
    if (keyed?.length) {
      const scenarios: CouplingScenario[] = [];
      for (const entry of keyed) {
        const property = objectProperty(entry.object, expression.name.text);
        if (!property) return { status: "unresolved" };
        const nested = scenariosFromExpression(property, ctx, new Set(seen));
        if (nested.status !== "ok") return nested;
        for (const scenario of nested.scenarios) {
          scenarios.push({
            ...scenario,
            keys: entry.key ? [...scenario.keys, entry.key] : scenario.keys,
          });
        }
      }
      return scenarios.length ? { status: "ok", scenarios } : { status: "unresolved" };
    }
  }
  return scenariosFromResolved(expression, ctx);
}

function scenariosFromResolved(expression: ts.Expression, ctx: ResolveContext): ResolvedCoupling {
  const values = resolveStaticValues(expression, ctx);
  if (!values) return { status: "unresolved" };
  const scenarios: CouplingScenario[] = [];
  for (const value of values) {
    if (value === undefined || value === null || value === false) continue;
    if (typeof value !== "string") return { status: "unresolved" };
    if (!isCouplingLevel(value)) return { status: "unknown", value };
    scenarios.push({ keys: [], value });
  }
  return { status: "ok", scenarios };
}

function keyedObjects(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): Array<{ key: string; object: ts.ObjectLiteralExpression }> | null {
  if (seen.has(expression)) return null;
  seen.add(expression);
  if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) {
    return keyedObjects(expression.expression, ctx, seen);
  }
  if (ts.isObjectLiteralExpression(expression)) return [{ key: "", object: expression }];
  if (ts.isIdentifier(expression)) {
    const declaration = findLocalDecl(expression);
    if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
      return keyedObjects(declaration.initializer, ctx, seen);
    }
  }
  if (ts.isElementAccessExpression(expression)) {
    const parents = keyedObjects(expression.expression, ctx, new Set(seen));
    if (!parents?.length) return null;
    const indexName = expression.argumentExpression
      ? normalizeKey(expression.argumentExpression.getText(ctx.sourceFile))
      : "index";
    const keys = expression.argumentExpression
      ? resolveStaticValues(expression.argumentExpression, ctx)
      : null;
    const entries: Array<{ key: string; object: ts.ObjectLiteralExpression }> = [];
    for (const parent of parents) {
      for (const property of parent.object.properties) {
        if (!ts.isPropertyAssignment(property)) return null;
        const name = propertyName(property.name);
        if (name === null) return null;
        if (keys && !keys.some((key) => String(key) === name)) continue;
        const nested = keyedObjects(property.initializer, ctx, new Set(seen));
        if (!nested?.length) return null;
        for (const entry of nested) {
          entries.push({ key: `${indexName}=${name}`, object: entry.object });
        }
      }
    }
    return entries.length ? entries : null;
  }
  return null;
}

function collectBranchKeys(node: ts.Node): string[] {
  const keys: string[] = [];
  let current: ts.Node | undefined = node;
  while (current?.parent) {
    const parent: ts.Node = current.parent;
    if (ts.isConditionalExpression(parent)) {
      const key = normalizeKey(parent.condition.getText());
      if (current === parent.whenTrue) keys.push(`${key}=true`);
      if (current === parent.whenFalse) keys.push(`${key}=false`);
    }
    current = parent;
  }
  return keys;
}

function keysCompatible(left: string[], right: string[]): boolean {
  const assigned = new Map<string, string>();
  for (const key of [...left, ...right]) {
    const split = key.lastIndexOf("=");
    if (split < 0) continue;
    const name = key.slice(0, split);
    const value = key.slice(split + 1);
    const previous = assigned.get(name);
    if (previous !== undefined && previous !== value) return false;
    assigned.set(name, value);
  }
  return true;
}

function openingOf(node: ts.Node): ts.JsxOpeningElement | ts.JsxSelfClosingElement | null {
  if (ts.isJsxElement(node)) return node.openingElement;
  if (ts.isJsxSelfClosingElement(node)) return node;
  return null;
}

function findAttr(
  opening: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
  name: string,
  sourceFile: ts.SourceFile,
): ts.JsxAttribute | null {
  for (const attr of opening.attributes.properties) {
    if (ts.isJsxAttribute(attr) && attr.name.getText(sourceFile) === name) return attr;
  }
  return null;
}

function findLocalDecl(identifier: ts.Identifier): ts.Declaration | null {
  let current: ts.Node | undefined = identifier;
  while (current) {
    if (ts.isSourceFile(current) || ts.isBlock(current) || ts.isFunctionLike(current)) {
      const body = "body" in current ? current.body : undefined;
      const statements =
        body && ts.isBlock(body)
          ? body.statements
          : ts.isSourceFile(current) || ts.isBlock(current)
            ? current.statements
            : [];
      for (const statement of statements) {
        if (!ts.isVariableStatement(statement)) continue;
        for (const declaration of statement.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name) && declaration.name.text === identifier.text) {
            return declaration;
          }
        }
      }
    }
    current = current.parent;
  }
  return null;
}

function objectProperty(object: ts.ObjectLiteralExpression, name: string): ts.Expression | null {
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property)) continue;
    if (propertyName(property.name) === name) return property.initializer;
  }
  return null;
}

function propertyName(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text;
  }
  return null;
}

function readAstroAttr(attrs: string, name: string): string | null | undefined {
  const match = attrs.match(new RegExp(`\\s${name}\\s*=\\s*(?:(["'])(.*?)\\1|\\{([^}]+)\\})`));
  if (!match) return undefined;
  if (match[2] !== undefined) return match[2];
  const expression = match[3]?.trim() ?? "";
  if (/^["'][^"']+["']$/.test(expression)) return expression.slice(1, -1);
  return null;
}

function isCouplingLevel(value: string): value is CouplingLevel {
  return (COUPLING_LEVELS as readonly string[]).includes(value);
}

function normalizeKey(text: string): string {
  return text.replace(/\s+/g, "");
}

function dedupe(issues: CouplingIssue[]): CouplingIssue[] {
  const seen = new Set<string>();
  return issues.filter((issue) => {
    const key = `${issue.file}:${issue.line}:${issue.message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
