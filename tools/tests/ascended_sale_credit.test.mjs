import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_ASCENDED_SALE_CREDIT_TEST_REVISION){
  for(const module of ['economy/ascended_shop','economy/economy_manager']){
    const r=spawnSync('git',['show',process.env.ENFOS_ASCENDED_SALE_CREDIT_TEST_REVISION+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function(...)\n"+r.stdout+'\nend\n';
  }
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;tests/?.lua;'..package.path
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
function class(t)t.__index=t;return t end
function Time()return 100 end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_ModifyGold_SellItem=6
GameRules={State_Get=function()return 10 end,IsGamePaused=function()return false end}
CustomGameEventManager={RegisterListener=function()end}
local rows={};CustomNetTables={SetTableValue=function(_,name,key,data)rows[name..'/'..key]=data end}
local gold=10000;local goldCalls={};local goldMode='ok';local goldHook
local hero={items={}}
function hero:IsNull()return false end
function hero:IsAlive()return true end
function hero:GetItemInSlot(slot)return self.items[slot]end
function hero:RemoveItem(it)
 if self.rejectRemove then return end
 for s,v in pairs(self.items)do if v==it then self.items[s]=nil end end
 it.removed=true;if self.onRemove then self.onRemove(it)end
end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)if id==0 then return hero end end,GetGold=function()return gold end,
 ModifyGold=function(_,id,n,reliable,reason)
  goldCalls[#goldCalls+1]={id=id,amount=n,reliable=reliable,reason=reason}
  if goldHook then goldHook()end
  if goldMode=='before'then error('before native Gold credit')end
  if goldMode=='unprintable'then error(setmetatable({},{__tostring=function()error('format failed')end}))end
  gold=gold+n;if goldMode=='after'then error('after native Gold credit')end
  return n
 end}
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init();E:ModifyLumber(0,11,'ordinary');E:GrantBonusLumber(0,7,'restricted')
local S=require('economy/ascended_shop');S:Init(E)
local function item(name,bonus,slot)
 local it={name=name or 'item_ascended_thornplate',enfosAscendedBonusLumberSpent=bonus or 30}
 function it:IsNull()return self.removed==true end
 function it:GetAbilityName()return self.name end
 hero.items[slot or 12]=it;return it
end
local function sale(it)return S:Sellback(0,it)end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('ASCENDED_SALE_CREDIT_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/ASCENDED_SALE_CREDIT_PASS/);
}

test('healthy sale preserves exact native reason, Gold and ordinary/restricted Lumber refunds',()=>lua(`
local it=item();local ok,g,l=sale(it)
assert(ok and g==2115 and l==49 and gold==12115 and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and E:GetConvertibleLumber(0)==33)
assert(#goldCalls==1 and goldCalls[1].id==0 and goldCalls[1].amount==2115 and goldCalls[1].reliable and goldCalls[1].reason==6)
assert(not sale(it)and #goldCalls==1 and E:GetLumber(0)==67)
`));
for(const mode of ['before','after','unprintable'])test(`native Gold ${mode} failure cannot lose or duplicate the known Lumber refund`,()=>lua(`
goldMode='${mode}';local it=item();local ran,ok,g,l,status=pcall(sale,it)
assert(ran and not ok and g==2115 and l==49 and status=='gold_outcome_unknown')
assert(E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and E:GetConvertibleLumber(0)==33)
assert(gold==${mode==='after'?12115:10000} and #goldCalls==1 and goldCalls[1].reason==6)
local receipt=it.enfosAscendedSaleReceipt
assert(receipt and receipt.lumberCredited and receipt.goldAttempted and not receipt.goldCallReturned)
assert(not sale(it)and #goldCalls==1 and E:GetLumber(0)==67)
local failure=S.saleCreditFailures[0];assert(failure.gold==2115 and failure.goldFailures==1)
`));
test('both Lumber components commit before native Gold callbacks observe or spend the refund',()=>lua(`
local observed;goldHook=function()observed={total=E:GetLumber(0),bonus=E:GetBonusLumber(0),convertible=E:GetConvertibleLumber(0)}end
local it=item();assert(sale(it))
assert(observed.total==67 and observed.bonus==34 and observed.convertible==33)
`));
test('economy logging and publication failure cannot interrupt either component or native Gold submission',()=>lua(`
Log.Info=function()error('optional log failed')end;E.SyncNetTable=function()error('optional publication failed')end
local ran,ok,g,l=pcall(sale,item())
assert(ran and ok and g==2115 and l==49 and gold==12115 and #goldCalls==1)
assert(E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and E.pendingPublications[0])
`));
test('uncertain Gold diagnostics aggregate per player without escaping or replaying any native mutation',()=>lua(`
local warnings=0;Log.Error=function()warnings=warnings+1;error('diagnostic failed')end;goldMode='before'
for n=1,2 do local ran,ok=pcall(sale,item(nil,nil,n));assert(ran and not ok)end
assert(#goldCalls==2 and gold==10000 and E:GetLumber(0)==116 and E:GetBonusLumber(0)==61)
assert(S.saleCreditFailures[0].gold==4230 and S.saleCreditFailures[0].goldFailures==2 and warnings==1)
local failures=S.saleCreditFailures;S:Init(E);assert(S.saleCreditFailures==failures and #goldCalls==2)
`));
test('pure refund receipt credits exactly once, preserves intervening balances and rejects foreign or invalid receipts',()=>lua(`
local receipt={economy=E,playerId=0,lumberRefund=49,bonusRefund=27}
assert(E:CreditAscendedRefund(receipt)and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34)
E:ModifyLumber(0,5,'intervening');assert(E:CreditAscendedRefund(receipt)and E:GetLumber(0)==72 and E:GetBonusLumber(0)==34)
assert(not E:CreditAscendedRefund({economy={},playerId=0,lumberRefund=49,bonusRefund=27}))
for _,entry in ipairs({{l=-1,b=0},{l=49,b=-1},{l=49,b=50},{l=0/0,b=0},{l=math.huge,b=0},{l=49.5,b=0}})do
 assert(not E:CreditAscendedRefund({economy=E,playerId=0,lumberRefund=entry.l,bonusRefund=entry.b}))
end
assert(E:GetLumber(0)==72 and E:GetBonusLumber(0)==34 and #goldCalls==0)
`));
test('a removal callback rebinding the shop cannot redirect the captured refund to a different economy',()=>lua(`
local other={CreditAscendedRefund=function()error('wrong economy owner')end}
hero.onRemove=function()S:Init(other)end
local it=item();local ran,ok=pcall(sale,it)
assert(ran and ok and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and gold==12115 and #goldCalls==1)
assert(it.enfosAscendedSaleReceipt.economy==E)
`));
test('native Gold callback reentry cannot credit the same sold item twice',()=>lua(`
local it=item();local reentered
goldHook=function()reentered=sale(it)end
assert(sale(it)and not reentered and #goldCalls==1 and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34)
`));
test('refused item removal creates no credit and leaves the explicit retry path available',()=>lua(`
local it=item();hero.rejectRemove=true
local ok,g,l=sale(it);assert(not ok and g==0 and l==0 and #goldCalls==0 and E:GetLumber(0)==18 and E:GetBonusLumber(0)==7)
assert(not it.enfosAscendedSaleResolved and not it.enfosAscendedSaleReceipt)
hero.rejectRemove=false;assert(sale(it)and #goldCalls==1 and E:GetLumber(0)==67)
`));
test('a post-removal warning failure cannot block either refund after observed consumption',()=>lua(`
hero.onRemove=function()error('after native removal')end;Log.Warn=function()error('warning failed')end
local ran,ok=pcall(sale,item())
assert(ran and ok and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and gold==12115 and #goldCalls==1)
`));
test('all catalog funding splits preserve restricted refunds at both rates despite native Gold failure',()=>lua(`
local favor=0;B.GetBonus=function(_,_,key)return key=='merchants_favor'and favor or 0 end;goldMode='before'
local cases=0
for _,f in ipairs({0,5})do favor=f;local rate=f==0 and 0.90 or 0.95
 for _,entry in ipairs(S.ITEMS)do for bonus=0,entry.lumber do
  E.playerLumber[0]=0;E.playerBonusLumber[0]=0;hero.items={}
  local it=item(entry.id,bonus);local ran,ok,g,l=pcall(sale,it)
  assert(ran and not ok and g==math.floor(entry.gold*rate)and l==math.floor(entry.lumber*rate))
  assert(E:GetLumber(0)==l and E:GetBonusLumber(0)==math.floor(bonus*rate))
  assert(E:GetConvertibleLumber(0)>=0 and E:GetConvertibleLumber(0)<=entry.lumber-bonus)
  assert(not sale(it));cases=cases+1
 end end
end
assert(cases>4000 and #goldCalls==cases and S.saleCreditFailures[0].goldFailures==cases)
`));

test('missing native Gold API is recorded as unsubmitted while the known Lumber credit remains exact',()=>lua(`
PlayerResource.ModifyGold=nil;local it=item()
local ran,ok,g,l,status=pcall(sale,it)
assert(ran and not ok and status=='gold_unavailable'and g==2115 and l==49 and #goldCalls==0 and gold==10000)
assert(E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and S.saleCreditFailures[0].goldOutcome=='unsubmitted')
assert(not it.enfosAscendedSaleReceipt.goldAttempted and not sale(it))
`));
test('required refund service readiness is checked before native item deletion',()=>lua(`
for _,kind in ipairs({'missing','uninitialized'})do
 local it=item();local bound=S.economyManager;local ledger=E.playerLumber
 if kind=='missing'then S.economyManager=nil else E.playerLumber=nil end
 local ran,ok,g,l=pcall(sale,it)
 assert(ran and not ok and g==0 and l==0 and not it:IsNull()and hero.items[12]==it and not it.enfosAscendedSaleResolved and #goldCalls==0)
 S.economyManager=bound;E.playerLumber=ledger
end
assert(E:GetLumber(0)==18 and E:GetBonusLumber(0)==7 and gold==10000)
`));
test('a refund acknowledgement error after the pure credit cannot duplicate or lose its known committed split',()=>lua(`
local credit=E.CreditAscendedRefund
E.CreditAscendedRefund=function(self,receipt)credit(self,receipt);error('after ledger acknowledgement')end
local it=item();local ran,ok=pcall(sale,it)
assert(ran and ok and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and gold==12115 and #goldCalls==1)
assert(not sale(it)and E:GetLumber(0)==67)
`));
test('failure diagnostics stay bounded to match slots and retain only bounded error text',()=>lua(`
local warnings=0;Log.Error=function()warnings=warnings+1 end
for _,id in ipairs({-1,24,64,math.huge,0/0,1.5,'0'})do assert(not S:RecordSaleCreditFailure(id,'gold',2115,'bad','unconfirmed'))end
assert(not next(S.saleCreditFailures))
for n=1,100 do assert(S:RecordSaleCreditFailure(0,'gold',2115,string.rep('x',10000),'unconfirmed'))end
assert(S.saleCreditFailures[0].gold==211500 and S.saleCreditFailures[0].goldFailures==100 and #S.saleCreditFailures[0].lastError==512 and warnings==1)
local count=0;for _ in pairs(S.saleCreditFailures)do count=count+1 end;assert(count==1)
`));
test('sale credit version is data-only and does not load shop runtime',()=>lua(`
package.loaded['economy/ascended_shop']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).ascendedSaleCreditVersion=='ascended-sale-credit-2026-11-28-1')
assert(not package.loaded['economy/ascended_shop'])
`));
