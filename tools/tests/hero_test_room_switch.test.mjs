import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
let override='';
if(process.env.ENFOS_SWITCH_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_SWITCH_TEST_REVISION+':game/scripts/vscripts/tools/hero_test_room.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['tools/hero_test_room']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_GAMERULES_STATE_PRE_GAME=8
local phase,tools,map=10,true,'enfos_test'
function IsInToolsMode()return tools end;function GetMapName()return map end
local R;local callbacks,rows={},{},{};local precaches,replacements,warnings=0,0,0
local precacheMode,replaceMode,readMode='delay','ok','ok';local nativeHook;local throwLog=false
local function hero(name)
 return {name=name,level=10,IsNull=function(self)return self.null or false end,IsRealHero=function()return true end,
 IsIllusion=function()return false end,IsClone=function()return false end,IsTempestDouble=function()return false end,
 IsCourier=function()return false end,IsAlive=function()return true end,GetLevel=function(self)return self.level end,
 GetPlayerID=function()return 0 end,GetTeamNumber=function()return 2 end,GetUnitName=function(self)return self.name end}
end
local original=hero('npc_dota_hero_sven');local selected=original;local created
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function()
  if readMode=='throw'then error('selected query failed')end;if readMode=='nil'then return nil end;return selected
 end,
 ReplaceHeroWith=function(_,id,name,gold,xp)
  assert(id==0 and name=='npc_dota_hero_lina'and gold==0 and xp==0);replacements=replacements+1
  if replaceMode=='throw'then error('replacement failed')end
  if replaceMode=='nil'then return nil end
  if replaceMode=='null'then return {IsNull=function()return true end}end
  if replaceMode=='old'then return original end
  created=hero(name)
  if replaceMode=='delayed_selection'then return created end
  selected=created;if nativeHook then nativeHook(created)end
  if replaceMode=='accepted_throw'then error('accepted replacement then failed')end
  if replaceMode=='accepted_nil'then return nil end
  if replaceMode=='uncertain'then readMode='nil';error('unknown replacement result')end
  if replaceMode=='uncertain_read_error'then readMode='throw';error('unknown replacement result')end
  return created
 end}
GameRules={State_Get=function()return phase end,GetGameTime=function()return 100 end,
 EnfosSametC={initializedHeroAbilityPoints={[0]=true},playerHeroes={}}}
function PrecacheUnitByNameAsync(name,fn,id)
 assert(name=='npc_dota_hero_lina'and id==0);precaches=precaches+1
 if precacheMode=='throw'then error('precache failed')end
 callbacks[#callbacks+1]=fn
 if precacheMode=='sync'or precacheMode=='sync_throw'then fn(0)end
 if precacheMode=='accept_throw'or precacheMode=='sync_throw'then error('precache accepted then failed')end
end
CustomNetTables={SetTableValue=function(_,name,key,value)rows[name..'/'..key]=value;return true end}
CustomGameEventManager={RegisterListener=function()return 0 end}
require('lib/log');Log.Info=function()if throwLog then error('info failed')end end
Log.Warn=function()warnings=warnings+1;if throwLog then error('warning failed')end end
R=require('tools/hero_test_room');R.enabled=true;R.rooms[0]={hero=original,units={},ready=true,attempted=true}
R.selection[0]={open=true,pending=false}
local function pick()return R:Pick({PlayerID=0,hero_name='npc_dota_hero_lina'})end
local function marker()return GameRules.EnfosSametC.initializedHeroAbilityPoints[0]end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('ROOM_SWITCH_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/ROOM_SWITCH_PASS/);
}
test('healthy async switching still waits for precache and replaces one hero with zero native Gold/XP',()=>lua(`
assert(pick()and replacements==0 and R.selection[0].pending and marker()==true)
callbacks[1](0);assert(replacements==1 and selected.name=='npc_dota_hero_lina'and not R.selection[0].open and not R.selection[0].pending and marker()==nil)
`));
test('precache failure releases selection without changing the old point guard and permits a new explicit request',()=>lua(`
precacheMode='throw';assert(pick()==false and not R.selection[0].pending and R.selection[0].open and marker()==true and replacements==0)
precacheMode='delay';assert(pick());callbacks[1](0);assert(replacements==1 and not R.selection[0].open)
`));
test('a missing precache API releases an entirely unsubmitted request',()=>lua(`
PrecacheUnitByNameAsync=nil;assert(pick()==false and not R.selection[0].pending and marker()==true and replacements==0)
`));
test('accepted-then-thrown precache completion cannot replace the hero after the next request owns selection',()=>lua(`
precacheMode='accept_throw';assert(pick()==false and not R.selection[0].pending);local old=callbacks[1]
precacheMode='delay';assert(pick());old(0);assert(replacements==0 and R.selection[0].pending and marker()==true)
callbacks[2](0);assert(replacements==1 and not R.selection[0].open)
`));
test('a completed synchronous switch remains accepted when precache raises after its callback',()=>lua(`
precacheMode='sync_throw';assert(pick()==true and replacements==1 and not R.selection[0].pending and not R.selection[0].open)
assert(marker()==nil);callbacks[1](0);assert(replacements==1)
`));
test('duplicate resource callbacks cannot replace twice even while native selected-hero lookup still returns the old hero',()=>lua(`
replaceMode='delayed_selection';assert(pick());callbacks[1](0);callbacks[1](0);callbacks[1](0)
assert(replacements==1 and not R.selection[0].pending and not R.selection[0].open and selected==original)
`));
for(const failure of ['throw','nil','null','old'])test(`${failure} replacement with the original hero still selected restores the exact prior guard and reopens selection`,()=>lua(`
local prior={owner='prior'};GameRules.EnfosSametC.initializedHeroAbilityPoints[0]=prior
replaceMode='${failure}';assert(pick());callbacks[1](0)
assert(replacements==1 and marker()==prior and R.selection[0].open and not R.selection[0].pending)
replaceMode='ok';assert(pick());callbacks[2](0);assert(replacements==2 and not R.selection[0].open)
`));
test('failed replacement restores nil and false markers without inventing a true guard',()=>lua(`
replaceMode='nil'
GameRules.EnfosSametC.initializedHeroAbilityPoints[0]=nil;assert(pick());callbacks[1](0);assert(marker()==nil and not R.selection[0].pending)
GameRules.EnfosSametC.initializedHeroAbilityPoints[0]=false;assert(pick());callbacks[2](0);assert(marker()==false and not R.selection[0].pending)
`));
test('a missing replacement API never clears an already initialized point guard',()=>lua(`
PlayerResource.ReplaceHeroWith=nil;assert(pick());callbacks[1](0);assert(marker()==true and not R.selection[0].pending and R.selection[0].open)
`));
for(const outcome of ['accepted_throw','accepted_nil'])test(`${outcome} respects observed native replacement and preserves synchronous spawn point initialization`,()=>lua(`
replaceMode='${outcome}';local spawned={owner='new_spawn'}
nativeHook=function()assert(marker()==nil,'clear the old guard before native spawn');GameRules.EnfosSametC.initializedHeroAbilityPoints[0]=spawned end
assert(pick());callbacks[1](0);assert(replacements==1 and marker()==spawned and not R.selection[0].pending and not R.selection[0].open)
callbacks[1](0);assert(replacements==1 and marker()==spawned)
`));
for(const outcome of ['uncertain','uncertain_read_error'])test(`${outcome} retains one pending outcome until existing native state can be observed without replay`,()=>lua(`
replaceMode='${outcome}';assert(pick());callbacks[1](0)
assert(replacements==1 and R.selection[0].pending and marker()==nil and not pick())
readMode='ok';R:ReconcileSwitch(0);assert(replacements==1 and not R.selection[0].pending and not R.selection[0].open and selected==created)
`));
test('a delayed failed readback settles through the existing Tools tick without automatically submitting another replacement',()=>lua(`
replaceMode='uncertain';assert(pick());callbacks[1](0);readMode='ok';selected=original
R.resources={IsPlanReady=function()return true end};R:Tick()
assert(replacements==1 and R.selection[0].open and not R.selection[0].pending and marker()==true)
`));
test('a newer point-table owner cannot be overwritten by failure restoration',()=>lua(`
local prior=GameRules.EnfosSametC.initializedHeroAbilityPoints
PlayerResource.ReplaceHeroWith=function()replacements=replacements+1;GameRules.EnfosSametC.initializedHeroAbilityPoints={[0]='new_owner'};return nil end
assert(pick());callbacks[1](0);assert(marker()=='new_owner'and prior[0]==nil and not R.selection[0].pending)
`));
test('a newer marker written during native failure cannot be overwritten by prior state',()=>lua(`
PlayerResource.ReplaceHeroWith=function()replacements=replacements+1;GameRules.EnfosSametC.initializedHeroAbilityPoints[0]='new_marker';return nil end
assert(pick());callbacks[1](0);assert(marker()=='new_marker'and not R.selection[0].pending)
`));
test('reentrant requests and return-to-selection cannot replace pending request ownership inside native mutation',()=>lua(`
PlayerResource.ReplaceHeroWith=function()
 replacements=replacements+1;assert(not pick());assert(not R:Action({PlayerID=0,action='selection'}));callbacks[1](0)
 created=hero('npc_dota_hero_lina');selected=created;return created
end
assert(pick());callbacks[1](0);assert(replacements==1 and not R.selection[0].open and not R.selection[0].pending)
`));
test('settlement publishes the closed authoritative choice even when native player validity disappears during replacement',()=>lua(`
nativeHook=function()PlayerResource.IsValidPlayerID=function()return false end end
assert(pick());callbacks[1](0);local row=rows['hero_test_room/player_0']
assert(replacements==1 and not R.selection[0].pending and not row.pending and not row.open)
`));
for(const stale of ['mode','room','selection','hero','ended'])test(`${stale} change before the callback retires the request without native mutation`,()=>lua(`
assert(pick());local originalSelection=R.selection[0]
if '${stale}'=='mode'then tools=false elseif '${stale}'=='room'then R.rooms[0]={hero=original,units={}}
elseif '${stale}'=='selection'then R.selection[0]={open=true,pending=false}
elseif '${stale}'=='hero'then selected=hero('npc_dota_hero_axe')else phase=11 end
callbacks[1](0);assert(replacements==0 and marker()==true)
if '${stale}'=='selection'then assert(R.selection[0].open and not R.selection[0].pending)
else assert(not originalSelection.pending)end
`));
test('post-game pick is rejected before precache or point mutation',()=>lua(`
phase=11;assert(not pick()and precaches==0 and replacements==0 and marker()==true)
`));
test('failed diagnostics cannot prevent pending recovery or undo a completed switch',()=>lua(`
throwLog=true;replaceMode='throw';assert(pick());callbacks[1](0);assert(marker()==true and not R.selection[0].pending)
replaceMode='ok';assert(pick());callbacks[2](0);assert(replacements==2 and not R.selection[0].open)
`));
test('an error object with failing diagnostic conversion cannot strand a precache request',()=>lua(`
PrecacheUnitByNameAsync=function()error(setmetatable({},{__tostring=function()error('diagnostic conversion failed')end}))end
assert(pick()==false and R.selection[0].open and not R.selection[0].pending and marker()==true and replacements==0)
`));
test('selection publication error conversion cannot block native request submission or settlement',()=>lua(`
CustomNetTables.SetTableValue=function()error(setmetatable({},{__tostring=function()error('diagnostic conversion failed')end}))end
assert(pick()and callbacks[1]);callbacks[1](0)
assert(replacements==1 and not R.selection[0].pending and not R.selection[0].open)
`));
test('actual match-level spawn initialization still receives a cleared guard before native replacement',()=>lua(`
function class(t)t.__index=t;return t end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_ModifyXP_Unspecified=0
for _,entry in ipairs({{'stats/scoreboard_manager','OnUnitSpawned'},{'map/hero_spawns','ConfigureHero'},
 {'heroes/hero_power','Apply'},{'boons/boon_manager','RefreshHero'},{'heroes/innates','Apply'},{'heroes/health','OnSpawn'}})do package.loaded[entry[1]]={[entry[2]]=function()end}end
package.loaded['boons/boon_manager'].StopIfFinished=function()return phase>=DOTA_GAMERULES_STATE_POST_GAME end
require('enfos_sametc');setmetatable(GameRules.EnfosSametC,EnfosSametC)
local levels=require('heroes/match_levels');local xp=levels:BuildXPThresholds()
nativeHook=function(h)
 h.level=1;h.xp=0;h.points=1
 h.GetCurrentXP=function(self)return self.xp end;h.GetAbilityPoints=function(self)return self.points end
 h.AddExperience=function(self,amount)self.xp=self.xp+amount;for level=1,50 do if xp[level]<=self.xp then self.level=level end end end
 h.SetAbilityPoints=function(self,value)self.points=value end
 function EntIndexToHScript()return h end
 GameRules.EnfosSametC:OnNPCSpawned({entindex=9})
 assert(h.level==6 and h.points==5 and marker()==true)
end
replaceMode='accepted_throw';assert(pick());callbacks[1](0)
assert(selected.level==6 and selected.points==5 and marker()==true and not R.selection[0].pending and not R.selection[0].open)
`));
