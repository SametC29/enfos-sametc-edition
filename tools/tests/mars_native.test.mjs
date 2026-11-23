import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';

test('Mars retains installed targeting, bounded Arena and native upgrade ownership', () => {
  const snapshot = JSON.parse(fs.readFileSync('docs/audit/MARS_NATIVE_SOURCE_2026-11-23.json', 'utf8'));
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync('docs/audit/sources/mars_native_hero_6989.txt')).digest('hex'), snapshot.archiveSha256);
  const abilities = parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt', 'utf8')).DOTAAbilities;
  const hero = parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt', 'utf8')).DOTAHeroes.npc_dota_hero_mars;
  assert.equal(hero.Role, 'Tank');
  assert.equal(hero.HeroID, snapshot.fields.HeroID);
  for (const [index, name] of ['spear', 'gods_rebuke', 'bulwark', 'arena_of_blood', 'dauntless'].entries()) {
    const id = 'enfos_mars_' + name;
    const ability = abilities[id];
    const native = snapshot.definitions['mars_' + name];
    assert.equal(hero['Ability' + (index + 1)], id);
    assert.ok(isVerifiedNativeAbility(id, ability));
    assert.equal(abilities['mars_' + name], undefined);
    assert.equal(ability.MaxLevel, '10');
    assert.equal(ability.RequiredLevel, index === 3 ? '5' : '1');
    assert.equal(ability.LevelsBetweenUpgrades, index === 3 ? '5' : '1');
    if (index < 4) {
      for (const field of ['AbilityBehavior', 'AbilityUnitTargetTeam', 'AbilityUnitTargetType',
        'SpellImmunityType', 'SpellDispellableType', 'AbilityCastAnimation']) assert.equal(ability[field], native[field]);
    }
  }
  assert.match(abilities.enfos_mars_bulwark.AbilityBehavior, /POINT/);
  assert.equal(abilities.enfos_mars_bulwark.HasScepterUpgrade, undefined);
  assert.equal(abilities.enfos_mars_arena_of_blood.AbilityValues.warrior_count, '14');
  assert.deepEqual({...abilities.enfos_mars_arena_of_blood.AbilityValues.duration}, snapshot.definitions.mars_arena_of_blood.AbilityValues.duration);
  assert.equal(abilities.enfos_mars_spear.HasShardUpgrade, '1');
  assert.equal(abilities.enfos_mars_arena_of_blood.HasScepterUpgrade, '1');
  const passive = abilities.enfos_mars_dauntless;
  assert.equal(passive.Innate, undefined);
  assert.equal(passive.IsBreakable, '1');
  assert.equal(passive.AbilityTextureName, snapshot.passiveIcon);
  assert.ok(snapshot.assets.every(asset => asset.exists));
});

test('Dauntless adds only a capped creep regeneration percentage and survives native lifecycle changes', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function Vector(x,y,z) return {x=x,y=y,z=z} end
local server=true
function IsServer() return server end
DOTA_UNIT_TARGET_TEAM_FRIENDLY=1;DOTA_UNIT_TARGET_TEAM_ENEMY=2
DOTA_UNIT_TARGET_HERO=1;DOTA_UNIT_TARGET_BASIC=2
DOTA_UNIT_TARGET_FLAG_NONE=0;DOTA_UNIT_TARGET_FLAG_MAGIC_IMMUNE_ENEMIES=16;FIND_ANY_ORDER=0
MODIFIER_PROPERTY_HP_REGEN_AMPLIFY_PERCENTAGE=52
local friendlies,enemies={},{}
local queries=0
function FindUnitsInRadius(_,_,_,radius,team,types,flags)
    assert(server and radius==900)
    queries=queries+1
    if team==DOTA_UNIT_TARGET_TEAM_FRIENDLY then return friendlies end
    assert(types==3 and flags==DOTA_UNIT_TARGET_FLAG_MAGIC_IMMUNE_ENEMIES)
    return enemies
end
local I=require('abilities/heroes/mars/integration')
local M=modifier_enfos_mars_dauntless_creeps
function M:GetParent() return self.parent end
function M:GetAbility() return self.ability end
function M:GetStackCount() return self.stack end
function M:SetStackCount(value)
    assert(value>=0 and value<=6)
    if self.stack~=value then self.stack=value;self:OnStackCountChanged() end
end
function M:StartIntervalThink(interval) assert(interval==0.5);self.starts=self.starts+1 end
function M:IsNull() return self.removed==true end
function M:Destroy() self.removed=true end
local ability={level=1}
function ability:IsNull() return self.invalid==true end
function ability:GetLevel() return self.level end
function ability:GetSpecialValueFor(key)
    if key=='radius' then return 900 end
    if key=='creep_count_cap' then return 6 end
    assert(key=='creep_regen_amp')
    return self.level==1 and 2 or 12
end
local hero={ability=ability,adds=0,alive=true,broken=false}
function hero:IsNull() return false end
function hero:IsRealHero() return true end
function hero:IsIllusion() return self.illusion==true end
function hero:GetUnitName() return 'npc_dota_hero_mars' end
function hero:GetTeamNumber() return 2 end
function hero:GetAbsOrigin() return Vector(0,0,0) end
function hero:IsAlive() return self.alive end
function hero:PassivesDisabled() return self.broken end
function hero:CalculateStatBonus() end
function hero:FindAbilityByName(name) assert(name=='enfos_mars_dauntless');return self.ability end
function hero:FindModifierByName() return self.modifier end
function hero:AddNewModifier(_,source)
    self.adds=self.adds+1
    self.modifier=setmetatable({parent=self,ability=source,stack=0,starts=0},M)
    self.modifier:OnCreated()
    return self.modifier
end
local examined=0
local function unit(options)
    local result=options or {}
    if result.defendingTeam==nil then result.defendingTeam=2 end
    function result:IsNull()
        if not self.examined then self.examined=true;examined=examined+1 end
        return self.invalid==true
    end
    function result:IsAlive() return not self.dead end
    function result:IsHero() return self.hero==true end
    function result:IsRealHero() return self.hero==true end
    function result:IsIllusion() return self.illusion==true end
    function result:GetTeamNumber() return self.team or 4 end
    function result:IsControllableByAnyPlayer() return self.controlled==true end
    function result:GetUnitName() return 'enfos_creep_soldier' end
    return result
end
friendlies={hero}
for index=1,20 do enemies[index]=unit() end
assert(I.Restore(hero))
local modifier=hero.modifier
assert(modifier.stack==6 and modifier.starts==1 and modifier:GetModifierHPRegenAmplify_Percentage()==12)
assert(examined==7,'stop examining qualifying creeps at the local ally-plus-cap bound')
assert(I.Restore(hero) and hero.adds==1 and modifier.starts==1,'restore must not duplicate modifiers or intervals')
ability.level=10
assert(modifier:GetModifierHPRegenAmplify_Percentage()==72,'paid rank changes read current values')
friendlies={hero,unit({hero=true,team=2}),unit({hero=true,team=2}),unit({hero=true,team=2,illusion=true})}
enemies={unit(),unit(),unit(),unit({hero=true,isBoss=true}),unit({isBoss=true}),
    unit({defendingTeam=3}),unit({team=2}),unit({controlled=true}),unit({illusion=true}),unit({dead=true})}
modifier:OnIntervalThink()
assert(modifier.stack==0,'Bosses, other lanes, converted/controlled units and illusions add no creep bonus')
enemies[#enemies+1]=unit()
modifier:OnIntervalThink()
assert(modifier.stack==1 and modifier:GetModifierHPRegenAmplify_Percentage()==12)
hero.broken=true
assert(modifier:GetModifierHPRegenAmplify_Percentage()==0)
local before=queries
modifier:OnIntervalThink();assert(modifier.stack==0 and queries==before)
hero.broken=false;modifier:OnIntervalThink();assert(modifier.stack==1)
hero.alive=false;modifier:OnIntervalThink();assert(modifier.stack==0)
hero.alive=true;modifier:OnIntervalThink();assert(modifier.stack==1 and hero.adds==1)
server=false
before=queries
modifier:OnIntervalThink();assert(queries==before and not I.Restore(hero))
assert(modifier:GetModifierHPRegenAmplify_Percentage()==12,'client getter needs only replicated count and current values')
server=true
local old=modifier
local replacement=setmetatable({level=1},{__index=ability})
hero.ability=replacement
assert(I.Restore(hero) and old.removed and hero.adds==2,'a replacement ability must replace the stale binding once')
modifier=hero.modifier;ability=replacement
assert(modifier:GetAbility()==replacement and modifier:GetModifierHPRegenAmplify_Percentage()==2)
ability.invalid=true
assert(modifier:GetModifierHPRegenAmplify_Percentage()==0)
modifier:OnIntervalThink();assert(modifier.removed)
hero.illusion=true;ability.invalid=false
assert(not I.Restore(hero))
print('PASS Mars creep extension lifecycle')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS Mars creep extension lifecycle/);
});

test('Mars uses consumed native upgrades and suppresses generic Tank and ultimate effects', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_mars' end
function hero:FindAbilityByName(name)
    assert(name=='enfos_mars_arena_of_blood','another hero auxiliary must not be reconciled')
    if self.owned then return {IsNull=function() return false end} end
end
function hero:HasItemInInventory() return self.stored end
function hero:HasScepter() return self.scepter==true end
function hero:HasModifier(name)
    return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'
        or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false
end
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
manager:UpdateHeroAghanimState(hero,'Tank')
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero))
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local modifier={GetParent=function() return hero end,role='Tank'}
assert(modifier_enfos_scepter_upgrade.IsHidden(modifier))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(modifier,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(modifier,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(modifier))
assert(modifier_enfos_shard_upgrade.GetModifierHealthBonus(modifier)==0)
function ApplyDamage() error('generic Tank reflect must stay suppressed') end
modifier_enfos_shard_upgrade.OnTakeDamage(modifier,{unit=hero,attacker={},original_damage=100})
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierHealthBonus(modifier)==350,'ordinary native Mars stays outside Enfos-only suppression')
print('PASS Mars native upgrades')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS Mars native upgrades/);
});
