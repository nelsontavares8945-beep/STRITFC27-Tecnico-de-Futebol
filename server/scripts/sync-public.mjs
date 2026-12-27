// Copies the game files from tecnico-futebol/ into server/public/.
// Run after any change to the game: npm run sync-public
import { readdirSync, copyFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.resolve(here, '..', '..', 'tecnico-futebol');
const target = path.resolve(here, '..', 'public');

let count = 0;
for (const name of readdirSync(source)) {
  const from = path.join(source, name);
  if (!statSync(from).isFile()) continue;
  copyFileSync(from, path.join(target, name));
  count++;
}
console.log(`Copiados ${count} arquivos de ${source} para ${target}`);
