import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_WD_SHARD_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_WD_SHARD_REVISION+':game/scripts/vscripts/heroes/aghanim_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  override="package.preload['heroes/aghanim_manager']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function IsServer()return true end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local phase=10;local frames={}
GameRules={State_Get=function()return phase end,IsGamePaused=function()return false end,
 GetGameModeEntity=function()return {SetContextThink=function(_,_,fn)frames[#frames+1]=fn end}end}
local warnings=0;require('lib/log');Log.Info=function()end;Log.Warn=function()warnings=warnings+1 end
local name='enfos_wd_voodoo_switcheroo';local extra,adds,removes,writes=nil,0,0,0
local addMode,removeMode,setMode=nil,nil,{}
local hero={mods={},shard=true,index=902}
function hero:IsNull()return self.deleted==true end
function hero:IsAlive()return true end
function hero:IsRealHero()return true end
function hero:IsIllusion()return false end
function hero:IsClone()return false end
function hero:IsTempestDouble()return false end
function hero:GetPlayerID()return 0 end
function hero:GetTeamNumber()return 2 end
function hero:GetEntityIndex()return self.index end
function hero:GetUnitName()return 'npc_dota_hero_witch_doctor'end
function hero:HasScepter()return false end
function hero:HasItemInInventory(n)return n=='item_aghanims_shard'and self.shard end
function hero:HasModifier(n)return self.mods[n]==true end
function hero:AddNewModifier(_,_,n)self.mods[n]=true end
function hero:RemoveModifierByName(n)self.mods[n]=nil end
function hero:FindAbilityByName(n)assert(n==name);if self.onFind then return self:onFind()end;return extra end
local function ability()
 local a={rank=0,hidden=true,active=false,writes={}}
 function a:IsNull()return self.deleted==true end
 function a:GetAbilityName()return name end
 function a:GetCaster()return hero end
 function a:GetLevel()return self.rank end
 function a:IsHidden()return self.hidden end
 function a:IsActivated()return self.active end
 local function set(self,k,v)
  writes=writes+1;self.writes[k]=(self.writes[k]or 0)+1
  if setMode[k]=='before'then error('setter raised before effect')end
  if setMode[k]=='refuse'then return end
  self[k]=v
  if self.onSet then self:onSet(k,v)end
  if setMode[k]=='after'then error('setter raised after effect')end
 end
 function a:SetLevel(v)set(self,'rank',v)end
 function a:SetHidden(v)set(self,'hidden',v)end
 function a:SetActivated(v)set(self,'active',v)end
 return a
end
function hero:AddAbility(n)
 assert(n==name);adds=adds+1
 if addMode=='before'then error('creation raised before effect')end
 if addMode=='refuse'then return nil end
 extra=ability()
 if self.onAdd then self:onAdd(extra)end
 if addMode=='after'then error('creation raised after effect')end
 if addMode=='nil_after'then return nil end
 return extra
end
function hero:RemoveAbility(n)
 assert(n==name);removes=removes+1
 if removeMode=='before'then error('removal raised before effect')end
 if removeMode=='refuse'then return end
 extra=nil
 if self.onRemove then self:onRemove()end
 if removeMode=='after'then error('removal raised after effect')end
end
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,GetSelectedHeroEntity=function(_,id)return id==0 and hero or nil end}
local A=require('heroes/aghanim_manager')
local function update()A:UpdateHeroAghanimState(hero,'Support')end
local function ready()assert(extra and extra.rank==1 and extra.hidden==false and extra.active==true)end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('WD_SHARD_RECOVERY_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/WD_SHARD_RECOVERY_PASS/);
}

for(const mode of ['refuse','before'])test(`missing auxiliary creation recovers after ${mode}, independently of acknowledged generic modifier`,()=>lua(`
addMode='${mode}';update();assert(not extra and adds==1 and A.activeShards[902])
addMode=nil;update();ready();update();assert(adds==2 and writes==3)
`));
for(const mode of ['after','nil_after'])test(`observed auxiliary identity prevents duplicate creation after ${mode}`,()=>lua(`
addMode='${mode}';update();update();ready();assert(adds==1 and writes==3)
`));
test('lost or hidden auxiliary slot recovers without replaying existing rank or generic buff',()=>lua(`
update();ready();local original=extra;local n=writes;update();assert(extra==original and writes==n)
extra.hidden=true;extra.active=false;update();ready();assert(writes==n+2 and adds==1)
extra=nil;update();ready();assert(adds==2 and writes==n+5)
`));
for(const field of ['rank','hidden','active'])for(const mode of ['refuse','before','after'])test(`${field} setter ${mode} uses observed postcondition and resumes only incomplete work`,()=>lua(`
setMode.${field}='${mode}';update();local a=extra;assert(a and adds==1)
local before=a.writes.${field};setMode={};update();update();ready();assert(extra==a and adds==1)
assert(a.writes.${field}==before+${mode==='after'?0:1})
`));
for(const mode of ['refuse','before','after'])test(`auxiliary removal ${mode} recovers independently of absent generic modifier`,()=>lua(`
update();hero.shard=false;removeMode='${mode}';update();assert(not A.activeShards[902])
removeMode=nil;update();update();assert(extra==nil and removes==${mode==='after'?1:2})
`));
test('unknown lookup cannot authorize duplicate creation or repeat an already accepted removal',()=>lua(`
hero.onFind=function()error('lookup unavailable')end;update();assert(adds==0 and removes==0)
hero.onFind=nil;update();ready();hero.shard=false
hero.onRemove=function(self)self.onFind=function()error('post-removal lookup unavailable')end end
update();assert(extra==nil and removes==1);hero.onFind=nil;update();assert(removes==1)
`));
test('unknown Boolean and rank observations cannot authorize presentation or rank writes',()=>lua(`
extra=ability();local a=extra;local level,hidden,active=a.GetLevel,a.IsHidden,a.IsActivated
a.GetLevel=function()return nil end;update();assert(writes==0)
a.GetLevel=level;a.IsHidden=function()return 'false'end;update();assert(a.rank==1 and writes==1)
a.IsHidden=hidden;a.IsActivated=function()return nil end;update();assert(not a.hidden and writes==2)
a.IsActivated=active;update();ready();assert(writes==3 and adds==0)
`));
for(const foreign of ['deleted','null_unknown','name','caster','scalar'])test(`invalid ${foreign} auxiliary observation cannot authorize creation, setters or removal`,()=>lua(`
extra=ability()
${foreign==='deleted'?'extra.deleted=true':foreign==='null_unknown'?'extra.IsNull=function()return nil end':foreign==='name'?"extra.GetAbilityName=function()return 'other_ability'end":foreign==='caster'?'extra.GetCaster=function()return {}end':'extra=false'}
update();hero.shard=false;update();assert(adds==0 and writes==0 and removes==0)
`));
test('reentry during ability creation cannot start another update or duplicate the auxiliary',()=>lua(`
hero.onAdd=function()update()end;update();ready();assert(adds==1 and writes==3 and not next(A.upgradeInFlight))
`));
for(const boundary of ['terminal','deleted','index','maps','blessing','ownership'])test(`creation callback ${boundary} boundary stops subsequent presentation writes`,()=>lua(`
hero.onAdd=function(self)
${boundary==='terminal'?'phase=11':boundary==='deleted'?'self.deleted=true':boundary==='index'?'self.index=903':boundary==='maps'?'A.activeShards={}':boundary==='blessing'?'self.enfosBlessingTransaction={}':'self.shard=false'}
end
update();assert(extra and writes==0 and adds==1 and not next(A.upgradeInFlight))
`));
test('replacement during a setter leaves the replacement untouched until a fresh update',()=>lua(`
hero.onAdd=function(_,a)a.onSet=function(self,k)if k=='rank'then extra=ability()end end end
update();assert(extra and extra.rank==0 and extra.hidden and not extra.active and writes==1)
hero.onAdd=nil;update();ready();assert(adds==1 and writes==4)
`));
test('native ownership change during a setter stops the stale grant and cleans up on the next update',()=>lua(`
hero.onAdd=function(_,a)a.onSet=function(_,k)if k=='rank'then hero.shard=false end end end
update();assert(extra and extra.rank==1 and extra.hidden and writes==1)
update();assert(extra==nil and removes==1 and not A.activeShards[902])
`));
test('late creation query failure retains the actual slot and avoids another AddAbility',()=>lua(`
hero.onAdd=function(self)self.onFind=function()error('post-create query unavailable')end end
update();assert(extra and adds==1 and writes==0);hero.onFind=nil;update();ready();assert(adds==1)
`));
test('missing native creation API defers boundedly without retiring the existing periodic loop',()=>lua(`
local create=hero.AddAbility;hero.AddAbility=nil;A:Init()
for n=1,5 do assert(frames[1]()==1)end;assert(not extra and warnings==1 and A.thinkerRunning)
hero.AddAbility=create;assert(frames[1]()==1);ready();assert(adds==1 and not hero.enfosUpgradeFailures.wd_shard)
`));
test('generic modifier read failure cannot block independently ready auxiliary recovery',()=>lua(`
local read=hero.HasModifier;hero.HasModifier=function(self,n)if n=='modifier_enfos_shard_upgrade'then error('generic presence unavailable')end;return read(self,n)end
update();ready();assert(not A.activeShards[902]and adds==1)
`));

test('missing removal and presentation APIs retain observed work until the APIs recover',()=>lua(`
extra=ability();local setter=extra.SetHidden;extra.SetHidden=nil
update();assert(extra.rank==1 and extra.hidden and writes==1)
extra.SetHidden=setter;update();ready();assert(writes==3)
hero.shard=false;local remove=hero.RemoveAbility;hero.RemoveAbility=nil
update();assert(extra and removes==0);hero.RemoveAbility=remove;update();assert(extra==nil and removes==1)
`));
test('optional diagnostics are bounded per outage, clear on recovery and never interrupt recovery',()=>lua(`
addMode='refuse';for n=1,5 do update()end;assert(warnings==1)
addMode=nil;update();ready();assert(not hero.enfosUpgradeFailures.wd_shard)
extra=nil;addMode='refuse';Log.Warn=function()warnings=warnings+1;error('logging unavailable')end
for n=1,5 do update()end;assert(warnings==2 and not extra and not next(A.upgradeInFlight))
addMode=nil;update();ready();assert(not hero.enfosUpgradeFailures.wd_shard)
`));
for(const boundary of ['terminal','deleted','index','maps','blessing'])test(`rank setter ${boundary} boundary prevents further slot writes`,()=>lua(`
hero.onAdd=function(_,a)a.onSet=function(_,k)if k=='rank'then
${boundary==='terminal'?'phase=11':boundary==='deleted'?'hero.deleted=true':boundary==='index'?'hero.index=903':boundary==='maps'?'A.activeShards={}':'hero.enfosBlessingTransaction={}'}
end end end
update();assert(extra and writes==1 and extra.hidden and not extra.active and not next(A.upgradeInFlight))
`));
test('auxiliary recovery policy is snapshotted without importing runtime managers',()=>lua(`
package.loaded['heroes/aghanim_manager']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).wdShardRecoveryVersion=='wd-shard-recovery-2026-11-28-1')
assert(not package.loaded['heroes/aghanim_manager'])
`));
for(const getter of ['GetCaster','GetAbilityName'])test(`identity-read ${getter} replacement cannot remove the new auxiliary`,()=>lua(`
extra=ability();local previous=extra
previous.${getter}=function()extra=ability();return ${getter==='GetCaster'?'hero':'name'} end
hero.shard=false;update();assert(extra~=previous and removes==0 and writes==0)
update();assert(extra==nil and removes==1)
`));
test('late native presentation side effect cannot acknowledge an incompletely prepared slot',()=>lua(`
hero.onAdd=function(_,a)a.onSet=function(self,k)if k=='active'then self.rank=0 end end end
update();assert(extra and extra.rank==0 and hero.enfosUpgradeFailures.wd_shard)
extra.onSet=nil;update();ready();assert(adds==1 and extra.writes.rank==2 and not hero.enfosUpgradeFailures.wd_shard)
`));

test('normal-map consumed native WD Shard grants the existing generic effect and exact auxiliary once',()=>lua(`
hero.shard=false;hero.mods.modifier_item_aghanims_shard_permanent_buff=true
assert(not require('tools/hero_test_room'):IsEnabled()and A:HasShard(hero))
update();ready();local a=extra;for n=1,20 do update()end
assert(extra==a and adds==1 and writes==3 and A.activeShards[902])
hero.mods.modifier_item_aghanims_shard_permanent_buff=nil;update()
assert(extra==nil and removes==1 and not A.activeShards[902])
hero.mods.modifier_item_aghanims_shard_permanent_buff=true;update();ready();assert(adds==2 and writes==6)
`));
test('native permanent WD ownership survives legacy-alias and inventory loss until the native marker is gone',()=>lua(`
hero.mods.modifier_item_aghanims_shard_permanent_buff=true;hero.mods.modifier_aghanims_shard_consumed=true
update();ready();hero.shard=false;hero.mods.modifier_aghanims_shard_consumed=nil
update();ready();assert(A:HasShard(hero)and adds==1 and removes==0 and writes==3)
hero.mods.modifier_item_aghanims_shard_permanent_buff=nil;update();assert(not A:HasShard(hero)and extra==nil and removes==1)
`));
test('current and legacy WD entitlements preserve missing/invalid-owner rejection',()=>lua(`
hero.shard=false
for _,marker in ipairs({'modifier_item_aghanims_shard_permanent_buff','modifier_item_aghanims_shard_consumed','modifier_aghanims_shard_consumed'})do
 hero.mods={[marker]=true};assert(A:HasShard(hero));hero.deleted=true;assert(not A:HasShard(hero));hero.deleted=false
end
hero.mods={};assert(not A:HasShard(hero));hero.shard=true;assert(A:HasShard(hero));assert(not A:HasShard(nil))
`));
test('reviewed native marker recognition stays hero-scoped and Tools compatibility remains separate',()=>lua(`
hero.shard=false;hero.mods.modifier_item_aghanims_shard_permanent_buff=true
local named=hero.GetUnitName
for _,id in ipairs({'npc_dota_hero_witch_doctor','npc_dota_hero_lich','npc_dota_hero_vengefulspirit','npc_dota_hero_jakiro','npc_dota_hero_lion','npc_dota_hero_dragon_knight'})do
 hero.GetUnitName=function()return id end;assert(A:HasShard(hero))
end
for _,id in ipairs({'npc_dota_hero_lina','npc_dota_hero_sven','npc_dota_hero_puck'})do
 hero.GetUnitName=function()return id end;assert(not A:HasShard(hero))
end
local tools=require('tools/hero_test_room');tools.IsEnabled=function()return true end;assert(A:HasShard(hero))
hero.GetUnitName=named
`));
test('normal-map native WD entitlement recovers a refused auxiliary through the existing periodic loop',()=>lua(`
hero.shard=false;hero.mods.modifier_item_aghanims_shard_permanent_buff=true;addMode='refuse';A:Init()
assert(frames[1]()==1 and A.activeShards[902]and not extra and adds==1)
addMode=nil;assert(frames[1]()==1);ready();assert(adds==2 and frames[1]()==1 and writes==3)
`));
test('native marker detection policy is snapshotted without runtime dependencies',()=>lua(`
package.loaded['heroes/aghanim_manager']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).shardDetectionVersion=='shard-detection-2026-11-28-1')
assert(not package.loaded['heroes/aghanim_manager'])
`));
