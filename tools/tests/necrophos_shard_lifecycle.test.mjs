import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_NECRO_SHARD_REVISION;
let override='';
if(revision){const r=spawnSync('git',['show',revision+':game/scripts/vscripts/abilities/heroes/necrolyte/shard.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override="package.preload['abilities/heroes/necrolyte/shard']=function()\n"+r.stdout+'\nend\n';}
function lua(body){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end
local server=true;function IsServer()return server end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
MODIFIER_PROPERTY_OVERRIDE_ABILITY_SPECIAL=1;MODIFIER_PROPERTY_OVERRIDE_ABILITY_SPECIAL_VALUE=2
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
local hooks,counts={},{}
local function visit(stage,...)
 counts[stage]=(counts[stage]or 0)+1;if hooks[stage]then hooks[stage](...)end
end
local function once(stage,fn)hooks[stage]=function(...)hooks[stage]=nil;fn(...)end end
local function count(stage)return counts[stage]or 0 end
local h={abilities={},mods={},alive=true,shard=true};local selected=h
function h:IsNull()visit('hero_null');return self.deleted==true end
function h:IsAlive()visit('alive');return self.alive end
function h:IsRealHero()return not self.nonhero end
function h:IsIllusion()return self.illusion==true end
function h:IsClone()return self.clone==true end
function h:IsTempestDouble()return self.double==true end
function h:GetPlayerID()return 0 end
function h:GetTeamNumber()return 2 end
function h:GetEntityIndex()return 701 end
function h:GetUnitName()return self.name or 'npc_dota_hero_necrolyte'end
function h:HasScepter()return false end
function h:HasItemInInventory()return false end
function h:HasModifier(name)
 local value=(self.shard and name=='modifier_item_aghanims_shard_permanent_buff')or self.mods[name]~=nil
 visit('entitlement');return value==true
end
function h:FindAbilityByName(name)local value=self.abilities[name];visit('find',name);return value end
function h:FindModifierByName(name)local value=self.mods[name];visit('find_bridge');return value end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)local value=id==0 and selected or nil;visit('selection');return value end}
local names={q='enfos_necro_death_pulse',provider='necrolyte_death_pulse',seeker='necrolyte_death_seeker'}
local mode={};local modifierName='modifier_enfos_necro_death_pulse_provider'
local function ability(kind)
 local a={kind=kind,name=names[kind],rank=kind=='q'and 1 or 0,hidden=kind=='seeker',active=kind~='seeker',caster=h}
 function a:IsNull()local value=self.deleted==true;visit(self.kind..'_null');return value end
 function a:GetCaster()local value=self.caster;visit(self.kind..'_caster');return value end
 function a:GetAbilityName()local value=self.name;visit(self.kind..'_name');return value end
 function a:GetLevel()local value=self.rank;visit(self.kind..'_rank');return value end
 function a:IsHidden()local value=self.hidden;visit(self.kind..'_hidden');return value end
 function a:IsActivated()local value=self.active;visit(self.kind..'_active');return value end
 local function set(self,field,value)
  visit('write',self.kind,field);visit('before_'..self.kind..'_'..field)
  local outcome=mode[self.kind..'_'..field]
  if outcome=='throw_before'then error('setter before effect')end
  if outcome~='refuse'then self[field]=value end
  visit('set_'..self.kind..'_'..field)
  if outcome=='throw_after'then error('setter after effect')end
 end
 function a:SetLevel(v)set(self,'rank',v)end
 function a:SetHidden(v)set(self,'hidden',v)end
 function a:SetActivated(v)set(self,'active',v)end
 function a:GetAbilityDamage()assert(server,'server-only damage getter');visit('damage');return self.rank==10 and 550 or 100 end
 function a:GetSpecialValueFor(key)visit('special');return key=='heal'and(self.rank==10 and 238 or 70)or(key=='area_of_effect'and 500 or 400)end
 return a
end
local pulse=ability('q');local seeker=ability('seeker')
h.abilities[names.q]=pulse;h.abilities[names.seeker]=seeker
function h:AddAbility(name)
 local kind=name==names.provider and 'provider'or name==names.seeker and 'seeker';assert(kind,'unexpected ability creation')
 visit('add_'..kind)
 if mode['add_'..kind]=='throw_before'then error('factory before effect')end
 if mode['add_'..kind]=='refuse'then return nil end
 local a=ability(kind);self.abilities[name]=a;visit('created_'..kind,a)
 if mode['add_'..kind]=='throw_after'then error('factory after effect')end
 if mode['add_'..kind]=='nil_after'then return nil end
 return a
end
function h:AddNewModifier(caster,source,name)
 local m=setmetatable({parent=self,caster=caster,source=source},{__index=modifier_enfos_necro_death_pulse_provider})
 function m:IsNull()local value=self.deleted==true;visit('bridge_null');return value end
 function m:GetParent()local value=self.parent;visit('bridge_parent');return value end
 function m:GetCaster()local value=self.caster;visit('bridge_caster');return value end
 function m:GetAbility()local value=self.source;visit('bridge_ability');return value end
 visit(name==modifierName and 'add_bridge'or 'add_generic')
 if name==modifierName and mode.bridge=='throw_before'then error('modifier before effect')end
 if name==modifierName and mode.bridge=='refuse'then return nil end
 self.mods[name]=m
 if name==modifierName then visit('created_bridge',m)end
 if name==modifierName and mode.bridge=='throw_after'then error('modifier after effect')end
 if name==modifierName and mode.bridge=='nil_after'then return nil end
 return m
end
${override}
local Shard=require('abilities/heroes/necrolyte/shard');local A=require('heroes/aghanim_manager');local B=require('boons/boon_manager')
local function reconcile(has)if has==nil then has=h.shard end;return Shard.Reconcile(h,has)end
local function update()return A:UpdateHeroAghanimState(h,'Mage')end
local function provider()return h.abilities[names.provider]end
local function prepared()
 local p=provider();assert(p and p.rank==math.min(pulse.rank,4)and p.hidden and not p.active)
 assert(h.mods[modifierName]and seeker.rank==1 and not seeker.hidden and seeker.active)
end
local function query(key,a)
 return h.mods[modifierName]:GetModifierOverrideAbilitySpecialValue({ability=a or provider(),ability_special_value=key})
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('NECRO_SHARD_LIFECYCLE_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/NECRO_SHARD_LIFECYCLE_PASS/);
}
test('native KEEP path retains one provider/bridge, capped four-rank provider and ten-rank Q query values',()=>lua(`
reconcile();prepared();assert(count('add_provider')==1 and count('add_bridge')==1)
assert(query('AbilityDamage')==100 and query('heal')==70 and query('area_of_effect')==500 and query('projectile_speed')==400)
local writes=count('write');reconcile();assert(count('write')==writes and count('add_provider')==1 and count('add_bridge')==1)
pulse.rank=10;reconcile();prepared();assert(provider().rank==4 and query('AbilityDamage')==550 and query('heal')==238)
h.shard=false;reconcile(false);assert(seeker.hidden and not seeker.active and seeker.rank==1)
h.shard=true;reconcile();prepared();assert(count('add_provider')==1 and count('add_bridge')==1)
`));
const stop={end:'B:EndMatch()',native:'phase=11',pause:'paused=true',dead:'h.alive=false',selection:'selected=nil',provider:'PlayerResource={}',entitlement:'h.shard=false',rank:'pulse.rank=0'};
for(const managed of [false,true])for(const state of Object.keys(stop))test(`${managed?'managed':'direct'} trained-Q ${state} invalidation cannot create a new native provider`,()=>lua(`
once('q_rank',function()${stop[state]} end)
local ran=pcall(${managed?'update':'reconcile'});assert(ran and count('add_provider')==0 and count('add_bridge')==0 and count('write')==0)
`));
for(const stage of ['created_provider','created_bridge','set_provider_hidden','set_provider_active','set_provider_rank','set_seeker_rank','set_seeker_hidden'])for(const state of ['end','pause','selection'])test(`${stage} ${state} prevents any subsequent native mutation`,()=>lua(`
local atAdd,atBridge,atWrites
once('${stage}',function()${stop[state]};atAdd=count('add_provider');atBridge=count('add_bridge');atWrites=count('write')end)
assert(pcall(reconcile));assert(atWrites~=nil and count('add_provider')==atAdd and count('add_bridge')==atBridge and count('write')==atWrites)
`));
for(const kind of ['illusion','clone','double','nonhero','isBoss'])test(`${kind} cannot reconcile the native Shard helper`,()=>lua(`
h.${kind}=true;assert(pcall(reconcile)and count('write')==0 and count('add_provider')==0)
`));
for(const stage of ['hero_null','selection','q_rank','created_provider','created_bridge'])test(`${stage} direct helper reentry cannot duplicate allocation or bridge ownership`,()=>lua(`
once('${stage}',function()local before=count('add_provider');reconcile();assert(count('add_provider')==before)end)
reconcile();prepared();assert(count('add_provider')==1 and count('add_bridge')==1)
`));
for(const outcome of ['throw_after','nil_after'])test(`native provider ${outcome} is recovered from its actual slot without a second creation`,()=>lua(`
mode.add_provider='${outcome}';reconcile();mode.add_provider=nil;reconcile();prepared()
assert(count('add_provider')==1 and count('add_bridge')==1)
`));
for(const outcome of ['throw_after','nil_after'])test(`native bridge ${outcome} is recovered from actual identity without duplicate effects`,()=>lua(`
mode.bridge='${outcome}';reconcile();mode.bridge=nil;reconcile();prepared()
assert(count('add_bridge')==1 and count('add_provider')==1)
`));
for(const field of ['provider_hidden','provider_active','provider_rank','seeker_hidden','seeker_active'])test(`${field} refusal cannot acknowledge an unprepared group and later resumes incomplete work`,()=>lua(`
mode.${field}='refuse';reconcile();assert(not seeker.active or seeker.hidden or not h.mods[modifierName])
local adds=count('add_provider');mode.${field}=nil;reconcile();prepared();assert(count('add_provider')==adds)
`));
for(const kind of ['q','provider','seeker'])test(`foreign ${kind} caster cannot authorize native helper writes`,()=>lua(`
if '${kind}'=='provider'then h.abilities[names.provider]=ability('provider')end
h.abilities[names.${kind}].caster={};reconcile()
assert(count('write')==0 and count('add_bridge')==0)
`));
test('an unknown provider lookup cannot authorize duplicate native allocation',()=>lua(`
local read=h.FindAbilityByName;h.FindAbilityByName=function(self,name)if name==names.provider then error('provider lookup unknown')end;return read(self,name)end
assert(pcall(reconcile)and count('add_provider')==0 and count('write')==0)
h.FindAbilityByName=read;reconcile();prepared();assert(count('add_provider')==1)
`));
test('wrong existing bridge ownership cannot be refreshed, replaced or used to enable Death Seeker',()=>lua(`
reconcile();local m=h.mods[modifierName];m.caster={};seeker.hidden=true;seeker.active=false;counts={}
reconcile();assert(count('add_bridge')==0 and count('write')==0 and seeker.hidden and not seeker.active)
`));
test('client damage lookup stays server-only while native client heal queries retain current Q values',()=>lua(`
reconcile();pulse.rank=10;server=false;local before=count('damage')
assert(query('AbilityDamage')==0 and count('damage')==before and query('heal')==238)
`));
for(const invalid of ['pulse_caster','pulse_name','pulse_slot','provider_caster','provider_slot','bridge_ability','bridge_parent','bridge_caster'])test(`${invalid} rejects stale or foreign read-only provider overrides`,()=>lua(`
reconcile();local target
${invalid==='pulse_caster'?'pulse.caster={}':invalid==='pulse_name'?"pulse.name='foreign'":invalid==='pulse_slot'?"h.abilities[names.q]=ability('q')":invalid==='provider_caster'?'provider().caster={}':invalid==='provider_slot'?"target=provider();h.abilities[names.provider]=ability('provider')":invalid==='bridge_ability'?'h.mods[modifierName].source=ability(\'q\')':invalid==='bridge_caster'?'h.mods[modifierName].caster={}':'h.mods[modifierName].parent={}'}
assert(query('heal',target)==0)
`));
test('a Q rank change inside a value getter cannot publish a stale bridge value',()=>lua(`
reconcile();once('special',function()pulse.rank=10 end);assert(query('heal')==0)
`));
test('unknown native rank/presentation observations cannot authorize new setter writes',()=>lua(`
pulse.GetLevel=function()return nil end
assert(pcall(reconcile)and count('write')==0 and count('add_provider')==0)
`));
test('new reconciliation version is independently snapshotted',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).necroShardReconciliationVersion=='necro-shard-reconciliation-2026-11-29-1')
`));

for(const kind of ['q','provider','seeker','bridge'])test(`${kind} nonboolean liveness cannot authorize native preparation`,()=>lua(`
if '${kind}'=='provider'then h.abilities[names.provider]=ability('provider')end
if '${kind}'=='bridge'then reconcile();seeker.hidden=true;seeker.active=false;counts={};h.mods[modifierName].IsNull=function()return nil end
else h.abilities[names.${kind==='bridge'?'q':kind}].IsNull=function()return nil end end
assert(pcall(reconcile)and count('write')==0)
`));
test('read-only bridge cannot override from a pulse with unknown liveness',()=>lua(`
reconcile();pulse.IsNull=function()return nil end;assert(query('heal')==0)
`));
test('native setter that disturbs earlier prepared state is not accepted and resumes without replaying activation',()=>lua(`
once('set_seeker_active',function()seeker.hidden=true end)
assert(not reconcile()and h.enfosNecroShardFailure and seeker.hidden and seeker.active)
local activations=count('set_seeker_active');assert(reconcile());prepared()
assert(count('set_seeker_active')==activations and not h.enfosNecroShardFailure)
`));
test('late provider lookup failure preserves the created slot and permits no second allocation',()=>lua(`
local find=h.FindAbilityByName
once('created_provider',function()h.FindAbilityByName=function(self,name)if name==names.provider then error('late lookup unavailable')end;return find(self,name)end end)
assert(pcall(reconcile)and count('add_provider')==1 and count('write')==0)
h.FindAbilityByName=find;reconcile();prepared();assert(count('add_provider')==1 and count('add_bridge')==1)
`));
test('a replaced helper token belongs to the new continuation and cannot be cleared or used by the old caller',()=>lua(`
local newer={};once('q_rank',function()h.enfosNecroShardToken=newer end)
reconcile();assert(h.enfosNecroShardToken==newer and count('write')==0 and count('add_provider')==0)
`));
test('untyped desired entitlement cannot create or train native helper abilities',()=>lua(`
assert(pcall(Shard.Reconcile,h,'true')and count('write')==0 and count('add_provider')==0)
`));
test('a nonfinite native special result cannot escape the read-only override',()=>lua(`
reconcile();pulse.GetSpecialValueFor=function()return math.huge end;assert(query('heal')==0)
`));

test('server override errors are bounded per outage, recover after a healthy read and cannot escape broken diagnostics',()=>lua(`
reconcile();local read=pulse.GetSpecialValueFor;local warnings=0;local writes=count('write')
Log.Warn=function()warnings=warnings+1;error('diagnostic failed')end
pulse.GetSpecialValueFor=function()error(setmetatable({},{__tostring=function()error('format failed')end}))end
assert(query('heal')==0 and query('unknown')==0 and query('heal')==0 and warnings==1)
pulse.GetSpecialValueFor=read;assert(query('heal')==70)
pulse.GetSpecialValueFor=function()error('second outage')end
assert(query('heal')==0 and warnings==2 and count('write')==writes)
`));
test('client query failures do not call server diagnostics or server-only damage APIs',()=>lua(`
reconcile();server=false;local warnings=0;local damage=count('damage')
Log.Warn=function()warnings=warnings+1;error('server diagnostic on client')end
pulse.GetSpecialValueFor=function()error('client lookup unavailable')end
assert(query('heal')==0 and query('AbilityDamage')==0 and warnings==0 and count('damage')==damage)
`));
test('existing readiness tracing remains optional after confirmed native preparation',()=>lua(`
require('lib/hero_trace').Log=function()error('trace failed')end
assert(reconcile());prepared();local writes=count('write');assert(reconcile()and count('write')==writes)
`));

test('Shard loss cannot accept a later native setter undoing its earlier hidden state',()=>lua(`
assert(reconcile());h.shard=false
once('set_seeker_active',function()seeker.hidden=false end)
assert(not reconcile(false)and h.enfosNecroShardFailure and not seeker.active)
local activations=count('set_seeker_active');assert(reconcile(false))
assert(seeker.hidden and not seeker.active and count('set_seeker_active')==activations)
`));
