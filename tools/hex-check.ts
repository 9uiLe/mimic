import { relative, resolve } from "node:path";
import ts from "typescript";
import {
  type GuardrailAnalyzer,
  parseCached,
  readSourceCached,
  sourceFileFromAnalyzer,
} from "./ast-program";
import { ROOT } from "./paths";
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
    if (isTokensFile(rel, root)) continue;
    const source = await readSourceCached(file);
    issues.push(...scanRawHex(rel, source, analyzer, root));
  }
  return issues;
}

export function scanRawHex(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
  root = ROOT,
): HexIssue[] {
  if (isTokensFile(file, root)) return [];
  const sourceFile =
    (analyzer ? sourceFileFromAnalyzer(analyzer, file) : undefined) ?? parseCached(file, source);
  const ctx: ResolveContext = {
    sourceFile,
    checker: analyzer?.checker,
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
  if (name === "style") {
    if (collectStyleExpression(file, sourceFile, expression, ctx, issues, new Set())) return;
    issues.push({
      file,
      line: lineOf(sourceFile, attr),
      value: expression.getText(sourceFile),
      message: "raw hex color could not be statically resolved",
    });
    return;
  }
  const resolved = resolveColorCandidates(expression, ctx);
  if (resolved) {
    for (const value of resolved) {
      collectHexInText(
        file,
        sourceFile,
        value,
        expression.getStart(sourceFile),
        issues,
        isColorAttr(name) ? "style" : "attr",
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

function collectStyleExpression(
  file: string,
  sourceFile: ts.SourceFile,
  expression: ts.Expression,
  ctx: ResolveContext,
  issues: HexIssue[],
  seen: Set<ts.Node>,
): boolean {
  if (seen.has(expression)) return false;
  seen.add(expression);
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return collectStyleExpression(file, sourceFile, expression.expression, ctx, issues, seen);
  }
  if (
    expression.kind === ts.SyntaxKind.UndefinedKeyword ||
    expression.kind === ts.SyntaxKind.NullKeyword ||
    expression.kind === ts.SyntaxKind.FalseKeyword ||
    expression.kind === ts.SyntaxKind.TrueKeyword
  ) {
    return true;
  }
  if (
    ts.isIdentifier(expression) &&
    expression.text === "undefined" &&
    !lookupLexicalBinding(expression)
  ) {
    return true;
  }
  if (ts.isObjectLiteralExpression(expression)) {
    collectStyleObject(file, sourceFile, expression, ctx, issues);
    return true;
  }
  if (ts.isConditionalExpression(expression)) {
    const whenTrue = collectStyleExpression(
      file,
      sourceFile,
      expression.whenTrue,
      ctx,
      issues,
      new Set(seen),
    );
    const whenFalse = collectStyleExpression(
      file,
      sourceFile,
      expression.whenFalse,
      ctx,
      issues,
      new Set(seen),
    );
    return whenTrue && whenFalse;
  }
  if (ts.isBinaryExpression(expression)) {
    const operator = expression.operatorToken.kind;
    if (operator === ts.SyntaxKind.AmpersandAmpersandToken) {
      const right = collectStyleExpression(
        file,
        sourceFile,
        expression.right,
        ctx,
        issues,
        new Set(seen),
      );
      if (!right) return false;
      if (resolvesToStyleObject(expression.left, new Set())) {
        return collectStyleExpression(
          file,
          sourceFile,
          expression.left,
          ctx,
          issues,
          new Set(seen),
        );
      }
      return true;
    }
    if (
      operator === ts.SyntaxKind.BarBarToken ||
      operator === ts.SyntaxKind.QuestionQuestionToken
    ) {
      const left = collectStyleExpression(
        file,
        sourceFile,
        expression.left,
        ctx,
        issues,
        new Set(seen),
      );
      const right = collectStyleExpression(
        file,
        sourceFile,
        expression.right,
        ctx,
        issues,
        new Set(seen),
      );
      return left && right;
    }
  }
  if (ts.isIdentifier(expression)) {
    const binding = lookupConstBinding(expression);
    if (binding?.initializer) {
      return collectStyleExpression(file, sourceFile, binding.initializer, ctx, issues, seen);
    }
  }
  const resolved = resolveColorCandidates(expression, ctx);
  if (!resolved) return false;
  for (const value of resolved) {
    collectHexInText(file, sourceFile, value, expression.getStart(sourceFile), issues, "style");
  }
  return true;
}

function resolvesToStyleObject(expression: ts.Expression, seen: Set<ts.Node>): boolean {
  if (seen.has(expression)) return false;
  seen.add(expression);
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return resolvesToStyleObject(expression.expression, seen);
  }
  if (ts.isObjectLiteralExpression(expression)) return true;
  if (ts.isConditionalExpression(expression)) {
    return (
      resolvesToStyleObject(expression.whenTrue, seen) ||
      resolvesToStyleObject(expression.whenFalse, seen)
    );
  }
  if (
    ts.isBinaryExpression(expression) &&
    (expression.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
      expression.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
      expression.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken)
  ) {
    return (
      resolvesToStyleObject(expression.left, seen) || resolvesToStyleObject(expression.right, seen)
    );
  }
  if (ts.isIdentifier(expression)) {
    const binding = lookupConstBinding(expression);
    return Boolean(binding?.initializer && resolvesToStyleObject(binding.initializer, seen));
  }
  return false;
}

function collectStyleObject(
  file: string,
  sourceFile: ts.SourceFile,
  object: ts.ObjectLiteralExpression,
  ctx: ResolveContext,
  issues: HexIssue[],
): void {
  for (const property of object.properties) {
    if (ts.isSpreadAssignment(property)) {
      const resolved = resolveColorCandidates(property.expression, ctx);
      if (resolved) {
        for (const value of resolved) {
          collectHexInText(file, sourceFile, value, property.getStart(sourceFile), issues, "style");
        }
        continue;
      }
      issues.push({
        file,
        line: lineOf(sourceFile, property),
        value: property.getText(sourceFile),
        message: "raw hex color could not be statically resolved",
      });
      continue;
    }
    if (ts.isShorthandPropertyAssignment(property)) {
      if (!isColorStyleProperty(property.name.text)) continue;
      const resolved = resolveColorCandidates(property.name, ctx);
      if (resolved) {
        for (const value of resolved) {
          collectHexInText(file, sourceFile, value, property.getStart(sourceFile), issues, "style");
        }
        continue;
      }
      issues.push({
        file,
        line: lineOf(sourceFile, property),
        value: property.getText(sourceFile),
        message: "raw hex color could not be statically resolved",
      });
      continue;
    }
    if (!ts.isPropertyAssignment(property)) continue;
    const names = stylePropertyNames(property.name, ctx);
    if (!names) {
      issues.push({
        file,
        line: lineOf(sourceFile, property),
        value: property.getText(sourceFile),
        message: "raw hex color could not be statically resolved",
      });
      continue;
    }
    if (!names.some((name) => isColorStyleProperty(name))) continue;
    if (ts.isTemplateExpression(property.initializer)) {
      collectTemplateHexLiterals(file, sourceFile, property.initializer, issues);
    }
    const resolved =
      resolveColorStrings(property.initializer, ctx, emptyEnv()) ??
      resolveColorCandidates(property.initializer, ctx);
    if (resolved) {
      for (const value of resolved) {
        collectHexInText(file, sourceFile, value, property.getStart(sourceFile), issues, "style");
      }
      continue;
    }
    issues.push({
      file,
      line: lineOf(sourceFile, property),
      value: property.initializer.getText(sourceFile),
      message: "raw hex color could not be statically resolved",
    });
  }
}

const MAX_COLOR_VALUES = 16;
const MAX_COLOR_DEPTH = 8;

type ColorEnv = {
  fn?: ts.FunctionLikeDeclaration;
  parent?: ColorEnv;
  params: Map<string, { expression: ts.Expression; env: ColorEnv }>;
  depth: number;
  visiting: Set<ts.Node>;
};

function emptyEnv(): ColorEnv {
  return { params: new Map(), depth: 0, visiting: new Set() };
}

function resolveColorStrings(
  expression: ts.Expression,
  ctx: ResolveContext,
  env: ColorEnv,
  seen = new Set<ts.Node>(),
): string[] | null {
  if (env.depth > MAX_COLOR_DEPTH || seen.has(expression)) return null;
  seen.add(expression);
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return resolveColorStrings(expression.expression, ctx, env, seen);
  }
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return [expression.text];
  }
  if (ts.isNumericLiteral(expression)) return [expression.text];
  if (expression.kind === ts.SyntaxKind.TrueKeyword) return ["true"];
  if (expression.kind === ts.SyntaxKind.FalseKeyword) return ["false"];
  if (ts.isTemplateExpression(expression)) {
    return resolveTemplateStrings(expression, ctx, env, seen);
  }
  if (ts.isConditionalExpression(expression)) {
    const whenTrue = resolveColorStrings(expression.whenTrue, ctx, env, new Set(seen));
    const whenFalse = resolveColorStrings(expression.whenFalse, ctx, env, new Set(seen));
    if (!whenTrue || !whenFalse) return null;
    return capValues([...whenTrue, ...whenFalse]);
  }
  if (ts.isBinaryExpression(expression)) {
    return resolveBinaryColorStrings(expression, ctx, env, seen);
  }
  if (ts.isIdentifier(expression)) {
    const binding = lookupLexicalBinding(expression);
    if (!binding) return null;
    if (binding.kind === "parameter") {
      const owner = envForFunction(binding.fn, env);
      const bound = owner?.params.get(expression.text);
      if (!bound) return null;
      return resolveColorStrings(bound.expression, ctx, bound.env, new Set(seen));
    }
    if (binding.kind === "const" && binding.declaration.initializer) {
      return resolveColorStrings(
        binding.declaration.initializer,
        ctx,
        envForNode(binding.declaration, env),
        seen,
      );
    }
    return null;
  }
  if (ts.isCallExpression(expression) && ts.isIdentifier(expression.expression)) {
    return resolveHelperCallStrings(expression, ctx, env, seen);
  }
  if (ts.isPropertyAccessExpression(expression) || ts.isElementAccessExpression(expression)) {
    return resolveObjectPropertyColors(expression, ctx, seen);
  }
  return resolveStaticStrings(expression, ctx);
}

function resolveTemplateStrings(
  expression: ts.TemplateExpression,
  ctx: ResolveContext,
  env: ColorEnv,
  seen: Set<ts.Node>,
): string[] | null {
  let values = [expression.head.text];
  for (const span of expression.templateSpans) {
    const parts = resolveColorStrings(span.expression, ctx, env, new Set(seen));
    if (!parts) return null;
    const next: string[] = [];
    for (const prefix of values) {
      for (const part of parts) {
        next.push(`${prefix}${part}${span.literal.text}`);
        if (next.length > MAX_COLOR_VALUES) return null;
      }
    }
    values = next;
  }
  return values;
}

function resolveBinaryColorStrings(
  expression: ts.BinaryExpression,
  ctx: ResolveContext,
  env: ColorEnv,
  seen: Set<ts.Node>,
): string[] | null {
  const operator = expression.operatorToken.kind;
  if (operator === ts.SyntaxKind.PlusToken) {
    const left = resolveColorStrings(expression.left, ctx, env, new Set(seen));
    const right = resolveColorStrings(expression.right, ctx, env, new Set(seen));
    if (!left || !right) return null;
    const values: string[] = [];
    for (const a of left) {
      for (const b of right) {
        values.push(`${a}${b}`);
        if (values.length > MAX_COLOR_VALUES) return null;
      }
    }
    return values;
  }
  if (operator === ts.SyntaxKind.BarBarToken || operator === ts.SyntaxKind.QuestionQuestionToken) {
    const left = resolveColorStrings(expression.left, ctx, env, new Set(seen));
    const right = resolveColorStrings(expression.right, ctx, env, new Set(seen));
    if (!left || !right) return null;
    return capValues([...left, ...right]);
  }
  return null;
}

function resolveHelperCallStrings(
  call: ts.CallExpression,
  ctx: ResolveContext,
  env: ColorEnv,
  seen: Set<ts.Node>,
): string[] | null {
  if (!ts.isIdentifier(call.expression)) return null;
  const fn = findFunction(call.expression);
  if (!fn || env.visiting.has(fn) || env.depth >= MAX_COLOR_DEPTH) return null;
  const returned = singleReturnExpression(fn);
  if (!returned) return null;
  const params = new Map<string, { expression: ts.Expression; env: ColorEnv }>();
  for (const [index, parameter] of fn.parameters.entries()) {
    if (!ts.isIdentifier(parameter.name)) return null;
    const argument = call.arguments[index];
    if (!argument) return null;
    params.set(parameter.name.text, { expression: argument, env });
  }
  const nextEnv: ColorEnv = {
    fn,
    parent: env,
    params,
    depth: env.depth + 1,
    visiting: new Set(env.visiting).add(fn),
  };
  return resolveColorStrings(returned, ctx, nextEnv, new Set(seen));
}

function singleReturnExpression(fn: ts.FunctionLikeDeclaration): ts.Expression | null {
  if (!fn.body) return null;
  if (!ts.isBlock(fn.body)) return fn.body;
  const statements = fn.body.statements.filter((statement) => !ts.isEmptyStatement(statement));
  if (statements.length !== 1) return null;
  const only = statements[0];
  if (!only || !ts.isReturnStatement(only) || !only.expression) return null;
  return only.expression;
}

function collectTemplateHexLiterals(
  file: string,
  sourceFile: ts.SourceFile,
  expression: ts.TemplateExpression,
  issues: HexIssue[],
): void {
  collectHexInText(
    file,
    sourceFile,
    expression.head.text,
    expression.head.getStart(sourceFile),
    issues,
    "style",
  );
  for (const span of expression.templateSpans) {
    collectHexInText(
      file,
      sourceFile,
      span.literal.text,
      span.literal.getStart(sourceFile),
      issues,
      "style",
    );
  }
}

function capValues(values: string[]): string[] | null {
  const unique: string[] = [];
  for (const value of values) {
    if (!unique.includes(value)) unique.push(value);
    if (unique.length > MAX_COLOR_VALUES) return null;
  }
  return unique;
}

function resolveColorCandidates(expression: ts.Expression, ctx: ResolveContext): string[] | null {
  return (
    resolveStaticStrings(expression, ctx) ??
    resolveObjectStringValues(expression, ctx) ??
    resolveClosedColorValues(expression, ctx, new Set())
  );
}

function resolveClosedColorValues(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): string[] | null {
  if (seen.has(expression)) return null;
  seen.add(expression);
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return resolveClosedColorValues(expression.expression, ctx, seen);
  }
  if (ts.isConditionalExpression(expression)) {
    const whenTrue = resolveColorCandidates(expression.whenTrue, ctx);
    const whenFalse = resolveColorCandidates(expression.whenFalse, ctx);
    if (!whenTrue || !whenFalse) return null;
    return [...whenTrue, ...whenFalse];
  }
  if (ts.isIdentifier(expression)) {
    const binding = lookupConstBinding(expression);
    if (binding?.initializer) return resolveClosedColorValues(binding.initializer, ctx, seen);
    return null;
  }
  if (ts.isPropertyAccessExpression(expression) || ts.isElementAccessExpression(expression)) {
    return resolveObjectPropertyColors(expression, ctx, seen);
  }
  if (ts.isCallExpression(expression) && ts.isIdentifier(expression.expression)) {
    return resolveFunctionReturnColors(expression.expression, ctx, seen);
  }
  if (ts.isObjectLiteralExpression(expression)) {
    return resolveObjectStringValues(expression, ctx);
  }
  return null;
}

function resolveObjectPropertyColors(
  expression: ts.PropertyAccessExpression | ts.ElementAccessExpression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): string[] | null {
  const object = resolveObjectLiteral(expression.expression, ctx, seen);
  if (!object) return null;
  const keys = ts.isPropertyAccessExpression(expression)
    ? [expression.name.text]
    : resolveStaticStrings(expression.argumentExpression, ctx);
  const values: string[] = [];
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property)) return null;
    const name = propertyName(property.name);
    if (!name) return null;
    if (keys && !keys.includes(name)) continue;
    const resolved = resolveColorCandidates(property.initializer, ctx);
    if (!resolved) return null;
    values.push(...resolved);
  }
  return values.length ? values : null;
}

function resolveFunctionReturnColors(
  identifier: ts.Identifier,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): string[] | null {
  const fn = findFunction(identifier);
  if (!fn) return null;
  const returns: ts.Expression[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isReturnStatement(node) && node.expression) returns.push(node.expression);
    if (node !== fn && ts.isFunctionLike(node)) return;
    ts.forEachChild(node, visit);
  };
  if (fn.body && ts.isBlock(fn.body)) visit(fn.body);
  else if (fn.body) returns.push(fn.body as ts.Expression);
  if (!returns.length) return null;
  const values: string[] = [];
  for (const expression of returns) {
    const resolved =
      resolveStaticStrings(expression, ctx) ?? resolveClosedColorValues(expression, ctx, seen);
    if (!resolved) return null;
    values.push(...resolved);
  }
  return values;
}

function resolveObjectLiteral(
  expression: ts.Expression,
  ctx: ResolveContext,
  seen: Set<ts.Node>,
): ts.ObjectLiteralExpression | null {
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression)
  ) {
    return resolveObjectLiteral(expression.expression, ctx, seen);
  }
  if (ts.isObjectLiteralExpression(expression)) return expression;
  if (ts.isIdentifier(expression)) {
    const binding = lookupConstBinding(expression);
    if (binding?.initializer) return resolveObjectLiteral(binding.initializer, ctx, seen);
  }
  void ctx;
  return null;
}

type LexicalBinding =
  | { kind: "const"; declaration: ts.VariableDeclaration }
  | { kind: "function"; fn: ts.FunctionLikeDeclaration }
  | { kind: "parameter"; parameter: ts.ParameterDeclaration; fn: ts.FunctionLikeDeclaration }
  | { kind: "shadowed" };

function lookupConstBinding(identifier: ts.Identifier): ts.VariableDeclaration | null {
  const binding = lookupLexicalBinding(identifier);
  return binding?.kind === "const" ? binding.declaration : null;
}

function findFunction(identifier: ts.Identifier): ts.FunctionLikeDeclaration | null {
  const binding = lookupLexicalBinding(identifier);
  return binding?.kind === "function" ? binding.fn : null;
}

function lookupLexicalBinding(identifier: ts.Identifier): LexicalBinding | null {
  let current: ts.Node | undefined = identifier.parent;
  while (current) {
    const fn = asFunctionLikeDeclaration(current);
    if (fn) {
      for (const parameter of fn.parameters) {
        if (bindingNameHas(parameter.name, identifier.text)) {
          if (!ts.isIdentifier(parameter.name)) return { kind: "shadowed" };
          return { kind: "parameter", parameter, fn };
        }
      }
    }
    if (ts.isCatchClause(current) && current.variableDeclaration) {
      if (bindingNameHas(current.variableDeclaration.name, identifier.text)) {
        return { kind: "shadowed" };
      }
    }
    if (
      (ts.isForStatement(current) ||
        ts.isForInStatement(current) ||
        ts.isForOfStatement(current)) &&
      current.initializer &&
      ts.isVariableDeclarationList(current.initializer)
    ) {
      for (const declaration of current.initializer.declarations) {
        if (bindingNameHas(declaration.name, identifier.text)) return { kind: "shadowed" };
      }
    }
    const statements = scopeStatements(current);
    if (statements) {
      const found = bindingInStatements(statements, identifier.text);
      if (found) return found;
    }
    current = current.parent;
  }
  return null;
}

function scopeStatements(node: ts.Node): readonly ts.Statement[] | null {
  if (ts.isSourceFile(node) || ts.isBlock(node) || ts.isModuleBlock(node)) return node.statements;
  if (ts.isCaseClause(node) || ts.isDefaultClause(node)) return node.statements;
  if (ts.isCaseBlock(node)) return node.clauses.flatMap((clause) => [...clause.statements]);
  return null;
}

function bindingInStatements(
  statements: readonly ts.Statement[],
  name: string,
): LexicalBinding | null {
  let found: LexicalBinding | null = null;
  for (const statement of statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === name) {
      found = { kind: "function", fn: statement };
      continue;
    }
    if (ts.isImportDeclaration(statement) && importBinds(statement, name)) {
      return { kind: "shadowed" };
    }
    if (ts.isClassDeclaration(statement) && statement.name?.text === name) {
      return { kind: "shadowed" };
    }
    if (!ts.isVariableStatement(statement)) continue;
    const isConst = (statement.declarationList.flags & ts.NodeFlags.Const) !== 0;
    for (const declaration of statement.declarationList.declarations) {
      if (!bindingNameHas(declaration.name, name)) continue;
      if (!isConst || !ts.isIdentifier(declaration.name)) return { kind: "shadowed" };
      if (
        declaration.initializer &&
        (ts.isArrowFunction(declaration.initializer) ||
          ts.isFunctionExpression(declaration.initializer))
      ) {
        found = { kind: "function", fn: declaration.initializer };
        continue;
      }
      found = { kind: "const", declaration };
    }
  }
  return found;
}

function bindingNameHas(name: ts.BindingName, text: string): boolean {
  if (ts.isIdentifier(name)) return name.text === text;
  for (const element of name.elements) {
    if (ts.isBindingElement(element) && bindingNameHas(element.name, text)) return true;
  }
  return false;
}

function importBinds(statement: ts.ImportDeclaration, name: string): boolean {
  const clause = statement.importClause;
  if (!clause) return false;
  if (clause.name?.text === name) return true;
  const bindings = clause.namedBindings;
  if (!bindings) return false;
  if (ts.isNamespaceImport(bindings)) return bindings.name.text === name;
  return bindings.elements.some((element) => element.name.text === name);
}

function asFunctionLikeDeclaration(node: ts.Node): ts.FunctionLikeDeclaration | null {
  if (
    ts.isFunctionDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node)
  ) {
    return node;
  }
  return null;
}

function envForFunction(fn: ts.FunctionLikeDeclaration, env: ColorEnv): ColorEnv | null {
  let current: ColorEnv | undefined = env;
  while (current) {
    if (current.fn === fn) return current;
    current = current.parent;
  }
  return null;
}

function envForNode(node: ts.Node, env: ColorEnv): ColorEnv {
  let current: ColorEnv | undefined = env;
  while (current) {
    if (current.fn && isInside(node, current.fn)) return current;
    current = current.parent;
  }
  return emptyEnv();
}

function isInside(node: ts.Node, ancestor: ts.Node): boolean {
  let current: ts.Node | undefined = node;
  while (current) {
    if (current === ancestor) return true;
    current = current.parent;
  }
  return false;
}

function propertyName(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name))
    return name.text;
  return null;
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

export function isTokensFile(file: string, root = ROOT): boolean {
  const normalized = resolve(root, file);
  return normalized === resolve(root, "schema/tokens.ts");
}

const COLOR_STYLE_PROPERTIES = new Set([
  "color",
  "background",
  "backgroundColor",
  "border",
  "borderColor",
  "borderTop",
  "borderRight",
  "borderBottom",
  "borderLeft",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor",
  "outline",
  "outlineColor",
  "fill",
  "stroke",
  "boxShadow",
  "textShadow",
  "caretColor",
  "accentColor",
  "textDecorationColor",
  "columnRuleColor",
  "stopColor",
  "floodColor",
  "lightingColor",
]);

function isColorAttr(name: string): boolean {
  return /^(?:color|background|backgroundColor|borderColor|fill|stroke|outlineColor|accentColor)$/i.test(
    name,
  );
}

function isColorStyleProperty(name: string): boolean {
  if (name.startsWith("--")) return true;
  if (COLOR_STYLE_PROPERTIES.has(name)) return true;
  const camel = name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
  return COLOR_STYLE_PROPERTIES.has(camel);
}

function stylePropertyNames(name: ts.PropertyName, ctx: ResolveContext): string[] | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return [name.text];
  }
  if (ts.isComputedPropertyName(name)) {
    return resolveStaticStrings(name.expression, ctx);
  }
  return null;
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
