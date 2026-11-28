import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
function Dynamic_Wrap(t,k) return t[k] end
function ListenToGameEvent() return 0 end
function LoadKeyValues() return {} end
function PrecacheUnitByNameAsync(_,callback) callback() end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_CreepKill=13;DOTA_ModifyXP_CreepKill=2
GameRules={State_Get=function() return 10 end,GetGameTime=function() return 100 end,
 GetGameModeEntity=function() return {SetContextThink=function() end} end}
CustomGameEventManager={RegisterListener=function() return 0 end}
CustomNetTables={SetTableValue=function() return true end}
local units,gold,xp,checks={},{},{},{}
local valid={[0]=true,[1]=true,[2]=true,[23]=true}
local selectedHeroes={}
for id in pairs(valid)do
 local ownerId=id
 selectedHeroes[id]={IsNull=function()return false end,
  AddExperience=function(_,amount)xp[ownerId]=(xp[ownerId]or 0)+amount end}
end
PlayerResource={IsValidPlayerID=function(_,id)
 assert(type(id)=='number' and id>=0 and id<24 and id%1==0,'invalid ID reached native validity check')
 checks[#checks+1]=id;return valid[id] or false
end,GetTeam=function(_,id) return id<2 and 2 or 3 end,GetConnectionState=function() return 2 end,
 GetSelectedHeroEntity=function(_,id)return selectedHeroes[id]end,
 GetGold=function(_,id)return gold[id]or 0 end,
 ModifyGold=function(_,id,amount,_,reason) assert(reason==13);gold[id]=(gold[id] or 0)+amount end}
package.loaded['heroes/hero_power']={SetSnapshot=function() end}
local B=require('boons/boon_manager');B:Init()
local W=require('waves/wave_manager');W:Init()
local R=require('waves/rewards');R:Init()
local E=require('economy/economy_manager');E:Init(W);B:Init(W,E)
local Stats=require('stats/scoreboard_manager');Stats:Init()
function EntIndexToHScript(id) return units[id] end
local function entity(options)
 local u=options or {}
 function u:IsNull() return self.null or false end
 function u:GetTeamNumber() assert(not self.null);return self.team or 2 end
 function u:GetOwner() assert(not self.null);self.ownerQueries=(self.ownerQueries or 0)+1;return self.owner end
 if not u.noDirect then function u:GetPlayerOwnerID() assert(not self.null);return self.direct==nil and -1 or self.direct end end
 if u.player~=nil then function u:GetPlayerID() return self.player end end
 return u
end
local function target(index,boss)
 local u={defendingTeam=2,waveNumber=boss and 5 or 1,isBoss=boss,enfosGold=200,enfosXP=100,
  IsNull=function() return false end,IsAlive=function() return false end,
  entindex=function() return index end,GetTeamNumber=function() return 4 end,
  GetUnitName=function() return boss and 'npc_dota_hero_sven' or 'unit_fixture' end}
 units[index]=u
 if boss then W.activeCreeps[2][index]=u;require('bosses/boss_framework').activeBosses[index]=u end
 return u
end
local function observe(attacker,victim)
 units[41]=attacker
 Stats:OnEntityHurt({entindex_attacker=41,entindex_killed=victim:entindex(),damage=120.5})
 Stats:OnEntityKilled({entindex_attacker=41,entindex_killed=victim:entindex()})
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('PLAYER_OWNER_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /PLAYER_OWNER_PASS/);
}

test('indirect ownership supplies the same player for stats and the authored twenty-percent last-hit share', () => lua(`
local attacker=entity({owner=entity({direct=0})});local victim=target(901)
observe(attacker,victim);assert(R:OnKill(victim,attacker))
assert(Stats:GetDamageDealt(0)==120.5 and Stats:GetKills(0)==1 and gold[0]==120 and gold[1]==100)
assert(xp[0]==50 and xp[1]==50 and gold[2]==nil)
assert(not R:OnKill(victim,attacker) and gold[0]==120)
`));

test('a base entity without the NPC owner-ID method cannot abort the actual Boss reward or cleanup path', () => lua(`
local attacker=entity({noDirect=true,owner=entity({direct=0})});units[41]=attacker
local victim=target(901,true)
assert(pcall(W.OnEntityKilled,W,{entindex_attacker=41,entindex_killed=901}))
observe(attacker,victim)
assert(gold[0]==120 and gold[1]==100 and Stats:GetKills(0)==1)
assert(E:GetLumber(0)==10 and E:GetLumber(1)==10 and B.activeVotes[2].wave==5)
assert(next(W.activeCreeps[2])==nil and next(require('bosses/boss_framework').activeBosses)==nil)
`));

test('a controller/hero exposing only GetPlayerID receives its own last-hit bonus and statistics', () => lua(`
local attacker=entity({noDirect=true,player=1});local victim=target(901)
observe(attacker,victim);assert(R:OnKill(victim,attacker))
assert(Stats:GetKills(1)==1 and gold[0]==100 and gold[1]==120 and xp[0]==50 and xp[1]==50)
`));

test('a valid direct owner retains priority over other owner fields and a different parent', () => lua(`
local attacker=entity({direct=0,player=1,owner=entity({direct=2})});local victim=target(901)
observe(attacker,victim);assert(R:OnKill(victim,attacker))
assert(gold[0]==120 and gold[1]==100 and Stats:GetKills(0)==1 and not attacker.ownerQueries)
`));

test('invalid direct IDs cannot become native queries or hide a valid indirect owner', () => lua(`
checks={}
for _,id in ipairs({-1,24,63,0.5,'0',false,0/0,math.huge,-math.huge,22}) do
 local attacker=entity({direct=id,owner=entity({direct=0})})
 assert(Stats:ResolvePlayerID(attacker)==0,'invalid direct result hid an eligible owner')
end
for _,id in ipairs(checks) do assert(id==0 or id==22) end
`));

test('self ownership, cycles, nil and deleted owners terminate without attributing an unrelated player', () => lua(`
local self=entity();self.owner=self
local a,b=entity(),entity();a.owner=b;b.owner=a
assert(Stats:ResolvePlayerID(self)==-1 and self.ownerQueries==1)
assert(Stats:ResolvePlayerID(a)==-1 and (a.ownerQueries or 0)+(b.ownerQueries or 0)<=8)
assert(Stats:ResolvePlayerID(nil)==-1 and Stats:ResolvePlayerID(entity({null=true,direct=0}))==-1)
local deleted=entity({null=true,direct=0});assert(Stats:ResolvePlayerID(entity({owner=deleted}))==-1)
`));

test('owner lookup preserves the eight-entity bound and does not allocate a persistent attribution cache', () => lua(`
local function chain(length)
 local root=entity({direct=0})
 for i=2,length do root=entity({owner=root}) end
 return root
end
local eighth,ninth=chain(8),chain(9)
assert(Stats:ResolvePlayerID(eighth)==0 and Stats:ResolvePlayerID(ninth)==-1)
local live=entity({owner=entity({direct=0})})
assert(Stats:ResolvePlayerID(live)==0);live.owner=entity({direct=1})
assert(Stats:ResolvePlayerID(live)==1,'changed native owner was served from stale attribution')
`));

test('an unowned base entity still allows shared Boss rewards and cleanup without a guessed killer bonus', () => lua(`
local attacker=entity({noDirect=true});units[41]=attacker;local victim=target(901,true)
assert(pcall(W.OnEntityKilled,W,{entindex_attacker=41,entindex_killed=901}))
observe(attacker,victim)
assert(gold[0]==100 and gold[1]==100 and Stats:GetKills(0)==0 and Stats:GetKills(1)==0)
assert(E:GetLumber(0)==10 and B.activeVotes[2] and next(W.activeCreeps[2])==nil)
`));

test('resolved opponents do not receive a last-hit bonus outside the defending reward cohort', () => lua(`
local attacker=entity({team=3,direct=2});local victim=target(901)
observe(attacker,victim);assert(R:OnKill(victim,attacker))
assert(Stats:GetKills(2)==1 and gold[0]==100 and gold[1]==100 and gold[2]==nil)
`));

test('a dead but nondeleted owner and native slot23 remain attributable without requiring a living hero', () => lua(`
local owner=entity({direct=0});owner.IsAlive=function() error('owner death must not erase attribution') end
local attacker=entity({owner=owner});local victim=target(901)
observe(attacker,victim);assert(R:OnKill(victim,attacker))
assert(gold[0]==120 and Stats:GetKills(0)==1)
assert(Stats:ResolvePlayerID(entity({direct=23}))==23)
`));

test('the shared owner resolver is versioned in match metadata without changing stats or reward lifecycle versions', () => lua(`
local owner=require('lib/player_owner');local config=require('waves/balance_config').Snapshot('normal',2,2)
assert(type(owner.VERSION)=='string' and config.playerOwnerVersion==owner.VERSION and owner.MAX_DEPTH==8)
assert(config.scoreboardVersion=='scoreboard-lifecycle-2026-11-26-1')
assert(config.waveRewardVersion=='wave-reward-lifecycle-2026-11-26-1')
`));


test('throwing ownership methods cannot interrupt mandatory Boss settlement and diagnostics stay bounded', () => lua(`
local warnings=0;Log.Warn=function() warnings=warnings+1 end
local resolver=require('lib/player_owner')
for _,method in ipairs({'IsNull','GetPlayerOwnerID','GetPlayerID','GetOwner'}) do
 local attacker=entity({noDirect=true})
 attacker[method]=function() error('native ownership lookup failed') end
 units[41]=attacker;local victim=target(901,true)
 assert(pcall(W.OnEntityKilled,W,{entindex_attacker=41,entindex_killed=901}))
 assert(Stats:ResolvePlayerID(attacker)==-1)
 assert(next(W.activeCreeps[2])==nil and next(require('bosses/boss_framework').activeBosses)==nil)
end
assert(gold[0]==400 and gold[1]==400 and xp[0]==200 and xp[1]==200)
assert(E:GetLumber(0)==40 and E:GetLumber(1)==40 and B.activeVotes[2].wave==5)
assert(warnings==1 and resolver.lookupFailures==8)
Log.Warn=function() error('unavailable diagnostic output') end
assert(Stats:ResolvePlayerID(entity({owner=entity({direct=0})}))==0)
`));


test('diagnostic failures do not turn an unknown owner into a settlement failure', () => lua(`
local resolver=require('lib/player_owner');local warnings=0
Log.Warn=function() warnings=warnings+1;error('logger unavailable') end
local attacker=entity();attacker.GetPlayerOwnerID=function() error('lookup failed') end
assert(resolver.Resolve(attacker)==-1 and warnings==1 and resolver.lookupFailures==1)
assert(resolver.Resolve(attacker)==-1 and warnings==1 and resolver.lookupFailures==2)
`));
