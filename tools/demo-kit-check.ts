import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import ts from "typescript";
import {
  DEMO_COMPONENTS,
  isDemoComponentName,
  KIND_NAMESPACE,
  NAMESPACE_KIND,
} from "../schema/components";
import { isCouplingLevel } from "../schema/crap";
import { ROOT } from "./paths";

export type DemoKitIssue = { code: string; file: string; line?: number; message: string };

const KIT_CALL_RE = /<(Layout|Inset|Surface|Content)\.([A-Z][A-Za-z0-9]*)\b([^<>]*?)\/?>/g;
const SPACING_STYLE_RE =
  /\b(padding|margin|gap|rowGap|columnGap|paddingTop|paddingRight|paddingBottom|paddingLeft|marginTop|marginRight|marginBottom|marginLeft|paddingBlock|paddingInline|marginBlock|marginInline)\b/;

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

async function listDemoFiles(root: string): Promise<string[]> {
  const themes = join(root, "content/themes");
  const out: string[] = [];
  for (const theme of await readdir(themes)) {
    const dir = join(themes, theme, "demos");
    try {
      for (const file of await readdir(dir)) {
        if (file.endsWith(".tsx")) out.push(join(dir, file));
      }
    } catch {
      // skip
    }
  }
  return out;
}

export function scanDemoKitSource(rel: string, source: string): DemoKitIssue[] {
  const issues: DemoKitIssue[] = [];

  if (
    /className="segmented"|className="toggle"|<p className="demo-note"|<p className="demo-measure"/.test(
      source,
    )
  ) {
    issues.push({
      code: "demo.kit.inline-primitive",
      file: rel,
      message: `${rel} still inlines a kit primitive (segmented/toggle/note/measure).`,
    });
  }

  if (
    !/from ["']\.\.\/\.\.\/\.\.\/demo-kit["']/.test(source) &&
    /data-demo-id|Layout\.DemoRoot/.test(source)
  ) {
    issues.push({
      code: "demo.kit.import",
      file: rel,
      message: `${rel} must import spacing-bearing primitives from the demo kit.`,
    });
  }

  for (const match of source.matchAll(KIT_CALL_RE)) {
    const ns = match[1] ?? "";
    const name = match[2] ?? "";
    const attrs = match[3] ?? "";
    const line = lineAt(source, match.index ?? 0);
    if (!isDemoComponentName(name)) {
      issues.push({
        code: "demo.kit.unknown",
        file: rel,
        line,
        message: `<${ns}.${name}> is not registered in schema/components.ts DEMO_COMPONENTS.`,
      });
      continue;
    }
    const contract = DEMO_COMPONENTS[name];
    if (contract.kind !== NAMESPACE_KIND[ns]) {
      issues.push({
        code: "demo.kit.kind",
        file: rel,
        line,
        message: `<${ns}.${name}> must be called via ${KIND_NAMESPACE[contract.kind]}.${name}.`,
      });
    }
    for (const prop of ["class", "className", "data-inset", "data-coupling"]) {
      if (new RegExp(`(?:^|\\s)${prop}(?:\\s*=|\\s|$)`).test(attrs)) {
        issues.push({
          code: "demo.kit.forbidden-prop",
          file: rel,
          line,
          message: `<${ns}.${name}> must not receive "${prop}" from caller.`,
        });
      }
    }
    const styleMatch = /\bstyle\s*=\s*(\{\{[\s\S]*?\}\}|["'][^"']*["'])/.exec(attrs);
    if (
      styleMatch?.[1] &&
      SPACING_STYLE_RE.test(styleMatch[1]) &&
      !/marginInline:/.test(styleMatch[1])
    ) {
      issues.push({
        code: "demo.kit.spacing-style",
        file: rel,
        line,
        message: `<${ns}.${name}> must not receive spacing via style.`,
      });
    }
    const gapMatch = /(?:^|\s)gap\s*=\s*(?:["']([^"']+)["']|\{([^}]+)\})/.exec(attrs);
    if (contract.gap === "caller") {
      if (gapMatch?.[1] && !isCouplingLevel(gapMatch[1])) {
        issues.push({
          code: "demo.kit.gap-invalid",
          file: rel,
          line,
          message: `<${ns}.${name}> has invalid gap="${gapMatch[1]}".`,
        });
      }
    } else if (
      gapMatch &&
      !(name === "DemoRoot" && (!gapMatch[1] || isCouplingLevel(gapMatch[1])))
    ) {
      if (name !== "DemoRoot") {
        issues.push({
          code: "demo.kit.gap-forbidden",
          file: rel,
          line,
          message: `<${ns}.${name}> must not receive "gap" (contract gap="${contract.gap}").`,
        });
      }
    }
  }

  const sf = ts.createSourceFile(rel, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && node.name.getText() === "style") {
      const text = node.getText();
      if (SPACING_STYLE_RE.test(text) && !hasSpacingExemptAncestor(node)) {
        issues.push({
          code: "demo.kit.inline-spacing",
          file: rel,
          line: lineAt(source, node.getStart()),
          message: `${rel} has inline spacing style outside data-spacing-exempt.`,
        });
      }
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText();
      if (!/^(Layout|Inset|Surface|Content)\./.test(tag)) {
        for (const attr of node.attributes.properties) {
          if (!ts.isJsxAttribute(attr)) continue;
          const name = attr.name.getText();
          if (name === "data-inset" || name === "data-coupling") {
            issues.push({
              code: "demo.kit.raw-spacing-attr",
              file: rel,
              line: lineAt(source, attr.getStart()),
              message: `${rel} sets ${name} outside the demo kit; use Layout/Inset/Surface/Content.`,
            });
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  return issues;
}

function hasSpacingExemptAncestor(node: ts.Node): boolean {
  let current: ts.Node | undefined = node;
  while (current) {
    if (ts.isJsxElement(current) || ts.isJsxSelfClosingElement(current)) {
      const opening = ts.isJsxElement(current) ? current.openingElement : current;
      for (const attr of opening.attributes.properties) {
        if (ts.isJsxAttribute(attr) && attr.name.getText() === "data-spacing-exempt") return true;
      }
    }
    current = current.parent;
  }
  return false;
}

export async function checkDemoKit(root = ROOT): Promise<DemoKitIssue[]> {
  const issues: DemoKitIssue[] = [];
  for (const file of await listDemoFiles(root)) {
    const source = await readFile(file, "utf8");
    issues.push(...scanDemoKitSource(relative(root, file), source));
  }

  // Kit implementations must match schema ownership.
  const kitDir = join(root, "content/demo-kit");
  for (const file of ["layout.tsx", "inset.tsx", "surface.tsx", "content.tsx"]) {
    const source = await readFile(join(kitDir, file), "utf8");
    for (const [name, contract] of Object.entries(DEMO_COMPONENTS)) {
      if (!source.includes(`data-component="${name}"`) && file !== "layout.tsx") {
        // layout file owns DemoRoot/Stack/Row/Grid only
      }
      if (source.includes(`data-component="${name}"`)) {
        if (!source.includes(`data-kind="${contract.kind}"`)) {
          issues.push({
            code: "demo.kit.impl-kind",
            file: `content/demo-kit/${file}`,
            message: `${name} must emit data-kind="${contract.kind}".`,
          });
        }
        if (
          (contract.kind === "layout" || contract.kind === "content") &&
          new RegExp(`data-component="${name}"[\\s\\S]{0,200}data-inset=`).test(source)
        ) {
          issues.push({
            code: "demo.kit.impl-inset",
            file: `content/demo-kit/${file}`,
            message: `${contract.kind} component ${name} must not own padding.`,
          });
        }
      }
    }
  }

  issues.push(...(await checkDemoCssOwnership(root)));
  return issues;
}

async function checkDemoCssOwnership(root: string): Promise<DemoKitIssue[]> {
  const issues: DemoKitIssue[] = [];
  const themes = join(root, "content/themes");
  for (const theme of await readdir(themes)) {
    const cssPath = join(themes, theme, "styles.css");
    let css = "";
    try {
      css = await readFile(cssPath, "utf8");
    } catch {
      continue;
    }
    const demoDir = join(themes, theme, "demos");
    let demoSource = "";
    try {
      for (const file of await readdir(demoDir)) {
        if (file.endsWith(".tsx")) demoSource += `\n${await readFile(join(demoDir, file), "utf8")}`;
      }
    } catch {
      // no demos
    }
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const ruleRe = /([^{}]+)\{([^{}]+)\}/g;
    for (const match of stripped.matchAll(ruleRe)) {
      const selector = (match[1] ?? "").trim();
      const body = match[2] ?? "";
      if (selector.startsWith("@")) continue;
      const decls = [
        ...body.matchAll(
          /(?:^|;)\s*(padding(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|gap|row-gap|column-gap)\s*:\s*([^;}{]+)/gi,
        ),
      ];
      if (decls.length === 0) continue;
      const themeExempt =
        demoSource.includes('data-spacing-exempt="preview-demo"') &&
        !/<Layout\.DemoRoot\b(?![^>]*data-spacing-exempt="preview-demo")/.test(demoSource);
      const exemptOnly = themeExempt || selectorTargetsExemptOnly(selector, demoSource);
      for (const decl of decls) {
        const property = decl[1] ?? "";
        const value = (decl[2] ?? "").trim();
        if (
          /^(?:margin|padding)/i.test(property) &&
          /^(?:0|auto)(?:\s+(?:0|auto))*$/i.test(value)
        ) {
          continue;
        }
        if (exemptOnly) continue;
        issues.push({
          code: "demo.css.spacing",
          file: relative(root, cssPath),
          message: `${relative(root, cssPath)} declares ${property} on ${selector.replace(/\s+/g, " ")} outside data-spacing-exempt.`,
        });
      }
    }
  }
  return issues;
}

function selectorTargetsExemptOnly(selector: string, demoSource: string): boolean {
  if (/\[data-spacing-exempt\b/.test(selector)) return true;
  const classes = [...selector.matchAll(/\.([A-Za-z0-9_-]+)/g)].map((m) => m[1] ?? "");
  if (classes.length === 0) return false;
  return classes.every((cls) => classOnlyInExemptDemo(cls, demoSource));
}

function classOnlyInExemptDemo(cls: string, demoSource: string): boolean {
  if (!demoSource.includes(cls)) return false;
  const re = new RegExp(
    `(?:hook|className)=(?:"[^"]*\\b${cls}\\b[^"]*"|\\{\`[^\`]*\\b${cls}\\b)`,
    "g",
  );
  let found = false;
  for (const match of demoSource.matchAll(re)) {
    found = true;
    const start = Math.max(0, (match.index ?? 0) - 400);
    const window = demoSource.slice(start, (match.index ?? 0) + 200);
    if (!window.includes("data-spacing-exempt")) return false;
  }
  return found;
}

if (import.meta.main) {
  const issues = await checkDemoKit();
  if (issues.length) {
    for (const issue of issues) {
      const loc = issue.line ? `:${issue.line}` : "";
      console.error(`${issue.code}: ${issue.file}${loc}: ${issue.message}`);
    }
    process.exit(1);
  }
  console.log("demo kit check passed");
}
