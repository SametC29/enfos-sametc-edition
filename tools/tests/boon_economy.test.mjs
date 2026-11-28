import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
local freshBoonFixture=require('tests/lib/boon_fixture')
require('lib/log');Log.Info=function() end;Log.Warn=function() end
function Time() return 100 end
DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_POST_GAME=11
GameRules={State_Get=function() return 10 end,IsGamePaused=function() return false end}
DOTA_ModifyGold_CreepKill=13;DOTA_ModifyGold_SellItem=6;DOTA_ModifyGold_PurchaseConsumable=3
DOTA_ModifyXP_CreepKill=2
local gold,heroes,states,tables={},{},{},{}
local teams={[0]=2,[1]=2,[2]=3}
for id=0,2 do
    gold[id]=0;states[id]=2
    heroes[id]={xp=0,stats=0,items={},IsNull=function() return false end,IsAlive=function() return true end,
        AddExperience=function(self,n) self.xp=self.xp+n end,
        ModifyStrength=function(self,n) self.stats=self.stats+n end,
        GetBaseStrength=function(self)return self.stats end,
        GetItemInSlot=function(self,slot) return self.items[slot] end,
        RemoveItem=function(self,item) for slot,value in pairs(self.items) do if value==item then self.items[slot]=nil end end;item.removed=true end}
end
PlayerResource={IsValidPlayerID=function(_,id) return teams[id]~=nil end,
    GetTeam=function(_,id) return teams[id] end,GetConnectionState=function(_,id) return states[id] end,
    GetSelectedHeroEntity=function(_,id) return heroes[id] end,GetGold=function(_,id) return gold[id] end,
    ModifyGold=function(_,id,n) assert(n==math.floor(n));gold[id]=gold[id]+n end,
    SpendGold=function(_,id,n) assert(n==math.floor(n));gold[id]=gold[id]-n end}
CustomGameEventManager={RegisterListener=function() end}
CustomNetTables={SetTableValue=function(_,name,key,data) tables[name..'/'..key]=data end}
LoadKeyValues=function() return {} end
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init()
local R=require('waves/rewards');R:Init()
B:Init(nil,E,nil)
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'],
    {input: setup + body, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '');
}

test('Prosperity changes only authored kill Gold, preserving team isolation, killer share, carry, XP and replay guards', () => lua(`
for rank=0,3 do
    freshBoonFixture(B,nil,E,nil);R:Init();gold[0]=0;gold[1]=0;gold[2]=0
    for i=1,rank do assert(B:ApplyBoon(2,'prosperity',i*5)) end
    local unit={defendingTeam=2,enfosGold=200,enfosXP=100}
    local killer={IsNull=function() return false end,GetPlayerOwnerID=function() return 0 end}
    local xp=heroes[0].xp
    assert(R:OnKill(unit,killer));assert(not R:OnKill(unit,killer))
    assert(gold[0]==120+18*rank and gold[1]==100+15*rank,'Prosperity must scale each team kill share')
    assert(heroes[0].xp==xp+50 and gold[2]==0)
    assert(not R:OnKill({defendingTeam=2,enfosLeaked=true,enfosGold=1000},killer))
    R:OnKill({defendingTeam=3,enfosGold=100,enfosXP=0},nil);assert(gold[2]==100)
end
R:Init();gold[0]=0
for i=1,100 do R:OnKill({defendingTeam=2,enfosGold=1},
    {IsNull=function() return false end,GetPlayerOwnerID=function() return 0 end}) end
assert(gold[0]==87,'fractional bonus belongs in the existing Gold carry')
E:ModifyLumber(0,10,'fixture');E:ConvertLumberToGold(0,10)
assert(gold[0]==987,'conversion is not a creature kill and receives no Prosperity')
`));

test('authoritative end blocks direct kill, credit, deferred XP and Boss Lumber without consuming pending fractions', () => lua(`
R.goldCarry[0]=0.5;R.xpCarry[0]=13.25
local pending=heroes[0].xp;local lumber=E:GetLumber(0)
B:EndMatch()
local unit={defendingTeam=2,enfosGold=200,enfosXP=100}
assert(not R:OnKill(unit,nil));assert(not R:OnKill(unit,nil))
R:Credit(0,50,10);R:FlushXP(0);E:AwardBossLumber(2,5)
assert(gold[0]==0 and gold[1]==0 and heroes[0].xp==pending,'ended match received Gold or deferred XP')
assert(R.goldCarry[0]==0.5 and R.xpCarry[0]==13.25,'blocked reward must not change pending carry')
assert(E:GetLumber(0)==lumber and E:GetLumber(1)==0,'direct Boss award bypassed the match result')
`));

test('native terminal states block reward service entry points without an earlier explicit end', () => lua(`
for _,phase in ipairs({11,12}) do
 GameRules.State_Get=function() return 10 end;freshBoonFixture(B,nil,E,nil);R:Init()
 R.xpCarry[0]=17;GameRules.State_Get=function() return phase end
 assert(not R:OnKill({defendingTeam=2,enfosGold=200,enfosXP=100},nil))
 R:Credit(0,50,10);R:FlushXP(0);E:AwardBossLumber(2,5)
 assert(B.finished and gold[0]==0 and gold[1]==0 and heroes[0].xp==0)
 assert(R.xpCarry[0]==17 and R.goldCarry[0]==nil and E:GetLumber(0)==0)
end
`));

test('live paused reward credit and deferred hero XP still use existing fractional carry', () => lua(`
GameRules.IsGamePaused=function() return true end
local hero=heroes[0];heroes[0]=nil
R:Credit(0,10.5,17.25);assert(gold[0]==10 and R.goldCarry[0]==0.5 and R.xpCarry[0]==17.25)
heroes[0]=hero;R:FlushXP(0)
assert(hero.xp==17 and R.xpCarry[0]==0.25 and not B.finished)
R:Credit(0,0.5,0.75)
assert(gold[0]==11 and hero.xp==18 and R.goldCarry[0]==0 and R.xpCarry[0]==0)
`));

test('Boss Dividend uses earned stacks on later Boss kills and shared match-participant eligibility', () => lua(`
local base,n=E:AwardBossLumber(2,5);assert(base==10 and n==2)
for rank=1,3 do
    assert(B:ApplyBoon(2,'boss_dividend',rank*5))
    local before=E:GetLumber(0);local amount=E:AwardBossLumber(2,10)
    assert(amount==11+rank*3 and E:GetLumber(0)==before+amount,'Boss Dividend must add three Lumber per stack')
end
states[1]=3;local prior=E:GetLumber(1);E:AwardBossLumber(2,15);assert(E:GetLumber(1)==prior+21)
local opponent=E:AwardBossLumber(3,60);assert(opponent==21 and E:GetLumber(2)==21)
`));

test('Tome Knowledge immediately updates authoritative team prices and later purchases without altering stats or count', () => lua(`
for id=0,2 do E.tomePurchases[id].str=3 end
assert(E:GetTomeCost(0,'str')==650)
assert(B:ApplyBoon(2,'tome_knowledge',5))
assert(E:GetTomeCost(0,'str')==575,'Tome Knowledge must reduce purchase growth to five percent')
assert(tables['economy_state/0'].tome_str_cost==575 and tables['economy_state/1'].tome_str_cost==575)
assert(E:GetTomeCost(2,'str')==650 and E:GetTomeCost(0,'agi')==500)
gold[0]=1000;assert(E:PurchaseTome(0,'str'))
assert(gold[0]==425 and heroes[0].stats==2 and E.tomePurchases[0].str==4)
assert(tables['economy_state/0'].tome_str_cost==600)
assert(not B:ApplyBoon(2,'tome_knowledge',10))
`));

test('Merchant Favor refunds ninety-five percent only for an owned Ascended sale and cannot replay the item', () => lua(`
local S=require('economy/ascended_shop');S:Init(E)
local baseCost=S.LOOKUP['item_ascended_thornplate'].gold
local normalRefund=math.floor(baseCost*0.9)
local favoredRefund=math.floor(baseCost*0.95)
local function item() return {IsNull=function(self) return self.removed==true end,
    GetAbilityName=function() return 'item_ascended_thornplate' end} end
local first=item();heroes[0].items[0]=first
local ok,g,l=S:Sellback(0,first);assert(ok and g==normalRefund and l==49)
assert(B:ApplyBoon(2,'merchants_favor',5))
local second=item();heroes[0].items[0]=second
local before=gold[0];ok,g,l=S:Sellback(0,second)
assert(ok and g==favoredRefund and l==52,'Merchant Favor must raise both refunds to ninety-five percent')
assert(gold[0]==before+favoredRefund and not S:Sellback(0,second))
local foreign=item();heroes[2].items[0]=foreign
assert(not S:Sellback(0,foreign));ok,g,l=S:Sellback(2,foreign);assert(ok and g==normalRefund and l==49)
`));

test('Boon economic reads before initialization preserve baseline startup and snapshot records effect version', () => lua(`
B.teamStacks=nil
assert(E:GetTomeCost(0,'str')==500)
R:Init();R:OnKill({defendingTeam=2,enfosGold=200},nil);assert(gold[0]==100 and gold[1]==100)
local snapshot=require('waves/balance_config').Snapshot('normal',1,0)
assert(snapshot.boonEconomyVersion==B.ECONOMY_EFFECTS_VERSION and type(snapshot.boonEconomyVersion)=='string')
assert(snapshot.waveRewardVersion==R.VERSION and snapshot.waveRewardVersion=='wave-reward-lifecycle-2026-11-26-1')
`));
