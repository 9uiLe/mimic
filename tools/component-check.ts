import type { Dirent } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { basename, extname, join, relative } from "node:path";
import {
  COMPONENT_KINDS,
  COMPONENTS,
  type ComponentKind,
  isComponentName,
  KIND_NAMESPACE,
  NAMESPACE_KIND,
} from "../schema/components";
import { isCouplingLevel } from "../schema/crap";
import { ROOT } from "./paths";

export type ComponentIssue = {
  code: string;
  file: string;
  line?: number;
  message: string;
};

const HELPER_FILES = new Set(["index.ts", "react.ts"]);

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function stripFrontmatterAndComments(source: string): { body: string; offset: number } {
  let offset = 0;
  let body = source;
  if (source.startsWith("---")) {
    const end = source.indexOf("\n---", 3);
    if (end >= 0) {
      offset = end + 4;
      body = source.slice(offset);
    }
  }
  body = body.replace(/<!--([\s\S]*?)-->/g, (m) => m.replace(/[^\n]/g, " "));
  return { body, offset };
}

async function listFilesRecursive(dir: string, exts: Set<string>): Promise<string[]> {
  const out: string[] = [];
  let entries: Dirent[];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await listFilesRecursive(full, exts)));
    } else if (exts.has(extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

export function scanComponentCallSite(rel: string, source: string): ComponentIssue[] {
  const issues: ComponentIssue[] = [];

  // 1. Disallow direct imports of individual files inside components/{layout,inset,surface,content}/
  const directImportRe =
    /import\s+(?!\*\s+as\s+(?:Layout|Inset|Surface|Content)\b)[^;\n]*?from\s+["']([^"']*components\/(layout|inset|surface|content)\/[^"']+)["']/g;
  for (const match of source.matchAll(directImportRe)) {
    const target = match[1] ?? "";
    if (/\/(?:index|react)(?:\.ts)?$/.test(target)) continue;
    issues.push({
      code: "component.caller.direct-import",
      file: rel,
      line: lineAt(source, match.index ?? 0),
      message: `Import components via namespace (import * as Layout/Inset/Surface/Content) instead of direct import "${target}".`,
    });
  }

  // 2. Scan namespaced component calls <Layout.X ...>, <Inset.X ...>, <Surface.X ...>, <Content.X ...>
  const { body, offset } = rel.endsWith(".astro")
    ? stripFrontmatterAndComments(source)
    : { body: source, offset: 0 };

  const callRe = /<(Layout|Inset|Surface|Content)\.([A-Z][A-Za-z0-9]*)\b([^<>]*?)\/?>/g;
  for (const match of body.matchAll(callRe)) {
    const ns = match[1] ?? "";
    const name = match[2] ?? "";
    const attrs = match[3] ?? "";
    const line = lineAt(source, offset + (match.index ?? 0));
    const expectedKind = NAMESPACE_KIND[ns];

    if (!isComponentName(name)) {
      issues.push({
        code: "component.caller.unknown",
        file: rel,
        line,
        message: `<${ns}.${name}> is not registered in schema/components.ts.`,
      });
      continue;
    }

    const contract = COMPONENTS[name];
    if (contract.kind !== expectedKind) {
      issues.push({
        code: "component.caller.kind-mismatch",
        file: rel,
        line,
        message: `<${ns}.${name}> must be called via ${KIND_NAMESPACE[contract.kind]}.${name} (kind="${contract.kind}").`,
      });
    }

    // Forbidden props for all kinds
    for (const prop of ["style", "class", "className", "data-inset", "data-coupling"]) {
      const propRe = new RegExp(`(?:^|\\s)${prop}(?:\\s*=|\\s|$)`);
      if (propRe.test(attrs)) {
        issues.push({
          code: "component.caller.forbidden-prop",
          file: rel,
          line,
          message: `<${ns}.${name}> must not receive "${prop}" from caller.`,
        });
      }
    }

    // gap contract
    const gapMatch = /(?:^|\s)gap\s*=\s*(?:["']([^"']+)["']|\{([^}]+)\})/.exec(attrs);
    if (contract.gap === "caller") {
      if (!gapMatch) {
        issues.push({
          code: "component.caller.gap-required",
          file: rel,
          line,
          message: `<${ns}.${name}> requires a "gap" prop because its contract has gap="caller".`,
        });
      } else if (gapMatch[1] !== undefined && !isCouplingLevel(gapMatch[1])) {
        issues.push({
          code: "component.caller.gap-invalid",
          file: rel,
          line,
          message: `<${ns}.${name}> has invalid gap="${gapMatch[1]}".`,
        });
      }
    } else if (gapMatch) {
      issues.push({
        code: "component.caller.gap-forbidden",
        file: rel,
        line,
        message: `<${ns}.${name}> must not receive "gap" (contract gap="${contract.gap}").`,
      });
    }
  }

  return issues;
}

export function scanComponentImpl(
  rel: string,
  name: string,
  folderKind: ComponentKind,
  source: string,
): ComponentIssue[] {
  const issues: ComponentIssue[] = [];

  if (!isComponentName(name)) {
    issues.push({
      code: "component.registry.unregistered",
      file: rel,
      message: `Component "${name}" in components/${folderKind}/ is not registered in schema/components.ts.`,
    });
    return issues;
  }

  const contract = COMPONENTS[name];
  if (contract.kind !== folderKind) {
    issues.push({
      code: "component.registry.folder-mismatch",
      file: rel,
      message: `Component "${name}" is in components/${folderKind}/ but schema/components.ts declares kind="${contract.kind}".`,
    });
  }

  if (!source.includes(`data-component="${name}"`)) {
    issues.push({
      code: "component.impl.attrs",
      file: rel,
      message: `Component "${name}" must emit data-component="${name}".`,
    });
  }
  if (!source.includes(`data-kind="${contract.kind}"`)) {
    issues.push({
      code: "component.impl.attrs",
      file: rel,
      message: `Component "${name}" must emit data-kind="${contract.kind}".`,
    });
  }

  if (contract.kind === "layout" || contract.kind === "content") {
    if (/\bdata-inset=/.test(source)) {
      issues.push({
        code: "component.impl.forbidden-inset",
        file: rel,
        message: `${contract.kind} component "${name}" must not declare data-inset.`,
      });
    }
  }

  if (contract.inset.on === "regions") {
    const declaredRegions = Object.keys(contract.inset.regions);
    const foundRegions = new Set<string>();
    for (const m of source.matchAll(/\bdata-region=["']([^"']+)["']/g)) {
      if (m[1]) foundRegions.add(m[1]);
    }
    for (const region of declaredRegions) {
      if (!foundRegions.has(region)) {
        issues.push({
          code: "component.impl.regions",
          file: rel,
          message: `Component "${name}" is missing data-region="${region}" declared in schema/components.ts.`,
        });
      }
    }
    for (const region of foundRegions) {
      if (!declaredRegions.includes(region)) {
        issues.push({
          code: "component.impl.regions",
          file: rel,
          message: `Component "${name}" emits undeclared data-region="${region}".`,
        });
      }
    }
  }

  return issues;
}

export async function checkComponents(root = ROOT): Promise<ComponentIssue[]> {
  const issues: ComponentIssue[] = [];
  const componentsRoot = join(root, "site/src/components");
  const seenComponents = new Set<string>();

  for (const kind of COMPONENT_KINDS) {
    const dir = join(componentsRoot, kind);
    let entries: Dirent[];
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      issues.push({
        code: "component.registry.missing-dir",
        file: `site/src/components/${kind}`,
        message: `Missing component directory site/src/components/${kind}.`,
      });
      continue;
    }

    const indexPath = join(dir, "index.ts");
    let indexSource = "";
    try {
      indexSource = await readFile(indexPath, "utf8");
    } catch {
      issues.push({
        code: "component.registry.missing-index",
        file: `site/src/components/${kind}/index.ts`,
        message: `Missing barrel file site/src/components/${kind}/index.ts.`,
      });
    }

    for (const entry of entries) {
      if (!entry.isFile() || HELPER_FILES.has(entry.name)) continue;
      const ext = extname(entry.name);
      if (ext !== ".astro" && ext !== ".tsx") continue;
      const name = basename(entry.name, ext);
      seenComponents.add(name);
      const fullPath = join(dir, entry.name);
      const rel = relative(root, fullPath);
      const source = await readFile(fullPath, "utf8");
      issues.push(...scanComponentImpl(rel, name, kind, source));
      if (indexSource && !new RegExp(`\\b${name}\\b`).test(indexSource)) {
        issues.push({
          code: "component.registry.missing-export",
          file: `site/src/components/${kind}/index.ts`,
          message: `Barrel file site/src/components/${kind}/index.ts must export "${name}".`,
        });
      }
    }
  }

  for (const [name, contract] of Object.entries(COMPONENTS)) {
    if (!seenComponents.has(name)) {
      issues.push({
        code: "component.registry.missing-file",
        file: `site/src/components/${contract.kind}`,
        message: `Registered component "${name}" has no file in site/src/components/${contract.kind}/.`,
      });
    }
  }

  // Scan call sites: pages, layouts, and LaneMatrix.tsx
  const callSiteFiles = [
    ...(await listFilesRecursive(join(root, "site/src/pages"), new Set([".astro"]))),
    ...(await listFilesRecursive(join(root, "site/src/layouts"), new Set([".astro"]))),
    join(root, "site/src/components/LaneMatrix.tsx"),
  ];

  for (const fullPath of callSiteFiles) {
    let source: string;
    try {
      source = await readFile(fullPath, "utf8");
    } catch {
      continue;
    }
    const rel = relative(root, fullPath);
    issues.push(...scanComponentCallSite(rel, source));
  }

  return issues;
}

if (import.meta.main) {
  const issues = await checkComponents();
  if (issues.length) {
    for (const issue of issues) {
      const loc = issue.line ? `:${issue.line}` : "";
      console.error(`${issue.code}: ${issue.file}${loc}: ${issue.message}`);
    }
    process.exit(1);
  }
  console.log("component check passed");
}
