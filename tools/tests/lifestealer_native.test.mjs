import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';

test('Lifestealer preserves native host filtering, percentage semantics and independent ten-rank progression', () => {
  const snapshot = JSON.parse(fs.readFileSync('docs/audit/LIFESTEALER_NATIVE_SOURCE_2026-11-23.json', 'utf8'));
  const archived = fs.readFileSync('docs/audit/sources/life_stealer_native_hero_6989.txt');
  assert.equal(crypto.createHash('sha256').update(archived).digest('hex'), snapshot.archiveSha256);
  assert.ok(snapshot.assets.every(asset => asset.exists));
  const abilities = parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt', 'utf8')).DOTAAbilities;
  const hero = parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt', 'utf8')).DOTAHeroes.npc_dota_hero_life_stealer;
  assert.equal(hero.HeroID, snapshot.fields.HeroID);
  assert.equal(hero.Role, 'Carry');
  assert.equal(hero.Ability6, 'life_stealer_consume');
  for (const [index, name] of ['rage', 'open_wounds', 'feast', 'infest', 'ghoul_frenzy'].entries()) {
    const id = 'enfos_ls_' + name;
    const actual = abilities[id];
    const nativeID = 'life_stealer_' + name;
    const native = snapshot.definitions[nativeID];
    assert.equal(hero['Ability' + (index + 1)], id);
    assert.ok(isVerifiedNativeAbility(id, actual));
    assert.equal(abilities[nativeID], undefined);
    assert.equal(actual.MaxLevel, '10');
    assert.equal(actual.RequiredLevel, index === 3 ? '5' : '1');
    assert.equal(actual.LevelsBetweenUpgrades, index === 3 ? '5' : '1');
    for (const field of ['AbilityUnitTargetTeam', 'AbilityUnitTargetType', 'AbilityUnitTargetFlags',
      'AbilityUnitDamageType', 'SpellImmunityType', 'SpellDispellableType', 'AbilityCastAnimation']) {
      assert.equal(actual[field], native[field], `${id} preserves ${field}`);
    }
    if (index < 4) assert.equal(actual.AbilityBehavior, native.AbilityBehavior);
  }
  const r = abilities.enfos_ls_infest;
  assert.equal(r.AbilityUnitTargetType, 'DOTA_UNIT_TARGET_CUSTOM');
  assert.equal(r.AbilityValues.can_target_ancients.value, '1');
  assert.equal(r.AbilityValues.AbilityCooldown.special_bonus_scepter, '=20');
  assert.equal(r.AbilityValues.infest_duration_enemy.special_bonus_scepter, '+4');
  assert.deepEqual({...r.AbilityValues.dot_damage_as_pct_of_damage_dealt}, snapshot.definitions.life_stealer_infest.AbilityValues.dot_damage_as_pct_of_damage_dealt);
  const feast = getAbilityValues(abilities.enfos_ls_feast);
  assert.equal(feast.bonus_hp_per_creep, '1');
  assert.equal(feast.bonus_hp_per_hero, '10');
  assert.equal(feast.hp_damage_percent.split(/\s+/).length, 10);
  assert.ok(feast.hp_damage_percent.split(/\s+/).every(value => Number(value) <= 3.25));
  const passive = abilities.enfos_ls_ghoul_frenzy;
  assert.equal(passive.Innate, undefined);
  assert.equal(passive.AbilityBehavior, 'DOTA_ABILITY_BEHAVIOR_PASSIVE');
  assert.equal(passive.AbilityValues.attack_speed_bonus.hero_levelup, undefined);
  assert.equal(passive.AbilityValues.movement_speed_bonus.hero_levelup, undefined);
  assert.equal(getAbilityValues(passive).attack_speed_bonus.split(/\s+/).length, 10);
});

test('Lifestealer follows native consumed upgrades and suppresses duplicate Carry and ultimate bonuses', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_life_stealer' end
function hero:FindAbilityByName(name)
    if self.owned and name=='enfos_ls_infest' then return {IsNull=function() return false end} end
end
function hero:HasItemInInventory() return self.stored end
function hero:HasScepter() return self.scepter==true end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false
end
assert(not manager:HasScepter(hero) and not manager:HasShard(hero),'stored items must not masquerade as native upgrades')
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero),'native consumed Blessing retains the upgrade')
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local modifier={GetParent=function() return hero end,role='Carry'}
assert(modifier_enfos_scepter_upgrade.IsHidden(modifier))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(modifier,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(modifier,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(modifier))
assert(modifier_enfos_shard_upgrade.GetModifierMoveSpeedBonus_Percentage(modifier)==0)
function ApplyDamage() error('duplicate Carry pure damage') end
modifier_enfos_shard_upgrade.OnAttackLanded(modifier,{attacker=hero,target={}})
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierMoveSpeedBonus_Percentage(modifier)==15,'native hero remains outside the Enfos-only suppression')
print('PASS Lifestealer upgrade isolation')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS Lifestealer upgrade isolation/);
});
