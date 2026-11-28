import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_SHOP_HOME=0
local phase=10
local visits,recoveries,xp,health=0,0,0,0
GameRules={State_Get=function() return phase end,SetUseUniversalShopMode=function(_,v) assert(v) end}
function AddFOWViewer() visits=visits+1 end
package.loaded['economy/ascended_shop']={RetryPendingSales=function()end,RecoverPendingItem=function() recoveries=recoveries+1 end}
package.loaded['waves/rewards']={FlushXP=function() xp=xp+1 end,FlushGoldCredits=function() end}
package.loaded['heroes/health']={OnSpawn=function() health=health+1 end}
local selectedHero
PlayerResource={IsValidPlayerID=function(_,id) return id==0 end,
 GetTeam=function() return 2 end,GetSelectedHeroEntity=function() return selectedHero end}
local spawnMode='normal';local spawns=0
local function spawn(position,radius)
 spawns=spawns+1
 assert(radius==256 or radius==18000)
 if spawnMode=='nil' then return nil end
 local trigger={position=position,dead=spawnMode=='null'}
 function trigger:IsNull() return self.dead end
 function trigger:SetShopType(kind) assert(not self.dead,'null shop trigger setter');assert(kind==0);self.kind=kind end
 function trigger:SetAbsOrigin(value) assert(not self.dead,'null shop trigger move');self.position=value end
 return trigger
end
SpawnDOTAShopTriggerRadiusApproximate=spawn
local Shop=require('economy/native_shop')
require('enfos_sametc')
local serial=0
local function item()
 serial=serial+1
 return {id=serial,charges=17,secondary=3,cooldown=9,provenance={bonus=12},IsNull=function(self) return self.deleted==true end}
end
local function hero()
 local h={slots={},swaps={},alive=true,position=Vector(7500,-3500,726)}
 function h:IsNull() return self.null==true end
 function h:IsAlive() return self.alive end
 function h:IsRealHero() return true end
 function h:IsIllusion() return false end
 function h:IsClone() return false end
 function h:IsTempestDouble() return false end
 function h:GetTeamNumber() return 2 end
 function h:GetPlayerID() return 0 end
 function h:GetAbsOrigin() return self.position end
 function h:GetItemInSlot(slot) assert(slot>=0 and slot<=18);return self.slots[slot] end
 function h:SwapItems(first,last)
  assert(first>=0 and first<=14 and last>=0 and last<=8,'delivery touched a special item slot')
  self.swaps[#self.swaps+1]={first,last}
  self.slots[first],self.slots[last]=self.slots[last],self.slots[first]
  if self.afterSwap then self:afterSwap(first,last) end
 end
 function h:TakeItem() error('same-hero delivery must not detach an item') end
 function h:AddItem() error('same-hero delivery must not re-add/recreate an item') end
 selectedHero=h
 return h
end
function CreateItem() error('delivery must not mint replacement items') end
local function mode(h) selectedHero=h;return setmetatable({playerHeroes={[0]=h}},{__index=EnfosSametC}) end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('NATIVE_DELIVERY_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /NATIVE_DELIVERY_PASS/);
}

test('active same-hero path fills the six primary slots with original handles and preserves opaque item state across repeated updates', () => lua(`
local h=hero();local originals={}
for slot=9,14 do originals[slot]=item();h.slots[slot]=originals[slot] end
local m=mode(h);m:TransferStashToInventory(h)
for slot=9,14 do
 local it=originals[slot];assert(h.slots[slot]==nil and h.slots[slot-9]==it)
 assert(it.charges==17 and it.secondary==3 and it.cooldown==9 and it.provenance.bonus==12)
end
assert(#h.swaps==6)
for n=1,20 do m:TransferStashToInventory(h) end
assert(#h.swaps==6,'unchanged inventory kept swapping item identities')
`));

test('full inventory/backpack leaves every stash item in place and never touches TP or neutral slots', () => lua(`
local h=hero();local original={}
for slot=0,18 do original[slot]=item();h.slots[slot]=original[slot] end
mode(h):TransferStashToInventory(h)
assert(#h.swaps==0)
for slot=0,18 do assert(h.slots[slot]==original[slot]) end
`));

test('full primary inventory uses only three backpack slots and retains undelivered stash capacity', () => lua(`
local h=hero();local original={}
for slot=0,5 do h.slots[slot]=item() end
for slot=9,14 do original[slot]=item();h.slots[slot]=original[slot] end
local m=mode(h);m:TransferStashToInventory(h)
for slot=9,11 do assert(h.slots[slot]==nil and h.slots[slot-3]==original[slot]) end
for slot=12,14 do assert(h.slots[slot]==original[slot]) end
m:TransferStashToInventory(h);assert(#h.swaps==3)
`));

test('active delivery retains stash-first ordering then promotes existing backpack items into remaining primary space', () => lua(`
local h=hero();local bought,backpack=item(),item();h.slots[9]=bought;h.slots[6]=backpack
mode(h):TransferStashToInventory(h)
assert(h.slots[0]==bought and h.slots[1]==backpack and h.slots[9]==nil and h.slots[6]==nil)
assert(#h.swaps==2 and h.swaps[1][1]==9 and h.swaps[2][1]==6)
`));

test('fresh slot reads tolerate item disappearance during a native swap without recreating or moving a stale handle', () => lua(`
local h=hero();local first,vanishing,special=item(),item(),item()
h.slots[9]=first;h.slots[10]=vanishing;h.slots[15]=special
h.afterSwap=function(self) vanishing.deleted=true;self.slots[10]=nil end
mode(h):TransferStashToInventory(h)
assert(h.slots[0]==first and h.slots[1]==nil and h.slots[15]==special and #h.swaps==1)
local invalid=item();invalid.deleted=true;h.slots[11]=invalid
mode(h):TransferStashToInventory(h);assert(#h.swaps==1 and h.slots[11]==invalid)
`));

test('nil, deleted and dead heroes cannot start active inventory delivery', () => lua(`
local h=hero();h.slots[9]=item();local m=mode(h)
m:TransferStashToInventory(nil);h.null=true;m:TransferStashToInventory(h)
h.null=false;h.alive=false;m:TransferStashToInventory(h)
assert(#h.swaps==0 and h.slots[9])
`));

test('missing native shop factory does not abort the actual game-mode update or delay direct inventory delivery', () => lua(`
SpawnDOTAShopTriggerRadiusApproximate=nil
assert(not Shop:Init())
local h=hero();local it=item();h.slots[9]=it
assert(mode(h):OnThink()==0.25,'optional missing shop helper stopped the game-mode loop')
assert(h.slots[0]==it and visits==2 and recoveries==1 and xp==1 and health==1)
assert(Shop.playerTriggers[0]==nil)
`));

test('null world shop creation is rejected without native setters and a later initialization can recover', () => lua(`
spawnMode='null';assert(not Shop:Init(),'invalid native world trigger was accepted')
spawnMode='normal';assert(Shop:Init() and Shop.trigger and not Shop.trigger:IsNull())
assert(Shop:Init() and spawns==2,'valid cached world trigger should be reused')
`));

test('null personal shop creation cannot stop the real update and recovers at the current elevation', () => lua(`
local h=hero();local m=mode(h);spawnMode='null'
assert(m:OnThink()==0.25 and Shop.playerTriggers[0]==nil,'null native trigger interrupted the update')
spawnMode='normal';h.position=Vector(4600,11000,128)
assert(m:OnThink()==0.25 and Shop.playerTriggers[0].position==h.position)
assert(Shop.playerTriggers[0].kind==0 and spawns==2)
`));

test('nil shop creation remains retryable and valid cached personal coverage can move even if the factory later disappears', () => lua(`
local h=hero();spawnMode='nil';assert(not Shop:FollowHero(h) and Shop.playerTriggers[0]==nil)
spawnMode='normal';assert(Shop:FollowHero(h));local trigger=Shop.playerTriggers[0]
SpawnDOTAShopTriggerRadiusApproximate=nil;h.position=Vector(100,200,300)
assert(Shop:FollowHero(h) and Shop.playerTriggers[0]==trigger and trigger.position==h.position and spawns==2)
assert(require('waves/balance_config').Snapshot('normal',1,1).nativeShopVersion=='native-shop-delivery-2026-11-26-1')
`));

test('a deleted cached personal trigger is released during a factory outage and can be replaced once after recovery', () => lua(`
local h=hero();assert(Shop:FollowHero(h))
local old=Shop.playerTriggers[0];old.dead=true;SpawnDOTAShopTriggerRadiusApproximate=nil
assert(not Shop:FollowHero(h) and Shop.playerTriggers[0]==nil)
SpawnDOTAShopTriggerRadiusApproximate=spawn
assert(Shop:FollowHero(h) and Shop.playerTriggers[0]~=old and spawns==2)
assert(Shop:FollowHero(h) and spawns==2)
`));

test('native terminal phase stops the game-mode update before shop or inventory work', () => lua(`
local h=hero();h.slots[9]=item();phase=11;SpawnDOTAShopTriggerRadiusApproximate=nil
assert(mode(h):OnThink()==nil and #h.swaps==0 and visits==0 and recoveries==0 and xp==0 and health==0)
`));
