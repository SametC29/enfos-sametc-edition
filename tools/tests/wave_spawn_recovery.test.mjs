import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function run(body) {
  const setup = `
local output=print;print=function() end
dofile('tests/runtime_regressions.lua')
print=output
local errors=0
Log.Info=function() end;Log.Warn=function() end;Log.Error=function() errors=errors+1 end
local W=require('waves/wave_manager')
local Report=require('stats/match_report')
local Boss=require('bosses/boss_framework')
local status
CustomNetTables.SetTableValue=function(_,tableName,key,value)
 if tableName=='wave_info' and key=='status' then status=value end
end
GameRules.GetGameTime=function() return 100 end
local shakes,winner=0,nil
function ScreenShake() shakes=shakes+1 end
GameRules.SetGameWinner=function(_,team) winner=team end
local vec=getmetatable(Vector(0,0,0))
vec.__add=function(a,b) return Vector(a.x+b.x,a.y+b.y,a.z+b.z) end
function RandomFloat() return 0 end
function RandomVector() return Vector(0,0,0) end
function RandomInt(a) return a end
local calls,created,removed=0,{},0
local failCreate,failedCalls=false,{}
function UTIL_Remove(unit) unit.null=true;removed=removed+1 end
function CreateUnitByName(name,position)
 calls=calls+1
 if failCreate or failedCalls[calls] then return nil end
 local index=1000+calls
 local unit={name=name,position=position,hp=100,damage=10}
 function unit:IsNull() return self.null==true end
 function unit:IsAlive() return not self.dead end
 function unit:entindex() return index end
 function unit:GetUnitName() return self.name end
 function unit:GetAbsOrigin() return self.position end
 function unit:GetMaxHealth() return self.hp end
 function unit:GetBaseDamageMin() return self.damage end
 function unit:GetBaseDamageMax() return self.damage end
 function unit:SetBaseMaxHealth(value) self.hp=value end
 unit.SetMaxHealth=unit.SetBaseMaxHealth
 function unit:SetHealth() end
 function unit:SetBaseDamageMin(value) self.damage=value end
 unit.SetBaseDamageMax=unit.SetBaseDamageMin
 function unit:SetMinimumGoldBounty() end
 function unit:SetMaximumGoldBounty() end
 function unit:SetDeathXP() end
 function unit:SetIdleAcquire() end
 function unit:SetAcquisitionRange() end
 function unit:SetRespawnsDisabled(value) self.respawnsDisabled=value end
 function unit:SetContextThink() end
 function unit:AddNewModifier(_,_,name,kv) assert(name=='modifier_kill');self.timedLife=kv.duration end
 function unit:GetTeamNumber() return 4 end
 function unit:ForceKill() self.dead=true end
 created[#created+1]=unit
 return unit
end
function ExecuteOrderFromTable() end
require('tests/lib/wave_fixture').Wave(W);Report:Init()
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('PASS spawn recovery')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '', result.stdout + result.stderr);
  assert.match(result.stdout, /PASS spawn recovery/);
}

test('accepted wave starts publish the authoritative Boon window once; duplicate or rejected starts cannot renew it', () => run(`
local B=require('boons/boon_manager');require('tests/lib/boon_fixture')(B,W)
W:StartWave(1)
assert(B.rhythmWave==1 and B.rhythmStartedAt==100,'wave start must reach the Boon manager even before the Boon is owned')
GameRules.GetGameTime=function() return 102 end
W:StartWave(1);assert(B.rhythmStartedAt==100,'duplicate start must not renew the Boon window')
W:StartWave(2);assert(B.rhythmWave==2 and B.rhythmStartedAt==102)
W:StartWave(61);assert(B.rhythmWave==2 and B.rhythmStartedAt==102,'no window for a rejected authored wave')
`));

test('native creation failure retains the undelivered batch and reports only actual spawns', () => run(`
W:StartWave(1)
local batches=#W.pendingBatches
failCreate=true
W:SpawnNextBatch()
assert(#W.pendingBatches==batches,'failed creation must not consume its batch')
assert(W.state==W.STATE_SPAWNING and Report.teams[2].waves[1].spawned==0)
failCreate=false
for i=1,20 do if #W.pendingBatches>0 then W:SpawnNextBatch() end end
assert(#W.pendingBatches==0 and W:GetActiveCreepCount(2)==20)
local row=Report.teams[2].waves[1]
assert(row.spawned==row.planned and row.spawning_finished==1)
`));

test('blocked delivery holds the deadline, respects pause and stops at post-game', () => run(`
W:StartWave(1);W.stateTimer=0.5
failCreate=true;W:SpawnNextBatch()
local batches=#W.pendingBatches
local attempts=calls
local jobs=W.pendingBatches[1].spawns
GameRules.paused=true;W:OnThink()
assert(calls==attempts and W.currentWave==1 and W.stateTimer==0.5)
GameRules.paused=false
for i=1,70 do W:OnThink() end
assert(W.currentWave==1 and W.stateTimer==0.5,'deadline cannot discard a failed delivery')
assert(#W.pendingBatches==batches and #created==0 and calls<=attempts+70)
assert(W.pendingBatches[1].spawns==jobs and W.pendingBatches[1].nextSpawn==1,
 'retry must reuse the same bounded batch, not enqueue more work')
assert(errors==2,'persistent failure should log once initially and once after30seconds')
assert(Report.teams[2].waves[1].spawning_finished==0)
attempts=calls;GameRules.state=8
assert(W:OnThink()==nil and calls==attempts)
GameRules.state=7;failCreate=false;W:OnThink()
assert(W:GetActiveCreepCount(2)>0 and W.currentWave==1)
`));

test('partial batch recovery never duplicates successful units and preserves frozen team and lane inputs', () => run(`
W.GetActivePlayerCount=function() return 2 end
W:StartWave(1)
local actual={}
local attempt,failed=0,false
W.SpawnCreepEntity=function(_,name,team,lane,boss,players,reward)
 attempt=attempt+1
 if attempt==5 then failed=true;return nil end
 assert(players==2 and not boss)
 local key=team..':'..lane..':'..name
 actual[key]=(actual[key] or 0)+1
 return {}
end
W:SpawnNextBatch()
assert(failed and #W.pendingBatches==4,'partial delivery must retain the current batch')
W.GetActivePlayerCount=function() error('recovery must retain frozen wave players') end
for i=1,10 do if #W.pendingBatches>0 then W:SpawnNextBatch() end end
assert(#W.pendingBatches==0)
local count=0
for _,number in pairs(actual) do count=count+number end
assert(count==80 and attempt==81,'one failed attempt must not add or lose scheduled units')
for _,team in ipairs({2,3}) do
 local left,right=0,0
 for key,number in pairs(actual) do
  if key:match('^'..team..':left:') then left=left+number end
  if key:match('^'..team..':right:') then right=right+number end
 end
 assert(left==20 and right==20,'lane alternation must survive a partial batch retry')
end
`));

test('a partial native batch records each recovered unit once and resets recovery state for the next wave', () => run(`
W:StartWave(1)
failedCalls[3]=true
failedCalls[5]=true
W:SpawnNextBatch()
assert(W.spawnBlocked and Report.teams[2].waves[1].spawned==2)
assert(status.active_goodguys==2)
W:OnThink()
assert(W.spawnBlocked and Report.teams[2].waves[1].spawned==3 and status.active_goodguys==3,
 'another interrupted retry must publish its successfully delivered units')
for i=1,20 do if #W.pendingBatches>0 then W:SpawnNextBatch() end end
assert(calls==22 and #created==20 and W:GetActiveCreepCount(2)==20)
assert(Report.teams[2].waves[1].spawned==20 and not W.spawnBlocked and W.spawnFailureWait==0)
local indices={}
for _,unit in ipairs(created) do
 assert(unit.waveNumber==1 and unit.defendingTeam==2 and not indices[unit:entindex()])
 indices[unit:entindex()]=true
end
failCreate=true;W:StartWave(2);W:SpawnNextBatch();assert(W.spawnBlocked)
require('tests/lib/wave_fixture').Wave(W)
assert(not W.spawnBlocked and W.spawnFailureWait==0 and #W.pendingBatches==0)
assert(require('waves/balance_config').Snapshot('normal',1,0).waveSpawnVersion=='wave-spawn-delivery-2026-11-24-1')
`));

test('one team Boss already delivered is not recreated while the opposing Boss recovers', () => run(`
W.GetActivePlayerCount=function() return 1 end
local allowed=false
Boss.PrepareBoss=function(_,unit,hero,wave,team) return team==2 or allowed end
Boss.RegisterBoss=function() return true end
W:StartWave(5);W:SpawnNextBatch()
assert(W:GetActiveCreepCount(2)==1 and W:GetActiveCreepCount(3)==0 and removed==1)
assert(Report.teams[2].waves[5].spawned==1 and Report.teams[3].waves[5].spawned==0)
allowed=true;W:OnThink()
assert(W:GetActiveCreepCount(2)==1 and W:GetActiveCreepCount(3)==1 and calls==3)
assert(#W.pendingBatches==0 and Report.teams[3].waves[5].spawned==1)
`));

for (const stage of ['prepare', 'register']) {
  test(`Boss ${stage} failure removes the failed entity and retries only that Boss`, () => run(`
local allowed=false
Boss.PrepareBoss=function() return ${stage === 'prepare' ? 'allowed' : 'true'} end
Boss.RegisterBoss=function() return ${stage === 'register' ? 'allowed' : 'true'} end
W:StartWave(5)
W:SpawnNextBatch()
assert(#W.pendingBatches==1 and W.state==W.STATE_SPAWNING,'unprepared Boss must remain pending')
assert(removed==1 and created[1].dead and created[1].respawnsDisabled)
assert(W:GetActiveCreepCount(2)==0 and Report.teams[2].waves[5].spawned==0)
allowed=true;W:OnThink()
assert(#W.pendingBatches==0 and W:GetActiveCreepCount(2)==1)
assert(#created==2 and Report.teams[2].waves[5].spawned==1)
assert(Report.teams[2].waves[5].spawning_finished==1)
`));
}

test('all60 waves conserve their scheduled count through a late failure for1v1 and5v5', () => run(`
local cases=0
for _,players in ipairs({1,5}) do
 for number=1,60 do
  W.GetActivePlayerCount=function() return players end
  require('tests/lib/wave_fixture').Wave(W);W:StartWave(number)
  local expected={}
  local total=0
  for _,team in ipairs({2,3}) do
   expected[team]=0
   for _,entry in ipairs(W.spawnPlans[team]) do expected[team]=expected[team]+entry.count end
   total=total+expected[team]
  end
  local attempts,delivered=0,{[2]=0,[3]=0}
  W.SpawnCreepEntity=function(_,name,team,lane,boss,count,reward)
   assert(count==players and boss==(number%5==0))
   assert((boss and lane=='center' and reward) or (not boss and (lane=='left' or lane=='right')))
   attempts=attempts+1
   if attempts==total then return nil end
   delivered[team]=delivered[team]+1
   return {}
  end
  for step=1,30 do if #W.pendingBatches>0 then W:SpawnNextBatch() end end
  assert(#W.pendingBatches==0 and not W.spawnBlocked)
  assert(delivered[2]==expected[2] and delivered[3]==expected[3] and attempts==total+1)
  cases=cases+1
 end
end
assert(cases==120)
`));

test('a fully delivered team can resolve while an opposing Boss spawn remains blocked', () => run(`
local events={};W.OnTeamWaveResolved=function(_,row) events[#events+1]=row end
W.GetActivePlayerCount=function() return 1 end
Boss.PrepareBoss=function() return true end;Boss.RegisterBoss=function() return true end
W:StartWave(5);failedCalls[calls+2]=true;W:SpawnNextBatch()
assert(W.spawnBlocked and #created==1)
local first=created[1];local row=W.waveProgress[2][5]
assert(row.delivered==1 and row.finished,'one team delivery must not depend on the other native creation')
W:OnCreepRemoved(first,2,'killed');failCreate=true;W:OnThink()
assert(#events==1 and events[1]==row and W.spawnBlocked)
assert(not W.waveProgress[3][5].finished and not W.waveProgress[3][5].resolved)
assert(Report.teams[2].waves[5].spawning_finished==1 and Report.teams[2].waves[5].resolved_s>=0,
 'completed team reporting must not wait for opposing native creation')
assert(Report.teams[3].waves[5].spawning_finished==0)
failCreate=false;W:OnThink();W:OnCreepRemoved(created[2],3,'killed');W:OnThink()
assert(#events==2 and events[2].team==3 and events[2].wave==5)
`));

test('scheduled thinker delivers every authored wave before its deadline without requiring an early clear', () => run(`
for number=1,60 do
 W.GetActivePlayerCount=function() return 1 end
 require('tests/lib/wave_fixture').Wave(W);W:StartWave(number)
 local delivered=0;local expected=0
 for _,team in ipairs({2,3}) do for _,entry in ipairs(W.spawnPlans[team]) do expected=expected+entry.count end end
 W.SpawnCreepEntity=function() delivered=delivered+1;return {} end
 local ticks=0
 while #W.pendingBatches>0 and W.currentWave==number and ticks<100 do W:OnThink();ticks=ticks+1 end
 assert(delivered==expected and #W.pendingBatches==0,'timer/batch quantization skipped authored wave '..number)
end
`));

test('mandatory resolution waits for all delivered batches and emits each nonempty team-wave once', () => run(`
assert(type(W.RegisterActiveCreep)=='function','wave completion needs an authoritative registration path')
local events={};W.OnTeamWaveResolved=function(_,row) events[#events+1]=row end
W:StartWave(1);W:SpawnNextBatch()
local row=W.waveProgress[2][1]
assert(row.planned==20 and row.delivered>0 and not row.finished)
for _,unit in ipairs(created) do W:OnCreepRemoved(unit,2,'killed') end
W:ResolveCompletedWaves();assert(#events==0,'an empty gap between batches is not wave completion')
while #W.pendingBatches>0 do W:SpawnNextBatch() end
assert(row.finished and row.delivered==20)
for _,unit in ipairs(created) do W:OnCreepRemoved(unit,2,'killed') end
assert(row.active==0 and not row.resolved)
W:OnThink();assert(#events==1 and events[1]==row and row.resolved and row.killed==20)
W:OnThink();W:ResolveCompletedWaves();assert(#events==1,'no duplicate resolution or empty-team event')
assert(W:EnsureMatchConfig().waveResolutionVersion==require('waves/balance_config').WAVE_RESOLUTION_VERSION)
`));

test('normal-wave children extend completion without changing the scheduled delivery count', () => run(`
assert(type(W.RegisterActiveCreep)=='function')
local events={};W.OnTeamWaveResolved=function(_,row) events[#events+1]=row end
W:StartWave(1);W:SpawnNextBatch()
require('waves/special_creeps').SpawnMinions(created[1])
while #W.pendingBatches>0 do W:SpawnNextBatch() end
local row=W.waveProgress[2][1];local survivor
assert(row.planned==20 and row.delivered==20 and row.spawned==22 and row.active==22)
for _,unit in ipairs(created) do
 if unit.is_wave_child and not survivor then survivor=unit else W:OnCreepRemoved(unit,2,'killed') end
end
W:ResolveCompletedWaves();assert(#events==0 and row.active==1 and survivor.timedLife==20)
W:OnCreepRemoved(survivor,2,'killed');W:ResolveCompletedWaves()
assert(#events==1 and row.killed==22)
`));

test('an older wave resolves independently after the next wave has started and still has living hostiles', () => run(`
assert(type(W.RegisterActiveCreep)=='function')
local events={};W.OnTeamWaveResolved=function(_,row) events[#events+1]=row end
W:StartWave(1);while #W.pendingBatches>0 do W:SpawnNextBatch() end
local old=created[1]
for n=2,#created do W:OnCreepRemoved(created[n],2,'killed') end
W:StartWave(2);while #W.pendingBatches>0 do W:SpawnNextBatch() end
assert(W.currentWave==2 and W.waveProgress[2][2].active==22)
W:OnCreepRemoved(old,2,'killed');W:OnThink()
assert(#events==1 and events[1].wave==1 and W.currentWave==2 and W.state==W.STATE_ACTIVE)
assert(not W.waveProgress[2][2].resolved and W.waveProgress[2][2].active==22)
`));

test('pending dead handles cannot resolve a wave before their reward callback unregisters them', () => run(`
assert(type(W.RegisterActiveCreep)=='function')
local events={};W.OnTeamWaveResolved=function(_,row) events[#events+1]=row end
W:StartWave(1);while #W.pendingBatches>0 do W:SpawnNextBatch() end
local last=created[1]
for n=2,#created do W:OnCreepRemoved(created[n],2,'killed') end
last.dead=true;W:SyncNetTable();W:ResolveCompletedWaves()
assert(W:GetActiveCreepCount(2)==0 and #events==0 and W.waveProgress[2][1].active==1)
local payments=0
require('waves/rewards').OnKill=function(_,unit)
 assert(unit==last and W.waveProgress[2][1].active==1);payments=payments+1
end
function EntIndexToHScript() return last end
W:OnEntityKilled({entindex_killed=last:entindex()});W:OnEntityKilled({entindex_killed=last:entindex()})
W:ResolveCompletedWaves();assert(payments==1 and #events==1 and events[1].killed==20)
`));

test('nonterminal leaks count once as leaks while a terminal Life loss suppresses resolution effects', () => run(`
assert(type(W.RegisterActiveCreep)=='function')
local L=require('waves/life_core');local events={}
W.OnTeamWaveResolved=function(_,row) events[#events+1]=row end
W:StartWave(1);while #W.pendingBatches>0 do W:SpawnNextBatch() end
local last=created[1]
for n=2,#created do W:OnCreepRemoved(created[n],2,'killed') end
L:ProcessLeak(last,2);L:ProcessLeak(last,2);W:OnThink()
assert(#events==1 and events[1].leaked==1 and events[1].killed==19 and L:GetLife(2)==99 and shakes==1)
require('tests/lib/wave_fixture').Wave(W);W:StartWave(1);while #W.pendingBatches>0 do W:SpawnNextBatch() end
local active={};for _,unit in pairs(W.activeCreeps[2]) do active[#active+1]=unit end
for n=2,#active do W:OnCreepRemoved(active[n],2,'killed') end
L:SetLife(2,1);L:ProcessLeak(active[1],2)
assert(L.isGameOver and winner==3 and W:OnThink()==nil and #events==1,'no resolution callback after Life has ended the match')
`));

test('invalid-handle pruning and entity-index replacement release only the original counter registration', () => run(`
assert(type(W.RegisterActiveCreep)=='function')
W:StartWave(1);W:SpawnNextBatch()
local old=created[1];local id=old:entindex();local oldrow=W.waveProgress[2][1]
local original=oldrow.active
old.null=true;old.entindex=function() error('invalid handle must not be dereferenced for pruning') end
W:GetActiveCreepCount(2)
assert(oldrow.active==original-1 and oldrow.removed==1 and not W.creepWaveRows[2][id])
W:StartWave(2)
local fresh={waveNumber=2,IsNull=function() return false end,entindex=function() return id end}
assert(W:RegisterActiveCreep(fresh,2,true));assert(not W:RegisterActiveCreep(fresh,2,true))
local row=W.waveProgress[2][2];assert(row.delivered==1 and row.active==1)
old.null=false;old.entindex=function() return id end
assert(not W:OnCreepRemoved(old,2,'killed') and W.activeCreeps[2][id]==fresh and row.active==1)
assert(W:OnCreepRemoved(fresh,2,'removed') and row.active==0)
require('tests/lib/wave_fixture').Wave(W);assert(next(W.waveProgress[2])==nil and next(W.creepWaveRows[2])==nil)
`));

test('mandatory resolution survives disabled reporting and waits through pause and post-game gates', () => run(`
assert(type(W.RegisterActiveCreep)=='function')
local events={};W.OnTeamWaveResolved=function(_,row) events[#events+1]=row end
W:StartWave(1);Report.failed=true
while #W.pendingBatches>0 do W:SpawnNextBatch() end
for _,unit in ipairs(created) do W:OnCreepRemoved(unit,2,'killed') end
GameRules.paused=true;W:OnThink();W:ResolveCompletedWaves();assert(#events==0)
GameRules.paused=false;W:OnThink();assert(#events==1)
require('tests/lib/wave_fixture').Wave(W);W:StartWave(2);while #W.pendingBatches>0 do W:SpawnNextBatch() end
for _,unit in pairs(W.activeCreeps[2]) do W:OnCreepRemoved(unit,2,'killed') end
GameRules.state=DOTA_GAMERULES_STATE_POST_GAME
W:ResolveCompletedWaves()
assert(W:OnThink()==nil and #events==1)
`));

test('a blocked spawn cannot resolve a zero-active wave and observer failure cannot stop the wave thinker', () => run(`
assert(type(W.RegisterActiveCreep)=='function')
local attempts=0;W.OnTeamWaveResolved=function() attempts=attempts+1;error('observer failure') end
W:StartWave(1);failCreate=true;W:SpawnNextBatch();W:ResolveCompletedWaves()
assert(attempts==0 and not W.waveProgress[2][1].finished and W.waveProgress[2][1].active==0)
failCreate=false;while #W.pendingBatches>0 do W:SpawnNextBatch() end
for _,unit in ipairs(created) do W:OnCreepRemoved(unit,2,'killed') end
assert(W:OnThink()==W.THINK_INTERVAL and attempts==1 and W.waveProgress[2][1].resolved)
assert(W.waveProgress[2][1].notificationFailed)
W:OnThink();assert(attempts==1)
`));

test('null-handle pruning reconciles optional scheduled-wave reporting without native handle reads', () => run(`
W:StartWave(1);while #W.pendingBatches>0 do W:SpawnNextBatch() end
local last=created[1]
for n=2,#created do W:OnCreepRemoved(created[n],2,'killed') end
assert(Report.teams[2].waves[1].alive==1 and W.waveProgress[2][1].active==1)
last.null=true
last.entindex=function() error('deleted entity cannot supply an index') end
last.GetUnitName=function() error('deleted entity cannot supply its name') end
W:GetActiveCreepCount(2)
local row=Report.teams[2].waves[1]
assert(row.alive==0 and row.removed==1 and row.killed==19,'pruned hostile remains incorrectly alive in reporting')
assert(row.resolved_s>=0 and not Report.failed and W.waveProgress[2][1].active==0)
assert(W:EnsureMatchConfig().reportTrackingVersion==require('waves/balance_config').REPORT_TRACKING_VERSION)
W:GetActiveCreepCount(2);assert(row.removed==1,'repeated publication cannot double-count removal')
`));

test('a reused index in the other arena cannot be released by stale pruning in the first arena', () => run(`
W.GetActivePlayerCount=function() return 1 end
W:StartWave(1);W:SpawnNextBatch()
local old=created[1];local index=old:entindex();old.null=true
local fresh=CreateUnitByName('enfos_creep_soldier',Vector(0,0,0))
fresh.defendingTeam=3;fresh.waveNumber=1;fresh.entindex=function() return index end
W:RegisterActiveCreep(fresh,3,true);Report:Spawned(fresh)
local count=Report.teams[3].waves[1].alive
W:GetActiveCreepCount(2)
assert(Report.teams[3].waves[1].alive==count,'stale other-team entry consumed the replacement report slot')
assert(Report.teams[2].waves[1].removed==1 and not Report.failed)
assert(Report.liveUnits[index] and Report.liveUnits[index].row.team==3)
`));

test('a reporter cleanup failure cannot retain mandatory hostiles or stop wave completion', () => run(`
W:StartWave(1);while #W.pendingBatches>0 do W:SpawnNextBatch() end
local last=created[1]
for n=2,#created do W:OnCreepRemoved(created[n],2,'killed') end
Report.UpdateResolution=function() error('optional cleanup failure') end
last.null=true;W:GetActiveCreepCount(2)
assert(Report.failed and next(Report.liveUnits)==nil,'failed optional reporting must release its index snapshots')
local resolved=0;W.OnTeamWaveResolved=function() resolved=resolved+1 end
W:ResolveCompletedWaves()
assert(resolved==1 and W.waveProgress[2][1].active==0 and W:GetActiveCreepCount(2)==0)
`));

test('actual hostile null pruning releases a Boss record even when the deleted entity never runs its thinker', () => run(`
W:StartWave(5)
local unit=CreateUnitByName('fixture_native_boss',Vector(0,0,0))
unit.waveNumber=5;unit.defendingTeam=2;unit.isBoss=true;unit.nativeBossHero=true;unit.bossAbilityNames={}
unit.AddNewModifier=function() end
local index=unit:entindex()
assert(Boss:RegisterBoss(unit,'fixture_reward',5,1,2))
assert(W:RegisterActiveCreep(unit,2,true));Report:Spawned(unit)
unit.null=true;unit.entindex=function() error('deleted Boss index access') end
assert(W:GetActiveCreepCount(2)==0 and W.activeCreeps[2][index]==nil)
assert(Boss.activeBosses[index]==nil,'mandatory prune retained a dead Boss after its engine callback disappeared')
assert(Report.teams[2].waves[5].removed==1 and W.waveProgress[2][5].active==0)
W:GetActiveCreepCount(2);assert(Report.teams[2].waves[5].removed==1)
`));

test('pruning a stale Boss in one arena preserves a replacement Boss in the other arena', () => run(`
W.GetActivePlayerCount=function() return 1 end;W:StartWave(5)
local function boss(team,index)
 local unit=CreateUnitByName('fixture_native_boss',Vector(0,0,0))
 unit.waveNumber=5;unit.defendingTeam=team;unit.isBoss=true;unit.nativeBossHero=true;unit.bossAbilityNames={}
 unit.AddNewModifier=function() end
 if index then unit.entindex=function() return index end end
 assert(Boss:RegisterBoss(unit,'fixture_reward',5,1,team))
 assert(W:RegisterActiveCreep(unit,team,true));Report:Spawned(unit)
 return unit
end
local old=boss(2);local index=old:entindex();old.null=true
local fresh=boss(3,index)
W:GetActiveCreepCount(2)
assert(Boss.activeBosses[index]==fresh and W.activeCreeps[3][index]==fresh,'stale arena prune removed the new Boss')
assert(Report.teams[3].waves[5].alive==1 and not Report.failed)
assert(W:OnCreepRemoved(fresh,3,'removed') and Boss.activeBosses[index]==nil,'current Boss removal failed to release tracking')
`));
