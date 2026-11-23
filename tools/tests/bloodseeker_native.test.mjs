import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';

const abilities=parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt','utf8')).DOTAAbilities;
const hero=parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt','utf8')).DOTAHeroes.npc_dota_hero_bloodseeker;
const snapshot=JSON.parse(fs.readFileSync('docs/audit/BLOODSEEKER_NATIVE_SOURCE_2026-11-23.json','utf8'));
const plain=v=>JSON.parse(JSON.stringify(v));

test('Bloodseeker keeps native self cost, delayed ritual, hero-only Thirst, BASIC Rupture and kill healing',()=>{
 const archive=fs.readFileSync('docs/audit/sources/bloodseeker_native_hero_6989.txt');
 assert.equal(crypto.createHash('sha256').update(archive).digest('hex'),snapshot.archiveSha256);
 assert.equal(hero.HeroID,snapshot.fields.HeroID);assert.equal(hero.Role,'Fighter');assert.equal(hero.AttributePrimary,'DOTA_ATTRIBUTE_AGILITY');
 for(const[i,n]of ['bloodrage','blood_bath','thirst','rupture','sanguivore'].entries()){
  const id='enfos_bs_'+n,a=abilities[id];assert.equal(hero['Ability'+(i+1)],id);assert.equal(a.BaseClass,'bloodseeker_'+n);assert.ok(isVerifiedNativeAbility(id,a));
  assert.equal(a.MaxLevel,'10');assert.equal(a.RequiredLevel,i===3?'5':'1');assert.equal(a.LevelsBetweenUpgrades,i===3?'5':'1');assert.equal(a.ScriptFile,undefined);
  if(i!==4)assert.equal(a.AbilityBehavior,snapshot.definitions['bloodseeker_'+n].AbilityBehavior);
 }
 for(const slot of [...Array.from({length:12},(_,i)=>i+6),19,25])assert.equal(hero['Ability'+slot],'generic_hidden');
 const q=abilities.enfos_bs_bloodrage;
 assert.equal(q.HasShardUpgrade,'1');assert.equal(q.AbilityManaCost,'0');
 for(const key of ['duration','damage_pct','max_health_dmg_pct','can_silence','thirst_threshold_bonus'])assert.deepEqual(plain(q.AbilityValues[key]),snapshot.definitions.bloodseeker_bloodrage.AbilityValues[key],key);
 const w=abilities.enfos_bs_blood_bath;
 assert.equal(w.AbilityUnitDamageType,'DAMAGE_TYPE_PURE');assert.equal(w.AbilityCastPoint,'0.3');
 for(const key of ['radius','delay','delay_plus_castpoint_tooltip','heal','strong_dispel_count'])assert.deepEqual(plain(w.AbilityValues[key]),snapshot.definitions.bloodseeker_blood_bath.AbilityValues[key],key);
 const e=abilities.enfos_bs_thirst;
 assert.equal(e.IsBreakable,'1');
 for(const[key,value]of Object.entries(snapshot.definitions.bloodseeker_thirst.AbilityValues))if(key!=='bonus_movement_speed')assert.deepEqual(plain(e.AbilityValues[key]),value,key);
 const r=abilities.enfos_bs_rupture;
 assert.equal(r.HasScepterUpgrade,'1');assert.equal(r.AbilityUnitTargetType,snapshot.definitions.bloodseeker_rupture.AbilityUnitTargetType);
 assert.match(r.AbilityUnitTargetType,/BASIC/);assert.equal(r.AbilityUnitTargetFlags,snapshot.definitions.bloodseeker_rupture.AbilityUnitTargetFlags);
 for(const key of ['hp_pct','damage_cap_amount','AbilityCastRange','AbilityCharges','knockback','knockback_duration'])assert.deepEqual(plain(r.AbilityValues[key]),snapshot.definitions.bloodseeker_rupture.AbilityValues[key],key);
 assert.equal(r.AbilityValues.AbilityCooldown.special_bonus_scepter,'-10');
 assert.ok(getAbilityValues(r).duration.split(/\s+/).every(v=>Number(v)<=11));
 const d=abilities.enfos_bs_sanguivore;
 assert.equal(d.Innate,undefined);assert.equal(d.AbilityBehavior,'DOTA_ABILITY_BEHAVIOR_PASSIVE');assert.equal(d.IsBreakable,'1');
 for(const[key,value]of Object.entries(snapshot.definitions.bloodseeker_sanguivore.AbilityValues))if(key!=='heal_hp_pct')assert.deepEqual(plain(d.AbilityValues[key]),value,key);
 assert.equal(d.AbilityValues.heal_hp_pct.hero_levelup,undefined);
 assert.equal(getAbilityValues(d).heal_hp_pct.split(/\s+/).length,10);
 assert.ok(getAbilityValues(d).heal_hp_pct.split(/\s+/).every(v=>Number(v)<=45));
});

test('Bloodseeker uses native consumed upgrades and suppresses generic Fighter and ultimate effects without granting Blood Mist',()=>{
 const lua=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_bloodseeker' end
function hero:FindAbilityByName(name)
    assert(name=='enfos_bs_rupture','Blood Mist and unrelated helpers must remain unassigned')
    if self.owned then return {IsNull=function() return false end} end
end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory() return self.stored end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false
end
manager:UpdateHeroAghanimState(hero,'Fighter')
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero))
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local m={GetParent=function() return hero end,role='Fighter'}
assert(modifier_enfos_scepter_upgrade.IsHidden(m))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(m,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(m,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(m))
assert(modifier_enfos_shard_upgrade.GetModifierAttackSpeedBonus_Constant(m)==0)
function ApplyDamage() error('generic Fighter attack proc must stay suppressed') end
modifier_enfos_shard_upgrade.OnAttackLanded(m,{attacker=hero,target={}})
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierAttackSpeedBonus_Constant(m)==35)
print('PASS Bloodseeker native upgrades')
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:lua,encoding:'utf8'});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'');assert.match(r.stdout,/PASS Bloodseeker native upgrades/);
});

test('Bloodseeker exposes the hero-only Thirst boundary and current native item owners in all locales',()=>{
 for(const locale of ['english','turkish','russian','schinese']){
  const{Tokens:t}=JSON.parse(fs.readFileSync('localization/'+locale+'.json','utf8'));
  for(const n of ['bloodrage','blood_bath','thirst','rupture','sanguivore']){
   assert.ok(t['DOTA_Tooltip_Ability_enfos_bs_'+n]);assert.ok(t['DOTA_Tooltip_Ability_enfos_bs_'+n+'_Description']);
  }
  assert.ok(t.DOTA_Tooltip_Ability_enfos_bs_bloodrage_shard_description);assert.ok(t.DOTA_Tooltip_Ability_enfos_bs_rupture_scepter_description);
 }
 const t=JSON.parse(fs.readFileSync('localization/english.json','utf8')).Tokens;
 assert.match(t.DOTA_Tooltip_Ability_enfos_bs_thirst_Description,/Ordinary creatures do not trigger/);
 assert.match(t.DOTA_Tooltip_Ability_enfos_bs_rupture_Description,/current health/);
 assert.match(t.DOTA_Tooltip_Ability_enfos_bs_sanguivore_Description,/Nearby allied kills of enemy heroes/);
});
