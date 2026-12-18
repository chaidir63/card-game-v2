import { cpSync, mkdirSync, writeFileSync, realpathSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Stable, local-only export. Re-running writes identical bytes.
const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const sourceTrees = [join(root, 'game'), join(root, 'screenshots')];
if (output === realpathSync(root) || sourceTrees.some(path => output === path || output.startsWith(path + '/'))) {
  throw new Error('Choose an output directory separate from the source game and screenshots.');
}
const shots = join(root, 'screenshots');
if (!existsSync(shots) || readdirSync(shots).filter(name => name.endsWith('.jpg')).length !== 4) {
  throw new Error('Four real Chromium screenshots are required. Run node tools/shoot.mjs before exporting.');
}
mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(root, directory), join(output, directory), { recursive: true, force: true });
}
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`Exported Sunrise Parcel Parade to ${output} (${dossier.byteLength} dossier bytes)`);
