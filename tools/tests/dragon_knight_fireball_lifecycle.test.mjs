import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_DK_FIREBALL_REVISION;
let override='';
if(revision){for(const [module,file]of [
 ['abilities/heroes/dragon_knight/integration','game/scripts/vscripts/abilities/heroes/dragon_knight/integration.lua'],
 ['heroes/aghanim_manager','game/scripts/vscripts/heroes/aghanim_manager.lua']]){
 const r=spawnSync('git',['show',revision+':'+file],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
 override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';}}
function lua(body){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end;LUA_MODIFIER_MOTION_NONE=0
local server=true;function IsServer()return server end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');local warnings=0;Log.Info=function()end;Log.Warn=function()warnings=warnings+1 end
package.loaded['lib/hero_trace']={Log=function()end}
local hooks,counts={},{}
local function visit(stage,...)counts[stage]=(counts[stage]or 0)+1;if hooks[stage]then hooks[stage](...)end end
local function once(stage,fn)hooks[stage]=function(...)hooks[stage]=nil;fn(...)end end
local function count(stage)return counts[stage]or 0 end
local h={abilities={},mods={},shard=true,alive=true};local selected=h
function h:IsNull()visit('hero_null');return self.deleted==true end
function h:IsAlive()return self.alive end
function h:IsRealHero()return not self.nonhero end
function h:IsIllusion()return self.illusion==true end
function h:IsClone()return self.clone==true end
function h:IsTempestDouble()return self.double==true end
function h:GetPlayerID()return 0 end
function h:GetTeamNumber()return 2 end
function h:GetEntityIndex()return 711 end
function h:GetUnitName()return self.name or 'npc_dota_hero_dragon_knight'end
function h:HasScepter()return false end
function h:HasItemInInventory()return false end
function h:HasModifier(name)return(self.shard and name=='modifier_item_aghanims_shard_permanent_buff')or self.mods[name]==true end
function h:AddNewModifier(_,_,name)self.mods[name]=true;return {}end
function h:RemoveModifierByName(name)self.mods[name]=nil end
function h:FindAbilityByName(name)local a=self.abilities[name];visit('find',name);return a end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)return id==0 and selected or nil end}
local kitName,fireballName='enfos_dk_elder_dragon_form','dragon_knight_fireball'
local mode={}
local function ability(name)
 local a={name=name,rank=0,hidden=true,active=false,caster=h}
 function a:IsNull()local v=self.deleted==true;visit('ability_null');return v end
 function a:GetCaster()local v=self.caster;visit('ability_caster');return v end
 function a:GetAbilityName()return self.name end
 function a:GetLevel()local v=self.rank;visit('rank');return v end
 function a:IsHidden()local v=self.hidden;visit('hidden');return v end
 function a:IsActivated()local v=self.active;visit('active');return v end
 local function set(self,key,v)
  visit('write',key);if mode[key]=='before'then error('setter before')end
  if mode[key]~='refuse'then self[key]=v end;visit('set_'..key)
  if mode[key]=='after'then error('setter after')end
 end
 function a:SetLevel(v)set(self,'rank',v)end
 function a:SetHidden(v)set(self,'hidden',v)end
 function a:SetActivated(v)set(self,'active',v)end
 return a
end
local kit=ability(kitName);h.abilities[kitName]=kit
function h:AddAbility(name)
 assert(name==fireballName);visit('add')
 if mode.add=='before'then error('factory before')end
 if mode.add=='refuse'then return nil end
 local a=ability(name);self.abilities[name]=a;visit('created',a)
 if mode.add=='after'then error('factory after')end
 if mode.add=='nil'then return nil end
 return a
end
${override}
local I=require('abilities/heroes/dragon_knight/integration');local A=require('heroes/aghanim_manager');local B=require('boons/boon_manager')
local function reconcile(has,admit)if has==nil then has=h.shard end;return I.ReconcileFireball(h,has,admit)end
local function update()A:UpdateHeroAghanimState(h,'Tank')end
local function fireball()return h.abilities[fireballName]end
local function ready()local a=fireball();assert(a and a.rank==1 and not a.hidden and a.active)end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('DK_FIREBALL_LIFECYCLE_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/DK_FIREBALL_LIFECYCLE_PASS/);
}
const stop={end:'B:EndMatch()',pause:'paused=true',dead:'h.alive=false',selection:'selected=nil',provider:'PlayerResource={}',native:'phase=11',shard:'h.shard=false'};
test('native KEEP grant/loss/reacquire retains one exact slot, rank and cooldown ownership',()=>lua(`
assert(reconcile());ready();local writes=count('write');assert(reconcile());assert(count('add')==1 and count('write')==writes)
h.shard=false;assert(reconcile(false));assert(fireball().hidden and not fireball().active and fireball().rank==1)
h.shard=true;assert(reconcile());ready();assert(count('add')==1)
`));
for(const state of Object.keys(stop))test(`managed native allocation ${state} stops all later presentation/rank writes`,()=>lua(`
once('created',function()${stop[state]} end);update();assert(count('add')==1 and count('write')==0)
`));
for(const stage of ['rank','hidden','active'])for(const state of ['end','pause','selection'])test(`${stage} ${state} observation cannot authorize next native setter`,()=>lua(`
h.abilities[fireballName]=ability(fireballName);local writes;once('${stage}',function()writes=count('write');${stop[state]} end)
assert(reconcile()==false);assert(count('write')==writes)
`));
for(const stage of ['set_rank','set_hidden'])test(`${stage} stops continuation and later retry uses the existing native slot`,()=>lua(`
once('${stage}',function()paused=true end);assert(reconcile()==false);local writes=count('write');assert(count('add')==1)
paused=false;assert(reconcile());ready();assert(count('add')==1 and count('${stage}')==1 and count('write')>=writes)
`));
for(const field of ['rank','hidden','active'])for(const outcome of ['before','after','refuse'])test(`${field} ${outcome} is observed and retries only unfinished state`,()=>lua(`
mode.${field}='${outcome}';local result=reconcile()
${outcome==='after'?"assert(result);ready()":"assert(not result)"}
local a=fireball();mode.${field}=nil;assert(reconcile());ready();assert(fireball()==a and count('add')==1)
`));
for(const outcome of ['before','after','refuse','nil'])test(`native factory ${outcome} uses observed slot rather than return or exception`,()=>lua(`
mode.add='${outcome}';local result=reconcile();${['after','nil'].includes(outcome)?'assert(result);ready()':'assert(not result and not fireball())'}
mode.add=nil;local a=fireball();assert(reconcile());ready();assert(count('add')==${['after','nil'].includes(outcome)?1:2});if a then assert(a==fireball())end
`));
for(const kind of ['illusion','clone','double','nonhero','isBoss'])test(`${kind} actor cannot allocate native Fireball`,()=>lua(`
h.${kind}=true;assert(not reconcile());assert(count('add')==0 and count('write')==0)
`));
for(const kind of ['kit','fireball'])test(`foreign ${kind} caster cannot authorize a write`,()=>lua(`
${kind==='kit'?"kit.caster={}":"h.abilities[fireballName]=ability(fireballName);fireball().caster={}"}
assert(not reconcile());assert(count('add')==0 and count('write')==0)
`));
test('detached exact-name slot cannot receive setters',()=>lua(`
local stale=ability(fireballName);h.abilities[fireballName]=stale
once('rank',function()h.abilities[fireballName]=ability(fireballName)end)
assert(not reconcile());assert(count('write')==0)
`));
test('nested reconciliation cannot allocate again before preparation is reserved',()=>lua(`
once('hero_null',function()assert(not reconcile());assert(count('add')==0)end)
assert(reconcile());ready();assert(count('add')==1)
`));
test('lost outer admission is rechecked within helper',()=>lua(`
local allowed=true;once('created',function()allowed=false end)
assert(not reconcile(true,function()return allowed end));assert(count('add')==1 and count('write')==0)
`));
test('nonboolean desired grant is rejected before native queries',()=>lua(`
assert(not reconcile(1));assert(count('add')==0 and count('write')==0)
`));
test('unknown native rank is not cast into a setter acknowledgement',()=>lua(`
h.abilities[fireballName]=ability(fireballName);fireball().rank=0/0
assert(not reconcile());assert(count('write')==0)
`));
test('unknown presentation cannot authorize setter writes',()=>lua(`
h.abilities[fireballName]=ability(fireballName);fireball().rank=1;fireball().hidden=nil
assert(not reconcile());assert(count('write')==0)
`));
test('late activation disturbing earlier presentation is detected and repaired without retraining',()=>lua(`
once('set_active',function()fireball().hidden=true end);assert(not reconcile());assert(count('set_rank')==1)
assert(reconcile());ready();assert(count('set_rank')==1 and count('set_active')==1)
`));
test('new Fireball lifecycle version is snapshotted without importing hero gameplay',{skip:!!revision},()=>lua(`
local c=require('waves/balance_config');assert(c.Snapshot('normal',1,1).dkFireballReconciliationVersion=='dk-fireball-reconciliation-2026-11-29-1')
`));
test('an inventory-only Shard cannot grant native Fireball before consumption',()=>lua(`
h.shard=false;h.HasItemInInventory=function(_,name)return name=='item_aghanims_shard'end
assert(not A:HasShard(h));update();assert(not fireball() and count('add')==0)
`));

test('client admission cannot allocate or keep a stale preparation token',()=>lua(`
server=false;assert(not reconcile());assert(not h.enfosDkFireballToken and count('add')==0 and count('write')==0)
`));
test('a replacement helper token cannot be cleared or used by the old continuation',()=>lua(`
local replacement={};once('created',function()h.enfosDkFireballToken=replacement end)
assert(not reconcile());assert(h.enfosDkFireballToken==replacement and count('write')==0)
h.enfosDkFireballToken=nil;assert(reconcile());ready();assert(count('add')==1)
`));
test('unknown lookup after an installed native slot does not allocate again on recovery',()=>lua(`
local find=h.FindAbilityByName;once('created',function()h.FindAbilityByName=function(self,name)if name==fireballName then error('unknown lookup')end;return find(self,name)end end)
assert(not reconcile());assert(count('add')==1 and fireball()~=nil)
h.FindAbilityByName=find;assert(reconcile());ready();assert(count('add')==1)
`));
test('loss cannot acknowledge a later native setter undoing hidden presentation',()=>lua(`
assert(reconcile());h.shard=false;once('set_active',function()fireball().hidden=false end)
assert(not reconcile(false));local rankWrites=count('set_rank');assert(reconcile(false))
assert(fireball().hidden and not fireball().active and count('set_rank')==rankWrites and count('add')==1)
`));
test('failures are bounded per outage and optional diagnostics cannot reject a healthy result',()=>lua(`
mode.rank='refuse';assert(not reconcile());assert(not reconcile());assert(warnings==1 and h.enfosDkFireballFailure)
mode.rank=nil;package.loaded['lib/hero_trace'].Log=function()error('optional trace')end
assert(reconcile());ready();assert(not h.enfosDkFireballFailure)
h.shard=false;mode.hidden='refuse';Log.Warn=function()warnings=warnings+1;error('optional warning')end
assert(not reconcile(false));assert(not reconcile(false));assert(warnings==2 and not h.enfosDkFireballToken)
mode.hidden=nil;assert(reconcile(false));assert(not h.enfosDkFireballFailure)
`));
