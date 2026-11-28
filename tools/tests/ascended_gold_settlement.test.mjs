import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const historical=process.env.ENFOS_ASCENDED_GOLD_REVISION;
let preload='';
if(historical)for(const module of ['economy/ascended_shop','economy/economy_manager']){
 const r=spawnSync('git',['show',`${historical}:game/scripts/vscripts/${module}.lua`],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);preload+=`package.preload['${module}']=function()\n${r.stdout}\nend\n`;
}
function lua(body){
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector()return{}end
local now,phase,paused=100,10,false
function Time()return now end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_ModifyGold_SellItem=6;DOTA_ModifyGold_PurchaseConsumable=3
DOTA_ModifyGold_AbilityCost=7;DOTA_ModifyGold_SharedGold=18
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
local gold={[0]=10000,[1]=1000};local mode='ok';local onGold,onCredit,onRemove
local credits,debits,removals=0,0,0;local reads=0
local hero={items={},stats=20,IsNull=function()return false end,IsAlive=function()return true end,
 GetItemInSlot=function(self,slot)return self.items[slot]end,
 GetBaseStrength=function(self)return self.stats end,ModifyStrength=function(self,n)self.stats=self.stats+n end}
function hero:RemoveItem(it)
 removals=removals+1
 for slot,value in pairs(self.items)do if value==it then self.items[slot]=nil end end
 it.removed=true;if onRemove then onRemove(it)end
end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 or id==1 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function()return hero end,GetConnectionState=function()return 2 end,
 GetGold=function(_,id)reads=reads+1;if onGold then return onGold(id)end;return gold[id]end,
 SpendGold=function(_,id,n)debits=debits+1;gold[id]=gold[id]-n end,
 ModifyGold=function(_,id,n,reliable,reason)
  credits=credits+1;assert(id==0 and n==2115 and reliable and reason==6)
  if mode=='before'then error('credit rejected before effect')end
  if mode=='refuse'then return n end
  gold[id]=gold[id]+(mode=='partial'and n-1 or n)
  if onCredit then onCredit()end
  if mode=='after'then error('credit raised after effect')end
  return 0
 end}
local rows,listeners={},{}
CustomNetTables={SetTableValue=function(_,name,key,row)rows[name..'/'..key]=row end}
CustomGameEventManager={RegisterListener=function(_,name,fn)listeners[name]=fn end}
${preload}
local E=require('economy/economy_manager');E:Init();E.playerLumber[0]=18;E.playerBonusLumber[0]=7
local S=require('economy/ascended_shop');S:Init(E)
local B=require('boons/boon_manager')
local function item(slot)
 local it={enfosAscendedBonusLumberSpent=30,IsNull=function(self)return self.removed==true end,
 GetAbilityName=function()return'item_ascended_thornplate'end}
 hero.items[slot or 12]=it;return it
end
local function sale(it)return S:Sellback(0,it)end
local function retry()now=now+2;S:RetryPendingSales()end
local function refunded()
 assert(E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and E:GetConvertibleLumber(0)==33)
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('ASCENDED_GOLD_SETTLEMENT_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/ASCENDED_GOLD_SETTLEMENT_PASS/);
}
test('healthy sale acknowledges exact observed Gold and preserves both Lumber components',()=>lua(`
local it=item();local ok,g,l=sale(it);assert(ok and g==2115 and l==49 and gold[0]==12115)
assert(it.enfosAscendedSaleReceipt.goldConfirmed==true and credits==1 and removals==1);refunded()
`));
for(const mode of ['refuse','partial','before'])test(`${mode} native credit is never reported as paid or repeated`,()=>lua(`
mode='${mode}';local it=item();local ok,g,l,status=sale(it)
assert(not ok and g==2115 and l==49 and status=='gold_outcome_unknown');refunded()
local r=it.enfosAscendedSaleReceipt
assert(r.goldAttempted and r.goldConfirmed~=true and not S.pendingSales[0])
assert(S.saleCreditFailures[0].goldFailures==1 and S.saleCreditFailures[0].goldOutcome=='unconfirmed')
mode='ok';for n=1,3 do retry();assert(not sale(it))end;assert(credits==1 and removals==1)
`));
test('an accepted-then-thrown credit is confirmed only by its immediate exact observed balance',()=>lua(`
mode='after';local it=item();assert(sale(it)and gold[0]==12115 and credits==1)
assert(it.enfosAscendedSaleReceipt.goldConfirmed and not it.enfosAscendedSaleReceipt.goldCallReturned)
assert(not S.saleCreditFailures[0]);retry();assert(credits==1);refunded()
`));
for(const value of ['nil',"'12115'",'0/0','math.huge'])test(`invalid immediate ${value} observation never confirms payment from a later matching balance`,()=>lua(`
onCredit=function()onGold=function()return ${value} end end
local it=item();local ok,_,_,status=sale(it)
assert(not ok and status=='gold_outcome_unknown'and it.enfosAscendedSaleReceipt.goldConfirmed~=true)
onGold=nil;retry();assert(credits==1 and not S.pendingSales[0]);refunded()
`));
test('an immediate observation exception cannot repeat an accepted native credit',()=>lua(`
onCredit=function()onGold=function()error('observation unavailable')end end
local it=item();assert(not sale(it)and gold[0]==12115)
onGold=nil;retry();assert(credits==1 and not it.enfosAscendedSaleReceipt.goldConfirmed);refunded()
`));
for(const value of ['nil',"'10000'",'-1','10000.5','0/0','math.huge','2147483647'])test(`unready pre-credit balance ${value} retains known unsubmitted payment without another item removal`,()=>lua(`
onGold=function()return ${value} end
local it=item();local ok,_,_,status=sale(it)
assert(not ok and status=='gold_unavailable'and S.pendingSales[0]and credits==0 and removals==1)
assert(not it.enfosAscendedSaleReceipt.goldAttempted);refunded()
onGold=nil;retry();assert(credits==1 and gold[0]==12115 and not S.pendingSales[0]);refunded()
`));
test('a captured native player service cannot redirect a removed item refund on rebinding',()=>lua(`
local original=PlayerResource
onRemove=function()PlayerResource=setmetatable({ModifyGold=function()error('wrong service')end},{__index=original})end
local it=item();assert(not sale(it)and S.pendingSales[0]and credits==0);refunded()
PlayerResource=original;retry();assert(credits==1 and not S.pendingSales[0]and gold[0]==12115)
`));
test('a missing named reason before deletion rejects without consuming the paid item',()=>lua(`
DOTA_ModifyGold_SellItem=nil;local it=item()
assert(not sale(it)and removals==0 and credits==0 and hero.items[12]==it)
DOTA_ModifyGold_SellItem=6;assert(sale(it))
`));
test('a credit function lost during the last balance query stays unsubmitted and recoverable',()=>lua(`
local native=PlayerResource.ModifyGold
onGold=function(id)PlayerResource.ModifyGold=nil;return gold[id]end
local it=item();assert(not sale(it)and S.pendingSales[0]and not it.enfosAscendedSaleReceipt.goldAttempted and credits==0)
onGold=nil;PlayerResource.ModifyGold=native;retry();assert(credits==1 and not S.pendingSales[0])
`));
for(const stage of ['balance','credit','observation'])test(`${stage} callback cannot reenter outgoing currency, Tome or ordinary Lumber mutations during the Gold observation`,()=>lua(`
local calls=0
local function nested()
 calls=calls+1
 assert(not E:ConvertGoldToLumber(0,1000)and not E:ConvertLumberToGold(0,1)and not E:TransferGold(0,1,100))
 assert(not E:PurchaseTome(0,'str')and not E:TransferLumber(0,1,1))
end
${stage==='balance'?"onGold=function(id)nested();return gold[id]end":stage==='credit'?"onCredit=nested":"onCredit=function()onGold=function(id)nested();return gold[id]end end"}
local it=item();assert(sale(it)and calls>0 and credits==1 and debits==0 and hero.stats==20);refunded()
assert(not E.currencyInFlight[0],'Gold observer guard leaked')
`));
test('an existing synchronous currency observation defers only the unsubmitted Gold refund',()=>lua(`
E.currencyInFlight[0]={};local it=item()
assert(not sale(it)and credits==0 and S.pendingSales[0]);refunded()
E.currencyInFlight[0]=nil;retry();assert(credits==1 and not S.pendingSales[0])
`));
test('a busy Tome observer defers refund Gold while an idle unknown Tome allows incoming refund',()=>lua(`
E.pendingTomePurchases[0]={phase='debit_unknown',busy=true};local it=item()
assert(not sale(it)and credits==0 and S.pendingSales[0]);refunded()
E.pendingTomePurchases[0].busy=false;retry();assert(credits==1 and not S.pendingSales[0])
`));
test('unknown outgoing currency does not permanently prevent an incoming sale refund',()=>lua(`
E.pendingCurrencyOperations[0]={phase='debit_unknown'}
local it=item();assert(sale(it)and credits==1 and gold[0]==12115);refunded()
`));
for(const stage of ['identity','quote','receipt'])test(`${stage} preparation reentry cannot sell a paid item twice`,()=>lua(`
local it=item();local entered=false;local attempts=0
local function nested()
 if entered then return end
 entered=true;attempts=attempts+1;assert(not sale(it),'sale preparation accepted reentry');entered=false
end
${stage==='identity'?"local name=it.GetAbilityName;it.GetAbilityName=function(self)nested();return name(self)end":stage==='quote'?"local bonus=B.GetBonus;B.GetBonus=function(self,team,key)nested();return bonus(self,team,key)end":"local prepare=E.PrepareAscendedRefund;E.PrepareAscendedRefund=function(self,...)nested();return prepare(self,...)end"}
assert(sale(it)and credits==1 and removals==1 and attempts>0);refunded()
`));
test('a preparation exception rejects cleanly and releases the slot for an explicit retry',()=>lua(`
local it=item();local name=it.GetAbilityName;it.GetAbilityName=function()error('identity query unavailable')end
local ran,accepted=pcall(sale,it);assert(ran and not accepted and removals==0 and credits==0)
it.GetAbilityName=name;assert(sale(it)and credits==1 and removals==1)
`));
test('same-match Init during a quote preserves preparation ownership and exact refund',()=>lua(`
local it=item();local prepare=E.PrepareAscendedRefund
E.PrepareAscendedRefund=function(self,...)
 S:Init(E);local nested=sale(it);assert(not nested);return prepare(self,...)
end
assert(sale(it)and credits==1 and removals==1);refunded()
`));
test('review: an item moved during the refund quote is rejected before removal and cannot reserve another holder\'s item',()=>lua(`
local it=item();local prepare=E.PrepareAscendedRefund
E.PrepareAscendedRefund=function(self,...)hero.items[12]=nil;return prepare(self,...)end
assert(not sale(it)and removals==0 and credits==0 and not it.enfosAscendedSaleResolved and not S.pendingSales[0])
assert(E:GetLumber(0)==18 and E:GetBonusLumber(0)==7)
`));
test('a required retry-clock exception releases both preparation and Gold observation fences',()=>lua(`
local clock=Time
onGold=function()Time=function()error('clock unavailable')end;return nil end
local it=item();local ran=pcall(sale,it)
assert(not ran and S.pendingSales[0]and not S.pendingSales[0].busy and not E.currencyInFlight[0])
assert(not S.preparingSales[0]and credits==0)
Time=clock;onGold=nil;retry();assert(credits==1 and not S.pendingSales[0]);refunded()
`));
test('an optional publication or diagnostic failure cannot undo acknowledgement or retain its observer',()=>lua(`
Log.Info=function()error('log unavailable')end;Log.Error=function()error('error log unavailable')end
E.SyncNetTable=function()error('UI unavailable')end
local it=item();assert(sale(it)and it.enfosAscendedSaleReceipt.goldConfirmed and not E.currencyInFlight[0]);refunded()
`));
test('pending unsubmitted Gold recovery respects pause and native terminal retirement',()=>lua(`
local native=PlayerResource.ModifyGold;PlayerResource.ModifyGold=nil;assert(not sale(item()))
PlayerResource.ModifyGold=native;paused=true;retry();assert(credits==0)
phase=11;paused=false;retry();assert(credits==0 and S.pendingSales[0])
`));
for(const state of ['pause','end'])test(`${state} reached by item deletion prevents immediate post-consumption credits`,()=>lua(`
onRemove=function()${state==='pause'?'paused=true':'B:EndMatch()'} end
local it=item();assert(not sale(it)and it:IsNull()and S.pendingSales[0]and credits==0 and E:GetLumber(0)==18)
assert(not it.enfosAscendedSaleReceipt.goldAttempted)
${state==='pause'?"paused=false;retry();assert(credits==1 and not S.pendingSales[0]);refunded()":"retry();assert(credits==0 and E:GetLumber(0)==18)"}
`));
test('a lifecycle closure in the final pre-credit balance query leaves Gold unsubmitted',()=>lua(`
onGold=function(id)B:EndMatch();return gold[id]end
local it=item();assert(not sale(it)and credits==0 and S.pendingSales[0]and not it.enfosAscendedSaleReceipt.goldAttempted);refunded()
retry();assert(credits==0)
`));
test('a preparation query cannot redirect the receipt to a newly bound economy',()=>lua(`
local it=item();local prepare=E.PrepareAscendedRefund
E.PrepareAscendedRefund=function(self,...)local r=prepare(self,...);S.economyManager={};return r end
assert(not sale(it)and removals==0 and credits==0 and E:GetLumber(0)==18 and not it.enfosAscendedSaleResolved)
`));
test('registered sale event shares the same failed-payment acknowledgement contract',()=>lua(`
mode='refuse';local it=item();listeners.enfos_sell_ascended_item(0,{PlayerID=0,slot=12})
assert(it:IsNull()and it.enfosAscendedSaleReceipt.goldConfirmed~=true and S.saleCreditFailures[0].goldFailures==1);refunded()
`));
test('unknown Gold credit never replays while delayed pure Lumber credit safely recovers',()=>lua(`
local credit=E.CreditAscendedRefund;E.CreditAscendedRefund=function()error('Lumber unavailable')end
mode='refuse';local it=item();assert(not sale(it)and credits==1 and S.pendingSales[0]and E:GetLumber(0)==18)
mode='ok';E.CreditAscendedRefund=credit;retry();assert(credits==1 and not S.pendingSales[0]);refunded()
assert(not it.enfosAscendedSaleReceipt.goldConfirmed and S.saleCreditFailures[0].goldFailures==1)
`));
(historical?test.skip:test)('Gold observation version is snapshotted as data without loading Shop runtime',()=>lua(`
package.loaded['economy/ascended_shop']=nil
assert(require('waves/balance_config').Snapshot('normal',1,1).ascendedGoldSettlementVersion=='ascended-gold-settlement-2026-11-28-1')
assert(not package.loaded['economy/ascended_shop'])
`));
