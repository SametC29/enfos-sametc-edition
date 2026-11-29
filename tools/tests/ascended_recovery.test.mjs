import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_ASCENDED_RECOVERY_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_ASCENDED_RECOVERY_TEST_REVISION+':game/scripts/vscripts/economy/ascended_shop.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['economy/ascended_shop']=function(...)\n"+r.stdout+'\nend\n';
}

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
require('lib/log');Log.Info=function() end;Log.Warn=function() end;Log.Error=function() end
local now,phase,paused=100,7,false
function Time() return now end
DOTA_GAMERULES_STATE_POST_GAME=8
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end}
CustomNetTables={SetTableValue=function() end}
CustomGameEventManager={RegisterListener=function() end}
local created,addCalls,charged=0,0,0
local hero={items={},rejectNew=true,rejectBase=true}
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
function hero:IsNull() return false end
function hero:IsAlive() return not self.dead end
function hero:IsRealHero() return true end
function hero:IsIllusion() return false end
function hero:IsClone() return false end
function hero:IsTempestDouble() return false end
function hero:GetPlayerID() return 0 end
function hero:GetTeamNumber() return 2 end
function hero:GetItemInSlot(slot) return self.items[slot] end
function hero:TakeItem(item)
 if self.rejectTake then return end
 for slot,value in pairs(self.items) do if value==item then self.items[slot]=nil end end
end
local base={charges=17,secondary=3,cooldown=9}
function base:IsNull() return self.removed==true end
function base:GetAbilityName() return 'item_blade_mail' end
function base:GetCooldownTimeRemaining() return self.cooldown end
function base:GetCurrentCharges() return self.charges end
function base:GetSecondaryCharges() return self.secondary end
hero.items[12]=base
function hero:AddItem(item)
 addCalls=addCalls+1
 if self.onAdd then self.onAdd(item) end
 if self.throwBase and item==base then error('injected restore error') end
 if (item==base and self.rejectBase) or (item~=base and self.rejectNew) then return nil end
 for slot=0,14 do if not self.items[slot] then self.items[slot]=item;break end end
 if self.throwAfterAdd then error('injected error after native acceptance') end
 return item
end
function hero:SwapItems(a,b) self.items[a],self.items[b]=self.items[b],self.items[a] end
PlayerResource={IsValidPlayerID=function(_,id) return id==0 end,
 GetSelectedHeroEntity=function() return hero end,GetTeam=function() return 2 end}
function CreateItem(name)
 created=created+1
 return {IsNull=function(self) return self.removed==true end,GetAbilityName=function() return name end,
  StartCooldown=function(self,value) self.cooldown=value end,
  SetCurrentCharges=function(self,value) self.charges=value end,
  SetSecondaryCharges=function(self,value) self.secondary=value end}
end
function UTIL_Remove(item)
 for slot,value in pairs(hero.items) do if value==item then hero.items[slot]=nil end end
 item.removed=true
end
local S=require('economy/ascended_shop')
local E=require('economy/economy_manager');E:Init()
E:ModifyLumber(0,25,'fixture_ordinary');E:GrantBonusLumber(0,30,'fixture_restricted')
-- Count committed cost using the production receipt, preserving every existing
-- numerical/rollback expectation instead of emulating the new payment logic.
local settle=E.SettleAscendedLumber
E.SettleAscendedLumber=function(self,receipt,consumed)
 local prior=receipt.phase;local result=settle(self,receipt,consumed)
 if result and consumed and prior=='reserved'then charged=charged-receipt.amount end
 return result
end
S:Init(E)
local function purchase() return S:PurchaseUpgrade(0,'item_ascended_thornplate') end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: override + setup + body + "\nprint('PASS exact item recovery')\n", encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /PASS exact item recovery/);
}

test('failed replacement plus failed rollback retains the original handle for recovery without charging', () => lua(`
assert(not purchase())
local pending=S.pendingRestorations and S.pendingRestorations[0]
assert(hero.items[12]==base or (pending and pending.item==base),
 'a refused rollback must not leave the original item untracked')
assert(not base:IsNull() and base.charges==17 and base.secondary==3 and base.cooldown==9 and charged==0)
hero.rejectBase=false;now=102
assert(S:RecoverPendingItem(0,hero))
assert(hero.items[12]==base and not S.pendingRestorations[0] and charged==0 and created==1)
assert(not S:RecoverPendingItem(0,hero))
`));

test('throwing rollback remains recoverable and observes actual inventory after an accepted-then-throwing AddItem', () => lua(`
hero.rejectBase=false;hero.throwBase=true
local ok,result=pcall(purchase)
assert(ok and not result,'native rollback errors must not escape with an untracked base item')
assert(S.pendingRestorations[0].item==base and charged==0)
hero.throwBase=false;hero.throwAfterAdd=true;now=102
assert(S:RecoverPendingItem(0,hero))
assert(hero.items[12]==base and not S.pendingRestorations[0])
`));

test('refused TakeItem aborts before replacing or consuming the still-owned original', () => lua(`
hero.rejectTake=true;hero.rejectNew=false;hero.rejectBase=false
assert(not purchase(),'an undetached base item must not be consumed by a replacement')
assert(hero.items[12]==base and not base:IsNull() and charged==0 and addCalls==0)
assert(not S.pendingRestorations[0])
`));

test('an outstanding restoration blocks further upgrades and survives service reinitialization', () => lua(`
assert(not purchase())
local pending=S.pendingRestorations and S.pendingRestorations[0]
assert(pending,'failed rollback must retain recovery state')
for i=1,5 do assert(not purchase()) end
assert(created==1 and charged==0 and S.pendingRestorations[0]==pending)
S:Init(S.economyManager)
assert(S.pendingRestorations[0]==pending)
hero.rejectBase=false;now=102;assert(S:RecoverPendingItem(0,hero))
hero.rejectNew=false
local ok,_,upgraded=purchase();assert(ok and charged==-55)
assert(upgraded.charges==17 and upgraded.secondary==3 and upgraded.cooldown==9)
assert(upgraded.enfosAscendedBonusLumberSpent==30 and not S.pendingRestorations[0])
`));

test('the existing game-mode thinker restores the item once, with bounded retries, pause and terminal guards', () => lua(`
assert(not purchase())
assert(S.pendingRestorations and S.pendingRestorations[0])
package.loaded['waves/rewards']={FlushXP=function() end,FlushGoldCredits=function() end}
package.loaded['heroes/health']={OnSpawn=function() end}
package.loaded['economy/native_shop']={FollowHero=function() end}
function AddFOWViewer() end
require('enfos_sametc')
EnfosSametC.playerHeroes={[0]=hero}
EnfosSametC.TransferStashToInventory=function() end
local initial=addCalls
for i=1,40 do EnfosSametC:OnThink() end
assert(addCalls==initial,'same-time thinker calls must not retry repeatedly')
paused=true;now=102;EnfosSametC:OnThink();assert(addCalls==initial)
paused=false;hero.dead=true;EnfosSametC:OnThink();assert(addCalls==initial)
hero.dead=false;hero.rejectBase=false;EnfosSametC:OnThink()
assert(hero.items[12]==base and not S.pendingRestorations[0] and addCalls==initial+1)
EnfosSametC:OnThink();assert(addCalls==initial+1 and charged==0)
phase=8;assert(EnfosSametC:OnThink()==nil)
`));

test('native AddItem reentry cannot start a second upgrade with the same original item', () => lua(`
hero.rejectNew=false;hero.rejectBase=false
hero.onAdd=function(item)
 if item~=base then assert(not purchase(),'in-flight transaction must retain its single base reservation') end
end
local ok,_,upgraded=purchase()
assert(ok and created==1 and charged==-55 and hero.items[12]==upgraded and base:IsNull())
`));

test('a different base item cannot start a second upgrade while the first native delivery is in progress', () => lua(`
hero.rejectNew=false;hero.rejectBase=false
hero.items[4]={IsNull=function() return false end,GetAbilityName=function() return 'item_holy_locket' end}
local entered=false
hero.onAdd=function(item)
 if not entered then
  entered=true
  assert(not S:PurchaseUpgrade(0,'item_ascended_sacred_reliquary'))
 end
end
assert(purchase())
assert(created==1 and charged==-55 and hero.items[4]:GetAbilityName()=='item_holy_locket')
`));

test('failed cleanup retains both handles until retry and never restores an original beside a live replacement', () => lua(`
local remove=UTIL_Remove
local refuse=true
UTIL_Remove=function(item) if refuse and item~=base then error('injected cleanup failure') end;remove(item) end
hero.rejectBase=false
assert(not purchase())
local pending=S.pendingRestorations[0]
assert(pending.item==base and pending.replacement and not base:IsNull() and charged==0)
assert(hero.items[12]~=base,'cleanup must complete before restoring the original')
refuse=false;now=102;assert(S:RecoverPendingItem(0,hero))
assert(hero.items[12]==base and not S.pendingRestorations[0] and charged==0 and created==1)
`));

test('recovery cannot inject the pending item into a different selected hero', () => lua(`
assert(not purchase())
local pending=S.pendingRestorations[0]
local replacement={IsNull=function() return false end}
PlayerResource.GetSelectedHeroEntity=function() return replacement end
hero.rejectBase=false;now=102
assert(not S:RecoverPendingItem(0,hero))
assert(not S:RecoverPendingItem(0,replacement))
assert(S.pendingRestorations[0]==pending and created==1 and charged==0)
PlayerResource.GetSelectedHeroEntity=function() return hero end
assert(S:RecoverPendingItem(0,hero) and hero.items[12]==base)
`));

test('all30 ordinary Ascended upgrades preserve the same original through rejected rollback in all15slots', () => lua(`
S.economyManager.GetLumber=function() return 85 end
local cases=0
for _,entry in ipairs(S.ITEMS) do
 if entry.id~='item_ascended_aghanims_blessing' then
  for slot=0,14 do
   hero.items={[slot]=base};hero.rejectNew=true;hero.rejectBase=true
   base.GetAbilityName=function() return entry.baseItem end
   assert(not S:PurchaseUpgrade(0,entry.id))
   assert(S.pendingRestorations[0].item==base and not base:IsNull())
   hero.rejectBase=false;now=now+2
   assert(S:RecoverPendingItem(0,hero))
   assert(hero.items[slot]==base and base.charges==17 and base.secondary==3 and base.cooldown==9)
   assert(charged==0 and not S.pendingRestorations[0])
   cases=cases+1
  end
 end
end
assert(cases==450 and created==450)
`));

test('inventory filling during recovery retains the item until capacity returns without displacing another handle', () => lua(`
assert(not purchase());hero.rejectBase=false
for slot=0,14 do hero.items[slot]={IsNull=function() return false end} end
local occupant=hero.items[12]
now=102;assert(not S:RecoverPendingItem(0,hero))
assert(S.pendingRestorations[0].item==base and charged==0 and created==1)
hero.items[5]=nil;now=104
assert(S:RecoverPendingItem(0,hero))
assert(hero.items[12]==base and hero.items[5]==occupant and not S.pendingRestorations[0])
`));

test('an unowned but still-live replacement cannot authorize base restoration when void cleanup is refused',()=>lua(`
hero.rejectBase=false;local remove=UTIL_Remove;local requests=0;local refuse=true
UTIL_Remove=function(it)requests=requests+1;if not refuse then remove(it)end end
assert(not purchase());local pending=S.pendingRestorations[0]
assert(pending and pending.replacement and not pending.replacement:IsNull()and hero.items[12]~=base)
assert(not pending.busy and requests==1 and E:GetLumber(0)==55 and E:GetBonusLumber(0)==30 and charged==0)
for n=1,40 do assert(not S:RecoverPendingItem(0,hero))end
assert(requests==1 and S.pendingRestorations[0]==pending)
refuse=false;now=102;assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and requests==2 and charged==0)
`));

test('deferred replacement deletion is observed before base restoration and no additional cleanup is submitted once deleted',()=>lua(`
hero.rejectBase=false;local replacement;local requests=0
UTIL_Remove=function(it)replacement=it;requests=requests+1 end
assert(not purchase());local pending=S.pendingRestorations[0]
assert(pending and pending.replacement==replacement and not replacement:IsNull()and hero.items[12]~=base)
replacement.removed=true;now=102
assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and requests==1 and not S.pendingRestorations[0])
`));

test('nonboolean replacement liveness cannot authorize deletion or restoration',()=>lua(`
hero.rejectBase=false;local create=CreateItem;local remove=UTIL_Remove;local requests=0;local read
local observed,detached
local take=hero.TakeItem;hero.TakeItem=function(self,it)detached=true;return take(self,it)end
CreateItem=function(name)local it=create(name);read=it.IsNull;it.IsNull=function()if not detached then return false end;return observed end;return it end
UTIL_Remove=function(it)requests=requests+1;remove(it)end
assert(not purchase());local pending=S.pendingRestorations[0];assert(pending and pending.replacement and requests==0 and hero.items[12]~=base)
for _,entry in ipairs({{}, {value=1},{value='false'},{value={}}})do
 observed=entry.value;now=now+2
 assert(not S:RecoverPendingItem(0,hero)and S.pendingRestorations[0]==pending and not pending.busy and requests==0)
end
pending.replacement.IsNull=read;now=now+2
assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and requests==1 and charged==0)
`));

test('unknown deletion observation after cleanup retains both identities and releases busy until explicit deletion is observed',()=>lua(`
hero.rejectBase=false;local remove=UTIL_Remove;local read;local requests=0
UTIL_Remove=function(it)requests=requests+1;remove(it);read=it.IsNull;it.IsNull=function()error('deleted-state observation unavailable')end end
assert(not purchase());local pending=S.pendingRestorations[0]
assert(pending and pending.replacement and not pending.busy and hero.items[12]~=base and requests==1)
pending.replacement.IsNull=read;now=102
assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and requests==1 and charged==0)
`));

test('a refused native slot swap cannot complete restoration in the wrong slot or cause another AddItem attempt',()=>lua(`
hero.rejectBase=false;local swap=hero.SwapItems;hero.SwapItems=function()end
assert(not purchase());local pending=S.pendingRestorations[0]
assert(pending and hero.items[0]==base and hero.items[12]~=base and not pending.busy)
local adds=addCalls;hero.SwapItems=swap;now=102
assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and addCalls==adds and charged==0)
`));

test('native restore callback cannot let an older cleanup clear a newer pending record',()=>lua(`
hero.rejectBase=false;local newer={phase='upgrading',hero=hero};local older;local swaps=0
hero.SwapItems=function()swaps=swaps+1 end
hero.onAdd=function(it)if it==base then older=S.pendingRestorations[0];S.pendingRestorations[0]=newer end end
assert(not purchase())
assert(S.pendingRestorations[0]==newer and older and not older.busy and swaps==0 and hero.items[0]==base and charged==0)
`));

test('native replacement cleanup cannot restore the original or clear ownership after its pending record is replaced',()=>lua(`
hero.rejectBase=false;local newer={phase='upgrading',hero=hero};local older;local remove=UTIL_Remove
UTIL_Remove=function(it)older=S.pendingRestorations[0];remove(it);S.pendingRestorations[0]=newer end
assert(not purchase())
assert(S.pendingRestorations[0]==newer and older and not older.busy and hero.items[12]~=base and addCalls==1 and charged==0)
`));

test('successful recovery diagnostics cannot escape after core restoration or interrupt the caller',()=>lua(`
assert(not purchase());hero.rejectBase=false;now=102;Log.Info=function()error('diagnostic unavailable')end
local ran,restored=pcall(S.RecoverPendingItem,S,0,hero)
assert(ran and restored and hero.items[12]==base and not S.pendingRestorations[0]and charged==0)
`));

test('pending recovery diagnostics cannot escape purchase or pin the busy latch',()=>lua(`
Log.Error=function()error('diagnostic unavailable')end
local ran,result=pcall(purchase);assert(ran and not result and S.pendingRestorations[0]and not S.pendingRestorations[0].busy)
hero.rejectBase=false;now=102;assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and charged==0)
`));

test('a retry-gate inventory observation error stays recoverable without escaping or postponing the original deadline',()=>lua(`
assert(not purchase());local pending=S.pendingRestorations[0];assert(not pending.replacement)
local read=hero.GetItemInSlot;local deadline=pending.nextRetryAt
hero.GetItemInSlot=function()error('retry-gate inventory unavailable')end;now=100.5
local ran,result=pcall(S.RecoverPendingItem,S,0,hero)
assert(ran and not result and S.pendingRestorations[0]==pending and not pending.busy and pending.nextRetryAt==deadline)
hero.GetItemInSlot=read;hero.rejectBase=false;now=102
assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and charged==0)
`));

test('observed replacement deletion wins over a thrown cleanup call without another removal submission',()=>lua(`
hero.rejectBase=false;local remove=UTIL_Remove;local requests=0
UTIL_Remove=function(it)requests=requests+1;remove(it);error('after native deletion')end
assert(not purchase()and hero.items[12]==base and not S.pendingRestorations[0]and requests==1 and charged==0)
assert(not S:RecoverPendingItem(0,hero)and requests==1)
`));

test('all thirty normal entries in all fifteen slots wait for exact slot restoration without re-adding the original or displacing its occupant',()=>lua(`
local swap,remove=hero.SwapItems,UTIL_Remove;local cases=0
E.playerLumber[0]=85;E.playerBonusLumber[0]=30;hero.rejectBase=false
for _,entry in ipairs(S.ITEMS)do if entry.id~='item_ascended_aghanims_blessing'then for slot=0,14 do
 local occupant={IsNull=function()return false end};hero.items={[slot]=base}
 base.GetAbilityName=function()return entry.baseItem end
 hero.SwapItems=function()end
 UTIL_Remove=function(it)remove(it);hero.items[slot]=occupant end
 assert(not S:PurchaseUpgrade(0,entry.id))
 local pending=S.pendingRestorations[0];assert(pending and hero.items[slot]==occupant and not pending.busy)
 local adds=addCalls;hero.SwapItems=swap;now=now+2
 assert(S:RecoverPendingItem(0,hero)and hero.items[slot]==base and addCalls==adds and not S.pendingRestorations[0])
 local retained=false;for s=0,14 do if hero.items[s]==occupant then retained=true end end
 assert(retained and base.charges==17 and base.secondary==3 and base.cooldown==9 and not base:IsNull()and charged==0)
 assert(E:GetLumber(0)==85 and E:GetBonusLumber(0)==30);cases=cases+1
end end end
assert(cases==450 and created==450)
`));

test('actual root update continues XP and delivery after recovery query and diagnostic failures, then restores the same item',()=>lua(`
assert(not purchase());local pending=S.pendingRestorations[0];local read=hero.GetItemInSlot
package.loaded['waves/rewards']={FlushGoldCredits=function()end,FlushXP=function()end}
local xp,deliveries=0,0;package.loaded['waves/rewards'].FlushXP=function()xp=xp+1 end
package.loaded['heroes/health']={OnSpawn=function()end};package.loaded['economy/native_shop']={FollowHero=function()end}
function AddFOWViewer()end
require('enfos_sametc');local root=setmetatable({playerHeroes={}},{__index=EnfosSametC})
root.TransferStashToInventory=function()deliveries=deliveries+1 end
hero.GetItemInSlot=function()error('recovery inventory unavailable')end;now=100.5
local ran,result=pcall(root.OnThink,root)
assert(ran and result==0.25 and S.pendingRestorations[0]==pending and not pending.busy and xp==1 and deliveries==1)
hero.GetItemInSlot=read;hero.rejectBase=false;now=102;Log.Info=function()error('recovery diagnostic unavailable')end
ran,result=pcall(root.OnThink,root)
assert(ran and result==0.25 and not S.pendingRestorations[0]and hero.items[12]==base and xp==2 and deliveries==2 and charged==0)
`));

test('changed restoration phase loses cleanup authority even if native swap placed the base in its original slot',()=>lua(`
hero.rejectBase=false;local swap=hero.SwapItems;local pending
hero.SwapItems=function(self,a,b)pending=S.pendingRestorations[0];swap(self,a,b);pending.phase='upgrading'end
assert(not purchase()and S.pendingRestorations[0]==pending and pending.phase=='upgrading'and not pending.busy and hero.items[12]==base and charged==0)
`));

test('restoration version is snapshotted without importing shop runtime',()=>lua(`
package.loaded['economy/ascended_shop']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).ascendedRestorationVersion=='ascended-restoration-2026-11-28-1')
assert(not package.loaded['economy/ascended_shop'])
`));

test('unprintable native cleanup observation errors retain recoverable ownership without escaping diagnostics',()=>lua(`
local create=CreateItem;local read;local detached
local take=hero.TakeItem;hero.TakeItem=function(self,it)detached=true;return take(self,it)end
CreateItem=function(name)local it=create(name);read=it.IsNull;it.IsNull=function()if not detached then return false end;error(setmetatable({},{__tostring=function()error('error formatting failed')end}))end;return it end
local ran,result=pcall(purchase);local pending=S.pendingRestorations[0]
assert(ran and not result and pending and pending.replacement and not pending.busy and charged==0)
pending.replacement.IsNull=read;hero.rejectBase=false;now=102
assert(S:RecoverPendingItem(0,hero)and hero.items[12]==base and not S.pendingRestorations[0])
`));

for(const unavailable of ['deleted','throw'])test(`early restoration acknowledgement rejects an original whose validity is ${unavailable}`,()=>lua(`
assert(not purchase());local pending=S.pendingRestorations[0];assert(not pending.replacement)
hero.items[12]=base;now=100.5
${unavailable==='deleted'?'base.removed=true':"base.IsNull=function()error('original validity unavailable')end"}
local adds=addCalls;local deadline=pending.nextRetryAt
local ran,result=pcall(S.RecoverPendingItem,S,0,hero)
assert(ran and not result and S.pendingRestorations[0]==pending and not pending.busy and pending.nextRetryAt==deadline and addCalls==adds and charged==0)
`));

test('terminal root retains an undelivered rollback and cannot resume it from a regressed native phase',()=>lua(`
assert(not purchase());local pending=S.pendingRestorations[0];local initial=addCalls
package.loaded['waves/rewards']={FlushXP=function()error('terminal XP replay')end,FlushGoldCredits=function()error('terminal Gold replay')end}
function AddFOWViewer()error('terminal vision write')end
require('enfos_sametc')
EnfosSametC.playerHeroes={[0]=hero}
hero.rejectBase=false;now=102;phase=8
assert(EnfosSametC:OnThink()==nil and addCalls==initial and S.pendingRestorations[0]==pending)
phase=7;assert(EnfosSametC:OnThink()==nil and addCalls==initial and S.pendingRestorations[0]==pending)
assert(charged==0 and not hero.items[12])
`));
