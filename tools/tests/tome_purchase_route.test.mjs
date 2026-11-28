import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';

const revision=process.env.ENFOS_TOME_ROUTE_REVISION;
function historical(file){
  const r=spawnSync('git',['show',revision+':'+file],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);return r.stdout;
}
const items=parseKV(revision?historical('game/scripts/npc/npc_items_custom.txt'):fs.readFileSync('game/scripts/npc/npc_items_custom.txt','utf8')).DOTAItems;
let override='';
if(revision)for(const module of ['enfos_sametc','economy/native_shop'])override+="package.preload['"+module+"']=function(...)\n"+historical('game/scripts/vscripts/'+module+'.lua')+'\nend\n';
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return setmetatable(t,{__call=function(c)return setmetatable({},c)end})end
DOTA_UNIT_ORDER_PURCHASE_ITEM=16;DOTA_UNIT_ORDER_SELL_ITEM=17
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_ModifyGold_PurchaseConsumable=3
local phase=8;local gold=10000;local stats={str=0,agi=0,int=0};local forwards,observations=0,0
GameRules={State_Get=function()return phase end,IsGamePaused=function()return false end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
package.preload['spellbringer/manual_orders']=function()return {Forward=function()forwards=forwards+1 end}end
local hero={IsNull=function()return false end,IsAlive=function()return true end}
function hero:ModifyStrength(n)stats.str=stats.str+n end
function hero:ModifyAgility(n)stats.agi=stats.agi+n end
function hero:ModifyIntellect(n)stats.int=stats.int+n end
function hero:GetBaseStrength()return stats.str end
function hero:GetBaseAgility()return stats.agi end
function hero:GetBaseIntellect()return stats.int end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetSelectedHeroEntity=function()return hero end,
 GetTeam=function()return 2 end,GetGold=function()return gold end,
 SpendGold=function(_,id,n,reason)assert(id==0 and reason==3);gold=gold-n end}
local rows={};CustomNetTables={SetTableValue=function(_,_,key,row)rows[key]=row end}
local E=require('economy/economy_manager');E:Init()
require('enfos_sametc');local game=EnfosSametC()
local function order(name,kind,player)return {shop_item_name=name,order_type=kind or 16,issuer_player_id_const=player or 0,units={['0']=12}}end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('TOME_PURCHASE_ROUTE_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/TOME_PURCHASE_ROUTE_PASS/);
}

for(const stat of ['str','agi','int']){
  test(`${stat}: fixed-price inventory Tome is unavailable for native purchase`,()=>{
    const row=items['item_enfos_tome_'+stat];assert.equal(row.ItemPurchasable,'0');
    assert.equal(row.ItemCost,'500');assert.equal(row.ItemInitialCharges,'1');assert.equal(row.ScriptFile,'items/tomes');
  });
  test(`${stat}: installed root order filter cancels native Tome purchases before forwarding or optional diagnostics`,()=>lua(`
_G.EnfosSpellbringerOrderAudit=function()observations=observations+1;error('diagnostic unavailable')end
Log.Warn=function()error('optional warning unavailable')end
assert(game:OrderFilter(order('item_enfos_tome_${stat}'))==false)
assert(forwards==0 and observations==0 and gold==10000 and stats.${stat}==0 and E.tomePurchases[0].${stat}==0)
`));
  test(`${stat}: custom purchase remains available in pregame and uses one escalating authoritative count`,()=>lua(`
assert(E:PurchaseTome(0,'${stat}')and stats.${stat}==2 and gold==9500)
assert(E:GetTomeCost(0,'${stat}')==550 and E:PurchaseTome(0,'${stat}'))
assert(stats.${stat}==4 and gold==8950 and E.tomePurchases[0].${stat}==2)
assert(rows['0']['tome_${stat}_cost']==600 and rows['0']['tome_${stat}_count']==2)
for _,other in ipairs({'str','agi','int'})do if other~='${stat}'then assert(E:GetTomeCost(0,other)==500 and stats[other]==0)end end
`));
}

test('unrelated native items and original group orders continue through the existing forwarding path unchanged',()=>lua(`
for _,name in ipairs({'item_branches','item_blink','item_ultimate_scepter','item_ascended_bulwark','item_enfos_tome_str_other'})do
 local event=order(name);assert(game:OrderFilter(event)==true and event.shop_item_name==name and event.units['0']==12)
end
assert(forwards==5 and gold==10000 and stats.str==0)
assert(game:OrderFilter(order('item_enfos_tome_str',1))and forwards==6)
assert(game:OrderFilter(order('item_enfos_tome_int',17))and forwards==7)
`));
test('known native Tome purchase is rejected even without a valid player or ready player service',()=>lua(`
assert(game:OrderFilter(order('item_enfos_tome_str',16,23))==false)
PlayerResource=nil;assert(game:OrderFilter({shop_item_name='item_enfos_tome_int',order_type=16})==false)
assert(forwards==0)
`));
test('missing or malformed native item names cannot accidentally reject normal orders',()=>lua(`
for _,event in ipairs({{order_type=16},{order_type=16,shop_item_name=false},{order_type=16,shop_item_name={}},
 {order_type=16,shop_item_name='ITEM_ENFOS_TOME_STR'},{order_type=1,shop_item_name='item_enfos_tome_agi'}})do
 event.issuer_player_id_const=0;assert(game:OrderFilter(event)==true)
end
assert(forwards==5)
`));
test('Tome Knowledge keeps its approved growth effect in the canonical purchase path',()=>lua(`
local B=require('boons/boon_manager');B.teamStacks={[2]={tome_knowledge=1}}
assert(E:PurchaseTome(0,'str')and E:GetTomeCost(0,'str')==525)
assert(E:PurchaseTome(0,'str')and E:GetTomeCost(0,'str')==550 and stats.str==4 and gold==8975)
`));
test('purchase-route policy snapshot has no root runtime dependency',()=>lua(`
package.loaded['enfos_sametc']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).tomePurchaseRouteVersion=='tome-purchase-route-2026-11-28-1')
assert(not package.loaded['enfos_sametc'])
`));
