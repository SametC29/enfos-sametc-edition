import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
let overrides='';
if(process.env.ENFOS_ROOM_TEST_REVISION)for(const name of ['tools/hero_test_room','enfos_sametc']){
  const r=spawnSync('git',['show',process.env.ENFOS_ROOM_TEST_REVISION+':game/scripts/vscripts/'+name+'.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);overrides+='package.preload['+JSON.stringify(name)+']=function(...)\n'+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local tools,map,phase=true,'enfos_test',10
function IsInToolsMode()return tools end;function GetMapName()return map end
local calls,handlers,rows={},{},{};local failName,registration,transport=nil,'ok','ok';local subscribeHook,netHook
local gates,requests,warnings,throwLog=0,0,0,false;local finishPrecache,replacements
local function count(name)calls[name]=(calls[name]or 0)+1 end
CustomGameEventManager={RegisterListener=function(_,name,fn)
 count(name);if subscribeHook then subscribeHook(name)end
 if name==failName and registration=='throw'then error('listener rejected')end
 if name==failName and registration=='false'then return false end
 handlers[name]=handlers[name]or{};table.insert(handlers[name],function(e)return fn(777,e)end)
 if name==failName and registration=='accept_throw'then error('accepted listener failed')end
 return 0
end}
CustomNetTables={SetTableValue=function(_,name,key,value)
 if netHook then return netHook(name,key,value)end
 if transport=='throw'then error('UI failed')end;if transport=='false'then return false end
 rows[name..'/'..key]=value;return true
end}
require('lib/log');Log.Info=function()end;Log.Warn=function()warnings=warnings+1;if throwLog then error('logging failed')end end
package.loaded['bosses/resource_gate']={New=function()gates=gates+1;return {RequestPlan=function()requests=requests+1 end,IsPlanReady=function()return false end}end}
local selected;local hero={IsNull=function()return false end,IsRealHero=function()return true end,
 IsIllusion=function()return false end,GetPlayerID=function()return 0 end,GetTeamNumber=function()return 2 end,
 GetUnitName=function()return 'npc_dota_hero_sven'end}
selected=hero;replacements=0
PlayerResource={IsValidPlayerID=function(_,id)
 assert(type(id)=='number'and id>=0 and id<24 and id%1==0,'invalid native int PlayerID');count('valid');return true
end,GetSelectedHeroEntity=function(_,id)count('selected');return id==0 and selected or nil end,
 ReplaceHeroWith=function(_,id,name)
 replacements=replacements+1;selected=setmetatable({GetUnitName=function()return name end},{__index=hero});return selected
end}
GameRules={State_Get=function()return phase end,GetGameTime=function()return 100 end,
 EnfosSametC={initializedHeroAbilityPoints={[0]=true}}}
function PrecacheUnitByNameAsync(_,fn)finishPrecache=fn end
local R=require('tools/hero_test_room');R.Plan=function()return 'fixture_creep','fixture_boss','fixture_reward'end
local function pendingCount()local n=0;for _ in pairs(R.pendingPublications or{})do n=n+1 end;return n end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:overrides+setup+body+"\nprint('ROOM_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/ROOM_INITIALIZATION_PASS/);
}
test('ordinary matches remain disabled without preparing Tools resources',()=>lua(`
map='enfos';R:Init();assert(not R:IsEnabled()and gates==0 and rows['game_setup/hero_test_room'].enabled==false)
tools=false;map='enfos_test';R:Init();assert(not R:IsEnabled()and gates==0)
`));
test('repeated Init and Enable retain targets, selection/action maps and resource gate/plan identity',()=>lua(`
R:Init();R.rooms[0]={hero=hero,units={{}},bossIndex=99,ready=true};R.selection[0]={open=true,pending=true};R.lastAction[0]=99.8
local rooms,selection,actions,resources,plan=R.rooms,R.selection,R.lastAction,R.resources,R.plan
R:Init();R:Enable();assert(R.rooms==rooms and rooms[0].bossIndex==99 and R.selection==selection and selection[0].pending and R.lastAction==actions and actions[0]==99.8)
assert(R.resources==resources and R.plan==plan and gates==1 and calls.enfos_test_room_action==1 and calls.enfos_test_room_pick==1)
`));
test('a pending actual hero switch remains authorized through Init without submitting or replacing twice',()=>lua(`
R:Init();R.rooms[0]={hero=hero,units={}};R.selection[0]={open=true,pending=false}
assert(R:Pick({PlayerID=0,hero_name='npc_dota_hero_lina'}));local request=R.selection[0];R:Init()
assert(R.selection[0]==request and request.pending and replacements==0);finishPrecache()
assert(replacements==1 and not request.pending and not request.open and selected:GetUnitName()=='npc_dota_hero_lina')
`));
for(const name of ['enfos_test_room_action','enfos_test_room_pick'])for(const failure of ['false','throw','accept_throw'])test(`${name} ${failure} retries missing input without authorizing stale callbacks`,()=>lua(`
failName=${JSON.stringify(name)};registration='${failure}';assert(not pcall(function()R:Init()end));local old=handlers[failName]and handlers[failName][1]
R.rooms[0]={hero=hero,units={}};local rooms=R.rooms;registration='ok';R:Init();assert(R.rooms==rooms and gates==1)
assert(calls[failName]==2);local other=failName=='enfos_test_room_pick'and'enfos_test_room_action'or'enfos_test_room_pick';assert(calls[other]==1)
local effects=0;R[failName=='enfos_test_room_pick'and'Pick'or'Action']=function(_,e)assert(e.PlayerID==0);effects=effects+1 end
if old then old({PlayerID=0});assert(effects==0)end;handlers[failName][#handlers[failName]]({PlayerID=0});assert(effects==1)
`));
test('missing listener API remains visible and retryable without replacing existing room data',()=>lua(`
local register=CustomGameEventManager.RegisterListener;CustomGameEventManager.RegisterListener=nil
assert(not pcall(function()R:Init()end));local rooms=R.rooms;CustomGameEventManager.RegisterListener=register;R:Init()
assert(R.rooms==rooms and gates==1 and calls.enfos_test_room_pick==1)
`));
test('resource submission failure retries the same gate and keeps partial room state',()=>lua(`
local New=package.loaded['bosses/resource_gate'].New;local fail=true
package.loaded['bosses/resource_gate'].New=function()local g=New();g.RequestPlan=function()if fail then error('gate request failed')end end;return g end
assert(not pcall(function()R:Init()end));local gate=R.resources;R.rooms[0]={hero=hero,units={}};local state=R.rooms[0]
fail=false;R:Init();assert(R.resources==gate and gates==1 and R.rooms[0]==state and R:IsEnabled()and calls.enfos_test_room_pick==1)
`));
test('synchronous initialization reentry cannot recursively reset or duplicate subscriptions',()=>lua(`
local entries=0;subscribeHook=function(name)if name=='enfos_test_room_action'then entries=entries+1;if entries<3 then assert(R:Init()==false)end end end
R:Init();assert(entries==1 and gates==1 and calls.enfos_test_room_pick==1)
`));
for(const failure of ['throw','false'])test(`${failure} optional metadata and selection delivery cannot abort Init or pending switch acceptance`,()=>lua(`
transport='${failure}';throwLog=true;R:Init();R.rooms[0]={hero=hero,units={}};R.selection[0]={open=true,pending=false}
assert(R:Pick({PlayerID=0,hero_name='npc_dota_hero_lina'})and finishPrecache and pendingCount()==2)
for i=1,5 do assert(R:RetryPublications()==false)end;assert(warnings==2)
transport='ok';assert(R:RetryPublications()==true and pendingCount()==0 and rows['hero_test_room/player_0'].pending)
`));
test('missing metadata transport retains at most one plus24 player rows and recovers with legacy void success',()=>lua(`
local publish=CustomNetTables.SetTableValue;CustomNetTables={};R:Init()
for id=0,23 do R.selection[id]={open=true,pending=id%2==0};R:PublishSelection(id)end
assert(pendingCount()==25);for n=1,5 do assert(not R:RetryPublications())end;assert(warnings==25)
CustomNetTables.SetTableValue=function(...)publish(...);return nil end
assert(R:RetryPublications()and pendingCount()==0 and rows['hero_test_room/player_23'].open)
`));
test('malformed and non-player IDs never reach native integer queries or create selection publication rows',()=>lua(`
R:Init();local before=calls.valid or 0;local publish=R.PublishSelection
for _,entry in ipairs({{}, {value='0'},{value=true},{value={}},{value=-1},{value=0.5},{value=0/0},{value=math.huge},{value=1e40},{value=24},{value=63}})do
 assert(not R:Hero(entry.value));assert(not publish(R,entry.value));assert(not R:Action({PlayerID=entry.value,action='refresh'}));assert(not R:Pick({PlayerID=entry.value,hero_name='npc_dota_hero_lina'}))
end
assert((calls.valid or 0)==before and pendingCount()==0)
`));
for(const result of ['true','false'])test(`old ${result} publication cannot overwrite a newer failed row`,()=>lua(`
R:Init();R.selection[0]={open=true,pending=false};netHook=function(name,key)
 netHook=nil;transport='false';R.selection[0].pending=true;R:PublishSelection(0);return ${result}
end
R:PublishSelection(0);transport='ok';R:RetryPublications();assert(rows['hero_test_room/player_0'].pending)
`));
test('root final publication recovery retries Tools rows without scanning heroes or replaying gameplay',()=>lua(`
transport='false';R:Init();phase=11
for _,name in ipairs({'economy/economy_manager','boons/boon_manager','stats/match_report','waves/life_core','waves/wave_manager'})do package.loaded[name]={RetryPublications=function()return true end}end
package.loaded['boons/boon_manager'].StopIfFinished=function()return phase>=DOTA_GAMERULES_STATE_POST_GAME end
package.loaded['economy/economy_manager'].RetryPendingCurrencyOperations=function()end
package.loaded['economy/economy_manager'].RetryPendingTomePurchases=function()end
require('enfos_sametc');local main=setmetatable({},EnfosSametC);local before=calls.selected or 0
assert(main:OnThink()==0.25 and gates==1 and replacements==0 and (calls.selected or 0)==before)
transport='ok';assert(main:OnThink()==nil and pendingCount()==0 and gates==1 and replacements==0)
`));
