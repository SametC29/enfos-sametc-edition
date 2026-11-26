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

test('failed setup publication cannot prevent a host start and the latest completed snapshot is retried', () => lua(`
local publish=CustomNetTables.SetTableValue
CustomNetTables.SetTableValue=function(_,name) if name=='game_setup' then error('injected publication failure') end end
local ok=pcall(S.OnStartGame,S,{PlayerID=0})
assert(ok and finish==1 and phase==4 and S.isSetupComplete,'optional setup UI blocked native start')
assert(not S:OnStartGame({PlayerID=0}) and finish==1)
CustomNetTables.SetTableValue=publish;assert(thinker()==1)
assert(tables['game_setup/state'].is_setup_complete,'completed setup snapshot never recovered')
`));

test('publication outage through initialization and countdown preserves native start and all seven latest channels recover', () => lua(`
local publish=CustomNetTables.SetTableValue
local warnings=0;Log.Warn=function() warnings=warnings+1 end
CustomNetTables.SetTableValue=function() error('injected publication outage') end
local ok=pcall(S.Init,S,wave);assert(ok,'UI outage interrupted setup initialization')
S:OnSetDifficulty({PlayerID=0,difficulty='hard'});S.setupRemainingTime=2
assert(thinker()==1 and thinker()==1 and finish==1 and phase==4)
selected[0]='npc_dota_hero_sven';phase=5
for n=1,10 do assert(thinker()==1,'final snapshot failure stopped the retry loop') end
assert(warnings==7,'publication failures must log once per bounded channel until recovery')
CustomNetTables.SetTableValue=publish
assert(thinker()==nil and next(S.pendingPublications)==nil)
assert(tables['game_setup/state'].difficulty=='hard' and tables['game_setup/state'].is_setup_complete)
assert(tables['hero_selection_state/state'].picks['0']=='npc_dota_hero_sven' and tables['hero_selection_state/state'].remaining_time==0)
for _,role in ipairs({'Tank','Fighter','Carry','Mage','Support'}) do assert(#tables['hero_selection_state/roster_'..role].heroes>0) end
assert(finish==1 and registrations==4 and nativeRegistrations==1)
`));

test('an explicit false net-table result is retried just like a thrown publication without blocking countdown', () => lua(`
local publish=CustomNetTables.SetTableValue
CustomNetTables.SetTableValue=function() return false end
assert(pcall(S.Init,S,wave));S.setupRemainingTime=1
assert(thinker()==1 and finish==1 and phase==4)
CustomNetTables.SetTableValue=publish;phase=5
assert(thinker()==nil and tables['game_setup/state'].is_setup_complete)
for _,role in ipairs({'Tank','Fighter','Carry','Mage','Support'}) do assert(tables['hero_selection_state/roster_'..role]) end
`));

test('failed final native-pick snapshot keeps the existing thinker alive until authoritative state publishes', () => lua(`
phase=5;selected[0]='npc_dota_hero_lina'
local publish=CustomNetTables.SetTableValue
CustomNetTables.SetTableValue=function(_,name,key) if name=='hero_selection_state' and key=='state' then error('injected final snapshot failure') end end
local ok,result=pcall(thinker)
assert(ok and result==1 and S.playerPicks[0]=='npc_dota_hero_lina')
CustomNetTables.SetTableValue=publish
assert(thinker()==nil and tables['hero_selection_state/state'].remaining_time==0)
assert(tables['hero_selection_state/state'].picks['0']=='npc_dota_hero_lina')
`));

test('a missing native finish API leaves manual setup retryable instead of locking an unstarted game', () => lua(`
local native=GameRules.FinishCustomGameSetup;GameRules.FinishCustomGameSetup=nil
assert(not S:OnStartGame({PlayerID=0}) and not S.isSetupComplete and not S.finishRequested and finish==0)
GameRules.FinishCustomGameSetup=native
assert(S:OnStartGame({PlayerID=0}) and finish==1 and phase==4 and S.isSetupComplete)
`));

test('native finish failure before transition leaves a host retry and automatic timeout active', () => lua(`
local native=GameRules.FinishCustomGameSetup;local attempts=0
GameRules.FinishCustomGameSetup=function() attempts=attempts+1;error('injected native failure before phase change') end
local ok,result=pcall(S.OnStartGame,S,{PlayerID=0})
assert(ok and not result and not S.isSetupComplete and not S.finishRequested and attempts==1)
S.setupRemainingTime=1
assert(thinker()==1 and attempts==2 and not S.isSetupComplete)
GameRules.FinishCustomGameSetup=native
assert(thinker()==1 and finish==1 and phase==4 and S.isSetupComplete)
`));

test('a successful void finish request waits for native phase acknowledgement without replay or allowing setup edits', () => lua(`
GameRules.FinishCustomGameSetup=function() finish=finish+1 end
assert(S:OnStartGame({PlayerID=0}) and finish==1)
assert(not S.isSetupComplete and S.finishRequested,'void return was treated as observed phase completion')
local count=#applied
assert(not S:OnStartGame({PlayerID=0}))
S:OnSetDifficulty({PlayerID=0,difficulty='hell'});S:OnJoinTeam({PlayerID=1,team=3})
for n=1,5 do assert(thinker()==1) end
assert(finish==1 and #applied==count and assignments==0 and S.selectedDifficulty=='normal')
phase=4;assert(thinker()==1 and S.isSetupComplete and not S.finishRequested)
assert(tables['game_setup/state'].is_setup_complete and finish==1)
`));

test('reentrant or accepted-then-raised native finish cannot replay or revoke an observed transition', () => lua(`
GameRules.FinishCustomGameSetup=function()
 finish=finish+1;assert(not S:OnStartGame({PlayerID=0}),'reentrant host start was accepted')
 phase=4;error('injected exception after native transition')
end
local ok,result=pcall(S.OnStartGame,S,{PlayerID=0})
assert(ok and result and S.isSetupComplete and not S.finishRequested and finish==1)
assert(thinker()==1 and not S:OnStartGame({PlayerID=0}) and finish==1)
`));

test('failed mandatory difficulty application cannot terminate the timeout loop or call native finish', () => lua(`
local apply=wave.SetDifficulty;wave.SetDifficulty=function() error('injected configuration failure') end
S.setupRemainingTime=1;local ok,result=pcall(thinker)
assert(ok and result==1 and finish==0 and not S.isSetupComplete and not S.finishRequested)
wave.SetDifficulty=apply
assert(thinker()==1 and finish==1 and phase==4 and S.isSetupComplete)
`));

test('an explicit difficulty rejection blocks native finish until authoritative configuration can accept it', () => lua(`
local apply=wave.SetDifficulty;wave.SetDifficulty=function() return false end
assert(not S:OnStartGame({PlayerID=0}) and finish==0 and not S.isSetupComplete and not S.finishRequested)
S.setupRemainingTime=1;assert(thinker()==1 and finish==0 and not S.isSetupComplete)
wave.SetDifficulty=apply
assert(thinker()==1 and finish==1 and phase==4 and S.isSetupComplete)
assert(require('waves/balance_config').Snapshot('normal',1,1).setupFinalizationVersion=='setup-finalization-2026-11-26-1')
`));
