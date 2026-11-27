import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_STATS_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_STATS_TEST_REVISION+':game/scripts/vscripts/stats/scoreboard_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['stats/scoreboard_manager']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_SellItem=6;DOTA_ModifyGold_PurchaseItem=4
function Dynamic_Wrap(t,k)return t[k]end
local S;local calls,handlers,frames,rows={},{},{},{}
local failEvent,eventMode,timerMode,queryMode,transport=nil,'ok','ok','ok','ok'
local available,ended=true,false;local warnings,infoCalls=0,0;local logThrows=false;local subscribeHook
local function count(name)calls[name]=(calls[name]or 0)+1 end
local mode={SetContextThink=function(_,name,fn,interval)
 assert(name=='ScoreboardManager_Think' and interval==0.5);count('timer')
 if timerMode=='throw'then error('timer rejected')end
 frames[#frames+1]=fn;if timerMode=='accept_throw'then error('accepted timer failure')end
end}
GameRules={GetGameModeEntity=function()return available and mode or nil end}
function ListenToGameEvent(name,fn,context)
 count(name);if subscribeHook then subscribeHook(name)end
 if name==failEvent and eventMode=='throw'then error('listener rejected')end
 if name==failEvent and eventMode=='false'then return false end
 handlers[name]=handlers[name]or{};table.insert(handlers[name],function(e)if context then return fn(context,e)end;return fn(e)end)
 if name==failEvent and eventMode=='accept_throw'then error('accepted listener failure')end
 return 0
end
CustomNetTables={SetTableValue=function(_,name,key,value)
 assert(name=='player_stats');if transport=='throw'then error('UI failure')end;if transport=='false'then return false end
 rows[key]=value;return true
end}
PlayerResource={IsValidPlayerID=function(_,id)if queryMode=='throw'then error('membership query failed')end;return id==0 or id==1 end,
 GetSelectedHeroEntity=function()return nil end}
package.loaded['boons/boon_manager']={StopIfFinished=function()return ended end}
package.loaded['economy/economy_manager']={playerLumber={},GetLumber=function()return 3 end}
require('lib/log');Log.Info=function()infoCalls=infoCalls+1;if logThrows then error('info failed')end end
Log.Warn=function()warnings=warnings+1;if logThrows then error('warning failed')end end
local units={[1]={IsNull=function()return false end,GetTeamNumber=function()return 2 end,GetPlayerOwnerID=function()return 0 end}}
local function victim(index)units[index]={IsNull=function()return false end,GetTeamNumber=function()return 4 end}end
victim(2);victim(3)
function EntIndexToHScript(index)return units[index]end
S=require('stats/scoreboard_manager')
local function hurt(amount)handlers.entity_hurt[#handlers.entity_hurt]({entindex_attacker=1,entindex_killed=2,damage=amount})end
local function kill(index)handlers.entity_killed[#handlers.entity_killed]({entindex_attacker=1,entindex_killed=index})end
local function gold(amount)assert(S:GoldFilter({player_id_const=0,gold=amount,reason_const=13}))end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('SCOREBOARD_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/SCOREBOARD_INITIALIZATION_PASS/);
}

test('cold and healthy repeat Init preserve real combat, Gold and duplicate-death policy',()=>lua(`
S:Init();hurt(120.5);kill(2);gold(50);local stats,row=S.stats,S.stats[0];S:Init();kill(2)
assert(S.stats==stats and S.stats[0]==row and row.damageDealt==120.5 and row.kills==1 and row.goldEarned==50)
assert(calls.entity_hurt==1 and calls.entity_killed==1 and calls.timer==1 and frames[1]()==0.5)
`));
for(const failure of ['false','throw','accept_throw'])test(`failed second event ${failure} retries while preserving earlier handler and earned counters`,()=>lua(`
failEvent='entity_killed';eventMode='${failure}';assert(not pcall(function()S:Init()end));assert(not calls.timer)
local stats,row=S.stats,S.stats[0];hurt(12.5);gold(30);local old=handlers.entity_killed and handlers.entity_killed[1]
eventMode='ok';S:Init();assert(S.stats==stats and S.stats[0]==row and row.damageDealt==12.5 and row.goldEarned==30)
if old then old({entindex_attacker=1,entindex_killed=2});assert(row.kills==0 and not units[2].enfosStatsKilled)end
kill(2);kill(2);assert(row.kills==1 and calls.entity_hurt==1 and calls.entity_killed==2 and calls.timer==1)
`));
for(const failure of ['false','throw','accept_throw'])test(`failed first event ${failure} does not poison the remaining startup`,()=>lua(`
failEvent='entity_hurt';eventMode='${failure}';assert(not pcall(function()S:Init()end));assert(not calls.entity_killed and not calls.timer)
local old=handlers.entity_hurt and handlers.entity_hurt[1];eventMode='ok';S:Init()
if old then old({entindex_attacker=1,entindex_killed=2,damage=100});assert(S:GetDamageDealt(0)==0)end
hurt(25);assert(S:GetDamageDealt(0)==25 and calls.entity_hurt==2 and calls.entity_killed==1)
`));
test('missing subscription API can recover without replacing allocated stat rows',()=>lua(`
local listen=ListenToGameEvent;ListenToGameEvent=nil;assert(not pcall(function()S:Init()end));local stats=S.stats
ListenToGameEvent=listen;S:Init();assert(S.stats==stats and calls.entity_hurt==1 and calls.entity_killed==1 and calls.timer==1)
`));
for(const failure of ['throw','accept_throw'])test(`timer ${failure} leaves counters/listeners intact and retires unknown earlier callback`,()=>lua(`
timerMode='${failure}';assert(not pcall(function()S:Init()end));local old=frames[1];hurt(9);kill(2);gold(11)
timerMode='ok';S:Init();if old then assert(old()==nil)end
assert(calls.timer==2 and calls.entity_hurt==1 and calls.entity_killed==1 and S:GetKills(0)==1 and S:GetDamageDealt(0)==9 and S.stats[0].goldEarned==11)
assert(frames[#frames]()==0.5)
`));
test('unavailable game-mode entity leaves initialization explicitly retryable',()=>lua(`
available=false;assert(not pcall(function()S:Init()end));assert(not calls.timer)
available=true;S:Init();assert(calls.timer==1 and calls.entity_hurt==1 and calls.entity_killed==1)
`));
test('missing context setter leaves initialization explicitly retryable',()=>lua(`
local set=mode.SetContextThink;mode.SetContextThink=nil;assert(not pcall(function()S:Init()end))
mode.SetContextThink=set;S:Init();assert(calls.timer==1 and calls.entity_hurt==1 and calls.entity_killed==1)
`));
test('an unexpected initial readback error remains visible without losing existing input or update ownership',()=>lua(`
queryMode='throw';assert(not pcall(function()S:Init()end));queryMode='ok';hurt(7);gold(13);local row=S.stats[0]
S:Init();assert(S.stats[0]==row and row.damageDealt==7 and row.goldEarned==13 and calls.timer==1 and calls.entity_hurt==1 and rows['0'].gold_earned==13)
`));
test('retired final update can rearm pending publication without changing counters or authorizing ended events',()=>lua(`
S:Init();hurt(31);kill(2);gold(19);ended=true;local old=frames[1];assert(old()==nil)
transport='false';S:Init();assert(#frames==2 and old()==nil and frames[2]()==0.5)
hurt(99);kill(3);gold(99);assert(S:GetDamageDealt(0)==31 and S:GetKills(0)==1 and S.stats[0].goldEarned==19)
transport='ok';assert(frames[2]()==nil and rows['0'].kills==1)
`));
test('throwing update releases its own latch for explicit retry and stale callbacks cannot run',()=>lua(`
S:Init();local old=frames[1];local think=S.OnThink;S.OnThink=function()error('update failed')end;assert(not pcall(old))
S.OnThink=think;S:Init();assert(#frames==2 and old()==nil and frames[2]()==0.5 and calls.entity_hurt==1)
`));
test('synchronous initialization reentry cannot install duplicate inputs',()=>lua(`
local reentries=0;subscribeHook=function(name)if name=='entity_hurt'then reentries=reentries+1;if reentries<3 then assert(S:Init()==false)end end end
S:Init();assert(reentries==1 and calls.entity_hurt==1 and calls.entity_killed==1 and calls.timer==1)
`));
test('optional initialization diagnostics cannot fail a healthy startup',()=>lua(`
logThrows=true;assert(S:Init()==true);hurt(20);kill(2);assert(S:GetKills(0)==1 and calls.timer==1)
`));
test('failed publication diagnostics do not poison Init or committed kills and stay bounded until recovery',()=>lua(`
transport='false';logThrows=true;S:Init();hurt(12);kill(2);gold(23);for n=1,6 do assert(frames[1]()==0.5)end
assert(warnings==2 and S:GetKills(0)==1 and S.stats[0].goldEarned==23)
transport='ok';assert(frames[1]()==0.5 and rows['0'].kills==1);transport='false';frames[1]();assert(warnings==4)
`));
test('missing row allocation preserves existing values, references and delivery-failure state',()=>lua(`
local row={damageDealt=7,kills=2,goldEarned=11};local failures={[0]=true};S.stats={[0]=row};S.publicationFailures=failures;transport='false'
S:Init();assert(S.stats[0]==row and row.damageDealt==7 and row.kills==2 and row.goldEarned==11 and S.stats[23].kills==0)
assert(S.publicationFailures==failures and failures[0] and failures[1] and warnings==1)
`));
test('publication warning reservation precedes diagnostic reentry',()=>lua(`
transport='false';local entries=0;Log.Warn=function()entries=entries+1;if entries<3 then S:SyncPlayer(0)end end
S:Init();assert(entries==2 and S.publicationFailures[0] and S.publicationFailures[1])
`));
test('initialization version is available without invoking native initialization',()=>lua(`
assert(S.INITIALIZATION_VERSION=='scoreboard-initialization-2026-11-27-1' and not S.stats and not calls.timer)
`));
