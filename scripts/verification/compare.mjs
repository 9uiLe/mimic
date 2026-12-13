import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadTasks, root } from './catalog.mjs';
import { judgeTask } from './judge.ts';
import { openBrowser } from './measure.mjs';

function parseArgs(argv) {
  const args = { base: 'HEAD', out: path.join(root, 'output/verification-compare/latest') };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--base') args.base = argv[++index];
    else if (token === '--out') args.out = path.resolve(argv[++index]);
    else throw new Error(`unknown arg ${token}`);
  }
  return args;
}

function previousHtml(base, relativePath) {
  try {
    return execFileSync('git', ['show', `${base}:${relativePath}`], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch {
    return null;
  }
}

const args = parseArgs(process.argv.slice(2));
const started = Date.now();
const tasks = loadTasks();
rmSync(args.out, { recursive: true, force: true });
mkdirSync(args.out, { recursive: true });
const browser = await openBrowser();
const results = [];
let exitCode = 0;
try {
  for (const task of tasks) {
    const relativeHtml = path.posix.join('verification/tasks', task.id, 'index.html');
    const source = JSON.parse(readFileSync(task.sourcePath, 'utf8'));
    const taskOut = path.join(args.out, task.id);
    mkdirSync(taskOut, { recursive: true });
    const freshShots = {
      1280: path.join(taskOut, 'new-1280.png'),
      390: path.join(taskOut, 'new-390.png'),
    };
    const freshReport = await browser.measure(task.htmlPath, [1280, 390], freshShots);
    const fresh = judgeTask(freshReport, source);
    const priorText = previousHtml(args.base, relativeHtml);
    let prior = null;
    if (priorText !== null) {
      const priorPath = path.join(tmpdir(), `mimic-prior-${task.id}.html`);
      writeFileSync(priorPath, priorText);
      const priorShots = {
        1280: path.join(taskOut, 'old-1280.png'),
        390: path.join(taskOut, 'old-390.png'),
      };
      const priorReport = await browser.measure(priorPath, [1280, 390], priorShots);
      prior = { ...judgeTask(priorReport, source), shots: priorShots };
    }
    if (!fresh.pass) exitCode = 1;
    results.push({
      id: task.id,
      domain: task.domain,
      old: prior,
      new: { pass: fresh.pass, failures: fresh.failures, shots: freshShots },
    });
  }
} catch (error) {
  exitCode = 1;
  results.push({ id: 'runner', new: { pass: false, failures: [{ detail: String(error) }] } });
} finally {
  await browser.close();
}
const payload = {
  base: args.base,
  out: args.out,
  pass: exitCode === 0,
  elapsedMs: Date.now() - started,
  results,
};
writeFileSync(path.join(args.out, 'summary.json'), `${JSON.stringify(payload, null, 2)}\n`);
process.stdout.write(`${JSON.stringify({ pass: payload.pass, elapsedMs: payload.elapsedMs, out: payload.out }, null, 2)}\n`);
process.exit(exitCode);
