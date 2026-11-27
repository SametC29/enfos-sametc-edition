import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
let override='';
if(process.env.ENFOS_SETUP_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_SETUP_TEST_REVISION+':game/scripts/vscripts/setup/enfos_setup_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['setup/enfos_setup_manager']=function(...)\n"+r.stdout+'\nend\n';
}
const names=['dota_player_pick_hero','enfos_setup_set_difficulty','enfos_setup_join_team','enfos_setup_start_game','enfos_lock_in_hero'];
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP=2;DOTA_GAMERULES_STATE_HERO_SELECTION=4
local S;local phase,now,remaining=2,100,90;local calls,handlers,frames,rows={},{},{},{}
local failName,registration,timerMode,transport=nil,'ok','ok','ok';local modeAvailable=true;local subscribeHook,netHook
local infoThrows,warnThrows=false,false;local warnings,finish=0,0;local selected,teams={},{[0]=2,[1]=2,[2]=3}
local function count(name)calls[name]=(calls[name]or 0)+1 end
function Time()return now end
local function subscribe(name,fn)
 count(name);if subscribeHook then subscribeHook(name)end
 if name==failName and registration=='throw'then error('subscription rejected')end
 if name==failName and registration=='false'then return false end
 handlers[name]=handlers[name]or{};table.insert(handlers[name],fn)
 if name==failName and registration=='accept_throw'then error('accepted subscription failure')end
 return 0
end
function ListenToGameEvent(name,fn,context)return subscribe(name,function(e)if context then return fn(context,e)end;return fn(e)end)end
CustomGameEventManager={RegisterListener=function(_,name,fn)return subscribe(name,function(e)return fn(777,e)end)end}
local mode={SetContextThink=function(_,name,fn,interval)
 assert(name=='EnfosSetupState' and interval==1);count('timer')
 if timerMode=='throw'then error('timer rejected')end;frames[#frames+1]=fn
 if timerMode=='accept_throw'then error('accepted timer failure')end
end}
GameRules={State_Get=function()return phase end,GetStateTransitionTime=function()return remaining end,
 GetGameModeEntity=function()return modeAvailable and mode or nil end,FinishCustomGameSetup=function()finish=finish+1 end,
 PlayerHasCustomGameHostPrivileges=function(_,player)return player.id==0 end}
PlayerResource={IsValidPlayerID=function(_,id)return teams[id]~=nil end,GetTeam=function(_,id)return teams[id]end,
 GetSelectedHeroName=function(_,id)return selected[id]or'' end,
 GetPlayer=function(_,id)return {id=id,SetSelectedHero=function(_,name)count('pick');selected[id]=name end}end,
 SetCustomTeamAssignment=function(_,id,team)teams[id]=team end}
CustomNetTables={SetTableValue=function(_,name,key,value)
 if netHook then return netHook(name,key,value)end
 if transport=='throw'then error('UI failed')end;if transport=='false'then return false end
 rows[name..'/'..key]=value;return true
end}
require('lib/log');Log.Info=function()if infoThrows then error('info failed')end end
Log.Warn=function()warnings=warnings+1;if warnThrows then error('warning failed')end end
local wave={SetDifficulty=function(_,value)count('difficulty');waveDifficulty=value end}
S=require('setup/enfos_setup_manager')
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('SETUP_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/SETUP_INITIALIZATION_PASS/);
}
test('cold setup publishes current native roster and preserves the normal one-second timeout policy',()=>lua(`
S:Init(wave);assert(S.selectedDifficulty=='normal' and S.setupRemainingTime==45 and calls.timer==1)
local total=0;for _,role in ipairs({'Tank','Fighter','Carry','Mage','Support'})do total=total+#rows['hero_selection_state/roster_'..role].heroes end
assert(total==56 and frames[1]()==1 and S.setupRemainingTime==44 and finish==0)
`));
test('same-match Init preserves difficulty, clocks, pick/request identities and omitted dependencies',()=>lua(`
phase=4;S:Init(wave);S.selectedDifficulty='hell';S.setupRemainingTime=12;S.heroSelectionRemainingTime=33
S.playerPicks[2]='npc_dota_hero_lina';local request={hero='npc_dota_hero_sven',team=2,deadline=102};S.pendingPicks[0]=request
local picks,pending,publications=S.playerPicks,S.pendingPicks,S.pendingPublications;S:Init()
assert(S.selectedDifficulty=='hell' and S.setupRemainingTime==12 and S.heroSelectionRemainingTime==33 and S.waveManager==wave)
assert(S.playerPicks==picks and picks[2]=='npc_dota_hero_lina' and S.pendingPicks==pending and pending[0]==request and S.pendingPublications==publications)
assert(S.teamPicks[3].npc_dota_hero_lina and calls.timer==1 and not S:OnLockInHero({PlayerID=1,hero_name=request.hero}))
local replacement={};S:Init(replacement);assert(S.waveManager==replacement and calls.timer==1)
`));
test('an accepted void finish request and completed zero clocks cannot be reset into another start',()=>lua(`
S:Init(wave);S.selectedDifficulty='hard';assert(S:OnStartGame({PlayerID=0})and S.finishRequested and finish==1)
S:Init(wave);assert(S.finishRequested and S.selectedDifficulty=='hard' and not S:OnStartGame({PlayerID=0})and finish==1)
S.isSetupComplete=true;S.setupRemainingTime=0;S.heroSelectionRemainingTime=0;S:Init()
assert(S.isSetupComplete and S.setupRemainingTime==0 and S.heroSelectionRemainingTime==0 and finish==1)
`));
for(const name of names)for(const failure of ['false','throw','accept_throw'])test(`${name} ${failure} retries only the missing registration and retires unknown old callbacks`,()=>lua(`
failName=${JSON.stringify(name)};registration='${failure}';assert(not pcall(function()S:Init(wave)end));assert(not calls.timer)
S.selectedDifficulty='hard';S.setupRemainingTime=17;local old=handlers[failName]and handlers[failName][1];registration='ok';S:Init()
assert(S.selectedDifficulty=='hard' and S.setupRemainingTime==17 and calls.timer==1 and S.waveManager==wave)
for _,name in ipairs({'dota_player_pick_hero','enfos_setup_set_difficulty','enfos_setup_join_team','enfos_setup_start_game','enfos_lock_in_hero'})do assert(calls[name]==(name==failName and 2 or 1),name)end
local method=({dota_player_pick_hero='BroadcastHeroSelectionState',enfos_setup_set_difficulty='OnSetDifficulty',enfos_setup_join_team='OnJoinTeam',enfos_setup_start_game='OnStartGame',enfos_lock_in_hero='OnLockInHero'})[failName]
local effects=0;S[method]=function(_,e)effects=effects+1;if failName~='dota_player_pick_hero'then assert(e.PlayerID==0)end end
if old then old({PlayerID=0});assert(effects==0)end;handlers[failName][#handlers[failName]]({PlayerID=0});assert(effects==1)
`));
for(const missing of ['native','custom'])test(`missing ${missing} event API leaves setup binding retryable`,()=>lua(`
local listen,register=ListenToGameEvent,CustomGameEventManager.RegisterListener
if '${missing}'=='native'then ListenToGameEvent=nil else CustomGameEventManager.RegisterListener=nil end
assert(not pcall(function()S:Init(wave)end)and not calls.timer)
ListenToGameEvent=listen;CustomGameEventManager.RegisterListener=register;S:Init();assert(calls.timer==1 and calls.dota_player_pick_hero==1 and calls.enfos_lock_in_hero==1)
`));
for(const failure of ['throw','accept_throw'])test(`setup timer ${failure} preserves pending state and can explicitly rearm`,()=>lua(`
timerMode='${failure}';assert(not pcall(function()S:Init(wave)end));local old=frames[1];phase=4
S.pendingPicks[0]={hero='npc_dota_hero_sven',team=2,deadline=102};local request=S.pendingPicks[0]
S.selectedDifficulty='hard';timerMode='ok';S:Init();assert(S.pendingPicks[0]==request and S.selectedDifficulty=='hard' and calls.timer==2 and calls.enfos_lock_in_hero==1)
if old then assert(old()==nil)end;assert(frames[#frames]()==1 and S.pendingPicks[0]==request)
`));
test('missing game-mode entity and context setter remain visible and recoverable',()=>lua(`
modeAvailable=false;assert(not pcall(function()S:Init(wave)end));modeAvailable=true
local set=mode.SetContextThink;mode.SetContextThink=nil;assert(not pcall(function()S:Init()end));mode.SetContextThink=set
S:Init();assert(calls.timer==1 and calls.enfos_lock_in_hero==1 and S.waveManager==wave)
`));
test('retired and errored contexts rearm final delivery without old callbacks mutating clocks',()=>lua(`
S:Init(wave);phase=10;local old=frames[1];assert(old()==nil);transport='false';S:Init()
assert(#frames==2 and old()==nil and frames[2]()==1 and S.isSetupComplete and finish==0)
transport='ok';assert(frames[2]()==nil);phase=2;S:Init();local current=frames[3];local state=GameRules.State_Get
GameRules.State_Get=function()error('state read failed')end;assert(not pcall(current));GameRules.State_Get=state;S:Init()
local clock=S.setupRemainingTime;assert(current()==nil and S.setupRemainingTime==clock and frames[4]()==1 and calls.enfos_lock_in_hero==1)
`));
test('synchronous Init reentry cannot recursively reset state or bind another listener',()=>lua(`
local entries=0;subscribeHook=function(name)if name=='dota_player_pick_hero'then entries=entries+1;if entries<3 then assert(S:Init()==false)end end end
S:Init(wave);assert(entries==1 and calls.timer==1 and calls.enfos_lock_in_hero==1)
`));
test('optional initialization and publication diagnostics cannot interrupt setup or lose pending channels',()=>lua(`
transport='false';infoThrows=true;warnThrows=true;S:Init(wave);S:Init();local count=0
for _ in pairs(S.pendingPublications)do count=count+1 end;assert(count==7 and warnings==7 and calls.timer==1)
transport='ok';assert(frames[1]()==1 and next(S.pendingPublications)==nil)
`));
for(const outcome of ['true','false'])test(`an older ${outcome} delivery cannot erase or replace a newer failed snapshot`,()=>lua(`
S:Init(wave);local latest={marker=2};netHook=function(name,key)
 netHook=nil;transport='false';S:Publish(name,key,latest);return ${outcome}
end
S:Publish('game_setup','state',{marker=1});local pending=S.pendingPublications['game_setup/state'];assert(pending and pending.value==latest)
transport='ok';S:RetryPublications();assert(rows['game_setup/state']==latest and next(S.pendingPublications)==nil)
`));
test('warning reentry reserves its outage before logging and preserves the newer queued snapshot',()=>lua(`
S:Init(wave);transport='false';local entries=0;local newest={marker=2}
Log.Warn=function()entries=entries+1;if entries<3 then S:Publish('game_setup','state',newest)end end
S:Publish('game_setup','state',{marker=1});assert(entries==1 and S.pendingPublications['game_setup/state'].value==newest)
`));
test('rebinding keeps an eligible request while still releasing expired or wrong-phase reservations',()=>lua(`
phase=4;S:Init(wave);S.pendingPicks[0]={hero='npc_dota_hero_sven',team=2,deadline=99}
local valid={hero='npc_dota_hero_lina',team=2,deadline=102};S.pendingPicks[1]=valid;S:Init()
assert(not S.pendingPicks[0]and S.pendingPicks[1]==valid);phase=10;S:Init();assert(next(S.pendingPicks)==nil)
`));
test('an older failed completion cannot restore a row after a newer successful delivery',()=>lua(`
S:Init(wave);local newest={marker=2};netHook=function(name,key)
 netHook=nil;S:Publish(name,key,newest);return false
end
S:Publish('game_setup','state',{marker=1});assert(rows['game_setup/state']==newest and not S.pendingPublications['game_setup/state'])
`));
test('initialization version is readable without invoking native startup',()=>lua(`
assert(S.INITIALIZATION_VERSION=='setup-initialization-2026-11-27-1'and not S.playerPicks and not calls.timer)
`));
