import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';

test('match reporting handles delayed waves, final leaks, retries and transport failures', () => {
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', 'tests/match_report.lua'], {encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /PASS bounded wave history/);
  assert.match(result.stdout, /PASS report snapshot lifetime and invalid-handle cleanup/);
  assert.doesNotMatch(result.stderr, /stack traceback|assertion failed/);
});

test('normal wave entry points finish batches and retain final-deadline survivors until resolved', () => {
  const lua = `
dofile('tests/runtime_regressions.lua')
local report=require('stats/match_report')
local wave=require('waves/wave_manager')
local now=100
GameRules.GetGameTime=function() return now end
require('tests/lib/wave_fixture').Wave(wave)
report:Init()
wave:StartWave(1)
local entry=report.teams[2].waves[1]
assert(entry and entry.planned==20)
local original=wave.SpawnCreepEntity
wave.SpawnCreepEntity=function() return {} end
while #wave.pendingBatches>0 do wave:SpawnNextBatch() end
wave.SpawnCreepEntity=original
assert(entry.spawning_finished==1,'last batch must mark delivery as finished')
wave.currentWave=60
wave.pendingBatches={}
local survivor={IsNull=function() return false end,IsAlive=function() return true end,
    entindex=function() return 900 end}
wave.activeCreeps[2][900]=survivor
wave:StartWave(61)
assert(not report.finished,'final deadline must not end reporting while hostiles survive')
wave:OnCreepRemoved(survivor,2,'killed')
assert(report.finished and not report.failed,'last hostile must finalize the summary')
print('PASS production wave report hooks')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /PASS production wave report hooks/);
  assert.doesNotMatch(result.stderr, /stack traceback|assertion failed/);
});

test('summary rebuilds from net tables on reconnect and preserves close until explicitly reopened', () => {
  const panels = {};
  const callbacks = [];
  const data = {
    status: {ready: 1, winner: 3, result: 'elimination', duration_s: 142},
    team_2: {players: 1, reached_wave: 5, life_lost: 100, worst_wave: 5, first_ascended_s: -1, center: 100},
    team_3: {players: 0},
    '2_5': {wave: 5, life_lost: 100, center: 100, boss_name: 'npc_dota_hero_sven', boss_kill_s: -1, leaked: 1},
  };
  function panel(id = '') {
    return {id, classes: new Set(['Hidden']), children: [],
      AddClass(name) { this.classes.add(name); },
      RemoveClass(name) { this.classes.delete(name); },
      RemoveAndDeleteChildren() { this.children = []; }};
  }
  function $(id) { return panels[id] ??= panel(id); }
  $.Localize = key => key;
  $.CreatePanel = (_, parent, id) => { const result = panel(id); parent.children.push(result); return result; };
  $.Schedule = (_, callback) => callbacks.push(callback);
  let listener;
  const context = vm.createContext({$, CustomNetTables: {
    GetTableValue: (_, key) => data[key],
    SubscribeNetTableListener: (_, callback) => { listener = callback; },
  }});
  vm.runInContext(fs.readFileSync('content/panorama/scripts/custom_game/match_report.js', 'utf8'), context);
  callbacks.shift()();
  assert.equal($('#MatchReportTeams').children.length, 2);
  assert.equal($('#MatchReportDialog').classes.has('Hidden'), false);
  context.CloseMatchReport();
  listener();
  callbacks.shift()();
  assert.equal($('#MatchReportDialog').classes.has('Hidden'), true);
  context.OpenMatchReport();
  assert.equal($('#MatchReportDialog').classes.has('Hidden'), false);
  function allText(node) { return [node.text ?? '', ...node.children.flatMap(allText)]; }
  const text = allText($('#MatchReportTeams')).join('\n');
  assert.match(text, /enfos_report_escaped/);
  assert.match(text, /enfos_report_no_defenders/);
  assert.doesNotMatch(text, /undefined|NaN/);
});
