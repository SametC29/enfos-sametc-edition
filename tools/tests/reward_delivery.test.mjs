import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
function LoadKeyValues() return {} end
function PrecacheUnitByNameAsync(_,callback) callback() end
function ListenToGameEvent() return 0 end
function Dynamic_Wrap(t,k) return t[k] end
function AddFOWViewer() end
local errors={}
require('lib/log');Log.Info=function() end;Log.Warn=function() end
Log.Error=function(_,scope,format,...) errors[#errors+1]={scope=scope,message=string.format(format,...)} end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_CreepKill=13;DOTA_ModifyXP_CreepKill=2
local phase,paused=10,false
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameTime=function() return 100 end,GetGameModeEntity=function() return {SetContextThink=function() end} end}
CustomGameEventManager={RegisterListener=function() return 0 end}
CustomNetTables={SetTableValue=function() return true end}
local gold,goldCalls,xpCalls,heroes,entities={},{},{},{},{}
local goldMode,xpMode,lookupMode={},{},{}
local goldHook,xpHook
for id=0,2 do
 gold[id]=0;goldCalls[id]=0;xpCalls[id]=0
 local h={id=id,team=id==2 and 3 or 2,xp=0}
 function h:IsNull() return self.null or false end
 function h:IsAlive() return true end
 function h:IsRealHero() return true end
 function h:IsIllusion() return false end
 function h:IsClone() return false end
 function h:IsTempestDouble() return false end
 function h:GetPlayerID() return self.id end
 function h:GetTeamNumber() return self.team end
 function h:GetItemInSlot() return nil end
 function h:FindModifierByName() return nil end
 heroes[id]=h
end
local function payGold(_,id,amount,reliable,reason)
 assert(reliable and reason==13 and amount==math.floor(amount))
 goldCalls[id]=goldCalls[id]+1
 if goldMode[id]=='before' then error('injected Gold error before mutation') end
 gold[id]=gold[id]+amount
 if goldHook then goldHook(id,amount) end
 if goldMode[id]=='after' then error('injected Gold error after mutation') end
 return 0 -- Native result semantics are not inferred as a credit receipt.
end
local function payXP(self,amount,reason,scaled,total)
 local id=self.id;assert(reason==2 and not scaled and total and amount==math.floor(amount))
 xpCalls[id]=xpCalls[id]+1
 if xpMode[id]=='before' then error('injected XP error before mutation') end
 self.xp=self.xp+amount
 if xpHook then xpHook(id,amount) end
 if xpMode[id]=='after' then error('injected XP error after mutation') end
 return false -- Preserve existing handling; a return value alone is not a receipt.
end
for _,h in pairs(heroes) do h.AddExperience=payXP end
local function selected(_,id)
 if lookupMode[id] then error('injected selected-hero lookup error') end
 return heroes[id]
end
PlayerResource={IsValidPlayerID=function(_,id) return type(id)=='number' and id>=0 and id<=2 and id%1==0 end,
 GetTeam=function(_,id) return id==2 and 3 or 2 end,GetConnectionState=function() return 2 end,
 GetSelectedHeroEntity=selected,GetGold=function(_,id)return gold[id]end,ModifyGold=payGold}
function EntIndexToHScript(index) return entities[index] end
package.loaded['heroes/hero_power']={SetSnapshot=function() end}
local B=require('boons/boon_manager');B:Init()
local W=require('waves/wave_manager');W:Init()
local R=require('waves/rewards');R:Init()
local E=require('economy/economy_manager');E:Init(W);B:Init(W,E)
local health,shops=0,0
package.loaded['heroes/health']={OnSpawn=function() health=health+1 end}
package.loaded['economy/native_shop']={FollowHero=function() shops=shops+1 end}
require('enfos_sametc');local main=setmetatable({playerHeroes={}},{__index=EnfosSametC})
local function boss()
 local u={defendingTeam=2,waveNumber=5,isBoss=true,enfosGold=200,enfosXP=100,
  IsNull=function() return false end,IsAlive=function() return false end,
  entindex=function() return 901 end,GetUnitName=function() return 'npc_dota_hero_sven' end}
 entities[901]=u;W.activeCreeps[2][901]=u
 require('bosses/boss_framework').activeBosses[901]=u
 return u
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('REWARD_DELIVERY_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /REWARD_DELIVERY_PASS/);
}

for (const currency of ['gold', 'xp']) for (const stage of ['before', 'after']) {
  test(`${currency} exception ${stage} native mutation cannot abort teammates, Boss Lumber, vote or death cleanup`, () => lua(`
${currency === 'gold' ? 'goldMode' : 'xpMode'}[0]='${stage}';local target=boss()
local ok=pcall(W.OnEntityKilled,W,{entindex_killed=901})
assert(ok,'one recipient aborted the actual Boss death handler')
assert(gold[1]==100 and heroes[1].xp==50 and gold[2]==0 and heroes[2].xp==0)
assert(E:GetLumber(0)==10 and E:GetLumber(1)==10 and B.activeVotes[2].wave==5)
assert(next(W.activeCreeps[2])==nil and next(require('bosses/boss_framework').activeBosses)==nil)
${currency==='gold'&&stage==='after'?"assert(not R.creditFailures[0]and R.goldOutcomes[0].outcome=='confirmed')":`assert(R.creditFailures[0].${currency}==${currency === 'gold' ? 100 : 50})`}
local firstGold,firstXP=goldCalls[0],xpCalls[0]
W:OnEntityKilled({entindex_killed=901});${currency === 'gold' ? 'goldMode' : 'xpMode'}[0]=nil
assert(main:OnThink()==0.25)
assert(goldCalls[0]==firstGold and xpCalls[0]==firstXP,'uncertain native attempt was automatically replayed')
assert(gold[0]==${currency === 'gold' && stage === 'before' ? 0 : 100})
assert(heroes[0].xp==${currency === 'xp' && stage === 'before' ? 0 : 50})
${currency==='gold'&&stage==='after'?"assert(#errors==0)":"assert(#errors==1 and errors[1].scope=='rewards')"}
`));
}

test('known-unattempted Gold remains pending without a hero and the existing update delivers it once when the API returns', () => lua(`
PlayerResource.ModifyGold=nil;local absent=heroes[0];heroes[0]=nil
assert(pcall(R.Credit,R,0,20.5,3.5))
assert(R.goldCarry[0]==20.5 and R.xpCarry[0]==3.5 and goldCalls[0]==0)
PlayerResource.ModifyGold=payGold;assert(main:OnThink()==0.25)
assert(gold[0]==20 and R.goldCarry[0]==0.5 and R.xpCarry[0]==3.5)
heroes[0]=absent;assert(main:OnThink()==0.25 and absent.xp==3)
assert(main:OnThink()==0.25 and goldCalls[0]==1 and xpCalls[0]==1 and #errors==0)
`));

test('a missing XP method preserves whole XP until the selected hero can accept one attempt', () => lua(`
heroes[0].AddExperience=nil;assert(pcall(R.Credit,R,0,20.5,3.5))
assert(gold[0]==20 and R.goldCarry[0]==0.5 and R.xpCarry[0]==3.5 and xpCalls[0]==0)
heroes[0].AddExperience=payXP;assert(main:OnThink()==0.25 and heroes[0].xp==3 and R.xpCarry[0]==0.5)
assert(main:OnThink()==0.25 and xpCalls[0]==1 and #errors==0)
`));

test('an XP lookup error leaves unattempted carry and does not interrupt the remaining recipient', () => lua(`
lookupMode[0]=true
local ok=pcall(R.OnKill,R,{defendingTeam=2,enfosGold=200,enfosXP=100},nil)
assert(ok and gold[0]==100 and gold[1]==100 and heroes[1].xp==50 and R.xpCarry[0]==50)
assert(xpCalls[0]==0)
lookupMode[0]=nil;assert(main:OnThink()==0.25 and heroes[0].xp==50 and R.xpCarry[0]==0)
`));

test('Gold reentry books new earnings without replaying the currently reserved native amount', () => lua(`
local entered=false;goldHook=function(id) if id==0 and not entered then entered=true;R:Credit(0,7,11) end end
assert(pcall(R.Credit,R,0,50.5,2.5))
assert(gold[0]==50 and goldCalls[0]==1 and R.goldCarry[0]==7.5 and heroes[0].xp==13)
goldHook=nil;assert(main:OnThink()==0.25)
assert(gold[0]==57 and goldCalls[0]==2 and R.goldCarry[0]==0.5 and xpCalls[0]==1)
`));

test('XP reentry retains newly earned carry for the next flush instead of recursive native calls', () => lua(`
local entered=false;xpHook=function(id) if id==0 and not entered then entered=true;R:Credit(0,0,5) end end
assert(pcall(R.Credit,R,0,0,10.25))
assert(heroes[0].xp==10 and xpCalls[0]==1 and R.xpCarry[0]==5.25)
xpHook=nil;assert(main:OnThink()==0.25 and heroes[0].xp==15 and xpCalls[0]==2 and R.xpCarry[0]==0.25)
`));

test('repeated uncertain attempts aggregate bounded match-local diagnostics and log once per player/resource', () => lua(`
goldMode[0]='before';xpMode[0]='after'
for i=1,100 do assert(pcall(R.Credit,R,0,1,2)) end
assert(gold[0]==0 and heroes[0].xp==200 and #errors==2)
assert(R.creditFailures[0].gold==100 and R.creditFailures[0].xp==200)
assert(R.creditFailures[0].goldFailures==100 and R.creditFailures[0].xpFailures==100)
assert(R.goldCarry[0]==0 and R.xpCarry[0]==0)
local count=0;for _ in pairs(R.creditFailures) do count=count+1 end;assert(count==1)
`));

test('authoritative match end freezes known pending and uncertain credits without blocking cleanup', () => lua(`
PlayerResource.ModifyGold=nil;R:Credit(0,20,0);R.xpCarry[0]=15
B:EndMatch();PlayerResource.ModifyGold=payGold
R:FlushGoldCredits();R:FlushXP(0);R:Credit(0,10,10)
assert(goldCalls[0]==0 and xpCalls[0]==0 and R.goldCarry[0]==20 and R.xpCarry[0]==15)
phase=11;assert(main:OnThink()==nil and health==0 and shops==0)
`));

test('healthy native return values preserve existing integer awards and fractional carry without diagnostic debt', () => lua(`
R:Credit(0,10.5,17.25);R:Credit(0,0.5,0.75)
assert(gold[0]==11 and heroes[0].xp==18 and R.goldCarry[0]==0 and R.xpCarry[0]==0)
assert(#errors==0 and (not R.creditFailures or next(R.creditFailures)==nil))
`));

test('invalid slot IDs and diagnostic channels cannot create payouts or unbounded failure records', () => lua(`
for _,id in ipairs({-1,24,63,0.5,'0',false,0/0,math.huge,-math.huge}) do
 assert(R:Credit(id,10,10)==false and R:FlushGold(id)==false and R:FlushXP(id)==false)
 R:RecordCreditFailure(id,'gold',100,'invalid slot')
end
assert(R:Credit(nil,10,10)==false)
for i=1,100 do R:RecordCreditFailure(0,'unregistered_'..i,100,'invalid channel') end
assert(next(R.creditFailures)==nil and next(R.goldCarry)==nil and next(R.xpCarry)==nil)
assert(goldCalls[0]==0 and xpCalls[0]==0 and #errors==0)
`));

test('the snapshot distinguishes native credit delivery from the preserved lifecycle and membership versions', () => lua(`
local config=require('waves/balance_config').Snapshot('normal',2,1)
assert(type(R.DELIVERY_VERSION)=='string' and config.waveRewardDeliveryVersion==R.DELIVERY_VERSION)
assert(config.waveRewardVersion=='wave-reward-lifecycle-2026-11-26-1')
assert(config.matchParticipationVersion=='match-participation-2026-11-27-1')
`));

test('XP earned during selected-hero lookup cannot consume and then replay a stale pending amount', () => lua(`
local entered=false
PlayerResource.GetSelectedHeroEntity=function(_,id)
 if id==0 and not entered then entered=true;R:Credit(0,0,5) end
 return heroes[id]
end
R:Credit(0,0,10.25)
assert(heroes[0].xp==15 and xpCalls[0]==1 and R.xpCarry[0]==0.25,'lookup reentry duplicated XP')
PlayerResource.GetSelectedHeroEntity=selected;assert(main:OnThink()==0.25)
assert(heroes[0].xp==15 and xpCalls[0]==1)
`));
