import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_MAX_PLAYERS=64;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false
local nativeQueries,badNativeArguments,groundQueries,feedback,effects,writes=0,0,0,0,0,0
local listeners,timers={},{},{}
local teams={[0]=2,[1]=3,[23]=3}
local function nativeInt(id)
 nativeQueries=nativeQueries+1
 if type(id)~='number' or id~=id or id==math.huge or id==-math.huge
  or id~=math.floor(id) or math.abs(id)>2147483647 then
  badNativeArguments=badNativeArguments+1;error('documented native int player ID required')
 end
end
local function valid(id) return id>=0 and id<64 and id~=22 end
PlayerResource={IsValidPlayerID=function(_,id) nativeInt(id);return valid(id) end,
 GetTeam=function(_,id) nativeInt(id);return teams[id] or 2 end,
 GetConnectionState=function(_,id) nativeInt(id);return 2 end,
 GetSelectedHeroEntity=function(_,id) nativeInt(id);return nil end,
 GetPlayer=function(_,id) nativeInt(id);return valid(id) and {id=id} or nil end}
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameTime=function() return 100 end,
 GetGameModeEntity=function() return {SetContextThink=function(_,name,fn) timers[name]=fn end} end}
CustomGameEventManager={RegisterListener=function(_,name,fn) listeners[name]=fn end,
 Send_ServerToPlayer=function() feedback=feedback+1 end,Send_ServerToAllClients=function() end}
CustomNetTables={SetTableValue=function() writes=writes+1;return true end}
function Vector(x,y,z) return {x=x,y=y,z=z} end
function GetGroundPosition(point) groundQueries=groundQueries+1;return point end
RandomFloat=function() return 0 end;RandomInt=function() return 1 end
local B=require('boons/boon_manager');B:Init()
B.GenerateTwoCandidates=function(self) return self.LOOKUP.quickening,self.LOOKUP.vitality end
assert(B:StartVote(2,5) and B:StartVote(3,5))
local S=require('spellbringer/spellbringer_service');S:Init()
for _,name in ipairs({'CastArcaneBarrier','CastWarStandard','CastThornIdol','CastRiftSurge',
 'CastWholeDisplacement','CastReveal','CastPurification','CastFutureReinforcements'}) do
 S[name]=function() effects=effects+1;return true end
end
-- Explicit full-mana fixture; production starts at its authored100, not200.
for _,id in ipairs({0,23}) do S:EnsurePlayer(id).mana=200 end
local badIds={{label='nil'},{label='numeric string',value='0'},{label='boolean',value=true},
 {label='table',value={}},{label='fraction',value=0.5},{label='NaN',value=0/0},
 {label='+infinity',value=math.huge},{label='-infinity',value=-math.huge},
 {label='negative',value=-1},{label='huge',value=1e40},
 {label='first non-match slot',value=24},{label='last native client slot',value=63},
 {label='outside native clients',value=64},{label='unoccupied match slot',value=22}}
local function reject(bad,fn,direct)
 local beforeNative,beforeGround,beforeFeedback,beforeEffects,beforeWrites=nativeQueries,groundQueries,feedback,effects,writes
 local ok,result=pcall(fn)
 assert(ok,bad.label..' must reject without a Lua/native-boundary exception: '..tostring(result))
 if direct then assert(result==false,bad.label..' must return false') end
 assert(badNativeArguments==0,'malformed ID reached a native int API')
 if bad.value~=22 then assert(nativeQueries==beforeNative,'reject malformed/out-of-range IDs before native player queries') end
 assert(groundQueries==beforeGround and feedback==beforeFeedback and effects==beforeEffects and writes==beforeWrites)
 assert(next(B.activeVotes[2].votes)==nil and next(B.activeVotes[3].votes)==nil)
 for id,state in pairs(S.playerState) do
  assert(id==0 or id==23,'untrusted ID created a new Spellbringer ledger key')
  assert(state.mana==200 and next(state.cooldowns)==nil)
 end
end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:setup+body+"\nprint('REQUEST_PLAYER_IDS_PASS')\n",encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/REQUEST_PLAYER_IDS_PASS/);
}

test('Boon direct and registered votes reject malformed and out-of-match player IDs before native queries',()=>lua(`
for _,bad in ipairs(badIds) do
 reject(bad,function() return B:CastVote(bad.value,1,5) end,true)
 reject(bad,function() listeners.enfos_cast_boon_vote(999,{PlayerID=bad.value,card_index=1,vote_wave=5}) end,false)
end
`));

test('all eight Spellbringer direct cast gates reject unusable IDs without mana, cooldown or effect changes',()=>lua(`
for _,bad in ipairs(badIds) do
 for _,name in ipairs(S.ORDERED_ABILITIES) do
  reject(bad,function() return S:CanCast(bad.value,name,Vector(7500,0,136)) end,true)
  reject(bad,function() return S:CastSpell(bad.value,name,Vector(7500,0,136)) end,true)
 end
end
`));

test('registered Spellbringer casts reject actor identity before ground queries or error-player lookups',()=>lua(`
for _,bad in ipairs(badIds) do
 for _,name in ipairs(S.ORDERED_ABILITIES) do
  reject(bad,function()
   listeners.enfos_spellbringer_cast(999,{PlayerID=bad.value,ability_name=name,target_x=7500,target_y=0,target_z=136})
  end,false)
 end
end
`));

test('missing-target Spellbringer feedback cannot pass an unchecked player ID to native GetPlayer',()=>lua(`
for _,bad in ipairs(badIds) do
 reject(bad,function() S:OnCastRequest(999,{PlayerID=bad.value,ability_name='spellbringer_reveal'}) end,false)
 reject(bad,function() listeners.enfos_spellbringer_cast(999,{PlayerID=bad.value,ability_name='spellbringer_reveal'}) end,false)
end
`));

test('non-table custom request envelopes are ignored at both registered boundaries',()=>lua(`
for _,payload in ipairs({{label='nil'},{label='false',value=false},{label='true',value=true},
 {label='number',value=0},{label='string',value='bad'}}) do
 reject(payload,function() listeners.enfos_cast_boon_vote(999,payload.value) end,false)
 reject(payload,function() listeners.enfos_spellbringer_cast(999,payload.value) end,false)
end
`));

test('first and final native match slots retain separate team votes and all eight paid spell paths',()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).requestPlayerVersion=='match-player-ids-2026-11-26-1')
assert(B:CastVote(0,1,5) and B:CastVote(23,2,5))
assert(B.activeVotes[2].votes[0]==1 and B.activeVotes[2].votes[23]==nil)
assert(B.activeVotes[3].votes[23]==2 and B.activeVotes[3].votes[0]==nil)
for _,id in ipairs({0,23}) do
 local team=PlayerResource:GetTeam(id)
 for _,name in ipairs(S.ORDERED_ABILITIES) do
  local state=S.playerState[id];state.mana=200;state.cooldowns={}
  local def=S.ABILITY_DEFS[name]
  local targetTeam=def.is_offensive and (team==2 and 3 or 2) or team
  local x=targetTeam==2 and 7500 or -7500
  local before=effects
  listeners.enfos_spellbringer_cast(999,{PlayerID=id,ability_name=name,target_x=x,target_y=0,target_z=136})
  assert(effects==before+1 and state.mana==200-def.cost and state.cooldowns[name]==def.cooldown)
 end
end
assert(effects==16 and feedback==0 and badNativeArguments==0)
`));

test('valid actor guards preserve team, stale-vote, phase and localized missing-target feedback rules',()=>lua(`
assert(not B:CastVote(0,1,10));assert(not B:CastVote(0,'1',5))
S:OnCastRequest(999,{PlayerID=0,ability_name='spellbringer_reveal'})
assert(feedback==1 and effects==0)
local before=effects;teams[0]=4
assert(not S:CastSpell(0,'spellbringer_reveal',Vector(7500,0,136)))
assert(S.playerState[0].mana==200 and effects==before)
teams[0]=2;paused=true
assert(not S:CastSpell(0,'spellbringer_reveal',Vector(7500,0,136)))
paused=false;phase=8
assert(not S:CastSpell(0,'spellbringer_reveal',Vector(7500,0,136)))
assert(effects==before and S.playerState[0].mana==200)
`));
