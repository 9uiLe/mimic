import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'bun:test';

test('the behavior proof runs only the registered literal test name in every phase', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mimic-behavior-test-'));
  const testName = 'target (literal) [x]+? .*';
  const assertionMessage = 'fixture detects mutation';
  try {
    const verifier = 'scripts/quality/verify-behavior.ts';
    const registry = '.quality/behavior-cases/fixture.json';
    await mkdir(path.join(directory, path.dirname(verifier)), { recursive: true });
    await mkdir(path.join(directory, path.dirname(registry)), { recursive: true });
    await copyFile(new URL(`../${verifier}`, import.meta.url), path.join(directory, verifier));
    await writeFile(path.join(directory, '.quality/behavior-supporting-files.json'), '{"schemaVersion":1,"sets":{}}');
    await writeFile(path.join(directory, 'oracle.md'), '## Contract\nThe value must be true.\n');
    await writeFile(path.join(directory, 'implementation.ts'), 'export const value = true;\n');
    await writeFile(path.join(directory, 'fixture.test.ts'), `
import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { value } from './implementation.ts';
test(${JSON.stringify(testName)}, () => assert.equal(value, true, ${JSON.stringify(assertionMessage)}));
test(${JSON.stringify(`${testName} suffix`)}, () => assert.fail('sibling test must be filtered'));
test('missing name suffix', () => assert.equal(value, true, ${JSON.stringify(assertionMessage)}));
`);

    async function runProof(registeredName: string) {
      await writeFile(path.join(directory, registry), JSON.stringify({ schemaVersion: 1, cases: [{
        id: 'fixture', requirement: 'The value must be true.', input: {}, expected: true, assumptions: [],
        oracle: { status: 'confirmed', source: 'oracle.md', section: 'Contract', quotation: 'The value must be true.' },
        implementation: 'implementation.ts', test: 'fixture.test.ts', supportingFiles: [], testName: registeredName,
        mutation: { description: 'Set value false', find: '= true', replace: '= false', assertionMessage },
      }] }));
      const result = spawnSync(process.execPath, [verifier], { cwd: directory, encoding: 'utf8', timeout: 10_000 });
      if (result.error) throw result.error;
      return result;
    }

    const result = await runProof(testName);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /normal PASS -> assertion FAIL -> restored PASS/);

    const missing = await runProof('missing name');
    assert.equal(missing.status, 1, missing.stderr);
    assert.match(missing.stderr, /matched 0 tests/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
