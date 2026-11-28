import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const historical=process.env.ENFOS_CURRENCY_SETTLEMENT_REVISION;
let preload='';
if(historical){
  const old=spawnSync('git',['show',`${historical}:game/scripts/vscripts/economy/economy_manager.lua`],{encoding:'utf8'});
  assert.equal(old.status,0,old.stderr);
  preload=`package.preload['economy/economy_manager']=function()\n${old.stdout}\nend\n`;
}
function lua(body){
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector()return{}end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_ModifyGold_PurchaseConsumable=3;DOTA_ModifyGold_SellItem=6
DOTA_ModifyGold_AbilityCost=7;DOTA_ModifyGold_SharedGold=18
local phase,paused=8,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local gold,teams,states={[0]=10000,[1]=1000,[2]=1000},{[0]=2,[1]=2,[2]=3},{[0]=2,[1]=2,[2]=2}
local debits,credits=0,0;local debitMode,creditMode=nil,nil
local onDebit,onCredit,onGold=nil,nil,nil
local rows,listeners={},{}
local hero={stats=20,IsNull=function()return false end,IsAlive=function()return true end,
 GetBaseStrength=function(self)return self.stats end,ModifyStrength=function(self,n)self.stats=self.stats+n end}
PlayerResource={IsValidPlayerID=function(_,id)return teams[id]~=nil end,GetTeam=function(_,id)return teams[id]end,
 GetConnectionState=function(_,id)return states[id]end,GetSelectedHeroEntity=function()return hero end,
 GetGold=function(_,id)if onGold then return onGold(id)end;return gold[id]end,
 SpendGold=function(_,id,n,reason)
  assert(n>0 and n%1==0 and n<=2147483647 and (reason==3 or reason==7));debits=debits+1
  if debitMode=='before'then error('debit before effect')end
  if debitMode=='refuse'then return false end
  gold[id]=gold[id]-n;if onDebit then onDebit(id,n)end
  if debitMode=='after'then error('debit after effect')end
 end,
 ModifyGold=function(_,id,n,reliable,reason)
  assert(n>0 and n%1==0 and n<=2147483647 and reliable and (reason==6 or reason==18));credits=credits+1
  if creditMode=='before'then error('credit before effect')end
  if creditMode=='refuse'then return n end
  gold[id]=gold[id]+n;if onCredit then onCredit(id,n)end
  if creditMode=='after'then error('credit after effect')end
  return 0
 end}
CustomNetTables={SetTableValue=function(_,_,key,row)rows[key]=row end}
CustomGameEventManager={RegisterListener=function(_,name,fn)listeners[name]=fn end}
${preload}
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init()
E.playerLumber[0]=100;E.playerBonusLumber[0]=30
local function pending(id)return E.pendingCurrencyOperations and E.pendingCurrencyOperations[id or 0]end
local function request(kind)
 if kind=='exchange'then return E:ConvertGoldToLumber(0,1000)end
 if kind=='redeem'then return E:ConvertLumberToGold(0,10)end
 return E:TransferGold(0,1,100)
end
local function tick()E:RetryPendingCurrencyOperations()end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('CURRENCY_SETTLEMENT_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/CURRENCY_SETTLEMENT_PASS/);
}
for(const kind of ['exchange','redeem','gift'])test(`${kind}: healthy pregame settlement preserves rates, protected funds and return values`,()=>lua(`
local ok,a,b,c=request('${kind}');assert(ok and not pending())
${kind==='exchange'?"assert(a==10 and b==1000 and c==0 and gold[0]==9000 and E:GetLumber(0)==110 and E:GetBonusLumber(0)==30 and debits==1 and credits==0)":kind==='redeem'?"assert(a==900 and gold[0]==10900 and E:GetLumber(0)==90 and E:GetBonusLumber(0)==30 and debits==0 and credits==1)":"assert(gold[0]==9900 and gold[1]==1100 and debits==1 and credits==1)"}
`));
for(const kind of ['exchange','gift'])for(const mode of ['refuse','before'])test(`${kind}: ${mode} debit grants no paired credit and cannot be resubmitted`,()=>lua(`
debitMode='${mode}';assert(not request('${kind}'))
assert(gold[0]==10000 and E:GetLumber(0)==100 and gold[1]==1000 and credits==0 and debits==1)
assert(pending().phase=='debit_unknown'and rows['0'].currency_pending==1)
debitMode=nil;for n=1,3 do assert(not request('${kind}'));tick()end
assert(debits==1 and credits==0 and E:GetLumber(0)==100)
`));
for(const kind of ['exchange','gift'])test(`${kind}: accepted-then-thrown debit uses only the immediate observed decrement`,()=>lua(`
debitMode='after';assert(request('${kind}'));assert(debits==1 and not pending())
assert(${kind==='exchange'?"gold[0]==9000 and E:GetLumber(0)==110":"gold[0]==9900 and gold[1]==1100 and credits==1"})
`));
for(const kind of ['redeem','gift'])for(const mode of ['refuse','before','after'])test(`${kind}: ${mode} credit is observed once and unknown outcomes never replay`,()=>lua(`
creditMode='${mode}';local ok=request('${kind}')
assert(ok==${mode==='after'?'true':'false'} and credits==1)
${mode==='after'?"assert(not pending())":"assert(pending().phase=='credit_unknown');creditMode=nil;for n=1,3 do tick();assert(not request('"+kind+"'))end;assert(credits==1)"}
assert(${kind==='redeem'?"E:GetLumber(0)==90 and E:GetBonusLumber(0)==30":"gold[0]==9900 and debits==1"})
`));
for(const kind of ['exchange','gift'])test(`${kind}: a missing immediate debit observation is not promoted by a later matching balance`,()=>lua(`
onDebit=function()onGold=function()error('post-debit read unavailable')end end
assert(not request('${kind}')and pending().phase=='debit_unknown')
onGold=nil;tick();assert(pending()and debits==1 and credits==0 and E:GetLumber(0)==100)
`));
for(const kind of ['redeem','gift'])test(`${kind}: unavailable post-credit observation holds the submitted credit without replay`,()=>lua(`
onCredit=function()onGold=function()return nil end end
assert(not request('${kind}')and pending().phase=='credit_unknown')
onGold=nil;tick();assert(credits==1 and pending())
`));
test('captured exchange bonus is credited atomically and stays restricted after later Boon changes',()=>lua(`
B.teamStacks={[2]={efficient_exchange=3}}
onDebit=function()B.teamStacks[2].efficient_exchange=0 end
local count=0;CustomNetTables.SetTableValue=function(_,_,_,row)
 assert(E:GetLumber(0)==113 and E:GetBonusLumber(0)==33);count=count+1
end
local ok,n,cost,bonus=request('exchange')
assert(ok and n==13 and cost==1000 and bonus==3 and count>0 and E:GetConvertibleLumber(0)==80)
assert(not E:ConvertLumberToGold(0,81)and not E:TransferLumber(0,1,81))
`));
test('a known paid unsubmitted Lumber credit resumes without another Gold debit',()=>lua(`
local credit=E.CreditAscendedRefund
E.CreditAscendedRefund=function()error('ledger credit unavailable')end
assert(not request('exchange')and pending().phase=='lumber_ready'and gold[0]==9000 and E:GetLumber(0)==100)
E.CreditAscendedRefund=credit;tick();tick()
assert(not pending()and debits==1 and E:GetLumber(0)==110 and rows['0'].currency_pending==0)
`));
test('an accepted-then-thrown pure Lumber receipt cannot grant a second credit',()=>lua(`
local credit=E.CreditAscendedRefund
E.CreditAscendedRefund=function(self,r)credit(self,r);error('raised after ledger credit')end
assert(not request('exchange')and E:GetLumber(0)==110 and pending())
E.CreditAscendedRefund=credit;tick();assert(not pending()and E:GetLumber(0)==110 and debits==1)
`));
test('a gift with a known debit waits for missing unsubmitted credit API and survives sender disconnect',()=>lua(`
local credit=PlayerResource.ModifyGold
onDebit=function()PlayerResource.ModifyGold=nil;states[0]=3 end
assert(not request('gift')and pending().phase=='credit_ready'and credits==0 and debits==1)
assert(not (E.currencyInFlight and E.currencyInFlight[1]),'uncertain gift held its recipient')
PlayerResource.ModifyGold=credit;tick();assert(not pending()and gold[1]==1100 and credits==1 and debits==1)
`));
test('a recipient can act while another initiator holds an unknown gift',()=>lua(`
creditMode='refuse';assert(not request('gift'))
creditMode=nil;assert(E:ConvertGoldToLumber(1,1000));assert(gold[1]==0 and E:GetLumber(1)==10)
assert(pending(0)and not pending(1))
`));
test('a gift credit waits for the original team context before submission',()=>lua(`
onDebit=function()teams[1]=3 end
assert(not request('gift')and pending().phase=='credit_ready'and credits==0)
tick();assert(credits==0);teams[1]=2;tick();assert(not pending()and credits==1 and gold[1]==1100)
`));
for(const kind of ['exchange','redeem','gift'])for(const hook of ['query','effect','publish'])test(`${kind}: ${hook} reentry cannot enter another currency or Tome purchase`,()=>lua(`
local nested=0
local function reenter()
 nested=nested+1
 assert(not request('exchange')and not request('redeem')and not request('gift')and not E:PurchaseTome(0,'str'))
end
${hook==='query'?"local read=PlayerResource.GetGold;PlayerResource.GetGold=function(self,id)reenter();return read(self,id)end":hook==='effect'?(kind==='redeem'?"onCredit=reenter":"onDebit=reenter"):"CustomNetTables.SetTableValue=reenter"}
assert(request('${kind}')and nested>0 and not pending())
assert(debits==${kind==='redeem'?0:1} and credits==${kind==='exchange'?0:1} and hero.stats==20)
`));
for(const kind of ['exchange','redeem','gift'])test(`${kind}: initial read failure rejects before payment and releases its reservation`,()=>lua(`
onGold=function()error('read not ready')end
assert(not request('${kind}')and debits==0 and credits==0 and E:GetLumber(0)==100 and not pending())
onGold=nil;assert(request('${kind}'))
`));
for(const kind of ['exchange','redeem','gift'])test(`${kind}: logging, snapshot and warning failures cannot interrupt known settlement`,()=>lua(`
Log.Info=function()error('log sink')end;Log.Warn=function()error('warning sink')end
CustomNetTables.SetTableValue=function()error('transport')end
assert(request('${kind}')and not pending()and E.pendingPublications[0])
CustomNetTables.SetTableValue=function(_,_,key,row)rows[key]=row end
E:RetryPublications();assert(not E.pendingPublications[0]and rows['0'].currency_pending==0)
`));
test('same-match Init keeps an unknown currency receipt and releases only synchronous guards',()=>lua(`
debitMode='refuse';assert(not request('exchange'));local receipt=pending()
E:Init();assert(pending()==receipt and not E.currencyInFlight[0])
debitMode=nil;assert(not request('gift')and not E:PurchaseTome(0,'str')and debits==1)
`));
test('a current Tome receipt prevents starting a new outgoing native currency operation',()=>lua(`
E.pendingTomePurchases[0]={phase='debit_unknown',busy=false}
assert(not request('exchange')and not request('redeem')and not request('gift'))
assert(debits==0 and credits==0 and E:GetLumber(0)==100)
`));
test('a busy recipient Tome prevents gift submission but an idle unknown receipt permits an incoming gift',()=>lua(`
E.pendingTomePurchases[1]={phase='debit_unknown',busy=true}
assert(not request('gift')and debits==0)
E.pendingTomePurchases[1].busy=false;assert(request('gift')and gold[1]==1100)
`));
test('a synchronous Lumber transfer observer cannot start a native currency operation for its participants',()=>lua(`
CustomNetTables.SetTableValue=function()assert(not request('exchange')and not request('gift'))end
assert(E:TransferLumber(0,1,10)and debits==0 and credits==0)
`));
test('unknown native Gold outcomes do not prevent a later pure ordinary Lumber transfer',()=>lua(`
debitMode='refuse';assert(not request('exchange'))
assert(E:TransferLumber(0,1,10)and E:GetLumber(0)==90 and E:GetBonusLumber(0)==30)
`));
for(const kind of ['exchange','redeem','gift'])test(`${kind}: replaced ledger identity during a query rejects before native effects`,()=>lua(`
local original=E.playerLumber
onGold=function(id)E.playerLumber={[0]=100,[1]=0};return gold[id]end
assert(not request('${kind}')and debits==0 and credits==0 and original[0]==100)
`));
for(const kind of ['exchange','redeem','gift'])test(`${kind}: pause rejects and unpause requires no service reset`,()=>lua(`
paused=true;assert(not request('${kind}')and not pending()and debits==0 and credits==0)
paused=false;assert(request('${kind}'))
`));
test('known paid recovery is paused and never performs world mutations after POST_GAME',()=>lua(`
local credit=PlayerResource.ModifyGold
onDebit=function()PlayerResource.ModifyGold=nil end
assert(not request('gift')and pending().phase=='credit_ready')
PlayerResource.ModifyGold=credit;paused=true;tick();assert(credits==0)
phase=11;paused=false;tick();assert(credits==0 and pending())
`));
test('oversized native Gold credit is rejected before reserving Lumber or spending a gift',()=>lua(`
assert(not E:ConvertLumberToGold(0,100000000)and E:GetLumber(0)==100 and credits==0)
gold[1]=2147483640;assert(not request('gift')and debits==0)
`));
test('rounding keeps the existing requested-funds rule and captures actual spend',()=>lua(`
gold[0]=1000;assert(not E:ConvertGoldToLumber(0,1099)and debits==0)
gold[0]=1099;local ok,n,spent=E:ConvertGoldToLumber(0,1099)
assert(ok and n==10 and spent==1000 and gold[0]==99)
`));
test('a newly unavailable credit API is rejected before reserving ordinary Lumber',()=>lua(`
PlayerResource.ModifyGold=nil
assert(not request('redeem')and not pending()and E:GetLumber(0)==100 and credits==0)
`));
for(const kind of ['exchange','redeem','gift'])for(const [name,value]of [['nil','nil'],['string',"'10000'"],['false','false'],['negative','-1'],['fraction','10000.5'],['NaN','0/0']])test(`${kind}: ${name} preflight Gold rejects without payment`,()=>lua(`
onGold=function()return ${value} end
assert(not request('${kind}')and debits==0 and credits==0 and not pending()and E:GetLumber(0)==100)
`));
for(const kind of ['exchange','redeem'])for(const [name,value]of [['false','false'],['fraction','100.5'],['NaN','0/0'],['negative','-1']])test(`${kind}: ${name} ordinary ledger rejects before native payment`,()=>lua(`
E.playerLumber[0]=${value}
assert(not request('${kind}')and debits==0 and credits==0 and not pending())
`));
for(const kind of ['exchange','gift'])test(`${kind}: a partial debit is held and a later coincident balance never authorizes the paired credit`,()=>lua(`
onDebit=function(id)gold[id]=gold[id]+1 end
assert(not request('${kind}')and pending().phase=='debit_unknown'and credits==0 and E:GetLumber(0)==100)
gold[0]=${kind==='exchange'?9000:9900};onDebit=nil;tick();assert(pending()and credits==0 and E:GetLumber(0)==100 and debits==1)
`));
for(const kind of ['redeem','gift'])test(`${kind}: a partial native credit is never resubmitted or promoted from later changes`,()=>lua(`
onCredit=function(id)gold[id]=gold[id]-1 end
assert(not request('${kind}')and pending().phase=='credit_unknown')
gold[${kind==='redeem'?0:1}]=${kind==='redeem'?10900:1100};onCredit=nil;tick();assert(pending()and credits==1)
`));
test('a captured redeemed-Lumber quote survives configuration changes during native credit',()=>lua(`
onCredit=function()E.LUMBER_TO_GOLD_RATE=1 end
local ok,amount=request('redeem');assert(ok and amount==900 and gold[0]==10900 and E:GetLumber(0)==90)
`));
test('a paused known paid Lumber credit completes after unpause without repeating the debit',()=>lua(`
onDebit=function()paused=true end
assert(not request('exchange')and pending().phase=='lumber_ready'and E:GetLumber(0)==100)
tick();assert(E:GetLumber(0)==100);paused=false;tick();assert(not pending()and E:GetLumber(0)==110 and debits==1)
`));
test('a gift whose recipient is synchronously observing another transaction does not spend its sender Gold',()=>lua(`
E.currencyInFlight={[1]={}}
assert(not request('gift')and debits==0 and not pending())
E.currencyInFlight[1]=nil;assert(request('gift'))
`));
test('an explicit ended match blocks unsubmitted credit recovery before native POST_GAME',()=>lua(`
local credit=PlayerResource.ModifyGold;onDebit=function()PlayerResource.ModifyGold=nil end
assert(not request('gift'));PlayerResource.ModifyGold=credit;B:EndMatch();tick()
assert(phase==8 and pending().phase=='credit_ready'and credits==0)
`));
test('POST_GAME root retirement cannot submit a known paid pending native credit',()=>lua(`
local credit=PlayerResource.ModifyGold;onDebit=function()PlayerResource.ModifyGold=nil end
assert(not request('gift'));PlayerResource.ModifyGold=credit;phase=11
require('enfos_sametc');local m=setmetatable({playerHeroes={}},{__index=EnfosSametC})
assert(m:OnThink()==nil and credits==0 and pending().phase=='credit_ready')
`));
test('missing named native Gold reasons reject before any debit or ordinary-Lumber reservation',()=>lua(`
DOTA_ModifyGold_PurchaseConsumable=nil;DOTA_ModifyGold_AbilityCost=nil;DOTA_ModifyGold_SellItem=nil
assert(not request('exchange')and not request('gift')and not request('redeem'))
assert(debits==0 and credits==0 and E:GetLumber(0)==100)
`));
test('review: a credit API removed by the last balance read remains unsubmitted and recoverable',()=>lua(`
local credit=PlayerResource.ModifyGold;local reads=0
onGold=function(id)reads=reads+1;if reads==2 then PlayerResource.ModifyGold=nil end;return gold[id]end
assert(not request('redeem')and pending().phase=='credit_ready'and credits==0)
onGold=nil;PlayerResource.ModifyGold=credit;tick();assert(not pending()and credits==1 and gold[0]==10900)
`));
test('review: a debit API removed by preflight rejects before submission and leaves no unknown receipt',()=>lua(`
local debit=PlayerResource.SpendGold
onGold=function(id)PlayerResource.SpendGold=nil;return gold[id]end
assert(not request('exchange')and not pending()and debits==0 and E:GetLumber(0)==100)
onGold=nil;PlayerResource.SpendGold=debit;assert(request('exchange'))
`));
test('review: a sender disconnect during preflight cannot authorize a new gift debit',()=>lua(`
onGold=function(id)states[0]=3;return gold[id]end
assert(not request('gift')and not pending()and debits==0 and credits==0)
`));
test('review: context replacement in the final lifecycle query cannot redirect or orphan a new debit',()=>lua(`
onGold=function(id)
 local calls=0
 GameRules.IsGamePaused=function()calls=calls+1;if calls==2 then E.playerLumber={[0]=100}end;return false end
 return gold[id]
end
assert(not request('exchange')and debits==0 and not pending())
`));
test('root update recovers a known paid unsubmitted credit once',()=>lua(`
local credit=PlayerResource.ModifyGold
onDebit=function()PlayerResource.ModifyGold=nil end
assert(not request('gift'));PlayerResource.ModifyGold=credit
require('enfos_sametc');AddFOWViewer=function()end;Vector=function()return{}end
local m=setmetatable({playerHeroes={},RefreshPlayerHeroes=function()end},{__index=EnfosSametC})
assert(m:OnThink()==0.25 and not pending()and credits==1 and debits==1)
`));
(historical?test.skip:test)('settlement version is snapshotted without importing the root game mode',()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).currencySettlementVersion=='currency-settlement-2026-11-28-1')
`));
