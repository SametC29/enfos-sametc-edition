import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const historical=process.env.ENFOS_UPGRADE_LIFECYCLE_REVISION;
let override='';
if(historical)for(const name of ['economy/ascended_shop','economy/economy_manager','heroes/aghanim_manager']){
 const r=spawnSync('git',['show',historical+':game/scripts/vscripts/'+name+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+=`package.preload['${name}']=function()\n${r.stdout}\nend\n`;
}
function lua(body){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector()return{}end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local now,phase,paused=100,10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
CustomNetTables={SetTableValue=function()end};CustomGameEventManager={RegisterListener=function()end}
local testing=true;local hooks,counts={},{},{}
local function visit(name,obj)
 counts[name]=(counts[name]or 0)+1
 if testing and hooks[name]then hooks[name](obj)end
end
local function once(name,fn)hooks[name]=function(obj)hooks[name]=nil;fn(obj)end end
local function count(name)return counts[name]or 0 end
function Time()visit('clock');return now end
local selected;local base;local mode={new='ok',original='ok',removeReplacement='ok',removeOriginal='ok'}
local function item(name)
 local it={name=name,charges=17,secondary=3,cooldown=9}
 function it:IsNull()visit(self==base and 'original_null'or 'replacement_null',self);return self.deleted==true end
 function it:GetAbilityName()visit(self==base and 'base_name' or 'new_name',self);return self.name end
 function it:GetCooldownTimeRemaining()visit('get_cooldown',self);return self.cooldown end
 function it:GetCurrentCharges()visit('get_charges',self);return self.charges end
 function it:GetSecondaryCharges()visit('get_secondary',self);return self.secondary end
 function it:StartCooldown(v)visit('set_cooldown',self);self.cooldown=v end
 function it:SetCurrentCharges(v)visit('set_charges',self);self.charges=v end
 function it:SetSecondaryCharges(v)visit('set_secondary',self);self.secondary=v end
 return it
end
local function hero()
 local h={items={},alive=true,id=0,team=2}
 function h:IsNull()visit('hero_null',self);return self.deleted==true end
 function h:IsAlive()assert(not self.deleted,'read deleted hero');visit('alive',self);return self.alive end
 function h:IsRealHero()return true end
 function h:IsIllusion()return self.illusion==true end
 function h:IsClone()return self.clone==true end
 function h:IsTempestDouble()return self.double==true end
 function h:GetPlayerID()return self.id end
 function h:GetTeamNumber()return self.team end
 function h:GetItemInSlot(slot)assert(not self.deleted,'read deleted inventory');visit('slot',self);return self.items[slot]end
 function h:TakeItem(it)visit('take',it);for slot,value in pairs(self.items)do if value==it then self.items[slot]=nil end end end
 function h:AddItem(it)
  visit(it==base and 'add_original'or 'add_replacement',it)
  local outcome=it==base and mode.original or mode.new
  if outcome=='throw_before'then error('AddItem before effect')end
  if outcome=='refuse'then return nil end
  for slot=0,14 do if not self.items[slot]then self.items[slot]=it;break end end
  if outcome=='throw_after'then error('AddItem after effect')end
  return it
 end
 function h:SwapItems(a,b)
  visit('swap',self);if mode.swap=='refuse'then return end
  self.items[a],self.items[b]=self.items[b],self.items[a]
  if mode.swap=='throw_after'then error('SwapItems after effect')end
 end
 function h:EmitSound()visit('sound',self)end
 return h
end
local h=hero();local other=hero();selected=h;base=item('item_blade_mail');h.items[12]=base
local players={IsValidPlayerID=function(_,id)assert(type(id)=='number'and id>=0 and id<24 and id%1==0);visit('valid');return id==0 end,
 GetSelectedHeroEntity=function()visit('selection');return selected end,GetTeam=function()return 2 end}
PlayerResource=players
function CreateItem(name)visit('create');return item(name)end
function UTIL_Remove(it)
 visit(it==base and 'remove_original'or 'remove_replacement',it)
 local outcome=it==base and mode.removeOriginal or mode.removeReplacement
 if outcome=='refuse'then return end
 it.deleted=true;for slot,value in pairs(h.items)do if value==it then h.items[slot]=nil end end
 if outcome=='throw_after'then error('UTIL_Remove after effect')end
end
ParticleManager={CreateParticle=function()visit('fx');return 0 end,ReleaseParticleIndex=function()end}
${override}
local B=require('boons/boon_manager');local E=require('economy/economy_manager');E:Init()
E:ModifyLumber(0,25,'ordinary');E:GrantBonusLumber(0,30,'protected')
local S=require('economy/ascended_shop');S:Init(E)
local reports=0;require('stats/match_report').AscendedPurchased=function()reports=reports+1 end
local function unusedLegacyPrepare(kind,cleanup)
 if kind=='commit'then mode.new='ok';mode.removeOriginal='refuse'end
 if cleanup then mode.removeReplacement='refuse'end
 assert(not S:PurchaseUpgrade(0,'item_ascended_thornplate'))
 local p=S.pendingRestorations[0];assert(p and not p.busy and p.item==base and p.hero==h)
 mode.original='ok';mode.removeReplacement='ok';now=102;counts={};testing=true;return p
end
local function close()B:EndMatch()end
local function recover()return S:RecoverPendingItem(0,h)end
local function retained(p)
 assert(S.pendingRestorations[0]==p and not p.busy,'lost pending recovery owner/latch')
 assert(base.charges==17 and base.secondary==3 and base.cooldown==9 and count('create')==0)
end

local reserve=E.ReserveAscendedLumber
E.ReserveAscendedLumber=function(self,...)visit('reserve');return reserve(self,...)end
local settle=E.SettleAscendedLumber
E.SettleAscendedLumber=function(self,payment,consumed)visit(consumed and 'commit' or 'refund');return settle(self,payment,consumed)end
local function purchase()return S:PurchaseUpgrade(0,'item_ascended_thornplate')end
local function unchanged()
 assert(h.items[12]==base and not base.deleted and base.charges==17 and base.secondary==3 and base.cooldown==9)
 assert(E:GetLumber(0)==55 and E:GetBonusLumber(0)==30,'purchase/refund did not conserve protected funding')
end
local function blessing()
 base.name='item_ultimate_scepter';E.playerLumber[0]=40;E.playerBonusLumber[0]=20
 h.mods={};h.GetUnitName=function()return'npc_dota_hero_sven'end
 h.HasModifier=function(self,name)visit('has_modifier');return self.mods[name]==true end
 h.AddNewModifier=function(self,_,_,name)visit('grant');self.mods[name]=true;return{}end
 h.RemoveModifierByName=function(self,name)visit('remove_modifier');self.mods[name]=nil end
 h.RemoveItem=function(self,it)visit('consume');for slot,value in pairs(self.items)do if value==it then self.items[slot]=nil end end;it.deleted=true end
 local A=require('heroes/aghanim_manager');A.UpdateHeroAghanimState=function()visit('aghanim_update')end
 return function()return S:PurchaseUpgrade(0,'item_ascended_aghanims_blessing')end
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('UPGRADE_LIFECYCLE_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/UPGRADE_LIFECYCLE_PASS/);
}
const stop={authoritative:'close()',native:'phase=11',pause:'paused=true',dead:'h.alive=false',selection:'selected=other'};
test('normal upgrade preserves exact slot, state, price/protected provenance and one success sequence',()=>lua(`
local ok,_,it=purchase();assert(ok and h.items[12]==it and base.deleted)
assert(it.charges==17 and it.secondary==3 and it.cooldown==9 and it.enfosAscendedBonusLumberSpent==30)
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and reports==1 and count('create')==1 and count('remove_original')==1)
`));
for(const stage of ['selection','base_name','get_cooldown','get_charges','get_secondary','create'])for(const state of ['authoritative','native','pause','dead','selection']){
 test(`${stage} ${state} before detachment cannot spend/delete/replace the original`,()=>lua(`
once('${stage}',function()${stop[state]} end)
local ran,ok=pcall(purchase);assert(ran and not ok)
unchanged();assert(count('take')==0 and count('add_replacement')==0 and count('remove_original')==0 and count('reserve')==0)
`));
}
for(const stage of ['take','add_replacement','swap','set_cooldown','set_charges','set_secondary'])for(const state of ['authoritative','pause','dead'])test(`${stage} ${state} retires into exact-handle compensation without consuming the original`,()=>lua(`
once('${stage}',function()${stop[state]} end)
assert(not purchase());unchanged();assert(count('remove_original')==0 and reports==0 and not S.pendingRestorations[0])
`));
for(const stage of ['take','add_replacement','swap'])test(`${stage} selected-actor loss retains original ownership and never redirects to the new hero`,()=>lua(`
once('${stage}',function()selected=other end);assert(not purchase())
assert(not base.deleted and count('remove_original')==0 and E:GetLumber(0)==55 and E:GetBonusLumber(0)==30)
assert(next(other.items)==nil)
`));
for(const stage of ['selection','create','take','add_replacement'])test(`${stage} reentry cannot allocate or pay a second upgrade for the active player`,()=>lua(`
once('${stage}',function()assert(not purchase(),'nested upgrade entered before the parent released admission')end)
assert(purchase()and count('create')==1 and count('remove_original')==1 and reports==1 and E:GetLumber(0)==0)
`));
for(const state of ['authoritative','pause','dead','selection'])test(`reservation ${state} invalidation cannot delete the original and preserves a recoverable payment obligation`,()=>lua(`
once('reserve',function()${stop[state]} end)
assert(not purchase()and not base.deleted and count('remove_original')==0 and reports==0)
assert(E:GetLumber(0)==55 and E:GetBonusLumber(0)==30)
`));
test('an acknowledged reservation interrupted before deletion refunds only after exact original recovery',()=>lua(`
E.ReserveAscendedLumber=function(self,...)local p=reserve(self,...);close();return p end
assert(not purchase());unchanged();assert(count('remove_original')==0 and count('refund')==1 and not S.pendingRestorations[0])
`));
test('post-refund acknowledgement error retains the paid journal and later retries only settlement',()=>lua(`
E.ReserveAscendedLumber=function(self,...)local p=reserve(self,...);paused=true;return p end
local first=true;E.SettleAscendedLumber=function(self,p,consumed)local result=settle(self,p,consumed);if first then first=false;error('refund after effect')end;return result end
assert(not purchase());unchanged();local p=S.pendingRestorations[0];assert(p and p.payment.phase=='refunded'and not p.busy)
local adds=count('add_original');paused=false;now=104
assert(S:RecoverPendingItem(0,h)and not S.pendingRestorations[0]and count('add_original')==adds);unchanged()
`));
test('refused native replacement positioning never commits payment or original deletion',()=>lua(`
mode.swap='refuse';assert(not purchase()and not base.deleted and E:GetLumber(0)==55 and count('remove_original')==0)
mode.swap=nil;now=104;assert(S:RecoverPendingItem(0,h));unchanged()
`));
test('nil allocation keeps the untouched original and permits a later independent attempt',()=>lua(`
local create=CreateItem;CreateItem=function()visit('create');return nil end
assert(not purchase());unchanged();assert(not S.pendingRestorations[0])
CreateItem=create;assert(purchase()and reports==1 and count('remove_original')==1)
`));
test('a thrown allocation cannot escape or blindly repeat an unknown native creation',()=>lua(`
CreateItem=function()visit('create');error('allocation unknown')end
local ran,ok=pcall(purchase);assert(ran and not ok);unchanged()
local p=S.pendingRestorations[0];assert(p and p.phase=='allocation_unknown'and not p.busy)
assert(not purchase()and count('create')==1 and S.pendingRestorations[0]==p)
`));
test('returned allocation survives actor removal with cleanup only, without querying or restoring a deleted inventory',()=>lua(`
once('create',function()h.deleted=true;selected=other end)
local ran,ok=pcall(purchase);assert(ran and not ok and not base.deleted and E:GetLumber(0)==55)
assert(count('take')==0 and count('remove_replacement')==1 and not S.pendingRestorations[0])
`));
test('same-match Init during allocation retains the reservation and cannot start a duplicate native purchase',()=>lua(`
once('create',function()S:Init(E);assert(not purchase())end)
assert(purchase()and count('create')==1 and count('remove_original')==1 and reports==1)
`));
test('a changed catalog quote before allocation cannot silently charge the new price',()=>lua(`
once('base_name',function()S.LOOKUP.item_ascended_thornplate.lumber=1 end)
assert(not purchase());unchanged();assert(count('create')==0 and count('reserve')==0)
`));
test('missing protected ledger cannot cause a partial reservation debit',()=>lua(`
local bonus=E.playerBonusLumber;E.playerBonusLumber=nil
local ran,p=pcall(E.ReserveAscendedLumber,E,0,55)
assert(ran and not p and E:GetLumber(0)==55 and bonus[0]==30)
`));
test('failed refund readiness cannot poison its phase or lose protected provenance on later retry',()=>lua(`
local p=E:ReserveAscendedLumber(0,55);local bonus=E.playerBonusLumber;E.playerBonusLumber=nil
local ran,ok=pcall(E.SettleAscendedLumber,E,p,false)
assert(ran and not ok and p.phase=='reserved'and E:GetLumber(0)==0)
E.playerBonusLumber=bonus;assert(E:SettleAscendedLumber(p,false)and E:GetLumber(0)==55 and E:GetBonusLumber(0)==30)
assert(E:SettleAscendedLumber(p,false)and E:GetLumber(0)==55)
`));
for(const point of ['has_modifier','grant','reserve'])for(const state of ['authoritative','pause','selection'])test(`real Blessing ${point} ${state} admission cannot consume Scepter or charge a rejected grant`,()=>lua(`
local buy=blessing();once('${point}',function()${stop[state]} end)
local ran,ok=pcall(buy);assert(ran and not ok and not base.deleted and h.items[12]==base)
assert(E:GetLumber(0)==40 and E:GetBonusLumber(0)==20 and count('consume')==0 and next(h.mods)==nil)
`));
test('real Blessing retains normal40-Lumber consumption, native grants and one role update',()=>lua(`
local buy=blessing();assert(buy()and base.deleted and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
assert(count('consume')==1 and count('aghanim_update')==1 and h.mods.modifier_item_ultimate_scepter_consumed)
`));
test('version snapshot identifies parent admission and paired ledger settlement without loading the shop',{skip:!!historical},()=>lua(`
local c=require('waves/balance_config').Snapshot('normal',1,1)
assert(c.ascendedUpgradeLifecycleVersion=='ascended-upgrade-lifecycle-2026-11-29-1')
assert(c.ascendedReservationVersion=='ascended-reservation-2026-11-29-1')
`));

test('an allocation alias of the existing original is never deleted or accepted as a new replacement',()=>lua(`
CreateItem=function()visit('create');return base end
assert(not purchase());unchanged();assert(count('take')==0 and count('remove_original')==0 and count('remove_replacement')==0)
`));
test('a constructor returning the wrong item ID is held without spending, detaching or deleting any item',()=>lua(`
CreateItem=function()visit('create');return item('item_branches')end
assert(not purchase());unchanged();local p=S.pendingRestorations[0]
assert(p and p.phase=='allocation_unknown'and p.replacement.name=='item_branches')
assert(count('take')==0 and count('remove_original')==0 and count('remove_replacement')==0)
`));
test('terminal feedback query failure cannot turn an already confirmed normal payment into a failed purchase',()=>lua(`
once('remove_original',function()GameRules.State_Get=function()error('optional feedback state unavailable')end end)
local ran,ok=pcall(purchase);assert(ran and ok and base.deleted and E:GetLumber(0)==0 and reports==1)
assert(count('sound')==0 and count('fx')==0)
`));
test('post-consumption role-update failure cannot turn a confirmed Blessing into a failed purchase',()=>lua(`
local buy=blessing();local A=require('heroes/aghanim_manager')
A.UpdateHeroAghanimState=function()error('role update unavailable')end
local ran,ok=pcall(buy);assert(ran and ok and base.deleted and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
assert(h.mods.modifier_item_ultimate_scepter_consumed and count('consume')==1)
`));
test('a result during replacement identity read prevents original detachment',()=>lua(`
once('new_name',close);assert(not purchase());unchanged()
assert(count('new_name')>0 and count('take')==0 and count('reserve')==0 and count('remove_original')==0)
`));

for(const stage of ['create','take','set_charges','reserve'])test(`${stage} changed journal phase cannot advance or rewrite a superseding transaction`,()=>lua(`
once('${stage}',function()S.pendingRestorations[0].phase='superseded'end)
assert(not purchase()and not base.deleted and count('remove_original')==0 and reports==0)
local p=S.pendingRestorations[0];assert(p and p.phase=='superseded'and not p.busy and E:GetLumber(0)==55)
`));
test('delayed Blessing success independently delivers feedback and reporting after the parent preparation ends',()=>lua(`
local buy=blessing();once('consume',function()base.IsNull=function()error('deletion unknown')end end)
assert(not buy()and E:GetLumber(0)==0 and reports==0)
base.IsNull=function()return true end
assert(require('heroes/aghanim_manager'):RecoverBlessingTransaction(h)and reports==1 and count('sound')==1)
`));

test('last actor read cannot revive a journal whose phase changed after replacement identity validation',()=>lua(`
once('create',function()once('new_name',function()once('new_name',function()once('selection',function()S.pendingRestorations[0].phase='superseded'end)end)end)end)
assert(not purchase());unchanged();assert(count('take')==0 and S.pendingRestorations[0].phase=='superseded')
`));
