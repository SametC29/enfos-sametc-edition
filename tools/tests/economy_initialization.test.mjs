import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function Time() return 0 end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_PurchaseConsumable=3;DOTA_ModifyGold_SellItem=6;DOTA_ModifyGold_AbilityCost=7;DOTA_ModifyGold_SharedGold=18
GameRules={State_Get=function() return 10 end,IsGamePaused=function() return false end}
local warnings=0
require('lib/log');Log.Info=function() end;Log.Warn=function(_,scope) if scope=='economy' then warnings=warnings+1 end end
local listeners,gold,heroes,tables={},{[0]=10000,[1]=10000},{},{}
local registrationCount=0
local events={RegisterListener=function(_,name,fn)
 registrationCount=registrationCount+1
 listeners[name]=listeners[name] or {};table.insert(listeners[name],fn)
 return registrationCount
end}
CustomGameEventManager=events
local mode='ok'
CustomNetTables={SetTableValue=function(_,name,key,value)
 if name=='economy_state' and key=='0' and mode=='false' then return false end
 tables[name..'/'..key]=value;return true
end}
local function item(name) return {IsNull=function(self) return self.removed==true end,GetAbilityName=function() return name end} end
for id=0,1 do
 local h={items={},strength=0,IsNull=function() return false end,IsAlive=function() return true end}
 function h:GetItemInSlot(slot) return self.items[slot] end
 function h:TakeItem(it) for slot,value in pairs(self.items) do if value==it then self.items[slot]=nil end end end
 function h:AddItem(it)
  if self.rejectAdd then return end
  for slot=0,14 do if not self.items[slot] then self.items[slot]=it;return it end end
 end
 function h:SwapItems(a,b) self.items[a],self.items[b]=self.items[b],self.items[a] end
 function h:RemoveItem(it) self:TakeItem(it);it.removed=true end
 function h:ModifyStrength(n) self.strength=self.strength+n end
 function h:GetBaseStrength()return self.strength end
 heroes[id]=h
end
for actorId,actor in pairs(heroes) do
 actor.playerId=actorId;actor.team=actorId==2 and 3 or 2
 actor.IsRealHero=function()return true end;actor.IsIllusion=function()return false end
 actor.IsClone=function()return false end;actor.IsTempestDouble=function()return false end
 actor.GetPlayerID=function(self)return self.playerId end
 actor.GetTeamNumber=function(self)return self.team end
end
PlayerResource={IsValidPlayerID=function(_,id) return heroes[id]~=nil end,GetTeam=function() return 2 end,
 GetConnectionState=function() return 2 end,GetSelectedHeroEntity=function(_,id) return heroes[id] end,
 GetGold=function(_,id) return gold[id] end,
 SpendGold=function(_,id,n) gold[id]=gold[id]-n end,
 ModifyGold=function(_,id,n) gold[id]=gold[id]+n end}
function CreateItem(name) return item(name) end
function UTIL_Remove(it) it.removed=true end
local E=require('economy/economy_manager')
local S=require('economy/ascended_shop')
local function emit(name,event) for _,fn in ipairs(listeners[name] or {}) do fn(0,event) end end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:setup+body+"\nprint('ECONOMY_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/ECONOMY_INITIALIZATION_PASS/);
}

test('same-match economy initialization preserves earned funds, protected subset and paid Tome escalation',()=>lua(`
E:Init();E:ModifyLumber(0,20,'earned');E:GrantBonusLumber(0,7,'restricted')
assert(E:PurchaseTome(0,'str') and E:PurchaseTome(0,'str'))
assert(gold[0]==8950 and heroes[0].strength==4 and E:GetTomeCost(0,'str')==600)
E:Init();E:Init()
assert(E:GetLumber(0)==27 and E:GetBonusLumber(0)==7 and E:GetConvertibleLumber(0)==20,'reinitialization erased match funds')
assert(E.tomePurchases[0].str==2 and E:GetTomeCost(0,'str')==600,'reinitialization reset paid Tome escalation')
assert(gold[0]==8950 and heroes[0].strength==4)
assert(tables['economy_state/0'].lumber==27 and tables['economy_state/0'].tome_str_count==2)
`));

test('all five registered economy requests execute once after repeated initialization and registration',()=>lua(`
E:Init();E:Init();E:Init();E:RegisterEventHandlers()
local cases={
 {'enfos_convert_gold_to_lumber',{PlayerID=0,amount=1000},function() assert(gold[0]==9000 and E:GetLumber(0)==110) end},
 {'enfos_convert_lumber_to_gold',{PlayerID=0,amount=10},function() assert(gold[0]==10900 and E:GetLumber(0)==90) end},
 {'enfos_transfer_gold',{PlayerID=0,recipient_id=1,amount=100},function() assert(gold[0]==9900 and gold[1]==10100) end},
 {'enfos_transfer_lumber',{PlayerID=0,recipient_id=1,amount=10},function() assert(E:GetLumber(0)==90 and E:GetLumber(1)==10) end},
 {'enfos_buy_tome',{PlayerID=0,tome_type='str'},function() assert(gold[0]==9500 and heroes[0].strength==2 and E.tomePurchases[0].str==1) end},
}
for _,case in ipairs(cases) do
 gold[0],gold[1]=10000,10000;heroes[0].strength=0
 E.playerLumber[0],E.playerLumber[1]=100,0;E.playerBonusLumber[0]=10
 E.tomePurchases[0]={str=0,agi=0,int=0}
 emit(case[1],case[2]);case[3]()
 assert(#listeners[case[1]]==1,'duplicate native listener for '..case[1])
end
assert(registrationCount==5)
`));

test('temporarily unavailable event registration can be retried without losing earned currency',()=>lua(`
CustomGameEventManager=nil;E:Init();S:Init(E);E:ModifyLumber(0,17,'earned')
CustomGameEventManager={};E:Init();S:Init(E)
assert(E:GetLumber(0)==17 and registrationCount==0)
CustomGameEventManager=events;E:Init();S:Init(E);E:RegisterEventHandlers();S:RegisterEventHandlers()
assert(registrationCount==7 and E:GetLumber(0)==17)
emit('enfos_transfer_lumber',{PlayerID=0,recipient_id=1,amount=7})
assert(E:GetLumber(0)==10 and E:GetLumber(1)==7)
`));

test('Ascended listeners register once while real upgrade and sellback preserve protected provenance',()=>lua(`
E:Init();S:Init(E);S:Init(E);S:RegisterEventHandlers()
local buys,sales=0,0
local buy,sell=S.PurchaseUpgrade,S.Sellback
S.PurchaseUpgrade=function(self,...) buys=buys+1;return buy(self,...) end
S.Sellback=function(self,...) sales=sales+1;return sell(self,...) end
heroes[0].items[3]=item('item_blade_mail');E:GrantBonusLumber(0,55,'restricted')
emit('enfos_buy_ascended_item',{PlayerID=0,ascended_id='item_ascended_thornplate'})
local replacement=heroes[0].items[3]
assert(buys==1 and replacement.enfosAscendedBonusLumberSpent==55 and E:GetLumber(0)==0)
emit('enfos_sell_ascended_item',{PlayerID=0,slot=3})
assert(sales==1 and E:GetLumber(0)==49 and E:GetBonusLumber(0)==49)
assert(#listeners.enfos_buy_ascended_item==1 and #listeners.enfos_sell_ascended_item==1 and registrationCount==7)
`));

test('same-match reinitialization retains failed original-item recovery and its matching funding before retry',()=>lua(`
E:Init();S:Init(E);E:ModifyLumber(0,25,'earned');E:GrantBonusLumber(0,30,'restricted')
local original=item('item_blade_mail');heroes[0].items[3]=original;heroes[0].rejectAdd=true
assert(not S:PurchaseUpgrade(0,'item_ascended_thornplate'))
assert(S.pendingRestorations[0] and not original.removed)
E:Init();S:Init(E)
assert(E:GetLumber(0)==55 and E:GetBonusLumber(0)==30,'preserved item recovery lost its funding ledger')
assert(S.pendingRestorations[0] and not original.removed)
heroes[0].rejectAdd=false;assert(S:RecoverPendingItem(0,heroes[0],true))
assert(heroes[0].items[3]==original and S.pendingRestorations[0]==nil)
local ok,_,replacement=S:PurchaseUpgrade(0,'item_ascended_thornplate')
assert(ok and original.removed and replacement.enfosAscendedBonusLumberSpent==30 and E:GetLumber(0)==0)
`));

test('pending publication remains latest and warns once through service reinitialization',()=>lua(`
E:Init();mode='false';E:GrantBonusLumber(0,3,'restricted');E:ModifyLumber(0,10,'earned')
assert(warnings==1 and E.pendingPublications[0])
E:Init();E:Init()
assert(E:GetLumber(0)==13 and E:GetBonusLumber(0)==3 and warnings==1)
mode='ok';assert(E:RetryPublications())
assert(tables['economy_state/0'].lumber==13 and tables['economy_state/0'].lumber_bonus==3)
`));

test('first initialization of a fresh server module starts all match slots with zero funds and no Tome purchases',()=>lua(`
E:Init()
for id=0,23 do
 assert(E:GetLumber(id)==0 and E:GetBonusLumber(id)==0 and E:GetConvertibleLumber(id)==0)
 assert(E.tomePurchases[id].str==0 and E:GetTomeCost(id,'str')==500)
end
assert(registrationCount==5)
assert(require('waves/balance_config').Snapshot('normal',1,1).economyInitializationVersion=='economy-initialization-2026-11-26-1')
`));

test('partial registration retries only unregistered events, preserving earlier native listener IDs and balances',()=>lua(`
local nativeRegister=events.RegisterListener
local reject='enfos_transfer_gold';local failure='throw'
events.RegisterListener=function(self,name,fn)
 if name==reject then
  if failure=='throw' then error('injected pre-registration failure') end
  return false
 end
 return nativeRegister(self,name,fn)
end
assert(not pcall(E.Init,E) and registrationCount==2)
E:ModifyLumber(0,17,'earned')
failure='false';assert(not pcall(E.Init,E) and registrationCount==2)
reject=nil;E:Init();E:Init();assert(registrationCount==5 and E:GetLumber(0)==17)
assert(E.registeredEvents.enfos_convert_gold_to_lumber==1)
reject='enfos_sell_ascended_item';failure='throw'
assert(not pcall(S.Init,S,E) and registrationCount==6)
reject=nil;S:Init(E);S:Init(E);assert(registrationCount==7)
for _,callbacks in pairs(listeners) do assert(#callbacks==1) end
emit('enfos_transfer_lumber',{PlayerID=0,recipient_id=1,amount=7})
assert(E:GetLumber(0)==10 and E:GetLumber(1)==7)
`));
