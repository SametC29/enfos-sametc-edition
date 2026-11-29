import {runJakiroOrb} from './lib/jakiro_orb_fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_JAKIRO_ORB_REVISION;
let override='';
if(revision){for(const module of ['abilities/heroes/jakiro/e','abilities/heroes/jakiro/e_frost']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';}}
const lua=body=>runJakiroOrb(body,override);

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
