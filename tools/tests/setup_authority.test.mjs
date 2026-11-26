import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_MAX_TEAM_PLAYERS=24
DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP=2;DOTA_GAMERULES_STATE_HERO_SELECTION=4
local phase,clock,controllerMode=2,100,'normal'
local selected,teams,listeners,tables={},{[0]=2,[1]=2,[2]=3,[23]=4,[24]=4,[63]=4},{},{}
local nativeCalls,privilegeCalls,assignments,requests,finish,publications=0,0,0,0,0,0
local registrations,nativeRegistrations=0,0
local thinker
function Time() return clock end
function ListenToGameEvent() nativeRegistrations=nativeRegistrations+1 end
local function nativeInt(id)
 nativeCalls=nativeCalls+1
 assert(type(id)=='number' and id==id and id~=math.huge and id~=-math.huge
  and id==math.floor(id) and math.abs(id)<=2147483647,'native int PlayerID required')
end
local controllers={}
for _,id in ipairs({0,1,2,23,24,63}) do
 controllers[id]={id=id,IsNull=function() return controllerMode=='deleted' end,
  SetSelectedHero=function(_,name) requests=requests+1;selected[id]=name end}
end
PlayerResource={IsValidPlayerID=function(_,id) nativeInt(id);return teams[id]~=nil end,
 GetTeam=function(_,id) nativeInt(id);return teams[id] end,
 GetPlayer=function(_,id) nativeInt(id);if controllerMode=='missing' then return nil end;return controllers[id] end,
 GetSelectedHeroName=function(_,id) nativeInt(id);return selected[id] or '' end,
 SetCustomTeamAssignment=function(_,id,team) nativeInt(id);assignments=assignments+1;teams[id]=team end}
GameRules={State_Get=function() return phase end,GetStateTransitionTime=function() return 90 end,
 GetGameModeEntity=function() return {SetContextThink=function(_,_,fn) thinker=fn end} end,
 FinishCustomGameSetup=function() finish=finish+1;phase=4 end,
 PlayerHasCustomGameHostPrivileges=function(_,player)
  privilegeCalls=privilegeCalls+1;assert(not player:IsNull(),'deleted controller reached privilege API');return player.id==0
 end}
CustomGameEventManager={RegisterListener=function(_,name,fn) registrations=registrations+1;listeners[name]=fn end}
CustomNetTables={SetTableValue=function(_,name,key,value) publications=publications+1;tables[name..'/'..key]=value end}
local applied={}
local wave={SetDifficulty=function(_,value) applied[#applied+1]=value end}
local S=require('setup/enfos_setup_manager');S:Init(wave)
local actions={
 {'enfos_setup_set_difficulty','OnSetDifficulty',2,{difficulty='hell'}},
 {'enfos_setup_join_team','OnJoinTeam',2,{team=3}},
 {'enfos_setup_start_game','OnStartGame',2,{}},
 {'enfos_lock_in_hero','OnLockInHero',4,{hero_name='npc_dota_hero_sven'}},
}
local function send(action,id,registered)
 local event={};for k,v in pairs(action[4]) do event[k]=v end;event.PlayerID=id
 phase=action[3]
 if registered then return listeners[action[1]](0,event) end
 return S[action[2]](S,event)
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('SETUP_AUTHORITY_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /SETUP_AUTHORITY_PASS/);
}

test('all four setup actions reject malformed and non-team-slot identities before native integer APIs through direct and registered paths', () => lua(`
local invalid={{},{value='0'},{value=true},{value={}},{value=-1},{value=0.5},{value=0/0},
 {value=math.huge},{value=-math.huge},{value=1e40},{value=24},{value=63},{value=64}}
for _,registered in ipairs({false,true}) do
 for _,action in ipairs(actions) do
  for _,entry in ipairs(invalid) do
   nativeCalls=0;local before=publications
   local ok,result=pcall(send,action,entry.value,registered)
   assert(ok,'invalid identity crossed a native integer boundary')
   assert(not result and nativeCalls==0,'invalid/non-team-slot identity queried native APIs')
   assert(publications==before and assignments==0 and requests==0 and finish==0 and #applied==0)
   assert(S.selectedDifficulty=='normal' and not S.isSetupComplete and next(S.pendingPicks)==nil)
  end
 end
end
`));

test('nonfinite PlayerID never reaches a native int call even on hero-request logging', () => lua(`
nativeCalls=0
local ok=pcall(send,actions[4],math.huge,true)
assert(ok and nativeCalls==0,'hero request log queried a nonfinite native PlayerID')
`));

test('missing host-privilege or controller API cannot authorize a guest configuration or start', () => lua(`
for _,missing in ipairs({'privileges','player'}) do
 local hostAPI,playerAPI=GameRules.PlayerHasCustomGameHostPrivileges,PlayerResource.GetPlayer
 if missing=='privileges' then GameRules.PlayerHasCustomGameHostPrivileges=nil else PlayerResource.GetPlayer=nil end
 for _,registered in ipairs({false,true}) do
  send(actions[1],1,registered);send(actions[3],1,registered)
  assert(S.selectedDifficulty=='normal' and not S.isSetupComplete and #applied==0 and finish==0,'missing authority API granted host access')
 end
 GameRules.PlayerHasCustomGameHostPrivileges=hostAPI;PlayerResource.GetPlayer=playerAPI
end
`));

test('missing and deleted host controllers cannot mutate configuration or reach the native privilege check', () => lua(`
for _,mode in ipairs({'missing','deleted'}) do
 controllerMode=mode;privilegeCalls=0
 for _,registered in ipairs({false,true}) do
  local ok=pcall(send,actions[1],0,registered);assert(ok,'invalid host controller reached native privileges')
  ok=pcall(send,actions[3],0,registered);assert(ok)
 end
 assert(privilegeCalls==0 and S.selectedDifficulty=='normal' and not S.isSetupComplete and finish==0 and #applied==0)
end
`));

test('a confirmed host selects each authored difficulty and starts once while ordinary guests remain denied', () => lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).setupAuthorityVersion=='setup-authority-2026-11-26-1')
for _,difficulty in ipairs({'casual','normal','hard','nightmare','hell'}) do
 S:OnSetDifficulty({PlayerID=0,difficulty=difficulty})
 assert(S.selectedDifficulty==difficulty and applied[#applied]==difficulty)
 S:OnSetDifficulty({PlayerID=1,difficulty='invalid'});assert(S.selectedDifficulty==difficulty)
end
assert(not S:OnStartGame({PlayerID=1}) and finish==0)
S:OnStartGame({PlayerID=0});assert(S.isSetupComplete and finish==1 and phase==4)
assert(not S:OnStartGame({PlayerID=0}) and finish==1)
`));

test('personal team choice remains independent of host APIs, bounded to five and includes the last valid team slot', () => lua(`
GameRules.PlayerHasCustomGameHostPrivileges=nil
S:OnJoinTeam({PlayerID=23,team=3});assert(teams[23]==3 and assignments==1)
S:OnJoinTeam({PlayerID=1,team=3});assert(teams[1]==3 and assignments==2)
for id=3,4 do teams[id]=3 end
assert(not S:OnJoinTeam({PlayerID=0,team=3}) and teams[0]==2 and assignments==2,'sixth player joined a full team')
S:OnJoinTeam({PlayerID=1,team=2});assert(teams[1]==2 and assignments==3)
`));

test('native hero acknowledgement and same-team duplicate protection survive shared identity validation', () => lua(`
phase=4
assert(S:OnLockInHero({PlayerID=0,hero_name='npc_dota_hero_sven'}))
assert(S.playerPicks[0]=='npc_dota_hero_sven' and requests==1)
assert(not S:OnLockInHero({PlayerID=1,hero_name='npc_dota_hero_sven'}) and requests==1)
assert(S:OnLockInHero({PlayerID=2,hero_name='npc_dota_hero_sven'}) and requests==2)
assert(not S:OnLockInHero({PlayerID=23,hero_name='npc_dota_hero_lina'}) and requests==2)
`));

test('setup phase/completion gates and listener lifetime remain authoritative', () => lua(`
S:Init(wave);assert(registrations==4 and nativeRegistrations==1)
for _,state in ipairs({4,10,11}) do
 phase=state
 for i=1,3 do local event={PlayerID=0,difficulty='hell',team=3};S[actions[i][2]](S,event) end
 assert(#applied==0 and assignments==0 and finish==0)
end
phase=2;S.isSetupComplete=true
S:OnSetDifficulty({PlayerID=0,difficulty='hell'});S:OnJoinTeam({PlayerID=1,team=3});S:OnStartGame({PlayerID=0})
assert(#applied==0 and assignments==0 and finish==0)
`));
