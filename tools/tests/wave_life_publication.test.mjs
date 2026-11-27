import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
function Dynamic_Wrap(t,k) return t[k] end
function ListenToGameEvent() return 0 end
function LoadKeyValues() return {} end
function PrecacheUnitByNameAsync(_,callback) callback() end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10
local warnings,phase,winners,views=0,10,0,0
require('lib/log');Log.Info=function() end;Log.Warn=function(_,scope,fmt)
 if (scope=='life_core' or scope=='wave_manager') and fmt:find('_publication_pending',1,true) then warnings=warnings+1 end
end
GameRules={State_Get=function() return phase end,IsGamePaused=function() return false end,
 GetGameTime=function() return 100 end,SetGameWinner=function(_,team) winners=winners+1;GameRules.winner=team end,
 GetGameModeEntity=function() return {SetContextThink=function() end} end}
CustomGameEventManager={RegisterListener=function() return 0 end}
PlayerResource={IsValidPlayerID=function() return false end}
local delivery='ok';local failKey=nil;local tables,attempts={},{}
CustomNetTables={SetTableValue=function(_,name,key,value)
 if name~='wave_info' then return true end
 attempts[key]=(attempts[key] or 0)+1
 if not failKey or failKey==key then
  if delivery=='throw' then error('injected wave presentation failure') end
  if delivery=='false' then return false end
  if delivery=='accept_throw' then tables[key]=value;error('delivered then threw') end
 end
 tables[key]=value
 if delivery=='legacy_nil' then return nil end
 return true
end}
local sounds,shakes,kills,removes=0,0,0,0
function EmitGlobalSound() sounds=sounds+1 end
function ScreenShake() shakes=shakes+1 end
function UTIL_Remove(unit) removes=removes+1;unit.removed=true end
function AddFOWViewer() views=views+1 end
local B=require('boons/boon_manager');B:Init()
local W=require('waves/wave_manager');W:Init()
local L=require('waves/life_core')
local Report=require('stats/match_report');Report:Init()
local Bosses=require('bosses/boss_framework')
local entities={}
function EntIndexToHScript(index) return entities[index] end
local function enemy(index,boss)
 W.currentWave=boss and 5 or 1;W.state=W.STATE_ACTIVE
 Report:WaveStarted(W.currentWave,{version='fixture'},{[2]=1,[3]=0},{[2]={{count=1}},[3]={}})
 local unit={defendingTeam=2,waveNumber=W.currentWave,laneName=boss and 'center' or 'left',isBoss=boss,alive=true}
 function unit:IsNull() return self.removed or false end
 function unit:IsAlive() return self.alive end
 function unit:GetTeamNumber() return 4 end
 function unit:entindex() return index end
 function unit:GetUnitName() return boss and 'npc_dota_hero_sven' or 'enfos_creep_soldier' end
 function unit:ForceKill() kills=kills+1;self.alive=false end
 entities[index]=unit;W.activeCreeps[2][index]=unit
 if boss then Bosses.activeBosses[index]=unit end
 Report:Spawned(unit)
 return unit
end
local function main()
 require('enfos_sametc');return setmetatable({playerHeroes={}},{__index=EnfosSametC})
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
  input:setup+body+"\nprint('WAVE_LIFE_PUBLICATION_PASS')\n",encoding:'utf8',timeout:30000,
 });
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
 assert.match(r.stdout,/WAVE_LIFE_PUBLICATION_PASS/);
}

test('a shared wave UI outage cannot strand a leaked unit after committing Life damage',()=>lua(`
local unit=enemy(901);delivery='throw'
assert(pcall(L.ProcessLeak,L,unit,2))
assert(L:GetLife(2)==99 and kills==1 and removes==1 and next(W.activeCreeps[2])==nil)
assert(Report.teams[2].waves[1].leaked==1 and Report.teams[2].life_lost==1)
L:ProcessLeak(unit,2);assert(L:GetLife(2)==99 and kills==1 and removes==1)
`));

test('failed initial Life and wave rows cannot abort the remaining WaveManager setup',()=>lua(`
delivery='throw';assert(pcall(W.Init,W))
assert(L:GetLife(2)==100 and L:GetLife(3)==100 and W.difficulty=='normal')
delivery='ok';assert(L:RetryPublications() and W:RetryPublications())
assert(tables.team_life.goodguys==100 and tables.status.state=='IDLE')
`));

test('zero Life set still resolves the winner and closes authoritative votes during a UI outage',()=>lua(`
enemy(901);B:StartVote(2,5);delivery='throw'
assert(pcall(L.SetLife,L,2,0))
assert(L.isGameOver and B.finished and Report.finished and winners==1 and GameRules.winner==3)
assert(B.activeVotes[2]==nil and #B.pendingVotes[2]==0)
`));

test('sound failure leaves shake, terminal Boss leak accounting, winner and cleanup intact',()=>lua(`
local unit=enemy(901,true);L:SetLife(2,5)
EmitGlobalSound=function() sounds=sounds+1;error('injected sound failure') end
assert(pcall(L.ProcessLeak,L,unit,2))
assert(L:GetLife(2)==0 and L.isGameOver and winners==1 and GameRules.winner==3 and B.finished)
assert(sounds==1 and shakes==1 and kills==1 and removes==1 and next(Bosses.activeBosses)==nil)
assert(Report.finished and Report.teams[2].waves[5].leaked==1 and Report.teams[2].life_lost==5)
`));

test('shake failure cannot block nonlethal leak removal or its sound',()=>lua(`
local unit=enemy(901);ScreenShake=function() shakes=shakes+1;error('injected shake failure') end
delivery='throw';assert(pcall(L.ProcessLeak,L,unit,2))
assert(L:GetLife(2)==99 and sounds==1 and shakes==1 and kills==1 and removes==1 and not L.isGameOver)
`));

test('missing/rejected UI transport retains only latest Life restoration and wave snapshots',()=>lua(`
delivery='false';L:SetLife(2,50);L:RestoreLife(2,15,'fixture')
W.currentWave=7;W.state=W.STATE_ACTIVE;W.stateTimer=8;W:SyncNetTable()
CustomNetTables=nil;L:RestoreLife(2,99,'fixture');W.stateTimer=3;W:SyncNetTable()
local published={};CustomNetTables={SetTableValue=function(_,name,key,value) published[key]=value;return true end}
assert(L:RetryPublications() and W:RetryPublications())
assert(published.team_life.goodguys==100 and published.team_life.badguys==100)
assert(published.status.current_wave==7 and published.status.state_timer==3)
assert(L:RetryPublications() and W:RetryPublications() and L:GetLife(2)==100 and winners==0)
`));

test('existing main update retries final rows in postgame without restarting gameplay or presentation',()=>lua(`
local unit=enemy(901,true);L:SetLife(2,5);delivery='throw';L:ProcessLeak(unit,2)
phase=11;local m=main();assert(m:OnThink()==0.25 and views==0)
delivery='ok';assert(m:OnThink()==nil)
assert(tables.team_life.goodguys==0 and tables.status.active_goodguys==0)
assert(winners==1 and kills==1 and removes==1 and sounds==1 and shakes==1 and views==0)
`));

test('accepted-then-thrown delivery retries snapshots without replaying a leak or effect',()=>lua(`
local unit=enemy(901);delivery='accept_throw';L:ProcessLeak(unit,2)
assert(tables.team_life.goodguys==99 and tables.status.active_goodguys==0)
delivery='ok';assert(L:RetryPublications() and W:RetryPublications())
assert(L:GetLife(2)==99 and kills==1 and removes==1 and sounds==1 and shakes==1)
assert(Report.teams[2].waves[1].leaked==1 and Report.teams[2].life_lost==1)
`));

test('healthy native effect arguments, leak values, payloads and legacy nil transport remain compatible',()=>lua(`
delivery='legacy_nil'
EmitGlobalSound=function(name) sounds=sounds+1;assert(name=='Hero_Life_Stealer.Consume.Target') end
ScreenShake=function(center,amplitude,frequency,duration,radius,command,air)
 shakes=shakes+1;assert(center==L.CORE_POSITIONS[2] and amplitude==8 and frequency==150 and duration==0.6 and radius==2000 and command==0 and air==true)
end
local unit=enemy(901);L:ProcessLeak(unit,2)
assert(L:GetLife(2)==99 and tables.team_life.goodguys==99 and tables.status.active_goodguys==0)
assert(sounds==1 and shakes==1 and warnings==0)
`));

test('presentation warnings stay bounded and diagnostics cannot become a Life mutation failure',()=>lua(`
delivery='throw'
for i=1,100 do L:SyncNetTable();W:SyncNetTable() end
assert(warnings==2)
Log.Warn=function(_,scope,fmt) if fmt:find('_publication_pending',1,true) then error('diagnostic output unavailable') end end
delivery='ok';assert(L:RetryPublications() and W:RetryPublications())
delivery='throw';assert(pcall(L.SetLife,L,2,0))
assert(L.isGameOver and winners==1 and GameRules.winner==3)
`));


test('Life and wave channels recover independently and metadata remains data-only',()=>lua(`
failKey='team_life';delivery='throw';L:SetLife(2,80)
W.currentWave=4;W.state=W.STATE_ACTIVE;W:SyncNetTable()
assert(tables.status.current_wave==4 and not L:RetryPublications() and W:RetryPublications())
delivery='ok';assert(L:RetryPublications() and tables.team_life.goodguys==80)
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).wavePublicationVersion=='wave-life-publication-2026-11-27-1')
`));

test('an older accepted call cannot clear a newer failed snapshot created during transport reentry',()=>lua(`
local reentered=false
CustomNetTables.SetTableValue=function(_,name,key,value)
 if name=='wave_info' and key=='team_life' then
  if value.goodguys==80 and not reentered then
   reentered=true;L:SetLife(2,70);return true
  end
  return false
 end
 return true
end
L:SetLife(2,80);assert(L:GetLife(2)==70 and not L:RetryPublications())
CustomNetTables.SetTableValue=function(_,name,key,value) tables[key]=value;return true end
assert(L:RetryPublications() and tables.team_life.goodguys==70)
warnings=0;reentered=false
CustomNetTables.SetTableValue=function(_,name,key,value)
 if name=='wave_info' and key=='team_life' and value.goodguys==60 and not reentered then
  reentered=true;L:SetLife(2,50)
 end
 return false
end
L:SetLife(2,60)
assert(L:GetLife(2)==50 and warnings==1,'obsolete failed rows must not duplicate current-outage diagnostics')
`));

test('missing sound and failing shake use separate bounded diagnostics and recover without replay',()=>lua(`
local effectWarnings=0
Log.Warn=function(_,scope,fmt) if fmt:find('life_effect_failed',1,true) then effectWarnings=effectWarnings+1 end end
EmitGlobalSound=nil;ScreenShake=function() error('unavailable shake') end
for i=1,100 do L:PlayLeakEffects(2,1) end
assert(effectWarnings==2 and L.leakEffectFailures.sound==100 and L.leakEffectFailures.shake==100)
EmitGlobalSound=function() sounds=sounds+1 end;ScreenShake=function() shakes=shakes+1 end
L:PlayLeakEffects(2,5)
assert(sounds==1 and shakes==1 and next(L.leakEffectFailures)==nil)
assert(L:GetLife(2)==100 and kills==0 and removes==0)
`));
