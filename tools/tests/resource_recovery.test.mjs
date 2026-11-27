import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const revision=process.env.ENFOS_RESOURCE_TEST_REVISION;
let overrides='';
if(revision)for(const name of ['bosses/resource_gate','waves/wave_manager','tools/hero_test_room','waves/balance_config']){
 const source=spawnSync('git',['show',revision+':game/scripts/vscripts/'+name+'.lua'],{encoding:'utf8',cwd:fileURLToPath(new URL('../../',import.meta.url))});
 assert.equal(source.status,0,source.stderr);overrides+='package.preload['+JSON.stringify(name)+']=function(...)\n'+source.stdout+'\nend\n';
}
function lua(body){
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector(x,y,z)return {x=x,y=y,z=z} end
function Dynamic_Wrap(t,k)return t[k] end
function ListenToGameEvent()return 0 end
function LoadKeyValues()return {} end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_GAMERULES_STATE_PRE_GAME=8
DOTA_CONNECTION_STATE_CONNECTED=2
local now,phase,paused=0,10,false
GameRules={GetGameTime=function()return now end,State_Get=function()return phase end,IsGamePaused=function()return paused end,
 GetGameModeEntity=function()return {SetContextThink=function()end} end}
CustomNetTables={SetTableValue=function()return true end}
CustomGameEventManager={RegisterListener=function()return 0 end,Send_ServerToAllClients=function()end}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetConnectionState=function()return 2 end,GetSelectedHeroEntity=function()return nil end}
function EmitGlobalSound()end
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local errors=0;Log.Error=function()errors=errors+1 end
local calls,modes,callbacks={},{},{}
function PrecacheUnitByNameAsync(name,callback)
 calls[name]=(calls[name] or 0)+1
 local mode=modes[name] or 'sync'
 if mode=='throw' then error('injected submission failure') end
 if mode=='delay' or mode=='accept_throw' then
  callbacks[name]=callbacks[name] or {};table.insert(callbacks[name],callback)
  if mode=='accept_throw' then error('error after acceptance') end
  return
 end
 callback(0)
 if mode=='callback_throw' then error('error after completion') end
end
local Gate=require('bosses/resource_gate')
local plan={{unit_name='npc_dota_hero_sven'}}
local function count(name)return calls[name] or 0 end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:overrides+setup+body+"\nprint('RESOURCE_RECOVERY_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/RESOURCE_RECOVERY_PASS/);
}

test('a failed submission retries only after backoff and recovers through the native completion callback',()=>lua(`
local g=Gate.New();modes.npc_dota_hero_sven='throw';g:RequestPlan(plan)
local state=g.units.npc_dota_hero_sven;assert(not g:IsPlanReady(plan) and count('npc_dota_hero_sven')==1)
modes.npc_dota_hero_sven='delay'
for i=1,100 do now=4.9;g:RequestPlan(plan) end
assert(count('npc_dota_hero_sven')==1 and not g:IsPlanReady(plan))
now=5;g:RequestPlan(plan);assert(count('npc_dota_hero_sven')==2 and g.units.npc_dota_hero_sven==state and not g:IsPlanReady(plan))
callbacks.npc_dota_hero_sven[1](0);assert(g:IsPlanReady(plan))
for i=1,100 do now=now+5;g:RequestPlan(plan) end
assert(count('npc_dota_hero_sven')==2)
`));

test('pending accepted loads never retry just because their callback is slow',()=>lua(`
local g=Gate.New();modes.npc_dota_hero_sven='delay';g:RequestPlan(plan)
for i=1,100 do now=i*100;g:RequestPlan(plan);assert(not g:IsPlanReady(plan)) end
assert(count('npc_dota_hero_sven')==1);callbacks.npc_dota_hero_sven[1](0);assert(g:IsPlanReady(plan))
`));

test('repeated failures are bounded per unit and never authorize missing resources',()=>lua(`
local g=Gate.New();modes.npc_dota_hero_sven='throw'
for i=0,100 do now=i*5;g:RequestPlan(plan) end
assert(count('npc_dota_hero_sven')==3 and not g:IsPlanReady(plan) and errors<=3)
assert(g.units.npc_dota_hero_sven.attempts==3 and g.units.npc_dota_hero_sven.failed)
`));

test('completed and accepted-then-throwing loads retain callback truth without guessing readiness',()=>lua(`
local g=Gate.New();modes.npc_dota_hero_sven='callback_throw';g:RequestPlan(plan)
assert(g:IsPlanReady(plan));now=100;g:RequestPlan(plan);assert(count('npc_dota_hero_sven')==1)
local other={{unit_name='npc_dota_hero_axe'}};modes.npc_dota_hero_axe='accept_throw';g:RequestPlan(other)
local old=callbacks.npc_dota_hero_axe[1];assert(not g:IsPlanReady(other))
now=105;modes.npc_dota_hero_axe='throw';g:RequestPlan(other);assert(count('npc_dota_hero_axe')==2 and not g:IsPlanReady(other))
old(0);assert(g:IsPlanReady(other));now=110;g:RequestPlan(other);assert(count('npc_dota_hero_axe')==2)
`));

test('duplicate plans and native reentry share a single submission in flight',()=>lua(`
local g=Gate.New();local native=PrecacheUnitByNameAsync
PrecacheUnitByNameAsync=function(name,callback)g:RequestPlan(plan);native(name,callback)end
g:RequestPlan({plan[1],plan[1]});assert(count('npc_dota_hero_sven')==1 and g:IsPlanReady(plan))
`));

test('diagnostic failures cannot turn an already completed load into a permanently pending unit',()=>lua(`
local g=Gate.New();Log.Info=function()error('diagnostic failure')end;Log.Error=function()error('diagnostic failure')end
assert(pcall(g.RequestPlan,g,plan));assert(g:IsPlanReady(plan) and count('npc_dota_hero_sven')==1)
local other={{unit_name='npc_dota_hero_axe'}};modes.npc_dota_hero_axe='throw'
assert(pcall(g.RequestPlan,g,other) and not g:IsPlanReady(other))
now=5;modes.npc_dota_hero_axe='sync';assert(pcall(g.RequestPlan,g,other) and g:IsPlanReady(other))
`));

test('actual wave think retries a failed Boss gate without replacing its pending batch or frozen combat deadline',()=>lua(`
local W=require('waves/wave_manager');W:Init();W.currentWave=4
modes.npc_dota_hero_sven='throw';W:StartBossIncoming();W:StartWave(5)
local timer,batches,batch,resources=W.stateTimer,W.pendingBatches,W.pendingBatches[1],W.bossResources
local spawned=0;W.SpawnCreepEntity=function()spawned=spawned+1;return {}end
now=4.9;W:OnThink();assert(count('npc_dota_hero_sven')==1 and W.stateTimer==timer and spawned==0)
now=5;modes.npc_dota_hero_sven='delay';W:OnThink()
assert(count('npc_dota_hero_sven')==2 and W.stateTimer==timer and W.pendingBatches==batches and W.pendingBatches[1]==batch and W.bossResources==resources)
callbacks.npc_dota_hero_sven[1](0);W:OnThink();assert(spawned==1 and #W.pendingBatches==0)
`));

test('actual manual batch delivery can recover a failed normal-wave resource without bypassing callback readiness',()=>lua(`
local W=require('waves/wave_manager');W:Init()
local name=require('waves/native_roster').ResourcePlan(1)[1].unit_name
W.bossResources=Gate.New();modes[name]='throw';W:StartWave(1)
local spawned=0;W.SpawnCreepEntity=function()spawned=spawned+1;return {}end
local batches=#W.pendingBatches;now=4.9;W:SpawnNextBatch();assert(spawned==0 and #W.pendingBatches==batches)
now=5;modes[name]='delay';W:SpawnNextBatch();assert(spawned==0 and count(name)==3)
callbacks[name][1](0);W:SpawnNextBatch();assert(spawned>0 and #W.pendingBatches==batches-1)
`));

test('the real Tools resource wait polls failed plans and continues only after completion',()=>lua(`
function IsInToolsMode()return true end;function GetMapName()return 'enfos_test' end
local Room=require('tools/hero_test_room');local creep,boss=Room:Plan()
modes[boss]='throw';assert(Room:Enable());local queries=0;Room.Hero=function()queries=queries+1 end
now=4.9;Room:Tick();assert(queries==0 and count(boss)==1)
now=5;modes[boss]='delay';Room:Tick();assert(queries==0 and count(boss)==2)
callbacks[boss][1](0);Room:Tick();assert(queries==24 and count(boss)==2)
`));
test('Tools rebinding preserves a real pending resource callback instead of precaching a second arena plan',()=>lua(`
function IsInToolsMode()return true end;function GetMapName()return 'enfos_test'end
local Room=require('tools/hero_test_room');local creep,boss=Room:Plan();modes[boss]='delay';Room:Init()
local gate,plan=Room.resources,Room.plan;Room:Init();Room:Enable()
assert(Room.resources==gate and Room.plan==plan and count(creep)==1 and count(boss)==1)
local queries=0;Room.Hero=function()queries=queries+1 end;Room:Tick();assert(queries==0)
callbacks[boss][1](0);Room:Tick();assert(queries==24 and gate:IsPlanReady(plan))
`));

test('pause and native terminal gates do not generate new automatic resource retries',()=>lua(`
local W=require('waves/wave_manager');W:Init();modes.npc_dota_hero_sven='throw';W:StartWave(5)
now=5;paused=true;W:OnThink();assert(count('npc_dota_hero_sven')==1)
paused=false;phase=11;assert(W:OnThink()==nil and count('npc_dota_hero_sven')==1)
`));


test('a late completion after the bounded submission budget still releases the pending gate',()=>lua(`
local g=Gate.New();modes.npc_dota_hero_sven='accept_throw'
for i=0,10 do now=i*5;g:RequestPlan(plan) end
assert(count('npc_dota_hero_sven')==3 and not g:IsPlanReady(plan))
callbacks.npc_dota_hero_sven[1](0);assert(g:IsPlanReady(plan))
for _,callback in ipairs(callbacks.npc_dota_hero_sven)do callback(0)end
now=100;g:RequestPlan(plan);assert(count('npc_dota_hero_sven')==3 and g:IsPlanReady(plan))
`));

test('retry budgets are per requested unit while a ready peer remains cached',()=>lua(`
local g=Gate.New();local mixed={plan[1],{unit_name='npc_dota_hero_axe'}}
modes.npc_dota_hero_axe='throw';g:RequestPlan(mixed)
assert(count('npc_dota_hero_sven')==1 and count('npc_dota_hero_axe')==1 and not g:IsPlanReady(mixed))
now=5;modes.npc_dota_hero_axe='sync';g:RequestPlan(mixed)
assert(g:IsPlanReady(mixed) and count('npc_dota_hero_sven')==1 and count('npc_dota_hero_axe')==2)
`));

test('match metadata records the callback/retry protocol independently of spawn delivery',()=>lua(`
assert(type(Gate.VERSION)=='string' and Gate.RETRY_SECONDS==5 and Gate.MAX_ATTEMPTS==3)
local snapshot=require('waves/balance_config').Snapshot('normal',1,1)
assert(snapshot.bossResourceVersion==Gate.VERSION and snapshot.waveSpawnVersion=='wave-spawn-delivery-2026-11-24-1')
`));
