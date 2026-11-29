import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_MAX_PLAYERS=64
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_AbilityCost=7;DOTA_ModifyGold_SharedGold=18
DOTA_ModifyGold_PurchaseConsumable=3;DOTA_ModifyGold_SellItem=6
GameRules={State_Get=function() return 10 end,IsGamePaused=function() return false end}
local listeners,heroes,gold={},{},{}
local mutations,badNativeArguments=0,0
local function nativeInt(id)
 if type(id)~='number' or id~=id or id==math.huge or id==-math.huge
  or id~=math.floor(id) or math.abs(id)>2147483647 then
  badNativeArguments=badNativeArguments+1;error('documented int playerId required')
 end
end
local function valid(id) return id>=0 and id<64 and id~=22 end
local function item(name) return {IsNull=function(self) return self.removed==true end,
 GetAbilityName=function() return name end} end
for id=0,63 do
 gold[id]=10000
 heroes[id]={id=id,items={},stats=0,IsNull=function() return false end,IsAlive=function() return true end,
  IsRealHero=function() return true end,IsIllusion=function() return false end,
  IsClone=function() return false end,IsTempestDouble=function() return false end,
  GetPlayerID=function(self) return self.id end,GetTeamNumber=function() return 2 end,
  GetItemInSlot=function(self,slot) return self.items[slot] end,
  ModifyStrength=function(self,n) mutations=mutations+1;self.stats=self.stats+n end,
  GetBaseStrength=function(self)return self.stats end,
  RemoveItem=function(self,it) mutations=mutations+1;it.removed=true;for slot,value in pairs(self.items) do if value==it then self.items[slot]=nil end end end}
end
PlayerResource={IsValidPlayerID=function(_,id) nativeInt(id);return valid(id) end,
 GetTeam=function(_,id) nativeInt(id);return 2 end,GetConnectionState=function(_,id) nativeInt(id);return 2 end,
 GetSelectedHeroEntity=function(_,id) nativeInt(id);return valid(id) and heroes[id] or nil end,
 GetGold=function(_,id) nativeInt(id);return gold[id] end,
 SpendGold=function(_,id,n) nativeInt(id);mutations=mutations+1;gold[id]=gold[id]-n end,
 ModifyGold=function(_,id,n) nativeInt(id);mutations=mutations+1;gold[id]=gold[id]+n end}
CustomGameEventManager={RegisterListener=function(_,name,fn) listeners[name]=fn end}
CustomNetTables={SetTableValue=function() end}
local E=require('economy/economy_manager');E:Init()
local S=require('economy/ascended_shop');S:Init(E)
for id=0,23 do E.playerLumber[id]=200;E.playerBonusLumber[id]=30 end
local badIds={{label='nil'},{label='numeric string',value='1'},{label='boolean',value=true},
 {label='table',value={}},{label='fraction',value=1.5},{label='NaN',value=0/0},
 {label='+infinity',value=math.huge},{label='-infinity',value=-math.huge},{label='negative',value=-1},
 {label='huge',value=1e40},{label='first non-ledger ID',value=24},{label='last spectator ID',value=63},
 {label='outside native slots',value=64},{label='unoccupied team slot',value=22}}
local function rejects(label,fn,direct)
 local before=mutations
 local ok,result=pcall(fn)
 assert(ok,label..' must reject without a Lua/native-boundary error: '..tostring(result))
 if direct then assert(result==false,label..' must return false') end
 assert(mutations==before,label..' must not change Gold/stats/items')
 assert(E:GetLumber(0)==200 and E:GetBonusLumber(0)==30,label..' must preserve sender Lumber')
 assert(E:GetLumber(1)==200 and E:GetBonusLumber(1)==30,label..' must preserve recipient Lumber')
 assert(badNativeArguments==0,label..' must reject before passing malformed values to native int APIs')
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('Economy player ID contracts passed')\n", encoding: 'utf8'
  });
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /Economy player ID contracts passed/);
}

test('direct economy services reject malformed and out-of-ledger senders before native queries', () => lua(`
for _,bad in ipairs(badIds) do
 for _,request in ipairs({
  function() return E:ConvertGoldToLumber(bad.value,1000) end,
  function() return E:ConvertLumberToGold(bad.value,10) end,
  function() return E:PurchaseTome(bad.value,'str') end,
  function() return E:TransferGold(bad.value,1,500) end,
  function() return E:TransferLumber(bad.value,1,10) end}) do rejects(bad.label,request,true) end
end
`));

test('direct and registered transfer requests reject malformed recipients without debits or orphan ledger keys', () => lua(`
for _,bad in ipairs(badIds) do
 rejects(bad.label..' direct Gold',function() return E:TransferGold(0,bad.value,500) end,true)
 rejects(bad.label..' direct Lumber',function() return E:TransferLumber(0,bad.value,10) end,true)
 for _,name in ipairs({'enfos_transfer_gold','enfos_transfer_lumber'}) do
  rejects(bad.label..name,function() listeners[name](0,{PlayerID=0,recipient_id=bad.value,amount=10}) end,false)
 end
end
for key in pairs(E.playerLumber) do assert(type(key)=='number' and key>=0 and key<24 and key==math.floor(key)) end
`));

test('all registered economy listeners reject unusable sender identities including Ascended slot lookups', () => lua(`
for _,bad in ipairs(badIds) do
 for _,request in ipairs({
  {'enfos_convert_gold_to_lumber',{amount=1000}}, {'enfos_convert_lumber_to_gold',{amount=10}},
  {'enfos_buy_tome',{tome_type='str'}}, {'enfos_transfer_gold',{recipient_id=1,amount=500}},
  {'enfos_transfer_lumber',{recipient_id=1,amount=10}},
  {'enfos_buy_ascended_item',{ascended_id='item_ascended_thornplate'}}, {'enfos_sell_ascended_item',{slot=0}}}) do
  request[2].PlayerID=bad.value
  rejects(bad.label..request[1],function() listeners[request[1]](0,request[2]) end,false)
 end
end
`));

test('Ascended service checks reject unusable IDs before inventory lookup and sellback mutation', () => lua(`
local ascended=item('item_ascended_worldheart');heroes[0].items[0]=ascended
for _,bad in ipairs(badIds) do
 rejects(bad.label..' CanUpgrade',function() return S:CanUpgrade(bad.value,'item_ascended_thornplate') end,true)
 rejects(bad.label..' Sellback',function() return S:Sellback(bad.value,ascended) end,true)
end
assert(heroes[0].items[0]==ascended and not ascended.removed)
`));

test('native-valid IDs outside initialized economy slots cannot create a new ledger entry', () => lua(`
for _,id in ipairs({24,63}) do
 assert(PlayerResource:IsValidPlayerID(id),'fixture represents an engine-valid non-team slot')
 rejects('outside ledger '..id,function() return E:ConvertGoldToLumber(id,1000) end,true)
 assert(E.playerLumber[id]==nil and E.tomePurchases[id]==nil)
end
`));

test('first and final initialized player slots keep ordinary and restricted balances and normal request availability', () => lua(`
assert(E:TransferGold(0,23,837));assert(gold[0]==9163 and gold[23]==10837)
assert(E:TransferLumber(23,0,17));assert(E:GetLumber(23)==183 and E:GetLumber(0)==217)
assert(E:GetBonusLumber(23)==30 and E:GetBonusLumber(0)==30)
assert(E:ConvertGoldToLumber(23,1000));assert(E:ConvertLumberToGold(23,5))
assert(E:PurchaseTome(23,'str'));assert(heroes[23].stats==2 and E.tomePurchases[23].str==1)
heroes[23].items[0]=item('item_blade_mail')
assert(S:CanUpgrade(23,'item_ascended_thornplate'))
assert(badNativeArguments==0)
`));
