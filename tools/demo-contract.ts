import ts from "typescript";
import { parseSource } from "./ast-scan";

export type DemoContractIssue = { code: string; message: string };

export function checkDemoContract(fileName: string, source: string): DemoContractIssue[] {
  const issues: DemoContractIssue[] = [];
  const sourceFile = parseSource(fileName, source);
  const text = sourceFile.getFullText();

  if (!hasJsxAttr(sourceFile, "data-demo-id") || !hasJsxAttr(sourceFile, "data-demo-state")) {
    issues.push({
      code: "demo.attrs",
      message: `${fileName} must expose data-demo-id and data-demo-state`,
    });
  }

  if (!hasBeforeAfterState(sourceFile)) {
    issues.push({
      code: "demo.contract",
      message: `${fileName} must switch Before/After through state, props, or tab controls`,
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

  if (!text.includes("useState") && !hasBeforeAfterState(sourceFile)) {
    issues.push({
      code: "demo.contract",
      message: `${fileName} needs interactive Before/After state`,
    });
  }

  return issues;
}

function hasBeforeAfterState(sourceFile: ts.SourceFile): boolean {
  let hasBefore = false;
  let hasAfter = false;
  let hasToggle = false;
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (node.text === "before") hasBefore = true;
      if (node.text === "after") hasAfter = true;
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      if (node.expression.text === "useState") hasToggle = true;
    }
    if (ts.isJsxAttribute(node) && node.name.getText() === "data-demo-state") {
      hasToggle = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return hasBefore && hasAfter && hasToggle;
}

function hasInteractiveControl(sourceFile: ts.SourceFile): boolean {
  let found = false;
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText();
      if (tag === "button") found = true;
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
  const text = sourceFile.getFullText();
  return /Escape/.test(text) && (/focus\(/.test(text) || /autoFocus/.test(text));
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
