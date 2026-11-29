import {primaryHeroFixture} from './lib/primary_hero_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';
const abilities=parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt','utf8')).DOTAAbilities;
const hero=parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt','utf8')).DOTAHeroes.npc_dota_hero_disruptor;
const snapshot=JSON.parse(fs.readFileSync('docs/audit/DISRUPTOR_NATIVE_SOURCE_2026-11-23.json','utf8'));
const plain=v=>JSON.parse(JSON.stringify(v));

test('Disruptor retains finite native lightning, history, barriers and storm with current Fence Shard ownership',()=>{
 const archive=fs.readFileSync('docs/audit/sources/disruptor_native_hero_6989.txt');assert.equal(crypto.createHash('sha256').update(archive).digest('hex'),snapshot.archiveSha256);
 assert.equal(hero.HeroID,snapshot.fields.HeroID);assert.equal(hero.Role,'Support');assert.equal(hero.Ability6,'disruptor_kinetic_fence');
 for(const[i,n]of ['thunder_strike','glimpse','kinetic_field','static_storm','electromagnetic_repulsion'].entries()){
  const id='enfos_disruptor_'+n,a=abilities[id];assert.equal(hero['Ability'+(i+1)],id);assert.equal(a.BaseClass,'disruptor_'+n);assert.ok(isVerifiedNativeAbility(id,a));
  assert.equal(a.MaxLevel,'10');assert.equal(a.RequiredLevel,i===3?'5':'1');assert.equal(a.LevelsBetweenUpgrades,i===3?'5':'1');assert.equal(a.ScriptFile,undefined);
  if(i!==4)assert.equal(a.AbilityBehavior,snapshot.definitions['disruptor_'+n].AbilityBehavior);
 }
 for(const slot of [...Array.from({length:11},(_,i)=>i+7),19,25])assert.equal(hero['Ability'+slot],'generic_hidden');
 const q=abilities.enfos_disruptor_thunder_strike;assert.equal(q.HasShardUpgrade,'0');
 for(const k of ['strikes','strike_interval','radius','slow_duration','slow_amount','hits_units_inside_kinetic'])assert.deepEqual(plain(q.AbilityValues[k]),snapshot.definitions.disruptor_thunder_strike.AbilityValues[k],k);
 const w=abilities.enfos_disruptor_glimpse;assert.equal(w.AbilityUnitTargetType,'DOTA_UNIT_TARGET_HERO | DOTA_UNIT_TARGET_BASIC');
 assert.equal(w.AbilityCastRange,getAbilityValues(w).cast_range);assert.equal(getAbilityValues(w).backtrack_time,'4.0');assert.equal(getAbilityValues(w).min_damage,'25');
 assert.equal(getAbilityValues(w).AbilityCharges,'0');
 const e=abilities.enfos_disruptor_kinetic_field;assert.equal(e.HasShardUpgrade,'1');assert.deepEqual(plain(e.AbilityDraftExtraAbilities),snapshot.definitions.disruptor_kinetic_field.AbilityDraftExtraAbilities);
 for(const k of ['radius','formation_time','wall_thickness','tick_rate','strike_on_touch','strike_knockback_pct_tooltip_only','cooldown_share'])assert.deepEqual(plain(e.AbilityValues[k]),snapshot.definitions.disruptor_kinetic_field.AbilityValues[k],k);
 const r=abilities.enfos_disruptor_static_storm;assert.equal(r.HasScepterUpgrade,'1');
 for(const k of ['radius','pulses','duration'])assert.deepEqual(plain(r.AbilityValues[k]),snapshot.definitions.disruptor_static_storm.AbilityValues[k],k);
 const d=abilities.enfos_disruptor_electromagnetic_repulsion;assert.equal(d.Innate,undefined);assert.equal(d.AbilityBehavior,'DOTA_ABILITY_BEHAVIOR_PASSIVE');assert.equal(d.IsBreakable,'1');assert.equal(d.AbilityCooldown,'5');
 for(const[k,v]of Object.entries(snapshot.definitions.disruptor_electromagnetic_repulsion.AbilityValues))if(k!=='damage_per_int')assert.deepEqual(plain(d.AbilityValues[k]),v,k);
 assert.equal(getAbilityValues(d).damage_per_int.split(/\s+/).length,10);
 assert.equal(snapshot.definitions.disruptor_kinetic_fence.IsGrantedByShard,'1');assert.equal(snapshot.definitions.disruptor_kinetic_fence.MaxLevel,'1');
 assert.equal(abilities.disruptor_kinetic_fence,undefined,'keep native vector targeting and cleanup');
});

test('Disruptor reconciles native Fence only for consumed Shard, independent of Scepter/Blessing and generic Support effects',()=>{
 const lua=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
local server=true
function IsServer() return server end
local manager=require('heroes/aghanim_manager')
local helper={level=0,hidden=true,active=false,writes=0}
function helper:IsNull() return self.invalid==true end
function helper:GetLevel() return self.level end
function helper:SetLevel(v) self.level=v;self.writes=self.writes+1 end
function helper:IsHidden() return self.hidden end
function helper:SetHidden(v) self.hidden=v;self.writes=self.writes+1 end
function helper:IsActivated() return self.active end
function helper:SetActivated(v) self.active=v;self.writes=self.writes+1 end
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_disruptor' end
function hero:FindAbilityByName(name)
    if name=='enfos_disruptor_static_storm' and self.owned then return {IsNull=function() return false end} end
    if name=='disruptor_kinetic_fence' and not self.missing then return helper end
end
function hero:IsRealHero() return true end
function hero:IsIllusion() return self.illusion==true end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory() return self.stored end
local genericMods={}
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or genericMods[name]==true
end
local shardAdds=0
manager.OnScepterAcquired=function() genericMods.modifier_enfos_scepter_upgrade=true end
manager.OnScepterLost=function() genericMods.modifier_enfos_scepter_upgrade=nil end
manager.OnShardAcquired=function() genericMods.modifier_enfos_shard_upgrade=true;shardAdds=shardAdds+1 end
manager.OnShardLost=function() genericMods.modifier_enfos_shard_upgrade=nil end
${primaryHeroFixture('hero')}
local function update() manager:UpdateHeroAghanimState(hero,'Support') end
update();assert(helper.level==0 and helper.hidden and not helper.active and not manager:HasShard(hero))
hero.scepter=true;update();assert(helper.level==0,'Scepter does not grant the Shard fence')
hero.shard=true;update();assert(helper.level==1 and helper.active and not helper.hidden and shardAdds==1)
local writes=helper.writes
update();assert(helper.writes==writes and shardAdds==1)
hero.scepter,hero.blessing=false,true
update();assert(helper.active and manager:HasScepter(hero))
hero.blessing=false;update();assert(helper.active,'Scepter loss preserves consumed Shard')
hero.shard=false;update();assert(helper.level==0 and helper.hidden and not helper.active)
hero.shard=true;hero.illusion=true
update();assert(helper.level==0)
hero.illusion=false;server=false
update();assert(helper.level==0)
server=true;hero.missing=true
update();assert(helper.level==0)
hero.missing=false;helper.invalid=true
update();assert(helper.level==0)
helper.invalid=false;update();assert(helper.level==1)
local m={GetParent=function() return hero end,role='Support'}
assert(modifier_enfos_scepter_upgrade.IsHidden(m))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(m,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(m,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(m))
assert(modifier_enfos_shard_upgrade.GetModifierHealAmplify_PercentageSource(m)==0)
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierHealAmplify_PercentageSource(m)==25)
print('PASS Disruptor native upgrades')
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:lua,encoding:'utf8'});assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'');assert.match(r.stdout,/PASS Disruptor native upgrades/);
});

test('Disruptor localizes current Field/Fence Shard and item mute without advertising obsolete ground Thunder Strike',()=>{
 for(const locale of ['english','turkish','russian','schinese']){
  const{Tokens:t}=JSON.parse(fs.readFileSync('localization/'+locale+'.json','utf8'));
  for(const n of ['thunder_strike','glimpse','kinetic_field','static_storm','electromagnetic_repulsion']){assert.ok(t['DOTA_Tooltip_Ability_enfos_disruptor_'+n]);assert.ok(t['DOTA_Tooltip_Ability_enfos_disruptor_'+n+'_Description'])}
  assert.ok(t.DOTA_Tooltip_Ability_enfos_disruptor_kinetic_field_shard_description);assert.ok(t.DOTA_Tooltip_Ability_enfos_disruptor_static_storm_scepter_description);assert.ok(t.DOTA_Tooltip_Ability_disruptor_kinetic_fence_Description);
  assert.equal(t.DOTA_Tooltip_Ability_enfos_disruptor_thunder_strike_shard_description,undefined);
 }
});
