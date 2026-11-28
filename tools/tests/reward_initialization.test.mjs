import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
local errors=0;Log.Error=function() errors=errors+1 end
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_ModifyGold_CreepKill=13;DOTA_ModifyXP_CreepKill=2
GameRules={State_Get=function() return 10 end}
local loads,loadMode=0,'ok'
local data={unit_fixture={BountyGoldMin='7',BountyGoldMax='11',BountyXP='20'}}
function LoadKeyValues(path)
 assert(path=='scripts/npc/npc_units_custom.txt');loads=loads+1
 if loadMode=='throw' then error('injected KV read failure') end
 if loadMode=='nil' then return nil end
 if loadMode=='empty' then return {} end
 return data
end
function RandomInt(low) return low end
function ListenToGameEvent() error('Rewards Init must not add a listener') end
local gold,goldCalls,xpCalls=0,0,0
local goldHook,xpHook
local badGold,unknownRead=false,false
local h={xp=0,IsNull=function() return false end}
function h:AddExperience(amount,reason,scaled,total)
 assert(reason==2 and not scaled and total);xpCalls=xpCalls+1;self.xp=self.xp+amount
 if xpHook then xpHook() end
end
local selected=h
local function payGold(_,id,amount,reliable,reason)
 assert(id==0 and reliable and reason==13);goldCalls=goldCalls+1;gold=gold+amount
 if goldHook then goldHook() end
 if badGold then unknownRead=true;error('injected error after Gold mutation') end
end
PlayerResource={IsValidPlayerID=function(_,id) return id==0 end,GetTeam=function() return 2 end,
 GetSelectedHeroEntity=function() return selected end,
 GetGold=function()if unknownRead then unknownRead=false;error('post-credit read unavailable')end;return gold end,ModifyGold=payGold}
local R=require('waves/rewards');R:Init()
local function nativeUnit()
 local u={}
 function u:SetMinimumGoldBounty(value) assert(value==0);self.min=value end
 function u:SetMaximumGoldBounty(value) assert(value==0);self.max=value end
 function u:SetDeathXP(value) assert(value==0);self.nativeXP=value end
 return u
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('REWARD_INIT_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /REWARD_INIT_PASS/);
}

test('same-match initialization preserves whole unattempted Gold/XP, table identity and once-only later delivery', () => lua(`
PlayerResource.ModifyGold=nil;selected=nil;R:Credit(0,50.5,6.25)
local g,x=R.goldCarry,R.xpCarry
for i=1,10 do R:Init() end
assert(R.goldCarry==g and R.xpCarry==x and g[0]==50.5 and x[0]==6.25)
assert(goldCalls==0 and xpCalls==0)
PlayerResource.ModifyGold=payGold;selected=h;R:FlushGoldCredits();R:FlushXP(0)
assert(gold==50 and h.xp==6 and g[0]==0.5 and x[0]==0.25)
R:Init();R:FlushGoldCredits();R:FlushXP(0)
assert(goldCalls==1 and xpCalls==1 and loads==1)
`));

test('accepted fractional carry survives rebinding without a new payout or point operation', () => lua(`
R:Credit(0,10.5,17.25);R:Init();R:Credit(0,0.5,0.75)
assert(gold==11 and h.xp==18 and R.goldCarry[0]==0 and R.xpCarry[0]==0)
assert(errors==0 and loads==1)
`));

test('initialization during a Gold callback preserves the active latch and new reward bookkeeping', () => lua(`
local entered,protected=false,false
goldHook=function()
 if not entered then entered=true;R:Init();protected=R.goldInFlight[0]==true;R:Credit(0,7,11) end
end
R:Credit(0,50.5,2.5)
assert(protected and goldCalls==1 and gold==50 and R.goldCarry[0]==7.5 and h.xp==13)
goldHook=nil;R:FlushGoldCredits();R:FlushXP(0)
assert(gold==57 and h.xp==13 and goldCalls==2 and xpCalls==1 and loads==1)
`));

test('initialization during XP mutation cannot release the old latch or discard its fractional/new carry', () => lua(`
local entered,protected=false,false
xpHook=function()
 if not entered then entered=true;R:Init();protected=R.xpInFlight[0]==true;R:Credit(0,0,5) end
end
R:Credit(0,0,10.25)
assert(protected and h.xp==10 and xpCalls==1 and R.xpCarry[0]==5.25)
xpHook=nil;R:FlushXP(0);assert(h.xp==15 and xpCalls==2 and R.xpCarry[0]==0.25)
`));

test('uncertain-attempt diagnostics and their once-per-channel logging survive initialization without becoming debt', () => lua(`
badGold=true;R:Credit(0,3,2);local diagnostics=R.creditFailures
for i=1,10 do R:Init() end
assert(R.creditFailures==diagnostics and diagnostics[0].gold==3 and diagnostics[0].goldFailures==1)
R:FlushGoldCredits();assert(gold==3 and goldCalls==1 and errors==1)
R:Credit(0,4,1)
assert(gold==7 and h.xp==3 and diagnostics[0].gold==7 and diagnostics[0].goldFailures==2 and errors==1)
`));

test('already loaded authored unit rewards remain stable and reinitialization does not reload a live file', () => lua(`
local original=R.units
data={unit_fixture={BountyGoldMin='700',BountyGoldMax='900',BountyXP='2000'}};loadMode='throw'
assert(pcall(R.Init,R),'cached match data should not perform another KV read')
assert(R.units==original and loads==1)
local unit=nativeUnit();R:Configure(unit,'unit_fixture')
assert(unit.enfosGold==7 and unit.enfosXP==20 and unit.min==0 and unit.max==0 and unit.nativeXP==0)
local estimate=R:Estimate({{unit_name='unit_fixture',count=3}})
assert(estimate.goldMin==21 and estimate.goldMax==33 and estimate.xp==60)
`));

test('a nil first KV read remains retryable while unattempted credits and safe configuration fallback survive', () => lua(`
package.loaded['waves/rewards']=nil;R=require('waves/rewards')
PlayerResource.ModifyGold=nil;selected=nil;R:Credit(0,5.5,3.25)
loadMode='nil';R:Init()
assert(R.goldCarry[0]==5.5 and R.xpCarry[0]==3.25)
local unit=nativeUnit();R:Configure(unit,'unit_fixture');assert(unit.enfosGold==0 and unit.enfosXP==0)
loadMode='ok';R:Init();local after=loads
assert(R.units==data and R.goldCarry[0]==5.5 and R.xpCarry[0]==3.25)
R:Init();assert(loads==after)
`));

test('a thrown initial KV read cannot discard earlier carry and a later successful Init preserves it', () => lua(`
package.loaded['waves/rewards']=nil;R=require('waves/rewards')
PlayerResource.ModifyGold=nil;selected=nil;R:Credit(0,5.5,3.25)
loadMode='throw';assert(not pcall(R.Init,R))
assert(R.goldCarry[0]==5.5 and R.xpCarry[0]==3.25)
loadMode='ok';R:Init();assert(R.goldCarry[0]==5.5 and R.xpCarry[0]==3.25)
PlayerResource.ModifyGold=payGold;selected=h;R:FlushGoldCredits();R:FlushXP(0)
assert(gold==5 and h.xp==3 and R.goldCarry[0]==0.5 and R.xpCarry[0]==0.25)
`));

test('initialization fills missing helper maps without replacing accepted match carry', () => lua(`
R:Credit(0,0.5,0.25);local g,x=R.goldCarry,R.xpCarry
R.goldInFlight=nil;R.xpInFlight=nil;R.creditFailures=nil
R:Init()
assert(R.goldCarry==g and R.xpCarry==x and g[0]==0.5 and x[0]==0.25)
assert(type(R.goldInFlight)=='table' and type(R.xpInFlight)=='table' and type(R.creditFailures)=='table')
`));

test('a genuinely fresh server module starts with empty carry, no active flush and no failure record', () => lua(`
assert(next(R.goldCarry)==nil and next(R.xpCarry)==nil)
assert(next(R.goldInFlight)==nil and next(R.xpInFlight)==nil and next(R.creditFailures)==nil)
assert(loads==1 and goldCalls==0 and xpCalls==0 and errors==0)
`));

test('match metadata records initialization separately from native delivery and membership', () => lua(`
local config=require('waves/balance_config').Snapshot('normal',1,1)
assert(type(R.INITIALIZATION_VERSION)=='string' and config.waveRewardInitializationVersion==R.INITIALIZATION_VERSION)
assert(config.waveRewardDeliveryVersion==R.DELIVERY_VERSION and config.matchParticipationVersion==R.PARTICIPATION_VERSION)
`));

test('an empty first read cannot permanently hide the authored reward data when a later read is ready', () => lua(`
package.loaded['waves/rewards']=nil;R=require('waves/rewards')
loadMode='empty';R:Init();R:Credit(0,0.5,0.25)
loadMode='ok';R:Init()
assert(R.units==data and R.goldCarry[0]==0.5 and R.xpCarry[0]==0.25)
local after=loads;R:Init();assert(loads==after)
`));
