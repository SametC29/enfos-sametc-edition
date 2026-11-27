import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body, initialMode = 'normal') {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function Vector(x,y,z) return {x=x,y=y,z=z} end
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_MAX_TEAM_PLAYERS=24;DOTA_ModifyGold_CreepKill=13;DOTA_ModifyGold_SellItem=6;DOTA_ModifyGold_PurchaseItem=4
local phase,paused,winner=10,false,nil
local frame,registrations,entityQueries,warnings= nil,0,0,0
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameTime=function() return 100 end,SetGameWinner=function(_,team) winner=team end,
 GetGameModeEntity=function() return {SetContextThink=function(_,name,fn) assert(name=='ScoreboardManager_Think');frame=fn end} end}
function Dynamic_Wrap(t,k) return t[k] end
local listeners={};function ListenToGameEvent(name,fn,context)
 registrations=registrations+1;listeners[name]=function(e)if context then return fn(context,e)end;return fn(e)end
end
function EmitGlobalSound() end
function ScreenShake() end
require('lib/log');Log.Info=function() end;Log.Warn=function(_,scope) if scope=='scoreboard' then warnings=warnings+1 end end
local mode=${JSON.stringify(initialMode)}
local net={}
CustomNetTables={SetTableValue=function(_,name,key,data)
 if name=='player_stats' then
  if mode=='throw' then error('injected scoreboard transport failure') end
  if mode=='false' or (mode=='first_false' and key=='0') then return false end
 end
 net[name..'/'..key]=data;return true
end}
local levels={[0]=6,[1]=8}
local heroes={}
for id=0,1 do heroes[id]={IsNull=function() return false end,GetLevel=function() return levels[id] end} end
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 end,
 GetSelectedHeroEntity=function(_,id) return heroes[id] end}
local lumber={[0]=17,[1]=21}
package.loaded['economy/economy_manager']={playerLumber=lumber,GetLumber=function(_,id) return lumber[id] end}
local B=require('boons/boon_manager');B:Init()
local Life=require('waves/life_core');Life:Init(nil)
local Report=require('stats/match_report');Report:Init()
Report:WaveStarted(1,{}, {[2]=1,[3]=1}, {[2]={{count=1}},[3]={{count=1}}})
local units={}
local function entity(team,owner)
 return {IsNull=function() return false end,GetTeamNumber=function() return team end,
 GetPlayerOwnerID=function() return owner or -1 end}
end
units[1]=entity(2,0);units[2]=entity(4);units[3]=entity(4);units[4]=entity(2)
function EntIndexToHScript(id) entityQueries=entityQueries+1;return units[id] end
local S=require('stats/scoreboard_manager');S:Init()
local balance=0
local function gold(amount,reason)
 local event={player_id_const=0,gold=amount,reason_const=reason or DOTA_ModifyGold_CreepKill,reliable=1}
 assert(S:GoldFilter(event)==true,'observer must not cancel native Gold')
 assert(event.player_id_const==0 and event.gold==amount and event.reason_const==(reason or DOTA_ModifyGold_CreepKill) and event.reliable==1,
  'scoreboard observer changed native Gold event')
 balance=balance+event.gold
end
local function hurt(amount) listeners.entity_hurt({entindex_attacker=1,entindex_killed=2,damage=amount}) end
local function kill(index) listeners.entity_killed({entindex_attacker=1,entindex_killed=index}) end
local function earned() hurt(120.5);kill(2);gold(50) end
local function endByLife()
 Life:ApplyDamage(2,100,'fixture_elimination')
 assert(Life.isGameOver and B.finished and Report.finished and winner==3 and phase==10)
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('SCOREBOARD_LIFECYCLE_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /SCOREBOARD_LIFECYCLE_PASS/);
}

test('actual Life result freezes combat and earned-Gold counters before native phase change without blocking native Gold', () => lua(`
earned();endByLife();entityQueries=0
hurt(70);kill(3);gold(100)
assert(S:GetDamageDealt(0)==120.5 and S:GetKills(0)==1 and S.stats[0].goldEarned==50,'post-result event changed match counters')
assert(entityQueries==0 and not units[3].enfosStatsKilled,'ended observer still queried/tagged native entities')
assert(balance==150,'ended stats observer blocked a native balance event')
assert(frame()==nil,'completed scoreboard sync callback did not retire')
local row=net['player_stats/0'];assert(row.damage_dealt==120 and row.kills==1 and row.gold_earned==50 and row.level==6 and row.lumber==17)
S:Init();assert(registrations==2 and S:GetKills(0)==1,'end or repeated initialization reset/doubled stats')
`));

test('native POST_GAME and disconnect freeze events even when no explicit result callback ran, including during pause', () => lua(`
earned();phase=11;paused=true;entityQueries=0
hurt(30);kill(3);gold(70)
assert(S:GetDamageDealt(0)==120.5 and S:GetKills(0)==1 and S.stats[0].goldEarned==50)
assert(entityQueries==0 and balance==120 and B.finished)
assert(frame()==nil)
phase=12;hurt(30);gold(10);assert(S:GetDamageDealt(0)==120.5 and S.stats[0].goldEarned==50 and balance==130)
`));

test('live pause and the wave60 VICTORY scheduling marker keep legitimate counter and native sale behavior', () => lua(`
local W=require('waves/wave_manager');W.currentWave=60;W.state=W.STATE_VICTORY
paused=true;earned();kill(2);gold(90,DOTA_ModifyGold_SellItem);gold(-30,DOTA_ModifyGold_PurchaseItem)
assert(S:GetDamageDealt(0)==120.5 and S:GetKills(0)==1 and S.stats[0].goldEarned==50 and balance==110)
assert(frame()==S.SYNC_INTERVAL and not B.finished)
assert(require('waves/balance_config').Snapshot('normal',1,1).scoreboardVersion=='scoreboard-lifecycle-2026-11-26-1')
`));

for (const failure of ['throw', 'false']) {
  test(`${failure} scoreboard publication cannot abort initialization or kills and terminal delivery retries then retires`, () => lua(`
assert(registrations==2 and type(frame)=='function','publication aborted stats startup')
earned();endByLife()
for n=1,10 do assert(frame()==S.SYNC_INTERVAL) end
assert(S:GetKills(0)==1 and S:GetDamageDealt(0)==120.5 and S.stats[0].goldEarned==50)
assert(warnings==2,'failed rows should warn once until recovery')
mode='normal';assert(frame()==nil)
assert(net['player_stats/0'].gold_earned==50 and net['player_stats/0'].kills==1 and net['player_stats/1'].gold_earned==0)
assert(balance==50 and registrations==2)
`, failure));
}

test('partial final delivery retries without changing counters or cancelling native refunds', () => lua(`
earned();endByLife();mode='first_false'
assert(frame()==S.SYNC_INTERVAL)
gold(900,DOTA_ModifyGold_SellItem);hurt(999);kill(3)
assert(balance==950 and S.stats[0].goldEarned==50 and S:GetKills(0)==1)
mode='normal';assert(frame()==nil and net['player_stats/0'].damage_dealt==120)
`));

test('missing net-table API leaves the terminal snapshot retryable without stopping native Gold filtering', () => lua(`
earned();local transport=CustomNetTables;B:EndMatch();CustomNetTables=nil
assert(frame()==S.SYNC_INTERVAL);gold(100)
assert(balance==150 and S.stats[0].goldEarned==50)
CustomNetTables=transport;assert(frame()==nil and net['player_stats/0'].gold_earned==50)
`));
