import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
require('lib/log');Log.Info=function() end;Log.Warn=function() end;Log.Error=function() end
DOTA_GAMERULES_STATE_POST_GAME=8
local phase,paused=7,false
local thinker,updates,feedback,removals,grants,cleanup= nil,0,0,0,0,0
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameModeEntity=function() return {SetContextThink=function(_,name,callback) thinker=callback end} end}
CustomGameEventManager={RegisterListener=function() end}
CustomNetTables={SetTableValue=function() end}
local hero={items={},modifiers={},name='npc_dota_hero_sven',rejectRemove=true}
function hero:IsNull() return false end
function hero:IsAlive() return not self.dead end
function hero:IsRealHero() return true end
function hero:GetUnitName() return self.name end
function hero:GetItemInSlot(slot) return self.items[slot] end
function hero:HasModifier(name) return self.modifiers[name]==true end
function hero:AddNewModifier(_,_,name)
 grants=grants+1
 if self.onGrant then self.onGrant(name) end
 if self.rejectNative and name=='modifier_item_ultimate_scepter_consumed' then return nil end
 self.modifiers[name]=true
 return {}
end
function hero:RemoveModifierByName(name)
 cleanup=cleanup+1
 if self.rejectCleanup then return end
 self.modifiers[name]=nil
end
function hero:RemoveItem(item)
 removals=removals+1
 if self.throwBefore then error('injected consume error') end
 if self.rejectRemove then return end
 for slot,value in pairs(self.items) do if value==item then self.items[slot]=nil end end
 item.removed=true
 if self.throwAfter then error('injected error after consumption') end
end
function hero:HasScepter()
 for _,item in pairs(self.items) do if item:GetAbilityName()=='item_ultimate_scepter' then return true end end
 return self:HasModifier('modifier_item_ultimate_scepter_consumed')
end
function hero:EmitSound() feedback=feedback+1 end
PlayerResource={IsValidPlayerID=function(_,id) return id==0 end,GetTeam=function() return 2 end,
 GetSelectedHeroEntity=function(_,id) if id==0 then return hero end end}
local A=require('heroes/aghanim_manager')
local lastRole
A.UpdateHeroAghanimState=function(_,_,role) updates=updates+1;lastRole=role end
A:Init()
local E=require('economy/economy_manager');E:Init()
E:ModifyLumber(0,20,'fixture');E:GrantBonusLumber(0,20,'fixture_bonus')
local S=require('economy/ascended_shop');S:Init(E)
require('items/aghanims_blessing')
local function item(name,slot)
 local result=setmetatable({},{__index=item_ascended_aghanims_blessing})
 function result:IsNull() return self.removed==true end
 function result:GetCaster() return hero end
 function result:GetAbilityName() return name end
 hero.items[slot or 0]=result
 return result
end
local custom='modifier_item_ascended_aghanims_blessing_consumed'
local native='modifier_item_ultimate_scepter_consumed'
local function purchase() return S:PurchaseUpgrade(0,'item_ascended_aghanims_blessing') end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('PASS shared Blessing consumption')\n", encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /PASS shared Blessing consumption/);
}

test('refused Scepter consumption cannot charge Lumber or retain newly granted permanent effects', () => lua(`
local base=item('item_ultimate_scepter',12)
assert(not purchase(),'a retained Scepter cannot be a successful Blessing conversion')
assert(hero.items[12]==base and not base:IsNull())
assert(not hero:HasModifier(custom) and not hero:HasModifier(native))
assert(E:GetLumber(0)==40 and E:GetBonusLumber(0)==20 and updates==0 and feedback==0)
hero.rejectRemove=false;assert(purchase())
assert(base:IsNull() and E:GetLumber(0)==0 and hero:HasModifier(custom) and hero:HasModifier(native))
assert(not purchase() and removals==2)
`));

test('throwing native consumption before removal rolls back effects without escaping the handler', () => lua(`
local base=item('item_ultimate_scepter')
hero.throwBefore=true
local ok,result=pcall(purchase)
assert(ok and not result)
assert(hero.items[0]==base and not hero:HasModifier(custom) and not hero:HasModifier(native))
assert(E:GetLumber(0)==40 and feedback==0)
`));

test('observed consumption remains committed when the void native call raises after removing the item', () => lua(`
local base=item('item_ultimate_scepter')
hero.rejectRemove=false;hero.throwAfter=true
local ok,result=pcall(purchase)
assert(ok and result and base:IsNull())
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and updates==1)
assert(hero:HasModifier(custom) and hero:HasModifier(native) and not purchase())
`));

test('the item-cast entry point uses the same rollback and confirms consumption before feedback', () => lua(`
local consumable=item('item_ascended_aghanims_blessing',3)
consumable:OnSpellStart()
assert(hero.items[3]==consumable and not hero:HasModifier(custom) and not hero:HasModifier(native))
assert(feedback==0 and updates==0)
hero.rejectRemove=false;consumable:OnSpellStart()
assert(consumable:IsNull() and hero:HasModifier(custom) and hero:HasModifier(native))
assert(E:GetLumber(0)==40 and feedback==1 and updates==1)
`));

test('already consumed Blessing state cannot consume another item or replace an existing permanent effect', () => lua(`
hero.modifiers[native]=true
hero.rejectRemove=false
local consumable=item('item_ascended_aghanims_blessing')
consumable:OnSpellStart()
assert(hero.items[0]==consumable and hero.modifiers[native] and not hero.modifiers[custom])
assert(removals==0 and grants==0 and cleanup==0 and feedback==0)
`));

test('per-hero transaction ownership rejects reentrant consumption and preserves the single Lumber debit', () => lua(`
local base=item('item_ultimate_scepter')
hero.rejectRemove=false
local entered=false
hero.onGrant=function()
 if not entered then entered=true;assert(not purchase(),'nested consumption must not share its base or cost') end
end
assert(purchase())
assert(base:IsNull() and removals==1 and E:GetLumber(0)==0 and updates==1)
`));

test('refused modifier rollback is retained and retried by the existing paused and terminal-aware manager thinker', () => lua(`
local base=item('item_ultimate_scepter')
hero.rejectCleanup=true
assert(not purchase())
assert(hero.items[0]==base and E:GetLumber(0)==40)
assert(hero.enfosBlessingTransaction,'an unresolved rollback cannot be forgotten')
local count=grants
assert(not purchase() and grants==count)
local initial=cleanup
paused=true;thinker();assert(cleanup==initial)
paused=false;hero.dead=true;thinker();assert(cleanup==initial)
hero.dead=false;hero.rejectCleanup=false;thinker()
assert(not hero.enfosBlessingTransaction and not hero:HasModifier(custom) and not hero:HasModifier(native))
assert(hero.items[0]==base and E:GetLumber(0)==40)
phase=8;local previous=updates;assert(thinker()==nil and updates==previous)
`));

test('custom, native and expansion pilot heroes keep Scepter recognition and correct role routing', () => lua(`
hero.rejectRemove=false
for name,role in pairs({npc_dota_hero_sven='Tank',npc_dota_hero_luna='Carry',npc_dota_hero_necrolyte='Mage'}) do
 hero.name=name;hero.modifiers={};hero.items={}
 E:ModifyLumber(0,40,'pilot')
 local base=item('item_ultimate_scepter')
 assert(A:HasScepter(hero))
 assert(purchase() and A:HasScepter(hero) and base:IsNull() and lastRole==role)
end
`));

test('rejected native permanent grant retains the original item and all funding in both entry points', () => lua(`
hero.rejectNative=true;hero.rejectRemove=false
local base=item('item_ultimate_scepter')
assert(not purchase() and hero.items[0]==base and E:GetLumber(0)==40)
assert(not hero:HasModifier(custom) and not hero:HasModifier(native) and removals==0)
hero.items={};local consumable=item('item_ascended_aghanims_blessing')
consumable:OnSpellStart()
assert(hero.items[0]==consumable and not hero:HasModifier(custom) and removals==0)
`));

test('unresolved rollback also reserves other Ascended purchases until the fresh modifiers are removed', () => lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true
assert(not purchase())
E:ModifyLumber(0,30,'fixture')
item('item_blade_mail',4)
local allowed,reason=S:CanUpgrade(0,'item_ascended_thornplate')
assert(not allowed and reason=='item_creation_failed')
hero.rejectCleanup=false;thinker()
assert(S:CanUpgrade(0,'item_ascended_thornplate'))
`));

test('only the two supported owned items can enter the common consumption transaction', () => lua(`
local foreign=item('item_ascended_aghanims_blessing');hero.items={}
assert(not A:ConsumeBlessing(hero,foreign))
local wrong=item('item_blade_mail')
assert(not A:ConsumeBlessing(hero,wrong))
assert(grants==0 and removals==0 and not hero.enfosBlessingTransaction)
`));

test('both entry points conserve funding and modifiers on refusal and retry in all15owned slots', () => lua(`
local cases=0
for _,route in ipairs({'shop','cast'}) do
 for slot=0,14 do
  hero.items={};hero.modifiers={};hero.rejectRemove=true
  E.playerLumber[0]=40;E.playerBonusLumber[0]=20
  local original=item(route=='shop' and 'item_ultimate_scepter' or 'item_ascended_aghanims_blessing',slot)
  if route=='shop' then assert(not purchase()) else original:OnSpellStart() end
  assert(hero.items[slot]==original and not original:IsNull() and E:GetLumber(0)==40 and E:GetBonusLumber(0)==20)
  assert(not hero:HasModifier(custom) and not hero:HasModifier(native) and not hero.enfosBlessingTransaction)
  hero.rejectRemove=false
  if route=='shop' then assert(purchase()) else original:OnSpellStart() end
  assert(original:IsNull() and hero:HasModifier(custom) and hero:HasModifier(native))
  assert(E:GetLumber(0)==(route=='shop' and 0 or 40) and E:GetBonusLumber(0)==(route=='shop' and 0 or 20))
  cases=cases+1
 end
end
assert(cases==30)
`));
