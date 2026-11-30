import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {runJakiroOrb} from './lib/jakiro_orb_fixture.mjs';
const revision=process.env.ENFOS_JAKIRO_READY_REVISION;
let override='';
if(revision)for(const module of ['heroes/aghanim_manager','abilities/heroes/jakiro/e','abilities/heroes/jakiro/e_frost','abilities/heroes/jakiro/e_pair','abilities/heroes/jakiro/e_visuals']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';
}
const lua=(kind,body)=>runJakiroOrb(`
PATTACH_POINT_FOLLOW=8;local kind='${kind}';local a=kind=='fire'and fire or frost
local fault,unknown=nil,nil;local origin={};local inside=false
local c={create=0,bind=0,destroy=0,release=0,start=0,stop=0};local active,freed={},{}
h.ScriptLookupAttachment=function()visit('ready_attachment');return 1 end
h.GetAbsOrigin=function()visit('ready_origin');return origin end
local manager={}
function manager:CreateParticle(path,attach,owner)
 c.create=c.create+1;assert(attach==8 and owner==h)
 assert(path=='particles/units/heroes/hero_jakiro/'..(kind=='fire'and 'jakiro_liquid_fire_ready' or 'jakiro_liquid_ice_ready')..'.vpcf')
 if fault=='create_before'then error('native creation before effect')end
 local id=c.create-1;active[id]=true;inside=true;visit('ready_create_after');inside=false
 if fault=='create_after'then error('native creation after effect')end
 if unknown=='nil'then return nil elseif unknown=='false'then return false end
 return id
end
function manager:SetParticleControlEnt(id,cp,owner,attach,mouth,pos,lock)
 c.bind=c.bind+1;assert(active[id] and cp==0 and owner==h and attach==8 and pos==origin and lock)
 assert(mouth==(kind=='fire'and 'attach_attack1' or 'attach_attack2'))
 if fault=='bind_before'then error('native binding before effect')end
 inside=true;visit('ready_bind_after');inside=false
 if fault=='bind_after'then error('native binding after effect')end
end
function manager:DestroyParticle(id,immediate)
 c.destroy=c.destroy+1;assert(not inside and not immediate and active[id])
 if fault=='destroy_before'then error('native destroy before effect')end
 active[id]=nil;visit('ready_destroy_after')
 if fault=='destroy_after'then error('native destroy after effect')end
end
function manager:ReleaseParticleIndex(id)
 c.release=c.release+1;assert(not inside and not freed[id])
 if fault=='release_before'then error('native release before effect')end
 freed[id]=true;visit('ready_release_after')
 if fault=='release_after'then error('native release after effect')end
end
ParticleManager=manager
local proto=kind=='fire'and modifier_enfos_jakiro_liquid_fire_passive or modifier_enfos_jakiro_liquid_frost_orb
local m=setmetatable({parent=h,ability=a},proto)
function m:GetParent()visit('ready_parent');return self.parent end
function m:GetAbility()visit('ready_ability');return self.ability end
function m:StartIntervalThink(n)
 assert(n==.1 or n==-1);c[n==.1 and 'start'or 'stop']=c[n==.1 and 'start'or 'stop']+1
 if fault==(n==.1 and 'start_before'or 'stop_before')then error('native interval before effect')end
 self.interval=n
 if fault==(n==.1 and 'start_after'or 'stop_after')then error('native interval after effect')end
end
local function create()m:OnCreated()end
local function poll()m:OnIntervalThink()end
local function counts()
 local live,refs=0,0;for id=0,c.create-1 do if active[id]then live=live+1 end;if not freed[id]then refs=refs+1 end end
 return live,refs
end
`+body,override);
for(const kind of ['fire','frost'])for(const fault of ['destroy_before','destroy_after','release_before','release_after'])test(`${kind} ${fault} retains bounded uncertain cleanup without replacement or replay`,()=>lua(kind,`
create();assert(m.ready_particle==0);fault='${fault}';a.ready=false
assert(pcall(poll));assert(c.destroy==1 and c.release==1 and not m.ready_particle)
for i=1,50 do a.ready=i%2==0;assert(pcall(poll))end
assert(c.create==1 and c.destroy==1 and c.release==1)
assert(pcall(function()m:OnDestroy()end));assert(c.destroy==1 and c.release==1)
local live,refs=counts();assert(live<=1 and refs<=1 and count('resource_call')==0 and count('perform_call')==0)
`));
for(const kind of ['fire','frost'])test(`${kind} ordinary readiness reuses one root and restores after known cleanup`,()=>lua(kind,`
create();assert(m.ready_particle==0 and c.start==1 and m.interval==.1)
for i=1,100 do poll()end;assert(c.create==1 and c.bind==1)
for i=1,3 do a.ready=false;poll();assert(not m.ready_particle);a.ready=true;poll()end
assert(c.create==4 and c.destroy==3 and c.release==3);local live,refs=counts();assert(live==1 and refs==1)
m:OnDestroy();m:OnDestroy();poll();assert(c.destroy==4 and c.release==4 and c.stop==1)
`));
for(const kind of ['fire','frost'])for(const fault of ['create_before','create_after'])test(`${kind} ${fault} cannot repeatedly submit an unobservable allocation`,()=>lua(kind,`
fault='${fault}';assert(pcall(create));assert(c.create==1 and c.destroy==0 and c.release==0)
fault=nil;for i=1,50 do assert(pcall(poll))end;assert(c.create==1 and not m.ready_particle)
`));
for(const kind of ['fire','frost'])for(const value of ['nil','false'])test(`${kind} unknown allocation ${value} remains bounded`,()=>lua(kind,`
unknown='${value}';assert(pcall(create));unknown=nil;for i=1,20 do poll()end
assert(c.create==1 and c.bind==0 and c.destroy==0 and c.release==0 and not m.ready_particle)
`));
for(const kind of ['fire','frost'])for(const fault of ['bind_before','bind_after'])test(`${kind} ${fault} cleans a known handle independently and can recover`,()=>lua(kind,`
fault='${fault}';assert(pcall(create));assert(c.create==1 and c.destroy==1 and c.release==1 and not m.ready_particle)
fault=nil;poll();assert(c.create==2 and c.bind==2 and m.ready_particle==1)
`));
for(const kind of ['fire','frost'])for(const stage of ['ready_create_after','ready_bind_after'])test(`${kind} teardown inside ${stage} waits for native completion`,()=>lua(kind,`
once('${stage}',function()m:OnDestroy()end);assert(pcall(create))
assert(m.closed and c.create==1 and c.destroy==1 and c.release==1 and c.stop==1 and not m.ready_particle)
`));
for(const kind of ['fire','frost'])for(const stage of ['ready_create_after','ready_bind_after'])test(`${kind} ${stage} reentry cannot allocate another root`,()=>lua(kind,`
once('${stage}',poll);assert(pcall(create));assert(c.create==1 and c.bind==1 and m.ready_particle==0)
`));
for(const kind of ['fire','frost'])for(const stage of ['ready_destroy_after','ready_release_after'])test(`${kind} ${stage} reentry cannot replace a root during cleanup`,()=>lua(kind,`
create();once('${stage}',function()a.ready=true;poll()end);a.ready=false;assert(pcall(poll))
assert(c.create==1 and c.destroy==1 and c.release==1);poll();assert(c.create==2)
`));
for(const kind of ['fire','frost'])test(`${kind} ready handle is cleaned on its original manager`,()=>lua(kind,`
create();local wrong=0;ParticleManager={DestroyParticle=function()wrong=wrong+1 end,ReleaseParticleIndex=function()wrong=wrong+1 end}
a.ready=false;assert(pcall(poll));assert(wrong==0 and c.destroy==1 and c.release==1)
`));
for(const kind of ['fire','frost'])test(`${kind} query error retires known art and later healthy polling can recover`,()=>lua(kind,`
create();local original=m.GetAbility;m.GetAbility=function()error('native query unavailable')end
assert(pcall(poll));assert(pcall(poll));assert(c.destroy==1 and c.release==1 and warnings==1)
m.GetAbility=original;poll();assert(c.create==2 and m.ready_particle==1)
`));
for(const kind of ['fire','frost'])for(const fault of ['stop_before','stop_after'])test(`${kind} ${fault} cannot skip known-root teardown`,()=>lua(kind,`
create();fault='${fault}';assert(pcall(function()m:OnDestroy()end))
assert(c.stop==1 and c.destroy==1 and c.release==1 and not m.ready_particle);poll();assert(c.create==1)
`));
for(const kind of ['fire','frost'])for(const fault of ['start_before','start_after'])test(`${kind} ${fault} cannot abort intrinsic creation or replay interval start`,()=>lua(kind,`
fault='${fault}';assert(pcall(create));assert(c.start==1 and c.create==0)
fault=nil;poll();assert(c.start==1 and c.create==1)
m:OnDestroy();assert(c.stop==1 and c.destroy==1 and c.release==1)
`));
for(const kind of ['fire','frost'])test(`${kind} optional trace failure cannot strand cleanup`,()=>lua(kind,`
package.loaded['lib/hero_trace'].Log=function()error('optional trace unavailable')end
assert(pcall(create));a.ready=false;assert(pcall(poll));assert(c.destroy==1 and c.release==1)
`));
for(const kind of ['fire','frost'])test(`${kind} failed warning cannot prevent independent known cleanup`,()=>lua(kind,`
create();Log.Warn=function()error('optional warning unavailable')end;fault='destroy_before';a.ready=false
assert(pcall(poll));assert(c.destroy==1 and c.release==1);fault=nil;a.ready=true;poll();assert(c.create==1)
`));
for(const kind of ['fire','frost'])test(`${kind} client query cannot allocate or retire a server root`,()=>lua(kind,`
create();server=false;poll();m:OnDestroy();assert(c.create==1 and c.destroy==0 and c.release==0 and m.ready_particle==0)
`));
test('ready failure diagnostics retain the actual native reason',()=>lua('fire',`
local reason;Log.Warn=function(_,category,format,component,text)if component=='ready_request'then reason=text end end
fault='create_before';assert(pcall(create));assert(reason and reason:find('native creation before effect',1,true))
`));
for(const kind of ['fire','frost'])test(`${kind} unavailable allocator with no submitted call can recover`,()=>lua(kind,`
ParticleManager=nil;assert(pcall(create));assert(c.create==0)
ParticleManager=manager;poll();assert(c.create==1 and m.ready_particle==0)
`));
for(const kind of ['fire','frost'])test(`${kind} failed binding plus uncertain destruction stays bounded`,()=>lua(kind,`
fault='bind_before';manager.DestroyParticle=function()c.destroy=c.destroy+1;error('native destroy unavailable')end
assert(pcall(create));assert(c.create==1 and c.bind==1 and c.destroy==1 and c.release==1)
fault=nil;for i=1,20 do poll()end;assert(c.create==1 and c.destroy==1 and c.release==1)
`));
for(const kind of ['fire','frost'])test(`${kind} legacy ready index without owner metadata cannot allocate a duplicate`,()=>lua(kind,`
local path,mouth=m:GetReadyEffect();local id=manager:CreateParticle(path,8,h)
manager:SetParticleControlEnt(id,0,h,8,mouth,origin,true)
m.ready_particle=id;m.closed=false
for i=1,20 do assert(pcall(poll))end
assert(c.create==1 and c.bind==1 and c.destroy==0 and c.release==0)
local live,refs=counts();assert(live==1 and refs==1)
`));
test('ready lifecycle policy is independently snapshotted',{skip:!!revision},()=>lua('fire',`
assert(require('waves/balance_config').Snapshot('normal',1,1).jakiroReadyLifecycleVersion=='jakiro-ready-lifecycle-2026-11-30-1')
`));
