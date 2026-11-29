import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_AGHANIM_AUTHORITY_REVISION;
let override='';
if(revision){const r=spawnSync('git',['show',revision+':game/scripts/vscripts/heroes/aghanim_manager.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override="package.preload['heroes/aghanim_manager']=function()\n"+r.stdout+'\nend\n';}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false;local frames={}
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end,
 GetGameModeEntity=function()return {SetContextThink=function(_,_,fn)frames[#frames+1]=fn end}end}
local warnings=0;require('lib/log');Log.Info=function()end;Log.Warn=function()warnings=warnings+1 end
local s='modifier_enfos_scepter_upgrade';local d='modifier_enfos_shard_upgrade'
local adds,removes,ownershipReads=0,0,0;local addMode,removeMode={},{},{}
local hero={mods={},scepter=true,shard=true,index=901}
function hero:IsNull()return self.deleted==true end
function hero:IsAlive()return true end
function hero:GetEntityIndex()return self.index end
function hero:GetUnitName()return 'fixture_hero' end
function hero:HasScepter()ownershipReads=ownershipReads+1;return self.scepter end
function hero:HasItemInInventory(name)return name=='item_aghanims_shard'and self.shard end
function hero:HasModifier(name)return self.mods[name]==true end
function hero:AddNewModifier(_,_,name,values)
 adds=adds+1
 if addMode[name]=='before'then error('add refused before effect')end
 if addMode[name]=='refuse'then return nil end
 self.mods[name]=true
 if self.onAdd then self:onAdd(name,values)end
 if addMode[name]=='after'then error('add raised after effect')end
 return {}
end
function hero:RemoveModifierByName(name)
 removes=removes+1
 if removeMode[name]=='before'then error('remove refused before effect')end
 if removeMode[name]=='refuse'then return end
 self.mods[name]=nil
 if self.onRemove then self:onRemove(name)end
 if removeMode[name]=='after'then error('remove raised after effect')end
end
function hero:IsRealHero()return not self.nonhero end
function hero:IsIllusion()return self.illusion==true end
function hero:IsClone()return self.clone==true end
function hero:IsTempestDouble()return self.double==true end
function hero:GetPlayerID()return self.id or 0 end
function hero:GetTeamNumber()return 2 end
local selected=hero
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)if id==0 then return selected end end}
local hooks,counts={},{}
local function visit(stage,...)
 counts[stage]=(counts[stage]or 0)+1;if hooks[stage]then hooks[stage](...)end
end
local function once(stage,fn)hooks[stage]=function(...)hooks[stage]=nil;fn(...)end end
for _,entry in ipairs({{'IsNull','null'},{'IsAlive','alive'},{'GetEntityIndex','index'},{'GetUnitName','name'},
 {'HasScepter','scepter'},{'HasItemInInventory','shard'},{'HasModifier','presence'},{'AddNewModifier','add'},{'RemoveModifierByName','remove'}})do
 local method,stage=entry[1],entry[2];local fn=hero[method]
 hero[method]=function(self,...)local result=fn(self,...);visit(stage,...);return result end
end
local read=PlayerResource.GetSelectedHeroEntity
PlayerResource.GetSelectedHeroEntity=function(self,...)local result=read(self,...);visit('selection');return result end
Log.Info=function()visit('log')end

local A=require('heroes/aghanim_manager')
local function update(h)A:UpdateHeroAghanimState(h or hero,'Tank')end
local function oracle()
 function IsServer()return true end
 hero.GetUnitName=function()return'npc_dota_hero_oracle'end
 hero.mods.modifier_item_aghanims_shard_permanent_buff=true
 local rain={level=0,hidden=true,active=false,writes=0}
 function rain:IsNull()return false end
 function rain:GetLevel()visit('ability_level');return self.level end
 function rain:IsHidden()visit('ability_hidden');return self.hidden end
 function rain:IsActivated()visit('ability_active');return self.active end
 function rain:SetLevel(v)self.level=v;self.writes=self.writes+1;visit('ability_set_level')end
 function rain:SetHidden(v)self.hidden=v;self.writes=self.writes+1;visit('ability_set_hidden')end
 function rain:SetActivated(v)self.active=v;self.writes=self.writes+1;visit('ability_set_active')end
 hero.FindAbilityByName=function(_,name)
  if name=='enfos_oracle_false_promise'then return {IsNull=function()return false end}end
  if name=='oracle_rain_of_destiny'then return rain end
 end
 return rain
end
local function count(stage)return counts[stage]or 0 end
local B=require('boons/boon_manager')
local function untouched()assert(adds==0 and removes==0 and not hero.mods[s]and not hero.mods[d]and not A.activeScepters[901]and not A.activeShards[901])end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('AGHANIM_AUTHORITY_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/AGHANIM_AUTHORITY_PASS/);
}


const stop={end:'B:EndMatch()',native:'phase=11',pause:'paused=true',dead:'hero.IsAlive=function()return false end',selection:'selected=nil',provider:'PlayerResource={}',pending:"hero.enfosBlessingTransaction={phase='granting'}"};
test('healthy primary reconciliation preserves two gains, acknowledgement, no replay and two losses',()=>lua(`
update();assert(adds==2 and A.activeScepters[901]and A.activeShards[901]);update();assert(adds==2)
hero.scepter=false;hero.shard=false;update();assert(removes==2 and not A.activeScepters[901]and not A.activeShards[901]);update();assert(removes==2)
`));
for(const stage of ['null','alive','index','selection','scepter','shard','presence','log'])for(const state of ['pause','selection','end'])test(`${stage} ${state} cannot authorize new generic upgrade mutations`,()=>lua(`
once('${stage}',function()${stop[state]} end);assert(pcall(update));untouched()
`));
for(const state of ['dead','provider','pending','native'])test(`ownership query ${state} invalidation stops new native grants`,()=>lua(`
once('scepter',function()${stop[state]} end);assert(pcall(update));untouched()
`));
for(const stage of ['null','index','selection'])test(`${stage} reentry cannot reconcile before the parent's preparation is reserved`,()=>lua(`
once('${stage}',function()update();assert(adds==0 and removes==0,'nested update escaped preparation')end)
update();assert(adds==2 and A.activeScepters[901]and A.activeShards[901])
`));
for(const kind of ['illusion','clone','double','nonhero','isBoss'])test(`${kind} actor cannot acquire generic upgrades`,()=>lua(`
hero.${kind}=true;update();untouched()
`));
for(const name of ['s','d'])test(`loss of physical ownership in ${name} presence inspection prevents the pending grant`,()=>lua(`
hooks.presence=function(modifier)if modifier==${name} then hooks.presence=nil;hero.${name==='s'?'scepter':'shard'}=false end end
update();assert(not hero.mods[${name}]and not A.${name==='s'?'activeScepters':'activeShards'}[901])
`));
for(const name of ['s','d'])test(`regained physical ownership in ${name} inspection prevents stale loss removal`,()=>lua(`
update();hero.scepter=false;hero.shard=false;hooks.presence=function(modifier)if modifier==${name} then hooks.presence=nil;hero.${name==='s'?'scepter':'shard'}=true end end
update();assert(hero.mods[${name}])
`));
for(const state of ['pause','selection','end'])test(`first submitted native grant ${state} stops a peer grant and defers unsafe acknowledgement`,()=>lua(`
once('add',function()${stop[state]} end);update()
assert(adds==1 and hero.mods[s]and not hero.mods[d]and not A.activeScepters[901])
`));
for(const state of ['pause','selection','end'])test(`first submitted loss ${state} stops the next removal`,()=>lua(`
update();hero.scepter=false;hero.shard=false;once('remove',function()${stop[state]} end);update()
assert(removes==1 and not hero.mods[s]and hero.mods[d])
`));
test('same-object Init during admitted native grant preserves preparation and tracking ownership',()=>lua(`
once('add',function()A:Init();update()end);update()
assert(adds==2 and A.activeScepters[901]and A.activeShards[901])
`));
test('new authority version is independently snapshotted',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).aghanimAuthorityVersion=='aghanim-authority-2026-11-29-1')
`));

test('Oracle native Rain presentation keeps its one-rank visibility/activation state without repeated setters',()=>lua(`
local rain=oracle();update();assert(rain.level==1 and not rain.hidden and rain.active and rain.writes==3)
update();assert(rain.writes==3 and adds==2)
`));
for(const stage of ['ability_level','ability_hidden','ability_active'])test(`Oracle ${stage} pause stops its next native presentation write`,()=>lua(`
local rain=oracle();once('${stage}',function()paused=true end);update()
assert(rain.writes==${{ability_level:0,ability_hidden:1,ability_active:2}[stage]} and adds==0)
`));
for(const stage of ['ability_set_level','ability_set_hidden'])test(`Oracle ${stage} actor loss stops remaining native setters and generic grants`,()=>lua(`
local rain=oracle();once('${stage}',function()selected=nil end);update()
assert(rain.writes==${stage==='ability_set_level'?1:2} and adds==0)
`));

for(const stage of ['ability_level','ability_hidden','ability_active','ability_set_level'])test(`Lich managed presentation stops after ${stage} actor loss while retaining existing slot`,()=>lua(`
local spire=oracle();hero.GetUnitName=function()return'npc_dota_hero_lich'end
hero.FindAbilityByName=function(_,name)if name=='enfos_lich_ice_spire'then return spire end end
once('${stage}',function()selected=nil end);update()
assert(spire.writes==${{ability_level:0,ability_hidden:1,ability_active:2,ability_set_level:1}[stage]})
assert(not A.activeShards[901])
`));

for(const [getter,writes]of [['GetLevel',0],['IsHidden',1],['IsActivated',2]])test(`unknown Oracle ${getter} cannot authorize its native setter or later presentation`,()=>lua(`
local rain=oracle();rain.${getter}=function()return nil end
local ran=pcall(update);assert(not ran and rain.writes==${writes} and not next(A.upgradeInFlight)and not next(A.upgradePreparing))
`));
for(const [getter,writes]of [['GetLevel',0],['IsHidden',1],['IsActivated',2]])test(`unknown managed Lich ${getter} cannot authorize its native setter or later presentation`,()=>lua(`
local spire=oracle();hero.GetUnitName=function()return'npc_dota_hero_lich'end
hero.FindAbilityByName=function(_,name)if name=='enfos_lich_ice_spire'then return spire end end
spire.${getter}=function()return nil end
pcall(update);assert(spire.writes==${writes} and not next(A.upgradeInFlight)and not next(A.upgradePreparing))
`));
