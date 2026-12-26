import ts from "typescript";
import { unwrapAlias } from "./ast-program";

export type StaticAtom = string | number | boolean | undefined | null;

export type ResolveContext = {
  sourceFile: ts.SourceFile;
  checker?: ts.TypeChecker | undefined;
  ensureChecker?: (() => ts.TypeChecker | undefined) | undefined;
};

const MAX_VALUES = 12;

export function resolveStaticValues(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen = new Set<ts.Node>(),
): StaticAtom[] | null {
  if (seen.has(expression)) return null;
  seen.add(expression);

  if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) {
    return resolveStaticValues(expression.expression, ctx, seen);
  }
  if (ts.isSatisfiesExpression(expression) || ts.isNonNullExpression(expression)) {
    return resolveStaticValues(expression.expression, ctx, seen);
  }
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return [expression.text];
  }
  if (ts.isNumericLiteral(expression)) return [Number(expression.text)];
  if (expression.kind === ts.SyntaxKind.TrueKeyword) return [true];
  if (expression.kind === ts.SyntaxKind.FalseKeyword) return [false];
  if (expression.kind === ts.SyntaxKind.NullKeyword) return [null];
  if (expression.kind === ts.SyntaxKind.UndefinedKeyword) return [undefined];
  if (ts.isIdentifier(expression) && expression.text === "undefined" && !lookupConst(expression)) {
    return [undefined];
  }

  if (
    ts.isPrefixUnaryExpression(expression) &&
    expression.operator === ts.SyntaxKind.ExclamationToken
  ) {
    const inner = resolveStaticValues(expression.operand, ctx, seen);
    if (!inner) return resolveFromChecker(expression, ctx);
    return unique(inner.map((value) => !value));
  }

  if (ts.isConditionalExpression(expression)) {
    const narrowed = resolveFromChecker(expression, ctx);
    if (narrowed) return narrowed;
    const cond = resolveStaticValues(expression.condition, ctx, seen);
    if (!cond) return null;
    const values: StaticAtom[] = [];
    if (cond.some((value) => Boolean(value))) {
      const whenTrue = resolveStaticValues(expression.whenTrue, ctx, new Set(seen));
      if (!whenTrue) return null;
      values.push(...whenTrue);
    }
    if (cond.some((value) => !value)) {
      const whenFalse = resolveStaticValues(expression.whenFalse, ctx, new Set(seen));
      if (!whenFalse) return null;
      values.push(...whenFalse);
    }
    return unique(values);
  }

  if (ts.isBinaryExpression(expression)) {
    const fromChecker = resolveFromChecker(expression, ctx);
    if (fromChecker) return fromChecker;
    const resolved = resolveBinary(expression, ctx, seen);
    if (resolved) return resolved;
  }

  if (ts.isIdentifier(expression)) {
    const fromChecker = resolveFromChecker(expression, ctx);
    if (fromChecker) return fromChecker;
    const binding = lookupConst(expression);
    if (binding?.initializer) {
      return resolveStaticValues(binding.initializer, ctx, seen);
    }
    return null;
  }

  return resolveFromChecker(expression, ctx);
}

export function resolveStaticStrings(
  expression: ts.Expression,
  ctx: ResolveContext,
): string[] | null {
  const values = resolveStaticValues(expression, ctx);
  if (!values) return null;
  const strings: string[] = [];
  for (const value of values) {
    if (value === undefined || value === null || value === false) continue;
    if (typeof value !== "string") return null;
    strings.push(value);
  }
  return unique(strings);
}

function resolveBinary(
  expression: ts.BinaryExpression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  const op = expression.operatorToken.kind;
  if (
    op !== ts.SyntaxKind.EqualsEqualsEqualsToken &&
    op !== ts.SyntaxKind.EqualsEqualsToken &&
    op !== ts.SyntaxKind.ExclamationEqualsEqualsToken &&
    op !== ts.SyntaxKind.ExclamationEqualsToken
  ) {
    return null;
  }
  const left = resolveStaticValues(expression.left, ctx, new Set(seen));
  const right = resolveStaticValues(expression.right, ctx, new Set(seen));
  if (!left || !right) return null;
  const equal =
    op === ts.SyntaxKind.EqualsEqualsEqualsToken || op === ts.SyntaxKind.EqualsEqualsToken;
  const results: boolean[] = [];
  for (const l of left) {
    for (const r of right) {
      results.push(equal ? l === r : l !== r);
    }
  }
  return unique(results);
}

function lookupConst(identifier: ts.Identifier): ts.VariableDeclaration | null {
  let current: ts.Node | undefined = identifier;
  while (current) {
    const found = findConstInScope(current, identifier.text);
    if (found) return found;
    current = current.parent;
  }
  return findConstInScope(identifier.getSourceFile(), identifier.text);
}

function findConstInScope(scope: ts.Node, name: string): ts.VariableDeclaration | null {
  const statements = scopeStatements(scope);
  for (const statement of statements) {
    if (!ts.isVariableStatement(statement)) continue;
    if (!(statement.declarationList.flags & ts.NodeFlags.Const)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name) return declaration;
    }
  }
  return null;
}

function scopeStatements(scope: ts.Node): readonly ts.Node[] {
  if (ts.isSourceFile(scope) || ts.isBlock(scope) || ts.isModuleBlock(scope)) {
    return scope.statements;
  }
  if (ts.isFunctionLike(scope)) {
    const body = "body" in scope ? scope.body : undefined;
    if (body && ts.isBlock(body)) return body.statements;
  }
  return [];
}

export function resolveObjectStringValues(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen = new Set<ts.Node>(),
): string[] | null {
  const object = resolveObjectLiteral(expression, ctx, seen);
  if (!object) return null;
  const values: string[] = [];
  for (const property of object.properties) {
    if (ts.isShorthandPropertyAssignment(property) || ts.isSpreadAssignment(property)) return null;
    if (!ts.isPropertyAssignment(property)) return null;
    const resolved = resolveStaticStrings(property.initializer, ctx);
    if (!resolved) return null;
    values.push(...resolved);
  }
  return unique(values);
}

function resolveObjectLiteral(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): ts.ObjectLiteralExpression | null {
  if (seen.has(expression)) return null;
  seen.add(expression);
  if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) {
    return resolveObjectLiteral(expression.expression, ctx, seen);
  }
  if (ts.isObjectLiteralExpression(expression)) return expression;
  if (ts.isIdentifier(expression)) {
    const binding = lookupConst(expression);
    if (binding?.initializer) return resolveObjectLiteral(binding.initializer, ctx, seen);
  }
  void ctx;
  return null;
}

function resolveFromChecker(expression: ts.Expression, ctx: ResolveContext): StaticAtom[] | null {
  const checker = ctx.checker ?? ctx.ensureChecker?.();
  if (!checker) return null;
  ctx.checker = checker;
  try {
    if (ts.isIdentifier(expression) || ts.isPropertyAccessExpression(expression)) {
      unwrapAlias(
        checker,
        checker.getSymbolAtLocation(ts.isIdentifier(expression) ? expression : expression.name),
      );
    }
    return typeValues(checker, expression);
  } catch {
    return null;
  }
}

function typeValues(checker: ts.TypeChecker, node: ts.Node): StaticAtom[] | null {
  const type = checker.getTypeAtLocation(node);
  return valuesFromType(checker, type);
}

function valuesFromType(checker: ts.TypeChecker, type: ts.Type): StaticAtom[] | null {
  if (type.isUnion()) {
    const values: StaticAtom[] = [];
    for (const child of type.types) {
      const part = valuesFromType(checker, child);
      if (!part) return null;
      values.push(...part);
    }
    return unique(values);
  }
  if (type.flags & ts.TypeFlags.StringLiteral) {
    return [(type as ts.StringLiteralType).value];
  }
  if (type.flags & ts.TypeFlags.NumberLiteral) {
    return [(type as ts.NumberLiteralType).value];
  }
  if (type.flags & ts.TypeFlags.BooleanLiteral) {
    return [checker.typeToString(type) === "true"];
  }
  if (type.flags & ts.TypeFlags.Undefined) return [undefined];
  if (type.flags & ts.TypeFlags.Null) return [null];
  if (type.flags & ts.TypeFlags.Boolean) return [true, false];
  return null;
}

function unique<T>(values: T[]): T[] {
  const result: T[] = [];
  for (const value of values) {
    if (!result.some((item) => Object.is(item, value))) result.push(value);
    if (result.length > MAX_VALUES) return result;
  }
  return result;
}
