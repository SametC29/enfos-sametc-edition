import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {parseKV} from '../lib/kv.mjs';

const read=path=>fs.readFileSync(path,'utf8');
const units=parseKV(read('game/scripts/npc/npc_units_custom.txt')).DOTAUnits;
const inventory=JSON.parse(read('docs/audit/MAP_ENTITY_SOURCE_REVIEW_2026-11-24.json'));
const ids=['npc_tree_shop_keeper','npc_tree_shop_keeper_dire','npc_tp_radiant','npc_tp_dire'];

test('every NPC unit requested by the approved compiled map has an authored definition',()=>{
  assert.equal(createHash('sha256').update(fs.readFileSync(inventory.map)).digest('hex'),inventory.mapSha256);
  assert.equal(inventory.unitEntities.length,6);
  const missing=[...new Set(inventory.unitEntities.filter(e=>!units[e.unit]).map(e=>e.unit))];
  assert.deepEqual(missing,[],'Map-spawn NPC definitions must not depend on mounting the reference addon');
});

test('legacy map compatibility units are native noncombat buildings without reward, inventory or reference passives',()=>{
  for(const id of ids) {
    const unit=units[id];assert.ok(unit,id);
    assert.equal(unit.BaseClass,'npc_dota_building',id);
    assert.equal(unit.AttackCapabilities,'DOTA_UNIT_CAP_NO_ATTACK',id);
    assert.equal(unit.MovementCapabilities,'DOTA_UNIT_CAP_MOVE_NONE',id);
    assert.equal(unit.HasInventory,'0',id);
    for(const key of ['BountyXP','BountyGoldMin','BountyGoldMax','StatusMana','VisionDaytimeRange','VisionNighttimeRange']) {
      assert.equal(unit[key],'0',id+'/'+key);
    }
    assert.equal(unit.ScriptFile,undefined,id);
    assert.deepEqual(Object.keys(unit).filter(k=>/^Ability\d+$/.test(k)),[],id);
  }
  assert.equal(units.npc_tree_shop_keeper.TeamName,'DOTA_TEAM_NEUTRALS');
  assert.equal(units.npc_tree_shop_keeper_dire.TeamName,'DOTA_TEAM_NEUTRALS');
  assert.equal(units.npc_tp_radiant.TeamName,'DOTA_TEAM_GOODGUYS');
  assert.equal(units.npc_tp_dire.TeamName,'DOTA_TEAM_BADGUYS');
  for(const id of ['npc_tp_radiant','npc_tp_dire']) {
    assert.equal(units[id].Model,'models/development/invisiblebox.vmdl');
    assert.equal(units[id].BoundsHullName,'DOTA_HULL_SIZE_BUILDING');
  }
});

test('map compatibility unit names are localized in all four authored languages',()=>{
  for(const language of ['english','turkish','russian','schinese']) {
    const {Tokens}=JSON.parse(read('localization/'+language+'.json'));
    for(const id of ids) assert.ok(typeof Tokens[id]==='string'&&Tokens[id].trim(),language+'/'+id);
  }
});
