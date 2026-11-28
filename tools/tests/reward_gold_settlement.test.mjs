import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const historical=process.env.ENFOS_REWARD_GOLD_REVISION;
let preload='';
if(historical){
 const r=spawnSync('git',['show',`${historical}:game/scripts/vscripts/waves/rewards.lua`],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);preload=`package.preload['waves/rewards']=function()\n${r.stdout}\nend\n`;
}
function lua(body){
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector()return{}end
function LoadKeyValues()return{}end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_ModifyGold_CreepKill=13;DOTA_ModifyGold_PurchaseConsumable=3;DOTA_ModifyGold_SellItem=6
DOTA_ModifyGold_AbilityCost=7;DOTA_ModifyGold_SharedGold=18;DOTA_ModifyXP_CreepKill=2
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');local errors=0;Log.Info=function()end;Log.Warn=function()end;Log.Error=function()errors=errors+1 end
CustomNetTables={SetTableValue=function()end};CustomGameEventManager={RegisterListener=function()end}
local gold,calls,xp={[0]=1000,[1]=1000},{[0]=0,[1]=0},{[0]=0,[1]=0}
local mode,onRead,onCredit=nil,nil,nil;local debits=0
local heroes={}
for id=0,1 do heroes[id]={IsNull=function()return false end,IsAlive=function()return true end,
 AddExperience=function(_,amount)xp[id]=xp[id]+amount end}end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 or id==1 end,GetTeam=function()return 2 end,
 GetConnectionState=function()return 2 end,GetSelectedHeroEntity=function(_,id)return heroes[id]end,
 GetGold=function(_,id)if onRead then return onRead(id)end;return gold[id]end,
 SpendGold=function(_,id,n)debits=debits+1;gold[id]=gold[id]-n end,
 ModifyGold=function(_,id,n,reliable,reason)
  calls[id]=calls[id]+1;assert(n>0 and n%1==0 and n<=2147483647 and reliable and reason==13)
  if mode=='before'then error('credit before effect')end
  if mode=='unprintable'then error(setmetatable({},{__tostring=function()error('format unavailable')end}))end
  if mode=='refuse'then return n end
  gold[id]=gold[id]+(mode=='partial'and n-1 or n)
  if onCredit then onCredit(id,n)end
  if mode=='after'then error('credit after effect')end
  return 0
 end}
${preload}
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init()
local R=require('waves/rewards');R:Init()
local function outcome()return R.goldOutcomes and R.goldOutcomes[0]end
local function flush(amount)R.goldCarry[0]=amount or 17.25;return R:FlushGold(0)end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('REWARD_GOLD_SETTLEMENT_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/REWARD_GOLD_SETTLEMENT_PASS/);
}
test('healthy native credit observes exact Gold, preserves fractional carry and records a bounded last outcome',()=>lua(`
assert(flush()and gold[0]==1017 and R.goldCarry[0]==0.25 and calls[0]==1)
assert(outcome().outcome=='confirmed'and outcome().amount==17 and outcome().callReturned==true)
assert(R:FlushGold(0)and calls[0]==1 and outcome().outcome=='confirmed'and errors==0)
`));
for(const mode of ['refuse','partial','before','unprintable'])test(`${mode} native credit is unconfirmed and never replayed or called paid`,()=>lua(`
mode='${mode}';assert(not flush()and calls[0]==1 and R.goldCarry[0]==0.25)
assert(outcome().outcome=='unconfirmed'and outcome().amount==17 and R.creditFailures[0].gold==17)
mode=nil;for n=1,3 do R:FlushGoldCredits()end
assert(calls[0]==1 and outcome().outcome=='unconfirmed'and R.creditFailures[0].goldFailures==1)
`));
test('accepted-then-thrown native credit is confirmed only by the exact immediate observed increase',()=>lua(`
mode='after';assert(flush()and gold[0]==1017 and calls[0]==1 and R.goldCarry[0]==0.25)
assert(outcome().outcome=='confirmed'and outcome().callReturned==false and not R.creditFailures[0])
`));
for(const value of ['nil',"'1017'",'0/0','math.huge'])test(`invalid immediate ${value} observation never confirms a later matching balance`,()=>lua(`
onCredit=function()onRead=function()return ${value} end end
assert(not flush()and gold[0]==1017 and outcome().outcome=='unconfirmed')
onRead=nil;R:FlushGoldCredits();assert(calls[0]==1 and outcome().outcome=='unconfirmed'and R.creditFailures[0].gold==17)
`));
test('post-credit read exceptions cannot repeat a known submitted native effect',()=>lua(`
onCredit=function()onRead=function()error('post-credit read unavailable')end end
assert(not flush()and gold[0]==1017 and R.goldCarry[0]==0.25)
onRead=nil;R:FlushGoldCredits();assert(calls[0]==1 and outcome().outcome=='unconfirmed')
`));
for(const value of ['nil',"'1000'",'false','-1','1000.5','0/0','math.huge','2147483647'])test(`unready pre-credit Gold ${value} preserves whole carry without submission`,()=>lua(`
onRead=function()return ${value} end
assert(not flush()and calls[0]==0 and R.goldCarry[0]==17.25 and outcome().outcome=='unsubmitted')
onRead=nil;assert(R:FlushGold(0)and calls[0]==1 and gold[0]==1017 and R.goldCarry[0]==0.25)
`));
test('a thrown pre-credit read leaves the whole amount ready without stranding either observer',()=>lua(`
onRead=function()error('read unavailable')end
assert(not flush()and calls[0]==0 and R.goldCarry[0]==17.25 and not R.goldInFlight[0]and not E.currencyInFlight[0])
onRead=nil;assert(R:FlushGold(0)and gold[0]==1017)
`));
test('an API missing before submission keeps carry pending until it returns',()=>lua(`
local credit=PlayerResource.ModifyGold;PlayerResource.ModifyGold=nil
assert(not flush()and calls[0]==0 and R.goldCarry[0]==17.25)
PlayerResource.ModifyGold=credit;assert(R:FlushGold(0)and gold[0]==1017)
`));
test('a native function removed by the last pre-credit read remains unsubmitted and recoverable',()=>lua(`
local credit=PlayerResource.ModifyGold
onRead=function(id)PlayerResource.ModifyGold=nil;return gold[id]end
assert(not flush()and calls[0]==0 and R.goldCarry[0]==17.25)
onRead=nil;PlayerResource.ModifyGold=credit;assert(R:FlushGold(0)and gold[0]==1017)
`));
test('a shared currency observer defers unsubmitted rewards and never consumes their carry',()=>lua(`
E.currencyInFlight[0]={};assert(not flush()and calls[0]==0 and R.goldCarry[0]==17.25)
E.currencyInFlight[0]=nil;assert(R:FlushGold(0)and gold[0]==1017)
`));
test('a busy Tome defers reward Gold while an idle unknown Tome accepts incoming rewards',()=>lua(`
E.pendingTomePurchases[0]={phase='debit_unknown',busy=true}
assert(not flush()and calls[0]==0 and R.goldCarry[0]==17.25)
E.pendingTomePurchases[0].busy=false;assert(R:FlushGold(0)and gold[0]==1017)
`));
test('an idle unknown outgoing currency does not prevent a new incoming reward',()=>lua(`
E.pendingCurrencyOperations[0]={phase='debit_unknown'}
assert(flush()and gold[0]==1017 and calls[0]==1)
`));
for(const stage of ['read','effect','observation'])test(`${stage} reward observer excludes currency, Tome and Lumber reentry`,()=>lua(`
local count=0
local function nested()
 count=count+1
 assert(not E:ConvertGoldToLumber(0,1000)and not E:ConvertLumberToGold(0,1)and not E:TransferGold(0,1,10))
 assert(not E:PurchaseTome(0,'str')and not E:TransferLumber(0,1,1))
end
E.playerLumber[0]=100
${stage==='read'?"onRead=function(id)nested();return gold[id]end":stage==='effect'?"onCredit=nested":"onCredit=function()onRead=function(id)nested();return gold[id]end end"}
assert(flush()and count>0 and calls[0]==1 and debits==0 and E:GetLumber(0)==100)
assert(not E.currencyInFlight[0]and not R.goldInFlight[0])
`));
test('read reentry books newly earned Gold and XP then reserves the latest carry once',()=>lua(`
local entered=false
onRead=function(id)if not entered then entered=true;R:Credit(0,7,11)end;return gold[id]end
assert(flush()and calls[0]==1 and gold[0]==1024 and R.goldCarry[0]==0.25 and xp[0]==11)
assert(outcome().amount==24)
`));
test('native-effect reentry leaves only new earnings for the next flush and preserves independent XP',()=>lua(`
local entered=false
onCredit=function()if not entered then entered=true;R:Credit(0,7,11)end end
assert(flush()and calls[0]==1 and gold[0]==1017 and R.goldCarry[0]==7.25 and xp[0]==11)
onCredit=nil;assert(R:FlushGold(0)and gold[0]==1024 and R.goldCarry[0]==0.25 and calls[0]==2)
`));
test('new earnings after uncertainty are separate from the unknown amount and do not erase historical diagnostics',()=>lua(`
mode='refuse';assert(not flush()and R.creditFailures[0].gold==17)
mode=nil;assert(R:Credit(0,5,9)and gold[0]==1005 and R.goldCarry[0]==0.25 and xp[0]==9)
assert(outcome().outcome=='confirmed'and outcome().amount==5 and R.creditFailures[0].gold==17 and calls[0]==2)
`));
test('same-match Init during native observation preserves carry, latches and last-outcome ownership',()=>lua(`
local state
onCredit=function()
 state=R.goldOutcomes;R:Init();E:Init()
 assert(R.goldInFlight[0]==true and E.currencyInFlight[0]and R.goldOutcomes==state)
 R:Credit(0,7,11)
end
assert(flush()and R.goldCarry[0]==7.25 and calls[0]==1 and xp[0]==11 and R.goldOutcomes==state)
`));
for(const replacement of ['players','carry','latch'])test(`preflight ${replacement} replacement cannot consume carry or submit a payout in another context`,()=>lua(`
local old=R.goldCarry
onRead=function(id)
 ${replacement==='players'?"PlayerResource=setmetatable({},{__index=PlayerResource})":replacement==='carry'?"R.goldCarry={[0]=30.5}":"R.goldInFlight={[0]=true}"}
 return gold[id]
end
assert(not flush()and calls[0]==0 and old[0]==17.25)
`));
test('a native callback replacing the player service makes the submitted outcome unknown without replay',()=>lua(`
local old=PlayerResource
onCredit=function()PlayerResource=setmetatable({},{__index=old})end
assert(not flush()and calls[0]==1 and R.goldCarry[0]==0.25 and outcome().outcome=='unconfirmed')
PlayerResource=old;R:FlushGoldCredits();assert(calls[0]==1)
`));
test('an authoritative match end in the final pre-credit query preserves unsubmitted whole carry',()=>lua(`
onRead=function(id)B:EndMatch();return gold[id]end
assert(not flush()and calls[0]==0 and R.goldCarry[0]==17.25)
onRead=nil;R:FlushGoldCredits();assert(calls[0]==0)
`));
test('the existing paused reward-credit policy remains available and does not become player-trade gating',()=>lua(`
paused=true;assert(flush()and gold[0]==1017 and R.goldCarry[0]==0.25)
`));
test('fractional epsilon rounding and tiny negative residuals retain the existing carry policy',()=>lua(`
assert(flush(0.9999999)and calls[0]==1 and gold[0]==1001)
local residual=R.goldCarry[0];assert(residual<0 and residual>-0.000001)
assert(R:FlushGold(0)and R.goldCarry[0]==residual and calls[0]==1)
assert(R:Credit(0,1,0)and gold[0]==1002 and R.goldCarry[0]<0)
`));
for(const value of ['false',"'17.25'",'-1','0/0','math.huge','2147483648'])test(`malformed or oversized carry ${value} never reaches the native integer boundary`,()=>lua(`
R.goldCarry[0]=${value}
local ran,accepted=pcall(R.FlushGold,R,0)
assert(ran and not accepted and calls[0]==0 and not R.goldInFlight[0]and not E.currencyInFlight[0])
`));
test('a diagnostic formatting failure cannot abort XP or other teammates after an unknown Gold result',()=>lua(`
mode='unprintable';Log.Error=function()error('log sink down')end
local ran=pcall(R.OnKill,R,{defendingTeam=2,enfosGold=20,enfosXP=10},nil)
assert(ran and calls[0]==1 and calls[1]==1 and xp[0]==5 and xp[1]==5)
assert(R.creditFailures[0].gold==10 and R.creditFailures[1].gold==10)
`));
test('shared observer acquisition failure cannot abort XP or erase known unsubmitted Gold',()=>lua(`
E.AcquireGoldObservation=function()error('observer unavailable')end
assert(not R:Credit(0,17.25,9)and calls[0]==0 and R.goldCarry[0]==17.25 and xp[0]==9)
assert(not R.goldInFlight[0])
`));
test('review: optional latest-outcome storage failure cannot erase required uncertainty diagnostics or interrupt XP',()=>lua(`
R.goldOutcomes=setmetatable({},{__newindex=function()error('optional outcome store unavailable')end})
mode='refuse';assert(not R:Credit(0,17.25,9)and calls[0]==1 and xp[0]==9 and R.goldCarry[0]==0.25)
assert(R.creditFailures[0].gold==17 and R.creditFailures[0].goldFailures==1)
assert(not R.goldInFlight[0]and not E.currencyInFlight[0])
`));
test('lifecycle-query context replacement before submission preserves whole carry',()=>lua(`
local original=R.goldCarry
onRead=function(id)GameRules.State_Get=function()R.goldCarry={[0]=50};return 10 end;return gold[id]end
assert(not flush()and calls[0]==0 and original[0]==17.25 and R.goldCarry[0]==50)
`));
test('authoritative end during a confirmed native credit cannot revive independent pending XP',()=>lua(`
onCredit=function()B:EndMatch()end
assert(not R:Credit(0,17.25,9)and gold[0]==1017 and calls[0]==1 and R.goldCarry[0]==0.25)
assert(outcome().outcome=='confirmed'and R.xpCarry[0]==9 and xp[0]==0)
R:FlushGoldCredits();R:FlushXP(0);assert(calls[0]==1 and xp[0]==0)
`));
test('many fractional awards keep latest evidence bounded and do not create a payout queue',()=>lua(`
for n=1,1000 do R:Credit(0,0.25,0)end
assert(gold[0]==1250 and calls[0]==250 and R.goldCarry[0]==0)
local count=0;for _ in pairs(R.goldOutcomes)do count=count+1 end;assert(count==1 and not R.creditFailures[0])
`));
test('root update resumes known unsubmitted reward Gold once without requiring a selected hero',()=>lua(`
local native=PlayerResource.ModifyGold;PlayerResource.ModifyGold=nil;heroes[0]=nil
assert(not R:Credit(0,17.25,9)and calls[0]==0)
PlayerResource.ModifyGold=native;require('enfos_sametc');AddFOWViewer=function()end
local root=setmetatable({playerHeroes={},RefreshPlayerHeroes=function()end},{__index=EnfosSametC})
assert(root:OnThink()==0.25 and gold[0]==1017 and R.goldCarry[0]==0.25 and R.xpCarry[0]==9 and calls[0]==1)
`));
(historical?test.skip:test)('reward Gold observation version and latest outcome initialization are match-local',()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).waveRewardGoldSettlementVersion=='wave-reward-gold-settlement-2026-11-28-1')
local state=R.goldOutcomes;R:Init();assert(R.goldOutcomes==state and not next(state))
`));
