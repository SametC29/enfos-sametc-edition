import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_PORTAL_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_PORTAL_TEST_REVISION+':game/scripts/vscripts/map/portals.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['map/portals']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log')
local vector={};vector.__index=vector
function vector:Length2D()return math.sqrt(self.x*self.x+self.y*self.y)end
function vector.__sub(a,b)return Vector(a.x-b.x,a.y-b.y,a.z-b.z)end
function Vector(x,y,z)return setmetatable({x=x,y=y,z=z},vector)end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local map,phase,paused,now='enfos',10,false,100
function GetMapName()return map end
local modeAvailable,timerMode,timerHook=true,'ok',nil
local frames={};local sets,queries,attempts,moves,sounds=0,0,0,0,0
local mode={SetContextThink=function(_,name,fn,delay)
 assert(name=='EnfosPortals'and delay==0.15);sets=sets+1;if timerHook then timerHook()end
 if timerMode=='throw'then error('setter rejected')end
 frames[#frames+1]=fn;if timerMode=='accept_throw'then error('accepted then failed')end
end}
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end,GetGameTime=function()return now end,
 GetGameModeEntity=function()return modeAvailable and mode or nil end}
local heroes={}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 or id==1 end,
 GetSelectedHeroEntity=function(_,id)queries=queries+1;return heroes[id]end}
function FindClearSpaceForUnit(h,p)h.pos=p;moves=moves+1 end
function EmitSoundOn()sounds=sounds+1 end
local P=require('map/portals')
local function hero(team,pos)
 return {pos=pos,IsNull=function()return false end,IsRealHero=function()return true end,IsAlive=function()return true end,
 IsIllusion=function()return false end,IsChanneling=function()return false end,IsStunned=function()return false end,IsRooted=function()return false end,
 GetTeamNumber=function()return team end,GetAbsOrigin=function(self)return self.pos end,Stop=function()end}
end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('PORTAL_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/PORTAL_INITIALIZATION_PASS/);
}

test('repeat portal initialization retains one live named context and existing per-hero cooldown state',()=>lua(`
heroes[0]=hero(2,P.points[1].from);P:Init();assert(frames[1]()==0.15 and moves==1)
local ready=heroes[0].enfosPortalReadyAt;P:Init();P:Init()
assert(sets==1 and heroes[0].enfosPortalReadyAt==ready and heroes[0].enfosPortalNeedsExit)
`));
test('test arena explicitly skips portal context setup',()=>lua(`
map='enfos_test';assert(P:Init()==true and P:Init()==true and sets==0)
`));
for(const failure of ['throw','accept_throw'])test(`portal setter ${failure} can rearm and old accepted callbacks cannot act`,()=>lua(`
timerMode='${failure}';assert(not pcall(function()P:Init()end));local old=frames[1]
timerMode='ok';assert(P:Init()==true and sets==2)
P.TryTeleport=function()attempts=attempts+1 end
if old then assert(old()==nil and attempts==0)end
assert(frames[#frames]()==0.15 and attempts==2)
`));
test('missing mode/setter remains visible and recoverable',()=>lua(`
modeAvailable=false;assert(not pcall(function()P:Init()end));modeAvailable=true
local set=mode.SetContextThink;mode.SetContextThink=nil;assert(not pcall(function()P:Init()end));mode.SetContextThink=set
assert(P:Init()==true and sets==1 and frames[1]()==0.15)
`));
test('failed portal callback releases only its context for explicit rearm',()=>lua(`
P:Init();local read=PlayerResource.GetSelectedHeroEntity
PlayerResource.GetSelectedHeroEntity=function()error('selection unavailable')end
assert(not pcall(frames[1]));PlayerResource.GetSelectedHeroEntity=read
P:Init();assert(#frames==2 and frames[1]()==nil and frames[2]()==0.15)
P:Init();assert(sets==2)
`));
test('post-game retirement and rearm fence stale callback ownership',()=>lua(`
P:Init();phase=11;assert(frames[1]()==nil and queries==0)
phase=10;P:Init();assert(#frames==2 and frames[1]()==nil and frames[2]()==0.15)
P:Init();assert(sets==2)
`));
test('synchronous portal Init reentry cannot duplicate scheduling',()=>lua(`
local reentries=0;timerHook=function()reentries=reentries+1;if reentries<3 then assert(P:Init()==false)end end
assert(P:Init()==true and reentries==1 and sets==1)
`));
test('portal scan retains original pause, terminal, selected-slot and cadence behavior',()=>lua(`
P.TryTeleport=function()attempts=attempts+1 end;P:Init()
assert(frames[1]()==0.15 and attempts==2 and queries==2)
paused=true;assert(frames[1]()==0.15 and attempts==2 and queries==2)
paused=false;phase=11;assert(frames[1]()==nil and attempts==2 and queries==2)
`));
test('all eight portal destinations, teams and bounce suppression retain their original behavior',()=>lua(`
for _,p in ipairs(P.points)do
 local h=hero(p.team,p.from);assert(P:TryTeleport(h,10)and h.pos==p.to)
 h.pos=p.from;assert(not P:TryTeleport(h,11)and not P:TryTeleport(h,14))
 h.pos=Vector(0,0,0);assert(not P:TryTeleport(h,15));h.pos=p.from;assert(P:TryTeleport(h,16))
 assert(not P:TryTeleport(hero(p.team==2 and 3 or 2,p.from),20))
end
assert(moves==16 and sounds==16)
`));
test('optional portal audio failure cannot retire the context or stop a healthy peer teleport',()=>lua(`
heroes[0]=hero(2,P.points[1].from);heroes[1]=hero(2,P.points[3].from)
local warnings=0;Log.Warn=function()warnings=warnings+1;error('diagnostic failed')end
EmitSoundOn=function()sounds=sounds+1;error('audio unavailable')end
P:Init();assert(frames[1]()==0.15 and moves==2 and sounds==2)
assert(heroes[0].pos==P.points[1].to and heroes[1].pos==P.points[3].to)
assert(frames[1]()==0.15 and moves==2 and sets==1 and warnings==1)
`));

test('portal snapshot version does not import Vector-dependent map runtime',()=>lua(`
function class(t)return t end
package.loaded['map/portals']=nil;Vector=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).portalInitializationVersion=='portal-initialization-2026-11-28-1')
assert(not package.loaded['map/portals']and sets==0)
`));
test('unknown native movement outcome keeps cooldown/exit state across callback failure and rearm without replay',()=>lua(`
heroes[0]=hero(2,P.points[1].from);heroes[1]=hero(2,P.points[3].from)
local move=FindClearSpaceForUnit;FindClearSpaceForUnit=function(h,p)move(h,p);error('after movement')end
P:Init();assert(not pcall(frames[1])and moves==1 and heroes[0].enfosPortalReadyAt==103 and heroes[0].enfosPortalNeedsExit)
FindClearSpaceForUnit=move;P:Init();assert(frames[1]()==nil and frames[2]()==0.15 and moves==2)
assert(heroes[1].pos==P.points[3].to and heroes[0].enfosPortalReadyAt==103)
`));
