import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
let override='';
if(process.env.ENFOS_TOME_ITEM_REVISION)for(const mod of ['items/tomes','economy/economy_manager']){
  const r=spawnSync('git',['show',process.env.ENFOS_TOME_ITEM_REVISION+':game/scripts/vscripts/'+mod+'.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override+="package.preload['"+mod+"']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_ModifyGold_PurchaseConsumable=3
local phase,paused=8,false;local charges,removes,writes,sounds,goldWrites=0,0,0,0,0
local chargeMode,removeMode,statMode=nil,nil,nil
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local hero={items={},stats={str=20,agi=20,int=20},id=0,points=49}
function hero:IsNull()return self.deleted==true end
function hero:IsAlive()return not self.dead end
function hero:IsRealHero()return not self.notHero end
function hero:IsIllusion()return self.illusion==true end
function hero:GetPlayerOwnerID()return self.id end
function hero:GetItemInSlot(slot)return self.items[slot]end
function hero:EmitSound()sounds=sounds+1 end
function hero:RemoveItem(item)
 removes=removes+1;if removeMode=='before'then error('cleanup raised before effect')end
 if removeMode=='refuse'then return end
 item.deleted=true;for slot,it in pairs(self.items)do if it==item then self.items[slot]=nil end end
 if removeMode=='after'then error('cleanup raised after effect')end
end
for _,row in ipairs({{'str','Strength'},{'agi','Agility'},{'int','Intellect'}})do
 local key,suffix=row[1],row[2]
 hero['GetBase'..suffix]=function(self)if self.onRead then return self:onRead(key)end;return self.stats[key]end
 hero['Modify'..suffix]=function(self,n)
  writes=writes+1;if statMode=='before'then error('stat rejected before effect')end
  if statMode=='refuse'then return end
  self.stats[key]=self.stats[key]+n;if self.onStat then self:onStat()end
  if statMode=='after'then error('stat raised after effect')end
 end
end
local selected=hero;local gold=10000
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetSelectedHeroEntity=function()return selected end,
 GetTeam=function()return 2 end,GetGold=function()return gold end,
 SpendGold=function(_,_,amount)goldWrites=goldWrites+1;gold=gold-amount end}
CustomNetTables={SetTableValue=function()end};CustomGameEventManager={RegisterListener=function()end}
local E=require('economy/economy_manager');E:Init();require('items/tomes')
local function item(kind,n)
 local it=setmetatable({charges=n or 1,caster=hero,name='item_enfos_tome_'..kind},{__index=_G['item_enfos_tome_'..kind]})
 function it:IsNull()return self.deleted==true end
 function it:GetCaster()assert(not self.deleted,'deleted item caster read');return self.caster end
 function it:GetAbilityName()assert(not self.deleted,'deleted item name read');return self.name end
 function it:GetSpecialValueFor()assert(not self.deleted);return self.amount or 2 end
 function it:GetCurrentCharges()assert(not self.deleted,'deleted item charge read');return self.charges end
 function it:SpendCharge()
  charges=charges+1;if chargeMode=='before'then error('charge rejected before effect')end
  if chargeMode=='refuse'then return end
  self.charges=self.charges-1
  if self.onCharge then self:onCharge()end
  if self.autoDelete and self.charges==0 then self.deleted=true;hero.items[0]=nil end
  if chargeMode=='after'then error('charge raised after effect')end
 end
 hero.items[0]=it;return it
end
local function cast(it)local ok,result=pcall(it.OnSpellStart,it);assert(ok,result);return result end
local function pending()return E.pendingTomePurchases[0]end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('TOME_ITEM_SETTLEMENT_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/TOME_ITEM_SETTLEMENT_PASS/);
}
for(const stat of ['str','agi','int'])test(`${stat}: healthy stack uses one charge per match-only stat grant without paid-price escalation`,()=>lua(`
local it=item('${stat}',3);for n=1,3 do cast(it);assert(hero.stats.${stat}==20+2*n and it.charges==3-n)end
assert(charges==3 and writes==3 and removes==1 and sounds==3 and it:IsNull()and not pending())
assert(E.tomePurchases[0].${stat}==0 and E:GetTomeCost(0,'${stat}')==500 and gold==10000 and goldWrites==0)
assert(hero.points==49 and not next(E.tomeItemReceipts or {}))
`));
for(const mode of ['refuse','before','after'])test(`charge ${mode} is observed before granting and cannot replay an unknown consumption`,()=>lua(`
local it=item('str');chargeMode='${mode}';cast(it)
${mode==='after'?"assert(hero.stats.str==22 and it:IsNull()and not pending()and writes==1)":"assert(hero.stats.str==20 and it.charges==1 and writes==0 and pending().phase=='charge_unknown');chargeMode=nil;for n=1,4 do cast(it);E:RetryPendingTomePurchases()end;assert(charges==1 and writes==0)"}
`));
test('last-charge native deletion grants once without reading or removing the deleted item',()=>lua(`
local it=item('agi');it.autoDelete=true;cast(it);cast(it)
assert(it:IsNull()and hero.stats.agi==22 and charges==1 and removes==0 and writes==1 and not pending())
`));
for(const value of ['0','-1','0.5',"'1'",'0/0'])test(`invalid charge value ${value} cannot grant a stat or consume an item`,()=>lua(`
local it=item('str');it.charges=${value};cast(it)
assert(hero.stats.str==20 and writes==0 and charges==0 and removes==0 and not pending())
`));
for(const invalid of ['unowned','backpack','stash','wrong_name','dead','illusion','not_hero','other_selected','invalid_player'])test(`${invalid} actor/item cannot redeem a physical Tome`,()=>lua(`
local it=item('int')
${invalid==='unowned'?'hero.items[0]=nil':invalid==='backpack'?'hero.items[6]=it;hero.items[0]=nil':invalid==='stash'?'hero.items[9]=it;hero.items[0]=nil':invalid==='wrong_name'?"it.name='item_enfos_tome_str'":invalid==='dead'?'hero.dead=true':invalid==='illusion'?'hero.illusion=true':invalid==='not_hero'?'hero.notHero=true':invalid==='other_selected'?'selected={}':'hero.id=24'}
cast(it);assert(charges==0 and writes==0 and removes==0 and hero.stats.int==20 and not pending())
`));
test('unknown post-charge read cannot be reinterpreted from a later matching charge count',()=>lua(`
local it=item('str',2);local read=it.GetCurrentCharges
it.onCharge=function(self)self.GetCurrentCharges=function()error('charge outcome unavailable')end end
cast(it);assert(it.charges==1 and writes==0 and pending().phase=='charge_unknown')
it.GetCurrentCharges=read;cast(it);E:RetryPendingTomePurchases();assert(charges==1 and writes==0 and pending())
`));
test('unexpected stacked-item deletion is not treated as proof of exactly one consumed charge',()=>lua(`
local it=item('str',3);it.onCharge=function(self)self.deleted=true;hero.items[0]=nil end
cast(it);assert(charges==1 and writes==0 and pending().phase=='charge_unknown')
`));
for(const mode of ['refuse','before','after'])test(`native stat ${mode} never consumes or grants the same physical Tome twice`,()=>lua(`
local it=item('agi');statMode='${mode}';cast(it);statMode=nil;cast(it);E:RetryPendingTomePurchases()
assert(charges==1 and writes==1)
${mode==='after'?"assert(hero.stats.agi==22 and it:IsNull()and not pending())":"assert(hero.stats.agi==20 and pending().phase=='stat_unknown')"}
`));
for(const mode of ['refuse','before','after'])test(`empty-item cleanup ${mode} cannot repeat the acknowledged stat grant`,()=>lua(`
local it=item('int');removeMode='${mode}';cast(it);assert(hero.stats.int==22 and charges==1 and writes==1)
removeMode=nil;E:RetryPendingTomePurchases();assert(it:IsNull()and not pending()and writes==1 and charges==1 and sounds==1)
assert(removes==${mode==='after'?1:2})
`));
test('known consumption can resume only its unsubmitted stat for the captured selected hero',()=>lua(`
local it=item('str');it.autoDelete=true;it.onCharge=function()selected={}end
cast(it);assert(it:IsNull()and writes==0 and pending().phase=='stat_ready')
selected=hero;E:RetryPendingTomePurchases();assert(hero.stats.str==22 and writes==1 and charges==1 and not pending())
`));
test('uncertain physical consumption blocks both item recasts and paid UI Tome requests',()=>lua(`
local it=item('str');chargeMode='refuse';cast(it);assert(not E:PurchaseTome(0,'agi'))
assert(goldWrites==0 and writes==0 and charges==1 and pending())
`));
test('charge callback reentry cannot consume another item or pay for another Tome',()=>lua(`
local it=item('agi',2);it.onCharge=function(self)assert(cast(self)==false and not E:PurchaseTome(0,'str'))end
cast(it);assert(charges==1 and writes==1 and it.charges==1 and not pending()and goldWrites==0)
`));
test('a lost original item cannot be redeemed by another actor while its receipt is uncertain',()=>lua(`
local it=item('str');chargeMode='refuse';cast(it);local record=pending()
local other={};it.caster=other;cast(it)
assert(charges==1 and writes==0 and pending()==record and E.tomeItemReceipts[it]==record)
`));
test('same-match Init retains the pending item, player receipt and no-replay ownership',()=>lua(`
local it=item('str');chargeMode='refuse';cast(it);local record=pending();local items=E.tomeItemReceipts
E:Init();cast(it);assert(pending()==record and E.tomeItemReceipts==items and items[it]==record and charges==1 and writes==0)
`));
test('physical item policy is captured in the existing match snapshot',()=>lua(`
package.loaded['enfos_sametc']=nil;class=nil
assert(require('waves/balance_config').Snapshot('normal',1,1).tomeItemSettlementVersion=='tome-item-settlement-2026-11-28-1')
assert(not package.loaded['enfos_sametc'])
`));
test('new charges added to a pending empty stack are preserved rather than deleted during cleanup',()=>lua(`
local it=item('str');removeMode='refuse';cast(it);assert(pending().phase=='cleanup_ready'and hero.stats.str==22)
it.charges=2;removeMode=nil;E:RetryPendingTomePurchases()
assert(not pending()and not it:IsNull()and it.charges==2 and removes==1 and writes==1 and not next(E.tomeItemReceipts))
`));
test('uncertain empty-item removal cannot delete a moved item from another owner',()=>lua(`
local it=item('str');removeMode='refuse';cast(it);assert(removes==1 and pending())
it.caster={};hero.items[0]=nil;removeMode=nil;E:RetryPendingTomePurchases()
assert(removes==1 and writes==1 and pending())
it.caster=hero;hero.items[0]=it;E:RetryPendingTomePurchases();assert(removes==2 and writes==1 and not pending())
`));
test('terminal retirement stops empty-item cleanup and cannot reopen on a lower phase',()=>lua(`
local it=item('str');removeMode='refuse';cast(it);assert(pending().phase=='cleanup_ready')
phase=11;removeMode=nil;E:RetryPendingTomePurchases();phase=8;E:RetryPendingTomePurchases()
assert(removes==1 and writes==1 and charges==1 and pending())
`));
test('a preparation-query error releases the synchronous item latch and creates no retained receipt',()=>lua(`
local bad=item('str');bad.GetCaster=function()error('caster query unavailable')end;cast(bad)
assert(not E.preparingTomeItem and not pending()and not next(E.tomeItemReceipts))
local good=item('agi');cast(good);assert(hero.stats.agi==22 and charges==1 and writes==1)
`));
test('item preparation-query reentry cannot enter the same item before its actor is known',()=>lua(`
local it=item('str');local original=it.GetCaster
it.GetCaster=function(self)assert(cast(self)==false);return original(self)end
cast(it);assert(charges==1 and writes==1 and not E.preparingTomeItem and not pending())
`));
test('an unknown null observation after spending cannot authorize a stat or another charge attempt',()=>lua(`
local it=item('agi');it.onCharge=function(self)self.IsNull=function()return nil end end
cast(it);assert(writes==0 and pending().phase=='charge_unknown')
it.IsNull=function()return false end;cast(it);E:RetryPendingTomePurchases();assert(charges==1 and writes==0 and pending())
`));
test('an observed consumed last charge may be detached before deletion without losing its captured stat grant',()=>lua(`
local it=item('str');it.onCharge=function(self)self.caster=nil;hero.items[0]=nil end
cast(it);assert(it.charges==0 and charges==1 and writes==1 and hero.stats.str==22 and pending().phase=='cleanup_ready'and removes==0)
it.deleted=true;E:RetryPendingTomePurchases();assert(not pending()and writes==1 and charges==1 and removes==0)
`));
