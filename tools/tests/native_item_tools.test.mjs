import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseKV} from '../lib/kv.mjs';

const repo=fileURLToPath(new URL('../../',import.meta.url));
const targets=['game/scripts/npc/npc_items_custom.txt','game/scripts/vscripts/economy/ascended_shop.lua',
  'docs/audit/ASCENDED_NATIVE_SNAPSHOT.json',...['turkish','english','russian','schinese'].map(lang=>`localization/${lang}.json`)];
const sha=text=>createHash('sha256').update(text).digest('hex');
function fixture(t,options={}) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'enfos-native-item-tools-'));
  t.after(()=>{
    const resolved=path.resolve(root),parent=path.resolve(os.tmpdir());
    assert.equal(path.dirname(resolved),parent);
    assert.ok(path.basename(resolved).startsWith('enfos-native-item-tools-'));
    fs.rmSync(resolved,{recursive:true,force:true});
  });
  const write=(name,text)=>{const file=path.join(root,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,text);};
  const shop=fs.readFileSync(path.join(repo,targets[1]),'utf8');
  const entries=[...shop.matchAll(/id = "(item_ascended_[^"]+)", baseItem = "([^"]+)"/g)]
    .map(m=>({id:m[1],base:m[2]})).filter(x=>!x.id.endsWith('aghanims_blessing'));
  assert.equal(entries.length,30);
  const nativeItems='"DOTAAbilities" { "Version" "1" '+entries.map(({base},i)=>`"${base}" {
    "ItemCost" "${1000+i}" "AbilityBehavior" "DOTA_ABILITY_BEHAVIOR_NO_TARGET"
    "AbilityValues" { "bonus_damage" "10" "duration" "3" }
    ${options.duplicateSelected&&i===0?'"ItemCost" "999"':''}
  }`).join('\n')+`
    "item_unused" { "ItemPurchasable" "0" "ItemPurchasable" "1" "ItemCost" "1" "ItemCost" "2" }
    "item_component" { "ItemCost" "5" }
    "item_recipe_fixture" { "ItemCost" "100" "ItemResult" "${entries[0].base}"
      "ItemRequirements" { "01" "item_component" } }
  }`;
  const bundle={'scripts/npc/items.txt':nativeItems};
  for(const lang of ['turkish','english','russian','schinese']) {
    const text='"lang" { "Tokens" { '+entries.map(({base},i)=>[
      ...(options.missingLocale&&lang==='schinese'&&i===29?[]:[`"DOTA_Tooltip_Ability_${base}" "Native${i}"`]),
      `"DOTA_Tooltip_Ability_${base}_Description" "Native description${i}"`,
    ].join('\n')).join('\n')+' } }';
    bundle[`resource/localization/abilities_${lang}.txt`]=text;
    write(`localization/${lang}.json`,JSON.stringify({Tokens:{keep:'sentinel',enfos_stat_damage:'Damage',
      DOTA_Tooltip_Ability_item_ascended_aghanims_blessing_Description:'Preserve Blessing'}}));
  }
  write('bundle.json',JSON.stringify(bundle));
  write('sdk/package.json','{"type":"module"}');
  write('sdk/dist/dota/vpk.js',`import fs from 'node:fs';export class Vpk {
    static async open(){return {readText:async name=>{
      const bundle=JSON.parse(fs.readFileSync(process.env.ENFOS_NATIVE_FIXTURE_BUNDLE,'utf8'));
      if(!(name in bundle))throw Error('Missing fixture native source '+name);return bundle[name];
    }}};
  }`);
  write('dota/game/dota/steam.inf','ClientVersion=fixture\nSourceRevision=fixture\n');
  write(targets[0],'"DOTAItems" { "item_ascended_aghanims_blessing" { "BaseClass" "item_lua" } }');
  write(targets[1],shop);write(targets[2],'{}\n');
  const read=name=>fs.readFileSync(path.join(root,name),'utf8');
  const hashes=()=>Object.fromEntries(targets.map(name=>[name,sha(read(name))]));
  const run=(tool,args=[])=>spawnSync(process.execPath,[path.join(repo,'tools',tool),...args],{
    cwd:root,encoding:'utf8',env:{...process.env,ENFOS_WORKSHOP_MCP:path.join(root,'sdk'),
      ENFOS_DOTA_ROOT:path.join(root,'dota'),ENFOS_NATIVE_FIXTURE_BUNDLE:path.join(root,'bundle.json')},
  });
  return {root,read,run,hashes,entries,nativeItems};
}

test('native Ascended --check plans all outputs without modifying files despite unrelated duplicate fields',t=>{
  const f=fixture(t),before=f.hashes();
  const result=f.run('generate_ascended_native.mjs',['--check']);
  assert.equal(result.status,1,result.stderr);
  assert.equal(result.stderr,'');
  const report=JSON.parse(result.stdout);
  assert.equal(report.items,30);assert.equal(report.nativeEntries,33);
  assert.deepEqual(report.changed,targets);
  assert.deepEqual(f.hashes(),before);
  assert.equal(report.sourceSHA256,sha(f.nativeItems));
});

test('generation validates and writes all30 native derivatives and four locales, then checks idempotently',t=>{
  const f=fixture(t);
  const generated=f.run('generate_ascended_native.mjs');
  assert.equal(generated.status,0,generated.stderr);
  const items=parseKV(f.read(targets[0])).DOTAItems;
  assert.equal(Object.keys(items).length,31);
  for(const {id,base} of f.entries) {
    assert.equal(items[id].BaseClass,base);assert.equal(items[id].ItemPurchasable,'0');
    assert.equal(items[id].AbilityValues.bonus_damage,'12');assert.equal(items[id].AbilityValues.duration,'3');
  }
  assert.equal(items.item_ascended_aghanims_blessing.BaseClass,'item_lua');
  for(const file of targets.slice(3)) {
    const {Tokens}=JSON.parse(f.read(file));assert.equal(Tokens.keep,'sentinel');
    for(const {id} of f.entries) assert.match(Tokens[`DOTA_Tooltip_Ability_${id}`],/^★ Native/);
  }
  const snapshot=JSON.parse(f.read(targets[2]));
  assert.equal(snapshot.schema,2);assert.equal(snapshot.items.length,30);
  assert.equal(snapshot.sourceSHA256,sha(f.nativeItems));assert.match(snapshot.build,/ClientVersion=fixture/);
  const before=f.hashes(),checked=f.run('generate_ascended_native.mjs',['--check']);
  assert.equal(checked.status,0,checked.stderr);assert.deepEqual(JSON.parse(checked.stdout).changed,[]);
  assert.deepEqual(f.hashes(),before);
});

test('a late missing native locale name aborts before any output write',t=>{
  const f=fixture(t,{missingLocale:true}),before=f.hashes();
  const result=f.run('generate_ascended_native.mjs');
  assert.notEqual(result.status,0);assert.match(result.stderr,/Missing Valve name schinese/);
  assert.deepEqual(f.hashes(),before);
});

function allAttributesFixture(t) {
  const f=fixture(t),file=path.join(f.root,'bundle.json');
  const bundle=JSON.parse(fs.readFileSync(file,'utf8'));
  bundle['scripts/npc/items.txt']=bundle['scripts/npc/items.txt'].replaceAll('"bonus_damage" "10"','"bonus_all_stats" "10"');
  fs.writeFileSync(file,JSON.stringify(bundle));
  return f;
}

for(const missing of ['turkish','schinese']) test(`missing ${missing} stat label rejects generation before any output writes`,t=>{
  const f=allAttributesFixture(t);
  for(const lang of ['turkish','english','russian','schinese'].filter(x=>x!==missing)) {
    const file=path.join(f.root,`localization/${lang}.json`),data=JSON.parse(fs.readFileSync(file));
    data.Tokens.enfos_stat_all_stats='translated';fs.writeFileSync(file,JSON.stringify(data));
  }
  const ready=f.hashes();
  const result=f.run('generate_ascended_native.mjs');
  assert.notEqual(result.status,0,'Raw native fields must not become player-facing card labels');
  assert.ok(result.stderr.includes(`Missing translated Ascended stat label ${missing}/enfos_stat_all_stats`),result.stderr);
  assert.deepEqual(f.hashes(),ready);
});

test('generated all-attribute cards use each locale label and preserve native20% values',t=>{
  const f=allAttributesFixture(t);
  const labels={turkish:'tüm özellikler',english:'all attributes',russian:'все атрибуты',schinese:'全属性'};
  for(const [lang,label] of Object.entries(labels)) {
    const file=path.join(f.root,`localization/${lang}.json`),data=JSON.parse(fs.readFileSync(file));
    data.Tokens.enfos_stat_all_stats=label;fs.writeFileSync(file,JSON.stringify(data));
  }
  const result=f.run('generate_ascended_native.mjs');assert.equal(result.status,0,result.stderr);
  for(const [lang,label] of Object.entries(labels)) {
    const {Tokens}=JSON.parse(f.read(`localization/${lang}.json`));
    for(const {id} of f.entries) assert.equal(Tokens['enfos_ascended_card_'+id],label+': 10 → 12');
    assert.equal(Tokens.keep,'sentinel');
  }
});

test('ambiguous selected native data fails explicitly without writing any files',t=>{
  const f=fixture(t,{duplicateSelected:true}),before=f.hashes();
  const result=f.run('generate_ascended_native.mjs');
  assert.notEqual(result.status,0);assert.match(result.stderr,/duplicate key ItemCost/);
  assert.deepEqual(f.hashes(),before);
});

test('recipe check reads only required fields, detects no missing component and never writes its report',t=>{
  const f=fixture(t),before=f.hashes();
  const result=f.run('audit_native_recipes.mjs',['--check']);
  assert.equal(result.status,1,result.stderr);assert.equal(result.stderr,'');
  const report=JSON.parse(result.stdout);
  assert.equal(report.recipes,1);assert.equal(report.paid,1);assert.equal(report.localOverrides,0);
  assert.deepEqual(report.unresolved,[]);assert.equal(report.check,true);assert.equal(report.changed,true);
  assert.equal(fs.existsSync(path.join(f.root,'docs/audit/NATIVE_RECIPES.json')),false);
  assert.deepEqual(f.hashes(),before);
  const generated=f.run('audit_native_recipes.mjs');assert.equal(generated.status,0,generated.stderr);
  assert.deepEqual(f.hashes(),before);
  const checked=f.run('audit_native_recipes.mjs',['--check']);assert.equal(checked.status,0,checked.stderr);
  assert.equal(JSON.parse(checked.stdout).changed,false);
});

test('unknown arguments abort both tools before native reads or output writes',t=>{
  const f=fixture(t),before=f.hashes();
  for(const tool of ['generate_ascended_native.mjs','audit_native_recipes.mjs']) {
    const result=f.run(tool,['--unrecognized']);
    assert.notEqual(result.status,0);assert.match(result.stderr,/Use \[--check\]/);
  }
  assert.deepEqual(f.hashes(),before);
});

test('regeneration removes obsolete owned tooltip keys and stale casing aliases while preserving authored content',t=>{
  const f=fixture(t),id=f.entries[0].id;
  for(const file of targets.slice(3)) {
    const data=JSON.parse(f.read(file));
    data.Tokens[`DOTA_Tooltip_Ability_${id}_removed_native_label`]='Obsolete';
    data.Tokens[`DOTA_Tooltip_ability_${id}_Description`]='Stale lower-case description';
    fs.writeFileSync(path.join(f.root,file),JSON.stringify(data));
  }
  const result=f.run('generate_ascended_native.mjs');assert.equal(result.status,0,result.stderr);
  for(const file of targets.slice(3)) {
    const {Tokens}=JSON.parse(f.read(file));
    assert.equal(Tokens[`DOTA_Tooltip_Ability_${id}_removed_native_label`],undefined);
    assert.equal(Tokens[`DOTA_Tooltip_ability_${id}_Description`],undefined);
    assert.match(Tokens[`DOTA_Tooltip_Ability_${id}_Description`],/^Native description0/);
    assert.equal(Tokens.keep,'sentinel');
    assert.equal(Tokens.DOTA_Tooltip_Ability_item_ascended_aghanims_blessing_Description,'Preserve Blessing');
  }
});

test('shipped native derivatives keep purchase and refund catalog costs aligned with their source snapshot',()=>{
  const items=parseKV(fs.readFileSync(path.join(repo,targets[0]),'utf8')).DOTAItems;
  const shop=fs.readFileSync(path.join(repo,targets[1]),'utf8');
  const snapshot=JSON.parse(fs.readFileSync(path.join(repo,targets[2]),'utf8'));
  const rows=[...shop.matchAll(/id = "(item_ascended_[^"]+)", baseItem = "([^"]+)"[^\n]*?gold = (\d+)/g)];
  assert.equal(snapshot.schema,2);assert.equal(snapshot.items.length,30);
  assert.match(snapshot.sourceSHA256,/^[a-f0-9]{64}$/);
  assert.match(snapshot.build,/SourceRevision=\d+/);
  const ids=new Set();
  for(const {id,base,nativeCost} of snapshot.items) {
    assert.equal(ids.has(id),false,`Duplicate snapshot entry ${id}`);ids.add(id);
    const matches=rows.filter(row=>row[1]===id);assert.equal(matches.length,1,id);
    assert.equal(matches[0][2],base,id);assert.equal(Number(matches[0][3]),nativeCost,id);
    assert.equal(Number(items[id].ItemCost),nativeCost,id);
    assert.equal(items[id].BaseClass,base,id);assert.equal(items[id].ItemPurchasable,'0',id);
    assert.equal(items[base],undefined,`Native item must not be locally overridden: ${base}`);
  }
  assert.equal(Object.keys(items).filter(id=>id.startsWith('item_ascended_')).length,31);
});
