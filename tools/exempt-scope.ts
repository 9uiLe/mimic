import ts from "typescript";
import {
  type GuardrailAnalyzer,
  getFileAnalyzer,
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
  if (file.endsWith(".astro")) return scanAstroExempt(file, source, analyzer);
  if (!file.endsWith(".tsx") && !file.endsWith(".ts") && !file.endsWith(".jsx")) return [];
  const sourceFile =
    (analyzer ? sourceFileFromAnalyzer(analyzer, file) : undefined) ?? parseCached(file, source);
  const issues = scanSourceFileExempt(file, sourceFile, analyzer, source);
  if (
    !analyzer &&
    issues.some((issue) => issue.message.includes("could not be statically resolved"))
  ) {
    const lazy = getFileAnalyzer(file, source);
    const programFile = lazy.program.getSourceFile(file) ?? sourceFileFromAnalyzer(lazy, file);
    if (programFile) return scanSourceFileExempt(file, programFile, lazy, source);
  }
  return issues;
}

export function scanSourceFileExempt(
  file: string,
  sourceFile: ts.SourceFile,
  analyzer?: GuardrailAnalyzer,
  source = sourceFile.text,
): ExemptIssue[] {
  const ctx: ResolveContext = {
    sourceFile,
    checker: analyzer?.checker,
    ensureChecker: () => analyzer?.checker ?? getFileAnalyzer(file, source).checker,
  };
  const issues: ExemptIssue[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(sourceFile);
      if ((EXEMPT_ATTRS as readonly string[]).includes(name)) {
        issues.push(...checkExemptAttribute(file, sourceFile, node, name, ctx));
      }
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

function resolveAttrStrings(attr: ts.JsxAttribute, ctx: ResolveContext): string[] | "unresolved" {
  if (!attr.initializer) return [""];
  if (ts.isStringLiteral(attr.initializer)) return [attr.initializer.text];
  if (ts.isJsxExpression(attr.initializer)) {
    if (!attr.initializer.expression) return [];
    let values = resolveStaticValues(attr.initializer.expression, ctx);
    if (!values) {
      ctx.checker = ctx.checker ?? ctx.ensureChecker?.();
      values = resolveStaticValues(attr.initializer.expression, ctx);
    }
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

function beforeDemoPlacement(attr: ts.JsxAttribute, ctx: ResolveContext): string | null {
  const panels = collectPanelAncestors(attr, ctx);
  if (panels.some((panel) => panel.values === null)) {
    return 'data-*-exempt="before-demo" panel ancestor could not be statically resolved';
  }
  if (panels.length > 1) {
    return 'data-*-exempt="before-demo" is forbidden inside a nested data-demo-panel';
  }
  if (panels.length === 1) {
    const panel = panels[0];
    if (!panel) return 'data-*-exempt="before-demo" requires data-demo-panel="before"';
    if (panel.values?.includes("after") && !correlatesWithBeforePanel(attr, panel.node, ctx)) {
      return 'data-*-exempt="before-demo" is forbidden inside data-demo-panel="after"';
    }
    if (!panel.values?.includes("before")) {
      return 'data-*-exempt="before-demo" is allowed only under a top-level data-demo-panel="before"';
    }
    if (panel.values.some((value) => value !== "before" && value !== "after")) {
      return 'data-*-exempt="before-demo" panel ancestor could not be statically resolved';
    }
    return null;
  }
  if (isAfterBranch(attr, ctx)) {
    return 'data-*-exempt="before-demo" is forbidden inside an After branch';
  }
  if (isBeforeGated(attr, ctx) || isConditionallyGated(attr, ctx)) return null;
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
        }
      }
    }
    current = current.parent;
  }
  return panels;
}

function correlatesWithBeforePanel(
  exempt: ts.JsxAttribute,
  panel: ts.JsxAttribute,
  ctx: ResolveContext,
): boolean {
  const exemptExpr = expressionOf(exempt);
  const panelExpr = expressionOf(panel);
  if (!exemptExpr || !panelExpr) return false;
  if (!ts.isConditionalExpression(exemptExpr)) return false;
  const panelValues = resolveStaticStrings(panelExpr, ctx);
  if (!panelValues?.includes("before")) return false;
  const whenTrue = resolveStaticValues(exemptExpr.whenTrue, ctx);
  const whenFalse = resolveStaticValues(exemptExpr.whenFalse, ctx);
  const cond = resolveStaticValues(exemptExpr.condition, ctx);
  if (!whenTrue || !whenFalse || !cond) return false;
  const trueHasExempt = whenTrue.includes(BEFORE_DEMO);
  const falseHasExempt = whenFalse.includes(BEFORE_DEMO);
  if (trueHasExempt === falseHasExempt) return false;
  return conditionTracksBefore(exemptExpr.condition, panelExpr, ctx);
}

function conditionTracksBefore(
  condition: ts.Expression,
  panelExpr: ts.Expression,
  ctx: ResolveContext,
): boolean {
  if (ts.isIdentifier(condition)) {
    const values = resolveStaticValues(condition, ctx);
    return Boolean(values?.includes(true) && values.includes(false));
  }
  if (
    ts.isPrefixUnaryExpression(condition) &&
    condition.operator === ts.SyntaxKind.ExclamationToken
  ) {
    return conditionTracksBefore(condition.operand, panelExpr, ctx);
  }
  if (ts.isBinaryExpression(condition)) {
    const left = condition.left;
    const right = condition.right;
    if (sameExpr(left, panelExpr) || sameExpr(right, panelExpr)) return true;
    if (ts.isIdentifier(left) || ts.isIdentifier(right)) {
      const other = ts.isIdentifier(left) ? right : left;
      const ident = ts.isIdentifier(left) ? left : ts.isIdentifier(right) ? right : null;
      if (
        ident &&
        ts.isStringLiteral(other) &&
        (other.text === "before" || other.text === "after")
      ) {
        return true;
      }
    }
  }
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
    if (
      ts.isBinaryExpression(parent) &&
      parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      if (current === parent.right) {
        const polarity = branchPolarity(parent.left, ctx);
        if (polarity === "after") return true;
      }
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
    if (
      ts.isBinaryExpression(parent) &&
      parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    ) {
      if (current === parent.right && branchPolarity(parent.left, ctx) === "before") return true;
    }
    current = parent;
  }
  return false;
}

function isConditionallyGated(attr: ts.JsxAttribute, ctx: ResolveContext): boolean {
  const expr = expressionOf(attr);
  if (!expr || !ts.isConditionalExpression(expr)) return false;
  const whenTrue = resolveStaticValues(expr.whenTrue, ctx);
  const whenFalse = resolveStaticValues(expr.whenFalse, ctx);
  if (!whenTrue || !whenFalse) return false;
  const trueExempt = whenTrue.includes(BEFORE_DEMO);
  const falseExempt = whenFalse.includes(BEFORE_DEMO);
  return trueExempt !== falseExempt;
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
    if (ts.isIdentifier(condition.operand) && /after/i.test(condition.operand.text))
      return "before";
    if (ts.isIdentifier(condition.operand) && /before/i.test(condition.operand.text))
      return "after";
  }
  if (ts.isIdentifier(condition)) {
    if (/before/i.test(condition.text) || condition.text === "showBefore") return "before";
    if (/after/i.test(condition.text) || /semantic|structured|showZones/i.test(condition.text)) {
      return "after";
    }
    const declaration = findIdentifierDecl(condition);
    if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
      return branchPolarity(declaration.initializer, ctx);
    }
    const values = resolveStaticValues(condition, ctx);
    if (values?.every((value) => typeof value === "boolean")) return null;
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

function findIdentifierDecl(identifier: ts.Identifier): ts.VariableDeclaration | null {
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

function sameExpr(left: ts.Expression, right: ts.Expression): boolean {
  return left.getText() === right.getText();
}

function scanAstroExempt(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
): ExemptIssue[] {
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
      const wrapped = `const x = (${expression});`;
      const sourceFile = parseCached(`${file}.ts`, wrapped, ts.ScriptKind.TS);
      const stmt = sourceFile.statements[0];
      if (!stmt || !ts.isVariableStatement(stmt)) {
        issues.push({
          file,
          line,
          property: name,
          value: expression,
          message: `${name} value could not be statically resolved`,
        });
        continue;
      }
      const init = stmt.declarationList.declarations[0]?.initializer;
      const values = init
        ? resolveStaticValues(init, { sourceFile, checker: analyzer?.checker })
        : null;
      if (!values) {
        issues.push({
          file,
          line,
          property: name,
          value: expression,
          message: `${name} value could not be statically resolved`,
        });
      }
    }
  }
  return issues;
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
