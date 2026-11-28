import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
function Time() return 0 end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_CONNECTION_STATE_DISCONNECTED=3
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_PurchaseConsumable=3;DOTA_ModifyGold_SellItem=6
local phase,paused=10,false
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end}
local warnings=0
require('lib/log');Log.Info=function() end
Log.Warn=function(_,scope) if scope=='economy' then warnings=warnings+1 end end
local gold,heroes,states,listeners,tables={},{},{},{},{}
local goldWrites,statWrites,views,attempts=0,0,0,0
local mode='ok';local failID=nil
local function publish(_,name,key,data)
 if name~='economy_state' then return true end
 attempts=attempts+1
 if failID==nil or tonumber(key)==failID then
  if mode=='throw' then error('injected economy publication failure') end
  if mode=='false' then return false end
  if mode=='accept_throw' then tables[key]=data;error('injected error after delivery') end
 end
 tables[key]=data
 if mode=='legacy_nil' then return nil end
 return true
end
CustomNetTables={SetTableValue=publish}
CustomGameEventManager={RegisterListener=function(_,name,fn) listeners[name]=fn end}
local function item(name)
 return {IsNull=function(self) return self.removed==true end,GetAbilityName=function() return name end}
end
for id=0,2 do
 gold[id]=10000;states[id]=2
 local h={items={},IsNull=function() return false end,IsAlive=function() return true end}
 function h:GetItemInSlot(slot) return self.items[slot] end
 function h:TakeItem(it) for slot,value in pairs(self.items) do if value==it then self.items[slot]=nil end end end
 function h:AddItem(it) for slot=0,14 do if not self.items[slot] then self.items[slot]=it;return it end end end
 function h:RemoveItem(it) self:TakeItem(it);it.removed=true end
 function h:SwapItems(a,b) self.items[a],self.items[b]=self.items[b],self.items[a] end
 function h:ModifyStrength(n) statWrites=statWrites+1;self.strength=(self.strength or 0)+n end
 function h:GetBaseStrength()return self.strength or 0 end
 heroes[id]=h
end
for actorId,actor in pairs(heroes) do
 actor.playerId=actorId;actor.team=actorId==2 and 3 or 2
 actor.IsRealHero=function()return true end;actor.IsIllusion=function()return false end
 actor.IsClone=function()return false end;actor.IsTempestDouble=function()return false end
 actor.GetPlayerID=function(self)return self.playerId end
 actor.GetTeamNumber=function(self)return self.team end
end
PlayerResource={IsValidPlayerID=function(_,id) return heroes[id]~=nil end,
 GetTeam=function(_,id) return id==2 and 3 or 2 end,
 GetConnectionState=function(_,id) return states[id] end,
 GetSelectedHeroEntity=function(_,id) return heroes[id] end,
 GetGold=function(_,id) return gold[id] end,
 SpendGold=function(_,id,n) goldWrites=goldWrites+1;gold[id]=gold[id]-n end,
 ModifyGold=function(_,id,n) goldWrites=goldWrites+1;gold[id]=gold[id]+n end}
function CreateItem(name) return item(name) end
function UTIL_Remove(it) it.removed=true end
function AddFOWViewer() views=views+1 end
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init()
local S=require('economy/ascended_shop');S:Init(E)
local function pendingCount()
 local count=0;for _ in pairs(E.pendingPublications or {}) do count=count+1 end;return count
end
-- Publication tests isolate read-only hero diagnostics; actual root delivery remains live.
package.loaded['heroes/health']={OnSpawn=function()end}
local function main()
 require('enfos_sametc')
 return setmetatable({playerHeroes={}},{__index=EnfosSametC})
end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:setup+body+"\nprint('ECONOMY_PUBLICATION_PASS')\n",encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);
  assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/ECONOMY_PUBLICATION_PASS/);
}

test('a thrown sender snapshot cannot destroy a Lumber transfer before recipient credit',()=>lua(`
E:ModifyLumber(0,20,'fixture');E:GrantBonusLumber(0,7,'protected')
mode='throw';failID=0
local ok,accepted=pcall(E.TransferLumber,E,0,1,10)
assert(ok and accepted,'optional sender publication interrupted a committed debit')
assert(E:GetLumber(0)==17 and E:GetConvertibleLumber(0)==10 and E:GetBonusLumber(0)==7)
assert(E:GetLumber(1)==10 and E:GetLumber(2)==0 and goldWrites==0)
mode='ok';local m=main();assert(m:OnThink()==0.25)
assert(tables['0'].lumber==17 and tables['1'].lumber==10 and pendingCount()==0)
assert(E:GetLumber(1)==10,'snapshot retry must not replay the transfer')
`));

test('Gold conversion grants the approved protected bonus even if the base snapshot raises',()=>lua(`
B.teamStacks={[2]={efficient_exchange=3}}
mode='throw'
local ok,accepted,gained,spent,bonus=pcall(E.ConvertGoldToLumber,E,0,1000)
assert(ok and accepted and gained==13 and spent==1000 and bonus==3,'base publication lost the bonus grant')
assert(gold[0]==9000 and goldWrites==1 and E:GetLumber(0)==13 and E:GetBonusLumber(0)==3)
mode='ok';main():OnThink()
assert(tables['0'].lumber==13 and tables['0'].lumber_bonus==3 and tables['0'].lumber_convertible==10)
assert(gold[0]==9000 and goldWrites==1 and pendingCount()==0)
`));

test('initial publication failure does not abort initialization or leave later player rows unsent',()=>lua(`
mode='throw';failID=0;attempts=0
local ok,err=pcall(E.Init,E)
assert(ok,'economy initialization aborted on optional UI delivery: '..tostring(err))
assert(attempts==24 and pendingCount()==1 and warnings==1)
assert(tables['23'] and listeners.enfos_transfer_lumber and listeners.enfos_buy_tome)
E:ModifyLumber(0,9,'latest')
mode='ok';main():OnThink()
assert(tables['0'].lumber==9 and pendingCount()==0)
`));

test('false and unavailable transport retain only bounded latest rows and warn once per outage',()=>lua(`
mode='false'
for n=1,20 do E:ModifyLumber(0,1,'latest') end
assert(pendingCount()==1 and warnings==1 and E:GetLumber(0)==20)
local m=main();for n=1,4 do assert(m:OnThink()==0.25) end
assert(warnings==1 and pendingCount()==1)
CustomNetTables=nil;E:SyncAllNetTables()
assert(pendingCount()==24 and warnings==24)
for _,id in ipairs({-1,24,63,0.5,math.huge,'0'}) do assert(not E:SyncNetTable(id)) end
assert(pendingCount()==24)
CustomNetTables={};assert(m:OnThink()==0.25 and warnings==24)
CustomNetTables={SetTableValue=publish};mode='ok';m:OnThink()
assert(pendingCount()==0 and tables['0'].lumber==20)
mode='false';E:ModifyLumber(0,1,'new_outage');assert(warnings==25)
mode='legacy_nil';m:OnThink();assert(pendingCount()==0 and tables['0'].lumber==21)
`));

test('a pending snapshot follows current prices and balances through disconnect and pause without replaying mutations',()=>lua(`
mode='false'
assert(E:PurchaseTome(0,'str'));assert(heroes[0].strength==2 and gold[0]==9500)
E:GrantBonusLumber(0,4,'restricted');E:ModifyLumber(0,6,'ordinary')
states[0]=3;paused=true;mode='ok'
local beforeGold,beforeStats=goldWrites,statWrites
local m=main();assert(m:OnThink()==0.25)
local row=tables['0'];assert(row.tome_str_count==1 and row.tome_str_cost==550)
assert(row.lumber==10 and row.lumber_bonus==4 and row.lumber_convertible==6)
assert(not E:PurchaseTome(0,'str') and not E:ConvertLumberToGold(0,1))
assert(goldWrites==beforeGold and statWrites==beforeStats and pendingCount()==0)
states[0]=2;m:OnThink();assert(heroes[0].strength==2 and gold[0]==9500)
`));

test('final economy delivery retries after native POST_GAME without reviving the normal main update',()=>lua(`
mode='false';E:ModifyLumber(0,15,'prior_earnings');local m=main()
for _,state in ipairs({11,12}) do
 phase=state;assert(m:OnThink()==0.25,'do not terminate while final snapshot is pending')
 assert(views==0 and goldWrites==0 and pendingCount()==1)
end
mode='ok';assert(m:OnThink()==nil and tables['0'].lumber==15 and pendingCount()==0)
assert(views==0 and goldWrites==0 and not E:ConvertLumberToGold(0,1))
assert(m:OnThink()==nil,'no pending rows means no post-game work')
`));

test('Boss awards continue to every eligible teammate when the first player snapshot raises',()=>lua(`
states[1]=3;mode='throw';failID=0
local ok,amount,count=pcall(E.AwardBossLumber,E,2,5)
assert(ok and amount==10 and count==2,'first snapshot interrupted the remaining participants')
assert(E:GetLumber(0)==10 and E:GetLumber(1)==10 and E:GetLumber(2)==0)
mode='ok';main():OnThink()
assert(tables['0'].lumber==10 and tables['1'].lumber==10 and pendingCount()==0)
`));

test('Ascended commit and sellback preserve protected provenance through thrown economy delivery',()=>lua(`
heroes[0].items[3]=item('item_blade_mail');E:GrantBonusLumber(0,55,'restricted')
mode='throw'
local ran,accepted,reason,replacement=pcall(S.PurchaseUpgrade,S,0,'item_ascended_thornplate')
assert(ran and accepted,'snapshot failure interrupted item/provenance commit')
assert(replacement and replacement.enfosAscendedBonusLumberSpent==55)
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and S.pendingRestorations[0]==nil)
local ok,g,l=S:Sellback(0,replacement)
assert(ok and l==49 and E:GetLumber(0)==49 and E:GetBonusLumber(0)==49)
assert(not E:ConvertLumberToGold(0,1) and not E:TransferLumber(0,1,1),'UI outage must not launder bonus Lumber')
local before=gold[0];mode='ok';local m=main();m:OnThink();m:OnThink()
assert(tables['0'].lumber_bonus==49 and tables['0'].lumber_convertible==0 and gold[0]==before)
assert(not S:Sellback(0,replacement) and S.pendingRestorations[0]==nil)
`));

test('successful delivery does not create retry traffic or another update service',()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).economyPublicationVersion=='economy-publication-2026-11-26-1')
local m=main();local before=attempts
for n=1,10 do assert(m:OnThink()==0.25) end
assert(attempts==before and pendingCount()==0)
phase=11;assert(m:OnThink()==nil and attempts==before)
`));

test('an accepted-then-thrown snapshot through the registered listener retries data without replaying the transfer',()=>lua(`
E:ModifyLumber(0,20,'fixture');mode='accept_throw';failID=0
local ok=pcall(listeners.enfos_transfer_lumber,0,{PlayerID=0,recipient_id=1,amount=10})
assert(ok and E:GetLumber(0)==10 and E:GetLumber(1)==10)
assert(tables['0'].lumber==10 and pendingCount()==1)
mode='ok';local m=main();m:OnThink();m:OnThink()
assert(E:GetLumber(0)==10 and E:GetLumber(1)==10 and pendingCount()==0 and goldWrites==0)
`));
