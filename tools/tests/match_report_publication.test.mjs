import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body, initialMode = 'ok') {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
local now,phase,paused,winner=100,10,false,nil
GameRules={GetGameTime=function() return now end,State_Get=function() return phase end,
 IsGamePaused=function() return paused end,SetGameWinner=function(_,team) winner=team end}
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_GAMERULES_STATE_POST_GAME=11
PlayerResource={GetTeam=function(_,id) return id==0 and 2 or 3 end}
local warnings,errors,views=0,0,0
local metrics,rows,writes={},{},{}
require('lib/log');Log.Info=function(_,scope,message)
 if scope=='match_report' and message:find('ENFOS_METRIC',1,true) then metrics[#metrics+1]=message end
end
Log.Warn=function(_,scope) if scope=='match_report' then warnings=warnings+1 end end
Log.Error=function() errors=errors+1 end
local mode=${JSON.stringify(initialMode)};local failKey=nil
local function copy(value)
 if type(value)~='table' then return value end
 local result={};for k,v in pairs(value) do result[k]=copy(v) end;return result
end
local function transport(_,name,key,value)
 if name~='match_report' then return true end
 local bad=failKey==nil or key==failKey
 writes[#writes+1]={key=key,value=copy(value),mode=mode}
 if bad and mode=='throw' then error('injected report transport failure') end
 if bad and mode=='false' then return false end
 rows[key]=copy(value)
 if bad and mode=='accept_throw' then error('injected error after native acceptance') end
 if mode=='legacy_nil' then return nil end
 return true
end
CustomNetTables={SetTableValue=transport}
function AddFOWViewer() views=views+1 end
function EmitGlobalSound() end
function ScreenShake() end
package.loaded['economy/economy_manager']={RetryPublications=function() return true end,RetryPendingCurrencyOperations=function()end,RetryPendingTomePurchases=function()end}
local B=require('boons/boon_manager');B:Init()
local Report=require('stats/match_report');Report:Init()
require('enfos_sametc')
local main=setmetatable({playerHeroes={}},{__index=EnfosSametC})
local function wave(number)
 Report:WaveStarted(number,{version='report-fixture',difficulty='normal'},
  {[2]=1,[3]=1},{[2]={{count=1}},[3]={{count=1}}})
end
local function unit(index,team,number)
 return {defendingTeam=team,waveNumber=number,laneName='left',
  entindex=function() return index end,IsNull=function() return false end}
end
local function pendingCount()
 local count=0;for _ in pairs(Report.pendingPublications or {}) do count=count+1 end;return count
end
local function metricCount(event)
 local count=0;for _,entry in ipairs(metrics) do
  if entry:find('event='..event..' ',1,true) then count=count+1 end
 end;return count
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('REPORT_PUBLICATION_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /REPORT_PUBLICATION_PASS/);
}

for (const failure of ['throw', 'false', 'accept_throw']) {
  test(`${failure}: report delivery cannot destroy final Life result or replay metrics on recovery`, () => lua(`
wave(1);local enemy=unit(41,2,1);Report:Spawned(enemy);Report:UnitRemoved(enemy,'killed')
Report:AscendedPurchased(0,'item_fixture');now=125;mode='${failure}'
local Life=require('waves/life_core');Life:Init();Life:ApplyDamage(2,100,'fixture')
assert(Life.isGameOver and winner==3 and Report.finished and not Report.failed,'optional delivery disabled collected report')
assert(Report.teams[2].waves[1].killed==1 and Report.teams[2].life_lost==100)
assert(Report.teams[2].ascended_count==1 and metricCount('match_end')==1)
assert(pendingCount()==5 and rows.status.ready==0)
local emitted=#metrics;phase=11
for i=1,5 do assert(main:OnThink()==0.25) end
assert(#metrics==emitted and views==0 and winner==3,'delivery retry replayed a result or gameplay')
mode='ok';assert(main:OnThink()==nil)
assert(pendingCount()==0 and rows.status.ready==1 and rows.status.result=='elimination')
assert(rows['2_1'].killed==1 and rows.team_2.life_lost==100 and rows.team_2.ascended_count==1)
assert(#metrics==emitted and errors==0 and warnings==4)
`));
}

test('a thrown initial ready=0 snapshot leaves collection active and only the latest final status is retried', () => lua(`
assert(Report.initialized and not Report.failed and pendingCount()==1)
wave(5);local boss=unit(51,3,5);boss.isBoss=true;boss.GetUnitName=function() return 'npc_dota_hero_sven' end
Report:Spawned(boss);now=112.5;Report:UnitRemoved(boss,'killed')
Report:Finish('completed',0);assert(not Report.failed and Report.finished and pendingCount()==5)
local emitted=#metrics;local before=#writes;mode='ok';phase=12
assert(main:OnThink()==nil and pendingCount()==0 and views==0)
assert(rows.status.ready==1 and rows.status.result=='completed' and rows['3_5'].boss_kill_s==12.5)
for i=before+1,#writes do if writes[i].key=='status' then assert(writes[i].value.ready==1) end end
assert(#metrics==emitted and errors==0)
`, 'throw'));

test('the ready marker waits for a rejected wave row and retires the existing post-game main callback after recovery', () => lua(`
wave(1);mode='false';failKey='2_1';Report:Finish('completed',0)
assert(not Report.failed and pendingCount()==2 and rows.status.ready==0)
assert(rows['3_1'] and rows.team_2 and rows.team_3 and not rows['2_1'])
phase=11;local emitted=#metrics
for i=1,10 do assert(main:OnThink()==0.25 and rows.status.ready==0) end
assert(warnings==1 and views==0 and #metrics==emitted)
mode='ok';local before=#writes;assert(main:OnThink()==nil)
assert(writes[before+1].key=='2_1' and writes[#writes].key=='status' and rows.status.ready==1)
assert(#metrics==emitted and pendingCount()==0)
`));

test('missing report API or method can recover the frozen snapshot through the existing main update', () => lua(`
wave(1);CustomNetTables=nil;Report:Finish('completed',0)
assert(Report.finished and not Report.failed and pendingCount()==5)
phase=11;assert(main:OnThink()==0.25)
CustomNetTables={};assert(main:OnThink()==0.25)
CustomNetTables.SetTableValue=transport;assert(main:OnThink()==nil and rows.status.ready==1)
assert(pendingCount()==0 and views==0 and errors==0)
`));

test('only the bounded 120 wave rows, two summaries and latest status can remain pending', () => lua(`
for number=1,60 do wave(number) end
mode='false';Report:Finish('completed',0)
assert(not Report.failed and pendingCount()==123 and warnings==122)
for i=1,1000 do
 assert(not Report:Publish('2_'..(60+i),{}));assert(not Report:Publish('2_01',{}))
 assert(not Report:Publish('team_'..(3+i),{}))
end
assert(pendingCount()==123 and warnings==122)
local emitted=#metrics;phase=11;assert(main:OnThink()==0.25 and pendingCount()==123 and warnings==122)
mode='ok';assert(main:OnThink()==nil and pendingCount()==0 and rows.status.ready==1)
assert(rows.team_2.reached_wave==60 and rows['3_60'].wave==60 and #metrics==emitted)
`));

test('a report logic failure still stops only optional reporting and does not keep the main timer alive', () => lua(`
wave(1);local enemy=unit(41,2,1);Report:Spawned(enemy)
mode='false';Report:Publish('status',{ready=0,schema=2})
Report.UpdateResolution=function() error('injected non-transport logic failure') end
Report:UnitRemoved(enemy,'killed')
assert(Report.failed and next(Report.liveUnits)==nil and pendingCount()==0 and errors==1)
phase=11;assert(main:OnThink()==nil and views==0 and rows.status.ready==0)
`));

test('healthy and legacy nil delivery produce no retry traffic, preserve schema2 and do not replay Finish', () => lua(`
wave(1);mode='legacy_nil';Report:Finish('completed',0)
assert(not Report.failed and pendingCount()==0 and rows.status.ready==1 and rows.status.schema==2)
local count,emitted=#writes,#metrics;Report:Finish('elimination',3)
for i=1,10 do assert(main:OnThink()==0.25) end
assert(#writes==count and #metrics==emitted and rows.status.result=='completed')
assert(rows.team_2.wave_ids=='1' and rows.team_3.wave_ids=='1')
phase=11;assert(main:OnThink()==nil and warnings==0 and errors==0)
`));

test('rejection of only the final ready marker retries only that marker after all rows arrive', () => lua(`
wave(1);mode='false';failKey='status';Report:Finish('completed',0)
assert(not Report.failed and pendingCount()==1 and rows.status.ready==0)
assert(rows['2_1'] and rows['3_1'] and rows.team_2 and rows.team_3)
phase=11;local emitted=#metrics;local before=#writes
assert(main:OnThink()==0.25 and #writes==before+1 and warnings==1)
mode='ok';assert(main:OnThink()==nil and #writes==before+2 and rows.status.ready==1)
assert(writes[#writes].key=='status' and #metrics==emitted and pendingCount()==0)
`));

test('an unexpected retry implementation error disables only optional reporting instead of aborting the main callback', () => lua(`
wave(1);mode='false';Report:Finish('completed',0);assert(pendingCount()==5)
Report.Publish=function() error('injected non-transport retry failure') end
phase=11;assert(main:OnThink()==nil)
assert(Report.failed and pendingCount()==0 and next(Report.liveUnits)==nil and errors==1 and views==0)
assert(main:OnThink()==nil and errors==1)
`));

test('the snapshot identifies publication recovery while the established report schema stays2', () => lua(`
local config=require('waves/balance_config').Snapshot('normal',1,1)
assert(type(Report.PUBLICATION_VERSION)=='string' and config.matchReportPublicationVersion==Report.PUBLICATION_VERSION)
assert(Report.SCHEMA_VERSION==2 and rows.status.schema==2)
`));

for (const terminal of [11, 12]) {
  test(`native phase ${terminal} finalizes once before retry when the state-change event is late`, () => lua(`
wave(1);local enemy=unit(41,2,1);Report:Spawned(enemy);Report:UnitRemoved(enemy,'killed')
now=125;phase=${terminal};paused=true;mode='false';failKey='2_1'
assert(main:OnThink()==0.25,'main callback retired before finalizing the late report')
assert(Report.finished and not Report.failed and pendingCount()==2 and metricCount('match_end')==1)
assert(rows.status.ready==0 and views==0)
local emitted=#metrics;mode='ok';assert(main:OnThink()==nil)
assert(rows.status.ready==1 and rows.status.result=='ended' and rows.status.winner==0)
assert(rows['2_1'].killed==1 and rows.status.duration_s==25)
main:OnGameRulesStateChange();assert(#metrics==emitted and pendingCount()==0)
`));
}
