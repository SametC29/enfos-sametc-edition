import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';

function runtime(file) {
  const nodes = new Map(), scheduled = [], sent = [];
  const state = {now: 100, localId: 0, team: 2, tables: {}};
  const tokens = JSON.parse(fs.readFileSync('localization/english.json', 'utf8')).Tokens;
  const $ = selector => {
    const id = selector.slice(1);
    if (!nodes.has(id)) nodes.set(id, {id, text: id === 'TimerNumber' ? '10s' : '', style: {}, classes: new Set(),
      SetHasClass(c, on) { on ? this.classes.add(c) : this.classes.delete(c); },
      AddClass(c) { this.classes.add(c); }, RemoveClass(c) { this.classes.delete(c); }});
    return nodes.get(id);
  };
  Object.assign($, {Localize: key => tokens[key.slice(1)] ?? key,
    Schedule: (delay, fn) => { scheduled.push({delay, fn}); return scheduled.length; }});
  const ctx = vm.createContext({$, Players: {GetLocalPlayer: () => state.localId, GetTeam: () => state.team},
    Game: {GetGameTime: () => state.now}, CustomNetTables: {
      SubscribeNetTableListener() {}, GetTableValue: (_, key) => state.tables[key]
    }, GameEvents: {SendCustomGameEventToServer: (event, data) => sent.push({event, data})}});
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, {filename: file});
  const snapshot = (extra = {}) => ({stacks: {}, active_vote: {wave: 5, started_at: 100, expires_at: 110,
    card1_id: 'mana_spring', card1_category: 'spellbringer', card1_max_stacks: 3, card1_unique: 0,
    card2_id: 'blood_pact', card2_category: 'pact', card2_max_stacks: 1, card2_unique: 1, votes: {}, ...extra}});
  function update(data, team = state.team) {
    state.tables['team_' + team] = data;
    ctx.OnBoonStateChanged('boon_state', 'team_' + team, data);
  }
  function tick() {
    assert.equal(scheduled.length, 1, 'only one HUD refresh callback is retained');
    scheduled.shift().fn();
  }
  return {state, nodes, sent, scheduled, ctx, snapshot, update, tick, tokens};
}

test('server publishes actual start/deadline/category/cap/unique metadata for all authored Boons and Pacts', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
local published={}
GameRules={GetGameTime=function() return 100 end,GetGameModeEntity=function() return {SetContextThink=function() end} end}
CustomNetTables={SetTableValue=function(_,_,key,data) published[key]=data end}
CustomGameEventManager={RegisterListener=function() end}
local B=require('boons/boon_manager');B:Init()
for index,def in ipairs(B.DEFINITIONS) do
 local other=B.DEFINITIONS[index%#B.DEFINITIONS+1]
 B.GenerateTwoCandidates=function() return def,other end
 assert(B:OpenVote(2,25))
 local vote=published.team_2.active_vote
 assert(vote.started_at==100 and vote.expires_at==110,'server clock origin and duration must be published')
 for card,expected in ipairs({def,other}) do
  local key='card'..card
  assert(vote[key..'_id']==expected.id)
  assert(vote[key..'_category']==expected.category)
  assert(vote[key..'_max_stacks']==(expected.maxStacks or (expected.isUnique and 1 or B.DEFAULT_MAX_STACKS)))
  assert(vote[key..'_unique']==(expected.isUnique and 1 or 0))
 end
end
print('Boon HUD server metadata passed')
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.equal(r.stderr, '');
  assert.match(r.stdout, /Boon HUD server metadata passed/);
});

for (const dir of ['content', 'game']) {
  const file = `${dir}/panorama/scripts/custom_game/boon_vote.js`;
  test(`${dir}: timer follows the server deadline, expires input and awaits the authoritative result`, () => {
    const r = runtime(file); r.update(r.snapshot());
    assert.equal(r.nodes.get('TimerNumber').text, '10s');
    assert.equal(r.nodes.get('TimerBar').style.width, '100%');
    r.state.now = 104; r.tick();
    assert.equal(r.nodes.get('TimerNumber').text, '6s'); assert.equal(r.nodes.get('TimerBar').style.width, '60%');
    r.ctx.VoteForCard(2); assert.equal(r.sent.length, 1); assert.equal(r.sent[0].data.vote_wave, 5);
    r.state.now = 110; r.tick();
    assert.equal(r.nodes.get('TimerNumber').text, '0s'); assert.equal(r.nodes.get('TimerBar').style.width, '0%');
    assert.equal(r.nodes.get('VoteBtn1').enabled, false); assert.equal(r.nodes.get('VoteBtn2').enabled, false);
    r.ctx.VoteForCard(1); assert.equal(r.sent.length, 1, 'expired card activation cannot submit');
    assert(!r.nodes.get('BoonVoteDialog').classes.has('Hidden'), 'the client never invents a winner/result');
    r.update({}); assert(r.nodes.get('BoonVoteDialog').classes.has('Hidden'));
  });

  test(`${dir}: repeated snapshots and queued rewards retain one timer and use the newest duration`, () => {
    const r = runtime(file); r.update(r.snapshot());
    for (let n = 0; n < 40; n++) r.update(r.snapshot({votes: {'0': 1}}));
    assert.equal(r.scheduled.length, 1);
    r.state.now = 109;
    r.update(r.snapshot({wave: 10, started_at: 109, expires_at: 129, votes: {}}));
    r.state.now = 110; r.tick();
    assert.equal(r.nodes.get('TimerNumber').text, '19s'); assert.equal(r.nodes.get('TimerBar').style.width, '95%');
    r.ctx.VoteForCard(2); assert.equal(r.sent.at(-1).data.vote_wave, 10);
    r.update({}); r.tick(); assert(r.nodes.get('BoonVoteDialog').classes.has('Hidden'));
    assert.equal(r.nodes.get('TimerNumber').text, ''); assert.equal(r.scheduled.length, 1);
  });

  test(`${dir}: a frozen game clock freezes the displayed vote countdown`, () => {
    const r = runtime(file); r.update(r.snapshot()); r.state.now = 105;
    for (let n = 0; n < 12; n++) r.tick();
    assert.equal(r.nodes.get('TimerNumber').text, '5s'); assert.equal(r.nodes.get('TimerBar').style.width, '50%');
    r.state.now = 106.25; r.tick(); assert.equal(r.nodes.get('TimerNumber').text, '4s');
    assert.equal(r.nodes.get('TimerBar').style.width, '37.5%');
  });

  test(`${dir}: card category, stack limit and risk/unique badge follow published metadata`, () => {
    const r = runtime(file); r.update(r.snapshot());
    assert.equal(r.nodes.get('Card1Category').text, r.tokens.enfos_boon_spellbringer);
    assert.equal(r.nodes.get('Card2Category').text, r.tokens.enfos_boon_pact);
    assert.match(r.nodes.get('Card1Stacks').text, /0 \/ 3$/); assert.match(r.nodes.get('Card2Stacks').text, /0 \/ 1$/);
    assert(r.nodes.get('Card1Tag').classes.has('Hidden'));
    assert(!r.nodes.get('Card2Tag').classes.has('Hidden'));
    assert.equal(r.nodes.get('Card2Tag').text, r.tokens.enfos_boon_pact_tag);
    r.update(r.snapshot({card2_id: 'second_wind', card2_category: 'defensive', card2_unique: 0, card2_max_stacks: 3}));
    assert(r.nodes.get('Card2Tag').classes.has('Hidden'));
    r.update(r.snapshot({card1_id: 'tome_knowledge', card1_category: 'economy', card1_unique: 1, card1_max_stacks: 1}));
    assert.equal(r.nodes.get('Card1Tag').text, r.tokens.enfos_boon_unique_tag);
  });

  test(`${dir}: late player/team identity recovers an existing vote without another network write`, () => {
    const r = runtime(file); r.state.localId = -1; r.state.team = 0; r.tick();
    r.state.tables.team_2 = r.snapshot(); r.state.localId = 0; r.state.team = 2; r.tick();
    assert(!r.nodes.get('BoonVoteDialog').classes.has('Hidden'));
    r.state.team = 3; r.ctx.VoteForCard(1);
    assert.equal(r.sent.length, 0, 'a team change cannot submit the previous team card before the next refresh');
    r.tick(); assert(r.nodes.get('BoonVoteDialog').classes.has('Hidden'));
    r.state.tables.team_2 = r.snapshot({votes: {'0': 2}}); r.state.team = 2; r.tick();
    assert(r.nodes.get('VoteBtn2').classes.has('Selected'));
    assert.equal(r.sent.length, 0);
  });
}

test('all six category labels and clock suffix exist in four locales and twelve generated mirrors', () => {
  const keys = ['offensive', 'defensive', 'utility', 'economy', 'spellbringer', 'pact'].map(c => 'enfos_boon_' + c);
  keys.push('enfos_seconds_short');
  for (const locale of ['english', 'turkish', 'russian', 'schinese']) {
    const tokens = JSON.parse(fs.readFileSync(`localization/${locale}.json`, 'utf8')).Tokens;
    for (const folder of ['game/resource', 'game/panorama/localization', 'content/panorama/localization']) {
      const generated = parseKV(fs.readFileSync(`${folder}/addon_${locale}.txt`, 'utf8')).lang.Tokens;
      for (const key of keys) { assert(tokens[key]?.trim(), locale + '/' + key); assert.equal(generated[key], tokens[key]); }
    }
  }
});
