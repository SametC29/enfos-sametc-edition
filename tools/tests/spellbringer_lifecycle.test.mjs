import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

const spells=['arcane_barrier','war_standard','thorn_idol','rift_surge',
  'whole_displacement','reveal','purification','future_reinforcements'];
function lua(body) {
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end
function IsServer()return true end
function Vector(x,y,z)return {x=x,y=y,z=z}end
function GetGroundPosition(v)return v end
function ScreenShake()end;function EmitGlobalSound()end
require('lib/log');Log.Info=function()end;Log.Warn=function()end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_PRE_GAME=8;DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_GAMERULES_STATE_DISCONNECT=12
local phase,paused,winner,spellWrites,effects,errors=10,false,nil,0,0,0
local listeners,timers={},{}
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end,
 GetGameTime=function()return 100 end,SetGameWinner=function(_,team)winner=team end,
 GetGameModeEntity=function()return {SetContextThink=function(_,name,fn)timers[name]=fn end}end}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 or id==1 end,
 GetTeam=function(_,id)return id+2 end,GetConnectionState=function()return 2 end,
 GetPlayer=function(_,id)return {id=id}end}
CustomNetTables={SetTableValue=function(_,name)if name=='spellbringer_state' then spellWrites=spellWrites+1 end end}
CustomGameEventManager={RegisterListener=function(_,name,fn)listeners[name]=fn end,
 Send_ServerToPlayer=function()errors=errors+1 end,Send_ServerToAllClients=function()effects=effects+1 end}
local W={GetActivePlayerCount=function()return 1 end}
local B=require('boons/boon_manager')
local S=require('spellbringer/spellbringer_service');S:Init(W);B:Init(W,nil,S)
local state=S:EnsurePlayer(0);state.mana=200
local calls=0
for _,name in ipairs({'CastArcaneBarrier','CastWarStandard','CastThornIdol','CastRiftSurge',
 'CastWholeDisplacement','CastReveal','CastPurification','CastFutureReinforcements'}) do
 S[name]=function()calls=calls+1;return true end
end
local function eliminate()
 local life=require('waves/life_core');life:Init(W);life:ApplyDamage(3,100,'fixture')
 assert(life.isGameOver and B.finished and winner==2 and phase==10,'Native phase deliberately lags actual Life result')
 spellWrites=0
end
`+body+`\nprint('SPELLBRINGER_LIFECYCLE_PASS')\n`,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
  assert.equal(result.stderr,'',result.stdout+result.stderr);
  assert.ok(result.stdout.includes('SPELLBRINGER_LIFECYCLE_PASS'),result.stdout);
}

for(const suffix of spells) test(`${suffix} rejects a new cast immediately after Life elimination`,()=>lua(`
local name='spellbringer_${suffix}';local def=S.ABILITY_DEFS[name]
local pos=Vector(def.is_offensive and -7500 or 7500,0,136)
assert(S:CanCast(0,name,pos),'Live baseline must remain castable')
eliminate()
local ok,reason=S:CastSpell(0,name,pos)
assert(not ok and reason=='INVALID_PHASE','Authoritative result must stop every new spell')
assert(state.mana==200 and next(state.cooldowns)==nil and calls==0 and effects==0 and spellWrites==0)
`));

test('registered late client request cannot spend mana, set cooldown or execute effects',()=>lua(`
eliminate()
listeners.enfos_spellbringer_cast(99,{PlayerID=0,ability_name='spellbringer_rift_surge',target_x=-7500,target_y=0,target_z=136})
assert(state.mana==200 and next(state.cooldowns)==nil and calls==0 and effects==0 and spellWrites==0)
assert(errors==1,'Existing localized failure feedback remains available')
`));

test('the registered thinker terminates without regen, cooldown decay or late player registration',()=>lua(`
state.mana=45;state.cooldowns.spellbringer_reveal=8
assert(S.playerState[1]==nil)
eliminate()
assert(timers.SpellbringerThinker()==nil,'No periodic Spellbringer mutations after terminal Life result')
assert(state.mana==45 and state.cooldowns.spellbringer_reveal==8 and S.playerState[1]==nil and spellWrites==0)
`));

test('native terminal phase works before external handler and live pause/resume rules remain intact',()=>lua(`
local name='spellbringer_reveal';local pos=Vector(7500,0,136)
phase=8;assert(not S:CanCast(0,name,pos));phase=10
paused=true;assert(not S:CanCast(0,name,pos));paused=false
assert(S:CastSpell(0,name,pos));assert(state.mana==170 and state.cooldowns[name]==15 and calls==1)
phase=11
assert(not S:CanCast(0,name,pos) and timers.SpellbringerThinker()==nil)
phase=12;assert(not S:CanCast(0,name,pos))
`));

test('authored wave60 milestone alone does not stop the still-live Spellbringer service',()=>lua(`
W.state='VICTORY';W.currentWave=60
local ok=S:CastSpell(0,'spellbringer_reveal',Vector(7500,0,136))
assert(ok and not B.finished and calls==1 and state.mana==170)
`));
