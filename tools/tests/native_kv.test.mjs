import test from 'node:test';
import assert from 'node:assert/strict';
import * as native from '../lib/native_kv.mjs';
import {parseKV} from '../lib/kv.mjs';

test('unrelated repeated native fields do not prevent a strict requested entry', () => {
  const source='"DOTAAbilities" { "Version" "1" "unused" { "ItemPurchasable" "0" "ItemPurchasable" "1" } "item_base" { "ItemCost" "4200" "AbilityValues" { "bonus_all_stats" "10" } } }';
  const entries=native.indexNativeKV(source,'DOTAAbilities','fixture');
  assert.equal(entries.size,2);
  assert.equal(entries.has('item_base'),true);
  assert.equal(entries.read('item_base').AbilityValues.bonus_all_stats,'10');
  assert.throws(()=>parseKV(source),/duplicate key ItemPurchasable/);
  assert.throws(()=>entries.read('unused'),/duplicate key ItemPurchasable/);
});

test('requested entries stay unambiguous rather than guessing a first or last duplicate value', () => {
  const entries=native.indexNativeKV('"root" { "x" { "a" "1" "a" "2" } }','root','duplicate');
  assert.throws(()=>entries.read('x'),/duplicate key a/);
  assert.throws(()=>native.indexNativeKV('"root" { "x" {} "x" {} }','root'),/duplicate.*x/i);
  assert.throws(()=>entries.read('missing'),/missing.*missing/i);
});

test('selected direct recipe fields ignore unrelated duplicates and cannot be overwritten by nested names', () => {
  const source='"root" { "recipe" { "ItemCost" "100" "ItemPurchasable" "0" "ItemPurchasable" "1" "ItemResult" "item_x" "ItemRequirements" { "01" "item_a;item_b" } "nested" { "ItemCost" "999" } } }';
  const entries=native.indexNativeKV(source,'root');
  const fields=entries.readFields('recipe',['ItemCost','ItemResult','ItemRequirements']);
  assert.equal(fields.ItemCost,'100');
  assert.equal(fields.ItemResult,'item_x');
  assert.equal(fields.ItemRequirements['01'],'item_a;item_b');
  assert.equal(fields.nested,undefined);
  assert.throws(()=>entries.readFields('recipe',['ItemPurchasable']),/duplicate key ItemPurchasable/);
});

test('quoted braces, escaped quotes, comments and BOM do not create fake native entries', () => {
  const entries=native.indexNativeKV('\ufeff // "root" { "fake" {} }\n"root" { "x" { "note" "quoted \\"{ }\\"" } }','root');
  assert.deepEqual([...entries.keys()],['x']);
  assert.match(entries.read('x').note,/quoted/);
});

test('malformed or unsupported native grammar fails explicitly, including outside the selected entry', () => {
  for(const source of ['"root" {','"root" { "x" }','"root" { "x" {} } garbage','"other" {}','"root" {} "root" {}','#base "shared.txt"\n"root" {}']) {
    assert.throws(()=>native.indexNativeKV(source,'root','bad native'));
  }
});

test('local-project malformed and duplicate validation remains strict', () => {
  for(const source of ['"x" { "a" "1" "a" "2" }','"x" {} "x" {}','"r" {','"x"','}']) {
    assert.throws(()=>parseKV(source));
  }
});
