import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_BLESSING_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_BLESSING_TEST_REVISION+':game/scripts/vscripts/heroes/aghanim_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['heroes/aghanim_manager']=function(...)\n"+r.stdout+'\nend\n';
}
if(process.env.ENFOS_BLESSING_SETTLEMENT_TEST_REVISION){
  for(const module of ['heroes/aghanim_manager','economy/economy_manager','economy/ascended_shop','items/aghanims_blessing']){
    const r=spawnSync('git',['show',process.env.ENFOS_BLESSING_SETTLEMENT_TEST_REVISION+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function(...)\n"+r.stdout+'\nend\n';
  }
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
function hero:IsIllusion() return false end
function hero:IsClone() return false end
function hero:IsTempestDouble() return false end
function hero:GetPlayerID() return 0 end
function hero:GetTeamNumber() return 2 end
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
local productionUpdate=A.UpdateHeroAghanimState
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
local function obscureDeletion(it)
 it.observedIsNull=it.IsNull;it.IsNull=function()error('deletion observation unavailable')end
end
local function restoreDeletion()
 local t=hero.enfosBlessingTransaction
 if t and t.item and t.item.observedIsNull then t.item.IsNull=t.item.observedIsNull end
end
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
A.ApplyBlessing=function(_,h,admit,attempted)assert(admit());attempted[#attempted+1]=custom;h.modifiers[custom]=true;error(setmetatable({},{__tostring=function()error('conversion failed')end}))end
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

test('unknown post-consumption ownership holds the shop payment and settles once through the existing thinker in both routes',()=>lua(`
for _,route in ipairs({'shop','cast'})do
 hero.items={};hero.modifiers={};hero.rejectRemove=false;E.playerLumber[0]=40;E.playerBonusLumber[0]=20
 local base=item(route=='shop'and 'item_ultimate_scepter'or 'item_ascended_aghanims_blessing')
 local read,remove=hero.GetItemInSlot,hero.RemoveItem
 hero.RemoveItem=function(self,it)remove(self,it);obscureDeletion(it);self.GetItemInSlot=function()error('post-consumption query failed')end end
 local count=removals;local fx=feedback
 local ok,result=pcall(function()if route=='shop'then return purchase()else return base:OnSpellStart()end end)
 assert(ok and not result and base.observedIsNull(base)and hero.enfosBlessingTransaction.phase=='consuming')
 assert(E:GetLumber(0)==(route=='shop'and 0 or 40)and E:GetBonusLumber(0)==(route=='shop'and 0 or 20)and feedback==fx)
 assert(thinker()==1 and removals==count+1 and hero.enfosBlessingTransaction and not hero.enfosBlessingTransaction.busy)
 hero.GetItemInSlot=read;restoreDeletion();assert(thinker()==1 and not hero.enfosBlessingTransaction and feedback==fx+1)
 thinker();assert(removals==count+1 and feedback==fx+1 and hero:HasModifier(custom)and hero:HasModifier(native))
 hero.RemoveItem=remove
end
`));

test('unknown retained consumption refunds exact ordinary and restricted funding alongside intervening gains',()=>lua(`
local base=item('item_ultimate_scepter');local read,remove=hero.GetItemInSlot,hero.RemoveItem
hero.RemoveItem=function(self,it)remove(self,it);obscureDeletion(it);self.GetItemInSlot=function()error('query unavailable')end end
assert(pcall(purchase)and hero.enfosBlessingTransaction and E:GetLumber(0)==0)
E:ModifyLumber(0,7,'during_pending');E:GrantBonusLumber(0,3,'during_pending_bonus')
assert(E:GetLumber(0)==10 and E:GetBonusLumber(0)==3)
hero.GetItemInSlot=read;restoreDeletion();thinker()
assert(not hero.enfosBlessingTransaction and hero.items[0]==base and E:GetLumber(0)==50 and E:GetBonusLumber(0)==23)
assert(not hero:HasModifier(custom)and not hero:HasModifier(native)and feedback==0 and removals==1)
thinker();assert(E:GetLumber(0)==50 and E:GetBonusLumber(0)==23)
`));

test('funding is reserved before native grant callbacks can spend or reenter the conversion',()=>lua(`
item('item_ultimate_scepter');hero.rejectRemove=false
hero.onGrant=function()assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and not E:ConvertLumberToGold(0,10)and not purchase())end
assert(purchase()and E:GetLumber(0)==0 and removals==1)
`));

test('query recovery never replays native consumption in any of the fifteen slots or either route',()=>lua(`
local cases=0
for _,route in ipairs({'shop','cast'})do for slot=0,14 do
 hero.items={};hero.modifiers={};hero.rejectRemove=false;E.playerLumber[0]=40;E.playerBonusLumber[0]=20
 local base=item(route=='shop'and 'item_ultimate_scepter'or 'item_ascended_aghanims_blessing',slot)
 local read,remove=hero.GetItemInSlot,hero.RemoveItem;local count=removals
 hero.RemoveItem=function(self,it)remove(self,it);obscureDeletion(it);self.GetItemInSlot=function()error('query unavailable')end end
 assert(pcall(function()if route=='shop'then purchase()else base:OnSpellStart()end end))
 thinker();thinker();assert(removals==count+1 and hero.enfosBlessingTransaction)
 hero.GetItemInSlot=read;restoreDeletion();thinker();assert(not hero.enfosBlessingTransaction and removals==count+1 and base:IsNull())
 assert(E:GetLumber(0)==(route=='shop'and 0 or 40)and E:GetBonusLumber(0)==(route=='shop'and 0 or 20))
 hero.RemoveItem=remove;cases=cases+1
end end
assert(cases==30)
`));

test('pending consumption retains payment and item identity across service rebinding, pause and death',()=>lua(`
local base=item('item_ultimate_scepter');hero.rejectRemove=false;local read,remove=hero.GetItemInSlot,hero.RemoveItem
hero.RemoveItem=function(self,it)remove(self,it);obscureDeletion(it);self.GetItemInSlot=function()error('query unavailable')end end
assert(pcall(purchase));local transaction=hero.enfosBlessingTransaction;assert(transaction and transaction.item==base and E:GetLumber(0)==0)
A:Init();E:Init();S:Init(E);assert(hero.enfosBlessingTransaction==transaction and E:GetLumber(0)==0)
hero.GetItemInSlot=read;restoreDeletion();paused=true;thinker();assert(hero.enfosBlessingTransaction==transaction and feedback==0)
paused=false;hero.dead=true;thinker();assert(hero.enfosBlessingTransaction==transaction and feedback==0)
hero.dead=false;thinker();assert(not hero.enfosBlessingTransaction and feedback==1 and removals==1 and E:GetLumber(0)==0)
`));

test('an after-commit settlement error retries only the idempotent payment receipt, never item consumption',()=>lua(`
item('item_ultimate_scepter');hero.rejectRemove=false;local settle=E.SettleAscendedLumber;local first=true
E.SettleAscendedLumber=function(self,receipt,consumed)local result=settle(self,receipt,consumed);if first then first=false;error('after settlement')end;return result end
local ok,result=pcall(purchase);assert(ok and not result and hero.enfosBlessingTransaction.phase=='settling'and E:GetLumber(0)==0 and feedback==0)
thinker();assert(not hero.enfosBlessingTransaction and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and feedback==1 and removals==1)
thinker();assert(feedback==1 and removals==1)
`));

test('optional economy logs and success feedback cannot interrupt payment or independently attempted report delivery',()=>lua(`
local reported=0;require('stats/match_report').AscendedPurchased=function()reported=reported+1 end
Log.Info=function()error('info failed')end;hero.EmitSound=function()error('sound failed')end
item('item_ultimate_scepter');hero.rejectRemove=false
local ok,result=pcall(purchase);assert(ok and result and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and not hero.enfosBlessingTransaction and reported==1 and updates==1)
`));

test('an old consuming callback cannot erase newer ownership or announce its success',()=>lua(`
item('item_ultimate_scepter');hero.rejectRemove=false;local remove=hero.RemoveItem;local newer={phase='granting'}
hero.RemoveItem=function(self,it)remove(self,it);self.enfosBlessingTransaction=newer end
local ok,result=pcall(purchase);assert(ok and not result and hero.enfosBlessingTransaction==newer and feedback==0 and updates==0)
assert(E:GetLumber(0)==0 and removals==1)
`));

test('Ascended payment receipts reserve bonus first and refund or commit exactly once without external callbacks',()=>lua(`
local receipt=E:ReserveAscendedLumber(0,30);assert(receipt and E:GetLumber(0)==10 and E:GetBonusLumber(0)==0)
E:ModifyLumber(0,5,'intervening');assert(E:SettleAscendedLumber(receipt,false))
assert(E:GetLumber(0)==45 and E:GetBonusLumber(0)==20 and E:SettleAscendedLumber(receipt,false))
assert(not E:SettleAscendedLumber(receipt,true)and E:GetLumber(0)==45)
local second=E:ReserveAscendedLumber(0,40);assert(second and E:SettleAscendedLumber(second,true)and E:SettleAscendedLumber(second,true))
assert(not E:SettleAscendedLumber(second,false)and E:GetLumber(0)==5 and E:GetBonusLumber(0)==0)
assert(not E:ReserveAscendedLumber(0,6)and E:GetLumber(0)==5)
`));

test('refund settlement remains idempotent after a thrown acknowledgement and preserves exact provenance',()=>lua(`
item('item_ultimate_scepter');local settle=E.SettleAscendedLumber;local first=true
E.SettleAscendedLumber=function(self,receipt,consumed)local result=settle(self,receipt,consumed);if first then first=false;error('after refund')end;return result end
local ok,result=pcall(purchase);assert(ok and not result and hero.enfosBlessingTransaction.phase=='settling'and E:GetLumber(0)==40 and E:GetBonusLumber(0)==20)
thinker();assert(not hero.enfosBlessingTransaction and E:GetLumber(0)==40 and E:GetBonusLumber(0)==20 and removals==1 and feedback==0)
assert(not hero:HasModifier(custom)and not hero:HasModifier(native))
`));

test('reentrant recovery during native removal cannot settle before its one submission returns',()=>lua(`
item('item_ultimate_scepter');hero.rejectRemove=false;local remove=hero.RemoveItem
hero.RemoveItem=function(self,it)
 assert(self.enfosBlessingTransaction.busy and not A:RecoverBlessingTransaction(self)and E:GetLumber(0)==0 and feedback==0)
 remove(self,it)
 assert(not A:RecoverBlessingTransaction(self)and self.enfosBlessingTransaction and feedback==0)
end
assert(purchase()and E:GetLumber(0)==0 and not hero.enfosBlessingTransaction and feedback==1 and removals==1)
`));

test('failed economy publication during pending consumption preserves its retry row and exact payment ownership',()=>lua(`
item('item_ultimate_scepter');hero.rejectRemove=false;local read,remove=hero.GetItemInSlot,hero.RemoveItem
E.SyncNetTable=function()error('row construction failed')end
hero.RemoveItem=function(self,it)remove(self,it);obscureDeletion(it);self.GetItemInSlot=function()error('query unavailable')end end
assert(pcall(purchase)and hero.enfosBlessingTransaction and E.pendingPublications[0]and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
hero.GetItemInSlot=read;restoreDeletion();thinker();assert(not hero.enfosBlessingTransaction and E.pendingPublications[0]and E:GetLumber(0)==0 and feedback==1)
`));

test('a quote that loses funding before reservation cannot grant, consume or refund money it never reserved',()=>lua(`
local base=item('item_ultimate_scepter');hero.rejectRemove=false
local reserve=E.ReserveAscendedLumber
E.ReserveAscendedLumber=function(self,id,amount)self.playerLumber[id]=10;self.playerBonusLumber[id]=5;return reserve(self,id,amount)end
local ok,result=pcall(purchase);assert(ok and not result and hero.items[0]==base and E:GetLumber(0)==10 and E:GetBonusLumber(0)==5)
assert(grants==0 and removals==0 and not hero.enfosBlessingTransaction and feedback==0)
`));

test('consumption recovery respects post-game retirement and never consumes or settles while the callback is retired',()=>lua(`
item('item_ultimate_scepter');hero.rejectRemove=false;local remove=hero.RemoveItem
hero.RemoveItem=function(self,it)remove(self,it);obscureDeletion(it);self.GetItemInSlot=function()error('query unavailable')end end
assert(pcall(purchase));local transaction=hero.enfosBlessingTransaction;assert(transaction and E:GetLumber(0)==0)
phase=8;assert(thinker()==nil and hero.enfosBlessingTransaction==transaction and feedback==0 and removals==1)
`));

test('legacy interrupted consumption without item or payment identity remains visible without crashing healthy updates',()=>lua(`
local legacy={phase='consuming',modifiers={custom,native}};hero.enfosBlessingTransaction=legacy
local count=0;Log.Error=function()count=count+1;error('diagnostic failed')end
assert(thinker()==1 and thinker()==1 and hero.enfosBlessingTransaction==legacy and not legacy.busy and count==1)
assert(E:GetLumber(0)==40 and E:GetBonusLumber(0)==20 and grants==0 and removals==0 and feedback==0 and updates==0)
`));

test('direct upgrade reconciliation defers provisional ownership in every active Blessing phase and resumes after release',()=>lua(`
hero.GetEntityIndex=function()return 901 end;hero.modifiers[native]=true
A.HasShard=function()return false end
local acquired=0;A.OnScepterAcquired=function(_,h,role)assert(h==hero and role=='Tank');h.modifiers.modifier_enfos_scepter_upgrade=true;acquired=acquired+1 end
for _,phase in ipairs({'granting','consuming','settling','rollback'})do
 local transaction={phase=phase};hero.enfosBlessingTransaction=transaction
 productionUpdate(A,hero,'Tank')
 assert(hero.enfosBlessingTransaction==transaction and not A.activeScepters[901]and not A.activeShards[901]and acquired==0)
end
hero.enfosBlessingTransaction=nil;productionUpdate(A,hero,'Tank');productionUpdate(A,hero,'Tank')
assert(A.activeScepters[901]and acquired==1)
`));

test('direct pending reconciliation preserves preexisting upgrade tracking without reading provisional native state',()=>lua(`
hero.GetEntityIndex=function()return 901 end;A.activeScepters[901]=true;A.activeShards[901]=true
A.HasScepter=function()error('pending ownership must not be read')end
hero.enfosBlessingTransaction={phase='settling'}
assert(pcall(productionUpdate,A,hero,'Tank')and A.activeScepters[901]and A.activeShards[901])
hero.enfosBlessingTransaction=nil;A.HasScepter=function()return false end;A.HasShard=function()return false end
local lost=0;A.OnScepterLost=function()lost=lost+1 end;A.OnShardLost=function()lost=lost+1 end
productionUpdate(A,hero,'Tank');assert(not A.activeScepters[901]and not A.activeShards[901]and lost==2)
`));

test('actual unknown consumption cannot acquire an upgrade through a nonperiodic caller before payment settlement',()=>lua(`
hero.GetEntityIndex=function()return 901 end;item('item_ultimate_scepter');hero.rejectRemove=false
local read,remove=hero.GetItemInSlot,hero.RemoveItem
hero.RemoveItem=function(self,it)remove(self,it);obscureDeletion(it);self.GetItemInSlot=function()error('query unavailable')end end
assert(pcall(purchase)and hero.enfosBlessingTransaction.phase=='consuming')
A.HasShard=function()return false end;local acquired=0;A.OnScepterAcquired=function()hero.modifiers.modifier_enfos_scepter_upgrade=true;acquired=acquired+1 end
productionUpdate(A,hero,'Tank');assert(not A.activeScepters[901]and acquired==0 and E:GetLumber(0)==0)
hero.GetItemInSlot=read;restoreDeletion();thinker();productionUpdate(A,hero,'Tank')
assert(not hero.enfosBlessingTransaction and A.activeScepters[901]and acquired==1 and E:GetLumber(0)==0)
`));

test('a live detached Blessing input cannot commit in either route or any owned slot, and late deletion never repeats removal',()=>lua(`
local cases=0
for _,route in ipairs({'shop','cast'})do for slot=0,14 do
 hero.items={};hero.modifiers={};E.playerLumber[0]=40;E.playerBonusLumber[0]=20
 local it=item(route=='shop'and 'item_ultimate_scepter'or 'item_ascended_aghanims_blessing',slot)
 hero.RemoveItem=function(self,handle)removals=removals+1;self.items[slot]=nil end
 local count,fx=removals,feedback
 local ok,result=pcall(function()if route=='shop'then return purchase()else return it:OnSpellStart()end end)
 local transaction=hero.enfosBlessingTransaction
 assert(ok and not result and transaction and transaction.phase=='consuming'and not transaction.busy and not it:IsNull()and feedback==fx)
 thinker();thinker();assert(hero.enfosBlessingTransaction==transaction and removals==count+1 and feedback==fx)
 it.removed=true;thinker();thinker()
 assert(not hero.enfosBlessingTransaction and removals==count+1 and feedback==fx+1)
 assert(E:GetLumber(0)==(route=='shop'and 0 or 40)and E:GetBonusLumber(0)==(route=='shop'and 0 or 20))
 cases=cases+1
end end
assert(cases==30)
`));

test('confirmed global deletion settles both routes despite unavailable original inventory reads',()=>lua(`
for _,route in ipairs({'shop','cast'})do
 hero.items={};hero.modifiers={};hero.rejectRemove=false;E.playerLumber[0]=40;E.playerBonusLumber[0]=20
 local it=item(route=='shop'and 'item_ultimate_scepter'or 'item_ascended_aghanims_blessing')
 local read,remove=hero.GetItemInSlot,hero.RemoveItem
 hero.RemoveItem=function(self,handle)remove(self,handle);self.GetItemInSlot=function()error('inventory unavailable')end end
 local fx,count=feedback,removals
 local ran=pcall(function()if route=='shop'then assert(purchase())else it:OnSpellStart()end end)
 assert(ran and it:IsNull()and not hero.enfosBlessingTransaction and feedback==fx+1 and removals==count+1)
 assert(E:GetLumber(0)==(route=='shop'and 0 or 40))
 hero.GetItemInSlot=read;hero.RemoveItem=remove
end
`));

test('nonboolean deletion evidence cannot commit detached items or refund retained items',()=>lua(`
for _,detach in ipairs({false,true})do
 hero.items={};hero.modifiers={};E.playerLumber[0]=40;E.playerBonusLumber[0]=20
 local it=item('item_ultimate_scepter');local value
 hero.RemoveItem=function(self,handle)removals=removals+1;if detach then self.items[0]=nil end;handle.IsNull=function()return value end end
 assert(not purchase());local transaction=hero.enfosBlessingTransaction
 assert(transaction and transaction.phase=='consuming'and E:GetLumber(0)==0 and feedback==0)
 for _,row in ipairs({{}, {v=0},{v=1},{v='true'},{v={}}})do
  value=row.v;thinker();assert(hero.enfosBlessingTransaction==transaction and not transaction.busy and E:GetLumber(0)==0 and feedback==0)
 end
 value=false;hero.items[0]=it;thinker()
 assert(not hero.enfosBlessingTransaction and E:GetLumber(0)==40 and E:GetBonusLumber(0)==20 and not hero:HasModifier(custom)and not hero:HasModifier(native))
end
`));

test('a thrown or absent deletion API retains the exact input and reserved funding without refunding an owned item',()=>lua(`
local it=item('item_ultimate_scepter');local read=it.IsNull
hero.RemoveItem=function(_,handle)removals=removals+1;handle.IsNull=function()error('query unavailable')end end
local ran,result=pcall(purchase);local transaction=hero.enfosBlessingTransaction
assert(ran and not result and transaction and transaction.phase=='consuming'and E:GetLumber(0)==0 and feedback==0)
it.IsNull=nil;thinker();assert(hero.enfosBlessingTransaction==transaction and not transaction.busy and E:GetLumber(0)==0)
it.IsNull=read;thinker();assert(not hero.enfosBlessingTransaction and E:GetLumber(0)==40 and E:GetBonusLumber(0)==20 and removals==1)
`));

test('a detached live input transferred elsewhere keeps its reservation until exact-item retention or deletion is known',()=>lua(`
local it=item('item_ultimate_scepter');local elsewhere={}
hero.RemoveItem=function(self,handle)removals=removals+1;self.items[0]=nil;elsewhere[1]=handle end
assert(not purchase());local transaction=hero.enfosBlessingTransaction
assert(transaction and elsewhere[1]==it and not it:IsNull()and E:GetLumber(0)==0 and feedback==0)
thinker();assert(hero.enfosBlessingTransaction==transaction and removals==1)
elsewhere[1]=nil;hero.items[14]=it;thinker()
assert(not hero.enfosBlessingTransaction and E:GetLumber(0)==40 and E:GetBonusLumber(0)==20 and feedback==0 and removals==1)
assert(not hero:HasModifier(custom)and not hero:HasModifier(native))
`));

test('a deletion observation callback cannot settle or clear a newer Blessing owner',()=>lua(`
local it=item('item_ultimate_scepter');local old;local newer={phase='granting'}
hero.RemoveItem=function(self,handle)
 removals=removals+1;self.items[0]=nil;old=self.enfosBlessingTransaction
 handle.IsNull=function()self.enfosBlessingTransaction=newer;return true end
end
local ran,result=pcall(purchase)
assert(ran and not result and old and not old.busy and hero.enfosBlessingTransaction==newer and feedback==0 and E:GetLumber(0)==0)
`));

test('a deletion observation callback cannot advance a changed phase or recursively settle the active input',()=>lua(`
local it=item('item_ultimate_scepter');local seen
hero.RemoveItem=function(self,handle)
 removals=removals+1;self.items[0]=nil
 handle.IsNull=function()
  local t=self.enfosBlessingTransaction;seen=t.busy and not A:RecoverBlessingTransaction(self)
  t.phase='rollback';return true
 end
end
local ran,result=pcall(purchase);local transaction=hero.enfosBlessingTransaction
assert(ran and not result and seen and transaction.phase=='rollback'and not transaction.busy and feedback==0 and E:GetLumber(0)==0)
`));

test('global-deletion Blessing contract is recorded in the data-only match snapshot',()=>lua(`
package.loaded['heroes/aghanim_manager']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).blessingConsumptionVersion=='blessing-consumption-2026-11-28-2')
assert(not package.loaded['heroes/aghanim_manager'])
`));

for(const [label,condition] of [['pause','paused=true'],['post-game','phase=8'],['disconnect','phase=9'],['authoritative end',"require('boons/boon_manager'):EndMatch()"]]){
 test(`new Blessing consumption rejects ${label} through item cast and the shared entry`,()=>lua(`
${condition}
hero.rejectRemove=false;local reserved=0
for _,route in ipairs({'cast','direct'})do
 hero.items={};hero.modifiers={}
 local it=item(route=='cast'and 'item_ascended_aghanims_blessing'or 'item_ultimate_scepter')
 local ran,result=pcall(function()if route=='cast'then return it:OnSpellStart()else return A:ConsumeBlessing(hero,it,{reserve=function()reserved=reserved+1;return true end})end end)
 assert(ran and not result and hero.items[0]==it and not it:IsNull()and not hero.enfosBlessingTransaction)
 assert(not hero:HasModifier(custom)and not hero:HasModifier(native))
end
assert(reserved==0 and grants==0 and removals==0 and cleanup==0 and feedback==0 and updates==0 and E:GetLumber(0)==40 and E:GetBonusLumber(0)==20)
`));
}

test('Blessing consumption preserves pregame availability and unpause without service reset',()=>lua(`
phase=6;hero.rejectRemove=false;local it=item('item_ascended_aghanims_blessing')
paused=true;it:OnSpellStart();assert(grants==0 and removals==0 and not it:IsNull()and not hero.enfosBlessingTransaction)
paused=false;it:OnSpellStart();assert(grants==2 and removals==1 and it:IsNull()and hero:HasModifier(custom)and hero:HasModifier(native)and feedback==1)
assert(E:GetLumber(0)==40 and E:GetBonusLumber(0)==20)
`));

test('new Blessing grants fail closed when required match APIs or terminal enum are unavailable',()=>lua(`
hero.rejectRemove=false;local it=item('item_ultimate_scepter')
local rule,state,pause,terminal=GameRules,GameRules.State_Get,GameRules.IsGamePaused,DOTA_GAMERULES_STATE_POST_GAME
for _,missing in ipairs({'rules','state','pause','enum'})do
 GameRules=rule;rule.State_Get=state;rule.IsGamePaused=pause;DOTA_GAMERULES_STATE_POST_GAME=terminal
 if missing=='rules'then GameRules=nil elseif missing=='state'then rule.State_Get=nil elseif missing=='pause'then rule.IsGamePaused=nil else DOTA_GAMERULES_STATE_POST_GAME=nil end
 local ran,result=pcall(A.ConsumeBlessing,A,hero,it)
 assert(ran and not result and not hero.enfosBlessingTransaction and not it:IsNull()and hero.items[0]==it)
end
assert(grants==0 and removals==0 and cleanup==0 and feedback==0 and E:GetLumber(0)==40)
`));

test('a rejected late Blessing entry cannot erase or refund an existing pending transaction',()=>lua(`
local pending={phase='consuming',item={},options={}};hero.enfosBlessingTransaction=pending
paused=true;local it=item('item_ascended_aghanims_blessing');it:OnSpellStart()
assert(hero.enfosBlessingTransaction==pending and grants==0 and removals==0 and cleanup==0 and feedback==0 and E:GetLumber(0)==40)
`));

test('actual Life elimination blocks a new Blessing grant before the native phase advances',()=>lua(`
function Vector(x,y,z)return {x=x,y=y,z=z}end
local winner;GameRules.SetGameWinner=function(_,team)winner=team end
local life=require('waves/life_core');life:Init();life:SetLife(3,0)
assert(life.isGameOver and winner==2 and phase==7)
hero.rejectRemove=false;local it=item('item_ascended_aghanims_blessing');it:OnSpellStart()
assert(not it:IsNull()and hero.items[0]==it and not hero.enfosBlessingTransaction and grants==0 and removals==0 and feedback==0 and E:GetLumber(0)==40)
`));

test('authoritative end freezes an unknown consumed Shop receipt before native phase transition',()=>lua(`
hero.rejectRemove=false;local it=item('item_ultimate_scepter');local remove=hero.RemoveItem
hero.RemoveItem=function(self,handle)remove(self,handle);obscureDeletion(handle)end
assert(not purchase());local t=hero.enfosBlessingTransaction;assert(t and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
restoreDeletion();require('boons/boon_manager'):EndMatch();assert(phase==7)
assert(thinker()==nil and hero.enfosBlessingTransaction==t and t.phase=='consuming'and feedback==0 and updates==0 and removals==1)
assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==t and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
`));

test('an already-authorized inline consumption finishes its captured payment once if native removal ends the match',()=>lua(`
hero.rejectRemove=false;item('item_ultimate_scepter');local remove=hero.RemoveItem
hero.RemoveItem=function(self,handle)remove(self,handle);require('boons/boon_manager'):EndMatch()end
assert(purchase()and not hero.enfosBlessingTransaction and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and removals==1 and feedback==0)
assert(thinker()==nil and removals==1 and feedback==0)
`));

test('an already-authorized inline consumption may finish its captured payment when native removal pauses the match',()=>lua(`
hero.rejectRemove=false;item('item_ultimate_scepter');local remove=hero.RemoveItem
hero.RemoveItem=function(self,handle)remove(self,handle);paused=true end
assert(purchase()and not hero.enfosBlessingTransaction and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and removals==1 and feedback==0)
local count=updates;assert(thinker()==1 and updates==count and removals==1 and feedback==0)
paused=false;assert(thinker()==1 and removals==1 and feedback==0)
`));
