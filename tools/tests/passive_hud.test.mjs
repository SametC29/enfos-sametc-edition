import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {parseKV} from '../lib/kv.mjs';

const heroes = parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt', 'utf8')).DOTAHeroes;
const roles = ['Tank', 'Fighter', 'Carry', 'Mage', 'Support'];
const roster = Object.fromEntries(roles.map(role => ['roster_' + role, {heroes: Object.fromEntries(
  Object.entries(heroes).filter(([, h]) => h.Role === role).map(([id, h], i) => [String(i + 1), {
    id, abilities: Object.fromEntries([1, 2, 3, 4, 5].map(n => [String(n), h['Ability' + n]]))
  }])
)}]));

function runtime(file, initial = {}) {
  const nodes = new Map(), scheduled = [], events = [], lookups = [];
  function panel(id) {
    const p = {id, style: {}, classes: new Set(), text: '', abilityname: '', handlers: {},
      GetParent: () => null, FindChildTraverse: name => nodes.get(name) || null,
      AddClass(c) { this.classes.add(c); }, RemoveClass(c) { this.classes.delete(c); },
      SetHasClass(c, on) { on ? this.classes.add(c) : this.classes.delete(c); },
      SetPanelEvent(name, fn) { this.handlers[name] = fn; }, ClearPanelEvent(name) { delete this.handlers[name]; }
    };
    nodes.set(id, p); return p;
  }
  const root = panel('root'), context = panel('context');
  context.GetParent = () => root;
  for (const id of ['InnateDisplay', 'InnateIcon', 'FacetIcon']) panel(id);
  const $ = selector => nodes.get(selector.slice(1)) || panel(selector.slice(1));
  Object.assign($, {GetContextPanel: () => context, Localize: token => token,
    Schedule: (delay, fn) => { scheduled.push({delay, fn}); return scheduled.length; },
    CreatePanel: (_, parent, id) => panel(id), DispatchEvent: (...args) => events.push(args)});
  const state = {hero: 'npc_dota_hero_sven', entity: 10, roster, held: null, ...initial};
  const ctx = {$, Game: {GetDOTATime: () => 0}, Players: {
    GetLocalPlayer: () => 0, GetPlayerHeroEntityIndex: () => state.entity,
    GetSelectedHeroName: () => state.hero
  }, Entities: {GetLevel: () => 1, GetUnitName: () => state.hero,
    GetAbilityByName: (entity, name) => {
      lookups.push({entity, name});
      return entity > 0 && (state.held || [heroes[state.hero]?.Ability5]).includes(name) ? 101 : -1;
    }}, CustomNetTables: {
    GetTableValue: (table, key) => table === 'hero_selection_state' ? state.roster[key] : null,
    SubscribeNetTableListener: () => {}
  }};
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx, {filename: file});
  function tick() {
    const i = scheduled.findIndex(x => x.fn.name === 'PeriodicHudTick');
    assert(i >= 0, 'the existing half-second HUD refresh remains scheduled');
    scheduled.splice(i, 1)[0].fn();
  }
  return {state, nodes, events, lookups, tick, icon: () => nodes.get('EnfosInnateIcon')};
}

for (const dir of ['content', 'game']) {
  const file = `${dir}/panorama/scripts/custom_game/wave_hud.js`;
  test(`${dir}: every authored hero displays its actual Enfos passive and tooltip`, () => {
    const r = runtime(file), wrong = [];
    assert.equal(Object.keys(heroes).length, 56);
    for (const [id, h] of Object.entries(heroes)) {
      r.state.hero = id; r.tick();
      const icon = r.icon();
      if (icon?.abilityname !== h.Ability5 || icon?.style.visibility !== 'visible') {
        wrong.push({hero: id, expected: h.Ability5, actual: icon?.abilityname});
      } else {
        icon.handlers.onmouseover();
        assert.equal(r.events.at(-1)[0], 'DOTAShowAbilityTooltip');
        assert.equal(r.events.at(-1)[2], h.Ability5);
      }
    }
    assert.deepEqual(wrong, [], 'HUD bindings must follow production Ability5 rather than a second roster');
  });

  test(`${dir}: late roster delivery and hero replacement recover without a new panel`, () => {
    const r = runtime(file, {roster: {}, hero: 'npc_dota_hero_necrolyte'});
    r.tick();
    assert(!r.icon() || r.icon().style.visibility !== 'visible', 'do not retain a previous passive while metadata is absent');
    r.state.roster = roster; r.tick();
    const icon = r.icon();
    assert.equal(icon.abilityname, heroes[r.state.hero].Ability5);
    assert.equal(icon.style.visibility, 'visible');
    icon.handlers.onmouseover();
    r.state.hero = 'npc_dota_hero_lich'; r.tick();
    assert.equal(r.icon(), icon, 'reuse the bounded custom icon');
    assert.equal(icon.abilityname, heroes[r.state.hero].Ability5);
    assert.equal(r.events.at(-1)[0], 'DOTAHideAbilityTooltip', 'a tooltip from the previous hero must retire');
  });

  test(`${dir}: no entity, missing owned ability and unknown hero retire stale tooltips`, () => {
    const r = runtime(file), icon = r.icon();
    icon.handlers.onmouseover();
    r.state.entity = -1; r.tick();
    assert.equal(icon.style.visibility, 'collapse');
    assert.equal(icon.abilityname, '');
    assert.equal(icon.handlers.onmouseover, undefined);
    assert.equal(r.events.at(-1)[0], 'DOTAHideAbilityTooltip');
    r.state.entity = 10; r.state.held = []; r.tick();
    assert.equal(icon.style.visibility, 'collapse', 'metadata alone is not ownership');
    r.state.held = null; r.tick();
    assert.equal(icon.style.visibility, 'visible');
    r.state.hero = 'npc_dota_hero_not_in_roster'; r.tick();
    assert.equal(icon.style.visibility, 'collapse');
    assert.equal(r.nodes.get('InnateIcon').style.visibility, '', 'release the old native icon override');
  });

  test(`${dir}: the same published roster also tolerates normalized JS arrays`, () => {
    const r = runtime(file);
    r.state.roster = Object.fromEntries(Object.entries(roster).map(([key, chunk]) => [key, {
      heroes: Object.values(chunk.heroes).map(h => ({...h, abilities: Object.values(h.abilities)}))
    }]));
    r.state.hero = 'npc_dota_hero_luna'; r.tick();
    assert.equal(r.icon().abilityname, heroes[r.state.hero].Ability5);
    assert(r.lookups.some(x => x.entity === 10 && x.name === heroes[r.state.hero].Ability5));
  });
}
