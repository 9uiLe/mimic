import ts from "typescript";
import { parseSource } from "./ast-scan";

export type DemoContractIssue = { code: string; message: string };

export function checkDemoContract(fileName: string, source: string): DemoContractIssue[] {
  const issues: DemoContractIssue[] = [];
  const sourceFile = parseSource(fileName, source);

  const hasRootAttrs =
    (hasJsxAttr(sourceFile, "data-demo-id") && hasJsxAttr(sourceFile, "data-demo-state")) ||
    (hasJsxAttr(sourceFile, "demoId") && hasJsxAttr(sourceFile, "state"));
  if (!hasRootAttrs) {
    issues.push({
      code: "demo.attrs",
      message: `${fileName} must expose data-demo-id and data-demo-state`,
    });
  }

  if (!hasInteractiveState(sourceFile)) {
    issues.push({
      code: "demo.contract",
      message: `${fileName} must expose interactive state through hooks and event handlers`,
    });
  }

  if (!hasInteractiveControl(sourceFile)) {
    issues.push({
      code: "demo.keyboard",
      message: `${fileName} must be keyboard operable`,
    });
  }

  if (hasDialog(sourceFile) && !hasEscapeDismissal(sourceFile)) {
    issues.push({
      code: "demo.dialog",
      message: `${fileName} role=dialog must dismiss on Escape and move focus`,
    });
  }

  return issues;
}

function hasInteractiveState(sourceFile: ts.SourceFile): boolean {
  let hasStateHook = false;
  let hasHandlerUpdate = false;
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      if (node.expression.text === "useState" || node.expression.text === "useReducer") {
        hasStateHook = true;
      }
    }
    if (isEventHandler(node) && handlerUpdatesState(node)) {
      hasHandlerUpdate = true;
    }
    if (
      ts.isJsxAttribute(node) &&
      node.name.getText() === "onChange" &&
      node.initializer &&
      ts.isJsxExpression(node.initializer) &&
      node.initializer.expression &&
      ts.isIdentifier(node.initializer.expression) &&
      /^set[A-Z]/.test(node.initializer.expression.text)
    ) {
      hasHandlerUpdate = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return hasStateHook && hasHandlerUpdate;
}

function isEventHandler(node: ts.Node): node is ts.JsxAttribute {
  return ts.isJsxAttribute(node) && /^on[A-Z]/.test(node.name.getText());
}

function handlerUpdatesState(attr: ts.JsxAttribute): boolean {
  if (!attr.initializer || !ts.isJsxExpression(attr.initializer) || !attr.initializer.expression) {
    return false;
  }
  let found = false;
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const setsState =
        (ts.isIdentifier(callee) && /^set[A-Z]/.test(callee.text)) ||
        (ts.isPropertyAccessExpression(callee) && callee.name.text === "dispatch");
      if (setsState) found = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(attr.initializer.expression);
  return found;
}

function hasInteractiveControl(sourceFile: ts.SourceFile): boolean {
  let found = false;
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText();
      if (tag === "button" || tag === "input" || tag === "select" || tag === "textarea")
        found = true;
      if (
        tag === "Content.Segmented" ||
        tag === "Content.Switch" ||
        tag === "Content.Slider" ||
        tag === "Surface.Button" ||
        tag === "Surface.PrimaryButton" ||
        tag === "Surface.Input"
      ) {
        found = true;
      }
      const role = node.attributes.properties.find(
        (prop) => ts.isJsxAttribute(prop) && prop.name.getText() === "role",
      );
      if (
        role &&
        ts.isJsxAttribute(role) &&
        role.initializer &&
        ts.isStringLiteral(role.initializer) &&
        role.initializer.text === "tab"
      ) {
        found = true;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return found;
}

function hasDialog(sourceFile: ts.SourceFile): boolean {
  let found = false;
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && node.name.getText() === "role") {
      if (
        node.initializer &&
        ts.isStringLiteral(node.initializer) &&
        node.initializer.text === "dialog"
      ) {
        found = true;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return found;
}

function hasEscapeDismissal(sourceFile: ts.SourceFile): boolean {
  let hasEscape = false;
  let hasFocus = false;
  const visit = (node: ts.Node) => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      node.text === "Escape"
    ) {
      hasEscape = true;
    }
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "focus"
    ) {
      hasFocus = true;
    }
    if (ts.isJsxAttribute(node) && node.name.getText() === "autoFocus") {
      hasFocus = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return hasEscape && hasFocus;
}

function hasJsxAttr(sourceFile: ts.SourceFile, name: string): boolean {
  let found = false;
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && node.name.getText() === name) found = true;
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return found;
}
