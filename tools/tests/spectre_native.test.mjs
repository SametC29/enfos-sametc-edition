import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';
const abilities=parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt','utf8')).DOTAAbilities;
const hero=parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt','utf8')).DOTAHeroes.npc_dota_hero_spectre;
const snapshot=JSON.parse(fs.readFileSync('docs/audit/SPECTRE_NATIVE_SOURCE_2026-11-23.json','utf8'));
const plain=v=>JSON.parse(JSON.stringify(v));

test('Spectre preserves native finite illusions, correct current layout and focused BASIC targeting without changing authored KV strictness',()=>{
 const archive=fs.readFileSync('docs/audit/sources/spectre_native_hero_6989.txt');assert.equal(crypto.createHash('sha256').update(archive).digest('hex'),snapshot.archiveSha256);
 assert.equal(snapshot.parsedDefinitionNormalization,'COLLAPSE_IDENTICAL_SCALAR_DUPLICATES_ONLY');assert.deepEqual(snapshot.duplicateScalars,[{path:'AbilityDefinitions.spectre_shadow_step.AbilityCastPoint',values:['0.3','0.3']}]);
 assert.throws(()=>parseKV('"a" { "value" "0.3" "value" "0.3" }'),/duplicate key/,'authored content stays strict');
 assert.equal(hero.HeroID,snapshot.fields.HeroID);assert.equal(hero.Role,'Carry');assert.equal(hero.Ability6,'spectre_reality');
 for(const[i,n]of ['spectral_dagger','shadow_step','dispersion','haunt','desolate'].entries()){
  const id='enfos_spectre_'+n,a=abilities[id];assert.equal(hero['Ability'+(i+1)],id);assert.equal(a.BaseClass,'spectre_'+n);assert.ok(isVerifiedNativeAbility(id,a));assert.equal(a.MaxLevel,'10');assert.equal(a.RequiredLevel,i===3?'5':'1');assert.equal(a.LevelsBetweenUpgrades,i===3?'5':'1');assert.equal(a.ScriptFile,undefined);
  if(i!==4)assert.equal(a.AbilityBehavior,snapshot.definitions['spectre_'+n].AbilityBehavior);
 }
 for(const slot of [...Array.from({length:11},(_,i)=>i+7),19,25])assert.equal(hero['Ability'+slot],'generic_hidden');
 const q=abilities.enfos_spectre_spectral_dagger;assert.equal(q.AbilityUnitTargetType,'DOTA_UNIT_TARGET_HERO | DOTA_UNIT_TARGET_BASIC');
 for(const k of ['dagger_path_duration','hero_path_duration','buff_persistence','dagger_radius','path_radius','vision_radius','speed','dagger_grace_period','applies_desolate'])assert.deepEqual(plain(q.AbilityValues[k]),snapshot.definitions.spectre_spectral_dagger.AbilityValues[k],k);
 const w=abilities.enfos_spectre_shadow_step;assert.equal(w.AbilityUnitTargetType,'DOTA_UNIT_TARGET_HERO | DOTA_UNIT_TARGET_BASIC');assert.equal(w.LinkedAbility,'spectre_reality');assert.equal(w.AbilityCastPoint,'0.3');
 for(const k of ['AbilityCastRange','illusion_damage_incoming','tooltip_illusion_total_damage_incoming','illusion_effectiveness','move_speed','bonus_move_speed_illusion_pct'])assert.deepEqual(plain(w.AbilityValues[k]),snapshot.definitions.spectre_shadow_step.AbilityValues[k],k);
 assert.ok(getAbilityValues(w).duration.split(/\s+/).every(v=>Number(v)<=5));
 const e=abilities.enfos_spectre_dispersion;assert.equal(e.HasShardUpgrade,'1');
 for(const k of ['min_radius','max_radius','activation_cooldown','activation_manacost','activation_bonus_pct','activation_duration'])assert.deepEqual(plain(e.AbilityValues[k]),snapshot.definitions.spectre_dispersion.AbilityValues[k],k);
 const r=abilities.enfos_spectre_haunt;assert.equal(r.HasScepterUpgrade,'1');assert.deepEqual(plain(r.AbilityDraftExtraAbilities),snapshot.definitions.spectre_haunt.AbilityDraftExtraAbilities);
 for(const k of ['duration','illusion_effectiveness','illusion_damage_incoming','tooltip_illusion_total_damage_incoming','attack_delay','destroy_if_target_is_dead','fear_duration','fear_aoe','fear_movespeed_slow'])assert.deepEqual(plain(r.AbilityValues[k]),snapshot.definitions.spectre_haunt.AbilityValues[k],k);
 assert.equal(r.AbilityValues.AbilityCooldown.special_bonus_scepter,'-20');
 const outgoing=getAbilityValues(r).illusion_damage_outgoing.split(/\s+/).map(Number),tooltip=getAbilityValues(r).tooltip_outgoing.split(/\s+/).map(Number);assert.equal(outgoing.length,10);outgoing.forEach((v,i)=>assert.equal(v+100,tooltip[i]));
 const d=abilities.enfos_spectre_desolate;assert.equal(d.Innate,undefined);assert.equal(d.IsBreakable,'1');assert.equal(d.AbilityBehavior,'DOTA_ABILITY_BEHAVIOR_PASSIVE');assert.equal(d.AbilityValues.bonus_damage.hero_levelup,undefined);assert.equal(d.AbilityValues.radius,'350');assert.equal(getAbilityValues(d).bonus_damage.split(/\s+/).length,10);
 assert.equal(abilities.spectre_reality,undefined);assert.equal(snapshot.definitions.spectre_reality.AbilityValues.cast_dagger_on_target.special_bonus_shard,'0');
});

test('Spectre keeps Reality engine-owned and uses consumed native upgrades without generic Carry/ultimate effects',()=>{
 const lua=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_spectre' end
function hero:FindAbilityByName(name)
    assert(name=='enfos_spectre_haunt','the manager must not take over Reality or grant unassigned spectral innate')
    if self.owned then return {IsNull=function() return false end} end
end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory() return self.stored end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false
end
manager:UpdateHeroAghanimState(hero,'Carry')
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero))
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local m={GetParent=function() return hero end,role='Carry'}
assert(modifier_enfos_scepter_upgrade.IsHidden(m))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(m,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(m,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(m))
assert(modifier_enfos_shard_upgrade.GetModifierMoveSpeedBonus_Percentage(m)==0)
function ApplyDamage() error('generic Carry proc must remain suppressed') end
modifier_enfos_shard_upgrade.OnAttackLanded(m,{attacker=hero,target={}})
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierMoveSpeedBonus_Percentage(m)==15)
print('PASS Spectre native upgrades')
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:lua,encoding:'utf8'});assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'');assert.match(r.stdout,/PASS Spectre native upgrades/);
});

test('Spectre presents hero-only Haunt, isolated pure damage and current Reality/Dispersion upgrades in every locale',()=>{
 for(const locale of ['english','turkish','russian','schinese']){
  const{Tokens:t}=JSON.parse(fs.readFileSync('localization/'+locale+'.json','utf8'));
  for(const n of ['spectral_dagger','shadow_step','dispersion','haunt','desolate']){assert.ok(t['DOTA_Tooltip_Ability_enfos_spectre_'+n]);assert.ok(t['DOTA_Tooltip_Ability_enfos_spectre_'+n+'_Description'])}
  assert.ok(t.DOTA_Tooltip_Ability_enfos_spectre_haunt_scepter_description);assert.ok(t.DOTA_Tooltip_Ability_enfos_spectre_dispersion_shard_description);assert.ok(t.DOTA_Tooltip_Ability_spectre_reality_Description);
 }
 const t=JSON.parse(fs.readFileSync('localization/english.json','utf8')).Tokens;
 assert.match(t.DOTA_Tooltip_Ability_enfos_spectre_haunt_Description,/Ordinary creatures are not Haunt targets/);assert.match(t.DOTA_Tooltip_Ability_enfos_spectre_desolate_Description,/pure attack damage/);assert.match(t.DOTA_Tooltip_Ability_enfos_spectre_haunt_scepter_description,/first Reality/);
});
