import ts from "typescript";
import { loadScanCorpus, parseSource } from "./ast-scan";
import { ROOT } from "./paths";

export type FocusPreventScrollHit = {
  line: number;
  call: string;
  message: string;
};

type FnKind = "focus" | "scrollIntoView";

type Binding =
  | { kind: "expr"; expr: ts.Expression }
  | { kind: "fn"; fn: FnKind; bound: boolean }
  | { kind: "bool"; value: boolean }
  | { kind: "string"; value: string }
  | { kind: "object"; expr: ts.ObjectLiteralExpression };

type Scope = Map<string, Binding>;

const scanCache = new WeakMap<ts.SourceFile, FocusPreventScrollHit[]>();

export function scanFocusPreventScroll(fileName: string, source: string): FocusPreventScrollHit[] {
  const sourceFile = parseSource(fileName, source);
  const cached = scanCache.get(sourceFile);
  if (cached) return cached;
  const hits: FocusPreventScrollHit[] = [];
  const scopes: Scope[] = [new Map()];

  const currentScope = () => {
    const scope = scopes[scopes.length - 1] ?? scopes[0];
    if (!scope) throw new Error("focus scan scope stack is empty");
    return scope;
  };

  const lookup = (name: string): Binding | undefined => {
    for (let index = scopes.length - 1; index >= 0; index -= 1) {
      const binding = scopes[index]?.get(name);
      if (binding) return binding;
    }
    return undefined;
  };

  const hit = (node: ts.Node, detail: string) => {
    const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
    hits.push({
      line,
      call: node.getText(sourceFile),
      message: `GR-008 ${fileName}:${line} ${detail}`,
    });
  };

  const visit = (node: ts.Node) => {
    if (createsScope(node)) scopes.push(new Map());
    collectBinding(node, currentScope(), lookup);

    if (ts.isCallExpression(node)) {
      inspectCall(node, sourceFile, lookup, hit);
    }
    if (ts.isJsxAttribute(node) && jsxAttrName(node) === "autoFocus" && !isExplicitFalseJsx(node)) {
      hit(node, "autoFocus must be omitted or set to autoFocus={false}");
    }

    ts.forEachChild(node, visit);
    if (createsScope(node)) scopes.pop();
  };

  visit(sourceFile);
  scanCache.set(sourceFile, hits);
  return hits;
}

const THEME_DEMO_FILE = /^content\/themes\/[^/]+\/demos\/[^/]+\.(?:ts|tsx)$/;

export async function checkThemeDemoFocusPreventScroll(
  root: string = ROOT,
): Promise<FocusPreventScrollHit[]> {
  const corpus = await loadScanCorpus(root);
  const hits: FocusPreventScrollHit[] = [];
  for (const file of corpus) {
    const rel = file.rel.replaceAll("\\", "/");
    if (!THEME_DEMO_FILE.test(rel)) continue;
    if (!/focus|scrollIntoView|autoFocus/.test(file.source)) continue;
    hits.push(...scanFocusPreventScroll(rel, file.source));
  }
  return hits;
}

function createsScope(node: ts.Node): boolean {
  return (
    ts.isFunctionLike(node) ||
    ts.isBlock(node) ||
    ts.isModuleBlock(node) ||
    ts.isCaseClause(node) ||
    ts.isDefaultClause(node)
  );
}

function collectBinding(
  node: ts.Node,
  scope: Scope,
  lookup: (name: string) => Binding | undefined,
): void {
  if (ts.isVariableDeclaration(node) && node.initializer) {
    bindName(node.name, node.initializer, scope, lookup);
  }
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
    ts.isIdentifier(node.left)
  ) {
    scope.set(node.left.text, bindingFromExpr(node.right, lookup));
  }
}

function bindName(
  name: ts.BindingName,
  initializer: ts.Expression,
  scope: Scope,
  lookup: (name: string) => Binding | undefined,
): void {
  if (ts.isIdentifier(name)) {
    scope.set(name.text, bindingFromExpr(initializer, lookup));
    return;
  }
  if (!ts.isObjectBindingPattern(name)) return;
  for (const element of name.elements) {
    if (!ts.isIdentifier(element.name)) continue;
    const prop = element.propertyName ? propertyName(element.propertyName) : element.name.text;
    if (prop === "focus" || prop === "scrollIntoView") {
      scope.set(element.name.text, { kind: "fn", fn: prop, bound: false });
    }
  }
}

function bindingFromExpr(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): Binding {
  const resolved = unwrap(expr);
  const bool = staticBoolean(resolved, lookup);
  if (bool !== null) return { kind: "bool", value: bool };
  const text = staticString(resolved, lookup);
  if (text !== null) return { kind: "string", value: text };
  const object = resolveObject(resolved, lookup);
  if (object) return { kind: "object", expr: object };
  const fn = resolveFn(resolved, lookup);
  if (fn) return { kind: "fn", fn: fn.fn, bound: fn.bound };
  return { kind: "expr", expr: resolved };
}

function inspectCall(
  node: ts.CallExpression,
  sourceFile: ts.SourceFile,
  lookup: (name: string) => Binding | undefined,
  hit: (node: ts.Node, detail: string) => void,
): void {
  const target = resolveCallTarget(node, lookup);
  if (!target) return;
  if (target.unresolvedComputed) {
    hit(node, "computed method call must resolve to a known safe method");
    return;
  }
  if (target.fn === "scrollIntoView") {
    hit(node, "scrollIntoView is forbidden on demo mount paths");
    return;
  }
  if (!focusArgsAreSafe(target.args, lookup)) {
    hit(node, ".focus() must pass an object literal with preventScroll: true");
  }
  void sourceFile;
}

function resolveCallTarget(
  node: ts.CallExpression,
  lookup: (name: string) => Binding | undefined,
): { fn: FnKind; args: readonly ts.Expression[]; unresolvedComputed?: boolean } | null {
  const callee = unwrap(node.expression);

  if (ts.isIdentifier(callee)) {
    const binding = lookup(callee.text);
    if (binding?.kind === "fn") return { fn: binding.fn, args: node.arguments };
  }

  if (
    (ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
    accessName(callee, lookup) === "bind"
  ) {
    return null;
  }

  const direct = resolveFn(callee, lookup);
  if (direct && !direct.fromCallApply) {
    return { fn: direct.fn, args: node.arguments };
  }

  if (ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) {
    const method = accessName(callee, lookup);
    if (method === "call" || method === "apply") {
      const host = resolveFn(callee.expression, lookup);
      if (host) {
        const args = method === "apply" ? applyArgs(node.arguments[1]) : node.arguments.slice(1);
        return { fn: host.fn, args };
      }
    }
  }

  if (
    ts.isPropertyAccessExpression(callee) &&
    ts.isIdentifier(callee.expression) &&
    callee.expression.text === "Reflect" &&
    callee.name.text === "apply"
  ) {
    const host = node.arguments[0] ? resolveFn(node.arguments[0], lookup) : null;
    if (host) return { fn: host.fn, args: applyArgs(node.arguments[2]) };
  }

  if (ts.isElementAccessExpression(callee) && isElementLike(callee.expression)) {
    const method = accessName(callee, lookup);
    if (method === "focus" || method === "scrollIntoView") {
      return { fn: method, args: node.arguments };
    }
    if (method === null) {
      return { fn: "focus", args: [], unresolvedComputed: true };
    }
  }

  return null;
}

function resolveFn(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): { fn: FnKind; bound: boolean; fromCallApply?: boolean } | null {
  const node = unwrap(expr);
  if (ts.isIdentifier(node)) {
    const binding = lookup(node.text);
    if (binding?.kind === "fn") return { fn: binding.fn, bound: binding.bound };
    if (binding?.kind === "expr") return resolveFn(binding.expr, lookup);
  }
  if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    const method = accessName(node, lookup);
    if (method === "focus" || method === "scrollIntoView") {
      return { fn: method, bound: false };
    }
    if (method === "bind") {
      const host = resolveFn(node.expression, lookup);
      if (host) return { fn: host.fn, bound: true };
    }
  }
  if (ts.isCallExpression(node)) {
    const callee = unwrap(node.expression);
    if (
      (ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) &&
      accessName(callee, lookup) === "bind"
    ) {
      const host = resolveFn(callee.expression, lookup);
      if (host) return { fn: host.fn, bound: true };
    }
  }
  return null;
}

function focusArgsAreSafe(
  args: readonly ts.Expression[],
  lookup: (name: string) => Binding | undefined,
): boolean {
  const [options] = args;
  if (!options) return false;
  const object = resolveObject(options, lookup);
  if (!object) return false;
  let sawPreventScroll = false;
  for (const property of object.properties) {
    if (ts.isSpreadAssignment(property)) return false;
    if (ts.isShorthandPropertyAssignment(property)) {
      if (property.name.text !== "preventScroll") continue;
      if (sawPreventScroll) return false;
      const binding = lookup(property.name.text);
      if (binding?.kind !== "bool" || binding.value !== true) return false;
      sawPreventScroll = true;
      continue;
    }
    if (!ts.isPropertyAssignment(property)) return false;
    if (ts.isComputedPropertyName(property.name)) return false;
    const name = propertyName(property.name);
    if (name !== "preventScroll") continue;
    if (sawPreventScroll) return false;
    if (staticBoolean(property.initializer, lookup) !== true) return false;
    sawPreventScroll = true;
  }
  return sawPreventScroll;
}

function resolveObject(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): ts.ObjectLiteralExpression | null {
  const node = unwrap(expr);
  if (ts.isObjectLiteralExpression(node)) return node;
  if (ts.isIdentifier(node)) {
    const binding = lookup(node.text);
    if (binding?.kind === "object") return binding.expr;
    if (binding?.kind === "expr") return resolveObject(binding.expr, lookup);
  }
  return null;
}

function staticBoolean(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): boolean | null {
  const node = unwrap(expr);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken) {
    const inner = staticBoolean(node.operand, lookup);
    return inner === null ? null : !inner;
  }
  if (ts.isIdentifier(node)) {
    const binding = lookup(node.text);
    if (binding?.kind === "bool") return binding.value;
    if (binding?.kind === "expr") return staticBoolean(binding.expr, lookup);
  }
  return null;
}

function staticString(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): string | null {
  const node = unwrap(expr);
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isIdentifier(node)) {
    const binding = lookup(node.text);
    if (binding?.kind === "string") return binding.value;
    if (binding?.kind === "expr") return staticString(binding.expr, lookup);
  }
  return null;
}

function unwrap(expr: ts.Expression): ts.Expression {
  let node = expr;
  while (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isTypeAssertionExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isNonNullExpression(node)
  ) {
    node = node.expression;
  }
  return node;
}

function accessName(
  node: ts.PropertyAccessExpression | ts.ElementAccessExpression,
  lookup: (name: string) => Binding | undefined,
): string | null {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (!node.argumentExpression) return null;
  return staticString(node.argumentExpression, lookup);
}

function propertyName(name: ts.PropertyName): string | null {
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNoSubstitutionTemplateLiteral(name)
  ) {
    return name.text;
  }
  return null;
}

function applyArgs(arg: ts.Expression | undefined): readonly ts.Expression[] {
  if (!arg) return [];
  const node = unwrap(arg);
  if (ts.isArrayLiteralExpression(node)) return node.elements.filter(ts.isExpression);
  return [];
}

function isElementLike(expr: ts.Expression): boolean {
  const node = unwrap(expr);
  if (ts.isPropertyAccessExpression(node) && node.name.text === "current") return true;
  if (ts.isIdentifier(node)) {
    return /^(el|elem|element|node|target|host|button|input|ref|current|panel|dialog|root|trigger|scrim)$/i.test(
      node.text,
    );
  }
  if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    return isElementLike(node.expression);
  }
  return false;
}

function jsxAttrName(node: ts.JsxAttribute): string {
  return ts.isIdentifier(node.name) ? node.name.text : node.name.getText();
}

function isExplicitFalseJsx(node: ts.JsxAttribute): boolean {
  if (!node.initializer) return false;
  if (ts.isStringLiteral(node.initializer)) return node.initializer.text === "false";
  if (!ts.isJsxExpression(node.initializer) || !node.initializer.expression) return false;
  return staticBoolean(node.initializer.expression, () => undefined) === false;
}

export function resetFocusScanCache(): void {
  // WeakMap entries expire with SourceFiles; parse cache owns those objects.
}
