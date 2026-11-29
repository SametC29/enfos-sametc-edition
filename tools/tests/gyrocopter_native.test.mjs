import {primaryHeroFixture} from './lib/primary_hero_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';

const abilities = parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt', 'utf8')).DOTAAbilities;
const heroes = parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt', 'utf8')).DOTAHeroes;
const snapshot = JSON.parse(fs.readFileSync('docs/audit/GYROCOPTER_NATIVE_SOURCE_2026-11-23.json', 'utf8'));

test('Gyrocopter preserves installed native identity and bounded mechanics in five learnable slots', () => {
  const archived = fs.readFileSync('docs/audit/sources/gyrocopter_native_hero_6989.txt');
  assert.equal(crypto.createHash('sha256').update(archived).digest('hex'), snapshot.archiveSha256);
  assert.equal(snapshot.archiveNormalization, 'CRLF_TO_LF_ONLY');
  assert.ok(snapshot.assets.every(asset => asset.exists));
  const hero = heroes.npc_dota_hero_gyrocopter;
  assert.equal(hero.HeroID, snapshot.fields.HeroID);
  assert.equal(hero.Role, 'Carry');
  assert.equal(hero.Ability6, 'gyrocopter_side_gunner_spawn_ability');
  const names = ['rocket_barrage', 'homing_missile', 'flak_cannon', 'call_down', 'afterburner'];
  for (const [index, name] of names.entries()) {
    const id = 'enfos_gyro_' + name;
    const actual = abilities[id];
    const nativeID = 'gyrocopter_' + name;
    const native = snapshot.definitions[nativeID];
    assert.equal(hero['Ability' + (index + 1)], id);
    assert.ok(isVerifiedNativeAbility(id, actual));
    assert.equal(abilities[nativeID], undefined, 'native Bosses and helpers retain their native definition');
    assert.equal(actual.MaxLevel, '10');
    assert.equal(actual.RequiredLevel, index === 3 ? '5' : '1');
    assert.equal(actual.LevelsBetweenUpgrades, index === 3 ? '5' : '1');
    if (index < 4) {
      for (const field of ['AbilityBehavior', 'AbilityUnitTargetTeam', 'AbilityUnitTargetType',
        'AbilityUnitDamageType', 'SpellDispellableType', 'SpellImmunityType', 'AbilityCastAnimation']) {
        assert.equal(actual[field], native[field], `${id} preserves ${field}`);
      }
    }
  }
  const q = getAbilityValues(abilities.enfos_gyro_rocket_barrage);
  assert.equal(q.rockets_per_second, '10');
  assert.equal(q.barrage_duration, '3');
  assert.equal(q.radius, '400');
  const w = abilities.enfos_gyro_homing_missile;
  assert.match(w.AbilityUnitTargetType, /BASIC/);
  assert.equal(w.AbilityValues.hits_to_kill, snapshot.definitions.gyrocopter_homing_missile.AbilityValues.hits_to_kill);
  assert.deepEqual({...w.AbilityValues.shard_radius}, snapshot.definitions.gyrocopter_homing_missile.AbilityValues.shard_radius);
  const e = getAbilityValues(abilities.enfos_gyro_flak_cannon);
  assert.equal(e.attack_effectiveness, '50');
  assert.ok(e.max_attacks.split(/\s+/).every(value => Number(value) <= 7));
  const r = getAbilityValues(abilities.enfos_gyro_call_down);
  assert.equal(r.total_strikes, '3');
  assert.equal(r.strike_separation, '500');
  const d = abilities.enfos_gyro_afterburner;
  assert.equal(d.Innate, undefined);
  assert.equal(d.AbilityBehavior, 'DOTA_ABILITY_BEHAVIOR_PASSIVE');
  assert.equal(d.IsBreakable, '1');
  assert.equal(d.AbilityValues.bonus_movespeed_duration.hero_levelup, undefined);
  assert.equal(getAbilityValues(d).bonus_movespeed_duration.split(/\s+/).length, 10);
});

test('Gyrocopter upgrade reconciliation handles active items, Blessing, losses and native isolation', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
local server=true
function IsServer() return server end
local manager=require('heroes/aghanim_manager')
local helper={level=0,hidden=true,active=false,writes=0}
function helper:IsNull() return false end
function helper:GetLevel() return self.level end
function helper:SetLevel(value) self.level=value;self.writes=self.writes+1 end
function helper:IsHidden() return self.hidden end
function helper:SetHidden(value) self.hidden=value;self.writes=self.writes+1 end
function helper:IsActivated() return self.active end
function helper:SetActivated(value) self.active=value;self.writes=self.writes+1 end
local flak={IsNull=function() return false end}
local hero={mods={},abilities={enfos_gyro_flak_cannon=flak,gyrocopter_side_gunner_spawn_ability=helper}}
function hero:GetUnitName() return 'npc_dota_hero_gyrocopter' end
function hero:FindAbilityByName(name) return self.abilities[name] end
function hero:IsRealHero() return true end
function hero:IsIllusion() return self.illusion==true end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory() return self.stored==true end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or self.mods[name]==true
end
local acquired,lost=0,0
manager.OnScepterAcquired=function() hero.mods.modifier_enfos_scepter_upgrade=true;acquired=acquired+1 end
manager.OnScepterLost=function() hero.mods.modifier_enfos_scepter_upgrade=nil;lost=lost+1 end
manager.OnShardAcquired=function() hero.mods.modifier_enfos_shard_upgrade=true end
manager.OnShardLost=function() hero.mods.modifier_enfos_shard_upgrade=nil end
${primaryHeroFixture('hero')}
local function update() manager:UpdateHeroAghanimState(hero,'Carry') end
hero.stored=true
update()
assert(helper.hidden and not helper.active and helper.level==0)
assert(not manager:HasShard(hero) and not manager:HasScepter(hero))
hero.scepter,hero.shard=true,true
update()
assert(helper.level==1 and helper.active and not helper.hidden and acquired==1)
local writes=helper.writes
update();assert(helper.writes==writes and acquired==1,'repeat reconciliation is idempotent')
hero.scepter,hero.blessing=false,true
update();assert(helper.active and acquired==1 and lost==0)
hero.blessing,hero.stored,hero.shard=false,false,false
update();assert(not helper.active and helper.hidden and helper.level==0 and lost==1)
local modifier={GetParent=function() return hero end,role='Carry'}
assert(modifier_enfos_scepter_upgrade.IsHidden(modifier))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(modifier,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(modifier,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(modifier))
assert(modifier_enfos_shard_upgrade.GetModifierMoveSpeedBonus_Percentage(modifier)==0)
function ApplyDamage() error('generic Carry proc must remain suppressed') end
modifier_enfos_shard_upgrade.OnAttackLanded(modifier,{attacker=hero,target={}})
hero.scepter=true
hero.illusion=true
update();assert(helper.level==0,'illusion must not reconcile an extra native helper')
hero.illusion=false
server=false
update();assert(helper.level==0,'client must not reconcile')
server=true
hero.abilities.enfos_gyro_flak_cannon=nil
update();assert(helper.level==0,'native Gyrocopter stays isolated from the Enfos helper path')
print('PASS Gyrocopter upgrades')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS Gyrocopter upgrades/);
});
