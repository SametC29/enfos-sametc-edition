import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
let preload='';
const historical=process.env.ENFOS_HERO_AUTHORITY_REVISION;
if(historical)for(const name of ['enfos_sametc','economy/native_shop','lib/validation']) {
 const r=spawnSync('git',['show',`${historical}:game/scripts/vscripts/${name}.lua`],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);preload+=`package.preload['${name}']=function()\n${r.stdout}\nend\n`;
}
function lua(body){
 const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector(x,y,z)return{x=x,y=y,z=z}end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_MAX_TEAM_PLAYERS=24;DOTA_SHOP_HOME=0
DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;local warnings=0;Log.Warn=function()warnings=warnings+1 end
CustomNetTables={SetTableValue=function()return true end}
CustomGameEventManager={RegisterListener=function()end}
local hooks,counts,selected,valid={},{},{},{[0]=true,[1]=true}
local function visit(name,h)
 counts[name]=(counts[name]or 0)+1
 local fn=hooks[name];if fn then fn(h)end
end
local function once(name,fn)hooks[name]=function(h)hooks[name]=nil;fn(h)end end
local function count(name)return counts[name]or 0 end
local function hero(id)
 local h={id=id,team=2,slots={},swaps=0,xp=0,position=Vector(4000,7000,726),alive=true}
 function h:IsNull()visit('null',self);return self.deleted==true end
 function h:IsAlive()assert(not self.deleted,'queried removed hero');visit('alive',self);return self.alive end
 function h:IsRealHero()visit('real',self);return not self.creep end
 function h:IsIllusion()visit('illusion',self);return self.illusion==true end
 function h:IsClone()visit('clone',self);return self.clone==true end
 function h:IsTempestDouble()visit('double',self);return self.double==true end
 function h:GetPlayerID()visit('owner',self);return self.id end
 function h:GetTeamNumber()visit('hero_team',self);return self.team end
 function h:GetAbsOrigin()assert(not self.deleted,'origin read from removed hero');visit('origin',self);return self.position end
 function h:GetItemInSlot(slot)assert(not self.deleted,'inventory read from removed hero');local it=self.slots[slot];visit('slot',self);return it end
 function h:SwapItems(a,b)
  assert(not self.deleted and selected[self.id]==self,'write to outgoing hero')
  self.swaps=self.swaps+1;self.slots[a],self.slots[b]=self.slots[b],self.slots[a];visit('swap',self)
 end
 return h
end
local old=hero(0);local replacement=hero(0);replacement.position=Vector(100,200,300)
local teammate=hero(1);selected[0]=old;selected[1]=teammate
local function item()return{charges=17,bonus=12,IsNull=function()visit('item_null');return false end}end
old.slots[9]=item();old.slots[10]=item();replacement.slots[9]=item()
PlayerResource={IsValidPlayerID=function(_,id)
 assert(type(id)=='number'and id>=0 and id<24 and id%1==0,'malformed native player query')
 visit('valid');return valid[id]==true end,
 GetSelectedHeroEntity=function(_,id)visit('selection');return selected[id]end,
 GetTeam=function()visit('player_team');return 2 end}
local players=PlayerResource
for _,name in ipairs({'economy/economy_manager','stats/match_report','waves/life_core','waves/wave_manager','tools/hero_test_room'})do
 package.loaded[name]={RetryPublications=function()return true end}
end
package.loaded['economy/economy_manager'].RetryPendingCurrencyOperations=function()end
package.loaded['economy/economy_manager'].RetryPendingTomePurchases=function()end
package.loaded['economy/ascended_shop']={RetryPendingSales=function()end,
 RecoverPendingItem=function(_,id,h)visit('recover',h)end}
package.loaded['waves/rewards']={FlushGoldCredits=function()end,FlushXP=function(_,id)visit('xp',selected[id])end}
package.loaded['heroes/health']={OnSpawn=function(h)visit('health',h)end}
function AddFOWViewer()end
local created={}
function SpawnDOTAShopTriggerRadiusApproximate(origin,radius)
 assert(radius==256);visit('factory')
 local t={position=origin}
 function t:IsNull()visit('trigger_null');return self.deleted==true end
 function t:SetShopType(kind)assert(kind==0);self.kind=kind;visit('type')end
 function t:SetAbsOrigin(value)self.position=value;visit('move')end
 created[#created+1]=t;return t
end
${preload}
local B=require('boons/boon_manager');local V=require('lib/validation')
local Shop=require('economy/native_shop');require('enfos_sametc')
local root=setmetatable({playerHeroes={},initializedHeroAbilityPoints={}},{__index=EnfosSametC})
local function replace()selected[0]=replacement end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
 input:setup+body+"\nprint('HERO_AUTHORITY_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/HERO_AUTHORITY_PASS/);
}
test('healthy root and paused inventory preserve original opaque item state and reuse native coverage',()=>lua(`
local it=old.slots[9];assert(root:OnThink()==0.25 and old.slots[0]==it and old.swaps==2)
assert(it.charges==17 and it.bonus==12);paused=true;root:OnThink();assert(old.swaps==2 and count('factory')==2)
`));
for(const stage of ['recover','xp','health','move'])test(`root stops outgoing actor dispatch after ${stage} changes selection and resumes on the new actor next tick`,()=>lua(`
once('${stage}',replace);assert(root:OnThink()==0.25)
assert(old.swaps==0 and replacement.slots[9] and selected[0]==replacement)
assert(root:OnThink()==0.25 and replacement.swaps==1 and old.slots[9] and old.slots[10])
`));
for(const stage of ['recover','xp','health','move'])test(`a removed outgoing hero inside ${stage} cannot abort the root or query its old inventory`,()=>lua(`
once('${stage}',function()old.deleted=true;replace()end)
assert(root:OnThink()==0.25 and old.swaps==0)
assert(root:OnThink()==0.25 and replacement.swaps==1)
`));
test('reentrant cache replacement retires the older delivery instead of continuing with its captured map',()=>lua(`
once('recover',function()root:RefreshPlayerHeroes()end)
root:OnThink();assert(old.swaps==0 and count('health')<=1)
root:OnThink();assert(old.swaps==2)
`));
for(const operation of ['stash','shop']){
 const call=operation==='stash'?'root:TransferStashToInventory(old)':'Shop:FollowHero(old)';
 test(`direct ${operation} rejects a real outgoing hero even when it still owns the same valid player ID`,()=>lua(`
replace();${call};assert(old.swaps==0 and count('factory')==0 and count('move')==0)
`));
 for(const flags of ['illusion','clone','double','creep','isBoss'])test(`direct ${operation} excludes selected ${flags}`,()=>lua(`
old.${flags}=true;${call};assert(old.swaps==0 and count('factory')==0)
`));
 test(`direct ${operation} rejects spectator or inconsistent native team authority`,()=>lua(`
old.team=4;${call};assert(old.swaps==0 and count('factory')==0)
old.team=2;PlayerResource.GetTeam=function()return 3 end;${call};assert(old.swaps==0 and count('factory')==0)
`));
 test(`direct ${operation} stops if native player service changes during a permission lookup`,()=>lua(`
once('selection',function()PlayerResource={}end);${call};assert(old.swaps==0 and count('factory')==0)
`));
}
for(const stage of ['slot','item_null','swap'])test(`stash observes ${stage} actor handoff before another swap and retains all unsubmitted items`,()=>lua(`
once('${stage}',replace);root:TransferStashToInventory(old)
assert(old.swaps==${stage==='swap'?1:0} and replacement.slots[9])
`));
for(const stage of ['slot','item_null','swap'])test(`stash observes removal inside ${stage} without another query or swap on the deleted actor`,()=>lua(`
once('${stage}',function()old.deleted=true;replace()end)
root:TransferStashToInventory(old);assert(old.swaps==${stage==='swap'?1:0})
`));
test('backpack promotion observes a handoff before a second native swap',()=>lua(`
old.slots={};old.slots[6]=item();old.slots[7]=item();once('swap',replace)
root:TransferStashToInventory(old);assert(old.swaps==1 and old.slots[7])
`));
for(const stage of ['origin','trigger_null','type'])test(`shop observes actor handoff inside ${stage} and never moves coverage onto the outgoing actor`,()=>lua(`
once('${stage}',replace);assert(not Shop:FollowHero(old));assert(count('move')==0)
`));
test('factory actor handoff retains one initialized HOME handle for the new selected hero without an outgoing move',()=>lua(`
once('factory',replace);assert(not Shop:FollowHero(old)and count('move')==0)
assert(Shop.playerTriggers[0]==created[1]and created[1].kind==0)
assert(Shop:FollowHero(replacement)and count('factory')==1 and created[1].position==replacement.position)
`));
test('cached shop validity lookup cannot cause an outgoing hero origin read or movement after replacement',()=>lua(`
assert(Shop:FollowHero(old));once('trigger_null',function()old.deleted=true;replace()end)
assert(not Shop:FollowHero(old)and count('move')==1 and count('factory')==1)
assert(Shop:FollowHero(replacement)and count('factory')==1)
`));
for(const stage of ['real','illusion','clone','double','owner','hero_team','player_team'])test(`fresh discovery rejects selection changed during ${stage} validation`,()=>lua(`
once('${stage}',replace);assert(root:GetSelectedPlayerHero(0)==nil)
assert(root:GetSelectedPlayerHero(0)==replacement)
`));
test('missing or throwing native selection does not abort healthy peer delivery or use a stale cached actor',()=>lua(`
local get=players.GetSelectedHeroEntity
players.GetSelectedHeroEntity=function(self,id)if id==0 then error('selection_fixture_error')end;return get(self,id)end
teammate.slots[9]=item();assert(root:OnThink()==0.25 and old.swaps==0 and teammate.swaps==1)
players.GetSelectedHeroEntity=nil;assert(root:OnThink()==0.25 and old.swaps==0)
players.GetSelectedHeroEntity=get;assert(root:OnThink()==0.25 and old.swaps==2)
`));
test('unknown class methods and invalid native player IDs cannot authorize direct stash delivery',()=>lua(`
old.IsClone=nil;root:TransferStashToInventory(old);assert(old.swaps==0)
old.IsClone=function()return false end;old.id=24;root:TransferStashToInventory(old);assert(old.swaps==0)
`));
test('dead primary remains discoverable while direct stash delivery stops and later respawn restores original items',()=>lua(`
old.alive=false;assert(root:GetSelectedPlayerHero(0)==old);root:TransferStashToInventory(old);assert(old.swaps==0)
old.alive=true;root:TransferStashToInventory(old);assert(old.swaps==2)
`));
test('snapshot identifies shared selected-hero authority separately from prior root and tracking versions',{skip:!!historical},()=>lua(`
local c=require('waves/balance_config').Snapshot('normal',1,1)
assert(c.selectedHeroAuthorityVersion=='selected-hero-authority-2026-11-28-1')
assert(c.rootTerminalVersion=='root-terminal-boundary-2026-11-28-1')
`));

test('malformed discovery IDs are rejected before native integer queries',()=>lua(`
for _,id in ipairs({-1,24,63,0.5,'0',true,0/0,math.huge,-math.huge,{}})do assert(root:GetSelectedPlayerHero(id)==nil)end
assert(root:GetSelectedPlayerHero(nil)==nil and count('valid')==0 and count('selection')==0)
`));
test('failed lookup diagnostics cannot abort discovery, replay a write or prevent later recovery',()=>lua(`
players.GetSelectedHeroEntity=function()error(setmetatable({},{__tostring=function()error('diagnostic conversion failed')end}))end
Log.Warn=function()error('warning failed')end
for i=1,3 do assert(root:OnThink()==0.25)end
assert(V.selectedHeroLookupFailures>0 and old.swaps==0 and count('factory')==0)
players.GetSelectedHeroEntity=function(_,id)return selected[id]end
assert(root:OnThink()==0.25 and old.swaps==2)
`));
test('a death during recovery defers the remaining periodic actor writes until a later respawn',()=>lua(`
once('recover',function(h)h.alive=false end);root:OnThink()
local dead=not old.alive and old or teammate;assert(dead.swaps==0)
dead.alive=true;root:OnThink();assert(old.swaps==2)
`));

test('real health diagnostics wait for authoritative selection and emit once through actual root delivery without point mutation',()=>lua(`
selected[0]=nil;selected[1]=nil
old.GetUnitName=function()return 'npc_dota_hero_sven'end
old.GetLevel=function()return 6 end;old.points=5;old.GetAbilityPoints=function(self)return self.points end
old.FindAbilityByName=function()return nil end
function IsServer()return true end
package.loaded['heroes/health']=nil;require('heroes/health')
local emit=print;local reports=0
print=function(line)if tostring(line):find('[HERO_HEALTH] player=',1,true)then reports=reports+1 end end
assert(root:OnThink()==0.25 and reports==0 and not old.enfosHealthReported)
selected[0]=old;assert(root:OnThink()==0.25 and reports==1 and old.enfosHealthReported)
for i=1,5 do root:OnThink()end
assert(reports==1 and old.points==5 and old:GetLevel()==6 and old.swaps==2)
print=emit
`));
