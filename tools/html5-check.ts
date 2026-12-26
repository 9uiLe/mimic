import { relative } from "node:path";
import ts from "typescript";
import {
  type GuardrailAnalyzer,
  parseCached,
  readSourceCached,
  sourceFileFromAnalyzer,
} from "./ast-program";

export type Html5Issue = {
  file: string;
  line: number;
  message: string;
};

const DL_CHILDREN = new Set(["dt", "dd", "div", "script", "template"]);
const DL_DIV_CHILDREN = new Set(["dt", "dd", "script", "template"]);
const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

export async function checkHtml5Structure(
  root: string,
  files: string[],
  analyzer?: GuardrailAnalyzer,
): Promise<Html5Issue[]> {
  const issues: Html5Issue[] = [];
  for (const file of files) {
    const rel = relative(root, file);
    const source = await readSourceCached(file);
    if (!source.includes("<dl") && !source.includes("<dt") && !source.includes("<dd")) continue;
    if (file.endsWith(".astro")) issues.push(...scanAstroHtml5(rel, source));
    else if (file.endsWith(".tsx") || file.endsWith(".jsx"))
      issues.push(...scanTsxHtml5(rel, source, analyzer));
  }
  return issues;
}

export function scanTsxHtml5(
  file: string,
  source: string,
  analyzer?: GuardrailAnalyzer,
): Html5Issue[] {
  const sourceFile =
    (analyzer ? sourceFileFromAnalyzer(analyzer, file) : undefined) ?? parseCached(file, source);
  const issues: Html5Issue[] = [];
  const visit = (node: ts.Node, ancestors: string[]) => {
    const tag = jsxTagName(node, sourceFile);
    if (tag) {
      const parent = ancestors[ancestors.length - 1];
      const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
      if (parent === "dl" && !DL_CHILDREN.has(tag)) {
        issues.push({
          file,
          line,
          message: `<${tag}> is not allowed as a direct child of <dl>`,
        });
      }
      if (
        parent === "div" &&
        ancestors[ancestors.length - 2] === "dl" &&
        !DL_DIV_CHILDREN.has(tag)
      ) {
        issues.push({
          file,
          line,
          message: `<${tag}> is not allowed inside a <div> grouping of <dl>`,
        });
      }
      if ((tag === "dt" || tag === "dd") && parent && parent !== "dl" && parent !== "div") {
        issues.push({
          file,
          line,
          message: `<${tag}> must be nested in <dl> or a <div> grouping inside <dl>`,
        });
      }
      if (tag === "dl" && ancestors.includes("dl") && parent !== "dd" && parent !== "div") {
        issues.push({
          file,
          line,
          message: "<dl> cannot be nested except inside <dd> or a <div> grouping",
        });
      }
      const next = [...ancestors, tag];
      ts.forEachChild(node, (child) => visit(child, next));
      return;
    }
    ts.forEachChild(node, (child) => visit(child, ancestors));
  };
  visit(sourceFile, []);
  return issues;
}

export function scanAstroHtml5(file: string, source: string): Html5Issue[] {
  const issues: Html5Issue[] = [];
  const template = stripAstroFrontmatter(stripHtmlComments(source));
  const stack: Array<{ tag: string; line: number }> = [];
  const tagPattern = /<\/?([A-Za-z][\w:-]*)\b[^>]*\/?>/g;
  for (const match of template.text.matchAll(tagPattern)) {
    const raw = match[0];
    const tag = (match[1] ?? "").toLowerCase();
    if (!tag || tag.includes("-") || /^[A-Z]/.test(match[1] ?? "")) continue;
    const line = template.offset + template.text.slice(0, match.index ?? 0).split("\n").length;
    const closing = raw.startsWith("</");
    const selfClosing = raw.endsWith("/>") || VOID_TAGS.has(tag);
    if (closing) {
      while (stack.length) {
        const top = stack.pop();
        if (top?.tag === tag) break;
      }
      continue;
    }
    const parent = stack[stack.length - 1]?.tag;
    const grandparent = stack[stack.length - 2]?.tag;
    if (parent === "dl" && !DL_CHILDREN.has(tag)) {
      issues.push({
        file,
        line,
        message: `<${tag}> is not allowed as a direct child of <dl>`,
      });
    }
    if (parent === "div" && grandparent === "dl" && !DL_DIV_CHILDREN.has(tag)) {
      issues.push({
        file,
        line,
        message: `<${tag}> is not allowed inside a <div> grouping of <dl>`,
      });
    }
    if ((tag === "dt" || tag === "dd") && parent && parent !== "dl" && parent !== "div") {
      issues.push({
        file,
        line,
        message: `<${tag}> must be nested in <dl> or a <div> grouping inside <dl>`,
      });
    }
    if (
      tag === "dl" &&
      stack.some((item) => item.tag === "dl") &&
      parent !== "dd" &&
      parent !== "div"
    ) {
      issues.push({
        file,
        line,
        message: "<dl> cannot be nested except inside <dd> or a <div> grouping",
      });
    }
    if (!selfClosing) stack.push({ tag, line });
  }
  return issues;
}

function stripHtmlComments(source: string): string {
  return source.replace(/<!--[\s\S]*?-->/g, (block) => block.replace(/[^\n]/g, " "));
}

function jsxTagName(node: ts.Node, sourceFile: ts.SourceFile): string | null {
  if (ts.isJsxElement(node)) return htmlTagName(node.openingElement.tagName, sourceFile);
  if (ts.isJsxSelfClosingElement(node)) return htmlTagName(node.tagName, sourceFile);
  return null;
}

function htmlTagName(name: ts.JsxTagNameExpression, sourceFile: ts.SourceFile): string | null {
  if (!ts.isIdentifier(name)) return null;
  const text = name.getText(sourceFile);
  if (!text || text[0] !== text[0]?.toLowerCase()) return null;
  return text.toLowerCase();
}

function stripAstroFrontmatter(source: string): { text: string; offset: number } {
  if (!source.startsWith("---")) return { text: source, offset: 1 };
  const end = source.indexOf("\n---", 3);
  if (end < 0) return { text: source, offset: 1 };
  const after = end + 4;
  return { text: source.slice(after), offset: source.slice(0, after).split("\n").length };
}
