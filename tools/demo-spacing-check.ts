import type { Dirent } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import ts from "typescript";
import { NAMESPACE_KIND } from "../schema/components";
import { isCouplingLevel } from "../schema/crap";
import {
  DEMO_COMPONENTS,
  DEMO_KIND_NAMESPACE,
  isDemoComponentName,
} from "../schema/demo-components";
import { ROOT } from "./paths";

export type DemoSpacingIssue = {
  code: string;
  file: string;
  line?: number;
  message: string;
};

const KIT_IMPORT = /from\s+["'][^"']*demo-kit["']/;
const SPACING_STYLE =
  /\b(padding|margin|gap|rowGap|columnGap|paddingTop|paddingRight|paddingBottom|paddingLeft|marginTop|marginRight|marginBottom|marginLeft|paddingBlock|paddingInline|marginBlock|marginInline)\b/;

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

async function walk(dir: string, ext: string): Promise<string[]> {
  const out: string[] = [];
  let entries: Dirent[];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full, ext)));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

function scanDemoTsx(rel: string, source: string): DemoSpacingIssue[] {
  const issues: DemoSpacingIssue[] = [];
  if (
    !KIT_IMPORT.test(source) &&
    (rel.includes("/demos/") || rel.endsWith("PersonalityShared.tsx"))
  ) {
    issues.push({
      code: "demo.kit.import",
      file: rel,
      message: "Demo modules must import spacing-bearing primitives from content/demo-kit.",
    });
  }

  const callRe = /<(Layout|Inset|Surface|Content)\.([A-Z][A-Za-z0-9]*)\b([^<>]*?)\/?>/g;
  for (const match of source.matchAll(callRe)) {
    const ns = match[1] ?? "";
    const name = match[2] ?? "";
    const attrs = match[3] ?? "";
    const line = lineAt(source, match.index ?? 0);
    if (!isDemoComponentName(name)) {
      issues.push({
        code: "demo.kit.unknown",
        file: rel,
        line,
        message: `<${ns}.${name}> is not registered in schema/demo-components.ts.`,
      });
      continue;
    }
    const contract = DEMO_COMPONENTS[name];
    if (contract.kind !== NAMESPACE_KIND[ns]) {
      issues.push({
        code: "demo.kit.kind",
        file: rel,
        line,
        message: `<${ns}.${name}> must be called via ${DEMO_KIND_NAMESPACE[contract.kind]}.${name}.`,
      });
    }
    for (const prop of ["data-inset", "data-coupling", "data-layout"]) {
      if (new RegExp(`(?:^|\\s)${prop}(?:\\s*=|\\s|$)`).test(attrs)) {
        issues.push({
          code: "demo.kit.forbidden-prop",
          file: rel,
          line,
          message: `<${ns}.${name}> must not receive "${prop}" from caller.`,
        });
      }
    }
    const styleMatch = /\sstyle\s*=\s*\{(\{[\s\S]*?\})\}/.exec(attrs);
    if (
      styleMatch?.[1] &&
      SPACING_STYLE.test(styleMatch[1]) &&
      !/data-spacing-exempt/.test(attrs) &&
      !/marginInline:\s*[^,]*auto/.test(styleMatch[1])
    ) {
      issues.push({
        code: "demo.kit.style-spacing",
        file: rel,
        line,
        message: `<${ns}.${name}> must not receive spacing via style.`,
      });
    }
    if (contract.kind === "layout" && /\sinset=/.test(attrs)) {
      issues.push({
        code: "demo.kit.layout-inset",
        file: rel,
        line,
        message: `<${ns}.${name}> is Layout and must not set inset/padding.`,
      });
    }
    if (contract.kind === "content" && (/\sinset=/.test(attrs) || /\spadding=/.test(attrs))) {
      issues.push({
        code: "demo.kit.content-inset",
        file: rel,
        line,
        message: `<${ns}.${name}> is Content and must not set padding/margin.`,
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
    } else if (gapMatch && (contract.gap === "none" || isCouplingLevel(String(contract.gap)))) {
      issues.push({
        code: "demo.kit.gap-forbidden",
        file: rel,
        line,
        message: `<${ns}.${name}> must not receive "gap" (contract gap="${contract.gap}").`,
      });
    }
  }

  if (rel.includes("/demos/") || rel.endsWith("PersonalityShared.tsx")) {
    const rawChrome =
      /className=["'](?:[^"']*\s)?(segmented|toggle|demo-note|demo-measure|preview-frame)(?:\s[^"']*)?["']/;
    if (rawChrome.test(source)) {
      issues.push({
        code: "demo.kit.raw-chrome",
        file: rel,
        message:
          "Demo chrome must use kit components instead of raw segmented/toggle/note/preview/cta markup.",
      });
    }
  }

  return issues;
}

function scanDemoCss(rel: string, source: string): DemoSpacingIssue[] {
  const issues: DemoSpacingIssue[] = [];
  const stripped = source.replace(/\/\*[\s\S]*?\*\//g, "");
  const decl =
    /(?:^|[{;}])\s*(padding(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|gap|row-gap|column-gap)\s*:\s*([^;}{]+)/gi;
  for (const match of stripped.matchAll(decl)) {
    const property = match[1] ?? "";
    const value = (match[2] ?? "").trim();
    const line = lineAt(source, match.index ?? 0);
    if (property.startsWith("margin")) {
      const tokens = value.split(/\s+/);
      if (!tokens.every((token) => /^(?:0(?:px)?|auto)$/i.test(token))) {
        issues.push({
          code: "demo.css.margin",
          file: rel,
          line,
          message: `Demo CSS margin must be 0 or auto (${property}: ${value}).`,
        });
      }
      continue;
    }
    issues.push({
      code: "demo.css.spacing",
      file: rel,
      line,
      message: `Demo CSS must not declare ${property} outside data-spacing-exempt; use kit components (${property}: ${value}).`,
    });
  }
  return issues;
}

function scanKitImpl(rel: string, source: string): DemoSpacingIssue[] {
  const issues: DemoSpacingIssue[] = [];
  for (const [name, contract] of Object.entries(DEMO_COMPONENTS)) {
    if (!source.includes(`"${name}"`)) {
      issues.push({
        code: "demo.kit.impl",
        file: rel,
        message: `Kit implementation must emit data-component="${name}".`,
      });
    }
    if (
      (contract.kind === "layout" || contract.kind === "content") &&
      contract.inset.on !== "none"
    ) {
      issues.push({
        code: "demo.kit.impl-inset",
        file: rel,
        message: `${contract.kind} component ${name} must not own padding.`,
      });
    }
  }
  if (!source.includes('"layout"') || !source.includes('"surface"')) {
    issues.push({
      code: "demo.kit.impl",
      file: rel,
      message: "Kit implementation must emit data-kind for layout and surface components.",
    });
  }
  return issues;
}

export async function checkDemoSpacing(root = ROOT): Promise<DemoSpacingIssue[]> {
  const issues: DemoSpacingIssue[] = [];
  const themeFiles = await walk(join(root, "content/themes"), ".tsx");
  for (const file of themeFiles) {
    const rel = relative(root, file);
    if (!rel.includes("/demos/") && !rel.endsWith("PersonalityShared.tsx")) continue;
    const source = await readFile(file, "utf8");
    issues.push(...scanDemoTsx(rel, source));
  }
  const cssFiles = await walk(join(root, "content/themes"), ".css");
  for (const file of cssFiles) {
    const rel = relative(root, file);
    const cssIssues = scanDemoCss(rel, await readFile(file, "utf8"));
    issues.push(...cssIssues.filter((issue) => issue.code === "demo.css.margin"));
  }
  const kit = await readFile(join(root, "content/demo-kit/index.tsx"), "utf8");
  issues.push(...scanKitImpl("content/demo-kit/index.tsx", kit));

  // Parse kit with TS to ensure it typechecks as TSX source presence
  ts.createSourceFile(
    "content/demo-kit/index.tsx",
    kit,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  return issues;
}

if (import.meta.main) {
  const issues = await checkDemoSpacing();
  if (issues.length) {
    for (const issue of issues) {
      const loc = issue.line ? `:${issue.line}` : "";
      console.error(`${issue.code}: ${issue.file}${loc}: ${issue.message}`);
    }
    process.exit(1);
  }
  console.log("demo spacing check passed");
}
