import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function Vector(x,y,z) return {x=x,y=y,z=z} end
function GetGroundPosition(point) return point end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_CONNECTION_STATE_DISCONNECTED=3
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused,allSlots=10,false,false
local calls,acks,errors,writes,warnings=0,0,0,0,0
local connections={[0]=2,[1]=2};local transport='ok';local failedChannel=nil;local accepted=true
local timers,listeners,tables={},{},{}
require('lib/log');Log.Info=function() end
Log.Warn=function(_,scope,message) if scope=='spellbringer' and message:find('publication pending',1,true) then warnings=warnings+1 end end
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameTime=function() return 100 end,
 GetGameModeEntity=function() return {SetContextThink=function(_,name,fn) timers[name]=fn end} end}
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 or (allSlots and id>=0 and id<24) end,
 GetTeam=function(_,id) return id%2==0 and 2 or 3 end,
 GetConnectionState=function(_,id) return connections[id] or 2 end,
 GetSelectedHeroEntity=function() return nil end,GetPlayer=function(_,id) return {id=id} end}
local function copy(value)
 if type(value)~='table' then return value end
 local result={};for key,item in pairs(value) do result[key]=copy(item) end;return result
end
local function publish(_,name,key,value)
 if name~='spellbringer_meta' and name~='spellbringer_state' then return true end
 writes=writes+1
 local channel=name=='spellbringer_meta' and 'metadata' or tonumber(key)
 local failed=failedChannel==nil or channel==failedChannel
 if failed and transport=='throw' then error('injected Spellbringer delivery failure') end
 if failed and transport=='false' then return false end
 tables[name..'/'..key]=copy(value)
 if failed and transport=='accept_throw' then error('injected error after accepted row') end
 if transport=='legacy_nil' then return nil end
 return true
end
CustomNetTables={SetTableValue=publish}
CustomGameEventManager={RegisterListener=function(_,name,fn) listeners[name]=fn end,
 Send_ServerToPlayer=function() errors=errors+1 end,
 Send_ServerToAllClients=function() acks=acks+1 end}
local B=require('boons/boon_manager')
local S=require('spellbringer/spellbringer_service');B:Init(nil,nil,S)
for _,name in ipairs({'CastArcaneBarrier','CastWarStandard','CastThornIdol','CastRiftSurge',
 'CastWholeDisplacement','CastReveal','CastPurification','CastFutureReinforcements'}) do
 S[name]=function() calls=calls+1;return accepted end
end
local function start()
 S:Init();S:EnsurePlayer(0);S:EnsurePlayer(1)
 for _,state in pairs(S.playerState) do state.mana=200 end
end
local function pendingCount() local n=0;for _ in pairs(S.pendingPublications or {}) do n=n+1 end;return n end
local function point(id,def)
 local team=id%2==0 and 2 or 3
 local target=def.is_offensive and (team==2 and 3 or 2) or team
 return Vector(target==2 and 7500 or -7500,0,136)
end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:setup+body+"\nprint('SPELLBRINGER_PUBLICATION_PASS')\n",encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/SPELLBRINGER_PUBLICATION_PASS/);
}

test('failed initial metadata does not prevent cast-listener or thinker installation and recovers in pregame',()=>lua(`
transport='throw';failedChannel='metadata'
local ok,err=pcall(S.Init,S)
assert(ok,'metadata delivery interrupted service initialization: '..tostring(err))
assert(listeners.enfos_spellbringer_cast and timers.SpellbringerThinker and pendingCount()==1)
phase=8;transport='ok';assert(timers.SpellbringerThinker()==S.THINK_INTERVAL)
local meta=tables['spellbringer_meta/abilities'];local n=0
for _,name in ipairs(S.ORDERED_ABILITIES) do assert(meta[name].cost==S.ABILITY_DEFS[name].cost);n=n+1 end
assert(n==8 and pendingCount()==0 and next(S.playerState)==nil)
`));

test('all eight paid casts finish despite thrown state delivery and snapshot retry never replays effects',()=>lua(`
start();transport='throw'
for _,id in ipairs({0,1}) do
 for _,name in ipairs(S.ORDERED_ABILITIES) do
  local state=S.playerState[id];state.mana=200;state.cooldowns={}
  local def=S.ABILITY_DEFS[name]
  local safe,ok=pcall(S.CastSpell,S,id,name,point(id,def))
  assert(safe and ok,'UI delivery prevented '..name)
  assert(state.mana==200-S:GetManaCost(id,name) and state.cooldowns[name]==def.cooldown)
 end
end
assert(calls==16 and acks==16 and pendingCount()==2 and warnings==2)
transport='ok';paused=true;assert(timers.SpellbringerThinker()==S.THINK_INTERVAL)
assert(calls==16 and acks==16 and pendingCount()==0)
for _,id in ipairs({0,1}) do assert(tables['spellbringer_state/'..id].mana==S.playerState[id].mana) end
`));

test('known failed casts still refund the effective cost and clear cooldown while both state writes fail',()=>lua(`
start();accepted=false;transport='throw';B.teamStacks[2].efficient_invocation=3
for _,name in ipairs(S.ORDERED_ABILITIES) do
 local state=S.playerState[0];state.mana=200;state.cooldowns={}
 local safe,ok,reason=pcall(S.CastSpell,S,0,name,point(0,S.ABILITY_DEFS[name]))
 assert(safe and not ok and reason=='CAST_FAILED','UI failure prevented known cast-failure handling')
 assert(state.mana==200 and state.cooldowns[name]==nil)
end
assert(calls==8 and acks==0 and pendingCount()==1)
transport='ok';paused=true;timers.SpellbringerThinker()
local row=tables['spellbringer_state/0'];assert(row.mana==200 and next(row.cooldowns)==nil)
assert(calls==8 and pendingCount()==0)
`));

test('a failed first row cannot abort regeneration and cooldown updates for the other player',()=>lua(`
start();for _,state in pairs(S.playerState) do state.mana=100;state.cooldowns.spellbringer_reveal=4 end
transport='throw'
local ok,result=pcall(timers.SpellbringerThinker)
assert(ok and result==S.THINK_INTERVAL,'state transport interrupted the periodic update')
for _,state in pairs(S.playerState) do
 assert(state.mana==100+S.DEFAULT_REGEN*S.THINK_INTERVAL)
 assert(state.cooldowns.spellbringer_reveal==4-S.THINK_INTERVAL)
end
assert(pendingCount()==2)
`));

test('missing transport is bounded to metadata plus24 rows and warnings recover once per channel outage',()=>lua(`
CustomNetTables=nil;allSlots=true;S:Init()
for id=0,23 do S:EnsurePlayer(id) end
assert(pendingCount()==25 and warnings==25)
for _,id in ipairs({-1,24,63,0.5,math.huge,'0'}) do assert(not S:SyncNetTable(id)) end
assert(pendingCount()==25)
CustomNetTables={};paused=true
for i=1,4 do assert(timers.SpellbringerThinker()==S.THINK_INTERVAL) end
assert(warnings==25 and pendingCount()==25)
CustomNetTables={SetTableValue=publish};transport='legacy_nil';timers.SpellbringerThinker()
assert(pendingCount()==0 and tables['spellbringer_meta/abilities'] and tables['spellbringer_state/23'])
transport='false';failedChannel=0;S:SyncNetTable(0);assert(warnings==26 and pendingCount()==1)
`));

test('pregame, pause and disconnect retries rebuild current costs without refilling mana or ticking cooldowns',()=>lua(`
start();transport='false';failedChannel=0
local state=S.playerState[0];state.mana=45;state.cooldowns.spellbringer_reveal=8
S:SyncNetTable(0);B.teamStacks[2].efficient_invocation=1;B.teamStacks[2].mana_spring=1
S:RefreshTeam(2)
phase=8;paused=true;connections[0]=3;transport='ok'
assert(timers.SpellbringerThinker()==S.THINK_INTERVAL)
local row=tables['spellbringer_state/0']
assert(row.mana==45 and row.cooldowns.spellbringer_reveal==8 and row.costs.spellbringer_reveal==S:GetManaCost(0,'spellbringer_reveal'))
assert(row.regen==math.floor(state.regen*10)/10 and state.mana==45 and state.cooldowns.spellbringer_reveal==8)
phase=10;timers.SpellbringerThinker();assert(state.mana==45 and state.cooldowns.spellbringer_reveal==8)
assert(calls==0 and pendingCount()==0)
`));

test('authoritative end and native terminal phases retain only final publication retries',()=>lua(`
start();transport='false'
for _,state in pairs(S.playerState) do state.mana=50;state.cooldowns.spellbringer_reveal=4 end
S:SyncNetTable(0);S:SyncNetTable(1);B:EndMatch();allSlots=true
S.PruneSummons=function() error('ended publication retry must not resume summon or gameplay work') end
for _,state in ipairs({10,11,12}) do
 phase=state;assert(timers.SpellbringerThinker()==S.THINK_INTERVAL,'do not discard pending final rows')
 assert(S.playerState[2]==nil and calls==0)
 for _,row in pairs(S.playerState) do assert(row.mana==50 and row.cooldowns.spellbringer_reveal==4) end
end
transport='ok';assert(timers.SpellbringerThinker()==nil and pendingCount()==0)
assert(tables['spellbringer_state/0'].mana==50 and tables['spellbringer_state/1'].cooldowns.spellbringer_reveal==4)
assert(timers.SpellbringerThinker()==nil and calls==0 and S.playerState[2]==nil)
`));

test('registered successful cast remains committed after accepted-then-thrown state delivery',()=>lua(`
start();transport='accept_throw';failedChannel=0
local ok,err=pcall(listeners.enfos_spellbringer_cast,999,{PlayerID=0,ability_name='spellbringer_reveal',target_x=7500,target_y=0,target_z=136})
assert(ok,'accepted row interrupted the registered cast: '..tostring(err))
assert(calls==1 and acks==1 and errors==0 and pendingCount()==1)
local mana=S.playerState[0].mana;local cd=S.playerState[0].cooldowns.spellbringer_reveal
transport='ok';paused=true;timers.SpellbringerThinker();timers.SpellbringerThinker()
assert(calls==1 and acks==1 and S.playerState[0].mana==mana and S.playerState[0].cooldowns.spellbringer_reveal==cd)
assert(tables['spellbringer_state/0'].mana==mana and pendingCount()==0)
`));

test('healthy publication adds no repeated traffic and an ended service with no pending rows retires',()=>lua(`
assert(S.PUBLICATION_VERSION=='spellbringer-publication-2026-11-26-1')
start();local before=writes
for i=1,10 do assert(timers.SpellbringerThinker()==S.THINK_INTERVAL) end
assert(writes==before and pendingCount()==0)
B:EndMatch();assert(timers.SpellbringerThinker()==nil and writes==before)
`));

test('data-only match snapshots do not load the Spellbringer engine modifier classes just to read its version',()=>{
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:`package.path='game/scripts/vscripts/?.lua;'..package.path
local C=require('waves/balance_config')
local snapshot=C.Snapshot('normal',1,1)
assert(snapshot.spellbringerPublicationVersion=='spellbringer-publication-2026-11-26-1')
assert(class==nil and package.loaded['spellbringer/spellbringer_service']==nil)
print('SPELLBRINGER_DATA_SNAPSHOT_PASS')
`,encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/SPELLBRINGER_DATA_SNAPSHOT_PASS/);
});
