import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
-- Documented Lua globals only: never fabricate the similarly named KV token.
ABILITY_TYPE_BASIC=0;ABILITY_TYPE_ULTIMATE=1;ABILITY_TYPE_ATTRIBUTES=2;ABILITY_TYPE_HIDDEN=3
assert(DOTA_ABILITY_TYPE_ULTIMATE==nil)
require('heroes/aghanim_manager')
local roster=require('heroes/roster')
local function kit(row)
 local abilities={}
 local hero={IsNull=function()return false end,GetUnitName=function()return row.id end,
  FindAbilityByName=function(_,id)return abilities[id]end}
 for i,id in ipairs(row.abilities) do
  local kind=i==4 and ABILITY_TYPE_ULTIMATE or ABILITY_TYPE_BASIC
  abilities[id]={IsNull=function()return false end,GetCaster=function()return hero end,
   GetAbilityName=function()return id end,GetAbilityType=function()return kind end}
 end
 local modifier=setmetatable({GetParent=function()return hero end},modifier_enfos_scepter_upgrade)
 return modifier,abilities[row.abilities[4]]
end
local function row(id)
 for _,hero in ipairs(roster) do if hero.id=='npc_dota_hero_'..id then return hero end end
 error('Missing pilot '..id)
end
`+body+`\nprint('SCEPTER_TYPE_CONTRACT_PASS')\n`,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
  assert.equal(result.stderr,'',result.stdout+result.stderr);
  assert.ok(result.stdout.includes('SCEPTER_TYPE_CONTRACT_PASS'),result.stdout);
}

for(const pilot of ['lina','juggernaut','omniknight','shadow_shaman']) {
  test(`${pilot}: native enum dispatch preserves its authored ultimate bonuses`,()=>lua(`
local m,r=kit(row('${pilot}'))
local expectedDamage=${pilot==='shadow_shaman'?0:40}
assert(m:GetModifierSpellAmplify_Percentage({inflictor=r})==expectedDamage,'Ultimate damage ownership')
assert(m:GetModifierPercentageCooldown({ability=r})==25,'Ultimate cooldown ownership')
for _,kind in ipairs({ABILITY_TYPE_BASIC,ABILITY_TYPE_ATTRIBUTES,ABILITY_TYPE_HIDDEN}) do
 local a={GetAbilityType=function()return kind end}
 assert(m:GetModifierSpellAmplify_Percentage({inflictor=a})==0,'Only ultimate spell damage')
 assert(m:GetModifierPercentageCooldown({ability=a})==0,'Only ultimate cooldown')
end
`));
}

test('missing event, missing method or nil type cannot masquerade as an ultimate',()=>lua(`
local m=kit(row('lina'))
assert(m:GetModifierSpellAmplify_Percentage(nil)==0 and m:GetModifierPercentageCooldown(nil)==0)
for _,a in ipairs({{}, {GetAbilityType=function()return nil end}}) do
 assert(m:GetModifierSpellAmplify_Percentage({inflictor=a})==0,'Unknown type cannot receive damage bonus')
 assert(m:GetModifierPercentageCooldown({ability=a})==0,'Unknown type cannot receive cooldown bonus')
end
`));

test('all 56 kits preserve individual ownership and Shadow Shaman cooldown-only fallback',()=>lua(`
-- Authored fallback policy, independently listed from the implementation guards.
local generic={}
for _,id in ipairs({'juggernaut','drow_ranger','lina','omniknight','axe','legion_commander',
 'sniper','crystal_maiden','dazzle','centaur','skeleton_king','phantom_assassin','zuus',
 'witch_doctor','pudge','abyssal_underlord','monkey_king','troll_warlord','chaos_knight',
 'faceless_void','medusa','terrorblade','leshrac','invoker','puck'}) do
 generic['npc_dota_hero_'..id]=true
end
local count,damageCount,cooldownCount=0,0,0
for _,hero in ipairs(roster) do
 local m,r=kit(hero)
 local damage=generic[hero.id] and 40 or 0
 local cooldown=(generic[hero.id] or hero.id=='npc_dota_hero_shadow_shaman') and 25 or 0
 assert(m:GetModifierSpellAmplify_Percentage({inflictor=r})==damage,hero.id..' damage ownership')
 assert(m:GetModifierPercentageCooldown({ability=r})==cooldown,hero.id..' cooldown ownership')
 count=count+1;if damage>0 then damageCount=damageCount+1 end;if cooldown>0 then cooldownCount=cooldownCount+1 end
end
assert(count==56 and damageCount==25 and cooldownCount==26)
`));
