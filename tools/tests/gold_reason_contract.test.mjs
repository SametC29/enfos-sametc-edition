import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_CONNECTION_STATE_CONNECTED=2
-- Only documented native reasons used by these flows. No invented sale enum.
DOTA_ModifyGold_PurchaseConsumable=3;DOTA_ModifyGold_PurchaseItem=4
DOTA_ModifyGold_SellItem=6;DOTA_ModifyGold_CreepKill=13
local validReason={[3]=true,[4]=true,[6]=true,[13]=true}
GameRules={State_Get=function() return 10 end,IsGamePaused=function() return false end,
 GetGameModeEntity=function() return {SetContextThink=function() end} end}
function Dynamic_Wrap(t,name) return t[name] end
function ListenToGameEvent() return 1 end
local gold,received,net=10000,{},{}
local hero={items={}}
function hero:IsNull() return false end
function hero:IsAlive() return true end
function hero:GetLevel() return 1 end
function hero:GetItemInSlot(slot) return self.items[slot] end
function hero:RemoveItem(item) for slot,value in pairs(self.items) do if value==item then self.items[slot]=nil end end;item.removed=true end
local function item(name) return {IsNull=function(self) return self.removed==true end,
 GetAbilityName=function() return name end} end
local Stats
PlayerResource={IsValidPlayerID=function(_,id) return id==0 end,GetTeam=function() return 2 end,
 GetConnectionState=function() return 2 end,GetSelectedHeroEntity=function(_,id) return id==0 and hero or nil end,
 GetGold=function() return gold end,
 SpendGold=function(_,id,amount,reason) assert(validReason[reason]);gold=gold-amount end,
 ModifyGold=function(_,id,amount,reliable,reason)
  assert(type(reason)=='number' and validReason[reason],'ModifyGold requires a documented EDOTA_ModifyGold_Reason, not nil')
  local event={player_id_const=id,gold=amount,reason_const=reason}
  assert(Stats:GoldFilter(event));received[#received+1]=reason;gold=gold+event.gold
  return event.gold
 end}
CustomGameEventManager={RegisterListener=function() end}
CustomNetTables={SetTableValue=function(_,name,key,data) net[name..'/'..key]=data end}
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init();B:Init(nil,E,nil)
local Shop=require('economy/ascended_shop');Shop:Init(E)
Stats=require('stats/scoreboard_manager');Stats:Init()
`;
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],
    {input:setup+body,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
  assert.equal(result.stderr,'',result.stdout+result.stderr);
}

test('Lumber liquidation supplies the documented sale reason and preserves restricted funds',()=>lua(`
E:ModifyLumber(0,10,'fixture');E:GrantBonusLumber(0,3,'fixture_bonus')
local ok,amount=E:ConvertLumberToGold(0,10)
assert(ok and amount==900 and gold==10900 and received[1]==DOTA_ModifyGold_SellItem)
assert(E:GetLumber(0)==3 and E:GetBonusLumber(0)==3 and E:GetConvertibleLumber(0)==0)
assert(not E:ConvertLumberToGold(0,1) and #received==1)
`));

test('Ascended sale uses a supported native reason, preserves bonus provenance and cannot replay',()=>lua(`
local sold=item('item_ascended_thornplate');sold.enfosAscendedBonusLumberSpent=55;hero.items[0]=sold
local ok,g,l=Shop:Sellback(0,sold)
assert(ok and g==math.floor(Shop.LOOKUP['item_ascended_thornplate'].gold*0.9) and l==49)
assert(gold==10000+g and received[1]==DOTA_ModifyGold_SellItem)
assert(E:GetBonusLumber(0)==49 and E:GetConvertibleLumber(0)==0)
assert(not Shop:Sellback(0,sold) and #received==1)
`));

test('real scoreboard filtering excludes sale/conversion returns while still counting kill Gold',()=>lua(`
PlayerResource:ModifyGold(0,100,true,DOTA_ModifyGold_CreepKill)
E:ModifyLumber(0,10,'fixture');assert(E:ConvertLumberToGold(0,10))
local sold=item('item_ascended_worldheart');hero.items[0]=sold;assert(Shop:Sellback(0,sold))
Stats:SyncPlayer(0)
assert(Stats.stats[0].goldEarned==100 and net['player_stats/0'].gold_earned==100)
assert(gold==10100+900+math.floor(Shop.LOOKUP['item_ascended_worldheart'].gold*0.9))
assert(#received==3 and received[2]==6 and received[3]==6)
`));
