import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createModuleMemberReader} from '../lib/lua_module_members.mjs';
const prefix='game/scripts/vscripts/';
const visual=`local V={} function V.Sound(t)t:EmitSound('sound')end function V.Art()local p='p.vpcf'end return V`;
function reader(source,modules={}){return createModuleMemberReader(new Map([[prefix+'hero.lua',source],...Object.entries(modules).map(([file,text])=>[prefix+file+'.lua',text])]))(source,prefix+'hero.lua');}
for(const syntax of [`require('lib/visual')`,`require "lib/visual"`])test(`literal import ${syntax} resolves only its called export`,()=>{
 const text=reader(`local fx=${syntax} function Hero:OnSpellStart()fx.Sound(self)end`,{'lib/visual':visual});
 assert.match(text,/EmitSound/);assert.doesNotMatch(text,/p\.vpcf/);
});
test('uninvoked imported sound does not become an inventory hint',()=>{
 assert.doesNotMatch(reader(`local fx=require('lib/visual') function Hero:OnSpellStart()fx.Art()end`,{'lib/visual':visual}),/EmitSound/);
});
test('identical namespace and method names in different files do not cross-link',()=>{
 const source=`local one=require('lib/one') local two=require('lib/two') function Hero:OnSpellStart()one.Play()end`;
 const text=reader(source,{'lib/one':`local V={} function V.Play()local p='one.vpcf'end return V`,'lib/two':`local V={} function V.Play(t)t:EmitSound('two')end return V`});
 assert.match(text,/one\.vpcf/);assert.doesNotMatch(text,/EmitSound/);
});
for(const change of [`fx={}`,`function Hero:Other(fx)fx.Sound(self)end`,`function Hero:Other()local fx={} fx.Sound(self)end`])test(`rebound or shadowed import stays unresolved: ${change}`,()=>{
 assert.equal(reader(`local fx=require('lib/visual') ${change} function Hero:OnSpellStart()fx.Sound(self)end`,{'lib/visual':visual}),'');
});
for(const expression of [`fx[method](self)`,`-- fx.Sound(self)\nlocal x='fx.Sound(self)'`])test(`dynamic/non-executed member reference is not guessed: ${expression}`,()=>{
 assert.equal(reader(`local fx=require('lib/visual') function Hero:OnSpellStart()${expression}end`,{'lib/visual':visual}),'');
});
test('nested exported calls resolve by file and cyclic calls terminate',()=>{
 const source=`local a=require('lib/a') function Hero:OnSpellStart()a.Run(self)end`;
 const text=reader(source,{'lib/a':`local B=require('lib/b') local A={} function A.Run(t)B.Play(t)end return A`,'lib/b':`local A=require('lib/a') local B={} function B.Play(t)t:EmitSound('s') A.Run(t)end return B`});
 assert.match(text,/EmitSound/);assert.equal((text.match(/function A.Run/g)||[]).length,1);
});
test('dynamic returned namespaces are not inferred as named exports',()=>{
 assert.equal(reader(`local fx=require('lib/visual') function Hero:OnSpellStart()fx.Sound(self)end`,{'lib/visual':`local V={} function V.Sound(t)t:EmitSound('s')end return choose(V)`}),'');
});
test('a method explicitly replaced by assignment is not treated as its old function',()=>{
 assert.equal(reader(`local fx=require('lib/visual') function Hero:OnSpellStart()fx.Sound(self)end`,{'lib/visual':`local V={} function V.Sound(t)t:EmitSound('s')end V.Sound=replacement return V`}),'');
});
test('read-only actual inventory prints delegated presentation and preserves contributor bytes even with --write',()=>{
 const file='docs/audit/HERO_ABILITY_CONTRACTS.json',before=fs.readFileSync(file);
 const result=spawnSync(process.execPath,['tools/audit_heroes_deep.mjs','--print','--write'],{encoding:'utf8',timeout:30000});
 assert.equal(result.status,0,result.stdout+result.stderr);assert.equal(result.stderr,'');
 assert.deepEqual(fs.readFileSync(file),before);
 const report=JSON.parse(result.stdout);assert.deepEqual(report,JSON.parse(before));
 assert.equal(report.heroes.find(h=>h.id==='npc_dota_hero_jakiro').abilities.find(a=>a.id==='enfos_jakiro_liquid_fire').hasSound,true);
});
