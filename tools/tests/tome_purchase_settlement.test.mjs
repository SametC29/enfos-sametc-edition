import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
let override='';
if(process.env.ENFOS_TOME_SETTLEMENT_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_TOME_SETTLEMENT_REVISION+':game/scripts/vscripts/economy/economy_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['economy/economy_manager']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_ModifyGold_PurchaseConsumable=3
local phase,paused=8,false;local gold=10000;local debits,writes,sounds,warnings=0,0,0,0
local debitMode,statMode=nil,nil;local rows={};local baseReads=0
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()warnings=warnings+1 end
local hero={stats={str=20,agi=20,int=20},points=49}
function hero:IsNull()return self.deleted==true end
function hero:IsAlive()return not self.dead end
function hero:EmitSound()sounds=sounds+1;if self.onSound then self:onSound()end end
for _,row in ipairs({{'str','Strength'},{'agi','Agility'},{'int','Intellect'}})do
 local key,suffix=row[1],row[2]
 hero['GetBase'..suffix]=function(self)baseReads=baseReads+1;if self.onRead then return self:onRead(key)end;return self.stats[key]end
 hero['Modify'..suffix]=function(self,n)
  writes=writes+1;if statMode=='before'then error('stat rejected before effect')end
  if statMode=='refuse'then return end
  self.stats[key]=self.stats[key]+n;if self.onStat then self:onStat(key,n)end
  if statMode=='after'then error('stat raised after effect')end
 end
end
local selected=hero
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetSelectedHeroEntity=function()return selected end,
 GetTeam=function()return 2 end,GetGold=function()return gold end,
 SpendGold=function(_,id,n,reason)
  assert(id==0 and reason==3);debits=debits+1
  if debitMode=='before'then error('debit rejected before effect')end
  if debitMode=='refuse'then return end
  gold=gold-n;if hero.onDebit then hero:onDebit(n)end
  if debitMode=='after'then error('debit raised after effect')end
 end}
CustomNetTables={SetTableValue=function(_,_,key,row)rows[key]=row end}
CustomGameEventManager={RegisterListener=function()end}
local E=require('economy/economy_manager');E:Init()
local function buy(key)return E:PurchaseTome(0,key or 'str')end
local function pending()return E.pendingTomePurchases and E.pendingTomePurchases[0]end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('TOME_SETTLEMENT_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/TOME_SETTLEMENT_PASS/);
}
for(const stat of ['str','agi','int'])test(`${stat}: healthy pregame purchases pay once and acknowledge only the observed base-stat increase`,()=>lua(`
assert(buy('${stat}')and buy('${stat}'));assert(gold==8950 and hero.stats.${stat}==24 and E.tomePurchases[0].${stat}==2)
assert(debits==2 and writes==2 and sounds==2 and not pending()and rows['0'].tome_pending==0 and hero.points==49)
`));
for(const mode of ['refuse','before'])test(`unconfirmed ${mode} native Gold debit grants no stats and cannot be replayed by another request or recovery`,()=>lua(`
debitMode='${mode}';assert(not buy());assert(gold==10000 and hero.stats.str==20 and writes==0 and E.tomePurchases[0].str==0 and pending())
debitMode=nil;for n=1,4 do assert(not buy('agi'));E:RetryPendingTomePurchases()end
assert(debits==1 and writes==0 and pending().phase=='debit_unknown'and rows['0'].tome_pending==1)
`));
test('accepted-then-thrown native Gold debit uses its synchronous observation without another debit',()=>lua(`
debitMode='after';assert(buy());assert(gold==9500 and hero.stats.str==22 and debits==1 and writes==1 and not pending())
`));
test('unknown post-debit balance is never promoted by an unrelated later balance match',()=>lua(`
local read=PlayerResource.GetGold;local calls=0
PlayerResource.GetGold=function()calls=calls+1;if calls>1 then error('post-debit read unavailable')end;return gold end
assert(not buy());assert(gold==9500 and writes==0 and pending().phase=='debit_unknown')
PlayerResource.GetGold=read;E:RetryPendingTomePurchases();assert(not buy()and debits==1 and writes==0 and pending())
`));
for(const mode of ['refuse','before','after'])test(`stat ${mode} observes its outcome and never repeats an additive native call`,()=>lua(`
statMode='${mode}';local result=buy();assert(result==${mode==='after'?'true':'false'})
assert(gold==9500 and debits==1 and writes==1)
statMode=nil;E:RetryPendingTomePurchases()
${mode==='after'?"assert(hero.stats.str==22 and E.tomePurchases[0].str==1 and not pending())":"assert(hero.stats.str==20 and E.tomePurchases[0].str==0 and pending().phase=='stat_unknown');assert(not buy('int')and writes==1 and debits==1)"}
`));
test('a known paid purchase resumes an unsubmitted stat step when its read API recovers',()=>lua(`
hero.onDebit=function(self)self.onRead=function()error('stat readiness unavailable')end end
assert(not buy()and gold==9500 and writes==0 and pending().phase=='stat_ready')
hero.onRead=nil;E:RetryPendingTomePurchases();assert(not pending()and hero.stats.str==22 and writes==1 and debits==1 and E.tomePurchases[0].str==1)
`));
test('unknown post-stat observation cannot repeat the stat or infer acknowledgement from a later change',()=>lua(`
hero.onStat=function(self)self.onRead=function()error('stat outcome unavailable')end end
assert(not buy()and hero.stats.str==22 and pending().phase=='stat_unknown'and E.tomePurchases[0].str==0)
hero.onRead=nil;E:RetryPendingTomePurchases();assert(writes==1 and debits==1 and pending())
`));
test('required stat readiness failure is rejected before payment and permits a fresh request after recovery',()=>lua(`
hero.onRead=function()return nil end;assert(not buy()and debits==0 and writes==0 and not pending())
hero.onRead=nil;assert(buy()and debits==1 and hero.stats.str==22)
`));
for(const stage of ['quote','debit','stat','sound'])test(`${stage} reentry cannot enter another Tome purchase while the original receipt owns the player`,()=>lua(`
local nested
${stage==='quote'?"local quote=E.GetTomeCost;E.GetTomeCost=function(self,id,key)nested=self:PurchaseTome(id,'int');return quote(self,id,key)end":stage==='debit'?"hero.onDebit=function()nested=buy('agi')end":stage==='stat'?"hero.onStat=function()nested=buy('agi')end":"hero.onSound=function()nested=buy('agi')end"}
assert(buy()and nested==false and debits==1 and writes==1 and hero.stats.str==22 and hero.stats.agi==20)
`));
test('changing the selected hero after payment cannot redirect the captured stat grant',()=>lua(`
hero.onDebit=function()selected={}end;assert(not buy()and pending().phase=='stat_ready'and writes==0 and gold==9500)
E:RetryPendingTomePurchases();assert(writes==0 and debits==1)
selected=hero;E:RetryPendingTomePurchases();assert(hero.stats.str==22 and writes==1 and debits==1 and not pending())
`));
for(const boundary of ['pause','terminal','deleted','dead'])test(`post-payment ${boundary} defers or retires gameplay without replaying the debit`,()=>lua(`
hero.onDebit=function(self)${boundary==='pause'?'paused=true':boundary==='terminal'?'phase=11':boundary==='deleted'?'self.deleted=true':'self.dead=true'} end
assert(not buy()and writes==0 and gold==9500 and pending())
E:RetryPendingTomePurchases();assert(writes==0 and debits==1)
${boundary==='pause'?'paused=false':boundary==='terminal'?"phase=8;assert(require('boons/boon_manager'):StopIfFinished())":boundary==='deleted'?'hero.deleted=false':'hero.dead=false'}
E:RetryPendingTomePurchases();assert(debits==1)
${boundary==='terminal'?'assert(writes==0 and pending())':'assert(writes==1 and hero.stats.str==22 and not pending())'}
`));
test('same-match Init retains pending receipt, count maps and submitted native-call ownership',()=>lua(`
debitMode='refuse';assert(not buy());local record=pending();local counters=E.tomePurchases
E:Init();assert(pending()==record and E.tomePurchases==counters and rows['0'].tome_pending==1)
assert(not buy()and debits==1 and writes==0)
`));
test('an optional log or feedback error cannot reopen a completed payment/stat/count receipt',()=>lua(`
hero.onSound=function()error('sound unavailable')end;Log.Info=function()error('logging unavailable')end
assert(buy()and not pending()and gold==9500 and hero.stats.str==22 and E.tomePurchases[0].str==1 and rows['0'].tome_pending==0)
`));
test('fractional base attributes tolerate native float rounding but not an absent or wrong stat increase',()=>lua(`
hero.stats.str=20.2;hero.onStat=function(self)self.stats.str=self.stats.str+0.0000002 end
assert(buy()and not pending()and E.tomePurchases[0].str==1)
hero.onStat=function(self)self.stats.str=self.stats.str-1 end
assert(not buy()and pending().phase=='stat_unknown'and E.tomePurchases[0].str==1)
`));

test('a nonmatching immediate balance cannot be confused with payment or reclassified later',()=>lua(`
hero.onDebit=function()gold=gold+1 end
assert(not buy()and gold==9501 and writes==0 and pending().phase=='debit_unknown')
gold=9500;E:RetryPendingTomePurchases();assert(writes==0 and debits==1 and pending())
`));
test('replacing the player service during a debit cannot grant into the replacement context',()=>lua(`
local old=PlayerResource;hero.onDebit=function()PlayerResource={}end
assert(not buy()and gold==9500 and writes==0 and pending().phase=='debit_unknown')
PlayerResource=old;E:RetryPendingTomePurchases();assert(debits==1 and writes==0 and pending())
`));
test('a replaced count map cannot receive a grant or a stale purchase-count commit',()=>lua(`
local old=E.tomePurchases;hero.onStat=function()E.tomePurchases={[0]={str=0,agi=0,int=0}}end
assert(not buy()and hero.stats.str==22 and old[0].str==0 and E.tomePurchases[0].str==0 and pending())
E:RetryPendingTomePurchases();assert(writes==1 and debits==1)
`));
test('deleted native hero is not queried for its stat outcome after the additive call',()=>lua(`
hero.onStat=function(self)self.deleted=true;self.onRead=function()error('deleted actor read')end end
assert(not buy()and baseReads==2 and writes==1 and pending().phase=='stat_unknown'and pending().reason=='stat_actor_unavailable')
`));
test('a temporarily unavailable player query cannot retire periodic recovery or replay payment',()=>lua(`
hero.onDebit=function(self)self.dead=true end;assert(not buy());hero.dead=false
local valid=PlayerResource.IsValidPlayerID;PlayerResource.IsValidPlayerID=function()error('player query unavailable')end
assert(pcall(E.RetryPendingTomePurchases,E)and writes==0 and not pending().busy)
PlayerResource.IsValidPlayerID=valid;E:RetryPendingTomePurchases();assert(hero.stats.str==22 and debits==1 and writes==1 and not pending())
`));
test('publication callbacks cannot recursively recover the same ready receipt',()=>lua(`
hero.onDebit=function(self)self.dead=true end
local nested=0;CustomNetTables.SetTableValue=function()nested=nested+1;assert(not E:RecoverTomePurchase(0))end
assert(not buy()and pending()and nested==1 and debits==1 and writes==0)
hero.dead=false;E:RetryPendingTomePurchases();assert(not pending()and debits==1 and writes==1 and nested==2)
`));
test('rejected preparation retains its reservation through final price publication',()=>lua(`
gold=100;local original=E.GetTomeCost;local nested=0
E.GetTomeCost=function(self,id,kind)nested=nested+1;assert(not self:PurchaseTome(id,'agi'));return original(self,id,kind)end
assert(not buy()and not pending()and debits==0 and writes==0 and nested==4 and rows['0'].tome_pending==0)
`));
test('a paid receipt retains its captured amount and quote when current configuration changes',()=>lua(`
hero.onDebit=function(self)self.dead=true;E.TOME_STAT_BONUS=99 end
assert(not buy()and pending().amount==2 and pending().cost==500)
hero.dead=false;E:RetryPendingTomePurchases();assert(hero.stats.str==22 and gold==9500 and E.tomePurchases[0].str==1)
`));
test('settlement policy is included in the snapshot without importing the root game mode',()=>lua(`
package.loaded['enfos_sametc']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).tomeSettlementVersion=='tome-settlement-2026-11-28-1')
assert(not package.loaded['enfos_sametc'])
`));
for(const terminal of [false,true])test(`actual root tick ${terminal?'retires before gameplay recovery at POST_GAME':'resumes the known paid unsubmitted step without another debit'}`,()=>lua(`
hero.onDebit=function(self)self.dead=true end;assert(not buy()and pending().phase=='stat_ready');hero.dead=false
function class(t)t.__index=t;return setmetatable(t,{__call=function(c)return setmetatable({},c)end})end
for _,name in ipairs({'stats/match_report','waves/life_core','waves/wave_manager','tools/hero_test_room'})do package.loaded[name]={RetryPublications=function()return true end}end
package.loaded['economy/ascended_shop']={RetryPendingSales=function()end}
package.loaded['waves/rewards']={FlushGoldCredits=function()end}
function Vector()return {}end;function AddFOWViewer()end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
require('enfos_sametc');local game=EnfosSametC();game.playerHeroes={};game.RefreshPlayerHeroes=function()end
${terminal?'phase=11;assert(game:OnThink()==nil and pending()and writes==0)':'assert(game:OnThink()==0.25 and not pending()and writes==1 and hero.stats.str==22)'}
assert(debits==1 and gold==9500)
`));
