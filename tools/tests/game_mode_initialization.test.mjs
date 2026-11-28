import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let overrides='';
if(process.env.ENFOS_BOOT_TEST_REVISION)for(const name of ['enfos_sametc','addon_game_mode']){
  const r=spawnSync('git',['show',process.env.ENFOS_BOOT_TEST_REVISION+':game/scripts/vscripts/'+name+'.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);overrides+='package.preload['+JSON.stringify(name)+']=function(...)\n'+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return setmetatable(t,{__call=function(c)return setmetatable({},c)end})end
function Dynamic_Wrap(t,k)return t[k]end
function Vector(x,y,z)return {x=x,y=y,z=z}end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_GAMERULES_STATE_POST_GAME=11
local phase=10;local calls,listeners,timers,events={},{},{},{}
local failListener,listenerMode,failService,serviceHook,timerMode,particleMode=nil,'ok',nil,nil,'ok','ok'
local allocationMode='ok'
local particles,controls,setupClock=0,0,0
local function count(name)calls[name]=(calls[name]or 0)+1 end
local mode={}
for _,name in ipairs({'SetLoseGoldOnDeath','SetFogOfWarDisabled','SetUnseenFogOfWarEnabled','SetFreeCourierModeEnabled',
 'SetUseTurboCouriers','SetCanSellAnywhere','SetStashPurchasingDisabled','SetSendToStashEnabled','SetExecuteOrderFilter','SetModifyGoldFilter'})do
 mode[name]=function()count(name)end
end
function mode:SetThink(fn,context,name,delay)
 assert(name=='GlobalThink' and delay==0.25);count('timer')
 if timerMode=='throw' then error('timer rejected')end
 timers[#timers+1]=function()if type(fn)=='string'then return context[fn](context)end;return fn()end
 if timerMode=='accept_throw'then error('timer accepted then threw')end
end
GameRules={GetGameModeEntity=function()return mode end,State_Get=function()return phase end}
for _,name in ipairs({'SetCustomGameTeamMaxPlayers','SetUseUniversalShopMode','EnableCustomGameSetupAutoLaunch',
 'SetCustomGameSetupTimeout','SetCustomGameSetupAutoLaunchDelay','SetCustomGameSetupRemainingTime','SetHeroSelectionTime',
 'SetStrategyTime','SetShowcaseTime','SetPreGameTime','SetPostGameTime','SetSameHeroSelectionEnabled'})do
 GameRules[name]=function()if name=='SetCustomGameSetupRemainingTime'then setupClock=setupClock+1 end end
end
function ListenToGameEvent(name,fn,context)
 count(name);if name==failListener and listenerMode=='throw'then error('listener rejected')end
 if name==failListener and listenerMode=='false'then return false end
 listeners[name]=listeners[name]or{};table.insert(listeners[name],function(event)if context then return fn(context,event)end;return fn(event)end)
 if name==failListener and listenerMode=='accept_throw'then error('listener accepted then threw')end
 return 0
end
ParticleManager={CreateParticle=function()particles=particles+1;if allocationMode=='nil'then return nil end;if allocationMode=='false'then return false end;return 0 end,SetParticleControl=function(_,index)
 assert(index==0);controls=controls+1;if particleMode=='throw'then error('particle control rejected')end end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local function service(id)
 local s={Init=function()count(id);if serviceHook then serviceHook(id)end;if failService==id then error('service rejected '..id)end end}
 package.loaded[id]=s;return s
end
for _,id in ipairs({'heroes/respawn','map/hero_spawns','map/retired_triggers','economy/native_shop','stats/scoreboard_manager',
 'waves/wave_manager','stats/match_report','tools/hero_test_room','setup/enfos_setup_manager','map/portals',
 'spellbringer/spellbringer_service','economy/economy_manager','economy/ascended_shop','boons/boon_manager','heroes/aghanim_manager'})do service(id)end
package.loaded['economy/economy_manager'].RetryPendingCurrencyOperations=function()end
package.loaded['economy/economy_manager'].RetryPendingTomePurchases=function()count('tome-recovery')end
package.loaded['heroes/match_levels']={Configure=function()count('levels')end}
package.loaded['abilities/pve_kits']=true
bulwark_shield_slam={OnSpellStart=function()end,OnProjectileHit=function()end};bulwark_challenge={OnSpellStart=function()end}
bulwark_iron_guard={GetIntrinsicModifierName=function()end};modifier_bulwark_iron_guard={OnAttackLanded=function()end}
require('enfos_sametc');local game=EnfosSametC()
game.OnThink=function()count('tick');return 0.25 end
EnfosSametC.OnNPCSpawned=function(_,e)events[#events+1]=e end
EnfosSametC.OnGameRulesStateChange=function()count('state')end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:overrides+setup+body+"\nprint('GAME_MODE_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/GAME_MODE_INITIALIZATION_PASS/);
}

test('cold startup retains policies, filters, native events and update',()=>lua(`
game:InitGameMode();assert(calls.SetLoseGoldOnDeath==1 and calls.levels==1 and calls.SetExecuteOrderFilter==1 and calls.SetModifyGoldFilter==1)
listeners.npc_spawned[1]({entindex=7});listeners.game_rules_state_change[1]({})
assert(events[1].entindex==7 and calls.state==1 and timers[1]()==0.25 and calls.tick==1)
`));
test('repeat root Init retains hero and point ledgers, settings, ambient index, handlers and live update',()=>lua(`
game:InitGameMode();local heroes,points=game.playerHeroes,game.initializedHeroAbilityPoints;heroes[0]={};points[0]=true
game:InitGameMode();game:InitGameMode()
assert(game.playerHeroes==heroes and game.initializedHeroAbilityPoints==points and points[0])
assert(setupClock==1 and particles==1 and controls==1 and calls.timer==1 and calls.npc_spawned==1 and calls.game_rules_state_change==1)
assert(timers[1]()==0.25 and calls.tick==1)
`));
for(const failure of ['false','throw','accept_throw'])test(`root event ${failure} remains retryable without starting update or retaining stale callbacks`,()=>lua(`
failListener='npc_spawned';listenerMode='${failure}';assert(not pcall(function()game:InitGameMode()end))
assert(not calls.timer,'Update started before mandatory event registration')
local old=listeners.npc_spawned and listeners.npc_spawned[1];listenerMode='ok';game:InitGameMode()
if old then old({entindex=1});assert(#events==0,'Unknown earlier subscription is still authorized')end
listeners.npc_spawned[#listeners.npc_spawned]({entindex=2});assert(#events==1 and events[1].entindex==2)
assert(calls.game_rules_state_change==1 and calls.npc_spawned==2 and setupClock==1 and particles==1)
`));
test('missing root event API fails visibly and a later Init can recover',()=>lua(`
local subscribe=ListenToGameEvent;ListenToGameEvent=nil;assert(not pcall(function()game:InitGameMode()end));assert(not calls.timer)
ListenToGameEvent=subscribe;game:InitGameMode();assert(calls.timer==1 and calls.npc_spawned==1)
`));
for(const failure of ['throw','accept_throw'])test(`root timer ${failure} releases only its failed ownership and retries explicitly`,()=>lua(`
timerMode='${failure}';assert(not pcall(function()game:InitGameMode()end));local old=timers[1]
timerMode='ok';game:InitGameMode();if old then assert(old()==nil and not calls.tick)end
assert(timers[#timers]()==0.25 and calls.tick==1 and calls.timer==2 and calls.npc_spawned==1 and particles==1)
`));
test('retired and throwing updates rearm without old callbacks clearing newer ownership',()=>lua(`
game:InitGameMode();local old=timers[1];game.OnThink=function()return nil end;assert(old()==nil)
game.OnThink=function()count('tick');return 0.25 end;game:InitGameMode();assert(old()==nil and timers[2]()==0.25)
game.OnThink=function()error('tick failure')end;assert(not pcall(timers[2]));game.OnThink=function()return 0.25 end
game:InitGameMode();assert(timers[2]()==nil and timers[3]()==0.25 and calls.timer==3)
`));
test('root partial service failure keeps completed settings and retries failed/later work',()=>lua(`
failService='map/hero_spawns';assert(not pcall(function()game:InitGameMode()end));assert(not calls.timer)
local points=game.initializedHeroAbilityPoints;points[0]=true;failService=nil;game:InitGameMode()
assert(points==game.initializedHeroAbilityPoints and points[0] and setupClock==1 and calls['heroes/respawn']==1)
assert(calls['map/hero_spawns']==2 and calls['map/retired_triggers']==1 and calls.timer==1)
`));
test('an allocated ambient index survives control failure without another allocation',()=>lua(`
particleMode='throw';assert(not pcall(function()game:InitGameMode()end));particleMode='ok';game:InitGameMode()
assert(particles==1 and controls==2 and calls.timer==1)
`));
for(const failure of ['nil','false'])test(`ambient allocation ${failure} stays retryable without controlling an invalid index`,()=>lua(`
allocationMode='${failure}';assert(not pcall(function()game:InitGameMode()end));assert(controls==0 and not calls.timer)
allocationMode='ok';game:InitGameMode();assert(particles==2 and controls==1 and calls.timer==1)
`));
test('missing root timer API can recover while prior handlers and settings remain intact',()=>lua(`
local set=mode.SetThink;mode.SetThink=nil;assert(not pcall(function()game:InitGameMode()end))
mode.SetThink=set;game:InitGameMode();assert(calls.timer==1 and calls.npc_spawned==1 and setupClock==1)
`));
test('root synchronous reentry cannot reset ledgers or recursively install services',()=>lua(`
local reentries=0;serviceHook=function(id)if id=='heroes/respawn'then reentries=reentries+1;if reentries<3 then assert(game:InitGameMode()==false)end end end
game:InitGameMode();assert(reentries==1 and calls.timer==1 and particles==1)
`));
test('Activate reuses the root, checkpoints other services and forwards verified Tools/setup/portal/upgrade rebinding',()=>lua(`
GameRules.EnfosSametC=game;require('addon_game_mode');Activate();local heroes=game.playerHeroes;heroes[0]={}
Activate();assert(GameRules.EnfosSametC==game and game.playerHeroes==heroes)
for _,id in ipairs({'waves/wave_manager','stats/match_report','tools/hero_test_room','setup/enfos_setup_manager','map/portals',
 'spellbringer/spellbringer_service','economy/economy_manager','economy/ascended_shop','boons/boon_manager','heroes/aghanim_manager'})do assert(calls[id]==((id=='setup/enfos_setup_manager'or id=='tools/hero_test_room'or id=='map/portals'or id=='heroes/aghanim_manager')and 2 or 1),id..' repeated')end
`));
test('Activate resumes at a failed dependent service and blocks reentry',()=>lua(`
GameRules.EnfosSametC=game;require('addon_game_mode');local reentries=0
serviceHook=function(id)if id=='waves/wave_manager'then reentries=reentries+1;if reentries<3 then assert(Activate()==false)end end end
failService='map/portals';assert(not pcall(Activate));assert(calls['setup/enfos_setup_manager']==1 and not calls['economy/economy_manager'])
failService=nil;assert(Activate()==true);assert(GameRules.EnfosSametC==game and reentries==1)
assert(calls['map/portals']==2 and calls['tools/hero_test_room']==2 and calls['heroes/aghanim_manager']==1)
`));
test('Activate creates one root, preserves accepted service arguments and stops on explicit false',()=>lua(`
local wave=package.loaded['waves/wave_manager'];local econ=package.loaded['economy/economy_manager']
package.loaded['setup/enfos_setup_manager'].Init=function(_,w)assert(w==wave);count('setupArgs')end
package.loaded['economy/ascended_shop'].Init=function(_,e)assert(e==econ);count('ascendedArgs')end
local ready=false;package.loaded['map/portals'].Init=function()count('map/portals');return ready end
require('addon_game_mode');assert(Activate()==false);local root=GameRules.EnfosSametC;assert(root and not calls['spellbringer/spellbringer_service'])
ready=true;assert(Activate()==true and GameRules.EnfosSametC==root);assert(calls.setupArgs==2 and calls.ascendedArgs==1 and calls['map/portals']==2)
`));
test('native shop unavailability retries on explicit root Init without repeating completed rules',()=>lua(`
local ready=false;package.loaded['economy/native_shop'].Init=function()count('economy/native_shop');return ready end
game:InitGameMode();ready=true;game:InitGameMode();ready=false;game:InitGameMode()
assert(calls['economy/native_shop']==3 and setupClock==1 and calls.timer==1)
`));
test('root rebinding still forwards bounded native marker and shop validity repair',()=>lua(`
game:InitGameMode();game:InitGameMode();game:InitGameMode()
assert(calls['map/hero_spawns']==3 and calls['economy/native_shop']==3)
assert(calls['map/retired_triggers']==1 and calls['heroes/respawn']==1 and calls.SetModifyGoldFilter==1 and setupClock==1)
`));
test('root stops on an explicitly incomplete stats Init and retries before installing its own input or timer',()=>lua(`
local ready=false;package.loaded['stats/scoreboard_manager'].Init=function()count('statsInit');return ready end
assert(game:InitGameMode()==false and not calls.timer and not calls.npc_spawned and not calls.SetModifyGoldFilter)
ready=true;assert(game:InitGameMode()==true and calls.timer==1 and calls.statsInit==2 and setupClock==1)
`));
test('actual stats context recovery remains reachable through production root rebinding',()=>lua(`
package.loaded['stats/scoreboard_manager']=nil
package.loaded['boons/boon_manager'].StopIfFinished=function()return false end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetSelectedHeroEntity=function()return nil end}
CustomNetTables={SetTableValue=function()return true end}
local statsFrames={};local reject=true
mode.SetContextThink=function(_,name,fn)
 assert(name=='ScoreboardManager_Think');if reject then error('stats timer rejected')end;statsFrames[#statsFrames+1]=fn
end
assert(not pcall(function()game:InitGameMode()end));local S=require('stats/scoreboard_manager')
S:GoldFilter({player_id_const=0,gold=17,reason_const=13});local row=S.stats[0]
reject=false;assert(game:InitGameMode()==true);assert(S.stats[0]==row and row.goldEarned==17 and #statsFrames==1)
local think=S.OnThink;S.OnThink=function()error('stats update failed')end;assert(not pcall(statsFrames[1]));S.OnThink=think
game:InitGameMode();assert(#statsFrames==2 and statsFrames[1]()==nil and statsFrames[2]()==0.5)
assert(calls.timer==1 and calls.entity_hurt==1 and calls.entity_killed==1 and calls.npc_spawned==1 and row.goldEarned==17)
`));
test('Activate forwards actual setup rebinding to repair a failed context without resetting its match state',()=>lua(`
package.loaded['setup/enfos_setup_manager']=nil
DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP=2;DOTA_GAMERULES_STATE_HERO_SELECTION=4;phase=2
function Time()return 100 end
PlayerResource={IsValidPlayerID=function()return false end}
CustomNetTables={SetTableValue=function()return true end}
CustomGameEventManager={RegisterListener=function(_,name)count(name);return 0 end}
local setupFrames={};mode.SetContextThink=function(_,name,fn)assert(name=='EnfosSetupState');setupFrames[#setupFrames+1]=fn end
GameRules.EnfosSametC=game;require('addon_game_mode');assert(Activate()==true)
local S=require('setup/enfos_setup_manager');local think=S.OnThink
S.setupRemainingTime=12;S.selectedDifficulty='hard';local picks=S.playerPicks
S.OnThink=function()error('setup update failed')end;assert(not pcall(setupFrames[1]));S.OnThink=think
assert(Activate()==true and #setupFrames==2 and S.playerPicks==picks and S.selectedDifficulty=='hard'and S.setupRemainingTime==12)
assert(setupFrames[1]()==nil and setupFrames[2]()==1 and S.setupRemainingTime==11)
assert(calls.timer==1 and calls.enfos_lock_in_hero==1 and calls['waves/wave_manager']==1 and calls['tools/hero_test_room']==2)
`));
test('actual Tools metadata outage cannot block setup/optional services and repeated Activate retains both services',()=>lua(`
package.loaded['tools/hero_test_room']=nil;package.loaded['setup/enfos_setup_manager']=nil
DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP=2;DOTA_GAMERULES_STATE_HERO_SELECTION=4;phase=2
function Time()return 100 end;function IsInToolsMode()return true end;function GetMapName()return 'enfos_test'end
PlayerResource={IsValidPlayerID=function()return false end};CustomGameEventManager={RegisterListener=function(_,name)count(name);return 0 end}
local outage=true;CustomNetTables={SetTableValue=function(_,name,key)
 if outage and name=='game_setup'and key=='hero_test_room'then error('Tools metadata failed')end;return true
end}
mode.SetContextThink=function(_,name)assert(name=='EnfosSetupState');count('setupTimer')end
local gates=0;package.loaded['bosses/resource_gate']={New=function()gates=gates+1;return {RequestPlan=function()end}end}
local R=require('tools/hero_test_room');R.Plan=function()return 'fixture_creep','fixture_boss'end
GameRules.EnfosSametC=game;require('addon_game_mode');assert(Activate()==true and calls['economy/economy_manager']==1)
local S=require('setup/enfos_setup_manager');R.rooms[0]={units={},ready=true};S.setupRemainingTime=17;S.selectedDifficulty='hard'
local rooms,gate=R.rooms,R.resources;assert(Activate()==true and R.rooms==rooms and R.resources==gate and gates==1)
assert(S.setupRemainingTime==17 and S.selectedDifficulty=='hard'and calls.setupTimer==1 and calls.enfos_test_room_action==1 and calls.enfos_lock_in_hero==1)
assert(next(R.pendingPublications));outage=false;assert(R:RetryPublications())
`));
test('Activate forwards actual Aghanim setup/callback recovery while retaining tracked upgrades and healthy peers',()=>lua(`
package.loaded['boons/boon_manager'].StopIfFinished=function()return false end
GameRules.IsGamePaused=function()return false end
package.loaded['heroes/aghanim_manager']=nil
local A=require('heroes/aghanim_manager');A.activeScepters[901]=true;local tracked=A.activeScepters
local reject=true;local upgradeFrames={}
mode.SetContextThink=function(_,name,fn)
 assert(name=='AghanimManagerPeriodicThink');if reject then error('upgrade timer rejected')end;upgradeFrames[#upgradeFrames+1]=fn
end
GameRules.EnfosSametC=game;require('addon_game_mode');assert(not pcall(Activate));assert(A.activeScepters==tracked and tracked[901])
reject=false;assert(Activate()==true and #upgradeFrames==1 and A.activeScepters==tracked)
local think=A.OnThink;A.OnThink=function()error('upgrade update failed')end;assert(not pcall(upgradeFrames[1]));A.OnThink=think
assert(Activate()==true and #upgradeFrames==2 and upgradeFrames[1]()==nil and upgradeFrames[2]()==1)
assert(A.activeScepters==tracked and tracked[901]and calls.timer==1 and calls['waves/wave_manager']==1 and calls['economy/economy_manager']==1)
`));

test('Activate forwards actual portal callback recovery without repeating healthy services',()=>lua(`
package.loaded['map/portals']=nil;local P=require('map/portals')
DOTA_MAX_TEAM_PLAYERS=24;GameRules.IsGamePaused=function()return false end
local slots=0;PlayerResource={IsValidPlayerID=function()slots=slots+1;return false end}
local reject=true;local portalFrames={};mode.SetContextThink=function(_,name,fn,delay)
 assert(name=='EnfosPortals'and delay==0.15);if reject then error('portal setter rejected')end;portalFrames[#portalFrames+1]=fn
end
GameRules.EnfosSametC=game;require('addon_game_mode');assert(not pcall(Activate))
reject=false;assert(Activate()==true and #portalFrames==1)
local think=P.OnThink;P.OnThink=function()error('portal scan failed')end;assert(not pcall(portalFrames[1]));P.OnThink=think
assert(Activate()==true and #portalFrames==2 and portalFrames[1]()==nil and portalFrames[2]()==0.15)
assert(slots==24)
assert(calls.timer==1 and calls['waves/wave_manager']==1 and calls['economy/economy_manager']==1)
`));
