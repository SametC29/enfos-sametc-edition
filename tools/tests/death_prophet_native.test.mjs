import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';

const abilities = parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt', 'utf8')).DOTAAbilities;
const hero = parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt', 'utf8')).DOTAHeroes.npc_dota_hero_death_prophet;
const snapshot = JSON.parse(fs.readFileSync('docs/audit/DEATH_PROPHET_NATIVE_SOURCE_2026-11-23.json', 'utf8'));

test('Death Prophet preserves the current attack-spirit innate and native spell delivery through ten paid ranks', () => {
  const archive = fs.readFileSync('docs/audit/sources/death_prophet_native_hero_6989.txt');
  assert.equal(crypto.createHash('sha256').update(archive).digest('hex'), snapshot.archiveSha256);
  assert.equal(snapshot.archiveNormalization, 'CRLF_TO_LF_ONLY');
  assert.equal(hero.HeroID, snapshot.fields.HeroID);
  assert.equal(hero.Role, 'Mage');
  assert.equal(hero.AttributePrimary, snapshot.fields.AttributePrimary);
  assert.equal(hero.AttributePrimary, 'DOTA_ATTRIBUTE_ALL');
  for (const [index, name] of ['carrion_swarm', 'silence', 'spirit_siphon', 'exorcism', 'witchcraft'].entries()) {
    const id = 'enfos_dp_' + name, native = 'death_prophet_' + name, ability = abilities[id];
    assert.equal(hero['Ability' + (index + 1)], id);
    assert.equal(ability.BaseClass, native);
    assert.ok(isVerifiedNativeAbility(id, ability));
    assert.equal(ability.MaxLevel, '10');
    assert.equal(ability.RequiredLevel, index === 3 ? '5' : '1');
    assert.equal(ability.LevelsBetweenUpgrades, index === 3 ? '5' : '1');
    assert.equal(ability.ScriptFile, undefined, 'preserve native projectiles, links, spirits and cleanup');
    if (index !== 4) assert.equal(ability.AbilityBehavior, snapshot.definitions[native].AbilityBehavior);
  }
  for (const slot of [...Array.from({length: 12}, (_, i) => i + 6), 19, 25]) assert.equal(hero['Ability' + slot], 'generic_hidden');
  const q = abilities.enfos_dp_carrion_swarm, nativeQ = snapshot.definitions.death_prophet_carrion_swarm;
  assert.equal(q.HasShardUpgrade, '1');
  for (const key of ['start_radius', 'end_radius', 'range', 'speed', 'apply_debuff', 'slow_duration', 'slow_movement_pct', 'AbilityCharges']) {
    assert.deepEqual(JSON.parse(JSON.stringify(q.AbilityValues[key])), nativeQ.AbilityValues[key], key);
  }
  const recharge = q.AbilityValues.AbilityChargeRestoreTime.special_bonus_shard.split(/\s+/);
  assert.equal(recharge.length, 10);
  assert.equal(recharge[0], '=10'); assert.equal(recharge.at(-1), '=7');
  assert.equal(q.AbilityValues.AbilityCooldown.special_bonus_shard, '=1.0');
  const w = getAbilityValues(abilities.enfos_dp_silence);
  assert.equal(w.projectile_speed, '1750'); assert.equal(w.radius, '450');
  for (const key of ['movement_slow', 'damage_per_second', 'tick_interval']) assert.equal(w[key], '0');
  const e = abilities.enfos_dp_spirit_siphon;
  assert.equal(e.HasScepterUpgrade, '1');
  assert.equal(e.AbilityUnitTargetType, snapshot.definitions.death_prophet_spirit_siphon.AbilityUnitTargetType);
  assert.equal(e.SpellImmunityType, snapshot.definitions.death_prophet_spirit_siphon.SpellImmunityType);
  assert.equal(e.AbilityCharges.split(/\s+/).length, 10);
  assert.ok(e.AbilityCharges.split(/\s+/).every(value => Number(value) >= 1 && Number(value) <= 4));
  for (const key of ['haunt_duration', 'siphon_buffer', 'AbilityChargeRestoreTime', 'max_health_damage_pct', 'attack_slow', 'movement_slow']) {
    assert.deepEqual(JSON.parse(JSON.stringify(e.AbilityValues[key])), snapshot.definitions.death_prophet_spirit_siphon.AbilityValues[key], key);
  }
  const r = abilities.enfos_dp_exorcism, values = getAbilityValues(r);
  assert.equal(r.HasScepterUpgrade, undefined);
  assert.equal(r.AbilityDuration, snapshot.definitions.death_prophet_exorcism.AbilityDuration);
  assert.equal(r.AbilityUnitDamageType, 'DAMAGE_TYPE_PHYSICAL');
  assert.equal(values.duration_increase_per_kill, '0'); assert.equal(values.heal_percent, '25');
  assert.ok(values.spirits.split(/\s+/).every(value => Number(value) <= 26));
  const d = abilities.enfos_dp_witchcraft, nativeD = snapshot.definitions.death_prophet_witchcraft;
  assert.equal(d.Innate, undefined); assert.equal(d.IsBreakable, '1');
  assert.equal(d.AbilityBehavior, 'DOTA_ABILITY_BEHAVIOR_PASSIVE');
  for (const key of ['spirits', 'radius', 'spirit_speed', 'max_distance', 'give_up_distance', 'building_damage_pct', 'spirit_duration', 'heal_percent']) {
    assert.deepEqual(JSON.parse(JSON.stringify(d.AbilityValues[key])), nativeD.AbilityValues[key], key);
  }
  for (const key of ['attack_damage_pct', 'movement_speed_pct']) {
    assert.equal(d.AbilityValues[key].hero_levelup, undefined);
    assert.equal(d.AbilityValues[key].value.split(/\s+/).length, 10);
  }
  assert.ok(!Object.keys(d.AbilityValues).some(key => /cooldown/.test(key)), 'do not restore the removed Witchcraft cooldown reduction');
});

test('Death Prophet isolates native consumed upgrades from generic Mage and ultimate bonuses', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_death_prophet' end
function hero:FindAbilityByName(name)
    assert(name=='enfos_dp_exorcism','no unrelated auxiliary may be reconciled')
    if self.owned then return {IsNull=function() return false end} end
end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory() return self.stored end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false
end
manager:UpdateHeroAghanimState(hero,'Mage')
assert(not manager:HasScepter(hero) and not manager:HasShard(hero),'stored items do not activate native upgrades')
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero),'consumed Blessing preserves native Siphon upgrade')
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local modifier={GetParent=function() return hero end,role='Mage'}
assert(modifier_enfos_scepter_upgrade.IsHidden(modifier))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(modifier,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(modifier,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(modifier))
assert(modifier_enfos_shard_upgrade.GetModifierSpellAmplify_Percentage(modifier)==0)
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierSpellAmplify_Percentage(modifier)==15,'ordinary native Death Prophet stays outside Enfos-only overrides')
print('PASS Death Prophet native upgrades')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS Death Prophet native upgrades/);
});

test('Death Prophet localizes current Witchcraft and the correct native item owners', () => {
  for (const language of ['english', 'turkish', 'russian', 'schinese']) {
    const {Tokens: t} = JSON.parse(fs.readFileSync('localization/' + language + '.json', 'utf8'));
    for (const name of ['carrion_swarm', 'silence', 'spirit_siphon', 'exorcism', 'witchcraft']) {
      assert.ok(t['DOTA_Tooltip_Ability_enfos_dp_' + name]);
      assert.ok(t['DOTA_Tooltip_Ability_enfos_dp_' + name + '_Description']);
    }
    assert.ok(t.DOTA_Tooltip_Ability_enfos_dp_carrion_swarm_shard_description);
    assert.ok(t.DOTA_Tooltip_Ability_enfos_dp_spirit_siphon_scepter_description);
  }
  const t = JSON.parse(fs.readFileSync('localization/english.json', 'utf8')).Tokens;
  assert.match(t.DOTA_Tooltip_Ability_enfos_dp_witchcraft_Description, /Each attack sends a returning spirit/);
  assert.doesNotMatch(t.DOTA_Tooltip_Ability_enfos_dp_witchcraft_Description, /cooldown/i);
  assert.match(t.DOTA_Tooltip_Ability_enfos_dp_spirit_siphon_scepter_description, /Against enemy heroes/);
});
