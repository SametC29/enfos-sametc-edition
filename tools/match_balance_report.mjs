import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

// Consume only the versioned, anonymous metrics emitted by stats/match_report.lua.
export function parseCapture(text) {
  const matches = [];
  const issues = [];
  let current;
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    const payload = line.match(/\bENFOS_METRIC (.*)$/)?.[1];
    if (!payload) continue;
    const fields = {};
    try {
      for (const token of payload.trim().split(/\s+/)) {
        const pair = token.match(/^([A-Za-z][A-Za-z0-9_]*)=(.*)$/);
        if (!pair || Object.hasOwn(fields, pair[1])) throw new Error('Malformed or duplicate metric field');
        fields[pair[1]] = decodeURIComponent(pair[2]);
      }
      if (fields.schema !== '2') throw new Error('Unsupported metric schema');
      if (fields.event === 'match_start') {
        if (current) matches.push(current);
        current = {start: fields, waves: [], teams: [], complete: false, invalid: false};
      } else if (current && fields.event === 'wave_result') {
        const wave = Number(fields.wave);
        const team = Number(fields.team);
        if (!Number.isInteger(wave) || wave < 1 || wave > 60 || ![2, 3].includes(team)) throw new Error('Invalid wave identity');
        if (current.waves.some(row => row.team === fields.team && row.wave === fields.wave)) throw new Error('Duplicate wave result');
        current.waves.push(fields);
      } else if (current && fields.event === 'team_result') {
        if (!['2', '3'].includes(fields.team) || current.teams.some(row => row.team === fields.team)) throw new Error('Invalid or duplicate team result');
        current.teams.push(fields);
      } else if (current && fields.event === 'match_end') {
        current.end = fields;
        current.complete = !current.invalid && current.teams.length === 2;
        if (!current.complete) issues.push({line: index + 1, message: 'Incomplete or invalid match results'});
        matches.push(current);
        current = undefined;
      }
    } catch (error) {
      issues.push({line: index + 1, message: error.message});
      if (current) current.invalid = true;
    }
  }
  if (current) matches.push(current);
  return {matches, issues};
}

function number(row, key, minimum = 0) {
  const result = Number(row[key]);
  if (row[key] === undefined || row[key] === '' || !Number.isFinite(result) || result < minimum) throw new Error(`Invalid ${key}`);
  return result;
}

function median(values) {
  if (!values.length) return null;
  const ordered = [...values].sort((a, b) => a - b);
  const middle = Math.floor(ordered.length / 2);
  return ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2;
}

export function analyzeCaptures(captures) {
  const cohorts = new Map();
  const fingerprints = new Set();
  const issues = [];
  let complete = 0;
  let partial = 0;
  let duplicates = 0;
  for (const capture of captures) {
    const fingerprint = crypto.createHash('sha256').update(capture.text).digest('hex');
    if (fingerprints.has(fingerprint)) { duplicates++; continue; }
    fingerprints.add(fingerprint);
    const parsed = parseCapture(capture.text);
    issues.push(...parsed.issues.map(issue => ({capture: capture.name, ...issue})));
    for (const match of parsed.matches) {
      if (!match.complete) { partial++; continue; }
      try {
        if (!match.start.config_version || !match.start.config_difficulty) throw new Error('Missing balance snapshot identity');
        number(match.start, 'radiant_players');
        number(match.start, 'dire_players');
        number(match.end, 'duration_s');
        for (const team of match.teams) {
          number(team, 'players');
          number(team, 'first_ascended_s', -1);
          number(team, 'reached_wave');
          // Final summaries declare exactly which wave rows the server emitted.
          // A final marker alone cannot detect a lost whole console line.
          const waveIDs = match.waves.filter(row => row.team === team.team)
            .map(row => Number(row.wave)).sort((a, b) => a - b).join(',');
          if (team.wave_ids !== waveIDs) throw new Error(`Wave row manifest mismatch for team ${team.team}`);
        }
        for (const row of match.waves) {
          for (const key of ['players', 'planned', 'spawning_finished', 'spawned', 'killed', 'leaked', 'removed', 'alive', 'life_lost']) number(row, key);
          number(row, 'boss_kill_s', -1);
          if (Number(row.spawned) !== Number(row.killed) + Number(row.leaked) + Number(row.removed) + Number(row.alive)) throw new Error('Unit accounting mismatch');
        }
      } catch (error) {
        issues.push({capture: capture.name, message: error.message});
        partial++;
        continue;
      }
      complete++;
      const config = Object.fromEntries(Object.entries(match.start).filter(([key]) => key.startsWith('config_')).sort());
      for (const team of match.teams) {
        if (Number(team.players) === 0) continue;
        const identity = {config, radiant_players: Number(match.start.radiant_players),
          dire_players: Number(match.start.dire_players), team_players: Number(team.players)};
        const key = JSON.stringify(identity);
        if (!cohorts.has(key)) cohorts.set(key, {...identity, matches: new Set(), team_samples: 0, ascended: [], waves: new Map()});
        const cohort = cohorts.get(key);
        cohort.matches.add(complete);
        cohort.team_samples++;
        if (Number(team.first_ascended_s) >= 0) cohort.ascended.push(Number(team.first_ascended_s));
        for (const wave of match.waves.filter(row => row.team === team.team)) {
          const waveKey = `${wave.wave}/${wave.players}`;
          if (!cohort.waves.has(waveKey)) cohort.waves.set(waveKey, []);
          cohort.waves.get(waveKey).push(wave);
        }
      }
    }
  }
  return {
    schema_version: 2, complete_matches: complete, partial_matches: partial,
    duplicate_captures: duplicates, issues,
    cohorts: [...cohorts.values()].map(cohort => ({
      config: cohort.config, radiant_players: cohort.radiant_players, dire_players: cohort.dire_players,
      team_players: cohort.team_players, matches: cohort.matches.size, team_samples: cohort.team_samples,
      first_ascended_samples: cohort.ascended.length,
      teams_without_ascended: cohort.team_samples - cohort.ascended.length,
      median_first_ascended_s: median(cohort.ascended),
      waves: [...cohort.waves.values()].map(rows => {
        const sum = key => rows.reduce((total, row) => total + Number(row[key]), 0);
        const bossTimes = rows.filter(row => row.boss_name && Number(row.boss_kill_s) >= 0).map(row => Number(row.boss_kill_s));
        return {wave: Number(rows[0].wave), players: Number(rows[0].players), samples: rows.length,
          average_life_lost: sum('life_lost') / rows.length,
          samples_with_life_loss: rows.filter(row => Number(row.life_lost) > 0).length,
          spawned: sum('spawned'), killed: sum('killed'), leaked: sum('leaked'),
          unresolved_units: sum('alive'), removed_units: sum('removed'),
          unspawned_units: sum('planned') - sum('spawned'),
          completed_spawn_samples: rows.filter(row => row.spawning_finished === '1').length,
          boss_kills: bossTimes.length, median_boss_kill_s: median(bossTimes),
          boss_escapes: rows.filter(row => row.boss_name && Number(row.leaked) > 0).length};
      }).sort((a, b) => b.average_life_lost - a.average_life_lost || a.wave - b.wave),
    })),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error('Usage: node tools/match_balance_report.mjs <console-log> [<console-log> ...]');
    process.exitCode = 1;
  } else {
    const captures = files.map(file => ({name: path.basename(file), text: fs.readFileSync(file, 'utf8')}));
    console.log(JSON.stringify(analyzeCaptures(captures), null, 2));
  }
}
