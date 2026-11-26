import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function Vector(x,y,z)
 return setmetatable({x=x,y=y,z=z or 0},{__sub=function(a,b) return Vector(a.x-b.x,a.y-b.y,a.z-b.z) end,
 __index={Length2D=function(v) return math.sqrt(v.x*v.x+v.y*v.y) end}})
end
-- Current SDK constants; these fixture values do not certify C++ effects.
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_UNIT_ORDER_ATTACK_MOVE=3;DOTA_UNIT_ORDER_ATTACK_TARGET=4
DOTA_UNIT_ORDER_CAST_POSITION=5;DOTA_UNIT_ORDER_CAST_TARGET=6;DOTA_UNIT_ORDER_CAST_NO_TARGET=8
DOTA_UNIT_TARGET_TEAM_FRIENDLY=1;DOTA_UNIT_TARGET_TEAM_ENEMY=2
DOTA_UNIT_TARGET_HERO=1;DOTA_UNIT_TARGET_BASIC=18;DOTA_UNIT_TARGET_FLAG_NONE=0;FIND_CLOSEST=1
DOTA_ABILITY_BEHAVIOR_PASSIVE=2;DOTA_ABILITY_BEHAVIOR_NO_TARGET=4;DOTA_ABILITY_BEHAVIOR_UNIT_TARGET=8
DOTA_ABILITY_BEHAVIOR_POINT=16;DOTA_ABILITY_BEHAVIOR_TOGGLE=512;DOTA_ABILITY_BEHAVIOR_AUTOCAST=4096
bit={band=function(a,b) return math.floor(a/b)%2==1 and b or 0 end}
local phase,paused,winner=10,false,nil
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameTime=function() return 100 end,SetGameWinner=function(_,team) winner=team end}
CustomNetTables={SetTableValue=function() end}
function EmitGlobalSound() end
function ScreenShake() end
require('lib/log');Log.Info=function() end;Log.Warn=function() end;Log.Error=function() end
local B=require('boons/boon_manager');B:Init()
local AI=require('waves/creep_ai')
local Native=require('bosses/native_hero_bosses')
local Boss=require('bosses/boss_framework');Boss:Init()
local Life=require('waves/life_core');Life:Init(nil)
local orders,queries,leaks,modifiers,timers,autocasts={},0,0,0,0,0
local target={IsNull=function() return false end,IsAlive=function() return true end,
 GetTeamNumber=function() return 2 end,GetAbsOrigin=function() return Vector(100,0) end,
 IsRealHero=function() return true end,IsInvulnerable=function() return false end,
 IsInvisible=function() return false end,entindex=function() return 88 end}
function FindUnitsInRadius() queries=queries+1;return {target} end
function ExecuteOrderFromTable(order) orders[#orders+1]=order end
local serial=0
local function enemy(kind)
 serial=serial+1;local index=1000+serial
 local unit={kind=kind,alive=true,position=Vector(0,0),callbacks={},isBoss=kind=='boss',
 nativeBossHero=kind=='boss',bossAbilityNames=kind=='boss' and {} or nil}
 function unit:IsNull() return self.null==true end
 function unit:IsAlive() return self.alive end
 function unit:GetTeamNumber() return 4 end
 function unit:IsControllableByAnyPlayer() return false end
 function unit:IsStunned() return false end
 function unit:IsRooted() return false end
 function unit:IsChanneling() return false end
 function unit:IsSilenced() return false end
 function unit:IsMuted() return false end
 function unit:HasModifier() return false end
 function unit:GetCurrentActiveAbility() return nil end
 function unit:GetAbsOrigin() return self.position end
 function unit:GetAttackTarget() return nil end
 function unit:GetUnitName() return self.kind=='runner' and 'enfos_creep_runner' or 'fixture_hostile' end
 function unit:entindex() return index end
 function unit:GetAbilityByIndex(slot) return slot==0 and self.spell or nil end
 function unit:GetItemInSlot(slot) return slot==0 and self.item or nil end
 function unit:AddNewModifier() modifiers=modifiers+1 end
 function unit:SetContextThink(name,fn) timers=timers+1;self.callbacks[name]=fn end
 local spell={behavior=DOTA_ABILITY_BEHAVIOR_UNIT_TARGET,IsNull=function() return false end,
 IsHidden=function() return false end,IsPassive=function() return false end,
 GetLevel=function() return 1 end,IsActivated=function() return true end,
 IsInAbilityPhase=function() return false end,IsFullyCastable=function() return true end,
 GetBehaviorInt=function(self) return self.behavior end,
 GetAbilityTargetTeam=function() return DOTA_UNIT_TARGET_TEAM_ENEMY end,
 GetCastRange=function() return 600 end,GetAbilityName=function() return 'fixture_native_spell' end,
 GetAutoCastState=function() return false end,ToggleAutoCast=function() autocasts=autocasts+1 end,
 entindex=function() return 77 end}
 if kind=='boss' then unit.spell=spell end
 return unit,spell
end
local function attach(unit)
 return AI:Attach(unit,2,'center',function() leaks=leaks+1 end,{Vector(2000,0),Vector(3000,0)})
end
local function register(unit)
 assert(Boss:RegisterBoss(unit,'fixture_reward',5,1,2))
 return unit.callbacks.BossThinker
end
local function endByLife()
 Life:ApplyDamage(2,100,'fixture_elimination')
 assert(Life.isGameOver and B.finished and winner==3 and phase==10)
end
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('HOSTILE_LIFECYCLE_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '', result.stdout + result.stderr);
  assert.match(result.stdout, /HOSTILE_LIFECYCLE_PASS/);
}

test('actual Life result stops registered ordinary, runner and native Boss callbacks before native phase advances', () => lua(`
local normal,runner,boss=enemy('normal'),enemy('runner'),enemy('boss')
attach(normal);attach(runner);attach(boss);local bossThink=register(boss)
assert(#orders==3 and timers==4)
orders={};endByLife()
assert(normal.callbacks.CreepAI_Think()==nil,'ordinary hostile still thinks after result')
assert(runner.callbacks.CreepAI_Think()==nil,'runner still navigates after result')
assert(boss.callbacks.CreepAI_Think()==nil and bossThink()==nil,'Boss route or skill callback still thinks after result')
assert(#orders==0 and queries==0 and leaks==0,'post-result callbacks issued an order, searched or leaked')
assert(Boss.activeBosses[boss:entindex()]==boss,'stopping AI must not pretend the living Boss died')
`));

test('native POST_GAME and disconnect stop all controller paths even while paused', () => lua(`
for _,terminal in ipairs({11,12}) do
 for _,pause in ipairs({false,true}) do
  phase=10;paused=false;B:Init();Boss:Init()
  local unit=enemy('boss');local route=attach(unit);local think=register(unit)
  orders={};queries=0;phase=terminal;paused=pause
  assert(Native:Think(unit,unit.bossState)==nil,'direct native controller ignores terminal phase')
  assert(think()==nil,'framework callback stays scheduled in terminal phase')
  assert(unit.callbacks.CreepAI_Think()==nil,'route callback stays scheduled in terminal phase')
  assert(#orders==0 and queries==0 and leaks==0)
 end
end
`));

test('direct native skill, item, autocast and arena attack paths cannot issue post-result orders', () => lua(`
local unit,spell=enemy('boss');local state={defendingTeam=2}
Native:Think(unit,state);assert(#orders==1 and orders[1].AbilityIndex==77,'live spell must prove the native order path')
orders={};queries=0;endByLife()
assert(Native:Think(unit,state)==nil and #orders==0 and queries==0,'post-result skill cast')
unit.spell=nil;unit.item=spell
assert(Native:Think(unit,state)==nil and #orders==0,'post-result item cast')
unit.item=nil;unit.spell=spell;spell.behavior=DOTA_ABILITY_BEHAVIOR_AUTOCAST
assert(Native:Think(unit,state)==nil and autocasts==0,'post-result native autocast toggled')
unit.spell=nil
assert(Native:Think(unit,state)==nil and #orders==0 and queries==0,'post-result arena attack acquired a target')
`));

test('late route attachment, direct repath and Boss registration do not create post-result AI work', () => lua(`
local unit=enemy('boss');local normal=enemy('normal');local runner=enemy('runner')
local beforeModifiers,beforeTimers=modifiers,timers;endByLife()
assert(attach(normal)==nil and attach(runner)==nil,'late attachment created a route after result')
assert(not normal.creepState and not runner.creepState)
AI:OrderMoveToWaypoint({unit=normal,route={Vector(100,0)},waypointIndex=1,defendingTeam=2})
assert(Boss:RegisterBoss(unit,'fixture_reward',5,1,2)==false,'late registration created a Boss callback')
assert(not unit.bossState and next(Boss.activeBosses)==nil)
assert(#orders==0 and modifiers==beforeModifiers and timers==beforeTimers,'terminal boundary created engine work')
`));

test('live pause suspends existing controllers and resume preserves native spell and route behavior', () => lua(`
local normal,boss=enemy('normal'),enemy('boss');attach(normal);attach(boss);local think=register(boss)
orders={};queries=0;paused=true
assert(normal.callbacks.CreepAI_Think()>0 and boss.callbacks.CreepAI_Think()>0 and think()>0)
assert(Native:Think(boss,boss.bossState)>0 and #orders==0 and queries==0 and not B.finished)
paused=false;assert(think()>0)
assert(#orders==1 and orders[1].AbilityIndex==77,'live resume must cast through the original native path')
orders={};AI:OrderMoveToWaypoint(normal.creepState)
assert(#orders==1 and orders[1].OrderType==DOTA_UNIT_ORDER_ATTACK_MOVE and not B.finished)
`));

test('wave60 scheduling VICTORY alone leaves live controllers operational', () => lua(`
local W=require('waves/wave_manager');W.currentWave=60;W.state=W.STATE_VICTORY
local normal,boss=enemy('normal'),enemy('boss');attach(normal);local think=register(boss)
orders={};normal.callbacks.CreepAI_Think();think()
assert(#orders==2 and orders[1].OrderType==DOTA_UNIT_ORDER_ATTACK_MOVE and orders[2].AbilityIndex==77)
assert(not B.finished and not Life.isGameOver,'scheduling marker became an actual result')
local config=require('waves/balance_config').Snapshot('normal',1,1)
assert(config.hostileAIVersion=='hostile-ai-lifecycle-2026-11-26-1')
`));

test('terminal suppression retains dead/null handling and the existing Boss death cleanup path', () => lua(`
local unit=enemy('boss');attach(unit);local think=register(unit);endByLife()
unit.alive=false
assert(think()==nil and Boss.activeBosses[unit:entindex()]==nil,'dead Boss tracker was retained by the new terminal gate')
Boss:OnBossKilled(unit);assert(unit.bossState==nil)
unit.null=true
assert(think()==nil and unit.callbacks.CreepAI_Think()==nil and Native:Think(unit,{defendingTeam=2})==nil)
`));
