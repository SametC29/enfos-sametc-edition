import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';

function runtime(file, localId = 0, tokens = null) {
  const nodes = new Map(), timers = [], sent = [], errors = [], subscriptions = {};
  const state = {localId, teams: {0: 2, 1: 2, 2: 3}, names: {0: 'Owner', 1: 'Ally', 2: 'Opponent'},
    players: [0, 1, 2], teamReads: 0, economy: {'0': {lumber: 13, lumber_bonus: 3, lumber_convertible: 10}}};
  let rebuilds = 0;
  function panel(type, parent, id) {
    const p = {id, type, text: '', classes: new Set(), children: [], handlers: {},
      AddClass(c) { this.classes.add(c); }, SetHasClass(c, yes) { yes ? this.classes.add(c) : this.classes.delete(c); },
      SetMaxChars(n) { this.maxChars = n; }, RaiseChangeEvents(on) { this.changeEvents = on; },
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
  Object.assign($, {Localize: key => tokens?.[key.slice(1)] ?? key, CreatePanel: panel,
    Schedule: (seconds, fn) => { timers.push({seconds, fn}); return timers.length; }});
  const ctx = vm.createContext({$, Players: {GetLocalPlayer: () => state.localId,
    GetTeam: id => state.teams[id] || 0, GetPlayerName: id => state.names[id] || ''},
    Game: {GetPlayerIDsOnTeam: team => { state.teamReads++; return state.players.filter(id => state.teams[id] === team); }},
    CustomNetTables: {GetTableValue: (table, key) => table === 'economy_state' ? state.economy[key] : null,
      SubscribeNetTableListener: (table, fn) => { subscriptions[table] = fn; }},
    GameEvents: {SendCustomGameEventToServer: (event, data) => sent.push({event, data}),
      SendEventClientSide: (event, data) => errors.push({event, data})}});
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, {filename: file});
  function tick() {
    assert.equal(timers.length, 1, 'one refresh callback must remain scheduled');
    const t = timers.shift(); assert.equal(t.seconds, 1); t.fn();
  }
  function descendants(p) { return p.children.flatMap(child => [child, ...descendants(child)]); }
  return {state, nodes, sent, errors, timers, ctx, subscriptions, tick, rebuilds: () => rebuilds,
    buttons: row => descendants(row).filter(p => p.type === 'Button' && !p.classes.has('CustomTransferBtn')),
    name: row => descendants(row).find(p => p.classes.has('TeammateName')).text,
    open: () => ctx.ToggleEconomyPanel(), rows: () => $('#TeammateList').children};
}

for(const dir of ['content','game'])test(`${dir}: authoritative pending Tome state disables requests until the final row clears it`,()=>{
  const r=runtime(`${dir}/panorama/scripts/custom_game/economy.js`);
  r.state.economy['0'].tome_pending=1;r.ctx.RefreshEconomyState();
  for(const id of ['BuyStrTomeBtn','BuyAgiTomeBtn','BuyIntTomeBtn'])assert.equal(r.nodes.get(id).enabled,false);
  assert.equal(r.nodes.get('TomePendingLabel').classes.has('Hidden'),false);
  r.ctx.BuyTome('str');assert.equal(r.sent.length,0);
  r.state.economy['0'].tome_pending=0;r.ctx.RefreshEconomyState();
  for(const id of ['BuyStrTomeBtn','BuyAgiTomeBtn','BuyIntTomeBtn'])assert.equal(r.nodes.get(id).enabled,true);
  assert.equal(r.nodes.get('TomePendingLabel').classes.has('Hidden'),true);
  r.ctx.BuyTome('str');assert.equal(r.sent.length,1);
});

for(const dir of ['content','game'])test(`${dir}: currency pending gates conversions, Gold and Tomes while ordinary Lumber and recipient controls remain available`,()=>{
  const r=runtime(`${dir}/panorama/scripts/custom_game/economy.js`);
  r.open();
  r.state.economy['0'].currency_pending=1;r.ctx.RefreshEconomyState();
  for(const id of ['ConvertGoldBtn','ConvertLumberBtn','BuyStrTomeBtn'])assert.equal(r.nodes.get(id).enabled,false);
  assert.equal(r.nodes.get('CurrencyPendingLabel').classes.has('Hidden'),false);
  assert.equal(r.nodes.get('TomePendingLabel').classes.has('Hidden'),true);
  r.ctx.ConvertGoldToLumber(1000);r.ctx.ConvertLumberToGold(10);r.ctx.TransferGold(1,100);r.ctx.BuyTome('str');
  assert.equal(r.sent.length,0);
  assert.equal(r.buttons(r.rows()[0])[0].enabled,false);
  assert.equal(r.nodes.get('CustomGold_1').enabled,false);
  r.ctx.TransferLumber(1,10);assert.equal(r.sent.length,1);
  r.state.players.push(3);r.state.teams[3]=2;r.tick();
  assert.equal(r.nodes.get('CustomGold_3').enabled,false,'new roster row must inherit pending state');
  r.state.economy['0'].currency_pending=0;r.ctx.RefreshEconomyState();
  assert.equal(r.nodes.get('CurrencyPendingLabel').classes.has('Hidden'),true);
  for(const id of ['ConvertGoldBtn','ConvertLumberBtn','BuyStrTomeBtn','CustomGold_1','CustomGold_3'])assert.equal(r.nodes.get(id).enabled,true);
  r.ctx.TransferGold(1,100);assert.equal(r.sent.length,2);
  const xml=fs.readFileSync(`${dir}/panorama/layout/custom_game/economy.xml`,'utf8');
  for(const id of ['CurrencyPendingLabel','ConvertGoldBtn','ConvertLumberBtn'])assert.match(xml,new RegExp(`id="${id}"`));
  for(const lang of ['english','turkish','russian','schinese']){
    const data=JSON.parse(fs.readFileSync(`localization/${lang}.json`,'utf8'));
    assert.ok(data.Tokens.enfos_economy_currency_pending);
  }
});

for (const dir of ['content', 'game']) {
  const file = `${dir}/panorama/scripts/custom_game/economy.js`;
  test(`${dir}: opening after the initial callback uses the latest team and recipient`, () => {
    const r = runtime(file);
    r.state.teams[0] = 0; r.tick(); // Original one-shot runs before team data is available.
    r.state.teams[0] = 2; r.open();
    assert.deepEqual(r.rows().map(p => p.id), ['TeammateRow_1']);
    r.buttons(r.rows()[0])[0].handlers.onactivate();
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
    const buttons = r.buttons(r.rows()[0]);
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
    assert.equal(r.name(r.rows()[0]), 'Updated Ally');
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
    assert.equal(r.name(r.rows()[0]), 'Changed while closed');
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

  function custom(r, recipient = 1) {
    const input = r.nodes.get('TransferAmount_' + recipient);
    assert(input, 'each teammate needs a custom amount entry');
    return {input, gold: r.nodes.get('CustomGold_' + recipient), lumber: r.nodes.get('CustomLumber_' + recipient)};
  }

  test(`${dir}: custom amounts use the existing events with whole-number bounds and localized errors`, () => {
    const r = runtime(file); r.open(); const c = custom(r);
    assert.equal(c.input.type, 'TextEntry'); assert.equal(c.input.maxChars, 32);
    for (const text of ['', '0', '-1', '0.9', '1.1', 'NaN', 'Infinity', '0x10', '1e3', '1,000', '100000001', '1 2', '١٢']) {
      c.input.text = text; c.gold.handlers.onactivate();
      assert.equal(r.sent.length, 0, text + ' must not emit a transfer');
      assert.equal(r.errors.at(-1).event, 'dota_hud_error_message');
      assert.equal(r.errors.at(-1).data.message, '#enfos_economy_invalid_amount');
    }
    for (const [text, amount] of [['1', 1], [' 837 ', 837], ['00017', 17], ['100000000', 100000000]]) {
      c.input.text = text; c.gold.handlers.onactivate();
      assert.equal(r.sent.at(-1).event, 'enfos_transfer_gold');
      assert.equal(r.sent.at(-1).data.amount, amount); assert.equal(r.sent.at(-1).data.recipient_id, 1);
      assert.equal(r.sent.at(-1).data.PlayerID, undefined, 'native listener supplies sender identity');
    }
    assert.equal(r.sent.length, 4);
  });

  test(`${dir}: custom drafts survive roster/name refresh but remain local to a player and team`, () => {
    const r = runtime(file); r.open(); let c = custom(r);
    c.input.text = '837'; c.input.handlers.ontextentrychange();
    r.tick(); assert.equal(custom(r).input, c.input);
    r.state.names[1] = 'Renamed'; r.tick(); c = custom(r);
    assert.equal(c.input.text, '837');
    r.state.players.push(3); r.state.teams[3] = 2; r.state.names[3] = 'New Ally'; r.tick();
    assert.equal(custom(r).input.text, '837'); assert.equal(custom(r, 3).input.text, '');
    r.state.localId = 3; r.tick();
    assert.equal(custom(r).input.text, '', 'another local player must not inherit the draft');
    assert.deepEqual(Object.keys(r.ctx.g_EconomyTransferDrafts).sort(), ['0', '1'], 'draft storage is bounded to current teammates');
    custom(r).input.text = '25'; custom(r).input.handlers.ontextentrychange();
    r.state.teams[3] = 3; r.tick();
    assert.equal(custom(r, 2).input.text, '', 'a new team starts with an empty draft');
    r.state.teams[3] = 2; r.tick(); assert.equal(custom(r).input.text, '');
    assert.equal(r.sent.length, 0, 'typing and rebuilding never submit');
  });

  test(`${dir}: transfer controls and generated resources are localized in all four languages`, () => {
    const keys = ['enfos_economy_transfer_gold', 'enfos_economy_transfer_lumber', 'enfos_economy_custom_amount',
      'enfos_economy_custom_gold', 'enfos_economy_custom_lumber', 'enfos_economy_custom_hint', 'enfos_economy_invalid_amount'];
    for (const locale of ['english', 'turkish', 'russian', 'schinese']) {
      const tokens = JSON.parse(fs.readFileSync(`localization/${locale}.json`, 'utf8')).Tokens;
      const r = runtime(file, 0, tokens); r.open(); const c = custom(r);
      assert.equal(c.gold.children[0].text, tokens.enfos_economy_custom_gold);
      assert.equal(c.lumber.children[0].text, tokens.enfos_economy_custom_lumber);
      const presets = r.buttons(r.rows()[0]);
      assert.equal(presets[0].children[0].text, tokens.enfos_economy_transfer_gold.replace('{amount}', '500'));
      assert.equal(presets[1].children[0].text, tokens.enfos_economy_transfer_lumber.replace('{amount}', '10'));
      for (const folder of ['game/resource', 'content/panorama/localization', 'game/panorama/localization']) {
        const generated = parseKV(fs.readFileSync(`${folder}/addon_${locale}.txt`, 'utf8')).lang.Tokens;
        for (const key of keys) {
          assert(tokens[key]?.trim(), locale + '/' + key);
          assert.equal(generated[key], tokens[key]);
        }
      }
    }
    assert.match(fs.readFileSync(`${dir}/panorama/layout/custom_game/economy.xml`, 'utf8'), /text="#enfos_economy_custom_hint"/);
  });

  test(`${dir}: real server listeners accept exact UI amounts and preserve bonus-Lumber restrictions`, () => {
    const r = runtime(file); r.open(); const c = custom(r);
    c.input.text = '837'; c.gold.handlers.onactivate();
    c.input.text = '17'; c.lumber.handlers.onactivate();
    c.input.text = '4'; c.lumber.handlers.onactivate();
    const calls = r.sent.map(x => {
      assert.equal(x.data.recipient_id, 1); assert(Number.isInteger(x.data.amount));
      return `listeners['${x.event}'](0,{PlayerID=0,recipient_id=1,amount=${x.data.amount}})`;
    });
    assert.equal(calls.length, 3);
    const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_AbilityCost=7;DOTA_ModifyGold_SharedGold=18
GameRules={State_Get=function() return 10 end,IsGamePaused=function() return false end}
local gold={[0]=10000,[1]=100};local listeners={}
PlayerResource={IsValidPlayerID=function(_,id) return gold[id]~=nil end,
 GetTeam=function() return 2 end,GetConnectionState=function() return 2 end,
 GetGold=function(_,id) return gold[id] end,
 SpendGold=function(_,id,n) gold[id]=gold[id]-n end,
 ModifyGold=function(_,id,n) gold[id]=gold[id]+n end}
CustomGameEventManager={RegisterListener=function(_,name,fn) listeners[name]=fn end}
CustomNetTables={SetTableValue=function() end}
local E=require('economy/economy_manager');E:Init()
E.playerLumber[0]=23;E.playerBonusLumber[0]=3;E.playerLumber[1]=5
${calls[0]}
assert(gold[0]==9163 and gold[1]==937,'custom Gold transfer must be exact and untaxed')
${calls[1]}
assert(E:GetLumber(0)==6 and E:GetConvertibleLumber(0)==3 and E:GetBonusLumber(0)==3)
assert(E:GetLumber(1)==22 and E:GetBonusLumber(1)==0,'only normal Lumber transfers')
${calls[2]}
assert(E:GetLumber(0)==6 and E:GetLumber(1)==22,'bonus balance cannot fund the remaining four')
assert(E:GetBonusLumber(0)==3 and E:GetBonusLumber(1)==0)
print('Custom transfer UI/server flow passed')
`;
    const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
    assert.equal(result.status, 0, result.stderr || result.stdout); assert.equal(result.stderr, '');
    assert.match(result.stdout, /Custom transfer UI\/server flow passed/);
  });
}
