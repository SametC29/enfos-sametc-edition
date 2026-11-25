import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

for(const map of ['enfos','enfos_test']) {
  test(`${map} startup disables native death Gold loss before installing death handling`,()=>{
    const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
      input:`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Dynamic_Wrap(t,key)return t[key]end
function Vector(x,y,z)return {x=x,y=y,z=z}end
function GetMapName()return '${map}'end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
local mode,calls,listeners={}, {}, {}
local lossPolicy=nil -- Unknown engine default; require explicit configuration.
local policyCalls=0
function mode:SetLoseGoldOnDeath(enabled)
 assert(enabled==false,'Use native prevention, not death refunds')
 policyCalls=policyCalls+1;lossPolicy=enabled
end
local xp,maxLevel,customLevels
function mode:SetCustomXPRequiredToReachNextLevel(t)xp=t end
function mode:SetCustomHeroMaxLevel(level)maxLevel=level end
function mode:SetUseCustomHeroLevels(enabled)customLevels=enabled end
for _,name in ipairs({'SetFogOfWarDisabled','SetUnseenFogOfWarEnabled',
 'SetFreeCourierModeEnabled','SetUseTurboCouriers','SetCanSellAnywhere',
 'SetStashPurchasingDisabled','SetSendToStashEnabled','SetExecuteOrderFilter',
 'SetModifyGoldFilter','SetThink','SetContextThink'}) do
 mode[name]=function(_,...)calls[name]={...}end
end
GameRules={GetGameModeEntity=function()return mode end}
for _,name in ipairs({'SetCustomGameTeamMaxPlayers','SetUseUniversalShopMode',
 'EnableCustomGameSetupAutoLaunch','SetCustomGameSetupTimeout',
 'SetCustomGameSetupAutoLaunchDelay','SetCustomGameSetupRemainingTime',
 'SetHeroSelectionTime','SetStrategyTime','SetShowcaseTime','SetPreGameTime',
 'SetPostGameTime','SetSameHeroSelectionEnabled'}) do GameRules[name]=function()end end
function ListenToGameEvent(name,fn,context)
 if name=='entity_killed' then
  assert(lossPolicy==false,'No-Gold-loss policy must be explicit before death handling')
 end
 listeners[name]=(listeners[name] or 0)+1;return listeners[name]
end
-- Isolate unrelated map/shop side effects; progression, respawn, stats and the
-- complete production InitGameMode body execute rather than source-text matching.
for _,id in ipairs({'map/hero_spawns','map/retired_triggers','economy/native_shop'}) do
 package.loaded[id]={Init=function()end}
end
CustomNetTables={SetTableValue=function()end}
PlayerResource={IsValidPlayerID=function()return false end,
 ModifyGold=function()error('No compensation payments at startup')end}
ParticleManager={CreateParticle=function()return 1 end,SetParticleControl=function()end}
require('enfos_sametc')
local game=setmetatable({},EnfosSametC);game:InitGameMode()
assert(policyCalls==1 and lossPolicy==false)
assert(customLevels==true and maxLevel==50 and #xp==50 and xp[50]==94470)
assert(require('heroes/match_levels'):StartingLevel()==${map==='enfos'?1:6})
assert(listeners.entity_killed==2,'Existing respawn and scoreboard listeners preserved')
assert(listeners.npc_spawned==1 and listeners.game_rules_state_change==1)
assert(type(calls.SetModifyGoldFilter[1])=='function','Existing Gold filter still installed')
assert(type(calls.SetExecuteOrderFilter[1])=='function','Existing sale/order filter still installed')
assert(calls.SetThink and calls.SetContextThink,'Existing update and stats callbacks preserved')
print('DEATH_GOLD_STARTUP_PASS')
`,encoding:'utf8'});
    assert.equal(result.status,0,result.stdout+result.stderr);
    assert.equal(result.stderr,'',result.stdout+result.stderr);
    assert.ok(result.stdout.includes('DEATH_GOLD_STARTUP_PASS'),result.stdout);
  });
}
