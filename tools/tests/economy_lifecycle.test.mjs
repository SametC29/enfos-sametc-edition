import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_PRE_GAME=8;DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_GAMERULES_STATE_DISCONNECT=12
DOTA_ModifyGold_PurchaseConsumable=3;DOTA_ModifyGold_SellItem=6
DOTA_ModifyGold_AbilityCost=7;DOTA_ModifyGold_SharedGold=18
local phase,paused=10,false
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end}
local gold,heroes,listeners={},{},{}
local nativeCalls,writes=0,0
local function item(name) return {IsNull=function(self) return self.removed==true end,
 GetAbilityName=function() return name end} end
for id=0,2 do
 heroes[id]={items={},stats=0,IsNull=function() return false end,IsAlive=function() return true end,
  GetItemInSlot=function(self,slot) return self.items[slot] end,
  TakeItem=function(self,it) for slot,value in pairs(self.items) do if value==it then self.items[slot]=nil end end end,
  AddItem=function(self,it) nativeCalls=nativeCalls+1;self.items[0]=it;return it end,
  RemoveItem=function(self,it) nativeCalls=nativeCalls+1;self:TakeItem(it);it.removed=true end,
  SwapItems=function(self,a,b) self.items[a],self.items[b]=self.items[b],self.items[a] end,
  GetBaseStrength=function(self)return self.stats end,
  ModifyStrength=function(self,n) nativeCalls=nativeCalls+1;self.stats=self.stats+n end}
end
for actorId,actor in pairs(heroes) do
 actor.playerId=actorId;actor.team=actorId==2 and 3 or 2
 actor.IsRealHero=function()return true end;actor.IsIllusion=function()return false end
 actor.IsClone=function()return false end;actor.IsTempestDouble=function()return false end
 actor.GetPlayerID=function(self)return self.playerId end
 actor.GetTeamNumber=function(self)return self.team end
end
PlayerResource={IsValidPlayerID=function(_,id) return heroes[id]~=nil end,
 GetTeam=function(_,id) return id==2 and 3 or 2 end,GetConnectionState=function() return 2 end,
 GetSelectedHeroEntity=function(_,id) return heroes[id] end,GetGold=function(_,id) return gold[id] end,
 SpendGold=function(_,id,n) nativeCalls=nativeCalls+1;gold[id]=gold[id]-n end,
 ModifyGold=function(_,id,n) nativeCalls=nativeCalls+1;gold[id]=gold[id]+n end}
CustomGameEventManager={RegisterListener=function(_,name,callback) listeners[name]=callback end}
CustomNetTables={SetTableValue=function(_,name) if name=='economy_state' then writes=writes+1 end end}
CreateItem=function(name) nativeCalls=nativeCalls+1;return item(name) end
UTIL_Remove=function(it) nativeCalls=nativeCalls+1;it.removed=true end
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init();B:Init(nil,E,nil)
local S=require('economy/ascended_shop');S:Init(E)
local function prime()
 for id=0,2 do
  gold[id]=10000;E.playerLumber[id]=200;E.playerBonusLumber[id]=30
  E.tomePurchases[id]={str=0,agi=0,int=0};heroes[id].stats=0;heroes[id].items={}
 end
 heroes[0].items[0]=item('item_ascended_worldheart')
 heroes[0].items[3]=item('item_blade_mail')
end
local requests={
 {'enfos_convert_gold_to_lumber',{amount=1000},function() return E:ConvertGoldToLumber(0,1000) end},
 {'enfos_convert_lumber_to_gold',{amount=10},function() return E:ConvertLumberToGold(0,10) end},
 {'enfos_transfer_gold',{recipient_id=1,amount=100},function() return E:TransferGold(0,1,100) end},
 {'enfos_transfer_lumber',{recipient_id=1,amount=10},function() return E:TransferLumber(0,1,10) end},
 {'enfos_buy_tome',{tome_type='str'},function() return E:PurchaseTome(0,'str') end},
 {'enfos_buy_ascended_item',{ascended_id='item_ascended_thornplate'},function() return S:PurchaseUpgrade(0,'item_ascended_thornplate') end},
 {'enfos_sell_ascended_item',{slot=0},function() return S:Sellback(0,heroes[0].items[0]) end},
}
local function assertBlocked(events)
 for _,request in ipairs(requests) do
  prime();local beforeCalls,beforeWrites=nativeCalls,writes
  local base,sold=heroes[0].items[3],heroes[0].items[0]
  if events then request[2].PlayerID=0;listeners[request[1]](0,request[2])
  else assert(not request[3](),request[1]..' must reject a paused/ended match') end
  assert(nativeCalls==beforeCalls and writes==beforeWrites,request[1]..' must not mutate native state or economy tables')
  assert(heroes[0].items[3]==base and heroes[0].items[0]==sold and not sold.enfosAscendedSaleResolved)
  for id=0,2 do
   assert(gold[id]==10000 and E:GetLumber(id)==200 and E:GetBonusLumber(id)==30)
   assert(heroes[id].stats==0 and E.tomePurchases[id].str==0)
  end
 end
end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],
    {input:setup+body,encoding:'utf8'});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
}

test('pause rejects all seven custom economy operations through direct services and registered listeners',()=>lua(`
paused=true;assertBlocked(false);assertBlocked(true)
`));

test('post-game and disconnect reject economy writes even while their listeners remain registered',()=>lua(`
for _,state in ipairs({11,12}) do phase=state;assertBlocked(false);assertBlocked(true) end
`));

test('explicit match end closes trading before native game-state transition',()=>lua(`
B:EndMatch();assert(phase==10);assertBlocked(false);assertBlocked(true)
`));

test('Life elimination closes economy immediately while the native phase still reports active play',()=>lua(`
function Vector(x,y,z) return {x=x,y=y,z=z} end
local winner
GameRules.SetGameWinner=function(_,team) winner=team end
local life=require('waves/life_core');life:Init();life:SetLife(3,0)
assert(winner==2 and life.isGameOver and phase==10)
assertBlocked(false);assertBlocked(true)
`));

test('pregame and active play retain all operations, and unpause requires no service reset',()=>lua(`
paused=true;assertBlocked(true);paused=false
for _,state in ipairs({8,10}) do
 phase=state
 for _,request in ipairs(requests) do prime();assert(request[3](),request[1]..' must remain available') end
end
`));

test('intercepted native Ascended sell orders cannot bypass paused or terminal service validation',()=>lua(`
package.loaded['spellbringer/manual_orders']={Forward=function() end}
require('enfos_sametc');DOTA_UNIT_ORDER_SELL_ITEM=17
EntIndexToHScript=function() return heroes[0].items[0] end
for _,state in ipairs({10,11}) do
 phase=state;paused=state==10;prime()
 local before=nativeCalls
 assert(EnfosSametC:OrderFilter({issuer_player_id_const=0,order_type=17,entindex_ability=123})==false)
 assert(nativeCalls==before and gold[0]==10000 and E:GetLumber(0)==200)
 assert(heroes[0].items[0] and not heroes[0].items[0].enfosAscendedSaleResolved)
end
`));
