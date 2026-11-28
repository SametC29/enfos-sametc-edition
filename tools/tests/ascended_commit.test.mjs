import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_ASCENDED_COMMIT_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_ASCENDED_COMMIT_TEST_REVISION+':game/scripts/vscripts/economy/ascended_shop.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['economy/ascended_shop']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector(x,y,z)return {x=x,y=y,z=z}end
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
local now,phase,paused=100,10,false;function Time()return now end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_ModifyGold_SellItem=6
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
CustomGameEventManager={RegisterListener=function()end};CustomNetTables={SetTableValue=function()end}
local created,deleted,feedback,reports=0,0,0,0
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
function hero:TakeItem(it)for s,v in pairs(self.items)do if v==it then self.items[s]=nil end end end
function hero:AddItem(it)
 for s=0,14 do if not self.items[s]then self.items[s]=it;break end end
 if self.onAdd then self.onAdd(it)end
 return it
end
function hero:SwapItems(a,b)self.items[a],self.items[b]=self.items[b],self.items[a]end
function hero:EmitSound()feedback=feedback+1 end
local base={charges=17,secondary=3,cooldown=9,name='item_blade_mail'}
function base:IsNull()return self.removed==true end
function base:GetAbilityName()return self.name end
function base:GetCurrentCharges()return self.charges end
function base:GetSecondaryCharges()return self.secondary end
function base:GetCooldownTimeRemaining()return self.cooldown end
hero.items[12]=base
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetSelectedHeroEntity=function(_,id)if id==0 then return hero end end,
 GetTeam=function()return 2 end,GetGold=function()return 0 end,ModifyGold=function()error('uncommitted sale cannot credit Gold')end}
function CreateItem(name)
 created=created+1
 return {IsNull=function(self)return self.removed==true end,GetAbilityName=function()return name end,
 StartCooldown=function(self,v)self.cooldown=v end,SetCurrentCharges=function(self,v)self.charges=v end,
 SetSecondaryCharges=function(self,v)self.secondary=v end}
end
function UTIL_Remove(it)
 if it==base then deleted=deleted+1 end
 for s,v in pairs(hero.items)do if v==it then hero.items[s]=nil end end
 it.removed=true
end
local E=require('economy/economy_manager');E:Init();E:ModifyLumber(0,25,'ordinary');E:GrantBonusLumber(0,30,'restricted')
local S=require('economy/ascended_shop');S:Init(E)
require('stats/match_report').AscendedPurchased=function()reports=reports+1 end
local function purchase()return S:PurchaseUpgrade(0,'item_ascended_thornplate')end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('ASCENDED_COMMIT_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/ASCENDED_COMMIT_PASS/);
}

test('healthy normal upgrade retains exact state, cost, provenance and one success report',()=>lua(`
local ok,reason,replacement=purchase();assert(ok and reason=='success'and hero.items[12]==replacement and base:IsNull())
assert(replacement.charges==17 and replacement.secondary==3 and replacement.cooldown==9 and replacement.enfosAscendedBonusLumberSpent==30)
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and deleted==1 and created==1 and reports==1 and feedback==1 and not S.pendingRestorations[0])
`));
test('observed deletion commits once even when the void removal call raises after accepting',()=>lua(`
local remove=UTIL_Remove;UTIL_Remove=function(it)remove(it);if it==base then error('after deletion')end end
local ran,ok,_,replacement=pcall(purchase)
assert(ran and ok and base:IsNull()and replacement.enfosAscendedBonusLumberSpent==30 and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
assert(deleted==1 and reports==1 and feedback==1 and not S.pendingRestorations[0])
`));
test('unknown deletion retains original, replacement and reserved payment without replay, then settles on observed deletion',()=>lua(`
UTIL_Remove=function(it)assert(it==base);deleted=deleted+1;error('deletion outcome unknown')end
local ran,ok=pcall(purchase);assert(ran and not ok)
local pending=S.pendingRestorations[0];assert(pending and pending.phase=='committing'and pending.item==base and pending.replacement==hero.items[12])
assert(not pending.busy and not base:IsNull()and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and reports==0 and feedback==0)
assert(not S:Sellback(0,pending.replacement)and not E:ConvertLumberToGold(0,1))
for n=1,40 do assert(not S:RecoverPendingItem(0,hero))end
assert(deleted==1 and created==1 and S.pendingRestorations[0]==pending)
base.removed=true;now=102;assert(S:RecoverPendingItem(0,hero)and not S.pendingRestorations[0])
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and deleted==1 and reports==1 and feedback==1)
assert(not S:RecoverPendingItem(0,hero)and reports==1)
`));
test('a void deletion return never commits a retained original or releases its payment',()=>lua(`
UTIL_Remove=function()deleted=deleted+1 end
assert(not purchase());local pending=S.pendingRestorations[0]
assert(pending and pending.phase=='committing'and not base:IsNull()and E:GetLumber(0)==0 and reports==0)
now=102;assert(not S:RecoverPendingItem(0,hero)and deleted==1 and pending.replacement==hero.items[12])
base.removed=true;now=104;assert(S:RecoverPendingItem(0,hero)and reports==1 and deleted==1)
`));
test('failed post-deletion null observation releases busy and later settles without another native mutation',()=>lua(`
local remove=UTIL_Remove;local read=base.IsNull
UTIL_Remove=function(it)remove(it);if it==base then it.IsNull=function()error('null read unavailable')end end end
local ran,ok=pcall(purchase);assert(ran and not ok and S.pendingRestorations[0]and not S.pendingRestorations[0].busy)
assert(E:GetLumber(0)==0 and reports==0);base.IsNull=read;now=102
assert(S:RecoverPendingItem(0,hero)and reports==1 and deleted==1 and not S.pendingRestorations[0])
`));
test('nonboolean deletion observations remain unknown until explicit Boolean deletion',()=>lua(`
local remove=UTIL_Remove;local read=base.IsNull
UTIL_Remove=function(it)remove(it);if it==base then it.IsNull=function()return nil end end end
assert(not purchase());local pending=S.pendingRestorations[0]
for _,v in ipairs({{},{value=1},{value='true'},{value={}}})do
 base.IsNull=function()return v.value end;now=now+2
 assert(not S:RecoverPendingItem(0,hero)and S.pendingRestorations[0]==pending and not pending.busy and reports==0)
end
base.IsNull=read;now=now+2;assert(S:RecoverPendingItem(0,hero)and deleted==1 and reports==1)
`));
test('native deletion reentry cannot settle, sell or reuse the same transaction before submission returns',()=>lua(`
local remove=UTIL_Remove;UTIL_Remove=function(it)
 assert(S.pendingRestorations[0].busy and not S:RecoverPendingItem(0,hero,true)and not purchase())
 assert(not S:Sellback(0,hero.items[12])and reports==0 and E:GetLumber(0)==0)
 remove(it);assert(not S:RecoverPendingItem(0,hero,true)and reports==0)
end
assert(purchase()and deleted==1 and reports==1 and E:GetLumber(0)==0)
`));
test('after-commit payment acknowledgement failure retries the receipt without duplicate debit or item removal',()=>lua(`
local settle=E.SettleAscendedLumber;local first=true
E.SettleAscendedLumber=function(self,receipt,consumed)local result=settle(self,receipt,consumed);if first then first=false;error('after commit acknowledgement')end;return result end
local ran,ok=pcall(purchase);assert(ran and not ok and S.pendingRestorations[0].phase=='settling'and E:GetLumber(0)==0 and feedback==0)
now=102;assert(S:RecoverPendingItem(0,hero)and not S.pendingRestorations[0]and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
assert(deleted==1 and reports==1 and feedback==1 and hero.items[12].enfosAscendedBonusLumberSpent==30)
`));
test('funding spent during native delivery rejects the stale quote before original deletion and preserves the exact base',()=>lua(`
hero.onAdd=function(it)if it~=base then E:ModifyLumber(0,-10,'intervening_spend')end end
local ran,ok=pcall(purchase);assert(ran and not ok and hero.items[12]==base and not base:IsNull()and deleted==0)
assert(E:GetLumber(0)==45 and E:GetBonusLumber(0)==30 and not S.pendingRestorations[0]and reports==0)
assert(base.charges==17 and base.secondary==3 and base.cooldown==9)
`));
test('optional logging, UI, audio and particle failures cannot stop committed payment, provenance or report',()=>lua(`
Log.Info=function()error('log unavailable')end;E.SyncNetTable=function()error('publication unavailable')end
hero.EmitSound=function()error('sound unavailable')end
ParticleManager={CreateParticle=function()error('particle unavailable')end}
local ran,ok,_,replacement=pcall(purchase)
assert(ran and ok and reports==1 and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and E.pendingPublications[0])
assert(replacement.enfosAscendedBonusLumberSpent==30 and not S.pendingRestorations[0]and deleted==1)
`));
test('pending commit survives service rebind, respects retry pacing, death, pause and terminal gates',()=>lua(`
UTIL_Remove=function()deleted=deleted+1 end;assert(not purchase());local pending=S.pendingRestorations[0]
E:Init();S:Init(E);assert(S.pendingRestorations[0]==pending and E:GetLumber(0)==0)
base.removed=true;paused=true;now=102;assert(not S:RecoverPendingItem(0,hero)and S.pendingRestorations[0]==pending)
paused=false;hero.dead=true;assert(not S:RecoverPendingItem(0,hero)and reports==0)
hero.dead=false;assert(S:RecoverPendingItem(0,hero)and reports==1 and deleted==1)
phase=11;assert(not S:RecoverPendingItem(0,hero)and reports==1 and not S.pendingRestorations[0])
`));
test('all thirty normal entries retain exact final cost and bonus provenance in every owned slot after accepted-then-thrown deletion',()=>lua(`
local remove=UTIL_Remove;UTIL_Remove=function(it)remove(it);if it==base then error('accepted deletion')end end
local cases=0
for _,entry in ipairs(S.ITEMS)do if entry.id~='item_ascended_aghanims_blessing'then for slot=0,14 do
 base.removed=false;base.name=entry.baseItem;hero.items={[slot]=base};E.playerLumber[0]=entry.lumber;E.playerBonusLumber[0]=entry.lumber
 local ran,ok,_,replacement=pcall(S.PurchaseUpgrade,S,0,entry.id)
 assert(ran and ok and hero.items[slot]==replacement and base:IsNull()and replacement.enfosAscendedBonusLumberSpent==entry.lumber)
 assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and not S.pendingRestorations[0])
 cases=cases+1
end end end
assert(cases==450 and created==450 and deleted==450 and reports==450 and feedback==450)
`));

test('payment publication reentry cannot complete the native transaction before its original caller resumes',()=>lua(`
local attempts=0;local observed
E.SyncNetTable=function()
 local pending=S.pendingRestorations[0]
 if pending then
  attempts=attempts+1
  local busy=pending.busy;local recovered=S:RecoverPendingItem(0,hero,true);local purchased=purchase()
  observed={busy=busy,recovered=recovered,purchased=purchased,reports=reports}
 end
 return true
end
local ok=purchase()
assert(ok and attempts==1 and reports==1 and deleted==1 and E:GetLumber(0)==0)
assert(observed.busy and not observed.recovered and not observed.purchased and observed.reports==0)
`));

test('a replaced transaction during native deletion cannot be cleared or settled by the older caller',()=>lua(`
local older,newer;UTIL_Remove=function(it)
 older=S.pendingRestorations[0];assert(older.busy);deleted=deleted+1;it.removed=true
 newer={phase='upgrading',hero=hero};S.pendingRestorations[0]=newer
end
local ran,ok=pcall(purchase)
assert(ran and not ok and S.pendingRestorations[0]==newer and not older.busy and older.payment.phase=='reserved')
assert(E:GetLumber(0)==0 and reports==0 and feedback==0 and deleted==1)
`));

test('actual root update resumes a confirmed pending commit and respects post-game retirement without replay',()=>lua(`
UTIL_Remove=function()deleted=deleted+1 end;assert(not purchase());local pending=S.pendingRestorations[0]
package.loaded['waves/rewards']={FlushXP=function()end,FlushGoldCredits=function()end}
package.loaded['heroes/health']={OnSpawn=function()end};package.loaded['economy/native_shop']={FollowHero=function()end}
function AddFOWViewer()end
require('enfos_sametc');local root=setmetatable({playerHeroes={}},{__index=EnfosSametC})
local deliveries=0;root.TransferStashToInventory=function()deliveries=deliveries+1 end
for n=1,40 do assert(root:OnThink()==0.25)end
assert(S.pendingRestorations[0]==pending and deleted==1 and reports==0 and deliveries==40)
base.removed=true;now=102;assert(root:OnThink()==0.25 and not S.pendingRestorations[0]and reports==1 and deleted==1)
root:OnThink();assert(reports==1 and deleted==1 and E:GetLumber(0)==0)
phase=11;local delivered=deliveries;assert(root:OnThink()==nil)
phase=10;assert(root:OnThink()==nil and deliveries==delivered and reports==1 and deleted==1)
`));

test('pending commit settles its original economy receipt even if the shop is rebound to another service',()=>lua(`
UTIL_Remove=function()deleted=deleted+1 end;assert(not purchase());local pending=S.pendingRestorations[0]
local other={SettleAscendedLumber=function()error('wrong economy owner')end}
S:Init(other);assert(S.pendingRestorations[0]==pending and pending.economy==E)
base.removed=true;now=102;assert(S:RecoverPendingItem(0,hero)and not S.pendingRestorations[0])
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and reports==1 and deleted==1)
`));

test('commit snapshot metadata is data-only and does not load the shop runtime',()=>lua(`
package.loaded['economy/ascended_shop']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).ascendedCommitVersion=='ascended-commit-2026-11-28-1')
assert(not package.loaded['economy/ascended_shop'])
`));

test('actual terminal root preserves a confirmed pending commit even if a phase adapter later reports active',()=>lua(`
UTIL_Remove=function()deleted=deleted+1 end;assert(not purchase());local pending=S.pendingRestorations[0]
package.loaded['waves/rewards']={FlushXP=function()error('terminal XP replay')end,FlushGoldCredits=function()error('terminal Gold replay')end}
function AddFOWViewer()error('terminal vision write')end
require('enfos_sametc');local root=setmetatable({playerHeroes={}},{__index=EnfosSametC})
base.removed=true;now=102;phase=11
assert(root:OnThink()==nil and S.pendingRestorations[0]==pending and reports==0 and deleted==1)
phase=10;assert(root:OnThink()==nil and S.pendingRestorations[0]==pending and reports==0 and deleted==1)
`));
