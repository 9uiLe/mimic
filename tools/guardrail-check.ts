import { readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { resetAstProgramCache } from "./ast-program";
import { checkStaticContrast } from "./contrast-check";
import { scanExemptSource } from "./exempt-scope";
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
  totalMs: number;
};

export async function checkGuardrails(root = ROOT): Promise<{
  issues: GuardrailIssue[];
  timing: GuardrailTiming;
}> {
  const started = performance.now();
  const files = await listTemplateFiles(root);

  const exemptStarted = performance.now();
  const exemptIssues = [];
  for (const file of files) {
    if (!file.endsWith(".tsx") && !file.endsWith(".astro") && !file.endsWith(".ts")) continue;
    const text = await readIfPresent(file);
    if (text === null) continue;
    exemptIssues.push(...scanExemptSource(relative(root, file), text));
  }
  const exemptMs = performance.now() - exemptStarted;

  const hexStarted = performance.now();
  const hex = await checkRawHex(
    root,
    files.filter((file) => file.endsWith(".tsx")),
  );
  const hexMs = performance.now() - hexStarted;

  const contrastStarted = performance.now();
  const contrast = await checkStaticContrast(root);
  const contrastMs = performance.now() - contrastStarted;

  const htmlStarted = performance.now();
  const html5 = await checkHtml5Structure(
    root,
    files.filter((file) => file.endsWith(".tsx") || file.endsWith(".astro")),
  );
  const html5Ms = performance.now() - htmlStarted;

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
  ];

  return {
    issues,
    timing: {
      hexMs,
      exemptMs,
      contrastMs,
      html5Ms,
      totalMs: performance.now() - started,
    },
  };
}

async function readIfPresent(file: string): Promise<string | null> {
  try {
    const { readFile } = await import("node:fs/promises");
    return await readFile(file, "utf8");
  } catch {
    return null;
  }
}

async function listTemplateFiles(root: string): Promise<string[]> {
  const files: string[] = [];
  for (const scanRoot of ["site/src", "content"]) {
    await walk(join(root, scanRoot), files);
  }
  return files.sort();
}

async function walk(dir: string, files: string[]): Promise<void> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "dist" || entry.name === "node_modules") continue;
        await walk(path, files);
        continue;
      }
      if (/\.(?:tsx|ts|astro)$/.test(entry.name)) files.push(path);
    }
  } catch {
    return;
  }
}

if (import.meta.main) {
  resetAstProgramCache();
  const { issues, timing } = await checkGuardrails();
  if (issues.length) {
    for (const issue of issues) {
      console.error(`${issue.code}: ${issue.file}:${issue.line} ${issue.message}`);
    }
    process.exit(1);
  }
  console.log(
    `guardrail check passed (${timing.totalMs.toFixed(1)}ms; hex ${timing.hexMs.toFixed(1)} / exempt ${timing.exemptMs.toFixed(1)} / contrast ${timing.contrastMs.toFixed(1)} / html5 ${timing.html5Ms.toFixed(1)})`,
  );
}
