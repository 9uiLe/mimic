import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

interface BehaviorCase {
  id: string;
  requirement: string;
  oracle: { status: string; source: string; section: string; quotation: string };
  input: Record<string, unknown>;
  expected: unknown;
  assumptions: string[];
  implementation: string;
  test: string;
  supportingFiles: string[];
  supportingFileSets?: string[];
  testName: string;
  mutation: { description: string; find: string; replace: string; assertionMessage: string };
}

interface TestRun {
  phase: string;
  exitCode: number;
  testSha256: string;
  transcript: string;
}

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

function recordValue(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown, label: string): asserts value is string {
  assert.equal(typeof value, 'string', `${label} must be a string`);
  assert.ok(value, `${label} must not be empty`);
}

function confinedPath(directory: string, relativePath: string): string {
  requiredText(relativePath, 'registered path');
  const absolutePath = path.resolve(directory, relativePath);
  assert.ok(
    !path.isAbsolute(relativePath) && absolutePath.startsWith(`${directory}${path.sep}`),
    `registered path escapes the isolated copy: ${relativePath}`,
  );
  return absolutePath;
}

function parseSupportingFileSets(value: unknown): Record<string, string[]> {
  assert.ok(recordValue(value) && value.schemaVersion === 1 && recordValue(value.sets),
    'unsupported supporting-file-set schema');
  const sets: Record<string, string[]> = {};
  for (const [name, paths] of Object.entries(value.sets)) {
    requiredText(name, 'supporting set name');
    assert.ok(Array.isArray(paths) && paths.length, `supporting set is empty: ${name}`);
    for (const relativePath of paths) {
      requiredText(relativePath, 'supporting set path');
      confinedPath(repositoryRoot, relativePath);
    }
    assert.equal(new Set(paths).size, paths.length, `supporting set repeats paths: ${name}`);
    sets[name] = paths;
  }
  return sets;
}

function parseCases(registryValue: unknown, supportingFileSets: Record<string, string[]>): BehaviorCase[] {
  assert.ok(recordValue(registryValue) && registryValue.schemaVersion === 1, 'unsupported behavior-case schema');
  assert.ok(Array.isArray(registryValue.cases) && registryValue.cases.length, 'behavior cases must not be empty');
  const registeredIds = new Set<string>();
  for (const candidateCase of registryValue.cases) {
    assert.ok(recordValue(candidateCase), 'each behavior case must be an object');
    for (const field of ['id', 'requirement', 'implementation', 'test', 'testName']) {
      requiredText(candidateCase[field], `behavior case ${field}`);
    }
    assert.ok(recordValue(candidateCase.oracle), 'behavior case requires its independent oracle');
    for (const field of ['status', 'source', 'section', 'quotation']) requiredText(candidateCase.oracle[field], `oracle ${field}`);
    assert.ok(['confirmed', 'assumption', 'current-record'].includes(String(candidateCase.oracle.status)), 'unknown oracle status');
    assert.ok(recordValue(candidateCase.input) && 'expected' in candidateCase, 'behavior case requires input and expected result');
    assert.ok(Array.isArray(candidateCase.assumptions), 'behavior case requires explicit assumptions');
    assert.ok(candidateCase.assumptions.every((assumption: unknown) => typeof assumption === 'string'), 'invalid assumption');
    assert.ok(Array.isArray(candidateCase.supportingFiles), 'behavior case requires supportingFiles');
    for (const supportPath of candidateCase.supportingFiles) requiredText(supportPath, 'supporting file');
    if (candidateCase.supportingFileSets !== undefined) {
      assert.ok(Array.isArray(candidateCase.supportingFileSets), 'supportingFileSets must be an array');
      for (const name of candidateCase.supportingFileSets) {
        requiredText(name, 'supporting set reference');
        assert.ok(supportingFileSets[name], `unknown supporting file set: ${name}`);
      }
    }
    assert.ok(recordValue(candidateCase.mutation), 'behavior case requires a mutation');
    for (const field of ['description', 'find', 'replace', 'assertionMessage']) {
      requiredText(candidateCase.mutation[field], `mutation ${field}`);
    }
    assert.notEqual(candidateCase.mutation.find, candidateCase.mutation.replace, 'mutation must alter the implementation');
    const caseId = String(candidateCase.id);
    assert.ok(!registeredIds.has(caseId), `duplicate behavior case ${caseId}`);
    registeredIds.add(caseId);
  }
  return registryValue.cases as unknown as BehaviorCase[];
}

async function executeTest(
  directory: string,
  behaviorCase: BehaviorCase,
  phase: string,
  fixedTest: Buffer,
): Promise<TestRun> {
  const snapshotTest = await readFile(confinedPath(directory, behaviorCase.test));
  assert.ok(snapshotTest.equals(fixedTest), `${phase}: test changed during the proof`);
  const testNamePattern = `^${RegExp.escape(behaviorCase.testName)}$`;
  const testArguments = ['test', `./${behaviorCase.test}`, '--test-name-pattern', testNamePattern];
  const execution = spawnSync(process.execPath, testArguments, {
    cwd: directory,
    encoding: 'utf8',
    timeout: 30_000,
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
  });
  if (execution.error) throw execution.error;
  assert.equal(execution.signal, null, `${phase}: test was interrupted`);
  assert.notEqual(execution.status, null, `${phase}: test did not complete`);
  const transcript = `${execution.stdout}${execution.stderr}`;
  const failedMutation = phase === 'intentional-error';
  if (failedMutation) {
    assert.equal(execution.status, 1, `mutant must fail by an assertion, not tooling: ${transcript}`);
    assert.ok(transcript.includes(`(fail) ${behaviorCase.testName}`), `registered test did not fail: ${transcript}`);
    assert.ok(transcript.includes('AssertionError'), `failure was not an assertion: ${transcript}`);
    assert.ok(transcript.includes(behaviorCase.mutation.assertionMessage), `wrong assertion failed: ${transcript}`);
    assert.ok(!/SyntaxError|Cannot find module|ModuleNotFound|timed? ?out/i.test(transcript), `tooling failure: ${transcript}`);
  } else {
    assert.equal(execution.status, 0, `${phase}: normal implementation must pass: ${transcript}`);
    assert.ok(transcript.includes(`(pass) ${behaviorCase.testName}`), `registered test did not execute: ${transcript}`);
  }
  assert.ok((await readFile(confinedPath(directory, behaviorCase.test))).equals(fixedTest), 'test changed after execution');
  return { phase, exitCode: execution.status!, testSha256: sha256(fixedTest), transcript };
}

async function verifyCase(behaviorCase: BehaviorCase, supportingFileSets: Record<string, string[]>) {
  const oracleText = await readFile(confinedPath(repositoryRoot, behaviorCase.oracle.source), 'utf8');
  assert.ok(oracleText.includes(`## ${behaviorCase.oracle.section}`), 'registered oracle section is missing');
  assert.ok(oracleText.includes(behaviorCase.oracle.quotation), 'registered oracle statement is missing');
  const implementationPath = confinedPath(repositoryRoot, behaviorCase.implementation);
  const testPath = confinedPath(repositoryRoot, behaviorCase.test);
  const originalImplementation = await readFile(implementationPath);
  const originalTest = await readFile(testPath);
  const implementationText = originalImplementation.toString('utf8');
  assert.equal(implementationText.split(behaviorCase.mutation.find).length, 2, 'mutation must match the source exactly once');
  const mutatedImplementation = implementationText.replace(behaviorCase.mutation.find, behaviorCase.mutation.replace);
  const isolatedDirectory = await mkdtemp(path.join(os.tmpdir(), 'mimic-behavior-proof-'));
  try {
    const sharedFiles = (behaviorCase.supportingFileSets || []).flatMap(name => supportingFileSets[name]!);
    const snapshotPaths = new Set([behaviorCase.implementation, behaviorCase.test, ...behaviorCase.supportingFiles, ...sharedFiles]);
    for (const relativePath of snapshotPaths) {
      const snapshotPath = confinedPath(isolatedDirectory, relativePath);
      await mkdir(path.dirname(snapshotPath), { recursive: true });
      await writeFile(snapshotPath, await readFile(confinedPath(repositoryRoot, relativePath)));
    }
    const snapshotImplementation = confinedPath(isolatedDirectory, behaviorCase.implementation);
    const normal = await executeTest(isolatedDirectory, behaviorCase, 'normal', originalTest);
    await writeFile(snapshotImplementation, mutatedImplementation);
    const incorrect = await executeTest(isolatedDirectory, behaviorCase, 'intentional-error', originalTest);
    await writeFile(snapshotImplementation, originalImplementation);
    const restored = await executeTest(isolatedDirectory, behaviorCase, 'restored', originalTest);
    return {
      id: behaviorCase.id,
      requirement: behaviorCase.requirement,
      oracle: behaviorCase.oracle,
      input: behaviorCase.input,
      expected: behaviorCase.expected,
      assumptions: behaviorCase.assumptions,
      implementationSha256: sha256(originalImplementation),
      testSha256: sha256(originalTest),
      mutation: behaviorCase.mutation,
      detectedAssertion: behaviorCase.mutation.assertionMessage,
      stages: [normal, incorrect, restored],
    };
  } finally {
    await rm(isolatedDirectory, { recursive: true, force: true });
    assert.ok((await readFile(implementationPath)).equals(originalImplementation), 'repository implementation changed during proof');
    assert.ok((await readFile(testPath)).equals(originalTest), 'repository test changed during proof');
  }
}

async function main() {
  const { values } = parseArgs({
    options: { case: { type: 'string' }, report: { type: 'string' }, shard: { type: 'string' } },
    strict: true,
  });
  const registryDirectory = path.join(repositoryRoot, '.quality/behavior-cases');
  const registryFiles = (await readdir(registryDirectory)).filter(file => file.endsWith('.json')).sort();
  assert.ok(registryFiles.length, 'behavior case registry must not be empty');
  const registries = await Promise.all(registryFiles.map(async file => ({ file, bytes: await readFile(path.join(registryDirectory, file)) })));
  const supportingSetsBytes = await readFile(path.join(repositoryRoot, '.quality/behavior-supporting-files.json'));
  const supportingFileSets = parseSupportingFileSets(JSON.parse(supportingSetsBytes.toString('utf8')));
  const allCases = parseCases({
    schemaVersion: 1,
    cases: registries.flatMap(({ file, bytes }) => {
      const registry: unknown = JSON.parse(bytes.toString('utf8'));
      assert.ok(recordValue(registry) && registry.schemaVersion === 1, `unsupported behavior-case schema: ${file}`);
      assert.ok(Array.isArray(registry.cases) && registry.cases.length, `behavior cases must not be empty: ${file}`);
      return registry.cases;
    }),
  }, supportingFileSets);
  let selectedCases = allCases;
  if (values.shard !== undefined) {
    assert.equal(values.case, undefined, '--case and --shard cannot be combined');
    assert.match(values.shard, /^[1-9][0-9]*\/[1-9][0-9]*$/, '--shard must use positive integers in I/N format');
    const [indexText, countText] = values.shard.split('/');
    const index = Number(indexText);
    const count = Number(countText);
    assert.ok(Number.isSafeInteger(index) && Number.isSafeInteger(count) && index <= count,
      '--shard requires safe integers with I <= N');
    selectedCases = allCases.filter((_, position) => position % count === index - 1);
    assert.ok(selectedCases.length, `empty behavior shard: ${values.shard}`);
  } else if (values.case) {
    selectedCases = allCases.filter(behaviorCase => behaviorCase.id === values.case);
    assert.ok(selectedCases.length, `unknown or empty behavior case selection: ${values.case}`);
  }
  const caseResults = [];
  for (const behaviorCase of selectedCases) caseResults.push(await verifyCase(behaviorCase, supportingFileSets));
  const reportPath = path.resolve(repositoryRoot, values.report || 'output/quality/behavior-proof.json');
  await mkdir(path.dirname(reportPath), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify({
    schemaVersion: 1,
    executedAt: new Date().toISOString(),
    registrySha256: Object.fromEntries(registries.map(({ file, bytes }) => [file, sha256(bytes)])),
    supportingSetsSha256: sha256(supportingSetsBytes),
    cases: caseResults,
  }, null, 2)}\n`);
  for (const result of caseResults) {
    console.log(`${result.id}: normal PASS -> assertion FAIL -> restored PASS; fixed test ${result.testSha256}`);
    console.log(`Detected assertion: ${result.detectedAssertion}`);
  }
  console.log(`Evidence: ${path.relative(repositoryRoot, reportPath)}`);
}

if (import.meta.main) main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
