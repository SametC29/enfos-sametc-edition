import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {runJakiroOrb} from './lib/jakiro_orb_fixture.mjs';
const revision=process.env.ENFOS_JAKIRO_IMPACT_REVISION;
let override='';
if(revision)for(const module of ['abilities/shared/pve_helpers','heroes/aghanim_manager','abilities/heroes/jakiro/e','abilities/heroes/jakiro/e_frost','abilities/heroes/jakiro/e_pair','abilities/heroes/jakiro/e_visuals']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';
}
const lua=(kind,body)=>runJakiroOrb(`
PATTACH_WORLDORIGIN=1;DAMAGE_TYPE_MAGICAL=2;DOTA_UNIT_TARGET_TEAM_ENEMY=2;DOTA_UNIT_TARGET_HERO=1;DOTA_UNIT_TARGET_BASIC=2;DOTA_UNIT_TARGET_BUILDING=4;DOTA_UNIT_TARGET_FLAG_NONE=0;FIND_ANY_ORDER=0
local kind='${kind}';local a,m=kind=='fire'and fire or frost,kind=='fire'and fm or im
a.FireAt=nil;h.shard=true
local fault,allocation=nil,0;local c={create=0,allocated=0,control=0,release=0,released=0,sound=0,sounded=0,damage=0,debuff=0,basic=0,building=0,search=0,destroy=0};local order={}
local origin={x=1,y=2,z=3};t.pos=origin;t.GetAbsOrigin=function(self)return self.pos end
function Vector(x,y,z)if fault=='vector'then error('native vector unavailable')end;return {x=x,y=y,z=z}end
local function fail(stage)if fault==stage then error('native presentation '..stage)end end
local manager={}
function manager:CreateParticle(path,attach,owner)
 c.create=c.create+1;order[#order+1]='create';assert(owner==t and attach==PATTACH_WORLDORIGIN)
 assert(path=='particles/units/heroes/hero_jakiro/'..(kind=='fire'and 'jakiro_liquid_fire_explosion' or 'jakiro_base_attack_frost_explosion')..'.vpcf')
 fail('create_before');c.allocated=c.allocated+1;visit('impact_create_after');fail('create_after');return allocation
end
function manager:SetParticleControl(index,cp,pos)
 c.control=c.control+1;order[#order+1]='cp'..cp;assert(index==0)
 if cp==0 or kind=='frost'then assert(pos==origin)else assert(cp==1 and pos.x==300 and pos.y==300 and pos.z==300)end
 fail('control_before');visit('impact_control_after',cp);fail('control_after')
end
function manager:ReleaseParticleIndex(index)
 c.release=c.release+1;order[#order+1]='release';assert(index==0);fail('release_before');c.released=c.released+1;fail('release_after')
end
function manager:DestroyParticle()c.destroy=c.destroy+1;error('finite impact must expire natively')end
ParticleManager=manager
function t:EmitSound(name)
 c.sound=c.sound+1;order[#order+1]='sound';assert(name=='Hero_Jakiro.LiquidFire');fail('sound_before')
 c.sounded=c.sounded+1;visit('impact_sound_after');fail('sound_after')
end
local other=target();other.building=true
function t:AddNewModifier(caster,ability,name,p)
 assert(caster==h and ability==a and p.duration==5)
 c.debuff=c.debuff+1
 if kind=='fire'then
  assert(name=='modifier_enfos_jakiro_liquid_fire_slow' and p.slow_as==60 and p.tick_rate==.5)
  if self==other then assert(p.dps==18);c.building=c.building+1 else assert(p.dps==24);c.basic=c.basic+1 end
 else assert(self==t and name=='modifier_enfos_jakiro_liquid_frost_debuff' and p.slow==15 and p.bonus==8)end
end
other.AddNewModifier=t.AddNewModifier
function FindUnitsInRadius(team,pos,cache,radius,tt,types,flags,orderCode,last)
 assert(kind=='fire'and team==2 and pos==origin and radius==300 and types==7);c.search=c.search+1;return {t,other}
end
function ApplyDamage(info)
 assert(kind=='frost'and info.attacker==h and info.victim==t and info.ability==frost and info.damage==8 and info.damage_type==2)
 c.damage=c.damage+1;return info.damage
end
local function start(entry,record)if entry=='manual'then manual(kind)else automatic(kind,record or 1)end end
local function finish(record)land(kind,record or 1)end
local function gameplay(mult)
 mult=mult or 1
 assert(c.destroy==0)
 if kind=='fire'then assert(c.damage==0 and c.search==mult and c.debuff==2*mult and c.basic==mult and c.building==mult)
 else assert(c.damage==mult and c.debuff==mult and c.search==0)end
end
`+body,override);
const faults=['create_before','create_after','control_before','control_after','release_before','release_after','sound_before','sound_after'];
for(const kind of ['fire','frost'])for(const fault of faults)test(`${kind} funded impact survives ${fault} without native replay`,()=>lua(kind,`
fault='${fault}';start();assert(a.spent==1 and m.records[1]);assert(pcall(finish));gameplay()
assert(not m.records[1] and c.create==1 and c.sound==1)
assert(c.release==${fault.startsWith('create')?0:1})
finish();gameplay();assert(c.create==1 and c.sound==1 and a.spent==1)
`));
for(const kind of ['fire','frost'])for(const entry of ['automatic','manual'])test(`${kind} ordinary ${entry} keeps native paths, controls, order and once-only gameplay`,()=>lua(kind,`
start('${entry}');finish();gameplay();assert(c.create==1 and c.release==1 and c.released==1 and c.sound==1 and c.sounded==1)
assert(a.spent==${entry==='manual'?0:1} and count('perform_call')==${entry==='manual'?1:0})
assert(table.concat(order,',')=='${kind==='fire'?'sound,create,cp0,cp1,release':'create,cp0,cp1,cp3,release,sound'}')
finish();gameplay()
`));
for(const kind of ['fire','frost'])test(`${kind} missing particle service cannot prevent gameplay or available sound`,()=>lua(kind,`
ParticleManager=nil;start();assert(pcall(finish));gameplay();assert(c.create==0 and c.sound==1)
`));
for(const kind of ['fire','frost'])for(const value of ['nil','false','0/0'])test(`${kind} unknown allocation ${value} is not sent to controls or cleanup`,()=>lua(kind,`
allocation=${value};start();assert(pcall(finish));gameplay();assert(c.create==1 and c.control==0 and c.release==0 and c.sound==1)
`));
for(const kind of ['fire','frost'])test(`${kind} failed warning delivery cannot abort a valid impact`,()=>lua(kind,`
Log.Warn=function()error('warning unavailable')end;fault='control_before';start();assert(pcall(finish));gameplay();assert(c.release==1)
`));
for(const kind of ['fire','frost'])test(`${kind} optional trace cannot escape or truncate gameplay`,()=>lua(kind,`
start();package.loaded['lib/hero_trace'].Log=function()error('optional impact trace unavailable')end
assert(pcall(finish));gameplay();finish();gameplay()
`));
for(const kind of ['fire','frost'])test(`${kind} presentation failures warn once per outage and can recover`,()=>lua(kind,`
fault='control_before'
for record=1,2 do a.ready=true;a.cd=0;start(nil,record);finish(record)end
gameplay(2);assert(warnings==1)
fault=nil;a.ready=true;a.cd=0;start(nil,3);finish(3);gameplay(3)
fault='control_before';a.ready=true;a.cd=0;start(nil,4);finish(4);gameplay(4);assert(warnings==2)
`));
for(const kind of ['fire','frost'])for(const stage of ['impact_create_after','impact_control_after'])test(`${kind} source removal at ${stage} cancels gameplay but releases known index0`,()=>lua(kind,`
once('${stage}',function()h.deleted=true end);start();assert(pcall(finish))
assert(c.damage==0 and c.debuff==0 and c.search==0 and c.release==1 and c.destroy==0)
assert(c.control==${stage==='impact_create_after'?0:1})
`));
for(const kind of ['fire','frost'])test(`${kind} an impact index stays with its original particle manager`,()=>lua(kind,`
local wrong=0;once('impact_create_after',function()
 ParticleManager={SetParticleControl=function()wrong=wrong+1 end,ReleaseParticleIndex=function()wrong=wrong+1 end}
end)
start();assert(pcall(finish));gameplay();assert(wrong==0 and c.release==1 and c.control==0)
`));
for(const kind of ['fire','frost'])for(const stage of ['impact_create_after','impact_sound_after'])test(`${kind} repeated landing inside ${stage} cannot duplicate its effect`,()=>lua(kind,`
once('${stage}',finish);start();finish();gameplay();assert(c.create==1 and c.release==1 and c.sound==1 and a.spent==1)
`));
for(const kind of ['fire','frost'])test(`${kind} funded snapshot survives caster death and paid rank loss`,()=>lua(kind,`
start();h.alive=false;fire.rank=0;frost.rank=0;finish();gameplay();assert(a.spent==1)
`));
for(const mode of ['dead','removed','friendly','building','immune'])test(`Frost ${mode} target remains excluded on funded landing`,()=>lua('frost',`
start();${({dead:'t.alive=false',removed:'t.deleted=true',friendly:'t.team=2',building:'t.building=true',immune:'t.IsDebuffImmune=function()return true end'})[mode]}
finish();assert(c.create==0 and c.sound==0 and c.damage==0 and c.debuff==0 and not m.records[1])
`));
test('Fire retains a lethal-hit corpse origin and burns the nearby living building',()=>lua('fire',`
start();t.alive=false;finish();assert(c.create==1 and c.release==1 and c.search==1 and c.basic==0 and c.building==1 and c.damage==0)
`));
test('Fire presentation stays at the saved origin when sound moves its target',()=>lua('fire',`
once('impact_sound_after',function()t.pos={x=900,y=900,z=900}end);start();finish();gameplay();assert(c.release==1)
`));
test('Fire vector setup failure still releases a known handle and applies both burns',()=>lua('fire',`
fault='vector';start();assert(pcall(finish));gameplay();assert(c.release==1)
`));
for(const kind of ['fire','frost'])test(`${kind} client impact cannot call native presentation or gameplay`,()=>lua(kind,`
server=false;assert(a:FireAt(t,{})==false);assert(c.create==0 and c.sound==0 and c.damage==0 and c.debuff==0)
`));
for(const kind of ['fire','frost'])test(`${kind} manual funding receipt survives failed presentation without another debit`,()=>lua(kind,`
fault='control_before';start('manual');assert(pcall(finish));gameplay()
assert(a.spent==0 and count('perform_call')==1 and c.create==1 and c.release==1 and c.sound==1 and not m.records[1])
finish();gameplay()
`));
for(const kind of ['fire','frost'])test(`${kind} simultaneous sound and particle setup errors stay independent`,()=>lua(kind,`
fault='sound_before';manager.SetParticleControl=function()c.control=c.control+1;error('native particle control unavailable')end
start();assert(pcall(finish));gameplay();assert(c.create==1 and c.control==1 and c.release==1 and c.sound==1 and warnings==2)
`));
test('impact presentation policy is independently snapshotted',{skip:!!revision},()=>lua('fire',`
assert(require('waves/balance_config').Snapshot('normal',1,1).jakiroImpactPresentationVersion=='jakiro-impact-presentation-2026-11-30-1')
`));
