import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {analyzeCaptures} from '../match_balance_report.mjs';

function metric(event, fields) {
  return '[100.0] [INFO][match_report] ENFOS_METRIC ' +
    Object.entries({schema: 1, event, ...fields}).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join(' ');
}
function capture({version = 'balance-1', players = 1, boss = 15, ascended = 90, life = 5, complete = true} = {}) {
  const lines = [metric('match_start', {config_version: version, config_difficulty: 'normal',
    config_heroPowerVersion: 'power-1', radiant_players: players, dire_players: 0})];
  lines.push(metric('wave_result', {team: 2, wave: 5, players, planned: 1, spawning_finished: 1,
    spawned: 1, killed: 1, leaked: 0, alive: 0, removed: 0, life_lost: life,
    boss_name: 'npc_dota_hero_sven', boss_kill_s: boss}));
  lines.push(metric('team_result', {team: 2, players, first_ascended_s: ascended, reached_wave: 5}));
  lines.push(metric('team_result', {team: 3, players: 0, first_ascended_s: -1, reached_wave: 0}));
  if (complete) lines.push(metric('match_end', {duration_s: 200}));
  return lines.join('\n');
}

test('balance evidence keeps versions and player counts separate and excludes partial and duplicate captures', () => {
  const text = capture();
  const report = analyzeCaptures([
    {name: 'first', text}, {name: 'copy', text},
    {name: 'second', text: capture({boss: 25, ascended: -1, life: 9})},
    {name: 'version', text: capture({version: 'balance-2'})},
    {name: 'party', text: capture({players: 2})},
    {name: 'partial', text: capture({complete: false})},
  ]);
  assert.equal(report.complete_matches, 4);
  assert.equal(report.partial_matches, 1);
  assert.equal(report.duplicate_captures, 1);
  assert.equal(report.cohorts.length, 3);
  const cohort = report.cohorts[0];
  assert.equal(cohort.team_samples, 2);
  assert.equal(cohort.matches, 2);
  assert.equal(cohort.median_first_ascended_s, 90);
  assert.equal(cohort.teams_without_ascended, 1);
  assert.equal(cohort.waves[0].median_boss_kill_s, 20);
  assert.equal(cohort.waves[0].average_life_lost, 7);
});

test('missing measurements, malformed encoding and incompatible schemas cannot become balance samples', () => {
  for (const text of [capture().replace('boss_kill_s=15', 'boss_kill_s=NaN'),
    capture().replace('boss_kill_s=15', 'boss_kill_s='),
    capture().replace('boss_kill_s=15', 'boss_kill_s=%GG'),
    capture().replace('event=wave_result', 'event=wave_result schema=2')]) {
    const report = analyzeCaptures([{name: 'corrupt', text}]);
    assert.equal(report.complete_matches, 0);
    assert.ok(report.issues.length > 0);
  }
});

test('empty input produces no inferred measurements or balance recommendations', () => {
  const report = analyzeCaptures([{name: 'old', text: 'ordinary legacy console output'}]);
  assert.equal(report.complete_matches, 0);
  assert.deepEqual(report.cohorts, []);
});

test('real Lua reporter output feeds the analyzer across the full bounded wave inventory', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
local now=10
GameRules={GetGameTime=function() return now end}
CustomNetTables={SetTableValue=function() end}
local report=require('stats/match_report')
report:Init()
local config={version='real-lua',difficulty='normal',heroPowerVersion='power-1'}
for wave=1,60 do
    now=wave*10
    report:WaveStarted(wave,config,{[2]=1,[3]=0},{[2]={{count=1}}})
    local unit={defendingTeam=2,waveNumber=wave,isBoss=wave%5==0,
        GetUnitName=function() return 'npc_dota_hero_sven' end}
    report:Spawned(unit)
    report:SpawningFinished(wave)
    now=now+2.5
    report:UnitRemoved(unit,'killed')
end
report:Finish('completed',0)
assert(not report.failed)
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const report = analyzeCaptures([{name: 'synthetic-lua-test', text: result.stdout}]);
  assert.deepEqual(report.issues, []);
  assert.equal(report.complete_matches, 1);
  assert.equal(report.cohorts[0].waves.length, 60);
  assert.equal(report.cohorts[0].waves.filter(wave => wave.boss_kills === 1).length, 12);
  assert.equal(report.cohorts[0].waves.find(wave => wave.wave === 60).median_boss_kill_s, 2.5);
});
