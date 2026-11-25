import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import {parseKV} from '../lib/kv.mjs';

const unitDefinitions=parseKV(fs.readFileSync('game/scripts/npc/npc_units_custom.txt','utf8')).DOTAUnits;
for(const name of ['enfos_spellbringer_void_stalker','enfos_spellbringer_war_standard','enfos_spellbringer_thorn_idol']) {
  for(const field of ['BountyGoldMin','BountyGoldMax','BountyXP']) assert.equal(unitDefinitions[name][field],'0');
}

function lua(body) {
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end;function IsServer()return true end
function Vector(x,y,z)return setmetatable({x=x,y=y,z=z},{__add=function(a,b)return Vector(a.x+b.x,a.y+b.y,a.z+b.z)end})end
function RandomFloat()return 0 end
require('lib/log');Log.Info=function()end;Log.Warn=function()end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_TEAM_NEUTRALS=4
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_UNIT_ORDER_ATTACK_MOVE=3;DOTA_UNIT_ORDER_MOVE_TO_POSITION=1
local attempts,made,removed,sounds,effects,observations=0,{},0,0,0,0
local failAt,failMode=nil,'nil'
local timers={}
GameRules={State_Get=function()return 10 end,IsGamePaused=function()return false end,
 GetGameTime=function()return 100 end,
 GetGameModeEntity=function()return {SetContextThink=function(_,name,fn)timers[name]=fn end}end}
local hero={IsNull=function()return false end,GetTeamNumber=function()return 2 end,GetPlayerOwnerID=function()return 0 end}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 or id==1 end,
 GetTeam=function(_,id)return id+2 end,GetConnectionState=function()return 2 end,
 GetSelectedHeroEntity=function()return hero end}
CustomNetTables={SetTableValue=function()end}
CustomGameEventManager={RegisterListener=function()end,Send_ServerToAllClients=function()effects=effects+1 end}
function EmitGlobalSound()sounds=sounds+1 end
function ExecuteOrderFromTable()end
function IsInToolsMode()return true end
package.loaded['tools/spellbringer_audit']={Run=function(_,group)assert(#group==5);observations=observations+1 end}
function CreateUnitByName(name,pos,_,owner,_,team)
 attempts=attempts+1
 if attempts==failAt then
  if failMode=='invalid' then return {IsNull=function()return true end}end
  return nil
 end
 local index=1000+attempts
 local u={name=name,pos=pos,owner=owner,team=team,removed=false,alive=true,modifiers={},
  goldMin=name:find('enfos_spellbringer_',1,true) and 0 or 50,
  goldMax=name:find('enfos_spellbringer_',1,true) and 0 or 50,
  xp=name:find('enfos_spellbringer_',1,true) and 0 or 50}
 function u:IsNull()return self.removed end
 function u:IsAlive()return not self.removed and self.alive end
 function u:entindex()return index end
 function u:GetUnitName()return self.name end
 function u:GetTeamNumber()return self.team end
 function u:GetAbsOrigin()return self.pos end
 function u:SetOwner(v)self.owner=v end
 function u:SetControllableByPlayer(id)self.controller=id end
 function u:SetMinimumGoldBounty(v)self.goldMin=v end
 function u:SetMaximumGoldBounty(v)self.goldMax=v end
 function u:SetDeathXP(v)self.xp=v end
 function u:SetBaseMaxHealth(v)self.hp=v end
 function u:GetBaseMaxHealth()return self.hp end
 function u:GetMaxHealth()return self.hp or 100 end
 function u:SetMaxHealth(v)self.hp=v end
 function u:SetHealth(v)self.health=v end
 function u:SetBaseDamageMin(v)self.damageMin=v end
 function u:SetBaseDamageMax(v)self.damageMax=v end
 function u:GetBaseDamageMin()return self.damageMin or 10 end
 function u:GetBaseDamageMax()return self.damageMax or 10 end
 function u:SetPhysicalArmorBaseValue()end
 function u:SetBaseMagicalResistanceValue()end
 function u:SetBaseMoveSpeed()end
 function u:SetIdleAcquire()end
 function u:SetAcquisitionRange()end
 function u:AddAbility()return {SetLevel=function()end}end
 function u:SetMaxMana()end;function u:SetMana()end;function u:SetBaseManaRegen()end
 function u:AddNewModifier(_,_,id,kv)self.modifiers[id]=kv;return {}end
 function u:SetContextThink(name,fn)self.think=fn end
 function u:EmitSound()sounds=sounds+1 end
 function u:ForceKill()error('Rollback removal must not award a death')end
 made[#made+1]=u;return u
end
function UTIL_Remove(unit)
 assert(not unit.removed,'Never remove a group member twice');unit.removed=true;unit.alive=false;removed=removed+1
end
local S=require('spellbringer/spellbringer_service');local B=require('boons/boon_manager')
local config=require('waves/balance_config').Snapshot('normal',1,1)
local W={currentWave=1,GetActivePlayerCount=function()return 1 end,activeCreeps={[2]={},[3]={}},
 EnsureMatchConfig=function()return config end,
 bossResources={RequestPlan=function()end,IsPlanReady=function()return true end}}
S:Init(W);B:Init(W,nil,S);S:EnsurePlayer(0);S:SetMana(0,200)
local function count(t)local n=0;for _ in pairs(t or {})do n=n+1 end;return n end
`+body+`\nprint('SPELLBRINGER_SPAWN_FAILURE_PASS')\n`,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
  assert.equal(result.stderr,'',result.stdout+result.stderr);
  assert.ok(result.stdout.includes('SPELLBRINGER_SPAWN_FAILURE_PASS'),result.stdout);
}

for(const [name,count,failures] of [['future_reinforcements',5,[1,3,5]],['rift_surge',2,[1,2]]]) {
  for(const failAt of failures) test(`${name} creation failure at${failAt} cancels only its group and refunds reduced cost`,()=>lua(`
assert(B:ApplyBoon(2,'efficient_invocation',5));S:SetMana(0,200)
local name='spellbringer_${name}';local pos=Vector(${name==='rift_surge'?-7500:7500},0,136)
failAt=${failAt}
local ok,reason=S:CastSpell(0,name,pos)
assert(not ok and reason=='CAST_FAILED','Incomplete group is not a successful cast')
assert(removed==#made,'Every member of the failed group must be removed')
for _,u in ipairs(made)do assert(u.removed and u.enfosNoReward and u.goldMin==0 and u.goldMax==0 and u.xp==0)end
assert(count(S.summons[3])==0,'No rolled-back hostile handle remains registered')
assert(S:GetMana(0)==200 and S:GetCooldownRemaining(0,name)==0,'Refund exactly the discounted reservation')
assert(effects==0 and sounds==0 and observations==0,'No success effect/audio/Tools observation for partial group')
assert(next(W.activeCreeps[2])==nil and next(W.activeCreeps[3])==nil)
failAt=nil;local oldCount=#made
assert(S:CastSpell(0,name,pos),'A failed creation must permit a fresh full retry')
assert(#made-oldCount==${count} and S:GetMana(0)==200-S:GetManaCost(0,name))
assert(effects==1 and sounds==1 and removed==oldCount)
`));
  test(`${name} treats a deleted returned handle as failed creation`,()=>lua(`
failAt=${name==='rift_surge'?2:3};failMode='invalid'
assert(not S:CastSpell(0,'spellbringer_${name}',Vector(${name==='rift_surge'?-7500:7500},0,136)))
assert(removed==#made and S:GetMana(0)==200 and effects==0)
`));
}

for(const name of ['war_standard','thorn_idol']) {
  for(const mode of ['nil','invalid']) test(`${name} single-source ${mode} creation fails without charging or publishing success`,()=>lua(`
failAt=1;failMode='${mode}'
assert(not S:CastSpell(0,'spellbringer_${name}',Vector(-7500,0,136)))
assert(S:GetMana(0)==200 and S:GetCooldownRemaining(0,'spellbringer_${name}')==0)
assert(effects==0 and sounds==0 and observations==0 and count(S.summons[3])==0)
failAt=nil
assert(S:CastSpell(0,'spellbringer_${name}',Vector(-7500,0,136)))
assert(#made==1 and not made[1].removed and made[1].modifiers.modifier_kill.duration==S.ABILITY_DEFS.spellbringer_${name}.duration)
assert(effects==1 and sounds==1)
`));
}

test('successful groups retain exact counts, ownership, lifetimes and earlier successful casts',()=>lua(`
local pos=Vector(7500,0,136)
assert(S:CastSpell(0,'spellbringer_future_reinforcements',pos))
assert(#made==5 and removed==0 and observations==1)
for _,u in ipairs(made)do assert(u.controller==0 and u.owner==hero and u.modifiers.modifier_kill.duration==30)end
S:SetMana(0,200);S.playerState[0].cooldowns.spellbringer_future_reinforcements=nil
failAt=attempts+3
assert(not S:CastSpell(0,'spellbringer_future_reinforcements',pos))
for i=1,5 do assert(not made[i].removed,'Earlier paid group must not be rolled back')end
assert(removed==2 and observations==1 and effects==1)
`));
