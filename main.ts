import { readdirSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repository = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(repository, 'out'));
const shots = JSON.parse(readFileSync(join(repository, 'shots.json'), 'utf8'));

function verifyScreenshots(root) {
  for (const shot of shots) {
    const screenshot = join(root, 'screenshots', shot.name);
    if (!existsSync(screenshot)) throw new Error('Missing expected screenshot: ' + screenshot);
  }
}

// Walk the two public trees explicitly so packaging never depends on a shell.
function copyTree(source, target) {
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name), to = join(target, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) copyFileSync(from, to);
    else throw new Error('Unsupported package entry: ' + from);
  }
}

verifyScreenshots(repository);
mkdirSync(destination, { recursive: true });
copyTree(join(repository, 'game'), join(destination, 'game'));
copyTree(join(repository, 'screenshots'), join(destination, 'screenshots'));
verifyScreenshots(destination);
console.log('Build info: EMBERWAKE · ' + shots.length + ' staged shots');
const dossier = buildDossier(repository, { title: 'EMBERWAKE', text_max_bytes: 4 * 1024 * 1024 });
writeFileSync(join(destination, 'dossier.json'), dossier);
const written = readFileSync(join(destination, 'dossier.json'));
if (!written.equals(Buffer.from(dossier))) throw new Error('Dossier write verification failed');
if (!existsSync(join(destination, 'game', 'index.html')) || !existsSync(join(destination, 'screenshots'))) throw new Error('Incomplete package');
console.log('EMBERWAKE packaged: game/, screenshots/, dossier.json (' + written.length + ' bytes)');
