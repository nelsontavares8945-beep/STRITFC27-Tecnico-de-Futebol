// Fails when server/public/ is not identical to tecnico-futebol/.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.resolve(here, '..', '..', 'tecnico-futebol');
const target = path.resolve(here, '..', 'public');

const problems = [];
const sourceFiles = new Set(readdirSync(source).filter((n) => statSync(path.join(source, n)).isFile()));
const targetFiles = new Set(readdirSync(target).filter((n) => statSync(path.join(target, n)).isFile()));

for (const name of sourceFiles) {
  if (!targetFiles.has(name)) { problems.push(`falta em server/public: ${name}`); continue; }
  const a = readFileSync(path.join(source, name));
  const b = readFileSync(path.join(target, name));
  if (!a.equals(b)) problems.push(`diferente de tecnico-futebol: ${name}`);
}
for (const name of targetFiles) {
  if (!sourceFiles.has(name)) problems.push(`arquivo extra em server/public: ${name}`);
}

if (problems.length) {
  console.error('server/public está desatualizado:\n- ' + problems.join('\n- '));
  console.error('Rode: npm run sync-public');
  process.exit(1);
}
console.log('server/public está igual a tecnico-futebol.');
