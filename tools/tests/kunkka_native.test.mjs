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
const hero = parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt', 'utf8')).DOTAHeroes.npc_dota_hero_kunkka;
const snapshot = JSON.parse(fs.readFileSync('docs/audit/KUNKKA_NATIVE_SOURCE_2026-11-23.json', 'utf8'));

test('Kunkka keeps installed attack, delay, return and fleet semantics in five paid-rank slots', () => {
  const archive = fs.readFileSync('docs/audit/sources/kunkka_native_hero_6989.txt');
  assert.equal(crypto.createHash('sha256').update(archive).digest('hex'), snapshot.archiveSha256);
  assert.equal(snapshot.archiveNormalization, 'CRLF_TO_LF_ONLY');
  assert.equal(hero.HeroID, snapshot.fields.HeroID);
  assert.equal(hero.Role, 'Fighter');
  assert.equal(hero.Ability6, 'kunkka_return');
  assert.equal(hero.Ability7, 'kunkka_tidal_wave');
  for (const [index, name] of ['torrent', 'tidebringer', 'x_marks_the_spot', 'ghostship', 'admirals_rum'].entries()) {
    const native = 'kunkka_' + name, id = 'enfos_' + native, ability = abilities[id];
    assert.equal(hero['Ability' + (index + 1)], id);
    assert.equal(ability.BaseClass, native);
    assert.ok(isVerifiedNativeAbility(id, ability));
    assert.equal(ability.MaxLevel, '10');
    assert.equal(ability.RequiredLevel, index === 3 ? '5' : '1');
    assert.equal(ability.LevelsBetweenUpgrades, index === 3 ? '5' : '1');
    assert.equal(ability.ScriptFile, undefined, 'native delivery must not acquire a copied spell wrapper');
    if (index !== 4) assert.equal(ability.AbilityBehavior, snapshot.definitions[native].AbilityBehavior);
  }
  for (const slot of [...Array.from({length: 8}, (_, i) => i + 10), 19, 25]) assert.equal(hero['Ability' + slot], 'generic_hidden');
  const q = getAbilityValues(abilities.enfos_kunkka_torrent);
  assert.equal(q.delay, '1.6 1.6 1.6 1.6');
  assert.equal(q.stun_duration, '1.4');
  assert.equal(q.radius, '250');
  assert.equal(q.percent_instant, '0');
  assert.equal(q.damage_tick_interval, '0.2');
  const w = getAbilityValues(abilities.enfos_kunkka_tidebringer);
  assert.equal(w.cleave_damage, '150');
  assert.equal(w.cleave_starting_width, '150');
  assert.equal(w.cleave_distance.split(/\s+/).at(-1), '1025');
  assert.equal(w.AbilityCooldown.split(/\s+/).at(-1), '4');
  assert.equal(abilities.enfos_kunkka_tidebringer.IsBreakable, '1');
  const e = abilities.enfos_kunkka_x_marks_the_spot;
  assert.equal(e.AbilityUnitTargetType, 'DOTA_UNIT_TARGET_HERO | DOTA_UNIT_TARGET_BASIC');
  assert.equal(e.AbilityUnitTargetTeam, snapshot.definitions.kunkka_x_marks_the_spot.AbilityUnitTargetTeam);
  assert.equal(getAbilityValues(e).duration, '3.0');
  assert.equal(getAbilityValues(e).allied_duration, '6.0');
  assert.equal(e.SpellImmunityType, snapshot.definitions.kunkka_x_marks_the_spot.SpellImmunityType);
  const r = abilities.enfos_kunkka_ghostship, nativeR = snapshot.definitions.kunkka_ghostship;
  assert.equal(r.HasScepterUpgrade, '1');
  assert.equal(r.HasShardUpgrade, '1');
  assert.deepEqual({...r.AbilityDraftExtraAbilities}, nativeR.AbilityDraftExtraAbilities);
  for (const [key, value] of Object.entries(nativeR.AbilityValues)) {
    if (key !== 'AbilityCooldown') assert.deepEqual(JSON.parse(JSON.stringify(r.AbilityValues[key])), value, key);
  }
  assert.equal(r.AbilityDamage.split(/\s+/).length, 10);
  assert.equal(r.AbilityDamage.split(/\s+/).at(-1), '550');
  const d = abilities.enfos_kunkka_admirals_rum, values = getAbilityValues(d);
  assert.equal(d.Innate, undefined);
  assert.equal(d.AbilityBehavior, 'DOTA_ABILITY_BEHAVIOR_PASSIVE');
  assert.equal(d.IsBreakable, '1');
  assert.equal(values.damage_threshold, '65');
  assert.equal(values.ghostship_absorb, '18');
  assert.equal(values.buff_duration, '5');
  for (const key of ['movespeed_bonus', 'AbilityCooldown']) {
    assert.equal(d.AbilityValues[key].hero_levelup, undefined);
    assert.equal(values[key].split(/\s+/).length, 10);
  }
});

test('Kunkka reconciles consumed Shard once, preserves Return ownership and isolates generic Fighter upgrades', () => {
  const lua = `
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
local ship={IsNull=function() return false end}
local hero={abilities={enfos_kunkka_ghostship=ship,kunkka_tidal_wave=helper},stored=true}
function hero:GetUnitName() return 'npc_dota_hero_kunkka' end
function hero:FindAbilityByName(name)
    assert(name~='kunkka_return','the manager must not own native Return swaps')
    return self.abilities[name]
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
local scepterAdds,shardAdds=0,0
manager.OnScepterAcquired=function() genericMods.modifier_enfos_scepter_upgrade=true;scepterAdds=scepterAdds+1 end
manager.OnShardAcquired=function() genericMods.modifier_enfos_shard_upgrade=true;shardAdds=shardAdds+1 end
manager.OnScepterLost=function() genericMods.modifier_enfos_scepter_upgrade=nil end
manager.OnShardLost=function() genericMods.modifier_enfos_shard_upgrade=nil end
${primaryHeroFixture('hero')}
local function update() manager:UpdateHeroAghanimState(hero,'Fighter') end
update()
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
assert(helper.hidden and not helper.active and helper.level==0,'stored Shard must not unlock Tidal Wave')
hero.shard,hero.scepter=true,true
update()
assert(helper.level==1 and helper.active and not helper.hidden and shardAdds==1 and scepterAdds==1)
local writes=helper.writes
update();assert(helper.writes==writes and shardAdds==1 and scepterAdds==1,'repeated reconnect/update cannot duplicate grants')
hero.scepter,hero.blessing=false,true
update();assert(manager:HasScepter(hero) and scepterAdds==1,'consumed Blessing retains fleet')
hero.blessing=false
update();assert(helper.active,'losing Scepter must not remove Shard helper')
hero.shard=false
update();assert(helper.hidden and not helper.active and helper.level==0)
hero.shard=true;hero.illusion=true
update();assert(helper.level==0,'illusions cannot acquire auxiliary')
hero.illusion=false;server=false
update();assert(helper.level==0,'client must not reconcile')
server=true;helper.invalid=true
update();assert(helper.level==0,'invalid helper remains untouched')
helper.invalid=false;update();assert(helper.level==1)
local modifier={GetParent=function() return hero end,role='Fighter'}
assert(modifier_enfos_scepter_upgrade.IsHidden(modifier))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(modifier,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(modifier,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(modifier))
assert(modifier_enfos_shard_upgrade.GetModifierAttackSpeedBonus_Constant(modifier)==0)
function ApplyDamage() error('generic Fighter attack proc must stay suppressed') end
modifier_enfos_shard_upgrade.OnAttackLanded(modifier,{attacker=hero,target={}})
hero.abilities.enfos_kunkka_ghostship=nil
assert(modifier_enfos_shard_upgrade.GetModifierAttackSpeedBonus_Constant(modifier)==35,'ordinary native Kunkka stays outside the Enfos override')
print('PASS Kunkka native upgrades')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS Kunkka native upgrades/);
});

test('Kunkka has four-language presentation and keeps the Rum wave-trigger limitation visible', () => {
  for (const language of ['english', 'turkish', 'russian', 'schinese']) {
    const {Tokens: tokens} = JSON.parse(fs.readFileSync('localization/' + language + '.json', 'utf8'));
    for (const name of ['torrent', 'tidebringer', 'x_marks_the_spot', 'ghostship', 'admirals_rum']) {
      const key = 'DOTA_Tooltip_Ability_enfos_kunkka_' + name;
      assert.ok(tokens[key] && tokens[key + '_Description']);
    }
    for (const name of ['return', 'tidal_wave']) assert.ok(tokens['DOTA_Tooltip_Ability_kunkka_' + name + '_Description']);
  }
  const en = JSON.parse(fs.readFileSync('localization/english.json', 'utf8')).Tokens;
  assert.match(en.DOTA_Tooltip_Ability_enfos_kunkka_admirals_rum_Description, /Ordinary wave attacks do not trigger/);
});
