import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {runJakiroOrb} from './lib/jakiro_orb_fixture.mjs';
const revision=process.env.ENFOS_JAKIRO_FROST_ENTRY_REVISION;
let override='';
if(revision)for(const module of ['heroes/aghanim_manager','abilities/heroes/jakiro/e','abilities/heroes/jakiro/e_frost','abilities/heroes/jakiro/e_pair','abilities/heroes/jakiro/e_visuals']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';
}
const lua=body=>runJakiroOrb(body,override);
for(const method of ['IsNull','IsBuilding'])for(const entry of ['automatic','manual'])test(`${entry} Frost reserves the original record before target ${method} reentry`,()=>lua(`
h.shard=true;local entered=false
local original=t.${method}
t.${method}=function(self)
 local receipt=frost.enfosJakiroManualLaunch
 if not entered and (${entry==='automatic'?'true':"receipt and receipt.phase=='dispatching'"})then
  entered=true;automatic('frost',2)
 end
 return original(self)
end
${entry}('frost',1)
assert(entered and im.records[1] and not im.records[2])
assert(frost.spent==${entry==='automatic'?1:0} and count('perform_call')==${entry==='manual'?1:0})
land('frost',1);land('frost',2);land('frost',1);assert(frost.hits==1)
`));
test('Fire keeps its existing original-record reservation control',()=>lua(`
local entered=false;local original=t.IsNull
t.IsNull=function(self)if not entered then entered=true;automatic('fire',2)end;return original(self)end
automatic('fire',1);assert(entered and fm.records[1] and not fm.records[2] and fire.spent==1)
`));
for(const method of ['IsNull','IsBuilding'])test(`Frost contains target ${method} exceptions, releases entry and can recover`,()=>lua(`
local original=t.${method};t.${method}=function()error('native target query unavailable')end
for record=1,2 do
 assert(pcall(function()automatic('frost',record)end));assert(not im.enfosJakiroOrbEntryToken and not im.proccing)
end
assert(warnings==1 and count('resource_call')==0 and next(im.records)==nil)
t.${method}=original;automatic('frost',3)
assert(frost.spent==1 and im.records[3] and not im.enfosJakiroOrbEntryFailure)
`));
for(const mode of ['client','closed','proccing'])test(`${mode} Frost entry does not query a target or submit resources`,()=>lua(`
local reads=0;t.IsNull=function()reads=reads+1;return false end;t.IsBuilding=function()reads=reads+1;return false end
${mode==='client'?'server=false':mode==='closed'?'im.closed=true':'im.proccing=true'}
automatic('frost');assert(reads==0 and count('resource_call')==0 and count('perform_call')==0)
`));
test('Frost rejects malformed event types before accessing them',()=>lua(`
for _,event in ipairs({true,19})do assert(pcall(function()im:OnAttack(event)end))end
assert(count('resource_call')==0 and next(im.records)==nil)
`));
for(const mode of ['foreign_attacker','missing_record'])test(`${mode} Frost entry cannot query the supplied target`,()=>lua(`
local reads=0;t.IsNull=function()reads=reads+1;return false end;t.IsBuilding=function()reads=reads+1;return false end
im:OnAttack({attacker=${mode==='foreign_attacker'?'{}':'h'},target=t,record=${mode==='missing_record'?'nil':'1'}})
assert(reads==0 and count('resource_call')==0 and next(im.records)==nil)
`));
for(const shard of [false,true])test(`Frost still rejects buildings on manual and automatic entry with shard=${shard}`,()=>lua(`
h.shard=${shard};t.building=true
automatic('frost');manual('frost');assert(count('resource_call')==0 and count('perform_call')==0 and next(im.records)==nil)
`));
for(const entry of ['automatic','manual'])test(`ordinary ${entry} Frost still funds one record and terminal cleanup prevents impact`,()=>lua(`
${entry}('frost',1);assert(im.records[1] and frost.spent==${entry==='automatic'?1:0})
im:OnAttackFail({attacker=h,target=t,record=1});land('frost',1)
assert(frost.hits==0 and next(im.records)==nil)
`));
test('Frost entry policy is independently snapshotted',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).jakiroFrostEntryVersion=='jakiro-frost-entry-2026-11-30-1')
`));
