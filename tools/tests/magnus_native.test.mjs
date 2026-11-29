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
const hero=parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt','utf8')).DOTAHeroes.npc_dota_hero_magnataur;
const snapshot=JSON.parse(fs.readFileSync('docs/audit/MAGNUS_NATIVE_SOURCE_2026-11-23.json','utf8'));
const plain=value=>JSON.parse(JSON.stringify(value));

test('Magnus preserves native displacement, self Empower and current auxiliary identity with focused BASIC targeting',()=>{
  const archive=fs.readFileSync('docs/audit/sources/magnataur_native_hero_6989.txt');
  assert.equal(crypto.createHash('sha256').update(archive).digest('hex'),snapshot.archiveSha256);
  assert.ok(snapshot.assets.every(asset=>asset.exists));
  assert.equal(hero.HeroID,snapshot.fields.HeroID);assert.equal(hero.Role,'Tank');
  assert.equal(hero.AttributePrimary,'DOTA_ATTRIBUTE_ALL');assert.equal(hero.Ability6,'magnataur_horn_toss');
  for(const[i,name]of ['shockwave','empower','skewer','reverse_polarity','solid_core'].entries()){
    const id='enfos_magnus_'+name,a=abilities[id];assert.equal(hero['Ability'+(i+1)],id);
    assert.equal(a.BaseClass,'magnataur_'+name);assert.ok(isVerifiedNativeAbility(id,a));
    assert.equal(a.MaxLevel,'10');assert.equal(a.RequiredLevel,i===3?'5':'1');assert.equal(a.LevelsBetweenUpgrades,i===3?'5':'1');
    assert.equal(a.ScriptFile,undefined,'native delivery and cleanup remain engine-owned');
    if(i!==4)assert.equal(a.AbilityBehavior,snapshot.definitions['magnataur_'+name].AbilityBehavior);
  }
  for(const slot of [...Array.from({length:11},(_,i)=>i+7),19,25])assert.equal(hero['Ability'+slot],'generic_hidden');
  const q=abilities.enfos_magnus_shockwave;
  for(const key of ['shock_speed','shock_width','movement_slow','slow_duration','pull_duration','pull_distance','max_level','return_damage_pct','return_shockwave_bonus_distance'])assert.deepEqual(plain(q.AbilityValues[key]),snapshot.definitions.magnataur_shockwave.AbilityValues[key],key);
  assert.equal(q.HasShardUpgrade,'0');
  const w=abilities.enfos_magnus_empower;
  for(const key of ['always_on','self_multiplier','cleave_starting_width','cleave_ending_width','cleave_distance','secondary_cleave_distance','self_multiplier_bonus_stack_duration'])assert.deepEqual(plain(w.AbilityValues[key]),snapshot.definitions.magnataur_empower.AbilityValues[key],key);
  const e=abilities.enfos_magnus_skewer;
  assert.equal(e.AbilityUnitTargetType,'DOTA_UNIT_TARGET_HERO | DOTA_UNIT_TARGET_BASIC');assert.equal(e.HasShardUpgrade,'1');
  for(const key of ['skewer_speed','skewer_radius','tree_radius','tree_hit_damage','cliff_hit_damage','terrain_hit_cooldown'])assert.deepEqual(plain(e.AbilityValues[key]),snapshot.definitions.magnataur_skewer.AbilityValues[key],key);
  assert.equal(e.AbilityValues.range.special_bonus_shard,'+300');
  const r=abilities.enfos_magnus_reverse_polarity;
  assert.equal(r.HasScepterUpgrade,'1');assert.deepEqual(plain(r.AbilityDraftExtraAbilities),snapshot.definitions.magnataur_reverse_polarity.AbilityDraftExtraAbilities);
  assert.equal(r.SpellImmunityType,snapshot.definitions.magnataur_reverse_polarity.SpellImmunityType);
  assert.equal(getAbilityValues(r).AbilityCooldown,'115');assert.equal(getAbilityValues(r).pull_radius,'430');
  const d=abilities.enfos_magnus_solid_core;
  assert.equal(d.Innate,undefined);assert.equal(d.IsBreakable,'1');assert.equal(d.AbilityBehavior,'DOTA_ABILITY_BEHAVIOR_PASSIVE');
  assert.equal(d.AbilityValues.knockback_reduction,'50');assert.equal(d.AbilityValues.slow_resistance.hero_levelup,undefined);
  assert.equal(getAbilityValues(d).slow_resistance.split(/\s+/).length,10);
  assert.ok(getAbilityValues(d).slow_resistance.split(/\s+/).every(value=>Number(value)<=53));
});

test('Magnus grants Horn Toss only for active Scepter and keeps Shard independent, bounded and idempotent',()=>{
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
function helper:SetLevel(value) self.level=value;self.writes=self.writes+1 end
function helper:IsHidden() return self.hidden end
function helper:SetHidden(value) self.hidden=value;self.writes=self.writes+1 end
function helper:IsActivated() return self.active end
function helper:SetActivated(value) self.active=value;self.writes=self.writes+1 end
local hero={stored=true,owned=true}
function hero:GetUnitName() return 'npc_dota_hero_magnataur' end
function hero:FindAbilityByName(name)
    assert(name~='magnataur_greater_shockwave' and name~='magnus_strength_of_joelrak','unassigned legacy abilities must remain untouched')
    if name=='enfos_magnus_reverse_polarity' and self.owned then return {IsNull=function() return false end} end
    if name=='magnataur_horn_toss' and not self.missing then return helper end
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
local acquired=0
manager.OnScepterAcquired=function() genericMods.modifier_enfos_scepter_upgrade=true;acquired=acquired+1 end
manager.OnScepterLost=function() genericMods.modifier_enfos_scepter_upgrade=nil end
manager.OnShardAcquired=function() genericMods.modifier_enfos_shard_upgrade=true end
manager.OnShardLost=function() genericMods.modifier_enfos_shard_upgrade=nil end
${primaryHeroFixture('hero')}
local function update() manager:UpdateHeroAghanimState(hero,'Tank') end
update();assert(helper.level==0 and helper.hidden and not helper.active and not manager:HasScepter(hero))
hero.shard=true;update();assert(helper.level==0,'Shard must not activate Scepter Horn Toss')
hero.scepter=true;update();assert(helper.level==1 and helper.active and not helper.hidden and acquired==1)
local writes=helper.writes
update();assert(helper.writes==writes and acquired==1)
hero.scepter,hero.blessing=false,true
update();assert(helper.active and acquired==1,'Blessing retains Horn Toss without a duplicate acquisition')
hero.blessing=false;update();assert(helper.level==0 and helper.hidden and not helper.active)
assert(manager:HasShard(hero),'losing Scepter must preserve consumed Shard')
hero.scepter=true;hero.illusion=true
update();assert(helper.level==0)
hero.illusion=false;server=false
update();assert(helper.level==0)
server=true;hero.missing=true
update();assert(helper.level==0,'missing helper must not be invented')
hero.missing=false;helper.invalid=true
update();assert(helper.level==0)
helper.invalid=false;update();assert(helper.level==1)
local modifier={GetParent=function() return hero end,role='Tank'}
assert(modifier_enfos_scepter_upgrade.IsHidden(modifier))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(modifier,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(modifier,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(modifier))
assert(modifier_enfos_shard_upgrade.GetModifierHealthBonus(modifier)==0)
function ApplyDamage() error('generic Tank reflect must remain suppressed') end
modifier_enfos_shard_upgrade.OnTakeDamage(modifier,{unit=hero,attacker={},original_damage=100})
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierHealthBonus(modifier)==350,'native non-Enfos Magnus remains isolated')
print('PASS Magnus native upgrades')
`;
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:lua,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);assert.equal(result.stderr,'');assert.match(result.stdout,/PASS Magnus native upgrades/);
});

test('Magnus localizes native self Empower, displacement and correct item owners in every language',()=>{
  for(const language of ['english','turkish','russian','schinese']){
    const{Tokens:t}=JSON.parse(fs.readFileSync('localization/'+language+'.json','utf8'));
    for(const name of ['shockwave','empower','skewer','reverse_polarity','solid_core']){
      assert.ok(t['DOTA_Tooltip_Ability_enfos_magnus_'+name]);assert.ok(t['DOTA_Tooltip_Ability_enfos_magnus_'+name+'_Description']);
    }
    assert.ok(t.DOTA_Tooltip_Ability_enfos_magnus_reverse_polarity_scepter_description);assert.ok(t.DOTA_Tooltip_Ability_enfos_magnus_skewer_shard_description);assert.ok(t.DOTA_Tooltip_Ability_magnataur_horn_toss_Description);
  }
  const t=JSON.parse(fs.readFileSync('localization/english.json','utf8')).Tokens;
  assert.match(t.DOTA_Tooltip_Ability_enfos_magnus_empower_Description,/always has Empower/);
  assert.match(t.DOTA_Tooltip_Ability_enfos_magnus_empower_Description,/Ranged units cannot cleave/);
});
