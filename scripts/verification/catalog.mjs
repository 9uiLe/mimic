import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function loadTasks() {
  const manifestPath = path.join(root, 'verification/tasks.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest.tasks) || manifest.tasks.length === 0) {
    throw new Error('task manifest is empty');
  }
  return manifest.tasks.map((task) => {
    if (!task.id || !task.domain) throw new Error('task manifest needs id and domain');
    const htmlPath = path.join(root, 'verification/tasks', task.id, 'index.html');
    const sourcePath = path.join(root, 'verification/tasks', task.id, 'source.json');
    if (!existsSync(htmlPath) || !existsSync(sourcePath)) {
      throw new Error(`missing task files for ${task.id}`);
    }
    return { id: task.id, domain: task.domain, htmlPath, sourcePath };
  });
}
