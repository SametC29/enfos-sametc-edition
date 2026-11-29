import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {runJakiroOrb} from './lib/jakiro_orb_fixture.mjs';
const revision=process.env.ENFOS_JAKIRO_FROST_BONUS_REVISION;
let override='';
if(revision)for(const module of ['abilities/shared/pve_helpers','heroes/aghanim_manager','abilities/heroes/jakiro/e','abilities/heroes/jakiro/e_frost','abilities/heroes/jakiro/e_pair','abilities/heroes/jakiro/e_visuals']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';
}
const lua=body=>runJakiroOrb(`
DAMAGE_TYPE_MAGICAL=2;DOTA_DAMAGE_FLAG_REFLECTION=16;bit={band=function(a,b)return a & b end}
t.IsDebuffImmune=function(self)return self.immune==true end
local mod=setmetatable({caster=h,ability=frost,parent=t,SetHasCustomTransmitterData=function()end,
 SendBuffRefreshToClients=function()end},modifier_enfos_jakiro_liquid_frost_debuff)
function mod:GetCaster()local x=self.caster;visit('bonus_caster');return x end
function mod:GetAbility()local x=self.ability;visit('bonus_ability');return x end
function mod:GetParent()local x=self.parent;visit('bonus_parent');return x end
mod:OnCreated({slow=15,bonus=8})
local calls,accepted,damageMode=0,0,nil
function ApplyDamage(info)
 calls=calls+1;assert(info.victim==t and info.attacker==h and info.ability==frost and info.damage_type==2 and (info.damage_flags or 0)==0)
 visit('bonus_native_before')
 if damageMode=='before'then error('native bonus error before effect')end
 accepted=accepted+info.damage;visit('bonus_native_after')
 if damageMode=='after'then error('native bonus error after effect')end
 return info.damage
end
local function event(n)return {unit=t,attacker=h,damage=n or 11,damage_flags=0}end
local function proc(n)mod:OnTakeDamage(event(n))end
`+body,override);
for(const mode of ['before','after'])for(const refresh of [false,true])test(`native ${mode} failure releases Frost bonus without replay; refresh=${refresh}`,()=>lua(`
damageMode='${mode}';assert(pcall(proc));assert(calls==1 and accepted==${mode==='before'?0:8} and not mod.proccing)
assert(not mod.enfosFrostBonusToken and warnings==1)
${refresh?'mod:OnRefresh({slow=20,bonus=16})':''}
assert(calls==1);damageMode=nil;proc(23)
assert(calls==2 and accepted==${(mode==='before'?0:8)+(refresh?16:8)} and not mod.enfosFrostBonusFailure)
`));
test('repeated native failures warn once and release each entry, then a fresh event succeeds',()=>lua(`
damageMode='before';assert(pcall(proc));assert(pcall(proc));assert(calls==2 and accepted==0 and warnings==1 and not mod.proccing)
damageMode=nil;proc(29);assert(calls==3 and accepted==8 and not mod.enfosFrostBonusFailure)
`));
test('failure diagnostics cannot strand Frost bonus even if warning delivery throws',()=>lua(`
Log.Warn=function()error('diagnostic delivery unavailable')end
damageMode='after';assert(pcall(proc));assert(calls==1 and accepted==8 and not mod.proccing)
damageMode=nil;proc(31);assert(calls==2 and accepted==16)
`));
test('optional trace failure cannot escape or roll back an accepted bonus',()=>lua(`
package.loaded['lib/hero_trace'].Log=function()error('optional trace unavailable')end
assert(pcall(proc));assert(calls==1 and accepted==8 and not mod.proccing)
assert(pcall(function()proc(23)end));assert(calls==2 and accepted==16)
`));
for(const method of ['GetCaster','GetAbility','GetParent'])test(`Frost bonus ${method} reentry cannot pay the nested event`,()=>lua(`
local original=mod.${method};local entered=false
mod.${method}=function(self)if not entered then entered=true;proc(23)end;return original(self)end
proc();assert(entered and calls==1 and accepted==8 and not mod.proccing)
`));
for(const method of ['GetCaster','GetAbility','GetParent'])test(`Frost bonus ${method} errors are contained and a fresh event recovers`,()=>lua(`
local original=mod.${method};mod.${method}=function()error('native modifier query unavailable')end
assert(pcall(proc));assert(calls==0 and not mod.proccing)
mod.${method}=original;proc(23);assert(calls==1 and accepted==8)
`));
for(const stage of ['bonus_caster','bonus_ability','bonus_parent'])test(`modifier destruction during ${stage} prevents a new bonus`,()=>lua(`
once('${stage}',function()mod:OnDestroy()end);proc()
assert(mod.closed and calls==0 and not mod.proccing and not mod.enfosFrostBonusToken)
`));
test('destruction after native bonus application cannot replay its effect',()=>lua(`
once('bonus_native_after',function()mod:OnDestroy()end);proc();proc(23)
assert(calls==1 and accepted==8 and mod.closed and not mod.proccing)
`));
test('refresh during preparation cannot silently replace the captured bonus',()=>lua(`
once('bonus_caster',function()mod:OnRefresh({slow=20,bonus=16})end)
proc();assert(calls==0);proc(23);assert(calls==1 and accepted==16)
`));
for(const field of ['damage','inflictor'])test(`a ${field} mutation during preparation invalidates the old event`,()=>lua(`
local incoming=event();once('bonus_caster',function()incoming.${field}=${field==='damage'?29:'frost'} end)
mod:OnTakeDamage(incoming);assert(calls==0);proc(31);assert(calls==1 and accepted==8)
`));
test('an applied Frost debuff keeps snapshot bonus after caster death and paid E loss',()=>lua(`
h.alive=false;fire.rank=0;frost.rank=0;proc();assert(calls==1 and accepted==8)
`));
for(const mode of ['foreign_unit','foreign_attacker','self_inflictor','reflection','zero','immune','building','dead','removed_ability','removed_caster'])test(`Frost bonus preserves ${mode} exclusion`,()=>lua(`
local incoming=event()
${({foreign_unit:'incoming.unit={}',foreign_attacker:'incoming.attacker={}',self_inflictor:'incoming.inflictor=frost',reflection:'incoming.damage_flags=16',zero:'incoming.damage=0',immune:'t.immune=true',building:'t.building=true',dead:'t.alive=false',removed_ability:'frost.deleted=true',removed_caster:'h.deleted=true'})[mode]}
mod:OnTakeDamage(incoming);assert(calls==0 and not mod.proccing)
`));
for(const field of ['damage','bonus'])test(`unknown or nonfinite ${field} cannot authorize a new Frost bonus`,()=>lua(`
for _,value in ipairs({0/0,math.huge,-math.huge,'8',false,{},0,-1})do
 local incoming=event()
 ${field==='damage'?'incoming.damage=value':'mod.bonus=value'}
 assert(pcall(function()mod:OnTakeDamage(incoming)end));assert(calls==0 and not mod.proccing)
end
`));
for(const mode of ['client','closed'])test(`${mode} Frost bonus cannot apply damage`,()=>lua(`
${mode==='client'?'server=false':'mod:OnDestroy()'};proc();assert(calls==0)
`));
for(const field of ['caster','ability','parent'])test(`a ${field} rebind cannot redirect a prepared Frost bonus`,()=>lua(`
once('bonus_parent',function()mod.${field}=${field==='ability'?'fire':'{}'} end)
proc();assert(calls==0)
mod.caster=h;mod.ability=frost;mod.parent=t;proc(23);assert(calls==1 and accepted==8)
`));
test('a foreign ability caster cannot authorize this applied Frost debuff',()=>lua(`
frost.caster={};proc();assert(calls==0)
`));
test('native bonus callbacks cannot recurse into another bonus payout',()=>lua(`
once('bonus_native_before',function()proc(23)end);proc();assert(calls==1 and accepted==8 and not mod.proccing)
`));
test('bonus lifecycle policy is independently snapshotted',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).jakiroFrostBonusVersion=='jakiro-frost-bonus-2026-11-30-1')
`));
