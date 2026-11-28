import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const historical=process.env.ENFOS_REWARD_XP_REVISION;
let preload='';
if(historical){
 const r=spawnSync('git',['show',`${historical}:game/scripts/vscripts/waves/rewards.lua`],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);preload=`package.preload['waves/rewards']=function()\n${r.stdout}\nend\n`;
}
function lua(body){
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector()return{}end
function LoadKeyValues()return {unit_fixture={BountyXP='20'}}end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_ModifyXP_CreepKill=2;DOTA_ModifyGold_CreepKill=13
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local errors=0;Log.Error=function()errors=errors+1 end
CustomNetTables={SetTableValue=function()end};CustomGameEventManager={RegisterListener=function()end}
local calls,lookups,goldCalls=0,0,0;local onLookup,onNull,onXP;local mode='ok'
local function hero()
 local h={xp=0,points=49,level=50}
 function h:IsNull()if onNull then return onNull(self)end;return self.deleted==true end
 function h:IsAlive()error('XP eligibility must not require an alive hero')end
 function h:AddExperience(...)
  local args={...};assert(select('#',...)==4 and args[2]==2 and args[3]==false and args[4]==true,'preserve four explicit native XP arguments')
  calls=calls+1
  if mode=='before'then error('XP before effect')end
  if mode~='refuse' then self.xp=self.xp+args[1] end
  if onXP then onXP(self,args[1])end
  if mode=='after'then error('XP after effect')end
  return false -- Native bool is not a causal/cap acknowledgement.
 end
 return h
end
local first,second=hero(),hero();local selected=first
local gold=1000
PlayerResource={IsValidPlayerID=function(_,id)return id==0 or id==1 end,GetTeam=function()return 2 end,
 GetConnectionState=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)lookups=lookups+1;if onLookup then return onLookup(id)end;return selected end,
 GetGold=function()return gold end,ModifyGold=function(_,_,n)goldCalls=goldCalls+1;gold=gold+n end}
${preload}
local B=require('boons/boon_manager')
local R=require('waves/rewards');R:Init()
local function flush(amount)R.xpCarry[0]=amount or 17.25;return R:FlushXP(0)end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('REWARD_XP_DISPATCH_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/REWARD_XP_DISPATCH_PASS/);
}
test('healthy XP preserves fractional carry, paused/dead eligibility, four native arguments and level/point budgets',()=>lua(`
paused=true;assert(flush()and first.xp==17 and calls==1 and R.xpCarry[0]==0.25)
assert(first.points==49 and first.level==50 and R:FlushXP(0)and calls==1)
`));
for(const stage of ['lookup','null','final_lookup'])for(const endType of ['authoritative','native'])test(`${stage} ${endType} match end never reserves or submits XP`,()=>lua(`
local function close()${endType==='authoritative'?'B:EndMatch()':'phase=11'} end
${stage==='null'?"onNull=function()close();return false end":stage==='lookup'?"onLookup=function()close();return selected end":"onLookup=function()if lookups>=2 then close()end;return selected end"}
assert(not flush()and calls==0 and first.xp==0 and R.xpCarry[0]==17.25 and not R.xpInFlight[0])
onLookup=nil;onNull=nil;R:FlushXP(0);assert(calls==0 and R.xpCarry[0]==17.25)
`));
for(const stage of ['null','final_lookup'])test(`${stage} selection change defers the original amount until a fresh authoritative actor is selected`,()=>lua(`
${stage==='null'?"onNull=function()selected=second;return false end":"onLookup=function()if lookups==2 then selected=second end;return selected end"}
assert(not flush()and calls==0 and first.xp==0 and second.xp==0 and R.xpCarry[0]==17.25)
onNull=nil;onLookup=nil;assert(R:FlushXP(0)and second.xp==17 and first.xp==0 and calls==1 and R.xpCarry[0]==0.25)
`));
test('selection changes after the first lookup returns cannot direct pending XP into the stale hero',()=>lua(`
onLookup=function()local h=selected;selected=second;onLookup=nil;return h end
assert(not flush()and calls==0 and first.xp==0 and R.xpCarry[0]==17.25)
assert(R:FlushXP(0)and second.xp==17 and first.xp==0)
`));
for(const replacement of ['players','carry','latch'])test(`lookup ${replacement} replacement cannot redirect or consume another context's pending XP`,()=>lua(`
local original=R.xpCarry
onLookup=function()
 ${replacement==='players'?"PlayerResource=setmetatable({},{__index=PlayerResource})":replacement==='carry'?"R.xpCarry={[0]=50.5}":"R.xpInFlight={[0]=true}"}
 return selected
end
assert(not flush()and calls==0 and original[0]==17.25)
${replacement==='carry'?"assert(R.xpCarry[0]==50.5)":""}
`));
for(const stage of ['lookup','null','final_lookup'])test(`${stage} exception preserves whole XP, releases its latch and allows later retry`,()=>lua(`
${stage==='lookup'?"onLookup=function()error('lookup unavailable')end":stage==='null'?"onNull=function()error('hero validity unavailable')end":"onLookup=function()if lookups>=2 then error('final lookup unavailable')end;return selected end"}
local ran,accepted=pcall(flush);assert(ran and not accepted and calls==0 and R.xpCarry[0]==17.25 and not R.xpInFlight[0])
onLookup=nil;onNull=nil;assert(R:FlushXP(0)and first.xp==17 and R.xpCarry[0]==0.25)
`));
for(const value of ['nil','true',"'false'"] )test(`unknown/deleted validity ${value} cannot authorize an XP attempt`,()=>lua(`
onNull=function()return ${value} end
assert(not flush()and calls==0 and R.xpCarry[0]==17.25)
onNull=nil;assert(R:FlushXP(0)and first.xp==17)
`));
test('a hero deleted during the final selection check cannot receive an XP mutation',()=>lua(`
onLookup=function()if lookups>=2 then first.deleted=true end;return selected end
assert(not flush()and calls==0 and R.xpCarry[0]==17.25)
onLookup=nil;selected=second;assert(R:FlushXP(0)and second.xp==17)
`));
test('a native method removed during the last query is still unsubmitted and retryable',()=>lua(`
local method=first.AddExperience
onLookup=function()if lookups>=2 then first.AddExperience=nil end;return selected end
assert(not flush()and calls==0 and R.xpCarry[0]==17.25)
onLookup=nil;first.AddExperience=method;assert(R:FlushXP(0)and calls==1)
`));
test('a missing XP reason cannot be passed as nil to a native mutation or consume carry',()=>lua(`
DOTA_ModifyXP_CreepKill=nil
assert(not flush()and calls==0 and R.xpCarry[0]==17.25)
DOTA_ModifyXP_CreepKill=2;assert(R:FlushXP(0)and first.xp==17)
`));
for(const value of ['false',"'17.25'",'-1','0/0','math.huge','1e100'])test(`malformed carry ${value} rejects safely before native XP and releases the latch`,()=>lua(`
R.xpCarry[0]=${value};local ran,accepted=pcall(R.FlushXP,R,0)
assert(ran and not accepted and calls==0 and not R.xpInFlight[0])
R.xpCarry[0]=17.25;assert(R:FlushXP(0)and first.xp==17)
`));
test('native player validity loss during lookup cannot redirect pending XP to an invalid slot',()=>lua(`
local valid=PlayerResource.IsValidPlayerID
onLookup=function()PlayerResource.IsValidPlayerID=function()return false end;return selected end
assert(not flush()and calls==0 and R.xpCarry[0]==17.25)
onLookup=nil;PlayerResource.IsValidPlayerID=valid;assert(R:FlushXP(0)and calls==1)
`));
for(const stage of ['lookup','null','effect'])test(`${stage} reentry preserves newly earned XP without recursive mutation or stale carry`,()=>lua(`
local entered=false
local function earn()if not entered then entered=true;R:Credit(0,0,5)end end
${stage==='lookup'?"onLookup=function()earn();return selected end":stage==='null'?"onNull=function()earn();return false end":"onXP=earn"}
assert(flush(10.25)and calls==1)
${stage==='effect'?"assert(first.xp==10 and R.xpCarry[0]==5.25)":"assert(first.xp==15 and R.xpCarry[0]==0.25)"}
onLookup=nil;onNull=nil;onXP=nil;R:FlushXP(0);assert(first.xp==15 and R.xpCarry[0]==0.25)
`));
test('same-match Init while validating the actor preserves active guard, pending carry and one submission',()=>lua(`
local entered=false;local carry=R.xpCarry
onLookup=function()
 if not entered then entered=true;R:Init();assert(R.xpInFlight[0]==true and R.xpCarry==carry);R:Credit(0,0,5)end
 return selected
end
assert(flush(10.25)and calls==1 and first.xp==15 and R.xpCarry[0]==0.25)
`));
for(const mode of ['before','after'])test(`${mode} native XP exception is still one uncertain attempt with no replay`,()=>lua(`
mode='${mode}';assert(not flush()and calls==1 and R.xpCarry[0]==0.25)
assert(R.creditFailures[0].xp==17 and R.creditFailures[0].xpFailures==1)
mode='ok';R:FlushXP(0);assert(calls==1 and first.xp==${mode==='after'?17:0})
`));
test('ordinary false native return retains the existing non-receipt policy including the level50 cap',()=>lua(`
mode='refuse';assert(flush()and calls==1 and R.xpCarry[0]==0.25 and first.xp==0)
assert(first.level==50 and first.points==49 and not R.creditFailures[0])
R:FlushXP(0);assert(calls==1)
`));
test('diagnostic failure cannot strand readiness or abort independently earned Gold',()=>lua(`
onLookup=function()error('lookup unavailable')end;Log.Error=function()error('diagnostic unavailable')end
local ran=pcall(R.Credit,R,0,10.25,17.25)
assert(ran and gold==1010 and goldCalls==1 and calls==0 and R.xpCarry[0]==17.25 and not R.xpInFlight[0])
onLookup=nil;assert(R:FlushXP(0)and first.xp==17)
`));
test('native phase and authoritative end already present reject all XP attempts without carry changes',()=>lua(`
phase=11;assert(not flush()and calls==0 and R.xpCarry[0]==17.25)
phase=10;assert(not R:FlushXP(0)and calls==0)
`));
test('the existing tiny negative rounding residual can receive subsequent XP normally',()=>lua(`
assert(flush(0.9999999)and calls==1 and first.xp==1 and R.xpCarry[0]<0)
assert(R:FlushXP(0)and calls==1)
assert(R:Credit(0,0,1)and first.xp==2 and R.xpCarry[0]<0)
`));
test('selected hero absence retains whole XP until the native authoritative selection becomes available',()=>lua(`
selected=nil;assert(not flush()and calls==0 and R.xpCarry[0]==17.25)
selected=second;assert(R:FlushXP(0)and second.xp==17)
`));
test('actual root recovery dispatches delayed XP once after selection becomes ready',()=>lua(`
selected=nil;assert(not flush());selected=first
require('enfos_sametc');AddFOWViewer=function()end
package.loaded['heroes/health']={OnSpawn=function()end}
package.loaded['economy/native_shop']={FollowHero=function()end}
local root=setmetatable({playerHeroes={[0]=first},RefreshPlayerHeroes=function()end,TransferStashToInventory=function()end},{__index=EnfosSametC})
first.IsAlive=function()return true end
first.IsRealHero=function()return true end;first.IsIllusion=function()return false end
first.IsClone=function()return false end;first.IsTempestDouble=function()return false end
first.GetPlayerID=function()return 0 end;first.GetTeamNumber=function()return 2 end
assert(root:OnThink()==0.25 and first.xp==17 and calls==1 and R.xpCarry[0]==0.25)
phase=11;assert(root:OnThink()==nil and calls==1)
`));
(historical?test.skip:test)('XP dispatch version is snapshotted separately from level curve and native acknowledgement',()=>lua(`
local config=require('waves/balance_config').Snapshot('normal',1,1)
assert(config.waveRewardXPDispatchVersion=='wave-reward-xp-dispatch-2026-11-28-1')
assert(config.matchXPVersion==require('heroes/match_levels').VERSION and require('heroes/match_levels').MAX_LEVEL==50)
`));
