import {primaryHeroFixture} from './lib/primary_hero_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

test('Death Seeker follows Shard and trained Death Pulse without duplicating the native provider', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
local server=true
function IsServer() return server end
local Shard=require('abilities/heroes/necrolyte/shard')
local Aghanim=require('heroes/aghanim_manager')
local hero={name='npc_dota_hero_necrolyte', abilities={}, adds=0, modifierAdds=0}
function hero:GetUnitName() return self.name end
function hero:IsNull() return false end
function hero:IsRealHero() return true end
function hero:IsIllusion() return self.illusion==true end
function hero:HasModifier(id) return self.shard==true and id=='modifier_item_aghanims_shard_permanent_buff' end
function hero:HasItemInInventory(id) return self.storedShard and id=='item_aghanims_shard' end
function hero:FindAbilityByName(id) return self.abilities[id] end
function hero:FindModifierByName() return self.bridge end
function hero:AddNewModifier(caster,ability,id)
    if id~='modifier_enfos_necro_death_pulse_provider' then return end
    self.modifierAdds=self.modifierAdds+1
    self.bridge=setmetatable({GetParent=function() return hero end,GetAbility=function() return ability end},
        modifier_enfos_necro_death_pulse_provider)
    function self.bridge:IsNull() return false end
    function self.bridge:GetCaster() return caster end
    return self.bridge
end
function hero:AddAbility(id)
    assert(not self.abilities[id])
    self.adds=self.adds+1
    local ability={level=0, hidden=false, active=true}
    function ability:IsNull() return false end
    function ability:GetCaster() return hero end
    function ability:GetAbilityName() return id end
    function ability:GetLevel() return self.level end
    function ability:SetLevel(n) self.level=n end
    function ability:IsHidden() return self.hidden end
    function ability:SetHidden(value) self.hidden=value end
    function ability:IsActivated() return self.active end
    function ability:SetActivated(value) self.active=value end
    self.abilities[id]=ability
    return ability
end
local pulse=hero:AddAbility('enfos_necro_death_pulse')
function pulse:GetAbilityDamage()
    assert(server, 'server-only damage API')
    return self.level==10 and 550 or 100
end
function pulse:GetSpecialValueFor(key)
    assert(key=='heal')
    return self.level==10 and 238 or 70
end
local seeker=hero:AddAbility('necrolyte_death_seeker')
${primaryHeroFixture('hero')}
local function update() Aghanim:UpdateHeroAghanimState(hero,'Mage') end
hero.storedShard=true
update()
assert(seeker.hidden and not seeker.active and hero.adds==2)
assert(not Aghanim:HasShard(hero),'storing an unconsumed Shard cannot unlock Death Seeker')
hero.shard=true
update()
assert(seeker.hidden and not seeker.active and not hero.bridge,'requires a trained Q')
pulse.level=1
update()
local provider=hero:FindAbilityByName('necrolyte_death_pulse')
assert(provider and provider.hidden and not provider.active and provider.level==1)
assert(seeker.level==1 and not seeker.hidden and seeker.active)
local function value(key,ability)
    local args={ability=ability or provider,ability_special_value=key}
    return hero.bridge:GetModifierOverrideAbilitySpecialValue(args)
end
assert(value('AbilityDamage')==100 and value('heal')==70)
assert(value('heal',pulse)==0 and value('unknown')==0)
pulse.level=10
update()
assert(provider.level==4 and value('AbilityDamage')==550 and value('heal')==238)
server=false
assert(value('AbilityDamage')==0 and value('heal')==238)
server=true
hero.shard=false
update()
assert(seeker.hidden and not seeker.active)
hero.shard=true
update()
assert(seeker.active and hero.adds==3 and hero.modifierAdds==1)
local generic=setmetatable({role='Mage',GetParent=function() return hero end},modifier_enfos_shard_upgrade)
assert(generic:IsHidden() and generic:GetModifierSpellAmplify_Percentage()==0)
hero.name='npc_dota_hero_lina'
assert(generic:GetModifierSpellAmplify_Percentage()==15)
hero.name='npc_dota_hero_necrolyte'
hero.illusion=true
seeker.active=false
Shard.Reconcile(hero,true)
assert(not seeker.active)
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: lua, encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
});
