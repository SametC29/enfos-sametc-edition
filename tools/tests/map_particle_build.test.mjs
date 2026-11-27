import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const repo=fileURLToPath(new URL('../../',import.meta.url));
const hash=value=>createHash('sha256').update(value).digest('hex');
function fixture(t,options={}) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'enfos-map-particles-'));
  t.after(()=>{
    const target=path.resolve(root);
    assert.equal(path.dirname(target),path.resolve(os.tmpdir()));
    assert.ok(path.basename(target).startsWith('enfos-map-particles-'));
    fs.rmSync(target,{recursive:true,force:true});
  });
  const write=(file,data)=>{const p=path.join(root,file);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data);};
  const read=file=>fs.readFileSync(path.join(root,file));
  for(const file of ['tools/build_map_theme.mjs','tools/check_map.mjs','tools/prepare_workshop_release.mjs','tools/lib/material-tint.mjs','tools/lib/workshop_payload.mjs','tools/lib/kv.mjs']) {
    write(file,fs.readFileSync(path.join(repo,file)));
  }
  write('package.json','{"type":"module"}');write('sdk/package.json','{"type":"module"}');
  write('sdk/dist/dota/vpk.js',`import fs from 'node:fs';export class Vpk {
    static async open(file){const files=JSON.parse(fs.readFileSync(file,'utf8'));return {
      read:async name=>{if(!(name in files))throw Error('Missing fixture source '+name);return Buffer.from(files[name],'base64');}
    };}
  }`);
  const alias='particles/legacy/fountain.vpcf_c',source='particles/native/fountain_loop.vpcf_c';
  const config={version:2,workshopId:'12345',referenceTitle:'fixture',map:'enfos',theme:'fixture',
    approvedMapSha256:hash(Buffer.from('preserved fixture geometry')),
    materials:{},tints:{},particleAliases:{[options.unsafe?'../escape.vpcf_c':alias]:source}};
  write('content/map-theme.json',JSON.stringify(config));
  const outputs={'maps/enfos.vpk':Buffer.from('preserved fixture geometry'),
    'materials/overviews/enfos.vmat_c':Buffer.from('fixture overview material'),
    'materials/overviews/enfos_tga_5c43ce9c.vtex_c':Buffer.from('fixture overview texture'),
    [alias]:Buffer.from('unique native particle fixture bytes')};
  const reference=Object.fromEntries(Object.entries(outputs).filter(([p])=>p!==alias).map(([p,b])=>[p,b.toString('base64')]));
  write('reference.vpk',JSON.stringify(reference));
  write('dota/game/dota/pak01_dir.vpk',JSON.stringify(options.missing?{}:{[source]:outputs[alias].toString('base64')}));
  write('game/maps/enfos.vpk','original geometry sentinel');
  const run=(tool,args=[])=>spawnSync(process.execPath,[path.join(root,'tools',tool),...args],{
    cwd:root,encoding:'utf8',env:{...process.env,DOTA2_WORKSHOP_MCP_DIR:path.join(root,'sdk'),
      DOTA2_PATH:path.join(root,'dota'),ENFOS_REFERENCE_VPK:path.join(root,'reference.vpk')},
  });
  const state=()=>JSON.stringify(Object.keys(outputs).concat('map-theme-build.json').map(file=>{
    const target=path.join(root,'game',file);return [file,fs.existsSync(target)?hash(fs.readFileSync(target)):null];
  }));
  function seedBuilt() {
    for(const [file,data]of Object.entries(outputs))write('game/'+file,data);
    write('game/map-theme-build.json',JSON.stringify({version:2,configSha256:hash(read('content/map-theme.json')),
      files:Object.entries(outputs).map(([file,data])=>({path:file,source:file===alias?source:file,sha256:hash(data)}))}));
  }
  return {root,write,read,run,state,seedBuilt,outputs,alias,source};
}

test('map generation copies native particle aliases and then checks without changing bytes',t=>{
  const f=fixture(t),result=f.run('build_map_theme.mjs');
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(f.read('game/'+f.alias),f.outputs[f.alias]);
  const manifest=JSON.parse(f.read('game/map-theme-build.json'));
  assert.equal(manifest.files.find(x=>x.path===f.alias)?.source,f.source);
  const before=f.state(),checked=f.run('build_map_theme.mjs',['--check']);
  assert.equal(checked.status,0,checked.stderr);assert.deepEqual(JSON.parse(checked.stdout).changed,[]);
  assert.equal(f.state(),before);
});

test('read-only generation detects stale outputs without touching the approved map or manifest',t=>{
  const f=fixture(t),before=f.state(),result=f.run('build_map_theme.mjs',['--check']);
  assert.equal(result.status,1,result.stderr);assert.equal(f.state(),before);
  assert.ok(JSON.parse(result.stdout).changed.includes(f.alias));
});

test('a missing late native particle aborts before rewriting any map dependency',t=>{
  const f=fixture(t,{missing:true}),before=f.state(),result=f.run('build_map_theme.mjs');
  assert.notEqual(result.status,0);assert.match(result.stderr,/Missing fixture source/);
  assert.equal(f.state(),before);
});

test('invalid alias destination aborts before any output write',t=>{
  const f=fixture(t,{unsafe:true}),before=f.state(),result=f.run('build_map_theme.mjs');
  assert.notEqual(result.status,0);assert.equal(f.state(),before);
});

test('changed reference geometry cannot silently replace the approved map during particle regeneration',t=>{
  const f=fixture(t),before=f.state(),source=JSON.parse(f.read('reference.vpk'));
  source['maps/enfos.vpk']=Buffer.from('unapproved replacement geometry').toString('base64');
  f.write('reference.vpk',JSON.stringify(source));
  const result=f.run('build_map_theme.mjs');assert.notEqual(result.status,0);
  assert.equal(f.state(),before);
});

test('map integrity rejects a stale configuration and omitted configured particle aliases',t=>{
  const f=fixture(t);f.seedBuilt();assert.equal(f.run('check_map.mjs').status,0);
  const config=JSON.parse(f.read('content/map-theme.json'));config.theme='new fixture theme';
  f.write('content/map-theme.json',JSON.stringify(config));
  assert.notEqual(f.run('check_map.mjs').status,0,'changed config must require reviewed regeneration');
  f.seedBuilt();const manifest=JSON.parse(f.read('game/map-theme-build.json'));
  manifest.files=manifest.files.filter(x=>x.path!==f.alias);f.write('game/map-theme-build.json',JSON.stringify(manifest));
  assert.notEqual(f.run('check_map.mjs').status,0,'a current config hash cannot excuse missing expected outputs');
});

test('local package preparation includes compiled particles with their exact bytes',t=>{
  const f=fixture(t);f.seedBuilt();
  f.write('game/addoninfo.txt','"AddonInfo" { "maps" "enfos" }');
  f.write('game/scripts/vscripts/addon_game_mode.lua','-- fixture entrypoint');
  f.write('workshop/release.json',JSON.stringify({appid:'570',publishedfileid:'12345',visibility:'0',title:'Fixture',version:'fixture'}));
  const result=f.run('prepare_workshop_release.mjs');assert.equal(result.status,0,result.stderr);
  const manifest=JSON.parse(f.read('release/workshop/manifest.json'));
  const particle=manifest.files.find(x=>x.path===f.alias);
  assert.ok(particle,'Compiled particle must be included by the release folder allowlist');
  assert.equal(particle.sha256,hash(f.outputs[f.alias]));assert.equal(particle.size,f.outputs[f.alias].length);
  assert.ok(f.read('release/workshop/content/'+manifest.archive).includes(f.outputs[f.alias]));
});

test('every missing direct particle in the approved map has a built, recorded native alias',()=>{
  const inventory=JSON.parse(fs.readFileSync(path.join(repo,'docs/audit/MAP_ENTITY_SOURCE_REVIEW_2026-11-24.json')));
  const config=JSON.parse(fs.readFileSync(path.join(repo,'content/map-theme.json')));
  const manifest=JSON.parse(fs.readFileSync(path.join(repo,'game/map-theme-build.json')));
  const expected=inventory.directResources.missing.map(x=>x.compiled).sort();
  assert.equal(expected.length,7);
  assert.deepEqual(Object.keys(config.particleAliases||{}).sort(),expected);
  for(const output of expected) {
    const row=manifest.files.find(x=>x.path===output);assert.ok(row,output+' absent from protected dependency manifest');
    assert.equal(row.source,config.particleAliases[output]);
    assert.equal(hash(fs.readFileSync(path.join(repo,'game',output))),row.sha256,output);
  }
});
