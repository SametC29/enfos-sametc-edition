// Compiled maps are ignored by Git. Detect an accidental placeholder rebuild.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'game/map-theme-build.json'), 'utf8'));
const configData = fs.readFileSync(path.join(root, 'content/map-theme.json'));
const config = JSON.parse(configData);
if (manifest.configSha256 !== createHash('sha256').update(configData).digest('hex')) throw new Error('Stale map/theme configuration; review and regenerate dependencies.');
const expected = new Set(['maps/enfos.vpk', 'materials/overviews/enfos.vmat_c', 'materials/overviews/enfos_tga_5c43ce9c.vtex_c',
  ...Object.keys(config.materials), ...Object.keys(config.tints), ...Object.keys(config.particleAliases || {})]);
if (manifest.files.length !== expected.size || manifest.files.some(file => !expected.delete(file.path)) || expected.size) {
  throw new Error('Map/theme manifest must contain every configured output exactly once.');
}
if (!/^[a-f0-9]{64}$/.test(config.approvedMapSha256 || '')
    || manifest.files.find(file => file.path === 'maps/enfos.vpk').sha256 !== config.approvedMapSha256) {
  throw new Error('Map/theme manifest cannot replace the approved geometry hash.');
}
for (const file of manifest.files) {
  const target = path.resolve(root, 'game', file.path);
  if (!target.startsWith(path.join(root, 'game') + path.sep)) throw new Error('Invalid manifest path');
  if (!fs.existsSync(target)) throw new Error('Missing local map dependency: ' + file.path);
  const actual = createHash('sha256').update(fs.readFileSync(target)).digest('hex');
  if (actual !== file.sha256) throw new Error(file.path + ': differs from approved map/theme; do not compile the old placeholder VMAP');
}
console.log('Map/theme integrity: all ' + manifest.files.length + ' recorded files match.');
