import { join, relative } from "node:path";
import {
  type GuardrailAnalyzer,
  getSharedAnalyzer,
  readSourceCached,
  resetAstProgramCache,
  safeWalk,
} from "./ast-program";
import { checkStaticContrast } from "./contrast-check";
import { checkCouplingNesting } from "./coupling-check";
import { checkCssCustomProperties } from "./css-var-check";
import { resetExemptCache, scanExemptSource } from "./exempt-scope";
import { checkRawHex } from "./hex-check";
import { checkHtml5Structure } from "./html5-check";
import { ROOT } from "./paths";

export type GuardrailIssue = {
  code: string;
  file: string;
  line: number;
  message: string;
};

export type GuardrailTiming = {
  hexMs: number;
  exemptMs: number;
  contrastMs: number;
  html5Ms: number;
  couplingMs: number;
  cssVarMs: number;
  totalMs: number;
};

export async function checkGuardrails(
  root = ROOT,
  analyzer?: GuardrailAnalyzer,
): Promise<{
  issues: GuardrailIssue[];
  timing: GuardrailTiming;
}> {
  const started = performance.now();
  const files = await listTemplateFiles(root);
  const shared = analyzer ?? (await getSharedAnalyzer(root));

  const exemptStarted = performance.now();
  const exemptIssues = [];
  for (const file of files) {
    if (!file.endsWith(".tsx") && !file.endsWith(".astro") && !file.endsWith(".ts")) continue;
    const text = await readIfPresent(file);
    if (text === null) continue;
    exemptIssues.push(...scanExemptSource(relative(root, file), text, shared));
  }
  const exemptMs = performance.now() - exemptStarted;

  const hexStarted = performance.now();
  const hex = await checkRawHex(
    root,
    files.filter((file) => file.endsWith(".tsx")),
    shared,
  );
  const hexMs = performance.now() - hexStarted;

  const contrastStarted = performance.now();
  const contrast = await checkStaticContrast(root);
  const contrastMs = performance.now() - contrastStarted;

  const htmlStarted = performance.now();
  const html5 = await checkHtml5Structure(
    root,
    files.filter((file) => file.endsWith(".tsx") || file.endsWith(".astro")),
    shared,
  );
  const html5Ms = performance.now() - htmlStarted;

  const couplingStarted = performance.now();
  const coupling = await checkCouplingNesting(
    root,
    files.filter((file) => file.endsWith(".tsx") || file.endsWith(".astro")),
    shared,
  );
  const couplingMs = performance.now() - couplingStarted;

  const cssVarStarted = performance.now();
  const cssVars = await checkCssCustomProperties(root, shared);
  const cssVarMs = performance.now() - cssVarStarted;

  const issues: GuardrailIssue[] = [
    ...hex.map((issue) => ({
      code: "gr005.hex",
      file: issue.file,
      line: issue.line,
      message: `${issue.message} (${issue.value})`,
    })),
    ...exemptIssues.map((issue) => ({
      code: "gr005.exempt",
      file: issue.file,
      line: issue.line,
      message: issue.message,
    })),
    ...contrast.map((issue) => ({
      code: "gr004.contrast",
      file: issue.file,
      line: issue.line,
      message: issue.message,
    })),
    ...html5.map((issue) => ({
      code: "gr004.html5",
      file: issue.file,
      line: issue.line,
      message: issue.message,
    })),
    ...coupling.map((issue) => ({
      code: "gr006.coupling",
      file: issue.file,
      line: issue.line,
      message: issue.message,
    })),
    ...cssVars.map((issue) => ({
      code: "gr007.css-var",
      file: issue.file,
      line: issue.line,
      message: issue.message,
    })),
  ];

  return {
    issues,
    timing: {
      hexMs,
      exemptMs,
      contrastMs,
      html5Ms,
      couplingMs,
      cssVarMs,
      totalMs: performance.now() - started,
    },
  };
}

async function readIfPresent(file: string): Promise<string | null> {
  try {
    return await readSourceCached(file);
  } catch {
    return null;
  }
}

async function listTemplateFiles(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const scanRoot of ["site/src", "content"]) {
    await walk(join(root, scanRoot), files, root);
  }
  return files.sort();
}

async function walk(dir: string, files: string[], root: string): Promise<void> {
  try {
    await safeWalk(root, dir, files, (name) => /\.(?:tsx|ts|astro)$/.test(name));
  } catch {
    return;
  }
}

if (import.meta.main) {
  resetAstProgramCache();
  resetExemptCache();
  const { issues, timing } = await checkGuardrails();
  if (issues.length) {
    for (const issue of issues) {
      console.error(`${issue.code}: ${issue.file}:${issue.line} ${issue.message}`);
    }
    process.exit(1);
  }
  console.log(
    `guardrail check passed (${timing.totalMs.toFixed(1)}ms; hex ${timing.hexMs.toFixed(1)} / exempt ${timing.exemptMs.toFixed(1)} / contrast ${timing.contrastMs.toFixed(1)} / html5 ${timing.html5Ms.toFixed(1)} / coupling ${timing.couplingMs.toFixed(1)} / css-var ${timing.cssVarMs.toFixed(1)})`,
  );
}
