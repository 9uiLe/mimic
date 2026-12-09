import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'bun:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (file: string) => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const repositoryUrl = /https:\/\/(?:raw\.githubusercontent\.com\/9uiLe\/mimic\/refs\/heads\/main|github\.com\/9uiLe\/mimic\/blob\/main)\/([^)#\s]+)/g;

test('both marketplaces install the mimic plugin whose Claude and Codex manifests agree', async () => {
  const claude = await readJson('.claude-plugin/marketplace.json');
  const codex = await readJson('.agents/plugins/marketplace.json');
  const sources = [
    claude.plugins.find((plugin: { name: string }) => plugin.name === 'mimic')?.source,
    codex.plugins.find((plugin: { name: string }) => plugin.name === 'mimic')?.source?.path,
  ];
  assert.deepEqual(sources, ['./plugins/mimic', './plugins/mimic'], 'both marketplaces must point at the shared plugin directory');
  const manifests = await Promise.all(['.claude-plugin', '.codex-plugin'].map(folder => readJson(`plugins/mimic/${folder}/plugin.json`)));
  assert.deepEqual(manifests.map(manifest => [manifest.name, manifest.version]), [['mimic', manifests[0].version], ['mimic', manifests[0].version]],
    'Claude and Codex manifests must name and version the same plugin');
});

test('each bundled skill is named after its folder and describes when to use it', async () => {
  const skills = await readdir(path.join(root, 'plugins/mimic/skills'));
  assert.ok(skills.length > 0, 'the plugin must bundle a skill');
  for (const skill of skills) {
    const source = await readFile(path.join(root, 'plugins/mimic/skills', skill, 'SKILL.md'), 'utf8');
    assert.match(source, new RegExp(`^---\\nname: ${skill}\\ndescription: \\S`), `${skill}: frontmatter must name the folder and describe the skill`);
  }
});

test('repository URLs that external agents fetch resolve to files on this branch', async () => {
  const skills = await readdir(path.join(root, 'plugins/mimic/skills'));
  const files = ['README.md', 'plugins/README.md', ...skills.map(skill => `plugins/mimic/skills/${skill}/SKILL.md`)];
  for (const file of files) {
    const targets = [...(await readFile(path.join(root, file), 'utf8')).matchAll(repositoryUrl)].map(match => match[1]!);
    assert.ok(targets.length > 0, `${file}: must link the shared workflow`);
    for (const target of targets) assert.ok(existsSync(path.join(root, decodeURI(target))), `${file}: fetched URL must resolve to ${target}`);
  }
});
