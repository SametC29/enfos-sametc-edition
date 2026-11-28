import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_BLESSING_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_BLESSING_TEST_REVISION+':game/scripts/vscripts/heroes/aghanim_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['heroes/aghanim_manager']=function(...)\n"+r.stdout+'\nend\n';
}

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
    input: override + setup + body + "\nprint('PASS shared Blessing consumption')\n", encoding: 'utf8',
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

test('failed rollback presence inspection releases its busy guard and lets an independently confirmed peer modifier clean up',()=>lua(`
local base=item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase())
local transaction=hero.enfosBlessingTransaction;local has=hero.HasModifier;hero.rejectCleanup=false
hero.HasModifier=function(self,name)if name==custom then error('presence query failed')end;return has(self,name)end
local ok,result=pcall(A.RecoverBlessingTransaction,A,hero)
assert(ok and not result and hero.enfosBlessingTransaction==transaction and not transaction.busy)
assert(hero.modifiers[custom]and not hero.modifiers[native]and hero.items[0]==base and E:GetLumber(0)==40)
hero.HasModifier=has;thinker();assert(not hero.enfosBlessingTransaction and not hero:HasModifier(custom)and E:GetLumber(0)==40)
`));
test('failed inspection after native removal retains uncertainty without pinning busy or replaying observed absent modifiers',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());local transaction=hero.enfosBlessingTransaction
hero.rejectCleanup=false;local has,remove=hero.HasModifier,hero.RemoveModifierByName;local after=false
hero.HasModifier=function(self,name)if after and name==custom then error('post-remove query failed')end;return has(self,name)end
hero.RemoveModifierByName=function(self,name)remove(self,name);if name==custom then after=true end end
assert(pcall(A.RecoverBlessingTransaction,A,hero));assert(hero.enfosBlessingTransaction==transaction and not transaction.busy)
assert(not hero.modifiers[custom]and not hero.modifiers[native]);local count=cleanup
hero.HasModifier=has;assert(A:RecoverBlessingTransaction(hero)and cleanup==count and not hero.enfosBlessingTransaction)
`));
test('an unknown rollback does not reconcile provisional upgrade state or stop healthy peers in the existing periodic update',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());local has=hero.HasModifier
hero.HasModifier=function(self,name)if name==custom then error('presence unavailable')end;return has(self,name)end
local peer={IsNull=function()return false end,IsAlive=function()return true end,GetUnitName=function()return 'npc_dota_hero_lina'end}
PlayerResource.GetSelectedHeroEntity=function(_,id)if id==0 then return hero elseif id==1 then return peer end end
local seen={};A.UpdateHeroAghanimState=function(_,h)seen[h]=true end
assert(thinker()==1 and not seen[hero]and seen[peer]and hero.enfosBlessingTransaction and not hero.enfosBlessingTransaction.busy)
hero.HasModifier=has;hero.rejectCleanup=false;assert(thinker()==1 and seen[hero]and not hero.enfosBlessingTransaction)
`));
test('pending rollback postpones upgrade reconciliation until the existing reservation has been resolved',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());thinker()
assert(updates==0 and hero.enfosBlessingTransaction and E:GetLumber(0)==40)
hero.rejectCleanup=false;thinker();assert(updates==1 and not hero.enfosBlessingTransaction)
`));
test('rollback cannot erase a newer transaction or remove its remaining modifiers during native removal reentry',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());local old=hero.enfosBlessingTransaction
hero.rejectCleanup=false;local remove=hero.RemoveModifierByName;local newer={phase='granting',modifiers={native}}
hero.RemoveModifierByName=function(self,name)remove(self,name);self.enfosBlessingTransaction=newer end
assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==newer and not old.busy and hero.modifiers[native])
assert(E:GetLumber(0)==40)
`));
test('a changed rollback phase loses cleanup authorization while its old busy guard is released',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());local transaction=hero.enfosBlessingTransaction
hero.rejectCleanup=false;local remove=hero.RemoveModifierByName
hero.RemoveModifierByName=function(self,name)remove(self,name);transaction.phase='granting'end
assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==transaction and not transaction.busy and hero.modifiers[native])
`));
test('rollback diagnostics cannot escape the purchase path or stop the existing callback',()=>lua(`
Log.Error=function()error('diagnostic failed')end
item('item_ultimate_scepter');hero.rejectCleanup=true;local ok,result=pcall(purchase)
assert(ok and not result and hero.enfosBlessingTransaction and not hero.enfosBlessingTransaction.busy and E:GetLumber(0)==40)
assert(thinker()==1);hero.rejectCleanup=false;assert(thinker()==1 and not hero.enfosBlessingTransaction)
`));
test('rejection diagnostics cannot prevent immediate rollback of a retained item',()=>lua(`
Log.Warn=function()error('warning failed')end
local base=item('item_ultimate_scepter');local ok,result=pcall(purchase)
assert(ok and not result and hero.items[0]==base and E:GetLumber(0)==40 and not hero.enfosBlessingTransaction)
assert(not hero:HasModifier(custom)and not hero:HasModifier(native))
`));
test('unprintable native removal failure cannot strand granting or rollback state',()=>lua(`
hero.RemoveItem=function()error(setmetatable({},{__tostring=function()error('conversion failed')end}))end
local base=item('item_ultimate_scepter');local ok,result=pcall(purchase)
assert(ok and not result and hero.items[0]==base and E:GetLumber(0)==40 and not hero.enfosBlessingTransaction)
assert(not hero:HasModifier(custom)and not hero:HasModifier(native))
`));
test('unprintable grant error still reaches owned rollback without losing funding',()=>lua(`
A.ApplyBlessing=function(_,h)h.modifiers[custom]=true;error(setmetatable({},{__tostring=function()error('conversion failed')end}))end
local base=item('item_ultimate_scepter');local ok,result=pcall(purchase)
assert(ok and not result and hero.items[0]==base and E:GetLumber(0)==40 and not hero.enfosBlessingTransaction and not hero.modifiers[custom])
`));
test('observed absence wins over removal errors even when their error objects cannot be formatted',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());hero.rejectCleanup=false
hero.RemoveModifierByName=function(self,name)self.modifiers[name]=nil;error(setmetatable({},{__tostring=function()error('conversion failed')end}))end
assert(A:RecoverBlessingTransaction(hero)and not hero.enfosBlessingTransaction and E:GetLumber(0)==40)
assert(not hero.modifiers[custom]and not hero.modifiers[native])
`));
test('nonboolean presence results cannot authorize native cleanup or release an unverified reservation',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());local transaction=hero.enfosBlessingTransaction
local has=hero.HasModifier;local count=cleanup
for _,entry in ipairs({{}, {value=1},{value='false'},{value={}}})do
 hero.HasModifier=function()return entry.value end
 assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==transaction and not transaction.busy and cleanup==count)
end
hero.HasModifier=has;hero.rejectCleanup=false;assert(A:RecoverBlessingTransaction(hero)and not hero.enfosBlessingTransaction)
`));
test('a nil post-removal query retains uncertainty until explicit absence can be observed',()=>lua(`
item('item_ultimate_scepter');hero.rejectCleanup=true;assert(not purchase());local transaction=hero.enfosBlessingTransaction
hero.rejectCleanup=false;local has,remove=hero.HasModifier,hero.RemoveModifierByName;local after=false
hero.HasModifier=function(self,name)if after and name==custom then return nil end;return has(self,name)end
hero.RemoveModifierByName=function(self,name)remove(self,name);if name==custom then after=true end end
assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==transaction and not transaction.busy)
hero.HasModifier=has;assert(A:RecoverBlessingTransaction(hero)and not hero.enfosBlessingTransaction)
`));
