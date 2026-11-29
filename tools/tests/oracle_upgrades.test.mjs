import {primaryHeroFixture} from './lib/primary_hero_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

test('Oracle grants auxiliary spells only for active upgrades and keeps them through Blessing', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t; return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local function ability()
    local a={level=0,hidden=true,active=false,writes=0}
    function a:IsNull() return false end
    function a:GetLevel() return self.level end
    function a:SetLevel(n) self.level=n; self.writes=self.writes+1 end
    function a:IsHidden() return self.hidden end
    function a:SetHidden(value) self.hidden=value; self.writes=self.writes+1 end
    function a:IsActivated() return self.active end
    function a:SetActivated(value) self.active=value; self.writes=self.writes+1 end
    return a
end
local rain,deck=ability(),ability()
local hero={stored=true, abilities={
    enfos_oracle_false_promise=ability(), oracle_rain_of_destiny=rain, enfos_oracle_diviners_deck=deck,
}}
function hero:GetUnitName() return 'npc_dota_hero_oracle' end
function hero:FindAbilityByName(name) return self.abilities[name] end
function hero:IsRealHero() return true end
function hero:IsIllusion() return false end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory(name)
    return self.stored and (name=='item_ultimate_scepter' or name=='item_aghanims_shard')
end
function hero:HasModifier(name)
    return (self.shard and name=='modifier_item_aghanims_shard_permanent_buff')
        or (self.blessing and name=='modifier_item_ultimate_scepter_consumed') or false
end
${primaryHeroFixture('hero')}
local function update() manager:UpdateHeroAghanimState(hero,'Support') end
update()
assert(rain.hidden and not rain.active and rain.level==0,'Unconsumed Shard must not enable Rain')
assert(deck.hidden and not deck.active and deck.level==0,'Stored Scepter must not enable Deck')
hero.shard,hero.scepter=true,true
update()
assert(rain.active and deck.active and rain.level==1 and deck.level==1)
local writes=rain.writes+deck.writes
hero.scepter,hero.blessing=false,true
update()
assert(rain.writes+deck.writes==writes,'Changing to Blessing must preserve already active upgrades')
hero.shard,hero.blessing=false,false
update()
assert(rain.hidden and deck.hidden and not rain.active and not deck.active)
assert(rain.level==0 and deck.level==0,'Removed upgrades must leave no trained auxiliary slot')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: lua, encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
});
