import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(base, 'site');
const marker = path.join(output, '.bloom-generated');
let exists = false;
try {
  await readFile(marker, 'utf8');
  exists = true;
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
if (!exists) {
  try {
    const { stat } = await import('node:fs/promises');
    await stat(output);
    throw new Error('La carpeta site ya existe y no está marcada como generada.');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
} else {
  await rm(output, { recursive: true, force: true });
}
await mkdir(output, { recursive: true });
await cp(path.join(base, 'out'), output, { recursive: true });
await writeFile(marker, 'Generado por scripts/publish-static.mjs\n');
await writeFile(path.join(output, '.nojekyll'), '');
console.log('BLOOM está listo en bloom/site/.');
