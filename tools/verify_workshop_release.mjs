// Independent archive reader supplied by the installed Dota MCP; no engine launch.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import {parseKV} from './lib/kv.mjs';
import {PAYLOAD_POLICY_VERSION,readReleaseConfig,checkWorkshopMap,collectWorkshopPayload,workshopText} from './lib/workshop_payload.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reader = process.env.ENFOS_VPK_READER || 'C:/Users/samet/.gemini/antigravity/mcp/dota2_workshop_mcp/dist/dota/vpk.js';
const release = path.join(root, 'release/workshop');
const manifest = JSON.parse(fs.readFileSync(path.join(release, 'manifest.json')));
const hash = data => createHash('sha256').update(data).digest('hex');
const {config,releaseConfigSha256}=readReleaseConfig(root);
if(manifest.schemaVersion!==2||manifest.payloadPolicyVersion!==PAYLOAD_POLICY_VERSION||manifest.releaseConfigSha256!==releaseConfigSha256)throw Error('Release configuration/payload policy changed; rebuild package');
if(manifest.publishedfileid!==config.publishedfileid||manifest.archive!==config.publishedfileid+'.vpk'||manifest.title!==config.title)throw Error('Prepared archive identity differs from project release');
const saved=parseKV(fs.readFileSync(path.join(release,'workshop.vdf'),'utf8'),'workshop.vdf').workshopitem;
if(!saved||saved.appid!=='570'||saved.publishedfileid!==config.publishedfileid)throw Error('VDF does not match project release identity');
for(const [key,expected]of Object.entries({contentfolder:path.join(release,'content'),previewfile:path.join(release,'preview.png')})){
 if(typeof saved[key]!=='string'||!path.isAbsolute(saved[key])||path.resolve(saved[key])!==path.resolve(expected))throw Error('VDF points outside verified local release: '+key);
}
if(saved.title!==workshopText(config.title))throw Error('VDF title differs from prepared release');
checkWorkshopMap(root);
const current=collectWorkshopPayload(root);
function checkInventory(recorded,expected,label){
 if(!Array.isArray(recorded)||recorded.length!==expected.length)throw Error(label+' inventory changed; rebuild package');
 const byPath=new Map(expected.map(file=>[file.path,file]));
 for(const file of recorded){
  const source=file&&byPath.get(file.path);
  if(!source||file.size!==source.size||file.sha256!==source.sha256)throw Error(label+' inventory/content changed; rebuild package: '+file?.path);
  byPath.delete(file.path);
 }
 if(byPath.size)throw Error(label+' inventory incomplete; rebuild package');
}
checkInventory(manifest.files,current.files,'Payload');
checkInventory(manifest.panoramaSources,current.panoramaSources,'Panorama source');
const {Vpk}=await import(pathToFileURL(reader));
const archivePath = path.join(release, 'content', manifest.archive);
if (hash(fs.readFileSync(archivePath)) !== manifest.archiveSha256) throw new Error('Archive changed after preparation');
const archive = await Vpk.open(archivePath);
if (archive.entries.size !== manifest.files.length) throw new Error('Entry count mismatch');
for (const file of manifest.files) {
  if (file.path.includes('..') || path.isAbsolute(file.path)) throw new Error('Invalid payload path');
  const bytes = await archive.read(file.path);
  if (bytes.length !== file.size || hash(bytes) !== file.sha256) throw new Error('Archive data mismatch: ' + file.path);
}
const map = JSON.parse(fs.readFileSync(path.join(root, 'game/map-theme-build.json')));
for (const file of map.files) if (hash(await archive.read(file.path)) !== file.sha256) throw new Error('Map integrity failure: ' + file.path);
const expected = [manifest.archive, 'publish_data.txt'].sort();
const actual = fs.readdirSync(path.join(release, 'content')).sort();
if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('Unexpected files in upload directory');
const preview = fs.readFileSync(path.join(release, 'preview.png'));
if (preview.length >= 1024 * 1024 || preview.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('Invalid PNG preview');
console.log(`Verified ${manifest.files.length} archived files, ${map.files.length} protected map files and PNG preview. Engine gameplay remains untested.`);
