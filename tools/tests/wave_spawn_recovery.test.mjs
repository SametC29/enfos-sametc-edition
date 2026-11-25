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
 function unit:GetTeamNumber() return 4 end
 function unit:ForceKill() self.dead=true end
 created[#created+1]=unit
 return unit
end
function ExecuteOrderFromTable() end
W:Init();Report:Init()
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('PASS spawn recovery')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '', result.stdout + result.stderr);
  assert.match(result.stdout, /PASS spawn recovery/);
}

test('accepted wave starts publish the authoritative Boon window once; duplicate or rejected starts cannot renew it', () => run(`
local B=require('boons/boon_manager');B:Init(W)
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
W:Init()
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
  W:Init();W:StartWave(number)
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
