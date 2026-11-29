import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
export function runJakiroOrb(body,override=""){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end;LUA_MODIFIER_MOTION_NONE=0
local server=true;function IsServer()return server end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end,GetGameTime=function()return 10 end}
require('lib/log');local warnings=0;Log.Info=function()end;Log.Warn=function()warnings=warnings+1 end
package.loaded['lib/hero_trace']={Log=function()end,Name=function()return 'fixture'end}
local hooks,counts={},{}
local function visit(stage,...)counts[stage]=(counts[stage]or 0)+1;if hooks[stage]then hooks[stage](...)end end
local function once(stage,fn)hooks[stage]=function(...)hooks[stage]=nil;fn(...)end end
local function count(stage)return counts[stage]or 0 end
${override}
require('abilities/heroes/jakiro/e_frost')
local B=require('boons/boon_manager')
local h={alive=true,abilities={},shard=false,int=100};local selected=h
function h:IsNull()visit('hero_null');return self.deleted==true end
function h:IsAlive()return self.alive end
function h:IsRealHero()return not self.nonhero end
function h:IsIllusion()return self.illusion==true end
function h:IsClone()return self.clone==true end
function h:IsTempestDouble()return self.double==true end
function h:GetPlayerID()return 0 end
function h:GetTeamNumber()return 2 end
function h:GetUnitName()return self.name or 'npc_dota_hero_jakiro'end
function h:IsSilenced()return self.silenced==true end
function h:IsDisarmed()return self.disarmed==true end
function h:GetIntellect()visit('intellect');return self.int end
function h:HasScepter()return false end
function h:HasItemInInventory()return false end
function h:HasModifier(name)return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'end
function h:FindAbilityByName(name)local a=self.abilities[name];visit('find',name);return a end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)return id==0 and selected or nil end}
local function target()
 local t={alive=true,team=3}
 function t:IsNull()return self.deleted==true end
 function t:IsAlive()return self.alive end
 function t:GetTeamNumber()return self.team end
 function t:IsBuilding()return self.building==true end
 return t
end
local t=target();local mode={};local flight=1
local function ability(kind)
 local a=setmetatable({kind=kind,rank=1,cd=0,ready=true,auto=true,caster=h,cursor=t,spent=0,hits=0},
 {__index=kind=='fire'and enfos_jakiro_liquid_fire or enfos_jakiro_liquid_frost})
 a.name=kind=='fire'and 'enfos_jakiro_liquid_fire'or 'enfos_jakiro_liquid_frost'
 function a:IsNull()local v=self.deleted==true;visit(self.kind..'_null');return v end
 function a:GetCaster()local v=self.caster;visit(self.kind..'_caster');return v end
 function a:GetAbilityName()return self.name end
 function a:GetCursorTarget()local v=self.cursor;visit(self.kind..'_cursor');return v end
 function a:GetLevel()local v=self.rank;visit(self.kind..'_rank');return v end
 function a:GetAutoCastState()return self.auto end
 function a:IsFullyCastable()local v=self.ready and self.cd==0;visit(self.kind..'_castable');return v end
 function a:GetCooldownTimeRemaining()local v=self.cd;visit(self.kind..'_cooldown');return v end
 function a:StartCooldown(v)assert(type(v)=='number'and v>=0);self.cd=v;visit('cooldown_write')end
 function a:GetSpecialValueFor(key)
  local v=({bonus_damage=kind=='fire'and 90 or 8,impact_damage=8,movement_slow=15,slow_as=60,radius=300,duration=5,tick_rate=.5,building_dmg_pct=75})[key]or 0
  visit(self.kind..'_special',key);return v
 end
 function a:UseResources(mana,health,gold,cooldown)
  assert(mana and not health and not gold and cooldown);visit('resource_call',self.kind)
  if mode.resource=='before'then error('resources before effect')end
  self.spent=self.spent+1;self.ready=false;self.cd=12;visit('resource_effect',self.kind)
  if mode.resource=='after'then error('resources after effect')end
 end
 function a:FireAt(recipient,snapshot)assert(recipient==t);self.hits=self.hits+1;self.snapshot=snapshot;visit('impact',self.kind)end
 h.abilities[a.name]=a;return a
end
local fire,frost=ability('fire'),ability('frost')
local function orb(a)
 local proto=a==fire and modifier_enfos_jakiro_liquid_fire_passive or modifier_enfos_jakiro_liquid_frost_orb
 local m=setmetatable({parent=h,ability=a},{__index=proto})
 function m:GetParent()return self.parent end;function m:GetAbility()return self.ability end
 m:OnCreated();return m
end
local fm,im=orb(fire),orb(frost)
function h:PerformAttack(recipient,orb,procs,skip,invis,projectile,fake,neverMiss)
 assert(recipient==t and orb and procs and not skip and not invis and projectile and not fake and not neverMiss)
 visit('perform_call')
 if mode.perform=='before'then error('perform before effect')end
 visit('perform_effect')
 if mode.perform~='no_event'then
  local a=mode.kind=='frost'and frost or fire;local m=a==fire and fm or im
  m:OnAttack({attacker=self,target=recipient,record=flight})
 end
 if mode.perform=='after'then error('perform after effect')end
end
local function manual(kind)
 local a=kind=='frost'and frost or fire;mode.kind=kind or 'fire';a.cd=3;a.ready=false;a:OnSpellStart();return a
end
local function automatic(kind,record)
 local m=kind=='frost'and im or fm;m:OnAttack({attacker=h,target=t,record=record or flight})
end
local function land(kind,record)
 local m=kind=='frost'and im or fm;m:OnAttackLanded({attacker=h,target=t,record=record or flight})
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('JAKIRO_ORB_ADMISSION_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/JAKIRO_ORB_ADMISSION_PASS/);
}
