import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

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
    input: setup + body + "\nprint('PASS exact item recovery')\n", encoding: 'utf8',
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
hero.dead=false;phase=8
assert(EnfosSametC:OnThink()==nil and addCalls==initial and S.pendingRestorations[0])
phase=7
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
