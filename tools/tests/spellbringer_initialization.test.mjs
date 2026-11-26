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
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_TEAM_NEUTRALS=4
DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
require('lib/log');Log.Info=function() end
local warnings=0
Log.Warn=function(_,scope,message) if scope=='spellbringer' and message:find('publication pending',1,true) then warnings=warnings+1 end end
local callbacks,listeners,tables,spawned={},{},{},{}
local registrations,attempts,errors=0,0,0
local paused=false;local transport='ok';local timerFailure=nil;local modeAvailable=true
local mode={null=false,IsNull=function(self) return self.null end}
function mode:SetContextThink(name,fn)
 assert(name=='SpellbringerThinker');attempts=attempts+1
 if timerFailure=='before' then error('injected before timer registration') end
 callbacks[#callbacks+1]=fn
 if timerFailure=='after' then error('injected after timer registration') end
end
GameRules={State_Get=function() return 10 end,IsGamePaused=function() return paused end,
 GetGameTime=function() return 100 end,GetGameModeEntity=function() return modeAvailable and mode or nil end}
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 end,
 GetTeam=function(_,id) return id+2 end,GetConnectionState=function() return 2 end,
 GetSelectedHeroEntity=function() return nil end,GetPlayer=function(_,id) return {id=id} end}
local events={RegisterListener=function(_,name,fn)
 listeners[name]=listeners[name] or {};table.insert(listeners[name],fn)
 registrations=registrations+1;return registrations-1 -- Native ID0 is valid.
end,Send_ServerToAllClients=function() end,Send_ServerToPlayer=function() errors=errors+1 end}
CustomGameEventManager=events
CustomNetTables={SetTableValue=function(_,name,key,value)
 if name=='spellbringer_state' and key=='0' and transport=='false' then return false end
 if name=='spellbringer_meta' and transport=='metadata_false' then return false end
 tables[name..'/'..key]=value;return true
end}
local kills,removed=0,0
function CreateUnitByName(name,position,_,_,_,team)
 local index=#spawned+100
 local unit={position=position,alive=true,team=team,modifiers={}}
 function unit:IsNull() return false end
 function unit:IsAlive() return self.alive end
 function unit:entindex() return index end
 function unit:GetAbsOrigin() return self.position end
 function unit:SetMinimumGoldBounty(n) assert(n==0) end
 function unit:SetMaximumGoldBounty(n) assert(n==0) end
 function unit:SetDeathXP(n) assert(n==0) end
 function unit:AddNewModifier(_,_,name,kv) self.modifiers[name]=kv;return {} end
 function unit:EmitSound() end
 function unit:ForceKill() kills=kills+1 end
 spawned[#spawned+1]=unit;return unit
end
function UTIL_Remove() removed=removed+1 end
local B=require('boons/boon_manager')
local S=require('spellbringer/spellbringer_service');B:Init(nil,nil,S)
-- Exclude the Boon listener from this component's registration count.
registrations=0
local W={GetActivePlayerCount=function() return 1 end,activeCreeps={[2]={},[3]={}}}
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:setup+body+"\nprint('SPELLBRINGER_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/SPELLBRINGER_INITIALIZATION_PASS/);
}

test('same-match initialization preserves mana, cooldowns, accepted Boon tuning and locked mode while rebinding dependencies',()=>lua(`
S:Init(W);S:EnsurePlayer(0);assert(B:ApplyBoon(2,'deep_reservoir',5))
local state=S.playerState[0];state.mana=37;state.cooldowns.spellbringer_reveal=8
S.isCoop=true;S.modeInitialized=true
local other={GetActivePlayerCount=function() return 1 end,activeCreeps=W.activeCreeps}
S:Init(other);S:Init()
assert(S.playerState[0]==state and state.mana==37 and state.cooldowns.spellbringer_reveal==8,'Init reset spent match resources')
assert(state.max_mana==240 and S.isCoop and S.modeInitialized and S.waveManager==other)
assert(tables['spellbringer_state/0'].mana==37 and tables['spellbringer_state/0'].max_mana==240)
`));

test('one registered request invokes its handler once without duplicate cooldown-error feedback after repeated Init',()=>lua(`
S:Init(W);S:Init(W);S:Init(W)
local requests,effects=0,0;local handler=S.OnCastRequest
S.OnCastRequest=function(self,...) requests=requests+1;return handler(self,...) end
S.CastReveal=function() effects=effects+1;return true end
local state=S:EnsurePlayer(0);state.mana=200
for _,fn in ipairs(listeners.enfos_spellbringer_cast) do
 fn(999,{PlayerID=0,ability_name='spellbringer_reveal',target_x=7500,target_y=0,target_z=136})
end
assert(requests==1 and effects==1 and errors==0,'duplicated native callback replayed the request')
assert(registrations==1 and state.mana==200-S:GetManaCost(0,'spellbringer_reveal'))
`));

test('real support casts remain tracked across Init and the existing thinker still prunes only expired handles',()=>lua(`
S:Init(W);local state=S:EnsurePlayer(0)
for _,name in ipairs({'spellbringer_war_standard','spellbringer_thorn_idol'}) do
 state.mana=200;assert(S:CastSpell(0,name,Vector(-7500,0,136)))
end
local first,second=spawned[1],spawned[2];assert(first and second)
S:Init(W);S:Init(W)
assert(#S:GetActiveHostiles(3)==2 and S.summons[3][first:entindex()]==first and S.summons[3][second:entindex()]==second)
first.alive=false;callbacks[1]()
assert(S.summons[3][first:entindex()]==nil and S.summons[3][second:entindex()]==second)
assert(kills==0 and removed==0 and second.modifiers.modifier_kill.duration>0)
`));

test('repeated Init leaves the active tick in place and stale retired callbacks cannot act after final delivery is rearmed',()=>lua(`
S:Init(W);local state=S:EnsurePlayer(0);state.mana=50;state.cooldowns.spellbringer_reveal=4
local old=callbacks[1]
for i=1,5 do S:Init(W) end
assert(attempts==1 and #callbacks==1,'Init rescheduled an already active thinker')
assert(old()==S.THINK_INTERVAL and state.mana==51.25 and state.cooldowns.spellbringer_reveal==3.5)
B:EndMatch();assert(old()==nil)
transport='metadata_false';S:Init(W);assert(#callbacks==2)
local fresh=callbacks[2];local before=state.mana
assert(old()==nil and state.mana==before,'retired callback cannot join the replacement context')
assert(fresh()==S.THINK_INTERVAL and S.playerState[0]==state)
transport='ok';assert(fresh()==nil and state.mana==before)
assert(not S:CastSpell(0,'spellbringer_reveal',Vector(7500,0,136)))
`));

test('missing native registration APIs and null mode can recover without losing state or adding handlers',()=>lua(`
CustomGameEventManager=nil;modeAvailable=false;S:Init(W)
local state=S:EnsurePlayer(0);state.mana=37;state.cooldowns.spellbringer_reveal=8
CustomGameEventManager={};assert(pcall(S.Init,S,W))
CustomGameEventManager=events;modeAvailable=true;mode.null=true;S:Init(W)
assert(registrations==1 and attempts==0)
mode.null=false;S:Init(W);S:Init(W)
assert(registrations==1 and attempts==1 and S.playerState[0]==state and state.mana==37)
`));

test('pending latest rows and once-per-outage warnings survive same-match Init',()=>lua(`
S:Init(W);local state=S:EnsurePlayer(0);state.mana=45;state.cooldowns.spellbringer_reveal=8
transport='false';S:SyncNetTable(0);assert(warnings==1 and S.pendingPublications[0])
S:Init(W);S:Init(W);assert(warnings==1 and S.pendingPublications[0] and S.playerState[0]==state)
transport='ok';paused=true;callbacks[1]()
assert(tables['spellbringer_state/0'].mana==45 and state.cooldowns.spellbringer_reveal==8)
assert(next(S.pendingPublications)==nil and attempts==1 and registrations==1)
`));

test('failed native thinker installation preserves the listener and invalidates an accepted-then-thrown callback before retry',()=>lua(`
timerFailure='before';assert(not pcall(S.Init,S,W) and registrations==1)
local state=S:EnsurePlayer(0);state.mana=37
timerFailure='after';assert(not pcall(S.Init,S,W))
assert(#callbacks==1 and callbacks[1]()==nil and state.mana==37)
timerFailure=nil;S:Init(W)
assert(registrations==1 and #callbacks==2 and S.playerState[0]==state and state.mana==37)
assert(callbacks[1]()==nil and callbacks[2]()==S.THINK_INTERVAL and state.mana==38.25)
`));

test('an exceptional tick releases its scheduling latch and a later Init can rearm without hiding or replaying the error',()=>lua(`
S:Init(W);local state=S:EnsurePlayer(0);state.mana=37;state.cooldowns.spellbringer_reveal=4
local old=callbacks[1];local think=S.OnThink
S.OnThink=function() error('injected exceptional tick') end
local ok,err=pcall(old);assert(not ok and tostring(err):find('injected exceptional tick',1,true))
S.OnThink=think;S:Init(W)
assert(#callbacks==2 and S.playerState[0]==state and state.mana==37)
assert(old()==nil and callbacks[2]()==S.THINK_INTERVAL and state.mana==38.25)
assert(state.cooldowns.spellbringer_reveal==3.5)
`));

test('fresh service initialization retains the authored100 starting mana and ordinary initial mode',()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).spellbringerInitializationVersion=='spellbringer-initialization-2026-11-26-1')
S:Init(W);assert(next(S.playerState)==nil and not S.isCoop and not S.modeInitialized)
local state=S:EnsurePlayer(0);assert(state.mana==100 and state.max_mana==200 and next(state.cooldowns)==nil)
assert(registrations==1 and attempts==1)
`));

test('explicitly rejected listener registration can retry native ID0 without duplicating setup or losing state',()=>lua(`
local register=events.RegisterListener;events.RegisterListener=function() return false end
assert(not pcall(S.Init,S,W) and registrations==0 and #callbacks==0)
local state=S:EnsurePlayer(0);state.mana=37
events.RegisterListener=register;S:Init(W);S:Init(W)
assert(S.castListener==0 and registrations==1 and #callbacks==1 and S.playerState[0]==state and state.mana==37)
`));

test('an old exceptional tick cannot release a replacement context or hide its failure',()=>lua(`
S:Init(W);local state=S:EnsurePlayer(0);state.mana=37
local old=callbacks[1];local think=S.OnThink
S.OnThink=function(self)
 self.thinkerRunning=false;self:Init(W)
 error('injected failure after replacement')
end
local ok,err=pcall(old);assert(not ok and tostring(err):find('injected failure after replacement',1,true))
S.OnThink=think;assert(S.thinkerRunning and #callbacks==2)
assert(old()==nil and callbacks[2]()==S.THINK_INTERVAL and S.playerState[0]==state and state.mana==38.25)
`));
