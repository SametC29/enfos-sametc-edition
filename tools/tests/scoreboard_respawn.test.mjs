import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Dynamic_Wrap(t,k) return t[k] end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_GAMERULES_STATE_POST_GAME=11
local phase=10
GameRules={State_Get=function() return phase end,GetGameTime=function() return 100 end,
 GetGameModeEntity=function() return {SetContextThink=function() end} end}
local handlers,rows={},{}
function ListenToGameEvent(name,callback,context)
 assert(not handlers[name]);handlers[name]=function(e)if context then return callback(context,e)end;return callback(e)end;return 0
end
CustomNetTables={SetTableValue=function(_,name,key,value) rows[name..'/'..key]=value;return true end}
package.loaded['economy/economy_manager']={playerLumber={},GetLumber=function() return 0 end}
-- Spawn side effects unrelated to scoreboard attribution are outside this fixture.
for _,entry in ipairs({{'map/hero_spawns','ConfigureHero'},{'heroes/hero_power','Apply'},
 {'heroes/innates','Apply'},{'heroes/match_levels','InitializeStartingAbilityPoints'},
 {'heroes/health','OnSpawn'},{'tools/hero_test_room','OnSpawn'}}) do
 package.loaded[entry[1]]={[entry[2]]=function() end}
end
local entities,selected={},{}
local function unit(team,owner,real)
 local u={team=team,owner=owner or -1,real=real or false,alive=true,health=77,mana=44,points=4}
 function u:IsNull() return self.null or false end
 function u:IsAlive() assert(not self.null,'deleted handle queried');return self.alive end
 function u:IsCourier() return false end
 function u:IsRealHero() return self.real end
 function u:IsIllusion() return false end
 function u:IsClone() return false end
 function u:IsTempestDouble() return false end
 function u:GetTeamNumber() return self.team end
 function u:GetPlayerOwnerID() return self.owner end
 function u:GetPlayerID() return self.owner end
 function u:GetLevel() return 6 end
 function u:FindModifierByName() return nil end
 function u:GetOwner() return self.master end
 function u:SetHealth() error('scoreboard must not heal') end
 function u:SetMana() error('scoreboard must not refill mana') end
 return u
end
entities[1]=unit(2,0,true);entities[3]=unit(3,1,true)
selected[0]=entities[1];selected[1]=entities[3]
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 end,
 GetTeam=function(_,id) return id+2 end,GetSelectedHeroEntity=function(_,id) return selected[id] end}
function EntIndexToHScript(index) return entities[index] end
local B=require('boons/boon_manager');B:Init()
local S=require('stats/scoreboard_manager');S:Init()
require('enfos_sametc')
local mode=setmetatable({playerHeroes={},initializedHeroAbilityPoints={}},{__index=EnfosSametC})
local function spawn(index,respawn) mode:OnNPCSpawned({entindex=index,is_respawn=respawn and 1 or 0}) end
local function death(index,killer)
 entities[index].alive=false
 handlers.entity_killed({entindex_attacker=killer or 1,entindex_killed=index})
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('SCOREBOARD_RESPAWN_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /SCOREBOARD_RESPAWN_PASS/);
}

test('the actual shared spawn path permits each later death of the same opposing hero once on both teams', () => lua(`
for _,team in ipairs({2,3}) do
 local id=team-2;local killer=team==2 and 3 or 1;local killerId=1-id
 local victim=unit(team,id,true);entities[2]=victim;selected[id]=victim
 local before=S:GetKills(killerId)
 for life=1,4 do
  victim.alive=true;spawn(2,life>1);spawn(2,life>1)
  death(2,killer);death(2,killer)
  assert(S:GetKills(killerId)==before+life,'respawned hero death was lost or credited twice')
  assert(rows['player_stats/'..killerId].kills==before+life)
  assert(victim.health==77 and victim.mana==44 and victim.points==4)
 end
 assert(S.stats[killerId].damageDealt==0 and S.stats[killerId].goldEarned==0)
end
`));

test('a respawnable non-hero also opens one new kill credit, including existing summon-owner attribution', () => lua(`
entities[2]=unit(4,-1,false)
local summon=unit(2,-1,false);summon.master=entities[1];entities[4]=summon
for life=1,32 do
 entities[2].alive=true;spawn(2,life>1)
 death(2,4);death(2,4)
 assert(S:GetKills(0)==life and S:GetKills(1)==0)
end
assert(entities[2].enfosStatsKilled and rows['player_stats/0'].kills==32)
`));

test('a delayed duplicate spawn notification for a corpse cannot reopen its kill credit', () => lua(`
entities[2]=unit(4,-1,false);spawn(2,false);death(2)
for i=1,10 do spawn(2,true);death(2) end
assert(S:GetKills(0)==1 and entities[2].enfosStatsKilled)
entities[2].null=true;spawn(2,true)
assert(S:GetKills(0)==1 and entities[2].enfosStatsKilled)
`));

test('spawn accounting preserves reward/leak exclusions and never counts an ally death', () => lua(`
for _,flag in ipairs({'enfosLeaked','enfosNoReward'}) do
 local victim=unit(4,-1,false);entities[2]=victim;victim[flag]=true
 victim.enfosRewarded=true;victim.enfosDeathReported=true
 spawn(2,true);death(2);spawn(2,true);death(2)
 assert(victim[flag] and victim.enfosRewarded and victim.enfosDeathReported)
 assert(S:GetKills(0)==0 and not victim.enfosStatsKilled)
end
entities[2]=unit(2,-1,false);spawn(2,true);death(2)
assert(S:GetKills(0)==0 and not entities[2].enfosStatsKilled)
`));

for (const ending of ['B:EndMatch()', 'phase=11', 'phase=12']) {
  test(`${ending}: later respawn cannot reopen frozen match accounting`, () => lua(`
entities[2]=unit(4,-1,false);death(2);assert(S:GetKills(0)==1)
${ending}
entities[2].alive=true;spawn(2,true)
assert(entities[2].enfosStatsKilled,'terminal observer must not mutate the old latch')
death(2);assert(S:GetKills(0)==1)
`));
}

test('a new unit reusing an old numeric entity index has its own first kill credit', () => lua(`
entities[2]=unit(4,-1,false);death(2);local previous=entities[2]
entities[2]=unit(4,-1,false);spawn(2,false);death(2);death(2)
assert(S:GetKills(0)==2 and previous.enfosStatsKilled and entities[2].enfosStatsKilled)
`));

test('the match snapshot records the kill-lifetime repair without changing the stats wire schema', () => lua(`
local config=require('waves/balance_config').Snapshot('normal',1,1)
assert(config.scoreboardKillLifetimeVersion==S.KILL_LIFETIME_VERSION and type(S.KILL_LIFETIME_VERSION)=='string')
assert(config.scoreboardVersion=='scoreboard-lifecycle-2026-11-26-1')
local row=rows['player_stats/0'];local count=0
for _ in pairs(row) do count=count+1 end
assert(count==5 and row.damage_dealt==0 and row.kills==0 and row.gold_earned==0 and row.level==6 and row.lumber==0)
`));
