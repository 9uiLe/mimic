import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import ts from "typescript";
import { crapDomain } from "../content/crap";
import {
  ARCHETYPES,
  AXIS_CONTRACTS,
  COUPLING_LEVELS,
  COUPLING_PX,
  type CrapIssue,
  isArchetype,
  isCouplingLevel,
  layoutNodeSchema,
  POLARITIES,
  SALIENCE_TIERS,
} from "../schema/crap";
import { validateArchetypeSlots, validateLayoutTree } from "../schema/layout";
import { compileCrapCss } from "./layout-compiler";
import { ROOT } from "./paths";

const TEMPLATE_ROOTS = ["site/src/pages", "site/src/layouts", "site/src/components"];
const FORBIDDEN_TEMPLATE =
  /--space-\d+|font-size\s*:|line-height\s*:|font-weight\s*:|letter-spacing\s*:|text-align\s*:|justify-content\s*:|align-items\s*:|align-content\s*:|place-items\s*:|place-content\s*:/;

export async function checkCrap(root = ROOT): Promise<CrapIssue[]> {
  const issues: CrapIssue[] = [];
  issues.push(...checkDomainCatalog());
  issues.push(...checkCompiledCss());
  issues.push(...(await checkTemplates(root)));
  issues.push(...(await checkCanonicalLayouts(root)));
  return issues;
}

function checkDomainCatalog(): CrapIssue[] {
  const issues: CrapIssue[] = [];
  if (crapDomain.proximity.coupling.length !== COUPLING_LEVELS.length) {
    issues.push({ code: "crap.domain", message: "Coupling catalog is incomplete" });
  }
  if (crapDomain.contrast.salience.length !== SALIENCE_TIERS.length) {
    issues.push({ code: "crap.domain", message: "Salience catalog is incomplete" });
  }
  if (crapDomain.contrast.polarity.length !== POLARITIES.length) {
    issues.push({ code: "crap.domain", message: "Polarity catalog is incomplete" });
  }
  if (crapDomain.alignment.axes.length !== AXIS_CONTRACTS.length) {
    issues.push({ code: "crap.domain", message: "Axis catalog is incomplete" });
  }
  if (crapDomain.repetition.archetypes.length !== ARCHETYPES.length) {
    issues.push({ code: "crap.domain", message: "Archetype catalog is incomplete" });
  }
  return issues;
}

export function checkCompiledCss(css = compileCrapCss()): CrapIssue[] {
  const issues: CrapIssue[] = [];
  for (const level of COUPLING_LEVELS) {
    if (!css.includes(`[data-coupling="${level}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled coupling ${level}` });
    }
    if (!css.includes(`[data-inset="${level}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled inset ${level}` });
    }
  }
  for (const tier of SALIENCE_TIERS) {
    if (!css.includes(`[data-salience="${tier}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled salience ${tier}` });
    }
  }
  for (const axis of AXIS_CONTRACTS) {
    if (!css.includes(`[data-axis="${axis}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled axis ${axis}` });
    }
  }
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  for (const match of css.matchAll(blockRe)) {
    const selector = (match[1] ?? "").trim();
    const body = match[2] ?? "";
    if (!selector || selector.startsWith("@")) continue;
    if (/\bmargin(?:-[a-z-]+)?\s*:/i.test(body)) {
      const parts = selector
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.some((p) => !p.includes("[data-demo-id]"))) {
        issues.push({
          code: "crap.compiler.margin",
          message: `Compiled CRAP CSS emits margin outside [data-demo-id]: ${selector}`,
        });
      }
    }
  }
  return issues;
}

async function checkTemplates(root: string): Promise<CrapIssue[]> {
  const issues: CrapIssue[] = [];
  const files: string[] = [];
  for (const scanRoot of TEMPLATE_ROOTS) {
    await walk(join(root, scanRoot), files);
  }
  for (const file of files) {
    const source = await readFile(file, "utf8");
    const rel = relative(root, file);
    if (FORBIDDEN_TEMPLATE.test(source)) {
      issues.push({
        code: "crap.template.adhoc",
        message: `${rel} contains ad-hoc spacing, font-size, or alignment choices`,
      });
    }
    const isPage = rel.endsWith(".astro") && rel.includes("/pages/");
    const hasScreenContract =
      source.includes("data-crap-screen") ||
      source.includes("BaseLayout") ||
      source.includes("CrapScreen");
    if (isPage && !hasScreenContract) {
      issues.push({
        code: "crap.template.screen",
        message: `${rel} must render through the CRAP screen contract`,
      });
    }
    const isComponentTsx = rel.endsWith(".tsx") && rel.startsWith("site/src/components/");
    if (isPage || isComponentTsx) {
      issues.push(...checkTemplateHeadingWrapping(rel, source));
      issues.push(...checkTemplateRule5(rel, source));
    }
  }
  return issues;
}

type HtmlElementNode = {
  tag: string;
  coupling?: string | undefined;
  primaryClass?: string | undefined;
  archetype?: string | undefined;
  layout?: string | undefined;
  children: HtmlElementNode[];
  fromMap?: boolean | undefined;
};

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

function stripAstroFrontmatterAndScripts(source: string): string {
  let body = source.replace(/^---[\s\S]*?---/, "");
  body = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  body = body.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  body = body.replace(/<!--[\s\S]*?-->/g, "");
  return body;
}

function parseTemplateTree(source: string): HtmlElementNode {
  const body = stripAstroFrontmatterAndScripts(source);
  const root: HtmlElementNode = { tag: "root", children: [] };
  const stack: HtmlElementNode[] = [root];
  const tokenRe = /<\/?([a-zA-Z][a-zA-Z0-9.-]*)(\s[^<>]*?)?\s*(\/?)>|\.map\s*\(/g;
  let pendingMap = false;

  for (const match of body.matchAll(tokenRe)) {
    const raw = match[0];
    if (raw.startsWith(".map")) {
      pendingMap = true;
      continue;
    }
    const isClose = raw.startsWith("</");
    const tag = (match[1] ?? "").toLowerCase();
    const attrs = match[2] ?? "";
    const selfClose = match[3] === "/" || VOID_TAGS.has(tag);

    if (isClose) {
      for (let i = stack.length - 1; i > 0; i -= 1) {
        if (stack[i]?.tag === tag) {
          stack.length = i;
          break;
        }
      }
      pendingMap = false;
      continue;
    }

    const couplingMatch =
      /data-coupling=["']([a-z]+)["']/.exec(attrs) ??
      (tag.startsWith("layout.") || tag.startsWith("inset.")
        ? /\bgap=["']([a-z]+)["']/.exec(attrs)
        : null);
    const classMatch = /\b(?:class|className)=["']([^"']+)["']/.exec(attrs);
    const variantMatch = /\bvariant=["']([^"']+)["']/.exec(attrs);
    const primaryClass = classMatch?.[1]?.trim().split(/\s+/)[0] ?? variantMatch?.[1];
    const archetypeMatch = /data-archetype=["']([^"']+)["']/.exec(attrs);
    const layoutMatch = /data-layout=["']([^"']+)["']/.exec(attrs);
    const node: HtmlElementNode = {
      tag,
      coupling: couplingMatch?.[1],
      primaryClass,
      archetype: archetypeMatch?.[1],
      layout: layoutMatch?.[1],
      children: [],
      fromMap: pendingMap,
    };
    pendingMap = false;
    stack[stack.length - 1]?.children.push(node);
    if (!selfClose) {
      stack.push(node);
    }
  }
  return root;
}

function readJsxStringAttr(attrs: ts.JsxAttributes, name: string): string | undefined {
  for (const prop of attrs.properties) {
    if (!ts.isJsxAttribute(prop)) continue;
    if (prop.name.getText() !== name) continue;
    const init = prop.initializer;
    if (!init) continue;
    if (ts.isStringLiteral(init)) return init.text;
    if (ts.isJsxExpression(init) && init.expression) {
      if (
        ts.isStringLiteral(init.expression) ||
        ts.isNoSubstitutionTemplateLiteral(init.expression)
      ) {
        return init.expression.text;
      }
      if (ts.isTemplateExpression(init.expression)) {
        return init.expression.head.text;
      }
    }
  }
  return undefined;
}

function parseTsxTemplateTree(file: string, source: string): HtmlElementNode {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const root: HtmlElementNode = { tag: "root", children: [] };

  const visit = (node: ts.Node, parent: HtmlElementNode, inMap: boolean) => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "map"
    ) {
      for (const arg of node.arguments) visit(arg, parent, true);
      return;
    }
    if (ts.isJsxElement(node)) {
      const tagName = node.openingElement.tagName.getText(sf);
      if (/^[a-z]/.test(tagName)) {
        const attrs = node.openingElement.attributes;
        const cls = readJsxStringAttr(attrs, "className") ?? readJsxStringAttr(attrs, "class");
        const el: HtmlElementNode = {
          tag: tagName.toLowerCase(),
          coupling: readJsxStringAttr(attrs, "data-coupling"),
          primaryClass: cls?.trim().split(/\s+/)[0] || undefined,
          archetype: readJsxStringAttr(attrs, "data-archetype"),
          layout: readJsxStringAttr(attrs, "data-layout"),
          children: [],
          fromMap: inMap,
        };
        parent.children.push(el);
        for (const child of node.children) visit(child, el, false);
        return;
      }
      for (const child of node.children) visit(child, parent, inMap);
      return;
    }
    if (ts.isJsxSelfClosingElement(node)) {
      const tagName = node.tagName.getText(sf);
      if (/^[a-z]/.test(tagName)) {
        const attrs = node.attributes;
        const cls = readJsxStringAttr(attrs, "className") ?? readJsxStringAttr(attrs, "class");
        parent.children.push({
          tag: tagName.toLowerCase(),
          coupling: readJsxStringAttr(attrs, "data-coupling"),
          primaryClass: cls?.trim().split(/\s+/)[0] || undefined,
          archetype: readJsxStringAttr(attrs, "data-archetype"),
          layout: readJsxStringAttr(attrs, "data-layout"),
          children: [],
          fromMap: inMap,
        });
      }
      return;
    }
    ts.forEachChild(node, (child) => visit(child, parent, inMap));
  };

  visit(sf, root, false);
  return root;
}

function parseSourceTree(file: string, source: string): HtmlElementNode {
  return file.endsWith(".tsx") ? parseTsxTemplateTree(file, source) : parseTemplateTree(source);
}

export function checkTemplateHeadingWrapping(file: string, source: string): CrapIssue[] {
  const issues: CrapIssue[] = [];
  const root = parseSourceTree(file, source);

  const walkNode = (node: HtmlElementNode) => {
    const tags = node.children.map((c) => c.tag);
    const h3Count = tags.filter((t) => t === "h3").length;
    const hasH2 = tags.includes("h2");
    const hasBody = tags.some((t) => t === "p" || t === "ul" || t === "ol");
    if ((h3Count >= 2 && hasBody) || (hasH2 && h3Count >= 1 && hasBody)) {
      issues.push({
        code: "crap.proximity.unwrapped-heading",
        message: `${file}: <${node.tag}> has unwrapped h3 and body siblings; wrap each h3 + body group`,
      });
    }
    for (const child of node.children) walkNode(child);
  };

  walkNode(root);
  return issues;
}

export function checkTemplateRule5(file: string, source: string): CrapIssue[] {
  const issues: CrapIssue[] = [];
  const root = parseSourceTree(file, source);

  const walkNode = (node: HtmlElementNode) => {
    if (node.coupling && isCouplingLevel(node.coupling)) {
      const outer = COUPLING_PX[node.coupling];
      const counts = new Map<string, { level: string; count: number; mapped: boolean }>();
      for (const child of node.children) {
        if (/^h[1-6]$/.test(child.tag)) continue;
        if (!child.coupling || !isCouplingLevel(child.coupling)) continue;
        const key = `${child.tag}|${child.primaryClass ?? ""}|${child.archetype ?? ""}|${child.layout ?? ""}|${child.coupling}`;
        const entry = counts.get(key) ?? { level: child.coupling, count: 0, mapped: false };
        entry.count += 1;
        if (child.fromMap) entry.mapped = true;
        counts.set(key, entry);
      }
      for (const { level, count, mapped } of counts.values()) {
        if (count < 2 && !mapped) continue;
        if (!isCouplingLevel(level)) continue;
        const inner = COUPLING_PX[level];
        if (outer <= inner) {
          issues.push({
            code: "crap.proximity.rule5",
            message: `${file}: <${node.tag} data-coupling="${node.coupling}"> (${outer}px) must be > repeated child data-coupling="${level}" (${inner}px)`,
          });
        }
      }
    }
    for (const child of node.children) walkNode(child);
  };

  walkNode(root);
  return issues;
}

async function checkCanonicalLayouts(root: string): Promise<CrapIssue[]> {
  const issues: CrapIssue[] = [];
  const dir = join(root, "content/layouts");
  try {
    const entries = await readdir(dir);
    for (const name of entries.filter((entry) => entry.endsWith(".json"))) {
      const raw = JSON.parse(await readFile(join(dir, name), "utf8")) as unknown;
      const parsed = layoutNodeSchema.safeParse(raw);
      if (!parsed.success) {
        issues.push({ code: "crap.ir", message: `${name}: ${parsed.error.message}` });
        continue;
      }
      issues.push(...validateLayoutTree(parsed.data, name));
    }
  } catch {
    issues.push({ code: "crap.ir", message: "content/layouts is required" });
  }
  return issues;
}

export function checkArchetypeMarkup(archetype: string, slots: string[]): CrapIssue[] {
  if (!isArchetype(archetype)) {
    return [{ code: "crap.repetition.archetype", message: `Unknown archetype ${archetype}` }];
  }
  return validateArchetypeSlots(archetype, slots);
}

export function checkCouplingAttr(value: string): CrapIssue[] {
  if (!isCouplingLevel(value)) {
    return [{ code: "crap.proximity.level", message: `Unknown coupling ${value}` }];
  }
  return [];
}

async function walk(dir: string, files: string[]): Promise<void> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(path, files);
        continue;
      }
      if (/\.(astro|ts|tsx|css)$/.test(path)) files.push(path);
    }
  } catch {
    return;
  }
}

if (import.meta.main) {
  const issues = await checkCrap();
  if (issues.length) {
    for (const issue of issues) console.error(`${issue.code}: ${issue.message}`);
    process.exit(1);
  }
  console.log("crap check passed");
}
