import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
let overrides='';
if(process.env.ENFOS_WAVE_TEST_REVISION)for(const name of ['waves/wave_manager','waves/life_core','bosses/boss_framework','waves/balance_config']){
 const r=spawnSync('git',['show',process.env.ENFOS_WAVE_TEST_REVISION+':game/scripts/vscripts/'+name+'.lua'],{encoding:'utf8',cwd:fileURLToPath(new URL('../../',import.meta.url))});assert.equal(r.status,0,r.stderr);
 overrides+='package.preload['+JSON.stringify(name)+']=function(...)\n'+r.stdout+'\nend\n';
}
function lua(body){
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector(x,y,z)return {x=x,y=y,z=z}end
function Dynamic_Wrap(t,k)return function(...)return t[k](...)end end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_MAX_TEAM_PLAYERS=24
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10
DOTA_ModifyGold_CreepKill=13
local winnerCalls=0
local phase,deathMode,nextMode,timerMode=10,'ok','ok','ok'
local deathCalls,nextCalls,timerCalls,precacheCalls,gold=0,0,0,0,0
local deaths,nexts,timers,callbacks={},{},{},{}
local mode={SetContextThink=function(_,name,fn,delay)
 assert(name=='WaveManager_Think' and delay==0.5);timerCalls=timerCalls+1
 if timerMode=='throw' then error('timer failure')end
 timers[#timers+1]=fn
 if timerMode=='accept_throw' then error('accepted timer failure')end
end}
GameRules={State_Get=function()return phase end,IsGamePaused=function()return false end,
 GetGameTime=function()return 100 end,GetGameModeEntity=function()return mode end,
 SetGameWinner=function(_,team)winnerCalls=winnerCalls+1;GameRules.winner=team end}
function ListenToGameEvent(name,fn,context)
 assert(name=='entity_killed');deathCalls=deathCalls+1
 if deathMode=='throw' then error('death listener failure')end
 if deathMode=='false' then return false end
 deaths[#deaths+1]={fn=fn,context=context}
 if deathMode=='accept_throw' then error('accepted listener failure')end
 return 0
end
CustomGameEventManager={RegisterListener=function(_,name,fn)
 if name~='enfos_next_wave' then return 0 end
 nextCalls=nextCalls+1
 if nextMode=='throw' then error('next listener failure')end
 if nextMode=='false' then return false end
 nexts[#nexts+1]=fn
 if nextMode=='accept_throw' then error('accepted next listener failure')end
 return 0
end}
CustomNetTables={SetTableValue=function()return true end}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetConnectionState=function()return 2 end,GetSelectedHeroEntity=function()return nil end,
 GetGold=function()return gold end,
 ModifyGold=function(_,_,amount)gold=gold+amount end}
local loadMode='ok'
function LoadKeyValues()if loadMode=='throw' then error('KV failure')end;return {unit_fixture={BountyXP='20'}}end
function PrecacheUnitByNameAsync(name,fn)precacheCalls=precacheCalls+1;callbacks[name]=fn;fn(0)end
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
package.loaded['heroes/hero_power']={SetSnapshot=function()end}
local W=require('waves/wave_manager');local L=require('waves/life_core');local Boss=require('bosses/boss_framework')
local R=require('waves/rewards');local Specials=require('waves/special_creeps')
local function live(index)
 return {IsNull=function()return false end,IsAlive=function()return true end,entindex=function()return index end}
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:overrides+setup+body+"\nprint('WAVE_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/WAVE_INITIALIZATION_PASS/);
}

test('same-match Init retains authoritative scheduling, Life, Boss, special, reward and resource identities',()=>lua(`
W:Init();W.currentWave=7;W.state=W.STATE_ACTIVE;W.stateTimer=23;W.spawnBlocked=true;W.spawnFailureWait=12;W.bossResourceWait=9;W.batchSpawnTimer=3;W.waveBatchInterval=4
W:SetDifficulty('hard');local config=W:EnsureMatchConfig()
local unit=live(901);W.activeCreeps[2][901]=unit;W.pendingBatches[1]={cursor=3};W.waveProgress[2][7]={planned=20,delivered=4,active=1};W.creepWaveRows[2][901]=W.waveProgress[2][7]
L:SetLife(2,67);Boss.activeBosses[902]={unit=live(902)};Specials.counts['2:7']=4;Specials.castAfter.key=120;R.goldCarry[0]=0.5
local active,batches,progress,rows,plans,players,resources,life,bosses,counts,castAfter,carry=W.activeCreeps,W.pendingBatches,W.waveProgress,W.creepWaveRows,W.spawnPlans,W.wavePlayers,W.bossResources,L.life,Boss.activeBosses,Specials.counts,Specials.castAfter,R.goldCarry
local calls=precacheCalls;W:Init();W:Init()
assert(W.currentWave==7 and W.state==W.STATE_ACTIVE and W.stateTimer==23 and W.matchConfig==config and W:GetDifficulty()=='hard')
assert(W.spawnBlocked and W.spawnFailureWait==12 and W.bossResourceWait==9 and W.batchSpawnTimer==3 and W.waveBatchInterval==4)
assert(W.activeCreeps==active and W.pendingBatches==batches and W.waveProgress==progress and W.creepWaveRows==rows and W.spawnPlans==plans and W.wavePlayers==players and W.bossResources==resources)
assert(L.life==life and L:GetLife(2)==67 and Boss.activeBosses==bosses and Specials.counts==counts and Specials.castAfter==castAfter and counts['2:7']==4 and castAfter.key==120)
assert(R.goldCarry==carry and carry[0]==0.5 and precacheCalls==calls and deathCalls==1 and nextCalls==1 and timerCalls==1)
`));

test('direct Life/Boss rebinding preserves live and terminal state without resetting it',()=>lua(`
W:Init();L:SetLife(2,55);local life=L.life;local bosses=Boss.activeBosses;bosses[1]={unit=live(1)}
L:Init();Boss:Init();assert(L.life==life and L:GetLife(2)==55 and L.waveManager==W and Boss.activeBosses==bosses and bosses[1])
L:SetLife(2,0);local winner=GameRules.winner;timers[1]();local calls=timerCalls
W:Init();L:Init();assert(L.isGameOver and L:GetLife(2)==0 and GameRules.winner==winner and timerCalls==calls and winnerCalls==1)
`));

test('retained wave registrations still authorize an earned death exactly once after Init',()=>lua(`
W:Init();local unit=live(901);unit.IsAlive=function()return false end;unit.defendingTeam=2;unit.waveNumber=1;unit.enfosGold=100;unit.enfosXP=20;unit.GetUnitName=function()return 'unit_fixture'end
local killer=live(902);killer.GetPlayerOwnerID=function()return 0 end
function EntIndexToHScript(index)return index==901 and unit or killer end
W.activeCreeps[2][901]=unit;W:Init()
W:OnEntityKilled({entindex_killed=901,entindex_attacker=902});W:OnEntityKilled({entindex_killed=901,entindex_attacker=902})
assert(gold==120 and R.xpCarry[0]==20 and next(W.activeCreeps[2])==nil)
`));

test('pending resource completions and retry budgets survive same-object initialization',()=>lua(`
W:Init();local resource=W.bossResources;local saved
PrecacheUnitByNameAsync=function(_,fn)saved=fn end
local plan={{unit_name='npc_dota_hero_sven'}};resource:RequestPlan(plan);W.bossResourcePlan=plan
local state=resource.units.npc_dota_hero_sven;W:Init();assert(W.bossResources==resource and W.bossResourcePlan==plan and resource.units.npc_dota_hero_sven==state and not resource:IsPlanReady(plan))
saved(0);assert(W.bossResources:IsPlanReady(plan))
`));

test('partial required KV initialization can retry without discarding earlier Life and tracking',()=>lua(`
loadMode='throw';assert(not pcall(W.Init,W));L:SetLife(2,70);W.currentWave=3;W.activeCreeps[2][901]=live(901)
loadMode='ok';W:Init();assert(L:GetLife(2)==70 and W.currentWave==3 and W.activeCreeps[2][901] and deathCalls==1 and timerCalls==1)
`));

test('missing or rejected mandatory listeners leave initialization retryable without scheduling gameplay',()=>lua(`
local native=ListenToGameEvent;ListenToGameEvent=nil;assert(not pcall(W.Init,W) and timerCalls==0)
ListenToGameEvent=native;deathMode='false';assert(not pcall(W.Init,W) and timerCalls==0)
deathMode='ok';nextMode='false';assert(not pcall(W.Init,W) and timerCalls==0)
local attempts=deathCalls;nextMode='ok';W:Init();assert(deathCalls==attempts and nextCalls==2 and timerCalls==1)
`));

test('accepted-then-raised listener registrations retire unknown callbacks before explicit retry',()=>lua(`
deathMode='accept_throw';assert(not pcall(W.Init,W));local old=deaths[1];deathMode='ok'
nextMode='accept_throw';assert(not pcall(W.Init,W));local oldNext=nexts[1];nextMode='ok';W:Init()
local kills,requests=0,0;W.OnEntityKilled=function()kills=kills+1 end;W.RequestNextWave=function()requests=requests+1 end
local function dispatch(entry)if entry.context then entry.fn(entry.context,{})else entry.fn({})end end
dispatch(old);oldNext(0,{PlayerID=0});dispatch(deaths[2]);nexts[2](0,{PlayerID=0})
assert(kills==1 and requests==1 and timerCalls==1)
`));

test('a failed timer setup can rearm without repeating healthy listeners or state initialization',()=>lua(`
timerMode='accept_throw';assert(not pcall(W.Init,W));local old=timers[1];L:SetLife(2,83);W.currentWave=9
local ticks=0;W.OnThink=function()ticks=ticks+1;return .5 end
timerMode='ok';W:Init();assert(timerCalls==2 and deathCalls==1 and nextCalls==1 and W.currentWave==9 and L:GetLife(2)==83)
assert(old()==nil and ticks==0);assert(timers[2]()==.5 and ticks==1)
`));

test('retired and failed callbacks can be explicitly rearmed while stale contexts cannot alter their replacement',()=>lua(`
W:Init();W.OnThink=function()return nil end;local old=timers[1];assert(old()==nil)
W.OnThink=function()error('tick failure')end;W:Init();local failed=timers[2];assert(not pcall(failed))
W.OnThink=function()return .5 end;W:Init();local current=timers[3];assert(old()==nil and failed()==nil and current()==.5)
assert(timerCalls==3 and deathCalls==1 and nextCalls==1)
`));

test('reentrant Init from native registration does not create another initialization or thinker',()=>lua(`
local native=ListenToGameEvent;local reentries=0
ListenToGameEvent=function(...)reentries=reentries+1;if reentries>2 then error("reentrant initialization repeated")end;W:Init();return native(...)end
W:Init();assert(reentries==1 and deathCalls==1 and nextCalls==1 and timerCalls==1)
`));

test('fresh modules retain the normal defaults and zero-valued native listener IDs',()=>lua(`
W:Init();assert(W.currentWave==0 and W.state==W.STATE_IDLE and W.stateTimer==0 and L:GetLife(2)==100 and L:GetLife(3)==100 and not L.isGameOver)
assert(next(W.pendingBatches)==nil and next(W.activeCreeps[2])==nil and next(Boss.activeBosses)==nil)
W:Init();assert(deathCalls==1 and nextCalls==1 and timerCalls==1)
`));

test('native terminal initialization republishes state without warmup or a new gameplay context',()=>lua(`
phase=11;W:Init();assert(timerCalls==0 and precacheCalls==0);W:Init();assert(timerCalls==0 and precacheCalls==0)
`));


test('the first initialization preserves the existing fresh-match contract',()=>lua(`
W:Init();assert(W.currentWave==0 and W.state==W.STATE_IDLE and W.stateTimer==0 and L:GetLife(2)==100 and L:GetLife(3)==100)
assert(deathCalls==1 and nextCalls==1 and timerCalls==1 and precacheCalls>0)
`));

test('missing thinker APIs remain retryable after mandatory inputs and resources are installed',()=>lua(`
local getter=GameRules.GetGameModeEntity;GameRules.GetGameModeEntity=function()return nil end
assert(not pcall(W.Init,W));local calls=precacheCalls;assert(timerCalls==0 and deathCalls==1 and nextCalls==1)
L:SetLife(2,80);GameRules.GetGameModeEntity=getter;W:Init()
assert(L:GetLife(2)==80 and precacheCalls==calls and deathCalls==1 and nextCalls==1 and timerCalls==1)
`));

test('missing team rows fill without replacing existing state and the protocol is snapshotted',()=>lua(`
W:Init();local active=W.activeCreeps[2];W.activeCreeps[3]=nil;L.life[2]=47;L.life[3]=nil
Log.Info=function()error('diagnostics unavailable')end
assert(pcall(W.Init,W) and W.activeCreeps[2]==active and type(W.activeCreeps[3])=='table' and L.life[2]==47 and L.life[3]==100)
assert(require('waves/balance_config').Snapshot('normal',1,1).waveInitializationVersion=='wave-initialization-2026-11-27-1')
`));
