import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'bun:test';

test('the behavior proof runs the registered literal test names and partitions every case across shards', async () => {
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

    async function registerCases(ids: string[], registeredName: string) {
      await writeFile(path.join(directory, registry), JSON.stringify({ schemaVersion: 1, cases: ids.map(id => ({
        id, requirement: 'The value must be true.', input: {}, expected: true, assumptions: [],
        oracle: { status: 'confirmed', source: 'oracle.md', section: 'Contract', quotation: 'The value must be true.' },
        implementation: 'implementation.ts', test: 'fixture.test.ts', supportingFiles: [], testName: registeredName,
        mutation: { description: 'Set value false', find: '= true', replace: '= false', assertionMessage },
      })) }));
    }

    function runProof(...args: string[]) {
      const result = spawnSync(process.execPath, [verifier, ...args], { cwd: directory, encoding: 'utf8', timeout: 10_000 });
      if (result.error) throw result.error;
      return result;
    }

    function provenCases(...args: string[]) {
      const result = runProof(...args);
      assert.equal(result.status, 0, result.stderr);
      return Array.from(result.stdout.matchAll(/^(\S+): normal PASS -> assertion FAIL -> restored PASS/gm),
        ([, id]) => id);
    }

    await registerCases(['fixture'], 'missing name');
    const missing = runProof();
    assert.equal(missing.status, 1, missing.stderr);
    assert.match(missing.stderr, /matched 0 tests/);

    const ids = ['first', 'second', 'third', 'fourth', 'fifth'];
    await registerCases(ids, testName);
    assert.deepEqual(provenCases(), ids);
    assert.deepEqual(provenCases('--case', 'third'), ['third']);
    assert.deepEqual(provenCases('--shard', '1/4'), ['first', 'fifth']);
    assert.deepEqual(provenCases('--shard', '2/4'), ['second']);
    assert.deepEqual(provenCases('--shard', '3/4'), ['third']);
    assert.deepEqual(provenCases('--shard', '4/4'), ['fourth']);

    for (const shard of ['', '1', '1/2/3', '1.5/2', '1/ 2', '0/2', '1/0', '3/2', '1/9007199254740992', '6/6']) {
      const rejected = runProof('--shard', shard);
      assert.equal(rejected.status, 1, `expected shard ${JSON.stringify(shard)} to fail: ${rejected.stdout}`);
      assert.equal(rejected.stdout, '');
    }
    const combined = runProof('--case', 'third', '--shard', '1/4');
    assert.equal(combined.status, 1, combined.stdout);
    assert.match(combined.stderr, /--case and --shard cannot be combined/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
