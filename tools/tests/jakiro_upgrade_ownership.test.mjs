import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {runJakiroOrb} from './lib/jakiro_orb_fixture.mjs';
const revision=process.env.ENFOS_JAKIRO_UPGRADE_REVISION;
let override='';
if(revision){for(const module of ['heroes/aghanim_manager','abilities/heroes/jakiro/e','abilities/heroes/jakiro/e_frost','abilities/heroes/jakiro/e_pair','abilities/heroes/jakiro/e_visuals']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+="package.preload['"+module+"']=function()\n"+r.stdout+'\nend\n';}}
const lua=body=>runJakiroOrb(`
local A=require('heroes/aghanim_manager');local P=require('abilities/heroes/jakiro/e_pair')
fire.BaseClass={GetManaCost=function(_,rank)return rank==9 and 33 or 20 end};frost.BaseClass=fire.BaseClass
`+body,override);
for(const kind of ['fire','frost'])test(`${kind} stored Shard preserves ordinary live base cost on both realms`,()=>lua(`
h.HasItemInInventory=function(_,name)return name=='item_aghanims_shard'end
assert(not A:HasShard(h));local a=${kind==='fire'?'fire':'frost'}
for _,realm in ipairs({true,false})do server=realm;assert(a:GetManaCost(-1)==20 and a:GetManaCost(9)==33)end
`));
for(const alias of ['modifier_item_aghanims_shard_permanent_buff','modifier_item_aghanims_shard_consumed','modifier_aghanims_shard_consumed'])test(`${alias} still grants genuine zero mana and independent cooldowns`,()=>lua(`
h.HasModifier=function(_,name)return name=='${alias}'end
assert(A:HasShard(h));assert(fire:GetManaCost(-1)==0 and frost:GetManaCost(9)==0)
fire.cd=3;frost.cd=9;assert(P.MirrorCooldown(fire));assert(fire.cd==3 and frost.cd==9)
`));
test('losing a consumed marker restores base costs and shares the longer clock despite a stored item',()=>lua(`
h.shard=true;assert(fire:GetManaCost(-1)==0)
h.shard=false;h.HasItemInInventory=function(_,name)return name=='item_aghanims_shard'end
assert(fire:GetManaCost(-1)==20 and frost:GetManaCost(9)==33)
fire.cd=3;frost.cd=9;assert(P.MirrorCooldown(fire));assert(fire.cd==9 and frost.cd==9)
`));
test('other heroes retain their existing inventory policy and unreviewed permanent-marker behavior',()=>lua(`
h.name='npc_dota_hero_lina';h.HasItemInInventory=function(_,name)return name=='item_aghanims_shard'end
assert(A:HasShard(h));h.HasItemInInventory=function()return false end;h.shard=true;assert(not A:HasShard(h))
`));
for(const shard of [false,true])for(const method of ['manual','automatic'])test(`untrained paid E blocks ${method} Frost with shard=${shard}`,()=>lua(`
fire.rank=0;h.shard=${shard};${method}('frost')
assert(count('perform_call')==0 and count('resource_call')==0)
`));
for(const method of ['manual','automatic'])test(`${method} Frost cannot use a stale rank while genuine Shard is active`,()=>lua(`
fire.rank=2;frost.rank=1;h.shard=true;${method}('frost')
assert(count('perform_call')==0 and count('resource_call')==0)
`));
test('direct Shard cooldown inspection cannot acknowledge an untrained paid E',()=>lua(`
h.shard=true;fire.rank=0;assert(not P.MirrorCooldown(frost));assert(count('cooldown_write')==0)
`));
test('ten matched paid/Frost ranks retain ordinary and upgraded automatic funding',()=>lua(`
for rank=1,10 do
 fire.rank=rank;frost.rank=rank;fire.cd=0;frost.cd=0;frost.ready=true;h.shard=rank%2==0
 automatic('frost',rank);land('frost',rank)
 assert(frost.spent==rank and frost.hits==rank)
end
`));
for(const invalid of ['missing','foreign','removed','nonfinite'])test(`${invalid} paid source cannot authorize a Frost cast`,()=>lua(`
h.shard=true
${invalid==='missing'?"h.abilities[fire.name]=nil":invalid==='foreign'?"fire.caster={}":invalid==='removed'?"fire.deleted=true":"fire.rank=0/0"}
manual('frost');assert(count('perform_call')==0)
`));
test('paid source rank changes inside Frost snapshot prevent a stale resource charge',()=>lua(`
h.shard=true;once('frost_special',function()fire.rank=2 end)
automatic('frost');assert(count('resource_call')==0)
`));
test('paid source replacement at the same rank cannot be adopted by the old preparation',()=>lua(`
h.shard=true;once('frost_special',function()
 h.abilities[fire.name]={IsNull=function()return false end,GetCaster=function()return h end,GetAbilityName=function()return fire.name end,GetLevel=function()return 1 end}
end)
automatic('frost');assert(count('resource_call')==0)
automatic('frost',2);assert(frost.spent==1)
`));
test('a known funded Frost flight keeps its values after paid E is untrained',()=>lua(`
h.shard=true;automatic('frost');assert(frost.spent==1)
fire.rank=0;frost.rank=0;h.alive=false;land('frost');land('frost');assert(frost.hits==1 and frost.snapshot.impact==8)
`));
test('Frost projectile eligibility follows paid E without spending resources',()=>lua(`
h.GetAggroTarget=function()return t end
assert(im:GetModifierProjectileName());fire.rank=0;assert(not im:GetModifierProjectileName())
fire.rank=1;assert(im:GetModifierProjectileName());assert(count('resource_call')==0 and count('perform_call')==0)
server=false;assert(not im:GetModifierProjectileName())
`));
test('Frost ready root is retired when its paid E disappears and can restore once',()=>lua(`
PATTACH_POINT_FOLLOW=8;local created,destroyed,released=0,0,0;local origin={}
h.ScriptLookupAttachment=function()return 1 end;h.GetAbsOrigin=function()return origin end
ParticleManager={CreateParticle=function()created=created+1;return created end,SetParticleControlEnt=function()end,
 DestroyParticle=function()destroyed=destroyed+1 end,ReleaseParticleIndex=function()released=released+1 end}
im:OnIntervalThink();assert(created==1 and im.ready_particle)
fire.rank=0;im:OnIntervalThink();assert(not im.ready_particle and destroyed==1 and released==1)
fire.rank=1;im:OnIntervalThink();assert(created==2 and im.ready_particle);assert(count('resource_call')==0)
`));
test('unknown consumed-marker values cannot grant a Jakiro upgrade',()=>lua(`
h.HasItemInInventory=function()return true end
for _,value in ipairs({'true',1,{}})do h.HasModifier=function()return value end;assert(A:HasShard(h)==false)end
h.HasModifier=nil;assert(A:HasShard(h)==false)
`));
test('a paid-slot query outage suppresses Frost presentation without repeated warnings and can recover',()=>lua(`
h.GetAggroTarget=function()return t end
local find=h.FindAbilityByName;h.FindAbilityByName=function()error('native paid-slot query unavailable')end
assert(not im:GetModifierProjectileName());assert(not im:GetModifierProjectileName());assert(warnings==1)
h.FindAbilityByName=find;assert(im:GetModifierProjectileName());assert(count('resource_call')==0)
`));
test('manual Frost cannot adopt another paid slot during its cooldown inspection',()=>lua(`
h.shard=true;once('frost_cooldown',function()
 h.abilities[fire.name]={IsNull=function()return false end,GetCaster=function()return h end,GetAbilityName=function()return fire.name end,GetLevel=function()return 1 end}
end)
-- Shard skips clock reads: replace the paid source through the entitlement query.
local has=h.HasModifier;h.HasModifier=function(self,name)
 if hooks.frost_cooldown then visit('frost_cooldown')end
 return has(self,name)
end
manual('frost');assert(count('perform_call')==0 and count('resource_call')==0)
`));
test('paid-rank policy version is independently snapshotted',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).jakiroUpgradeOwnershipVersion=='jakiro-upgrade-ownership-2026-11-30-1')
`));
