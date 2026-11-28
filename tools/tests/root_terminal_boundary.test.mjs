import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const historical=process.env.ENFOS_ROOT_TERMINAL_REVISION;
let preload='';
if(historical) for(const name of ['enfos_sametc','economy/native_shop']) {
  const r=spawnSync('git',['show',`${historical}:game/scripts/vscripts/${name}.lua`],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);preload+=`package.preload['${name}']=function()\n${r.stdout}\nend\n`;
}
function lua(body) {
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector(x,y,z)return {x=x,y=y,z=z}end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_SHOP_HOME=0
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_MAX_TEAM_PLAYERS=24
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local B=require('boons/boon_manager')
local counts,hooks,late={},{},{}
local function effect(name,write)
 counts[name]=(counts[name]or 0)+1
 if write and B.finished then late[#late+1]=name end
 local hook=hooks[name];if hook then hook()end
end
function AddFOWViewer(team)effect('vision'..team,true)end
GameRules.SetUseUniversalShopMode=function()effect('universal',true)end
local modules={
 economy='economy/economy_manager',boons='boons/boon_manager',report='stats/match_report',
 life='waves/life_core',wave='waves/wave_manager',tools='tools/hero_test_room'}
local services={};local blocked={}
for key,name in pairs(modules)do
 local s=key=='boons'and B or {};services[key]=s;package.loaded[name]=s
 s.RetryPublications=function(self)
  effect('publish_'..key,false)
  if not blocked[key]then self.pendingPublications={};self.pendingPublication=nil end
  return next(self.pendingPublications or {})==nil and self.pendingPublication==nil
 end
end
local E=services.economy
E.RetryPendingCurrencyOperations=function()effect('currency',true)end
E.RetryPendingTomePurchases=function()effect('tome',true)end
local S={RetryPendingSales=function()effect('sale',true)end,
 RecoverPendingItem=function()effect('recover',true)end}
package.loaded['economy/ascended_shop']=S
package.loaded['waves/rewards']={FlushGoldCredits=function()effect('gold',true)end,
 FlushXP=function()effect('xp',true)end}
package.loaded['heroes/health']={OnSpawn=function()effect('health',false)end}
services.tools.OnSpawn=function()effect('tools_spawn',true)end
for _,entry in ipairs({{'map/hero_spawns','ConfigureHero','configure'},
 {'heroes/hero_power','Apply','power'},{'heroes/innates','Apply','innates'},
 {'heroes/match_levels','InitializeStartingAbilityPoints','points'}})do
 local key=entry[3];package.loaded[entry[1]]={[entry[2]]=function()effect(key,true)end}
end
B.RefreshHero=function()effect('boon_spawn',true)end
package.loaded['stats/scoreboard_manager']={OnUnitSpawned=function()effect('score',true)end}
local selected={};local function hero(id)
 local h={id=id,slots={},position=Vector(4000,7000,726),alive=true}
 function h:IsNull()effect('hero_null',false);return self.deleted==true end
 function h:IsAlive()effect('hero_alive',false);return self.alive end
 function h:IsRealHero()return true end
 function h:IsIllusion()return false end
 function h:IsClone()return false end
 function h:IsTempestDouble()return false end
 function h:IsCourier()effect('courier_query',false);return self.courier==true end
 function h:GetPlayerID()return self.id end
 function h:GetTeamNumber()return 2 end
 function h:GetAbsOrigin()effect('origin',false);return self.position end
 function h:GetItemInSlot(slot)effect('slot',false);return self.slots[slot]end
 function h:SwapItems(a,b)effect('swap',true);self.slots[a],self.slots[b]=self.slots[b],self.slots[a]end
 function h:RemoveSelf()effect('remove_courier',true)end
 return h
end
PlayerResource={IsValidPlayerID=function(_,id)effect('valid_id',false);return id==0 or id==1 end,
 GetSelectedHeroEntity=function(_,id)effect('selection',false);return selected[id]end,
 GetTeam=function()return 2 end}
local function item()return {IsNull=function()effect('item_null',false);return false end}end
local triggers={}
function SpawnDOTAShopTriggerRadiusApproximate(position,radius)
 effect('spawn_shop',true)
 local t={position=position,radius=radius};triggers[#triggers+1]=t
 function t:IsNull()effect('shop_null',false);return self.deleted==true end
 function t:SetShopType(kind)effect('shop_type',true);self.kind=kind end
 function t:SetAbsOrigin(pos)effect('shop_move',true);self.position=pos end
 return t
end
local h=hero(0);local other=hero(1);selected[0]=h
h.slots[9]=item();h.slots[10]=item()
local entity=h
function EntIndexToHScript()effect('entity',false);return entity end
${preload}
local Shop=require('economy/native_shop');require('enfos_sametc')
local root=setmetatable({playerHeroes={[0]=h},initializedHeroAbilityPoints={}},{__index=EnfosSametC})
local function count(name)return counts[name]or 0 end
local function ended()B:EndMatch()end
local function noLate()assert(#late==0,'post-result world writes: '..table.concat(late,','))end
local function once(name,fn)hooks[name]=function()hooks[name]=nil;fn()end end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
 input:setup+body+"\nprint('ROOT_TERMINAL_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
 assert.match(r.stdout,/ROOT_TERMINAL_PASS/);
}

test('healthy active and paused updates retain vision, original item handles and one reused native HOME trigger',()=>lua(`
local first=h.slots[9];assert(root:OnThink()==0.25)
assert(h.slots[0]==first and count('swap')==2 and count('spawn_shop')==1)
paused=true;assert(root:OnThink()==0.25)
assert(count('spawn_shop')==1 and count('shop_move')==2 and count('vision2')==2)
assert(count('recover')==2 and count('xp')==2 and count('health')==2);noLate()
`));
for(const mode of ['authoritative','native11','native12']) {
 test(`${mode} end stops real root world work, direct shop/stash, shop initialization and spawn callbacks`,()=>lua(`
${mode==='authoritative'?'ended()':`phase=${mode.slice(6)}`}
assert(root:OnThink()==nil)
Shop:FollowHero(h);root:TransferStashToInventory(h);Shop:Init();root:OnNPCSpawned({entindex=1})
assert(count('vision2')==0 and count('sale')==0 and count('spawn_shop')==0 and count('swap')==0 and count('score')==0)
assert(h.slots[9] and h.slots[10]);noLate()
`));
}
for(const stage of ['sale','currency','tome','vision2','vision3','gold','selection','hero_alive','recover','xp','health','shop_move','swap']) {
 test(`late result inside ${stage} stops the remaining real root update and drains final data`,()=>lua(`
once('${stage}',function()ended();services.economy.pendingPublications={[0]={latest=true}}end)
assert(root:OnThink()==nil,'successful final data should retire this update')
assert(count('${stage}')>0 and next(services.economy.pendingPublications)==nil)
assert(count('swap')<=1);noLate()
`));
}
for(const channel of ['economy','boons','report','life','wave','tools']) {
 test(`terminal ${channel} publication retries alone and retires after delivery`,()=>lua(`
ended();blocked.${channel}=true;services.${channel}.pendingPublications={[0]={latest=true}}
for i=1,3 do assert(root:OnThink()==0.25)end
assert(count('vision2')==0 and count('sale')==0 and count('swap')==0)
blocked.${channel}=nil;assert(root:OnThink()==nil)
assert(count('publish_${channel}')==4);noLate()
`));
}
test('a later publication queues an earlier channel after its success without retiring the final publisher',()=>lua(`
ended();once('publish_tools',function()
 services.economy.pendingPublications={[0]={latest=true}};blocked.economy=true
end)
assert(root:OnThink()==0.25,'stale successful return hid a newly queued final row')
assert(services.economy.pendingPublications[0].latest)
blocked.economy=nil;assert(root:OnThink()==nil);noLate()
`));
test('result during the first publication pass delivers rows queued after an earlier channel',()=>lua(`
once('publish_tools',function()ended();services.economy.pendingPublications={[0]={latest=true}}end)
assert(root:OnThink()==nil and next(services.economy.pendingPublications)==nil)
assert(count('vision2')==0 and count('sale')==0);noLate()
`));
test('late authoritative end retains failed final rows for the next tick rather than losing retirement ownership',()=>lua(`
once('currency',function()ended();blocked.economy=true;services.economy.pendingPublications={[0]={latest=true}}end)
assert(root:OnThink()==0.25 and services.economy.pendingPublications[0].latest)
local attempts=count('currency');blocked.economy=nil
assert(root:OnThink()==nil and count('currency')==attempts and next(services.economy.pendingPublications)==nil);noLate()
`));
for(const stage of ['hero_null','hero_alive','slot','item_null','swap']) {
 test(`direct stash delivery observes a result inside ${stage} before another native swap`,()=>lua(`
once('${stage}',ended);root:TransferStashToInventory(h)
assert(count('swap')<=${stage==='swap'?1:0});noLate()
`));
}
for(const stage of ['valid_id','origin','spawn_shop','shop_null','shop_type','shop_move']) {
 test(`direct personal shop observes a result inside ${stage} without later native setters`,()=>lua(`
once('${stage}',ended);Shop:FollowHero(h)
assert(count('${stage}')>=1 and count('${stage}')<=${stage==='valid_id'?2:1});noLate()
if count('spawn_shop')==1 then assert(Shop.playerTriggers[0]==triggers[1],'retain native handle created before result')end
`));
}
test('existing personal trigger cannot move after origin lookup closes the match',()=>lua(`
assert(Shop:FollowHero(h));local t=Shop.playerTriggers[0]
once('origin',ended);assert(not Shop:FollowHero(h));assert(count('spawn_shop')==1 and Shop.playerTriggers[0]==t)
assert(count('shop_move')==1);noLate()
`));
for(const stage of ['universal','spawn_shop','shop_null','shop_type']) {
 test(`world shop initialization observes a result inside ${stage} and retains any returned valid handle`,()=>lua(`
once('${stage}',ended);Shop:Init();assert(count('${stage}')==1);noLate()
if count('spawn_shop')==1 then assert(Shop.trigger==triggers[1])end
`));
}
for(const stage of ['entity','hero_null','score','courier_query','configure','power','boon_spawn','innates','points','health','tools_spawn','selection']) {
 test(`spawn callback stops subsequent setup writes when ${stage} closes the match`,()=>lua(`
once('${stage}',ended);root:OnNPCSpawned({entindex=1});assert(count('${stage}')>=1);noLate()
`));
}
test('courier lookup may finish the match before the root submits native removal',()=>lua(`
h.courier=true;once('courier_query',ended);root:OnNPCSpawned({entindex=1})
assert(count('remove_courier')==0);noLate()
`));
test('healthy spawn setup and courier removal still run once in their existing order',()=>lua(`
root:OnNPCSpawned({entindex=1})
for _,name in ipairs({'score','configure','power','boon_spawn','innates','points','health','tools_spawn'})do assert(count(name)==1,name)end
entity=hero(1);entity.courier=true;root:OnNPCSpawned({entindex=2})
assert(count('remove_courier')==1 and count('configure')==1);noLate()
`));

for(const deleted of [false,true])test(`cached world trigger validity callback ends initialization (deleted=${deleted})`,()=>lua(`
assert(Shop:Init());local t=Shop.trigger;t.deleted=${deleted}
once('shop_null',ended);assert(not Shop:Init())
assert(count('universal')==1 and count('spawn_shop')==1 and Shop.trigger==t);noLate()
`));
for(const stage of ['currency','vision2','swap'])test(`native POST_GAME inside ${stage} stops later root writes`,()=>lua(`
once('${stage}',function()phase=11 end);assert(root:OnThink()==nil)
assert(B.finished and count('swap')<=1);noLate()
`));
test('backpack promotion also stops if item validity lookup finishes the match',()=>lua(`
h.slots={};h.slots[6]=item();h.slots[7]=item();once('item_null',ended)
root:TransferStashToInventory(h);assert(count('swap')==0);noLate()
`));
test('a failed late final single-row Life publication retains root retry ownership',()=>lua(`
once('gold',function()ended();blocked.life=true;services.life.pendingPublication={value={goodguys=0,badguys=100}}end)
assert(root:OnThink()==0.25 and services.life.pendingPublication.value.goodguys==0)
blocked.life=nil;assert(root:OnThink()==nil and services.life.pendingPublication==nil);noLate()
`));
test('end leaves already retained financial journals and reward carries owned without submission or destruction',()=>lua(`
local sale={phase='crediting'};S.pendingSales={[0]=sale}
local currency={phase='credit_ready'};E.pendingCurrencyOperations={[0]=currency}
local tome={phase='stat_ready'};E.pendingTomePurchases={[0]=tome}
local R=require('waves/rewards');R.goldCarry={[0]=8};R.xpCarry={[0]=20}
ended();assert(root:OnThink()==nil)
assert(S.pendingSales[0]==sale and E.pendingCurrencyOperations[0]==currency and E.pendingTomePurchases[0]==tome)
assert(R.goldCarry[0]==8 and R.xpCarry[0]==20 and count('gold')==0 and count('xp')==0);noLate()
`));
test('a first hero result stops delivery to another eligible selected hero',()=>lua(`
selected[1]=other;other.slots[9]=item();once('swap',ended)
assert(root:OnThink()==nil and count('swap')==1 and count('recover')==1);noLate()
`));

test('match snapshot identifies the independent root boundary while native delivery version stays stable',{skip:!!historical},()=>lua(`
local config=require('waves/balance_config').Snapshot('normal',1,1)
assert(config.rootTerminalVersion=='root-terminal-boundary-2026-11-28-1')
assert(config.nativeShopVersion=='native-shop-delivery-2026-11-26-1')
`));

for(const channel of ['world','personal'])for(const mode of ['before','after']) {
 test(`${channel} shop does not cache readiness when its type setter throws ${mode} its effect`,()=>lua(`
local spawn=SpawnDOTAShopTriggerRadiusApproximate
SpawnDOTAShopTriggerRadiusApproximate=function(...)
 local t=spawn(...);local set=t.SetShopType
 t.SetShopType=function(self,kind)
  ${mode==='after'?'set(self,kind)':''}
  error('shop_type_error_fixture')
 end
 return t
end
local ok,err=pcall(function()${channel==='world'?'Shop:Init()':'Shop:FollowHero(h)'}end)
assert(not ok and tostring(err):find('shop_type_error_fixture',1,true),'preserve existing native exception propagation')
assert(${channel==='world'?'Shop.trigger':'Shop.playerTriggers[0]'}==nil,'failed native setup was cached as ready')
assert(count('spawn_shop')==1 and count('shop_move')==0);noLate()
`));
}
