import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_JAKIRO_ORB_REVISION;
let override='';
if(revision){for(const module of ['abilities/heroes/jakiro/e','abilities/heroes/jakiro/e_frost']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';}}
function lua(body){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end;LUA_MODIFIER_MOTION_NONE=0
local server=true;function IsServer()return server end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end,GetGameTime=function()return 10 end}
require('lib/log');local warnings=0;Log.Info=function()end;Log.Warn=function()warnings=warnings+1 end
package.loaded['lib/hero_trace']={Log=function()end,Name=function()return 'fixture'end}
local hooks,counts={},{}
local function visit(stage,...)counts[stage]=(counts[stage]or 0)+1;if hooks[stage]then hooks[stage](...)end end
local function once(stage,fn)hooks[stage]=function(...)hooks[stage]=nil;fn(...)end end
local function count(stage)return counts[stage]or 0 end
${override}
require('abilities/heroes/jakiro/e_frost')
local B=require('boons/boon_manager')
local h={alive=true,abilities={},shard=false,int=100};local selected=h
function h:IsNull()visit('hero_null');return self.deleted==true end
function h:IsAlive()return self.alive end
function h:IsRealHero()return not self.nonhero end
function h:IsIllusion()return self.illusion==true end
function h:IsClone()return self.clone==true end
function h:IsTempestDouble()return self.double==true end
function h:GetPlayerID()return 0 end
function h:GetTeamNumber()return 2 end
function h:GetUnitName()return self.name or 'npc_dota_hero_jakiro'end
function h:IsSilenced()return self.silenced==true end
function h:IsDisarmed()return self.disarmed==true end
function h:GetIntellect()visit('intellect');return self.int end
function h:HasScepter()return false end
function h:HasItemInInventory()return false end
function h:HasModifier(name)return self.shard and name=='modifier_item_aghanims_shard_permanent_buff'end
function h:FindAbilityByName(name)local a=self.abilities[name];visit('find',name);return a end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)return id==0 and selected or nil end}
local function target()
 local t={alive=true,team=3}
 function t:IsNull()return self.deleted==true end
 function t:IsAlive()return self.alive end
 function t:GetTeamNumber()return self.team end
 function t:IsBuilding()return self.building==true end
 return t
end
local t=target();local mode={};local flight=1
local function ability(kind)
 local a=setmetatable({kind=kind,rank=1,cd=0,ready=true,auto=true,caster=h,cursor=t,spent=0,hits=0},
 {__index=kind=='fire'and enfos_jakiro_liquid_fire or enfos_jakiro_liquid_frost})
 a.name=kind=='fire'and 'enfos_jakiro_liquid_fire'or 'enfos_jakiro_liquid_frost'
 function a:IsNull()local v=self.deleted==true;visit(self.kind..'_null');return v end
 function a:GetCaster()local v=self.caster;visit(self.kind..'_caster');return v end
 function a:GetAbilityName()return self.name end
 function a:GetCursorTarget()local v=self.cursor;visit(self.kind..'_cursor');return v end
 function a:GetLevel()local v=self.rank;visit(self.kind..'_rank');return v end
 function a:GetAutoCastState()return self.auto end
 function a:IsFullyCastable()local v=self.ready and self.cd==0;visit(self.kind..'_castable');return v end
 function a:GetCooldownTimeRemaining()local v=self.cd;visit(self.kind..'_cooldown');return v end
 function a:StartCooldown(v)assert(type(v)=='number'and v>=0);self.cd=v;visit('cooldown_write')end
 function a:GetSpecialValueFor(key)
  local v=({bonus_damage=kind=='fire'and 90 or 8,impact_damage=8,movement_slow=15,slow_as=60,radius=300,duration=5,tick_rate=.5,building_dmg_pct=75})[key]or 0
  visit(self.kind..'_special',key);return v
 end
 function a:UseResources(mana,health,gold,cooldown)
  assert(mana and not health and not gold and cooldown);visit('resource_call',self.kind)
  if mode.resource=='before'then error('resources before effect')end
  self.spent=self.spent+1;self.ready=false;self.cd=12;visit('resource_effect',self.kind)
  if mode.resource=='after'then error('resources after effect')end
 end
 function a:FireAt(recipient,snapshot)assert(recipient==t);self.hits=self.hits+1;self.snapshot=snapshot;visit('impact',self.kind)end
 h.abilities[a.name]=a;return a
end
local fire,frost=ability('fire'),ability('frost')
local function orb(a)
 local proto=a==fire and modifier_enfos_jakiro_liquid_fire_passive or modifier_enfos_jakiro_liquid_frost_orb
 local m=setmetatable({parent=h,ability=a},{__index=proto})
 function m:GetParent()return self.parent end;function m:GetAbility()return self.ability end
 m:OnCreated();return m
end
local fm,im=orb(fire),orb(frost)
function h:PerformAttack(recipient,orb,procs,skip,invis,projectile,fake,neverMiss)
 assert(recipient==t and orb and procs and not skip and not invis and projectile and not fake and not neverMiss)
 visit('perform_call')
 if mode.perform=='before'then error('perform before effect')end
 visit('perform_effect')
 if mode.perform~='no_event'then
  local a=mode.kind=='frost'and frost or fire;local m=a==fire and fm or im
  m:OnAttack({attacker=self,target=recipient,record=flight})
 end
 if mode.perform=='after'then error('perform after effect')end
end
local function manual(kind)
 local a=kind=='frost'and frost or fire;mode.kind=kind or 'fire';a.cd=3;a.ready=false;a:OnSpellStart();return a
end
local function automatic(kind,record)
 local m=kind=='frost'and im or fm;m:OnAttack({attacker=h,target=t,record=record or flight})
end
local function land(kind,record)
 local m=kind=='frost'and im or fm;m:OnAttackLanded({attacker=h,target=t,record=record or flight})
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('JAKIRO_ORB_ADMISSION_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/JAKIRO_ORB_ADMISSION_PASS/);
}
const stop={end:'B:EndMatch()',pause:'paused=true',dead:'h.alive=false',selection:'selected=nil',provider:'PlayerResource={}',native:'phase=11'};
for(const kind of ['fire','frost'])test(`${kind} manual ordinary attack is funded once and its record impacts once`,()=>lua(`
manual('${kind}');local a=${kind==='fire'?'fire':'frost'};assert(count('perform_call')==1 and a.spent==0 and a.hits==0 and not a.manual_target)
land('${kind}');land('${kind}');assert(a.hits==1)
`));
for(const state of Object.keys(stop))for(const kind of ['fire','frost'])test(`${kind} manual linked cooldown ${state} stops a new native attack`,()=>lua(`
once('${kind}_cooldown',function()${stop[state]} end);manual('${kind}')
assert(count('perform_call')==0 and count('resource_call')==0)
`));
for(const stage of ['fire_cursor','fire_caster','fire_rank'])test(`${stage} nested manual entry cannot create another attack`,()=>lua(`
once('${stage}',function()manual();assert(count('perform_call')==0)end)
manual();assert(count('perform_call')==1 and not fire.manual_target and fire.spent==0)
`));
test('Frost cursor callback cannot enter a second manual attack before common admission',()=>lua(`
once('frost_cursor',function()manual('frost');assert(count('perform_call')==0)end)
manual('frost');assert(count('perform_call')==1 and not frost.manual_target and frost.spent==0)
`));
for(const kind of ['fire','frost'])for(const state of ['end','pause','selection'])test(`${kind} snapshot ${state} cannot authorize a new automatic resource spend`,()=>lua(`
once('${kind}_special',function()${stop[state]} end);automatic('${kind}')
assert(count('resource_call')==0 and count('perform_call')==0)
`));
for(const state of Object.keys(stop))test(`automatic entry ${state} cannot reserve an orb payment`,()=>lua(`
${stop[state]};automatic();assert(count('resource_call')==0 and not fm.records[flight])
`));
for(const kind of ['illusion','clone','double','nonhero','isBoss'])test(`${kind} cannot fund a new orb`,()=>lua(`
h.${kind}=true;automatic();manual();assert(count('resource_call')==0 and count('perform_call')==0)
`));
test('snapshot callback reentry cannot pay another automatic record',()=>lua(`
once('fire_special',function()automatic('fire',99)end)
automatic();assert(fire.spent==1 and not fm.records[99]);land();assert(fire.hits==1)
`));
for(const outcome of ['before','after'])test(`uncertain UseResources ${outcome} holds the record without replay or impact and releases entry ownership`,()=>lua(`
mode.resource='${outcome}';assert(pcall(automatic));assert(not fm.proccing)
assert(fire.spent==${outcome==='after'?1:0});land();assert(fire.hits==0)
local calls=count('resource_call');automatic();assert(count('resource_call')==calls)
fm:OnAttackRecordDestroy({attacker=h,record=flight});assert(not fm.records[flight])
mode.resource=nil;fire.ready=true;fire.cd=0;automatic('fire',2);assert(count('resource_call')==calls+1)
`));
for(const outcome of ['before','after'])test(`PerformAttack ${outcome} releases the manual funding token without another native attempt`,()=>lua(`
mode.perform='${outcome}';assert(pcall(manual));assert(count('perform_call')==1 and not fire.manual_target and fire.spent==0)
land();assert(fire.hits==${outcome==='after'?1:0})
`));
test('a foreign or detached spell cannot fund a current hero orb',()=>lua(`
fire.caster={};automatic();manual();assert(count('resource_call')==0 and count('perform_call')==0)
fire.caster=h;h.abilities[fire.name]=nil;automatic();manual();assert(count('resource_call')==0 and count('perform_call')==0)
`));
test('a cursor replacement during linkage cannot redirect an admitted manual spell',()=>lua(`
once('fire_cooldown',function()fire.cursor=target()end);manual();assert(count('perform_call')==0)
`));
test('a source rank change inside its snapshot cannot fund a stale automatic launch',()=>lua(`
once('fire_special',function()fire.rank=2 end);automatic();assert(count('resource_call')==0)
`));
test('an old visual manual_target alone cannot authorize free record funding',()=>lua(`
fire.manual_target=t;fire.auto=false;fire.ready=false;automatic();assert(not fm.records[flight] and fire.spent==0)
`));
test('accepted launch values survive later caster death, toggles, ranks and stats',()=>lua(`
automatic();assert(fire.spent==1);h.alive=false;h.int=1000;fire.rank=10;fire.auto=false
land();land();assert(fire.hits==1 and fire.snapshot.total==120 and fire.spent==1)
`));
test('a record is not allowed to impact during an unacknowledged resource callback',()=>lua(`
once('resource_effect',function()land();assert(fire.hits==0)end)
automatic();land();assert(fire.hits==1 and fire.spent==1)
`));
test('miss, destroyed record and modifier teardown retire funded flights exactly once',()=>lua(`
automatic();fm:OnAttackFail({attacker=h,record=flight});land();assert(fire.hits==0)
fire.ready=true;fire.cd=0;frost.cd=0;automatic('fire',2);fm:OnAttackRecordDestroy({attacker=h,record=2});land('fire',2);assert(fire.hits==0)
fire.ready=true;fire.cd=0;frost.cd=0;automatic('fire',3);fm:OnDestroy();land('fire',3);assert(fire.hits==0 and next(fm.records)==nil)
`));
test('independent Shard records retain one resource spend each and no cross cooldown',()=>lua(`
h.shard=true;automatic();automatic('frost');assert(fire.spent==1 and frost.spent==1)
land();land('frost');assert(fire.hits==1 and frost.hits==1)
`));
test('client entry cannot issue native resource or attack calls',()=>lua(`
server=false;automatic();manual();assert(count('resource_call')==0 and count('perform_call')==0)
`));
test('orb admission version is independently snapshotted',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).jakiroOrbAdmissionVersion=='jakiro-orb-admission-2026-11-29-1')
`));
for(const getter of ['IsSilenced','IsDisarmed'])test(`unknown native ${getter} state cannot authorize a new launch`,()=>lua(`
h.${getter}=function()return nil end;automatic();manual()
assert(count('resource_call')==0 and count('perform_call')==0)
`));
test('nonfinite launch data cannot be charged and retained for a later engine impact',()=>lua(`
h.int=0/0;automatic();assert(count('resource_call')==0 and not fm.proccing)
`));
for(const service of ['players','rules'])test(`${service} replacement in the first modifier query retires the old entry`,()=>lua(`
local getter=fm.GetParent;fm.GetParent=function(self)self.GetParent=getter
${service==='players'?"PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,GetSelectedHeroEntity=function()return h end}":"GameRules={State_Get=function()return 10 end,IsGamePaused=function()return false end,GetGameTime=function()return 10 end}"}
return h end
automatic();assert(count('resource_call')==0 and not fm.proccing)
`));
