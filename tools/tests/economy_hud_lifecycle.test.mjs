import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function runtime(file, localId = 0) {
  const nodes = new Map(), timers = [], sent = [], subscriptions = {};
  const state = {localId, teams: {0: 2, 1: 2, 2: 3}, names: {0: 'Owner', 1: 'Ally', 2: 'Opponent'},
    players: [0, 1, 2], teamReads: 0, economy: {'0': {lumber: 13, lumber_bonus: 3, lumber_convertible: 10}}};
  let rebuilds = 0;
  function panel(type, parent, id) {
    const p = {id, type, text: '', classes: new Set(), children: [], handlers: {},
      AddClass(c) { this.classes.add(c); }, SetHasClass(c, yes) { yes ? this.classes.add(c) : this.classes.delete(c); },
      RemoveAndDeleteChildren() {
        rebuilds++;
        function retire(n) { for (const child of n.children) retire(child); if (n.id) nodes.delete(n.id); n.retired = true; }
        for (const child of this.children) retire(child);
        this.children = [];
      }, SetPanelEvent(event, fn) { this.handlers[event] = fn; }
    };
    if (id) nodes.set(id, p);
    if (parent) parent.children.push(p);
    return p;
  }
  const $ = selector => nodes.get(selector.slice(1)) || panel('Panel', null, selector.slice(1));
  Object.assign($, {Localize: key => key, CreatePanel: panel,
    Schedule: (seconds, fn) => { timers.push({seconds, fn}); return timers.length; }});
  const ctx = vm.createContext({$, Players: {GetLocalPlayer: () => state.localId,
    GetTeam: id => state.teams[id] || 0, GetPlayerName: id => state.names[id] || ''},
    Game: {GetPlayerIDsOnTeam: team => { state.teamReads++; return state.players.filter(id => state.teams[id] === team); }},
    CustomNetTables: {GetTableValue: (table, key) => table === 'economy_state' ? state.economy[key] : null,
      SubscribeNetTableListener: (table, fn) => { subscriptions[table] = fn; }},
    GameEvents: {SendCustomGameEventToServer: (event, data) => sent.push({event, data})}});
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, {filename: file});
  function tick() {
    assert.equal(timers.length, 1, 'one refresh callback must remain scheduled');
    const t = timers.shift(); assert.equal(t.seconds, 1); t.fn();
  }
  return {state, nodes, sent, timers, ctx, subscriptions, tick, rebuilds: () => rebuilds,
    open: () => ctx.ToggleEconomyPanel(), rows: () => $('#TeammateList').children};
}

for (const dir of ['content', 'game']) {
  const file = `${dir}/panorama/scripts/custom_game/economy.js`;
  test(`${dir}: opening after the initial callback uses the latest team and recipient`, () => {
    const r = runtime(file);
    r.state.teams[0] = 0; r.tick(); // Original one-shot runs before team data is available.
    r.state.teams[0] = 2; r.open();
    assert.deepEqual(r.rows().map(p => p.id), ['TeammateRow_1']);
    r.rows()[0].children.find(p => p.type === 'Button').handlers.onactivate();
    assert.equal(r.sent[0].event, 'enfos_transfer_gold');
    assert.equal(r.sent[0].data.recipient_id, 1); assert.equal(r.sent[0].data.amount, 500);
  });

  test(`${dir}: an open panel tracks joining/leaving teammates and routes each button exactly once`, () => {
    const r = runtime(file); r.tick(); r.open();
    assert.deepEqual(r.rows().map(p => p.id), ['TeammateRow_1']);
    r.state.players.push(3); r.state.teams[3] = 2; r.state.names[3] = 'Late Ally';
    r.tick();
    assert.deepEqual(r.rows().map(p => p.id), ['TeammateRow_1', 'TeammateRow_3']);
    r.state.teams[1] = 3; r.tick();
    assert.deepEqual(r.rows().map(p => p.id), ['TeammateRow_3']);
    assert.equal(r.sent.length, 0, 'refreshing must never transfer resources');
    const buttons = r.rows()[0].children.filter(p => p.type === 'Button');
    buttons[0].handlers.onactivate(); buttons[1].handlers.onactivate();
    assert.equal(r.sent.length, 2);
    assert.deepEqual(r.sent.map(x => [x.event, x.data.recipient_id, x.data.amount]),
      [['enfos_transfer_gold', 3, 500], ['enfos_transfer_lumber', 3, 10]]);
  });

  test(`${dir}: unchanged snapshots retain panels and focus; names refresh only on change`, () => {
    const r = runtime(file); r.tick(); r.open();
    const row = r.rows()[0], built = r.rebuilds();
    for (let n = 0; n < 64; n++) r.tick();
    assert.equal(r.rows()[0], row); assert.equal(r.rebuilds(), built);
    assert.equal(r.timers.length, 1);
    r.state.players.reverse(); r.tick();
    assert.equal(r.rows()[0], row, 'engine enumeration order alone must not rebuild rows');
    r.state.names[1] = 'Updated Ally'; r.tick();
    assert.equal(r.rows()[0].children[0].text, 'Updated Ally');
    assert.equal(r.rebuilds(), built + 1);
  });

  test(`${dir}: a closed panel stops team scans and reopening refreshes before interaction`, () => {
    const r = runtime(file); r.open();
    const row = r.rows()[0];
    r.open(); // Close; timer remains one, without traversing teams or rebuilding rows.
    const reads = r.state.teamReads;
    r.state.names[1] = 'Changed while closed';
    for (let n = 0; n < 16; n++) r.tick();
    assert.equal(r.state.teamReads, reads); assert.equal(r.rows()[0], row);
    r.open();
    assert.equal(r.rows()[0].children[0].text, 'Changed while closed');
    assert.equal(r.timers.length, 1);
    assert.equal(r.sent.length, 0);
  });

  test(`${dir}: switching teams and spectator transitions clear stale transfer recipients`, () => {
    const r = runtime(file); r.tick(); r.open();
    r.state.teams[0] = 3; r.tick();
    assert.deepEqual(r.rows().map(p => p.id), ['TeammateRow_2']);
    r.state.teams[0] = 1; r.state.teams[3] = 1; r.state.players.push(3); r.tick();
    assert.equal(r.rows().length, 0, 'spectators are not transfer recipients');
    r.state.localId = -1; r.tick(); assert.equal(r.rows().length, 0);
    r.state.localId = 0; r.state.teams[0] = 2; r.tick();
    assert.deepEqual(r.rows().map(p => p.id), ['TeammateRow_1']);
  });

  test(`${dir}: late local identity restores an existing economy snapshot without another server event`, () => {
    const r = runtime(file, -1);
    r.subscriptions.economy_state('economy_state', '0', r.state.economy[0]);
    r.state.localId = 0; r.tick();
    assert.equal(r.nodes.get('LumberAmount')?.text, '13');
    r.open();
    r.state.economy[0] = {...r.state.economy[0], lumber: 25, lumber_bonus: 0}; r.tick();
    assert.equal(r.nodes.get('LumberAmount').text, '25');
    assert(r.nodes.get('BonusLumberLabel').classes.has('Hidden'));
    assert.equal(r.sent.length, 0, 'snapshot recovery has no server mutation');
  });
}
