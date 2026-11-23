import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';
const abilities=parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt','utf8')).DOTAAbilities;
const hero=parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt','utf8')).DOTAHeroes.npc_dota_hero_queenofpain;
const snapshot=JSON.parse(fs.readFileSync('docs/audit/QUEEN_OF_PAIN_NATIVE_SOURCE_2026-11-23.json','utf8'));
const plain=v=>JSON.parse(JSON.stringify(v));

test('Queen of Pain keeps native reflection, proximity lifesteal and actual upgrade owners with a verified passive icon',()=>{
 const archive=fs.readFileSync('docs/audit/sources/queenofpain_native_hero_6989.txt');assert.equal(crypto.createHash('sha256').update(archive).digest('hex'),snapshot.archiveSha256);
 assert.equal(hero.HeroID,snapshot.fields.HeroID);assert.equal(hero.Role,'Mage');assert.equal(hero.AttributePrimary,'DOTA_ATTRIBUTE_INTELLECT');
 for(const[i,n]of ['shadow_strike','blink','scream_of_pain','sonic_wave','succubus'].entries()){
  const id='enfos_qop_'+n,a=abilities[id];assert.equal(hero['Ability'+(i+1)],id);assert.equal(a.BaseClass,'queenofpain_'+n);assert.ok(isVerifiedNativeAbility(id,a));
  assert.equal(a.MaxLevel,'10');assert.equal(a.RequiredLevel,i===3?'5':'1');assert.equal(a.LevelsBetweenUpgrades,i===3?'5':'1');assert.equal(a.ScriptFile,undefined);
  if(i!==4)assert.equal(a.AbilityBehavior,snapshot.definitions['queenofpain_'+n].AbilityBehavior);
 }
 for(const slot of [...Array.from({length:12},(_,i)=>i+6),19,25])assert.equal(hero['Ability'+slot],'generic_hidden');
 const q=abilities.enfos_qop_shadow_strike;assert.equal(q.HasScepterUpgrade,'1');assert.equal(q.AbilityUnitTargetType,snapshot.definitions.queenofpain_shadow_strike.AbilityUnitTargetType);
 for(const k of ['projectile_speed','damage_interval','duration','duration_heal','generate_scream','aoe_radius'])assert.deepEqual(plain(q.AbilityValues[k]),snapshot.definitions.queenofpain_shadow_strike.AbilityValues[k],k);
 const w=abilities.enfos_qop_blink;assert.equal(w.HasShardUpgrade,'1');
 for(const k of ['min_blink_range','shard_damage','shard_duration','shard_aoe'])assert.deepEqual(plain(w.AbilityValues[k]),snapshot.definitions.queenofpain_blink.AbilityValues[k],k);
 const e=abilities.enfos_qop_scream_of_pain;
 for(const k of ['area_of_effect','projectile_speed','damage_reflected_to_self'])assert.deepEqual(plain(e.AbilityValues[k]),snapshot.definitions.queenofpain_scream_of_pain.AbilityValues[k],k);
 assert.equal(e.AbilityValues.damage_reflected_to_self,'25.0');
 const r=abilities.enfos_qop_sonic_wave;assert.equal(r.HasScepterUpgrade,undefined);assert.equal(r.AbilityUnitDamageType,'DAMAGE_TYPE_PURE');
 for(const k of ['starting_aoe','distance','final_aoe','speed','tick_rate','knockback_distance','knockback_duration'])assert.deepEqual(plain(r.AbilityValues[k]),snapshot.definitions.queenofpain_sonic_wave.AbilityValues[k],k);
 const d=abilities.enfos_qop_succubus;assert.equal(d.Innate,undefined);assert.equal(d.IsBreakable,'1');assert.equal(d.AbilityBehavior,'DOTA_ABILITY_BEHAVIOR_PASSIVE');
 assert.equal(d.AbilityTextureName,snapshot.passiveIcon);assert.ok(snapshot.verifiedAssets.includes('panorama/images/spellicons/'+snapshot.passiveIcon+'_png.vtex_c'));assert.ok(snapshot.unavailableNativeIcons.includes('panorama/images/spellicons/queenofpain_succubus_png.vtex_c'));
 for(const k of ['close_radius','max_radius','lifesteal_reflected'])assert.deepEqual(plain(d.AbilityValues[k]),snapshot.definitions.queenofpain_succubus.AbilityValues[k],k);
 for(const k of ['spell_lifesteal','spell_lifesteal_close'])assert.equal(getAbilityValues(d)[k].split(/\s+/).length,10);
 assert.equal(getAbilityValues(d).lifesteal_reflected,'0');
});

test('Queen of Pain isolates native consumed upgrades and cannot stack generic Mage or ultimate bonuses',()=>{
 const lua=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_queenofpain' end
function hero:FindAbilityByName(name)
    assert(name=='enfos_qop_sonic_wave','no unassigned Masochist/Bondage or other auxiliary may be reconciled')
    if self.owned then return {IsNull=function() return false end} end
end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory() return self.stored end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false
end
manager:UpdateHeroAghanimState(hero,'Mage')
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero))
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local m={GetParent=function() return hero end,role='Mage'}
assert(modifier_enfos_scepter_upgrade.IsHidden(m))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(m,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(m,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(m))
assert(modifier_enfos_shard_upgrade.GetModifierSpellAmplify_Percentage(m)==0)
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierSpellAmplify_Percentage(m)==15)
print('PASS Queen of Pain native upgrades')
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:lua,encoding:'utf8'});assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'');assert.match(r.stdout,/PASS Queen of Pain native upgrades/);
});

test('Queen of Pain localizes hero-only reflection and Scepter screams with proximity healing in every language',()=>{
 for(const locale of ['english','turkish','russian','schinese']){
  const{Tokens:t}=JSON.parse(fs.readFileSync('localization/'+locale+'.json','utf8'));
  for(const n of ['shadow_strike','blink','scream_of_pain','sonic_wave','succubus']){assert.ok(t['DOTA_Tooltip_Ability_enfos_qop_'+n]);assert.ok(t['DOTA_Tooltip_Ability_enfos_qop_'+n+'_Description'])}
  assert.ok(t.DOTA_Tooltip_Ability_enfos_qop_shadow_strike_scepter_description);assert.ok(t.DOTA_Tooltip_Ability_enfos_qop_blink_shard_description);
 }
 const t=JSON.parse(fs.readFileSync('localization/english.json','utf8')).Tokens;
 assert.match(t.DOTA_Tooltip_Ability_enfos_qop_scream_of_pain_Description,/real heroes/);assert.match(t.DOTA_Tooltip_Ability_enfos_qop_scream_of_pain_Description,/nonlethally/);assert.match(t.DOTA_Tooltip_Ability_enfos_qop_shadow_strike_scepter_description,/enemy hero/);assert.match(t.DOTA_Tooltip_Ability_enfos_qop_succubus_Description,/pure damage/);
});
