import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_MAX_TEAM_PLAYERS=24
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_ModifyXP_CreepKill=2
local phase,paused,views,validQueries,selectedQueries,setupCalls=10,false,0,0,0,0
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameTime=function() return 100 end}
function AddFOWViewer() views=views+1 end
local selected,valid,entities={},{[0]=true,[1]=true,[23]=true},{}
PlayerResource={IsValidPlayerID=function(_,id)
 assert(type(id)=='number' and id>=0 and id<24 and id%1==0,'invalid native player query')
 validQueries=validQueries+1;return valid[id]==true
end,GetSelectedHeroEntity=function(_,id)
 assert(valid[id],'queried a native-invalid slot');selectedQueries=selectedQueries+1;return selected[id]
end,GetTeam=function(_,id) return id==1 and 3 or 2 end}
CustomNetTables={SetTableValue=function() return true end}
LoadKeyValues=function() return {} end
local recovered,health,followed={},{},{}
package.loaded['economy/economy_manager']={RetryPublications=function() return true end,RetryPendingCurrencyOperations=function()end,RetryPendingTomePurchases=function()end}
package.loaded['economy/ascended_shop']={RetryPendingSales=function()end,RecoverPendingItem=function(_,id,hero)
 recovered[#recovered+1]={id=id,hero=hero}
end}
package.loaded['heroes/health']={OnSpawn=function(hero) health[#health+1]=hero end}
for _,entry in ipairs({{'map/hero_spawns','ConfigureHero'},{'heroes/hero_power','Apply'},
 {'heroes/innates','Apply'},{'heroes/match_levels','InitializeStartingAbilityPoints'},
 {'tools/hero_test_room','OnSpawn'}}) do
 package.loaded[entry[1]]={[entry[2]]=function() setupCalls=setupCalls+1 end,VERSION='fixture'}
 if entry[1]=='tools/hero_test_room'then package.loaded[entry[1]].RetryPublications=function()return true end end
end
function SpawnDOTAShopTriggerRadiusApproximate(position,radius)
 assert(radius==256)
 local trigger={position=position}
 function trigger:IsNull() return false end
 function trigger:SetShopType() end
 function trigger:SetAbsOrigin(value) self.position=value;followed[#followed+1]=value end
 return trigger
end
local Shop=require('economy/native_shop')
local B=require('boons/boon_manager');B:Init()
local Rewards=require('waves/rewards');Rewards:Init()
local function hero(id,options)
 local h=options or {};h.id=id;h.team=h.team or (id==1 and 3 or 2)
 h.slots={};h.swaps=0;h.xp=0;h.health=77;h.mana=44;h.points=4
 h.position=Vector(5000+id*100,7000,128)
 function h:IsNull() return self.null or false end
 function h:IsAlive() assert(not self.null,'queried deleted hero');return not self.dead end
 function h:IsRealHero() return not self.creep end
 function h:IsIllusion() return self.illusion or false end
 function h:IsClone() return self.clone or false end
 function h:IsTempestDouble() return self.double or false end
 function h:IsCourier() return false end
 function h:GetPlayerID() return self.id end
 function h:GetTeamNumber() return self.team end
 function h:GetAbsOrigin() return self.position end
 function h:FindModifierByName() return nil end
 function h:GetItemInSlot(slot) return self.slots[slot] end
 function h:SwapItems(a,b) self.swaps=self.swaps+1;self.slots[a],self.slots[b]=self.slots[b],self.slots[a] end
 function h:AddExperience(amount) self.xp=self.xp+amount end
 return h
end
local function item() return {charges=17,bonus=12,cooldown=9,IsNull=function() return false end} end
function EntIndexToHScript(index) return entities[index] end
require('enfos_sametc')
local main=setmetatable({playerHeroes={},initializedHeroAbilityPoints={}},{__index=EnfosSametC})
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('SELECTED_HERO_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /SELECTED_HERO_PASS/);
}

test('the existing main update delivers original items only to the currently selected hero after replacement', () => lua(`
local old,current=hero(0),hero(0);local former,owned=item(),item()
old.slots[9]=former;current.slots[9]=owned;selected[0]=current;main.playerHeroes[0]=old
assert(main:OnThink()==0.25)
assert(old.slots[9]==former and old.swaps==0,'stale hero inventory was mutated')
assert(current.slots[0]==owned and current.slots[9]==nil and current.swaps==1)
assert(owned.charges==17 and owned.bonus==12 and owned.cooldown==9)
assert(main.playerHeroes[0]==current and recovered[1].hero==current and health[1]==current)
assert(Shop.playerTriggers[0].position==current.position)
assert(current.health==77 and current.mana==44 and current.points==4 and setupCalls==0)
`));

test('native selection that becomes authoritative without another spawn event restores inventory and pending XP once', () => lua(`
assert(main:OnThink()==0.25 and next(main.playerHeroes)==nil)
local current=hero(23);local owned=item();current.slots[9]=owned
selected[23]=current;Rewards.xpCarry[23]=13.25
assert(main:OnThink()==0.25)
assert(main.playerHeroes[23]==current and current.slots[0]==owned and current.xp==13)
assert(Rewards.xpCarry[23]==0.25 and setupCalls==0)
for i=1,10 do assert(main:OnThink()==0.25) end
assert(current.swaps==1 and current.xp==13,'reconciliation replayed an item or XP grant')
`));

test('clone, double and obsolete spawn events cannot replace the selected primary cache', () => lua(`
local primary=hero(0);selected[0]=primary;main.playerHeroes[0]=primary
for _,flags in ipairs({{clone=true},{double=true},{}}) do
 local other=hero(0,flags);entities[42]=other
 main:OnNPCSpawned({entindex=42,is_respawn=1})
 assert(main.playerHeroes[0]==primary,'nonselected spawn replaced the primary hero cache')
end
`));

test('nil or deleted selection releases stale handles and later selection recovers without another spawn event', () => lua(`
local old=hero(0);old.slots[9]=item();main.playerHeroes[0]=old
assert(main:OnThink()==0.25 and main.playerHeroes[0]==nil and old.swaps==0)
selected[0]=hero(0,{null=true});assert(main:OnThink()==0.25 and main.playerHeroes[0]==nil)
local current=hero(0);selected[0]=current;current.slots[9]=item()
assert(main:OnThink()==0.25 and main.playerHeroes[0]==current and current.swaps==1)
`));

test('only matching real primary heroes on the two playing teams receive periodic delivery', () => lua(`
for _,flags in ipairs({{creep=true},{illusion=true},{clone=true},{double=true},{isBoss=true},{team=4}}) do
 local bad=hero(0,flags);bad.slots[9]=item();selected[0]=bad;main.playerHeroes[0]=bad
 assert(main:OnThink()==0.25 and main.playerHeroes[0]==nil and bad.swaps==0)
end
local wrongOwner=hero(1);selected[0]=wrongOwner;selected[1]=nil;main.playerHeroes[0]=wrongOwner
assert(main:OnThink()==0.25 and main.playerHeroes[0]==nil)
selected[0]=hero(0);PlayerResource.GetTeam=function() return 1 end
assert(main:OnThink()==0.25 and main.playerHeroes[0]==nil,'spectator assignment gained player delivery')
assert(#recovered==0 and #health==0 and #followed==0)
`));

test('each update bounds native queries and drops invalid cached slot IDs while preserving selected dead heroes', () => lua(`
local alive,dead=hero(0),hero(1,{dead=true});selected[0]=alive;selected[1]=dead
main.playerHeroes[24]=hero(24);main.playerHeroes[63]=hero(63)
validQueries=0;selectedQueries=0
-- Discovery plus repeated actor fences stay bounded for24 slots/one live hero.
assert(main:OnThink()==0.25)
assert(validQueries>=24 and validQueries<=256 and selectedQueries>0 and selectedQueries<=256)
assert(main.playerHeroes[24]==nil and main.playerHeroes[63]==nil)
assert(main.playerHeroes[0]==alive and main.playerHeroes[1]==dead and #recovered==1)
dead.dead=false;Rewards.xpCarry[1]=7
assert(main:OnThink()==0.25 and dead.xp==7 and #recovered==3)
`));

test('unavailable native selection never falls back to an obsolete cached hero', () => lua(`
local old=hero(0);old.slots[9]=item();main.playerHeroes[0]=old
PlayerResource.GetSelectedHeroEntity=nil
assert(main:OnThink()==0.25 and next(main.playerHeroes)==nil and old.swaps==0)
selected[0]=hero(0);PlayerResource.GetSelectedHeroEntity=function(_,id) return selected[id] end
assert(main:OnThink()==0.25 and main.playerHeroes[0]==selected[0])
`));

test('terminal delivery stops before hero discovery, shop following or inventory work', () => lua(`
local old=hero(0);old.slots[9]=item();selected[0]=old;main.playerHeroes[0]=old
B.finished=true;phase=11;validQueries=0;selectedQueries=0
assert(main:OnThink()==nil and validQueries==0 and selectedQueries==0)
assert(old.swaps==0 and #recovered==0 and #health==0 and views==0)
`));

test('invalid requested player IDs never reach native selected-hero or validity APIs', () => lua(`
local ids={-1,24,63,64,0.5,'0',false,0/0,math.huge,-math.huge}
validQueries=0;selectedQueries=0
for _,id in ipairs(ids) do assert(main:GetSelectedPlayerHero(id)==nil) end
assert(main:GetSelectedPlayerHero(nil)==nil and validQueries==0 and selectedQueries==0)
`));

test('the match snapshot records the authoritative selected-hero tracking version', () => lua(`
local config=require('waves/balance_config')
assert(type(config.SELECTED_HERO_TRACKING_VERSION)=='string')
assert(config.Snapshot('normal',1,1).selectedHeroTrackingVersion==config.SELECTED_HERO_TRACKING_VERSION)
`));
