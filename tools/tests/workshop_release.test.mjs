import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {Vpk} from './lib/embedded_vpk_fixture.mjs';
const repo=fileURLToPath(new URL('../../',import.meta.url));
const hash=data=>createHash('sha256').update(data).digest('hex');
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'enfos-release-audit-'));
 t.after(()=>{const target=path.resolve(root);assert.equal(path.dirname(target),path.resolve(os.tmpdir()));assert.ok(path.basename(target).startsWith('enfos-release-audit-'));fs.rmSync(target,{recursive:true,force:true});});
 const write=(file,data)=>{const target=path.join(root,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);};
 const read=file=>fs.readFileSync(path.join(root,file));
 for(const file of ['tools/prepare_workshop_release.mjs','tools/verify_workshop_release.mjs','tools/lib/kv.mjs','tools/lib/workshop_payload.mjs']){
  const source=process.env.ENFOS_RELEASE_BASELINE_TOOLS&&file.startsWith('tools/')&&!file.startsWith('tools/lib/')?path.join(process.env.ENFOS_RELEASE_BASELINE_TOOLS,path.basename(file)):path.join(repo,file);
  if(fs.existsSync(source))write(file,fs.readFileSync(source));
 }
 write('tools/check_map.mjs',"console.log('fixture map gate');");
 write('reader.mjs',fs.readFileSync(path.join(repo,'tools/tests/lib/embedded_vpk_fixture.mjs')));
 write('package.json','{"type":"module"}');
 const config={appid:'570',publishedfileid:'12345',visibility:'1',title:'Fixture release',version:'1',changenote:'Fixture change'};
 write('workshop/release.json',JSON.stringify(config));
 write('game/addoninfo.txt','"AddonInfo" { "maps" "enfos enfos_test" "enfos" { "MaxPlayers" "10" } "enfos_test" { "MaxPlayers" "1" } }');
 write('game/scripts/vscripts/addon_game_mode.lua','-- fixture entrypoint');
 write('game/maps/enfos.vpk','approved fixture geometry');
 write('game/map-theme-build.json',JSON.stringify({files:[{path:'maps/enfos.vpk',sha256:hash(read('game/maps/enfos.vpk'))}]}));
 write('release/workshop/preview.png',Buffer.from('89504e470d0a1a0a','hex'));
 const run=tool=>spawnSync(process.execPath,[path.join(root,'tools',tool)],{cwd:root,encoding:'utf8',env:{...process.env,ENFOS_VPK_READER:process.env.ENFOS_RELEASE_FIXTURE_READER||path.join(root,'reader.mjs')},timeout:30000});
 const prepare=()=>{const r=run('prepare_workshop_release.mjs');assert.equal(r.status,0,r.stderr);};
 const verify=()=>run('verify_workshop_release.mjs');
 const fail=(r,reason)=>assert.notEqual(r.status,0,reason+'\n'+r.stdout+r.stderr);
 const state=()=>JSON.stringify(['manifest.json','workshop.vdf','preview.png','content/12345.vpk','content/publish_data.txt'].map(p=>[p,hash(read('release/workshop/'+p))]));
 return {root,write,read,run,prepare,verify,fail,state,config};
}

test('an unchanged locally assembled archive verifies read-only and strips the Tools arena',async t=>{
 const f=fixture(t);f.prepare();const before=f.state();const r=f.verify();assert.equal(r.status,0,r.stderr);assert.equal(f.state(),before);
 const manifest=JSON.parse(f.read('release/workshop/manifest.json'));assert.ok(manifest.files.some(x=>x.path==='scripts/vscripts/addon_game_mode.lua'));
 const archive=await Vpk.open(path.join(f.root,'release/workshop/content',manifest.archive));
 const addon=(await archive.read('addoninfo.txt')).toString();assert.match(addon,/"maps"\s+"enfos"/);assert.doesNotMatch(addon,/enfos_test/);
});

test('adding a new runtime Lua module after preparation invalidates the old package',t=>{
 const f=fixture(t);f.prepare();const before=f.state();f.write('game/scripts/vscripts/new_required.lua','return {}');
 f.fail(f.verify(),'New source module cannot be omitted');assert.equal(f.state(),before);
});

test('adding a compiled particle after preparation cannot pass through the old manifest',t=>{
 const f=fixture(t);f.prepare();f.write('game/particles/new/effect.vpcf_c','new compiled particle');f.fail(f.verify(),'New asset cannot be omitted');
});

test('renamed and deleted payload files still require rebuilding',t=>{
 const f=fixture(t);f.prepare();fs.renameSync(path.join(f.root,'game/scripts/vscripts/addon_game_mode.lua'),path.join(f.root,'game/scripts/vscripts/renamed.lua'));
 f.fail(f.verify(),'Renamed entrypoint cannot verify');
});

test('new nested Panorama source requires a compiled counterpart during verification and preparation',t=>{
 const f=fixture(t);f.prepare();f.write('game/panorama/scripts/custom_game/nested/new.js','var fresh=true;');
 f.fail(f.verify(),'Nested source has no compiled sibling');const before=f.state();f.fail(f.run('prepare_workshop_release.mjs'),'Nested source must not bypass preparation gate');assert.equal(f.state(),before);
});

test('changed Panorama source is bound to the package even if old timestamps are restored',t=>{
 const f=fixture(t);f.write('game/panorama/scripts/custom_game/panel.js','var state=1;');f.write('game/panorama/scripts/custom_game/panel.vjs_c','compiled fixture');f.prepare();
 f.write('game/panorama/scripts/custom_game/panel.js','var state=2;');fs.utimesSync(path.join(f.root,'game/panorama/scripts/custom_game/panel.js'),new Date(1000),new Date(1000));
 f.fail(f.verify(),'Changed source cannot hide behind mtime');
});

test('stale compiled Panorama is rejected again at verification time',t=>{
 const f=fixture(t);f.write('game/panorama/scripts/custom_game/panel.js','var state=1;');f.write('game/panorama/scripts/custom_game/panel.vjs_c','compiled fixture');f.prepare();
 fs.utimesSync(path.join(f.root,'game/panorama/scripts/custom_game/panel.js'),new Date(Date.now()+10000),new Date(Date.now()+10000));f.fail(f.verify(),'Stale compilation cannot pass');
});

test('Tools-only map edits and unsupported debugger files stay outside the release payload',t=>{
 const f=fixture(t);f.prepare();f.write('game/maps/enfos_test.vpk','private test arena');f.write('game/panorama_debugger.cfg','private settings');
 const r=f.verify();assert.equal(r.status,0,r.stderr);
});

test('modified release configuration cannot silently reuse a differently described prepared artifact',t=>{
 const f=fixture(t);f.prepare();f.config.version='2';f.config.changenote='New release';f.write('workshop/release.json',JSON.stringify(f.config));
 f.fail(f.verify(),'Config changed after build');
});

test('the archive identity and saved VDF must match the current project ID and local upload paths',t=>{
 const f=fixture(t);f.prepare();let vdf=f.read('release/workshop/workshop.vdf').toString();
 f.write('release/workshop/workshop.vdf',vdf.replace('"publishedfileid" "12345"','"publishedfileid" "98765"'));
 f.fail(f.verify(),'Saved identity mismatch');
 f.write('release/workshop/workshop.vdf',vdf.replaceAll(f.root.replaceAll('\\','/'),'X:/some-other-project'));
 f.fail(f.verify(),'VDF cannot upload an unverified folder');
});

test('preparation refreshes moved local paths while retaining the saved Workshop identity and visibility',t=>{
 const f=fixture(t);f.prepare();let vdf=f.read('release/workshop/workshop.vdf').toString().replaceAll(f.root.replaceAll('\\','/'),'X:/previous-location');
 f.write('release/workshop/workshop.vdf',vdf);f.prepare();const fresh=f.read('release/workshop/workshop.vdf').toString();
 assert.ok(fresh.includes(f.root.replaceAll('\\','/')));assert.match(fresh,/"publishedfileid"\s+"12345"/);assert.match(fresh,/"visibility"\s+"1"/);
 const r=f.verify();assert.equal(r.status,0,r.stderr);
});

test('duplicate manifest membership is rejected even if the declared entry count is unchanged',t=>{
 const f=fixture(t);f.prepare();const manifest=JSON.parse(f.read('release/workshop/manifest.json'));
 manifest.files[1]=manifest.files[0];f.write('release/workshop/manifest.json',JSON.stringify(manifest));f.fail(f.verify(),'Duplicate manifest entries cannot hide omissions');
});


test('nested Panorama compilation is a preparation gate even before an old package exists',t=>{
 const f=fixture(t);f.write('game/panorama/layout/custom_game/nested/panel.xml','<root />');
 f.fail(f.run('prepare_workshop_release.mjs'),'Nested source must be compiled');assert.ok(!fs.existsSync(path.join(f.root,'release/workshop/manifest.json')));
});

test('a self-consistent renamed archive cannot masquerade as the saved project item',t=>{
 const f=fixture(t);f.prepare();const manifest=JSON.parse(f.read('release/workshop/manifest.json'));
 fs.renameSync(path.join(f.root,'release/workshop/content',manifest.archive),path.join(f.root,'release/workshop/content/98765.vpk'));
 manifest.archive='98765.vpk';manifest.publishedfileid='98765';f.write('release/workshop/manifest.json',JSON.stringify(manifest));
 f.fail(f.verify(),'Identity must bind config, VDF, manifest and archive filename');
});

test('changed existing runtime bytes, archive corruption and unexpected upload files remain failures',t=>{
 const f=fixture(t);f.prepare();f.write('game/scripts/vscripts/addon_game_mode.lua','-- changed entrypoint');f.fail(f.verify(),'Changed file must fail');
 f.prepare();f.write('release/workshop/content/12345.vpk','corrupted archive');f.fail(f.verify(),'Corrupted archive must fail');
 f.prepare();f.write('release/workshop/content/extra.txt','unexpected');f.fail(f.verify(),'Unexpected upload file must fail');
});

test('a rejected map-integrity subprocess cannot verify a prepared package',t=>{
 const f=fixture(t);f.prepare();f.write('tools/check_map.mjs',"throw Error('fixture map gate rejected');");f.fail(f.verify(),'Verify must rerun the existing map gate');
});


test('a new canonical content-only Panorama source cannot disappear from a prepared payload check',t=>{
 const f=fixture(t);f.prepare();f.write('content/panorama/scripts/custom_game/nested/new.js','var fresh=true;');
 f.fail(f.verify(),'Canonical content source also needs a compiled output');
});

test('changed canonical Panorama source cannot hide behind an unchanged game-side mirror',t=>{
 const f=fixture(t);for(const base of ['game','content'])f.write(base+'/panorama/scripts/custom_game/panel.js','var state=1;');
 f.write('game/panorama/scripts/custom_game/panel.vjs_c','compiled fixture');f.prepare();
 f.write('content/panorama/scripts/custom_game/panel.js','var state=2;');
 fs.utimesSync(path.join(f.root,'content/panorama/scripts/custom_game/panel.js'),new Date(1000),new Date(1000));
 f.fail(f.verify(),'Canonical source edit must invalidate the prepared state');
 f.fail(f.run('prepare_workshop_release.mjs'),'Divergent authored mirrors must be reconciled before build');
});

test('canonical content-only source with its fresh compiled game output remains supported',t=>{
 const f=fixture(t);f.write('content/panorama/scripts/custom_game/panel.js','var state=1;');f.write('game/panorama/scripts/custom_game/panel.vjs_c','compiled fixture');
 f.prepare();const r=f.verify();assert.equal(r.status,0,r.stderr);
});
