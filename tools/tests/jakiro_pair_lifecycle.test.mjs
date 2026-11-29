import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_JAKIRO_PAIR_REVISION;
let override='';
if(revision){for(const[module,file]of [
 ['abilities/heroes/jakiro/e_pair','game/scripts/vscripts/abilities/heroes/jakiro/e_pair.lua'],
 ['heroes/aghanim_manager','game/scripts/vscripts/heroes/aghanim_manager.lua']]){
 const r=spawnSync('git',['show',revision+':'+file],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
 override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';}}
function lua(body){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end;LUA_MODIFIER_MOTION_NONE=0
local server=true;function IsServer()return server end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused,now=10,false,10
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end,GetGameTime=function()return now end}
require('lib/log');local warnings=0;Log.Info=function()end;Log.Warn=function()warnings=warnings+1 end
package.loaded['lib/hero_trace']={Log=function()end}
local hooks,counts={},{}
local function visit(stage,...)counts[stage]=(counts[stage]or 0)+1;if hooks[stage]then hooks[stage](...)end end
local function once(stage,fn)hooks[stage]=function(...)hooks[stage]=nil;fn(...)end end
local function count(stage)return counts[stage]or 0 end
local h={abilities={},mods={},shard=false,alive=true};local selected=h
function h:IsNull()visit('hero_null');return self.deleted==true end
function h:IsAlive()return self.alive end
function h:IsRealHero()return not self.nonhero end
function h:IsIllusion()return self.illusion==true end
function h:IsClone()return self.clone==true end
function h:IsTempestDouble()return self.double==true end
function h:GetPlayerID()return 0 end
function h:GetTeamNumber()return 2 end
function h:GetEntityIndex()return 721 end
function h:GetUnitName()return self.name or 'npc_dota_hero_jakiro'end
function h:HasScepter()return false end
function h:HasItemInInventory()return false end
function h:HasModifier(name)local v=(self.shard and name=='modifier_item_aghanims_shard_permanent_buff')or self.mods[name]==true;visit('entitlement');return v end
function h:AddNewModifier(_,_,name)self.mods[name]=true;return {}end
function h:RemoveModifierByName(name)self.mods[name]=nil end
function h:FindAbilityByName(name)local a=self.abilities[name];visit('find',name);return a end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)return id==0 and selected or nil end}
local names={fire='enfos_jakiro_liquid_fire',frost='enfos_jakiro_liquid_frost'}
local mode={}
local function ability(kind)
 local a={kind=kind,name=names[kind],rank=kind=='fire'and 1 or 0,hidden=kind=='frost',active=kind=='fire',caster=h,expires=now}
 function a:IsNull()local v=self.deleted==true;visit(self.kind..'_null');return v end
 function a:GetCaster()local v=self.caster;visit(self.kind..'_caster');return v end
 function a:GetAbilityName()return self.name end
 function a:GetLevel()local v=self.rank;visit(self.kind..'_rank');return v end
 function a:IsHidden()local v=self.hidden;visit(self.kind..'_hidden');return v end
 function a:IsActivated()local v=self.active;visit(self.kind..'_active');return v end
 local function set(self,key,v)
  visit('write',self.kind,key);local outcome=mode[self.kind..'_'..key]
  if outcome=='before'then error('setter before')end
  if outcome~='refuse'then self[key]=v end;visit('set_'..self.kind..'_'..key)
  if outcome=='after'then error('setter after')end
 end
 function a:SetLevel(v)set(self,'rank',v)end
 function a:SetHidden(v)set(self,'hidden',v)end
 function a:SetActivated(v)set(self,'active',v)end
 function a:GetCooldownTimeRemaining()local v=self.badCooldown or math.max(0,self.expires-now);visit(self.kind..'_cooldown');return v end
 function a:StartCooldown(v)
  visit('cooldown_write',self.kind,v);local outcome=mode[self.kind..'_cooldown']
  if outcome=='before'then error('cooldown before')end
  if outcome~='refuse'then self.expires=now+v end;visit('set_'..self.kind..'_cooldown')
  if outcome=='after'then error('cooldown after')end
 end
 return a
end
local fire=ability('fire');h.abilities[names.fire]=fire
function h:AddAbility(name)
 assert(name==names.frost);visit('add')
 if mode.add=='before'then error('factory before')end
 if mode.add=='refuse'then return nil end
 local a=ability('frost');self.abilities[name]=a;visit('created',a)
 if mode.add=='after'then error('factory after')end
 if mode.add=='nil'then return nil end
 return a
end
${override}
local P=require('abilities/heroes/jakiro/e_pair');local A=require('heroes/aghanim_manager');local B=require('boons/boon_manager')
local function reconcile(admit)return P.Reconcile(h,admit)end
local function update()A:UpdateHeroAghanimState(h,'Support')end
local function frost()return h.abilities[names.frost]end
local function ready()local a=frost();assert(a and a.rank==math.min(fire.rank,10)and a.hidden==(fire.rank==0)and a.active==(fire.rank>0))end
local function mirror(a)return P.MirrorCooldown(a or fire)end
local function installed()assert(reconcile());ready()end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('JAKIRO_PAIR_LIFECYCLE_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/JAKIRO_PAIR_LIFECYCLE_PASS/);
}
const stop={end:'B:EndMatch()',pause:'paused=true',dead:'h.alive=false',selection:'selected=nil',provider:'PlayerResource={}',native:'phase=11'};
test('paired baseline Frost follows E0-10 without another slot, point or steady native write',()=>lua(`
for rank=0,10 do fire.rank=rank;assert(reconcile());ready()end
local writes=count('write');assert(reconcile());ready();assert(count('add')==1 and count('write')==writes)
`));
for(const state of Object.keys(stop))test(`managed allocation ${state} stops all later Frost and cooldown writes`,()=>lua(`
fire.expires=now+3;once('created',function()${stop[state]} end);update()
assert(count('add')==1 and count('write')==0 and count('cooldown_write')==0)
`));
for(const stage of ['fire_rank','frost_rank','frost_hidden','frost_active'])for(const state of ['end','pause','selection'])test(`${stage} ${state} cannot authorize a subsequent property write`,()=>lua(`
h.abilities[names.frost]=ability('frost');local writes
once('${stage}',function()writes=count('write');${stop[state]} end)
assert(not reconcile());assert(count('write')==writes)
`));
for(const stage of ['set_frost_rank','set_frost_hidden'])test(`${stage} interruption retries only incomplete state in the installed slot`,()=>lua(`
once('${stage}',function()paused=true end);assert(not reconcile());local a=frost()
paused=false;assert(reconcile());ready();assert(frost()==a and count('add')==1 and count('${stage}')==1)
`));
for(const field of ['rank','hidden','active'])for(const outcome of ['before','after','refuse'])test(`Frost ${field} ${outcome} is observed and retries missing work`,()=>lua(`
mode.frost_${field}='${outcome}';local result=reconcile()
${outcome==='after'?'assert(result);ready()':'assert(not result)'}
mode.frost_${field}=nil;local a=frost();assert(reconcile());ready();assert(frost()==a and count('add')==1)
`));
for(const outcome of ['before','after','refuse','nil'])test(`Frost factory ${outcome} acknowledgement comes from the owned slot`,()=>lua(`
mode.add='${outcome}';local result=reconcile();${['after','nil'].includes(outcome)?'assert(result);ready()':'assert(not result and not frost())'}
mode.add=nil;local a=frost();assert(reconcile());ready();assert(count('add')==${['after','nil'].includes(outcome)?1:2});if a then assert(frost()==a)end
`));
for(const state of Object.keys(stop))test(`direct shared cooldown getter ${state} stops native cooldown writes`,()=>lua(`
installed();fire.expires=now+3;once('fire_cooldown',function()${stop[state]} end)
mirror();assert(count('cooldown_write')==0)
`));
for(const kind of ['fire','frost'])test(`current ${kind} caster and held-slot identity are required`,()=>lua(`
installed();local a=${kind==='fire'?'fire':'frost()'};a.caster={};fire.expires=now+3
assert(not reconcile());mirror();assert(count('cooldown_write')==0)
`));
for(const invalid of ['0/0','math.huge','-1'])test(`invalid cooldown ${invalid} cannot reach StartCooldown`,()=>lua(`
installed();fire.badCooldown=${invalid};mirror();assert(count('cooldown_write')==0)
`));
test('ordinary longer clocks are shared in either direction; Shard independent clocks stay intact',()=>lua(`
installed();fire.expires=now+3;mirror();assert(frost().expires==fire.expires)
now=now+1;local writes=count('cooldown_write');mirror();assert(count('cooldown_write')==writes)
frost().expires=now+7;mirror(frost());assert(fire.expires==frost().expires)
h.shard=true;fire.expires=now+2;frost().expires=now+9;mirror();assert(fire.expires==now+2 and frost().expires==now+9)
h.shard=false;mirror();assert(fire.expires==now+9 and frost().expires==now+9)
`));
for(const outcome of ['before','after','refuse'])test(`shared cooldown ${outcome} never acknowledges unobserved readiness`,()=>lua(`
installed();fire.expires=now+3;mode.frost_cooldown='${outcome}';local result=reconcile()
${outcome==='after'?'assert(result)':'assert(not result)'}
mode.frost_cooldown=nil;local writes=count('cooldown_write');assert(reconcile());assert(frost().expires==fire.expires)
assert(count('cooldown_write')==writes+${outcome==='after'?0:1})
`));
test('Shard gained inside a cooldown read prevents the pending shared write',()=>lua(`
installed();fire.expires=now+3;once('fire_cooldown',function()h.shard=true end)
mirror();assert(count('cooldown_write')==0 and frost().expires==now)
`));
test('nested reconciliation is reserved before the first native actor query',()=>lua(`
once('hero_null',function()assert(not reconcile());assert(count('add')==0)end)
assert(reconcile());ready();assert(count('add')==1)
`));
test('lost captured manager admission prevents internal continuation',()=>lua(`
local allowed=true;once('created',function()allowed=false end)
assert(not reconcile(function()return allowed end));assert(count('write')==0 and count('add')==1)
`));
test('a detached source ability cannot synchronize a current peer cooldown',()=>lua(`
installed();local stale=fire;h.abilities[names.fire]=ability('fire');stale.expires=now+3
mirror(stale);assert(count('cooldown_write')==0)
`));
test('late native activation disturbing rank is detected before acknowledging the pair',()=>lua(`
once('set_frost_active',function()frost().rank=0 end);assert(not reconcile());assert(reconcile());ready();assert(count('add')==1)
`));
test('untrained E cannot leave the auxiliary active or visible',()=>lua(`
installed();fire.rank=0;assert(reconcile());ready();assert(frost().rank==0 and count('add')==1)
`));
test('client helper entry cannot allocate or submit server-only cooldown methods',()=>lua(`
server=false;assert(not reconcile());mirror();assert(count('add')==0 and count('cooldown_write')==0)
`));
test('version is independently captured in the data-only match configuration',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).jakiroPairReconciliationVersion=='jakiro-pair-reconciliation-2026-11-29-1')
`));

test('actual E OnUpgrade stops when native auxiliary allocation pauses the match',()=>lua(`
require('abilities/heroes/jakiro/e');once('created',function()paused=true end)
enfos_jakiro_liquid_fire.OnUpgrade(fire);assert(count('add')==1 and count('write')==0)
paused=false;enfos_jakiro_liquid_fire.OnUpgrade(fire);ready();assert(count('add')==1)
`));
test('nested direct cooldown synchronization cannot submit before the ability preparation is reserved',()=>lua(`
installed();fire.expires=now+3;once('fire_caster',function()mirror();assert(count('cooldown_write')==0)end)
mirror();assert(frost().expires==fire.expires and count('cooldown_write')==1)
`));
test('cooldown callback cannot acknowledge a newly inconsistent pair of clocks',()=>lua(`
installed();fire.expires=now+3;once('set_frost_cooldown',function()fire.expires=now+7 end)
assert(not reconcile());assert(reconcile());assert(frost().expires==now+7 and count('add')==1 and count('set_frost_rank')==1)
`));
test('unknown lookup after allocation is held without a duplicate Frost on recovery',()=>lua(`
local find=h.FindAbilityByName;once('created',function()h.FindAbilityByName=function(self,name)if name==names.frost then error('unknown lookup')end;return find(self,name)end end)
assert(not reconcile());assert(frost()and count('add')==1)
h.FindAbilityByName=find;assert(reconcile());ready();assert(count('add')==1)
`));
test('replaced pair and cooldown tokens are retained for their new owners',()=>lua(`
local replacement={};once('created',function()h.enfosJakiroPairToken=replacement end)
assert(not reconcile());assert(h.enfosJakiroPairToken==replacement and count('write')==0)
h.enfosJakiroPairToken=nil;installed();fire.expires=now+3
once('fire_cooldown',function()fire.enfosJakiroCooldownToken=replacement end)
mirror();assert(fire.enfosJakiroCooldownToken==replacement and count('cooldown_write')==0)
fire.enfosJakiroCooldownToken=nil;mirror();assert(frost().expires==fire.expires)
`));
test('foreign ability IDs cannot synchronize an owned Frost clock',()=>lua(`
installed();local other=ability('fire');other.name='unrelated_ability';h.abilities[other.name]=other;other.expires=now+8
mirror(other);assert(count('cooldown_write')==0 and frost().expires==now)
`));
test('unknown native ranks and liveness do not authorize auxiliary changes',()=>lua(`
fire.rank=0/0;assert(not reconcile());assert(count('write')==0 and count('add')==0)
fire.rank=1;fire.IsNull=function()return nil end;assert(not reconcile());assert(count('write')==0 and count('add')==0)
`));
test('pair failures are bounded and optional diagnostics cannot reject confirmed native readiness',()=>lua(`
mode.frost_rank='refuse';assert(not reconcile());assert(not reconcile());assert(warnings==1 and h.enfosJakiroPairFailure)
mode.frost_rank=nil;package.loaded['lib/hero_trace'].Log=function()error('optional trace')end
assert(reconcile());ready();assert(not h.enfosJakiroPairFailure)
fire.expires=now+3;mode.frost_cooldown='refuse';Log.Warn=function()warnings=warnings+1;error('optional warning')end
assert(not reconcile());assert(not reconcile());assert(warnings==2 and not h.enfosJakiroPairToken and not h.enfosJakiroCooldownToken and not fire.enfosJakiroCooldownToken)
mode.frost_cooldown=nil;assert(reconcile());assert(not h.enfosJakiroPairFailure and not h.enfosJakiroCooldownFailure)
`));
test('Shard lost inside its native entitlement query cannot acknowledge independent clocks',()=>lua(`
installed();h.shard=true;fire.expires=now+3;frost().expires=now+8
once('entitlement',function()h.shard=false end)
assert(not reconcile());assert(count('cooldown_write')==0)
assert(reconcile());assert(fire.expires==frost().expires and fire.expires==now+8)
`));
test('Frost replaced during the final actor query cannot receive a stale presentation setter',()=>lua(`
installed();local stale=frost();stale.hidden=true
once('frost_hidden',function()h.GetUnitName=function(self)self.GetUnitName=function()return 'npc_dota_hero_jakiro'end;self.abilities[names.frost]=ability('frost');return 'npc_dota_hero_jakiro'end end)
assert(not reconcile());assert(stale.hidden and count('set_frost_hidden')==1)
assert(reconcile());ready();assert(frost()~=stale and count('add')==1)
`));
