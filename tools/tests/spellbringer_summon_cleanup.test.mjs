import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end;function IsServer()return true end
function Vector(x,y,z)return {x=x,y=y,z=z}end
function EmitGlobalSound()end
require('lib/log');Log.Info=function()end;Log.Warn=function()end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_TEAM_NEUTRALS=4
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
local timers,spawned={},{}
local paused=false
GameRules={State_Get=function()return 10 end,IsGamePaused=function()return paused end,
 GetGameTime=function()return 100 end,
 GetGameModeEntity=function()return {SetContextThink=function(_,name,fn)timers[name]=fn end}end}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 or id==1 end,
 GetTeam=function(_,id)return id+2 end,GetConnectionState=function()return 2 end}
CustomNetTables={SetTableValue=function()end}
CustomGameEventManager={RegisterListener=function()end,Send_ServerToAllClients=function()end}
local kills,removes=0,0
function CreateUnitByName(name,pos,_,_,_,team)
 local index=#spawned+1000
 local unit={name=name,alive=true,removed=false,team=team,modifiers={}}
 function unit:IsNull()return self.removed end
 function unit:IsAlive()assert(not self.removed,'No native queries on deleted handle');return self.alive end
 function unit:entindex()return index end
 function unit:SetMinimumGoldBounty(n)assert(n==0)end
 function unit:SetMaximumGoldBounty(n)assert(n==0)end
 function unit:SetDeathXP(n)assert(n==0)end
 function unit:AddNewModifier(_,_,id,kv)self.modifiers[id]=kv;return {}end
 function unit:EmitSound()end
 function unit:ForceKill()kills=kills+1 end
 spawned[#spawned+1]=unit;return unit
end
function UTIL_Remove()removes=removes+1 end
local S=require('spellbringer/spellbringer_service');local B=require('boons/boon_manager')
local W={GetActivePlayerCount=function()return 1 end,activeCreeps={[2]={},[3]={}}}
S:Init(W);B:Init(W,nil,S)
local state=S:EnsurePlayer(0);state.mana=200
local function count(t)local n=0;for _ in pairs(t or {})do n=n+1 end;return n end
local function cast(kind,team)
 local player=team==3 and 0 or 1
 local st=S:EnsurePlayer(player);local id='spellbringer_'..kind
 st.mana=200;st.cooldowns[id]=nil -- isolate successive completed cooldown windows.
 assert(S:CastSpell(player,id,Vector(team==3 and -7500 or 7500,0,136)))
 return spawned[#spawned]
end
`+body+`\nprint('SUMMON_REGISTRY_CLEANUP_PASS')\n`,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
  assert.equal(result.stderr,'',result.stdout+result.stderr);
  assert.ok(result.stdout.includes('SUMMON_REGISTRY_CLEANUP_PASS'),result.stdout);
}

test('repeated real support casts cannot retain an expired registry without hostile-query spells',()=>lua(`
for _,team in ipairs({2,3})do
 for i=1,512 do
  local u=cast(i%2==0 and 'war_standard' or 'thorn_idol',team)
  u.alive=false;u.removed=i%2==0
 end
 assert(count(S.summons[team])<=1,'Registration must prune expired cast history')
end
assert(kills==0 and removes==0,'Reference cleanup must not kill or delete actors')
`));

test('registered live thinker removes dead/deleted tracked summons even if no later spell is cast',()=>lua(`
local dead=cast('war_standard',3);local invalid=cast('thorn_idol',3)
dead.alive=false;invalid.removed=true
assert(timers.SpellbringerThinker()==0.5)
assert(count(S.summons[3])==0,'Idle service cannot retain expired handles until another area query')
assert(kills==0 and removes==0)
`));

test('all living summons and scheduled pending deaths remain intact during cleanup',()=>lua(`
local living=cast('war_standard',2);local expiring=cast('thorn_idol',3)
local scheduled={alive=false,enfosGold=50,enfosXP=9}
W.activeCreeps[3][99]=scheduled
expiring.alive=false;timers.SpellbringerThinker()
assert(count(S.summons[2])==1 and S.summons[2][living:entindex()]==living and living.alive)
assert(count(S.summons[3])==0)
assert(W.activeCreeps[3][99]==scheduled and scheduled.enfosGold==50 and scheduled.enfosXP==9,'Never prune authored pending-death rewards')
assert(kills==0 and removes==0,'No population cap or cleanup killing')
`));

test('hostile queries retain their existing dead-handle cleanup and paused thinker does not mutate',()=>lua(`
local dead=cast('war_standard',3);dead.alive=false
paused=true;timers.SpellbringerThinker();assert(count(S.summons[3])==1)
paused=false
assert(#S:GetActiveHostiles(3)==0 and count(S.summons[3])==0)
assert(kills==0 and removes==0)
`));
