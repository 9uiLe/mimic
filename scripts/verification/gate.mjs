import { readFileSync } from 'node:fs';
import { loadTasks } from './catalog.mjs';
import { judgeTask } from './judge.ts';
import { openBrowser } from './measure.mjs';

const started = Date.now();
const tasks = loadTasks();
const browser = await openBrowser();
const results = [];
let exitCode = 0;
try {
  for (const task of tasks) {
    const report = await browser.measure(task.htmlPath, [1280, 390]);
    const source = JSON.parse(readFileSync(task.sourcePath, 'utf8'));
    const judgment = judgeTask(report, source);
    results.push({
      id: task.id,
      domain: task.domain,
      pass: judgment.pass,
      failures: judgment.failures,
    });
  }
  exitCode = results.every((result) => result.pass) ? 0 : 1;
} catch (error) {
  exitCode = 1;
  results.push({ id: 'runner', pass: false, failures: [{ check: 'runner', detail: String(error) }] });
} finally {
  await browser.close();
}
const payload = { pass: exitCode === 0, elapsedMs: Date.now() - started, results };
process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
process.exit(exitCode);
