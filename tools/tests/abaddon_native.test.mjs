import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';

const abilities = parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt', 'utf8')).DOTAAbilities;
const hero = parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt', 'utf8')).DOTAHeroes.npc_dota_hero_abaddon;
const snapshot = JSON.parse(fs.readFileSync('docs/audit/ABADDON_NATIVE_SOURCE_2026-11-23.json', 'utf8'));
const plain = value => JSON.parse(JSON.stringify(value));

test('Abaddon keeps current native coil, barrier, curse and damage-inversion identities with correct item owners', () => {
  const archive = fs.readFileSync('docs/audit/sources/abaddon_native_hero_6989.txt');
  assert.equal(crypto.createHash('sha256').update(archive).digest('hex'), snapshot.archiveSha256);
  assert.equal(snapshot.archiveNormalization, 'CRLF_TO_LF_ONLY');
  assert.equal(hero.HeroID, snapshot.fields.HeroID);
  assert.equal(hero.Role, 'Support');
  assert.equal(hero.AttributePrimary, snapshot.fields.AttributePrimary);
  assert.equal(hero.AttributePrimary, 'DOTA_ATTRIBUTE_ALL');
  for (const [index, name] of ['death_coil', 'aphotic_shield', 'frostmourne', 'borrowed_time', 'withering_mist'].entries()) {
    const id = 'enfos_abaddon_' + name, native = 'abaddon_' + name, a = abilities[id];
    assert.equal(hero['Ability' + (index + 1)], id);
    assert.equal(a.BaseClass, native);
    assert.ok(isVerifiedNativeAbility(id, a));
    assert.equal(a.MaxLevel, '10');
    assert.equal(a.RequiredLevel, index === 3 ? '5' : '1');
    assert.equal(a.LevelsBetweenUpgrades, index === 3 ? '5' : '1');
    assert.equal(a.ScriptFile, undefined);
    if (index !== 4) assert.equal(a.AbilityBehavior, snapshot.definitions[native].AbilityBehavior);
  }
  for (const slot of [...Array.from({length: 12}, (_, i) => i + 6), 19, 25]) assert.equal(hero['Ability' + slot], 'generic_hidden');
  const q = abilities.enfos_abaddon_death_coil, nativeQ = snapshot.definitions.abaddon_death_coil;
  assert.equal(q.HasScepterUpgrade, '1');
  assert.equal(q.AbilityUnitTargetType, nativeQ.AbilityUnitTargetType);
  assert.equal(q.AbilityUnitTargetTeam, nativeQ.AbilityUnitTargetTeam);
  for (const key of ['self_damage_pct', 'missile_speed', 'effect_radius', 'perform_attack', 'potency', 'damage_percentage_on_perform_attack', 'movement_speed_pct']) {
    assert.deepEqual(plain(q.AbilityValues[key]), nativeQ.AbilityValues[key], key);
  }
  const w = abilities.enfos_abaddon_aphotic_shield, nativeW = snapshot.definitions.abaddon_aphotic_shield;
  assert.equal(w.HasShardUpgrade, '1');
  assert.equal(w.SpellImmunityType, nativeW.SpellImmunityType);
  assert.equal(w.AbilityUnitTargetFlags, nativeW.AbilityUnitTargetFlags);
  for (const key of ['duration', 'radius', 'absorb_to_damage', 'absorb_damage_aoe', 'AbilityCharges']) {
    assert.deepEqual(plain(w.AbilityValues[key]), nativeW.AbilityValues[key], key);
  }
  assert.equal(getAbilityValues(w).AbilityCooldown, getAbilityValues(w).AbilityChargeRestoreTime);
  const e = abilities.enfos_abaddon_frostmourne, values = getAbilityValues(e);
  assert.equal(e.IsBreakable, '1');
  for (const key of ['curse_duration', 'curse_interval', 'tower_dps_penalty_pct', 'curse_self_attack_speed_multiplier_tooltip_only']) {
    assert.deepEqual(plain(e.AbilityValues[key]), snapshot.definitions.abaddon_frostmourne.AbilityValues[key], key);
  }
  assert.ok(!Object.keys(values).some(key => /silence|hit_count/.test(key)), 'do not reconstruct obsolete four-hit silence');
  const r = abilities.enfos_abaddon_borrowed_time;
  assert.equal(r.HasScepterUpgrade, undefined);
  assert.equal(r.IsBreakable, snapshot.definitions.abaddon_borrowed_time.IsBreakable);
  assert.equal(getAbilityValues(r).hp_threshold, '400');
  assert.equal(r.AbilityManaCost, '0');
  assert.ok(getAbilityValues(r).duration.split(/\s+/).every(value => Number(value) <= 6));
  const d = abilities.enfos_abaddon_withering_mist, mist = getAbilityValues(d);
  assert.equal(d.Innate, undefined); assert.equal(d.AbilityBehavior, 'DOTA_ABILITY_BEHAVIOR_PASSIVE');
  assert.equal(d.IsBreakable, '1'); assert.equal(mist.duration, '5.0');
  assert.equal(mist.min_heal_reduction_pct, '10.0');
  assert.equal(d.AbilityValues.max_heal_reduction_pct.hero_levelup, undefined);
  assert.equal(mist.max_heal_reduction_pct.split(/\s+/).length, 10);
  assert.ok(mist.max_heal_reduction_pct.split(/\s+/).every(value => Number(value) <= 69));
});

test('Abaddon requires active or consumed native upgrades and suppresses generic Support healing and ultimate bonuses', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_abaddon' end
function hero:FindAbilityByName(name)
    assert(name=='enfos_abaddon_borrowed_time','no unrelated helper must be reconciled')
    if self.owned then return {IsNull=function() return false end} end
end
function hero:HasItemInInventory() return self.stored end
function hero:HasScepter() return self.scepter==true end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false
end
manager:UpdateHeroAghanimState(hero,'Support')
assert(not manager:HasScepter(hero) and not manager:HasShard(hero),'stored item must not activate native upgrades')
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero),'consumed Blessing retains Mist Coil upgrade')
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local modifier={GetParent=function() return hero end,role='Support'}
assert(modifier_enfos_scepter_upgrade.IsHidden(modifier))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(modifier,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(modifier,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(modifier))
assert(modifier_enfos_shard_upgrade.GetModifierHealAmplify_PercentageSource(modifier)==0)
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierHealAmplify_PercentageSource(modifier)==25,'ordinary native Abaddon stays outside Enfos-only changes')
print('PASS Abaddon native upgrades')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS Abaddon native upgrades/);
});

test('Abaddon presents current native mechanics in all four languages without obsolete ultimate Scepter text', () => {
  for (const language of ['english', 'turkish', 'russian', 'schinese']) {
    const {Tokens: t} = JSON.parse(fs.readFileSync('localization/' + language + '.json', 'utf8'));
    for (const name of ['death_coil', 'aphotic_shield', 'frostmourne', 'borrowed_time', 'withering_mist']) {
      assert.ok(t['DOTA_Tooltip_Ability_enfos_abaddon_' + name]);
      assert.ok(t['DOTA_Tooltip_Ability_enfos_abaddon_' + name + '_Description']);
    }
    assert.ok(t.DOTA_Tooltip_Ability_enfos_abaddon_death_coil_scepter_description);
    assert.ok(t.DOTA_Tooltip_Ability_enfos_abaddon_aphotic_shield_shard_description);
    assert.equal(t.DOTA_Tooltip_Ability_enfos_abaddon_borrowed_time_scepter_description, undefined);
  }
  const t = JSON.parse(fs.readFileSync('localization/english.json', 'utf8')).Tokens;
  assert.match(t.DOTA_Tooltip_Ability_enfos_abaddon_withering_mist_Description, /Non-item damage/);
  assert.match(t.DOTA_Tooltip_Ability_enfos_abaddon_borrowed_time_Description, /Break prevents automatic/);
});
