import ts from "typescript";
import {
  createVirtualAnalyzer,
  type GuardrailAnalyzer,
  parseCached,
  sourceFileFromAnalyzer,
} from "./ast-program";
import { type ResolveContext, resolveStaticStrings, resolveStaticValues } from "./static-resolve";

export type ExemptIssue = {
  file: string;
  line: number;
  property: string;
  value: string;
  message: string;
};

const EXEMPT_ATTRS = ["data-spacing-exempt", "data-typography-exempt", "data-crap-exempt"] as const;
const BEFORE_DEMO = "before-demo";
const exemptCache = new Map<string, ExemptIssue[]>();

export function scanExemptSource(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
): ExemptIssue[] {
  if (
    !source.includes("data-spacing-exempt") &&
    !source.includes("data-typography-exempt") &&
    !source.includes("data-crap-exempt")
  ) {
    return [];
  }
  const cacheKey = `${file}\0${source}\0${analyzer ? "shared" : "local"}`;
  const cached = exemptCache.get(cacheKey);
  if (cached) return cached;
  const issues = scanExemptSourceUncached(file, source, analyzer);
  exemptCache.set(cacheKey, issues);
  return issues;
}

function scanExemptSourceUncached(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
): ExemptIssue[] {
  if (file.endsWith(".astro")) return scanAstroExempt(file, source);
  if (!file.endsWith(".tsx") && !file.endsWith(".ts") && !file.endsWith(".jsx")) return [];
  const local = analyzer ?? createVirtualAnalyzer({ [file]: source }, "/guardrail-local");
  const sourceFile = sourceFileFromAnalyzer(local, file) ?? parseCached(file, source);
  return scanSourceFileExempt(file, sourceFile, local);
}

export function scanSourceFileExempt(
  file: string,
  sourceFile: ts.SourceFile,
  analyzer?: GuardrailAnalyzer,
): ExemptIssue[] {
  const ctx: ResolveContext = {
    sourceFile,
    checker: analyzer?.checker,
  };
  const issues: ExemptIssue[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(sourceFile);
      if ((EXEMPT_ATTRS as readonly string[]).includes(name)) {
        issues.push(...checkExemptAttribute(file, sourceFile, node, name, ctx));
      }
    }
    if (ts.isJsxSpreadAttribute(node)) {
      issues.push(...checkSpreadExempt(file, sourceFile, node, ctx));
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return issues;
}

function checkExemptAttribute(
  file: string,
  sourceFile: ts.SourceFile,
  attr: ts.JsxAttribute,
  name: string,
  ctx: ResolveContext,
): ExemptIssue[] {
  const line = sourceFile.getLineAndCharacterOfPosition(attr.getStart(sourceFile)).line + 1;
  const resolved = resolveAttrStrings(attr, ctx);
  if (resolved === "unresolved") {
    return [
      {
        file,
        line,
        property: name,
        value: attr.initializer?.getText(sourceFile) ?? "",
        message: `${name} value could not be statically resolved`,
      },
    ];
  }
  const issues: ExemptIssue[] = [];
  for (const value of resolved) {
    if (value !== BEFORE_DEMO) continue;
    const placement = beforeDemoPlacement(attr, ctx);
    if (placement) {
      issues.push({ file, line, property: name, value, message: placement });
    }
  }
  return issues;
}

function checkSpreadExempt(
  file: string,
  sourceFile: ts.SourceFile,
  spread: ts.JsxSpreadAttribute,
  ctx: ResolveContext,
): ExemptIssue[] {
  const line = sourceFile.getLineAndCharacterOfPosition(spread.getStart(sourceFile)).line + 1;
  const objects = resolveSpreadObjects(spread.expression, ctx, new Set());
  if (!objects) {
    return [
      {
        file,
        line,
        property: "spread",
        value: spread.expression.getText(sourceFile),
        message: "JSX spread attribute could not be statically resolved",
      },
    ];
  }
  const issues: ExemptIssue[] = [];
  for (const object of objects) {
    for (const property of object.properties) {
      if (ts.isSpreadAssignment(property) || ts.isShorthandPropertyAssignment(property)) {
        issues.push({
          file,
          line,
          property: "spread",
          value: property.getText(sourceFile),
          message: "JSX spread attribute could not be statically resolved",
        });
        continue;
      }
      if (!ts.isPropertyAssignment(property)) continue;
      const name = propertyName(property.name);
      if (!name || !(EXEMPT_ATTRS as readonly string[]).includes(name)) continue;
      const values = resolveStaticStrings(property.initializer, ctx);
      if (!values) {
        issues.push({
          file,
          line,
          property: name,
          value: property.initializer.getText(sourceFile),
          message: `${name} value could not be statically resolved`,
        });
        continue;
      }
      if (values.includes(BEFORE_DEMO)) {
        const placement = beforeDemoPlacement(spread, ctx);
        issues.push({
          file,
          line,
          property: name,
          value: BEFORE_DEMO,
          message:
            placement ??
            'data-*-exempt="before-demo" cannot be supplied through a JSX spread attribute',
        });
      }
    }
  }
  return issues;
}

function resolveSpreadObjects(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): ts.ObjectLiteralExpression[] | null {
  if (seen.has(expression)) return null;
  seen.add(expression);
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return resolveSpreadObjects(expression.expression, ctx, seen);
  }
  if (ts.isObjectLiteralExpression(expression)) return [expression];
  if (ts.isConditionalExpression(expression)) {
    const whenTrue = resolveSpreadObjects(expression.whenTrue, ctx, new Set(seen));
    const whenFalse = resolveSpreadObjects(expression.whenFalse, ctx, new Set(seen));
    if (!whenTrue || !whenFalse) return null;
    return [...whenTrue, ...whenFalse];
  }
  if (ts.isIdentifier(expression)) {
    const declaration = findConstDecl(expression);
    if (declaration?.initializer) return resolveSpreadObjects(declaration.initializer, ctx, seen);
  }
  void ctx;
  return null;
}

function resolveAttrStrings(
  attr: ts.JsxAttribute | ts.JsxSpreadAttribute,
  ctx: ResolveContext,
): string[] | "unresolved" {
  if (ts.isJsxSpreadAttribute(attr)) return "unresolved";
  if (!attr.initializer) return [""];
  if (ts.isStringLiteral(attr.initializer)) return [attr.initializer.text];
  if (ts.isJsxExpression(attr.initializer)) {
    if (!attr.initializer.expression) return [];
    const values = resolveStaticValues(attr.initializer.expression, ctx);
    if (!values) return "unresolved";
    const strings: string[] = [];
    for (const value of values) {
      if (value === undefined || value === null || value === false) continue;
      if (typeof value !== "string") return "unresolved";
      strings.push(value);
    }
    return strings;
  }
  return "unresolved";
}

function beforeDemoPlacement(node: ts.Node, ctx: ResolveContext): string | null {
  const panels = collectPanelAncestors(node, ctx);
  if (panels.some((panel) => panel.values === null)) {
    return 'data-*-exempt="before-demo" panel ancestor could not be statically resolved';
  }
  if (panels.length > 1) {
    return 'data-*-exempt="before-demo" is forbidden inside a nested data-demo-panel';
  }
  if (panels.length === 1) {
    const panel = panels[0];
    if (!panel) return 'data-*-exempt="before-demo" requires data-demo-panel="before"';
    const values = narrowedPanelValues(panel, node, ctx);
    if (values?.length === 1 && values[0] === "before") return null;
    if (correlatesWithBeforePanel(node, panel.node, ctx)) return null;
    if (values?.includes("after")) {
      return 'data-*-exempt="before-demo" is forbidden inside data-demo-panel="after"';
    }
    return 'data-*-exempt="before-demo" is allowed only under a top-level data-demo-panel="before"';
  }
  if (isAfterBranch(node, ctx)) {
    return 'data-*-exempt="before-demo" is forbidden inside an After branch';
  }
  if (isBeforeGated(node, ctx)) return null;
  return 'data-*-exempt="before-demo" is allowed only under a top-level data-demo-panel="before"';
}

type PanelHit = {
  node: ts.JsxAttribute;
  values: string[] | null;
};

function collectPanelAncestors(node: ts.Node, ctx: ResolveContext): PanelHit[] {
  const panels: PanelHit[] = [];
  let current: ts.Node | undefined = node;
  while (current) {
    if (ts.isJsxElement(current) || ts.isJsxSelfClosingElement(current)) {
      const opening = openingOf(current);
      if (opening) {
        const attr = findAttr(opening, "data-demo-panel", ctx.sourceFile);
        if (attr) {
          const resolved = resolveAttrStrings(attr, ctx);
          panels.push({ node: attr, values: resolved === "unresolved" ? null : resolved });
        } else if (
          ts.isPropertyAccessExpression(opening.tagName) &&
          opening.tagName.expression.getText(ctx.sourceFile) === "Surface" &&
          opening.tagName.name.getText(ctx.sourceFile) === "Preview"
        ) {
          const panelAttr = findAttr(opening, "panel", ctx.sourceFile);
          if (panelAttr) {
            const resolved = resolveAttrStrings(panelAttr, ctx);
            panels.push({
              node: panelAttr,
              values: resolved === "unresolved" ? null : resolved,
            });
          }
        }
      }
    }
    current = current.parent;
  }
  return panels;
}

function narrowedPanelValues(panel: PanelHit, node: ts.Node, ctx: ResolveContext): string[] | null {
  const panelExpr = expressionOf(panel.node);
  if (panelExpr && ctx.checker) {
    const narrowed = resolveStaticStrings(panelExpr, ctx);
    if (narrowed?.length) return narrowed;
  }
  if (!panel.values) return null;
  if (panel.values.length === 1) return panel.values;
  if (panelExpr && isBeforeOnlyBranch(node, panelExpr, ctx)) return ["before"];
  if (panelExpr && isAfterOnlyBranch(node, panelExpr, ctx)) return ["after"];
  return panel.values;
}

function isBeforeOnlyBranch(node: ts.Node, panelExpr: ts.Expression, ctx: ResolveContext): boolean {
  return branchPolarityForPanel(node, panelExpr, ctx) === "before";
}

function isAfterOnlyBranch(node: ts.Node, panelExpr: ts.Expression, ctx: ResolveContext): boolean {
  return branchPolarityForPanel(node, panelExpr, ctx) === "after";
}

function branchPolarityForPanel(
  node: ts.Node,
  panelExpr: ts.Expression,
  ctx: ResolveContext,
): "before" | "after" | null {
  let current: ts.Node | undefined = node;
  while (current?.parent) {
    const parent: ts.Node = current.parent;
    if (ts.isIfStatement(parent)) {
      const polarity = panelConditionPolarity(parent.expression, panelExpr, ctx);
      if (current === parent.thenStatement && polarity) return polarity;
      if (current === parent.elseStatement && polarity) {
        return polarity === "before" ? "after" : "before";
      }
    }
    if (ts.isConditionalExpression(parent)) {
      const polarity = panelConditionPolarity(parent.condition, panelExpr, ctx);
      if (current === parent.whenTrue && polarity) return polarity;
      if (current === parent.whenFalse && polarity) {
        return polarity === "before" ? "after" : "before";
      }
    }
    current = parent;
  }
  return null;
}

function panelConditionPolarity(
  condition: ts.Expression,
  panelExpr: ts.Expression,
  ctx: ResolveContext,
): "before" | "after" | null {
  if (ts.isParenthesizedExpression(condition)) {
    return panelConditionPolarity(condition.expression, panelExpr, ctx);
  }
  if (
    ts.isPrefixUnaryExpression(condition) &&
    condition.operator === ts.SyntaxKind.ExclamationToken
  ) {
    const inner = panelConditionPolarity(condition.operand, panelExpr, ctx);
    if (inner === "before") return "after";
    if (inner === "after") return "before";
  }
  if (ts.isBinaryExpression(condition)) {
    const left = condition.left;
    const right = condition.right;
    const mentionsPanel = sameBinding(left, panelExpr, ctx) || sameBinding(right, panelExpr, ctx);
    const texts = [left, right]
      .map((part) => (ts.isStringLiteral(part) ? part.text : null))
      .filter((part): part is string => Boolean(part));
    const negated =
      condition.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
      condition.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsToken;
    if (mentionsPanel && texts.includes("before")) return negated ? "after" : "before";
    if (mentionsPanel && texts.includes("after")) return negated ? "before" : "after";
  }
  if (ts.isIdentifier(condition)) {
    const declaration = findConstDecl(condition);
    if (declaration?.initializer) {
      return panelConditionPolarity(declaration.initializer, panelExpr, ctx);
    }
  }
  return null;
}

function correlatesWithBeforePanel(
  exempt: ts.Node,
  panel: ts.JsxAttribute,
  ctx: ResolveContext,
): boolean {
  const attr = ts.isJsxAttribute(exempt) ? exempt : null;
  const exemptExpr = attr ? expressionOf(attr) : null;
  const panelExpr = expressionOf(panel);
  if (!exemptExpr || !panelExpr) return false;
  if (!ts.isConditionalExpression(exemptExpr)) return false;
  const whenTrue = resolveStaticValues(exemptExpr.whenTrue, ctx);
  const whenFalse = resolveStaticValues(exemptExpr.whenFalse, ctx);
  if (!whenTrue || !whenFalse) return false;
  const trueHasExempt = whenTrue.includes(BEFORE_DEMO);
  const falseHasExempt = whenFalse.includes(BEFORE_DEMO);
  if (trueHasExempt === falseHasExempt) return false;
  const polarity = panelConditionPolarity(exemptExpr.condition, panelExpr, ctx);
  if (polarity === "before" && trueHasExempt && !falseHasExempt) return true;
  if (polarity === "after" && falseHasExempt && !trueHasExempt) return true;
  return false;
}

function isAfterBranch(node: ts.Node, ctx: ResolveContext): boolean {
  let current: ts.Node | undefined = node;
  while (current?.parent) {
    const parent: ts.Node = current.parent;
    if (ts.isConditionalExpression(parent)) {
      const inTrue = current === parent.whenTrue;
      const polarity = branchPolarity(parent.condition, ctx);
      if (polarity === "after" && inTrue) return true;
      if (polarity === "before" && !inTrue) return true;
    }
    current = parent;
  }
  return false;
}

function isBeforeGated(node: ts.Node, ctx: ResolveContext): boolean {
  const attr = ts.isJsxAttribute(node) ? node : null;
  if (attr) {
    const expr = expressionOf(attr);
    if (expr && ts.isConditionalExpression(expr)) {
      const polarity = branchPolarity(expr.condition, ctx);
      const whenTrue = resolveStaticValues(expr.whenTrue, ctx);
      const whenFalse = resolveStaticValues(expr.whenFalse, ctx);
      if (
        polarity === "before" &&
        whenTrue?.includes(BEFORE_DEMO) &&
        !whenFalse?.includes(BEFORE_DEMO)
      ) {
        return true;
      }
      if (
        polarity === "after" &&
        whenFalse?.includes(BEFORE_DEMO) &&
        !whenTrue?.includes(BEFORE_DEMO)
      ) {
        return true;
      }
    }
  }
  let current: ts.Node | undefined = node;
  while (current?.parent) {
    const parent: ts.Node = current.parent;
    if (ts.isConditionalExpression(parent)) {
      const inTrue = current === parent.whenTrue;
      const polarity = branchPolarity(parent.condition, ctx);
      if (polarity === "before" && inTrue) return true;
      if (polarity === "after" && !inTrue) return true;
    }
    current = parent;
  }
  return false;
}

function branchPolarity(condition: ts.Expression, ctx: ResolveContext): "before" | "after" | null {
  if (ts.isParenthesizedExpression(condition)) return branchPolarity(condition.expression, ctx);
  if (
    ts.isPrefixUnaryExpression(condition) &&
    condition.operator === ts.SyntaxKind.ExclamationToken
  ) {
    const inner = branchPolarity(condition.operand, ctx);
    if (inner === "before") return "after";
    if (inner === "after") return "before";
  }
  if (ts.isIdentifier(condition)) {
    if (
      condition.text === "before" ||
      condition.text === "isBefore" ||
      condition.text === "showBefore"
    ) {
      return "before";
    }
    if (condition.text === "after" || condition.text === "isAfter") return "after";
    const declaration = findConstDecl(condition);
    if (declaration?.initializer) return branchPolarity(declaration.initializer, ctx);
  }
  if (ts.isBinaryExpression(condition)) {
    const texts = [condition.left, condition.right]
      .map((part) => (ts.isStringLiteral(part) ? part.text : null))
      .filter((part): part is string => Boolean(part));
    const negated =
      condition.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
      condition.operatorToken.kind === ts.SyntaxKind.ExclamationEqualsToken;
    if (texts.includes("before")) return negated ? "after" : "before";
    if (texts.includes("after")) return negated ? "before" : "after";
  }
  return null;
}

function findConstDecl(identifier: ts.Identifier): ts.VariableDeclaration | null {
  let current: ts.Node | undefined = identifier;
  while (current) {
    const statements =
      ts.isSourceFile(current) || ts.isBlock(current)
        ? current.statements
        : ts.isFunctionLike(current) &&
            "body" in current &&
            current.body &&
            ts.isBlock(current.body)
          ? current.body.statements
          : [];
    for (const statement of statements) {
      if (!ts.isVariableStatement(statement)) continue;
      if (!(statement.declarationList.flags & ts.NodeFlags.Const)) continue;
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.name.text === identifier.text) {
          return declaration;
        }
      }
    }
    current = current.parent;
  }
  return null;
}

function sameBinding(left: ts.Expression, right: ts.Expression, ctx: ResolveContext): boolean {
  if (left.getText(ctx.sourceFile) === right.getText(ctx.sourceFile)) return true;
  if (ts.isIdentifier(left) && ts.isIdentifier(right) && ctx.checker) {
    const a = ctx.checker.getSymbolAtLocation(left);
    const b = ctx.checker.getSymbolAtLocation(right);
    return Boolean(a && b && a === b);
  }
  return false;
}

function openingOf(node: ts.Node): ts.JsxOpeningElement | ts.JsxSelfClosingElement | null {
  if (ts.isJsxElement(node)) return node.openingElement;
  if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) return node;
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

function expressionOf(attr: ts.JsxAttribute): ts.Expression | null {
  if (!attr.initializer) return null;
  if (ts.isJsxExpression(attr.initializer)) return attr.initializer.expression ?? null;
  return attr.initializer;
}

function propertyName(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name))
    return name.text;
  return null;
}

function scanAstroExempt(file: string, source: string): ExemptIssue[] {
  const issues: ExemptIssue[] = [];
  const attr = /\s(data-(?:spacing|typography|crap)-exempt)\s*=\s*(?:(["'])(.*?)\2|\{([^}]+)\})/gi;
  for (const match of source.matchAll(attr)) {
    const name = match[1] ?? "";
    const literal = match[3];
    const expression = match[4];
    const line = source.slice(0, match.index ?? 0).split("\n").length;
    if (literal !== undefined) {
      if (literal === BEFORE_DEMO) {
        issues.push({
          file,
          line,
          property: name,
          value: literal,
          message:
            'data-*-exempt="before-demo" is allowed only under a top-level data-demo-panel="before"',
        });
      }
      continue;
    }
    if (expression !== undefined) {
      issues.push({
        file,
        line,
        property: name,
        value: expression,
        message: `${name} value could not be statically resolved`,
      });
    }
  }
  return issues;
}

export function isInsideTopLevelBeforePanel(
  node: ts.Node,
  sourceFile: ts.SourceFile,
  analyzer?: GuardrailAnalyzer,
): boolean {
  const ctx: ResolveContext = { sourceFile, checker: analyzer?.checker };
  const panels = collectPanelAncestors(node, ctx);
  if (panels.length !== 1) return false;
  const panel = panels[0];
  if (!panel) return false;
  const values = narrowedPanelValues(panel, node, ctx);
  return Boolean(values?.length && values.every((value) => value === "before"));
}

export function enclosingBeforeDemoExempt(
  node: ts.Node,
  sourceFile: ts.SourceFile,
  kind: "typography" | "spacing",
  analyzer?: GuardrailAnalyzer,
): string | null {
  const attrName = kind === "typography" ? "data-typography-exempt" : "data-spacing-exempt";
  const ctx: ResolveContext = { sourceFile, checker: analyzer?.checker };
  let current: ts.Node | undefined = node;
  while (current) {
    const opening = openingOf(current);
    if (opening) {
      const attr = findAttr(opening, attrName, sourceFile);
      if (attr) {
        const resolved = resolveAttrStrings(attr, ctx);
        if (resolved === "unresolved") return "unresolved";
        const value = resolved.find((item) => item.length > 0) ?? null;
        if (value === BEFORE_DEMO && beforeDemoPlacement(attr, ctx)) return "invalid-before-demo";
        return value;
      }
    }
    current = current.parent;
  }
  return null;
}

export function resetExemptCache(): void {
  exemptCache.clear();
}
