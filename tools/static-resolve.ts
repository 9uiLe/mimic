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
  if (ts.isIdentifier(expression) && expression.text === "undefined" && !lookupLocal(expression)) {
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
    const cond = resolveStaticValues(expression.condition, ctx, seen);
    if (!cond) return resolveFromChecker(expression, ctx);
    const values: StaticAtom[] = [];
    if (cond.some((value) => Boolean(value))) {
      const whenTrue = resolveStaticValues(expression.whenTrue, ctx, new Set(seen));
      if (!whenTrue) return resolveFromChecker(expression, ctx);
      values.push(...whenTrue);
    }
    if (cond.some((value) => !value)) {
      const whenFalse = resolveStaticValues(expression.whenFalse, ctx, new Set(seen));
      if (!whenFalse) return resolveFromChecker(expression, ctx);
      values.push(...whenFalse);
    }
    return unique(values);
  }

  if (ts.isBinaryExpression(expression)) {
    const resolved = resolveBinary(expression, ctx, seen);
    if (resolved) return resolved;
  }

  if (ts.isIdentifier(expression) || ts.isPropertyAccessExpression(expression)) {
    const local = resolveLocalSymbol(expression, ctx, seen);
    if (local) return local;
  }

  if (ts.isElementAccessExpression(expression)) {
    const fromElement = resolveElementAccess(expression, ctx, seen);
    if (fromElement) return fromElement;
  }

  if (ts.isArrayLiteralExpression(expression) === false && ts.isCallExpression(expression)) {
    const fromCall = resolveCall(expression, ctx, seen);
    if (fromCall) return fromCall;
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

function resolveLocalSymbol(
  expression: ts.Identifier | ts.PropertyAccessExpression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  const declaration = lookupLocal(expression);
  if (!declaration) return null;
  if (ts.isVariableDeclaration(declaration) && declaration.initializer) {
    return resolveStaticValues(declaration.initializer, ctx, seen);
  }
  if (ts.isBindingElement(declaration)) {
    const fromState = valuesFromUseStateBinding(declaration, ctx, seen);
    if (fromState) return fromState;
    const fromParam = valuesFromDestructuredParam(declaration, ctx, seen);
    if (fromParam) return fromParam;
    return valuesFromTypeNode(declaration, ctx, seen);
  }
  if (ts.isParameter(declaration)) {
    return valuesFromTypeNode(declaration, ctx, seen);
  }
  if (ts.isTypeAliasDeclaration(declaration)) {
    return valuesFromTypeNode(declaration, ctx, seen);
  }
  return null;
}

function lookupLocal(
  expression: ts.Identifier | ts.PropertyAccessExpression,
): ts.Declaration | null {
  const name = ts.isIdentifier(expression) ? expression.text : expression.name.text;
  let current: ts.Node | undefined = expression;
  while (current) {
    const found = findDeclInScope(current, name);
    if (found) return found;
    current = current.parent;
  }
  return findDeclInScope(expression.getSourceFile(), name);
}

function findDeclInScope(scope: ts.Node, name: string): ts.Declaration | null {
  const statements = scopeStatements(scope);
  for (const statement of statements) {
    const found = findDeclInNode(statement, name);
    if (found) return found;
  }
  if (ts.isFunctionLike(scope)) {
    for (const param of scope.parameters) {
      if (ts.isIdentifier(param.name) && param.name.text === name) return param;
      const bound = bindingName(param.name, name);
      if (bound) return bound;
    }
  }
  return null;
}

function bindingName(name: ts.BindingName, target: string): ts.BindingElement | null {
  if (!ts.isObjectBindingPattern(name) && !ts.isArrayBindingPattern(name)) return null;
  for (const element of name.elements) {
    if (
      ts.isBindingElement(element) &&
      ts.isIdentifier(element.name) &&
      element.name.text === target
    ) {
      return element;
    }
  }
  return null;
}

function scopeStatements(scope: ts.Node): readonly ts.Node[] {
  if (ts.isSourceFile(scope) || ts.isBlock(scope) || ts.isModuleBlock(scope))
    return scope.statements;
  if (ts.isFunctionLike(scope) && "body" in scope && scope.body && ts.isBlock(scope.body)) {
    return scope.body.statements;
  }
  return [];
}

function findDeclInNode(node: ts.Node, name: string): ts.Declaration | null {
  if (ts.isVariableStatement(node)) {
    for (const declaration of node.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name) return declaration;
      if (
        ts.isArrayBindingPattern(declaration.name) ||
        ts.isObjectBindingPattern(declaration.name)
      ) {
        for (const element of declaration.name.elements) {
          if (
            ts.isBindingElement(element) &&
            ts.isIdentifier(element.name) &&
            element.name.text === name
          ) {
            return element;
          }
        }
      }
    }
  }
  if (ts.isTypeAliasDeclaration(node) && node.name.text === name) return node;
  if (ts.isFunctionDeclaration(node) && node.name?.text === name) return node;
  return null;
}

function valuesFromTypeNode(
  declaration: ts.ParameterDeclaration | ts.BindingElement | ts.TypeAliasDeclaration,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  const typeNode = ts.isBindingElement(declaration) ? undefined : declaration.type;
  if (!typeNode) return resolveFromCheckerName(declaration, ctx);
  return literalUnionValues(typeNode, ctx, seen);
}

function literalUnionValues(
  typeNode: ts.TypeNode,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  if (ts.isLiteralTypeNode(typeNode)) {
    if (typeNode.literal.kind === ts.SyntaxKind.NullKeyword) return [null];
    if (ts.isStringLiteral(typeNode.literal) || ts.isNumericLiteral(typeNode.literal)) {
      return [
        ts.isStringLiteral(typeNode.literal)
          ? typeNode.literal.text
          : Number(typeNode.literal.text),
      ];
    }
    if (typeNode.literal.kind === ts.SyntaxKind.TrueKeyword) return [true];
    if (typeNode.literal.kind === ts.SyntaxKind.FalseKeyword) return [false];
  }
  if (ts.isUnionTypeNode(typeNode)) {
    const values: StaticAtom[] = [];
    for (const child of typeNode.types) {
      const part = literalUnionValues(child, ctx, seen);
      if (!part) return null;
      values.push(...part);
    }
    return unique(values);
  }
  if (ts.isTypeReferenceNode(typeNode) && ts.isIdentifier(typeNode.typeName)) {
    const alias = lookupLocal(typeNode.typeName);
    if (alias && ts.isTypeAliasDeclaration(alias)) {
      return literalUnionValues(alias.type, ctx, seen);
    }
  }
  if (typeNode.kind === ts.SyntaxKind.BooleanKeyword) return [true, false];
  if (typeNode.kind === ts.SyntaxKind.UndefinedKeyword) return [undefined];
  return null;
}

function valuesFromDestructuredParam(
  declaration: ts.BindingElement,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  const pattern = declaration.parent;
  if (!ts.isObjectBindingPattern(pattern)) return null;
  const param = pattern.parent;
  if (!ts.isParameter(param) || !param.type || !ts.isTypeLiteralNode(param.type)) return null;
  const propName = (declaration.propertyName ?? declaration.name).getText();
  for (const member of param.type.members) {
    if (!ts.isPropertySignature(member) || !member.type) continue;
    if (member.name.getText() !== propName) continue;
    return literalUnionValues(member.type, ctx, seen);
  }
  return null;
}

function valuesFromUseStateBinding(
  declaration: ts.BindingElement,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  const pattern = declaration.parent;
  if (!ts.isArrayBindingPattern(pattern)) return null;
  const variable = pattern.parent;
  if (!ts.isVariableDeclaration(variable) || !variable.initializer) return null;
  const init = variable.initializer;
  if (!ts.isCallExpression(init)) return null;
  const callee = init.expression;
  const calleeName = ts.isIdentifier(callee)
    ? callee.text
    : ts.isPropertyAccessExpression(callee)
      ? callee.name.text
      : "";
  if (calleeName !== "useState") return null;
  if (pattern.elements[0] !== declaration) return null;
  const typeArg = init.typeArguments?.[0];
  if (typeArg) return literalUnionValues(typeArg, ctx, seen);
  const first = init.arguments[0];
  if (!first) return null;
  const initial = resolveStaticValues(first, ctx, seen);
  if (!initial) return [true, false];
  if (initial.every((value) => typeof value === "boolean")) return [true, false];
  return initial;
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
    if (!ts.isPropertyAssignment(property)) return null;
    const resolved = resolveStaticStrings(property.initializer, ctx);
    if (!resolved) return null;
    values.push(...resolved);
  }
  return unique(values);
}

function resolveElementAccess(
  expression: ts.ElementAccessExpression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  const object = resolveObjectLiteral(expression.expression, ctx, seen);
  if (!object) return null;
  const keys = expression.argumentExpression
    ? resolveStaticValues(expression.argumentExpression, ctx, new Set(seen))
    : null;
  const values: StaticAtom[] = [];
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property)) return null;
    const name = propertyName(property.name);
    if (name === null) return null;
    if (keys && !keys.some((key) => String(key) === name)) continue;
    const resolved = resolveStaticValues(property.initializer, ctx, new Set(seen));
    if (!resolved) return null;
    values.push(...resolved);
  }
  return values.length
    ? unique(values)
    : resolveObjectStringValues(expression.expression, ctx, seen);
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
    const declaration = lookupLocal(expression);
    if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
      return resolveObjectLiteral(declaration.initializer, ctx, seen);
    }
  }
  return null;
}

function propertyName(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name))
    return name.text;
  return null;
}

function resolveCall(
  expression: ts.CallExpression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): StaticAtom[] | null {
  void expression;
  void ctx;
  void seen;
  return null;
}

function resolveFromChecker(expression: ts.Expression, ctx: ResolveContext): StaticAtom[] | null {
  const checker = ctx.checker;
  if (!checker) return null;
  if (ts.isIdentifier(expression) || ts.isPropertyAccessExpression(expression)) {
    const symbol = unwrapAlias(
      checker,
      checker.getSymbolAtLocation(ts.isIdentifier(expression) ? expression : expression.name),
    );
    if (!symbol) return typeValues(checker, expression);
    const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
    if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
      const nested = resolveStaticValues(declaration.initializer, ctx);
      if (nested) return nested;
    }
    if (declaration && (ts.isParameter(declaration) || ts.isBindingElement(declaration))) {
      const fromType = valuesFromTypeNode(declaration, ctx, new Set());
      if (fromType) return fromType;
    }
    if (symbol.flags & ts.SymbolFlags.Alias) {
      const aliased = checker.getAliasedSymbol(symbol);
      const aliasedDecl = aliased.valueDeclaration ?? aliased.declarations?.[0];
      if (aliasedDecl && ts.isVariableDeclaration(aliasedDecl) && aliasedDecl.initializer) {
        return resolveStaticValues(aliasedDecl.initializer, {
          sourceFile: aliasedDecl.getSourceFile(),
          checker,
        });
      }
    }
  }
  try {
    return typeValues(checker, expression);
  } catch {
    return null;
  }
}

function resolveFromCheckerName(
  declaration: ts.Declaration,
  ctx: ResolveContext,
): StaticAtom[] | null {
  if (!ctx.checker) return null;
  try {
    return typeValues(ctx.checker, declaration);
  } catch {
    return null;
  }
}

function typeValues(checker: ts.TypeChecker, node: ts.Node): StaticAtom[] | null {
  const type = checker.getTypeAtLocation(node);
  return valuesFromType(type);
}

function valuesFromType(type: ts.Type): StaticAtom[] | null {
  if (type.isUnion()) {
    const values: StaticAtom[] = [];
    for (const child of type.types) {
      const part = valuesFromType(child);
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
    return [checkerBoolean(type)];
  }
  if (type.flags & ts.TypeFlags.Undefined) return [undefined];
  if (type.flags & ts.TypeFlags.Null) return [null];
  if (type.flags & ts.TypeFlags.Boolean) return [true, false];
  return null;
}

function checkerBoolean(type: ts.Type): boolean {
  return (type as ts.Type & { intrinsicName?: string }).intrinsicName === "true";
}

function unique<T>(values: T[]): T[] {
  const result: T[] = [];
  for (const value of values) {
    if (!result.some((item) => Object.is(item, value))) result.push(value);
    if (result.length > MAX_VALUES) return result;
  }
  return result;
}
