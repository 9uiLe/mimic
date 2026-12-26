import { resolve } from "node:path";
import ts from "typescript";
import { loadScanCorpus, parseSource, type ScanFile } from "./ast-scan";
import { ROOT } from "./paths";

export type FocusPreventScrollHit = {
  line: number;
  call: string;
  message: string;
};

type FnKind = "focus" | "scrollIntoView" | "scrollTo" | "scroll" | "scrollBy";

type Origin = "dom" | "window" | "unknown";

type Binding =
  | { kind: "expr"; expr: ts.Expression; origin: Origin }
  | { kind: "fn"; fn: FnKind; bound: boolean }
  | { kind: "bool"; value: boolean }
  | { kind: "string"; value: string }
  | { kind: "object"; expr: ts.ObjectLiteralExpression; origin: Origin }
  | { kind: "array"; expr: ts.ArrayLiteralExpression }
  | { kind: "dom"; origin: Origin }
  | { kind: "local" };

type Scope = Map<string, Binding>;

const SCROLL_FNS = new Set<FnKind>(["scrollIntoView", "scrollTo", "scroll", "scrollBy"]);
const WATCHED_FNS = new Set<string>(["focus", "scrollIntoView", "scrollTo", "scroll", "scrollBy"]);

const scanCache = new WeakMap<ts.SourceFile, FocusPreventScrollHit[]>();

export function scanFocusPreventScroll(fileName: string, source: string): FocusPreventScrollHit[] {
  const sourceFile = parseSource(fileName, source, false, ts.JSDocParsingMode.ParseNone);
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
    if (createsScope(node)) {
      scopes.push(new Map());
      bindParameters(node, currentScope(), sourceFile);
      hoistFunctionDeclarations(node, currentScope());
    } else if (ts.isSourceFile(node)) {
      hoistFunctionDeclarations(node, currentScope());
    }
    collectBinding(node, currentScope(), lookup, sourceFile);
    bindLocalNames(node, currentScope());

    if (ts.isCallExpression(node)) {
      inspectTimerCall(node, lookup, hit);
      inspectCall(node, lookup, hit);
    }
    if (
      ts.isJsxAttribute(node) &&
      jsxAttrName(node, sourceFile) === "autoFocus" &&
      !isExplicitFalseJsx(node)
    ) {
      hit(node, "autoFocus must be omitted or set to autoFocus={false}");
    }
    if (ts.isJsxSpreadAttribute(node)) {
      inspectJsxSpread(node, lookup, hit);
    }

    ts.forEachChild(node, visit);
    if (createsScope(node)) scopes.pop();
  };

  visit(sourceFile);
  scanCache.set(sourceFile, hits);
  return hits;
}

const THEME_DEMO_FILE = /^content\/themes\/[^/]+\/demos\/[^/]+\.(?:ts|tsx)$/;

type ThemeScanCache = {
  root: string;
  corpus: ScanFile[];
  hits: FocusPreventScrollHit[];
};

let themeScanCache: ThemeScanCache | undefined;

export function needsFocusScan(source: string): boolean {
  return (
    source.includes("focus") ||
    source.includes("scrollIntoView") ||
    source.includes("scrollTo") ||
    source.includes("scrollBy") ||
    source.includes("scrollTop") ||
    source.includes("scrollLeft") ||
    source.includes("setTimeout") ||
    source.includes("setInterval") ||
    /(?:\bscroll|\.scroll)\s*\(/.test(source)
  );
}

export async function checkThemeDemoFocusPreventScroll(
  root: string = ROOT,
): Promise<FocusPreventScrollHit[]> {
  const corpus = await loadScanCorpus(root);
  const resolvedRoot = resolve(root);
  if (themeScanCache && themeScanCache.root === resolvedRoot && themeScanCache.corpus === corpus) {
    return themeScanCache.hits;
  }
  const hits: FocusPreventScrollHit[] = [];
  for (const file of corpus) {
    const rel = file.rel.replaceAll("\\", "/");
    if (!THEME_DEMO_FILE.test(rel)) continue;
    if (!needsFocusScan(file.source)) continue;
    hits.push(...scanFocusPreventScroll(rel, file.source));
  }
  themeScanCache = { root: resolvedRoot, corpus, hits };
  return hits;
}

function hoistFunctionDeclarations(node: ts.Node, scope: Scope): void {
  const statements =
    ts.isSourceFile(node) || ts.isBlock(node) || ts.isModuleBlock(node)
      ? node.statements
      : ts.isFunctionLike(node) && "body" in node && node.body && ts.isBlock(node.body)
        ? node.body.statements
        : [];
  for (const statement of statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      scope.set(statement.name.text, { kind: "local" });
    }
  }
}

function bindLocalNames(node: ts.Node, scope: Scope): void {
  if (ts.isFunctionDeclaration(node) && node.name) {
    scope.set(node.name.text, { kind: "local" });
  }
  if (ts.isImportClause(node) && node.name) {
    scope.set(node.name.text, { kind: "local" });
  }
  if (ts.isImportSpecifier(node)) {
    scope.set(node.name.text, { kind: "local" });
  }
  if (ts.isNamespaceImport(node)) {
    scope.set(node.name.text, { kind: "local" });
  }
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

function bindParameters(node: ts.Node, scope: Scope, sourceFile: ts.SourceFile): void {
  if (!ts.isFunctionLike(node)) return;
  for (const parameter of node.parameters) {
    bindParameterName(parameter.name, scope);
    if (!ts.isIdentifier(parameter.name)) continue;
    const origin = originFromType(parameter.type, sourceFile);
    if (origin !== "unknown") scope.set(parameter.name.text, { kind: "dom", origin });
  }
}

function bindParameterName(name: ts.BindingName, scope: Scope): void {
  if (ts.isIdentifier(name)) {
    scope.set(name.text, { kind: "local" });
    return;
  }
  for (const element of name.elements) {
    if (ts.isBindingElement(element)) bindParameterName(element.name, scope);
  }
}

function collectBinding(
  node: ts.Node,
  scope: Scope,
  lookup: (name: string) => Binding | undefined,
  sourceFile: ts.SourceFile,
): void {
  if (ts.isVariableDeclaration(node) && node.initializer) {
    bindName(node.name, node.initializer, scope, lookup, originFromType(node.type, sourceFile));
  } else if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
    scope.set(node.name.text, { kind: "local" });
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
  annotated: Origin,
): void {
  if (ts.isIdentifier(name)) {
    const binding = bindingFromExpr(initializer, lookup);
    if (annotated !== "unknown" && binding.kind !== "fn") {
      scope.set(name.text, { kind: "dom", origin: annotated });
      return;
    }
    scope.set(name.text, binding);
    return;
  }
  if (ts.isObjectBindingPattern(name)) {
    const object = resolveObject(initializer, lookup);
    for (const element of name.elements) {
      if (!ts.isIdentifier(element.name)) continue;
      const prop = element.propertyName ? propertyName(element.propertyName) : element.name.text;
      if (prop && WATCHED_FNS.has(prop)) {
        scope.set(element.name.text, { kind: "fn", fn: prop as FnKind, bound: false });
        continue;
      }
      if (object && prop) {
        const value = objectPropertyExpr(object, prop);
        if (value) {
          scope.set(element.name.text, bindingFromExpr(value, lookup));
          continue;
        }
      }
      const objectOrigin = originOf(initializer, lookup);
      if (objectOrigin !== "unknown") {
        scope.set(element.name.text, { kind: "dom", origin: objectOrigin });
      }
    }
    return;
  }
  if (!ts.isArrayBindingPattern(name)) return;
  const array = resolveArray(initializer, lookup);
  name.elements.forEach((element, index) => {
    if (!ts.isBindingElement(element) || !ts.isIdentifier(element.name)) return;
    const value = array?.elements[index];
    if (value && ts.isExpression(value)) {
      scope.set(element.name.text, bindingFromExpr(value, lookup));
    }
  });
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
  if (object) return { kind: "object", expr: object, origin: originOf(resolved, lookup) };
  const array = resolveArray(resolved, lookup);
  if (array) return { kind: "array", expr: array };
  const fn = resolveFn(resolved, lookup);
  if (fn) return { kind: "fn", fn: fn.fn, bound: fn.bound };
  const origin = originOf(resolved, lookup);
  if (origin !== "unknown") return { kind: "dom", origin };
  return { kind: "expr", expr: resolved, origin };
}

function inspectTimerCall(
  node: ts.CallExpression,
  lookup: (name: string) => Binding | undefined,
  hit: (node: ts.Node, detail: string) => void,
): void {
  const timer = timerCalleeName(node.expression, lookup);
  if (!timer) return;
  const handler = node.arguments[0];
  if (!handler) return;
  if (isNonFunctionTimerHandler(handler, lookup)) {
    hit(node, `${timer} must not use a string or non-function handler`);
  }
}

function timerCalleeName(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): "setTimeout" | "setInterval" | null {
  const callee = unwrap(expr);
  if (ts.isIdentifier(callee) && (callee.text === "setTimeout" || callee.text === "setInterval")) {
    const binding = lookup(callee.text);
    if (binding) return null;
    return callee.text;
  }
  if (ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee)) {
    const method = accessName(callee, lookup);
    if (method !== "setTimeout" && method !== "setInterval") return null;
    const host = unwrap(callee.expression);
    if (ts.isIdentifier(host) && (host.text === "window" || host.text === "globalThis")) {
      return method;
    }
  }
  return null;
}

function isNonFunctionTimerHandler(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): boolean {
  const node = unwrap(expr);
  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isTemplateExpression(node)
  ) {
    return true;
  }
  if (staticString(node, lookup) !== null) return true;
  if (
    ts.isNumericLiteral(node) ||
    node.kind === ts.SyntaxKind.TrueKeyword ||
    node.kind === ts.SyntaxKind.FalseKeyword ||
    node.kind === ts.SyntaxKind.NullKeyword ||
    ts.isObjectLiteralExpression(node) ||
    ts.isArrayLiteralExpression(node)
  ) {
    return true;
  }
  return false;
}

function inspectCall(
  node: ts.CallExpression,
  lookup: (name: string) => Binding | undefined,
  hit: (node: ts.Node, detail: string) => void,
): void {
  const target = resolveCallTarget(node, lookup);
  if (!target) return;
  if (target.unresolvedComputed) {
    hit(node, "computed method call must resolve to a known safe method");
    return;
  }
  if (SCROLL_FNS.has(target.fn)) {
    hit(node, `${target.fn} is forbidden on demo mount paths`);
    return;
  }
  if (!focusArgsAreSafe(target.args, lookup)) {
    hit(node, ".focus() must pass an object literal with preventScroll: true");
  }
}

function resolveCallTarget(
  node: ts.CallExpression,
  lookup: (name: string) => Binding | undefined,
): { fn: FnKind; args: readonly ts.Expression[]; unresolvedComputed?: boolean } | null {
  const callee = unwrap(node.expression);

  if (ts.isIdentifier(callee)) {
    const binding = lookup(callee.text);
    if (binding?.kind === "fn") return { fn: binding.fn, args: node.arguments };
    if (!binding && isBareScrollName(callee.text)) {
      return { fn: callee.text as FnKind, args: node.arguments };
    }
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
    ts.isIdentifier(unwrap(callee.expression)) &&
    (unwrap(callee.expression) as ts.Identifier).text === "Reflect" &&
    callee.name.text === "apply"
  ) {
    const host = node.arguments[0] ? resolveFn(node.arguments[0], lookup) : null;
    if (host) return { fn: host.fn, args: applyArgs(node.arguments[2]) };
  }

  if (ts.isElementAccessExpression(callee)) {
    const method = accessName(callee, lookup);
    if (method && WATCHED_FNS.has(method)) {
      return { fn: method as FnKind, args: node.arguments };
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
    if (!binding && isBareScrollName(node.text)) return { fn: node.text as FnKind, bound: false };
  }
  if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    const method = accessName(node, lookup);
    if (method && WATCHED_FNS.has(method)) {
      return { fn: method as FnKind, bound: false };
    }
    if (method === "bind") {
      const host = resolveFn(node.expression, lookup);
      if (host) return { fn: host.fn, bound: true };
    }
    if (method) {
      const object = resolveObject(node.expression, lookup);
      const value = object ? objectPropertyExpr(object, method) : null;
      if (value) return resolveFn(value, lookup);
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

function inspectJsxSpread(
  node: ts.JsxSpreadAttribute,
  lookup: (name: string) => Binding | undefined,
  hit: (node: ts.Node, detail: string) => void,
): void {
  const autoFocus = spreadAutoFocus(node.expression, lookup, new Set());
  if (autoFocus === "unsafe") {
    hit(node, "autoFocus must be omitted or set to autoFocus={false}");
  }
}

function spreadAutoFocus(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
  seen: Set<ts.ObjectLiteralExpression>,
): "absent" | "safe" | "unsafe" {
  const object = resolveObject(expr, lookup);
  if (!object) return "absent";
  if (seen.has(object)) return "absent";
  seen.add(object);
  let result: "absent" | "safe" | "unsafe" = "absent";
  for (const property of object.properties) {
    if (ts.isSpreadAssignment(property)) {
      const nested = spreadAutoFocus(property.expression, lookup, seen);
      if (nested === "unsafe") return "unsafe";
      if (nested === "safe") result = "safe";
      continue;
    }
    if (ts.isShorthandPropertyAssignment(property) && property.name.text === "autoFocus") {
      const binding = lookup("autoFocus");
      if (binding?.kind === "bool" && binding.value === false) result = "safe";
      else return "unsafe";
      continue;
    }
    if (!ts.isPropertyAssignment(property)) continue;
    if (propertyName(property.name) !== "autoFocus") continue;
    if (staticBoolean(property.initializer, lookup) === false) result = "safe";
    else return "unsafe";
  }
  return result;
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

function resolveArray(
  expr: ts.Expression,
  lookup: (name: string) => Binding | undefined,
): ts.ArrayLiteralExpression | null {
  const node = unwrap(expr);
  if (ts.isArrayLiteralExpression(node)) return node;
  if (ts.isIdentifier(node)) {
    const binding = lookup(node.text);
    if (binding?.kind === "array") return binding.expr;
    if (binding?.kind === "expr") return resolveArray(binding.expr, lookup);
  }
  return null;
}

function objectPropertyExpr(
  object: ts.ObjectLiteralExpression,
  name: string,
): ts.Expression | null {
  for (const property of object.properties) {
    if (ts.isPropertyAssignment(property) && propertyName(property.name) === name) {
      return property.initializer;
    }
    if (ts.isShorthandPropertyAssignment(property) && property.name.text === name) {
      return property.name;
    }
  }
  return null;
}

function originOf(expr: ts.Expression, lookup: (name: string) => Binding | undefined): Origin {
  const node = unwrap(expr);
  if (ts.isIdentifier(node)) {
    if (node.text === "window" || node.text === "globalThis" || node.text === "document") {
      return node.text === "document" ? "dom" : "window";
    }
    const binding = lookup(node.text);
    if (!binding) return "unknown";
    if (binding.kind === "dom") return binding.origin;
    if (binding.kind === "expr") return originOf(binding.expr, lookup);
    if (binding.kind === "object") return binding.origin;
    return "unknown";
  }
  if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    if (ts.isPropertyAccessExpression(node) && node.name.text === "current") return "dom";
    const host = originOf(node.expression, lookup);
    if (host !== "unknown") return host === "window" ? "dom" : host;
    if (ts.isPropertyAccessExpression(node)) {
      const name = node.name.text;
      if (name === "target" || name === "currentTarget") return "dom";
    }
  }
  if (ts.isCallExpression(node)) {
    const callee = unwrap(node.expression);
    if (ts.isIdentifier(callee) && callee.text === "useRef") return "dom";
    if (
      ts.isPropertyAccessExpression(callee) &&
      originOf(callee.expression, lookup) !== "unknown"
    ) {
      return "dom";
    }
  }
  return "unknown";
}

function originFromType(type: ts.TypeNode | undefined, sourceFile: ts.SourceFile): Origin {
  if (!type) return "unknown";
  const text = sourceFile.text.slice(type.pos, type.end);
  if (/\bWindow\b/.test(text)) return "window";
  if (
    /\b(HTMLElement|Element|SVGElement|Document|HTML\w*Element|SVG\w*Element|RefObject|MutableRefObject)\b/.test(
      text,
    )
  ) {
    return "dom";
  }
  return "unknown";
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
  while (true) {
    if (
      ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isTypeAssertionExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isNonNullExpression(node)
    ) {
      node = node.expression;
      continue;
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.CommaToken) {
      node = node.right;
      continue;
    }
    return node;
  }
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

function isBareScrollName(name: string): boolean {
  return name === "scrollTo" || name === "scroll" || name === "scrollBy";
}

function jsxAttrName(node: ts.JsxAttribute, sourceFile: ts.SourceFile): string {
  return ts.isIdentifier(node.name)
    ? node.name.text
    : sourceFile.text.slice(node.name.pos, node.name.end).trim();
}

function isExplicitFalseJsx(node: ts.JsxAttribute): boolean {
  if (!node.initializer) return false;
  if (ts.isStringLiteral(node.initializer)) return node.initializer.text === "false";
  if (!ts.isJsxExpression(node.initializer) || !node.initializer.expression) return false;
  return staticBoolean(node.initializer.expression, () => undefined) === false;
}

export function resetFocusScanCache(): void {
  themeScanCache = undefined;
}
