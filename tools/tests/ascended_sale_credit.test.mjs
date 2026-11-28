import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_ASCENDED_SALE_CREDIT_TEST_REVISION){
  for(const module of ['economy/ascended_shop','economy/economy_manager','enfos_sametc']){
    const r=spawnSync('git',['show',process.env.ENFOS_ASCENDED_SALE_CREDIT_TEST_REVISION+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function(...)\n"+r.stdout+'\nend\n';
  }
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;tests/?.lua;'..package.path
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
function class(t)t.__index=t;return t end
local now,phase,paused=100,10,false
function Time()return now end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_ModifyGold_SellItem=6
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
CustomGameEventManager={RegisterListener=function()end}
local rows={};CustomNetTables={SetTableValue=function(_,name,key,data)rows[name..'/'..key]=data end}
local gold=10000;local goldCalls={};local goldMode='ok';local goldHook;local removals=0
local hero={items={}}
function hero:IsNull()return false end
function hero:IsAlive()return not self.dead end
function hero:IsRealHero()return true end
function hero:IsIllusion()return false end
function hero:IsClone()return false end
function hero:IsTempestDouble()return false end
function hero:GetPlayerID()return 0 end
function hero:GetTeamNumber()return 2 end
function hero:GetItemInSlot(slot)return self.items[slot]end
function hero:RemoveItem(it)
 removals=removals+1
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
for(const mode of ['before','unprintable'])test(`native Gold ${mode} failure cannot lose or duplicate the known Lumber refund`,()=>lua(`
goldMode='${mode}';local it=item();local ran,ok,g,l,status=pcall(sale,it)
assert(ran and not ok and g==2115 and l==49 and status=='gold_outcome_unknown')
assert(E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and E:GetConvertibleLumber(0)==33)
assert(gold==${mode==='after'?12115:10000} and #goldCalls==1 and goldCalls[1].reason==6)
local receipt=it.enfosAscendedSaleReceipt
assert(receipt and receipt.lumberCredited and receipt.goldAttempted and not receipt.goldCallReturned)
assert(not sale(it)and #goldCalls==1 and E:GetLumber(0)==67)
local failure=S.saleCreditFailures[0];assert(failure.gold==2115 and failure.goldFailures==1)
`));
test('native Gold accepted-then-thrown credit is acknowledged by its immediate balance without replay',()=>lua(`
goldMode='after';local it=item();local ran,ok,g,l,status=pcall(sale,it)
assert(ran and ok and g==2115 and l==49 and gold==12115 and #goldCalls==1)
assert(it.enfosAscendedSaleReceipt.goldConfirmed and not it.enfosAscendedSaleReceipt.goldCallReturned)
assert(E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and not S.saleCreditFailures[0])
assert(not sale(it)and #goldCalls==1)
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

test('confirmed native deletion finishes even if inventory ownership lookup fails after consumption',()=>lua(`
local it=item();hero.onRemove=function()hero.GetItemInSlot=function()error('ownership query unavailable')end end
local ran,ok,g,l=pcall(sale,it)
assert(ran and ok and g==2115 and l==49 and it:IsNull()and gold==12115 and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34)
assert(removals==1 and #goldCalls==1 and not S.pendingSales[0])
`));

test('unknown sale observations survive rebinding and later settle the original quote without another removal',()=>lua(`
local it=item();local read=it.IsNull;local inventory=hero.GetItemInSlot
hero.onRemove=function(handle)handle.IsNull=function()error('deletion unavailable')end;hero.GetItemInSlot=function()error('ownership unavailable')end end
local ran,ok,g,l,status=pcall(sale,it)
assert(ran and not ok and status=='sale_observation_pending'and g==2115 and l==49)
local pending=S.pendingSales[0];assert(pending and pending.item==it and pending.receipt==it.enfosAscendedSaleReceipt and not pending.busy)
assert(E:GetLumber(0)==18 and gold==10000 and removals==1 and #goldCalls==0)
S:Init(E);E:Init();assert(S.pendingSales[0]==pending)
for n=1,40 do S:RetryPendingSales()end
assert(removals==1 and S.pendingSales[0]==pending and #goldCalls==0)
it.IsNull=read;hero.GetItemInSlot=inventory
E:ModifyLumber(0,5,'intervening');B.GetBonus=function()return 5 end;now=102;S:RetryPendingSales()
assert(not S.pendingSales[0]and removals==1 and #goldCalls==1 and gold==12115 and E:GetLumber(0)==72 and E:GetBonusLumber(0)==34)
S:RetryPendingSales();assert(#goldCalls==1 and E:GetLumber(0)==72)
`));

test('a detached live item authorizes no refund and remains reserved across actor transfer',()=>lua(`
local it=item();hero.RemoveItem=function(self,handle)removals=removals+1;self.items[12]=nil end
local ran,ok,_,_,status=pcall(sale,it)
assert(ran and not ok and status=='sale_observation_pending'and not it:IsNull()and S.pendingSales[0])
now=102;S:RetryPendingSales();assert(S.pendingSales[0]and #goldCalls==0 and E:GetLumber(0)==18 and removals==1)
it.removed=true;now=104;S:RetryPendingSales()
assert(not S.pendingSales[0]and #goldCalls==1 and E:GetLumber(0)==67 and removals==1)
`));

test('nonboolean deletion state cannot approve or cancel a pending sale',()=>lua(`
local it=item();local read=it.IsNull;local value
hero.onRemove=function(handle)handle.IsNull=function()return value end end
assert(not sale(it));local pending=S.pendingSales[0];assert(pending and #goldCalls==0 and E:GetLumber(0)==18)
for _,entry in ipairs({{}, {value=1},{value='true'},{value={}}})do
 value=entry.value;now=now+2;S:RetryPendingSales()
 assert(S.pendingSales[0]==pending and not pending.busy and #goldCalls==0 and removals==1)
end
it.IsNull=read;now=now+2;S:RetryPendingSales();assert(not S.pendingSales[0]and #goldCalls==1 and E:GetLumber(0)==67)
`));

test('a late retained-item observation rejects the old sale and permits only a new explicit removal request',()=>lua(`
local it=item();hero.rejectRemove=true;local read=hero.GetItemInSlot
hero.RemoveItem=function()removals=removals+1;hero.GetItemInSlot=function()error('ownership unavailable')end end
local ran,ok=pcall(sale,it);assert(ran and not ok and S.pendingSales[0]and #goldCalls==0)
hero.GetItemInSlot=read;now=102;S:RetryPendingSales()
assert(not S.pendingSales[0]and not it.enfosAscendedSaleResolved and not it.enfosAscendedSaleReceipt and removals==1 and E:GetLumber(0)==18)
hero.RemoveItem=function(self,handle)removals=removals+1;self.items[12]=nil;handle.removed=true end
assert(sale(it)and removals==2 and #goldCalls==1 and E:GetLumber(0)==67)
`));

test('removal reentry cannot recover or overwrite the in-flight sale with a different item',()=>lua(`
local it=item();local other=item('item_ascended_worldheart',0,3);local observed
hero.onRemove=function()
 local pending=S.pendingSales[0]
 local recovered=S:RecoverPendingSale(0,true);local sold=sale(other)
 observed={busy=pending and pending.busy,recovered=recovered,sold=sold,pending=pending}
end
assert(sale(it)and observed.busy and not observed.recovered and not observed.sold and removals==1 and #goldCalls==1)
assert(hero.items[3]==other and not S.pendingSales[0]and E:GetLumber(0)==67)
`));

test('known-unsubmitted native Gold recovers once when its API returns without another Lumber credit',()=>lua(`
local native=PlayerResource.ModifyGold;PlayerResource.ModifyGold=nil;local it=item()
assert(not sale(it));local pending=S.pendingSales[0]
assert(pending and pending.phase=='crediting'and pending.receipt.lumberCredited and not pending.receipt.goldAttempted and E:GetLumber(0)==67)
now=102;S:RetryPendingSales();assert(S.pendingSales[0]==pending and #goldCalls==0 and E:GetLumber(0)==67)
PlayerResource.ModifyGold=native;now=104;S:RetryPendingSales()
assert(not S.pendingSales[0]and #goldCalls==1 and gold==12115 and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34 and removals==1)
S:RetryPendingSales();assert(#goldCalls==1 and E:GetLumber(0)==67)
`));

test('an uncertain native Gold attempt is never replayed while a known-uncredited Lumber receipt later recovers',()=>lua(`
local credit=E.CreditAscendedRefund;E.CreditAscendedRefund=function()error('credit not yet available')end
PlayerResource.GetGold=function()if #goldCalls>0 then error('post-credit outcome unavailable')end;return gold end
goldMode='after';local it=item();local ran,ok=pcall(sale,it)
assert(ran and not ok and S.pendingSales[0]and gold==12115 and #goldCalls==1 and E:GetLumber(0)==18)
E.CreditAscendedRefund=credit;now=102;S:RetryPendingSales()
assert(not S.pendingSales[0]and #goldCalls==1 and E:GetLumber(0)==67 and E:GetBonusLumber(0)==34)
assert(S.saleCreditFailures[0].goldFailures==1 and S.saleCreditFailures[0].lumberFailures==1)
`));

test('missing API then uncertain native submission records one failed sale amount and never repeats it',()=>lua(`
local native=PlayerResource.ModifyGold;PlayerResource.ModifyGold=nil;assert(not sale(item()))
PlayerResource.GetGold=function()if #goldCalls>0 then error('post-credit outcome unavailable')end;return gold end
PlayerResource.ModifyGold=native;goldMode='after';now=102;S:RetryPendingSales()
assert(not S.pendingSales[0]and #goldCalls==1 and gold==12115 and E:GetLumber(0)==67)
assert(S.saleCreditFailures[0].gold==2115 and S.saleCreditFailures[0].goldFailures==1 and S.saleCreditFailures[0].goldOutcome=='unconfirmed')
S:RetryPendingSales();assert(#goldCalls==1)
`));

test('background sale recovery allows a dead original seller and stops during pause',()=>lua(`
local it=item();local read=it.IsNull
hero.onRemove=function(handle)handle.IsNull=function()error('unknown')end end
assert(not sale(it));local pending=S.pendingSales[0];it.IsNull=read;now=102
paused=true;S:RetryPendingSales();assert(S.pendingSales[0]==pending and #goldCalls==0)
paused=false;hero.dead=true;S:RetryPendingSales()
assert(not S.pendingSales[0]and #goldCalls==1 and E:GetLumber(0)==67 and removals==1)
`));

test('a finished match permanently freezes its unresolved sale instead of reviving it after a lower native state read',()=>lua(`
local it=item();local read=it.IsNull;hero.onRemove=function(handle)handle.IsNull=function()error('unknown')end end
assert(not sale(it));local pending=S.pendingSales[0];it.IsNull=read;now=102
phase=11;S:RetryPendingSales();assert(S.pendingSales[0]==pending and #goldCalls==0)
phase=10;S:RetryPendingSales();assert(S.pendingSales[0]==pending and #goldCalls==0 and E:GetLumber(0)==18)
`));

test('recovery does not redirect a captured sale after the selected hero or current economy changes',()=>lua(`
local it=item();local read=it.IsNull;hero.onRemove=function(handle)handle.IsNull=function()error('unknown')end end
assert(not sale(it));local pending=S.pendingSales[0]
S:Init({PrepareAscendedRefund=function()error('wrong economy')end});PlayerResource.GetSelectedHeroEntity=function()return nil end
it.IsNull=read;now=102;S:RetryPendingSales()
assert(not S.pendingSales[0]and pending.receipt.economy==E and E:GetLumber(0)==67 and gold==12115 and #goldCalls==1)
`));

test('old native callbacks cannot clear or credit a newer sale record',()=>lua(`
local it=item();local old;local newer={phase='observing'}
hero.onRemove=function()old=S.pendingSales[0];S.pendingSales[0]=newer end
local ran,ok=pcall(sale,it)
assert(ran and not ok and S.pendingSales[0]==newer and old and not old.busy and #goldCalls==0 and E:GetLumber(0)==18)
`));

test('actual root update reaches pending sale recovery before selected-hero delivery without reviving post-game work',()=>lua(`
local it=item();local read=it.IsNull;hero.onRemove=function(handle)handle.IsNull=function()error('unknown')end end
assert(not sale(it));local pending=S.pendingSales[0]
package.loaded['waves/rewards']={FlushGoldCredits=function()end,FlushXP=function()end}
package.loaded['heroes/health']={OnSpawn=function()end};package.loaded['economy/native_shop']={FollowHero=function()end}
function Vector(x,y,z)return {x=x,y=y,z=z}end;function AddFOWViewer()end
require('enfos_sametc');local root=setmetatable({playerHeroes={}},{__index=EnfosSametC})
root.TransferStashToInventory=function()end
it.IsNull=read;now=102;hero.dead=true
assert(root:OnThink()==0.25 and not S.pendingSales[0]and #goldCalls==1 and E:GetLumber(0)==67)
phase=11;assert(root:OnThink()==nil and #goldCalls==1)
`));

test('every catalog item and owned slot recovers delayed deletion with its exact refund quote',()=>lua(`
local cases=0;local expectedGold=10000
for _,entry in ipairs(S.ITEMS)do for slot=0,14 do
 hero.items={};E.playerLumber[0]=0;E.playerBonusLumber[0]=0
 local it=item(entry.id,entry.lumber,slot);local read=it.IsNull
 hero.onRemove=function(handle)handle.IsNull=function()error('unknown')end end
 local ran,ok=pcall(sale,it);assert(ran and not ok and S.pendingSales[0])
 it.IsNull=read;now=now+2;S:RetryPendingSales()
 expectedGold=expectedGold+math.floor(entry.gold*0.90)
 assert(not S.pendingSales[0]and E:GetLumber(0)==math.floor(entry.lumber*0.90)and E:GetConvertibleLumber(0)==0 and gold==expectedGold)
 cases=cases+1
end end
assert(cases==465 and removals==465 and #goldCalls==465)
`));

test('a changed sale phase cannot bypass deletion proof or authorize later refunds for a retained item',()=>lua(`
local it=item();local pending
hero.RemoveItem=function()removals=removals+1;pending=S.pendingSales[0];pending.phase='crediting'end
local ran,ok=pcall(sale,it)
assert(ran and not ok and S.pendingSales[0]==pending and not pending.busy and not it:IsNull()and hero.items[12]==it and #goldCalls==0 and E:GetLumber(0)==18)
now=102;S:RetryPendingSales();assert(S.pendingSales[0]==pending and #goldCalls==0 and E:GetLumber(0)==18 and removals==1)
`));

test('diagnostic outcome keys are restricted before they can allocate aggregate fields',()=>lua(`
for _,outcome in ipairs({'unexpected','unsubmitted_new','',string.rep('x',10000)})do
 assert(not S:RecordSaleCreditFailure(0,'gold',2115,'bad',outcome))
end
assert(not next(S.saleCreditFailures))
`));

test('sale recovery metadata is snapshotted without loading shop runtime',()=>lua(`
package.loaded['economy/ascended_shop']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).ascendedSaleRecoveryVersion=='ascended-sale-recovery-2026-11-28-1')
assert(not package.loaded['economy/ascended_shop'])
`));

test('a failed retry clock remains visible but cannot strand the sale busy latch or lose its receipt',()=>lua(`
local it=item();local read=it.IsNull;local clock=Time
hero.onRemove=function(handle)handle.IsNull=function()error('observation unavailable')end;Time=function()error('clock unavailable')end end
local ran=pcall(sale,it);local pending=S.pendingSales[0]
assert(not ran and pending and not pending.busy and removals==1 and #goldCalls==0 and E:GetLumber(0)==18)
Time=clock;it.IsNull=read;now=102;S:RetryPendingSales()
assert(not S.pendingSales[0]and removals==1 and #goldCalls==1 and E:GetLumber(0)==67)
`));
