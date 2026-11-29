import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_AGHANIM_RECONCILIATION_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_AGHANIM_RECONCILIATION_REVISION+':game/scripts/vscripts/heroes/aghanim_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);
  override="package.preload['heroes/aghanim_manager']=function(...)\n"+r.stdout+'\nend\n';
}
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
function hero:IsRealHero()return true end
function hero:IsIllusion()return false end
function hero:IsClone()return false end
function hero:IsTempestDouble()return false end
function hero:GetPlayerID()return 0 end
function hero:GetTeamNumber()return 2 end
local selected=hero
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)return id==0 and selected or nil end}
local A=require('heroes/aghanim_manager')
local function update(h)A:UpdateHeroAghanimState(h or hero,'Tank')end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('AGHANIM_RECONCILIATION_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/AGHANIM_RECONCILIATION_PASS/);
}

test('rejected native additions remain unacknowledged and recover once after native readiness returns',()=>lua(`
addMode[s]='refuse';addMode[d]='refuse';update()
assert(not A.activeScepters[901]and not A.activeShards[901]and not next(hero.mods)and adds==2)
addMode={};update();update()
assert(A.activeScepters[901]and A.activeShards[901]and hero.mods[s]and hero.mods[d]and adds==4)
`));

test('rejected native removals retain observed active state until both effects are actually gone',()=>lua(`
update();hero.scepter=false;hero.shard=false;removeMode[s]='refuse';removeMode[d]='refuse';update()
assert(A.activeScepters[901]and A.activeShards[901]and hero.mods[s]and hero.mods[d]and removes==2)
removeMode={};update();update()
assert(not A.activeScepters[901]and not A.activeShards[901]and not next(hero.mods)and removes==4)
`));

test('accepted-then-thrown native additions acknowledge observed effects without refreshing them',()=>lua(`
addMode[s]='after';addMode[d]='after';update();update()
assert(hero.mods[s]and hero.mods[d]and A.activeScepters[901]and A.activeShards[901]and adds==2)
`));

test('accepted-then-thrown removals reconcile both resources independently without replaying either call',()=>lua(`
update();hero.scepter=false;hero.shard=false;removeMode[s]='after';removeMode[d]='after'
assert(pcall(update));assert(not next(hero.mods)and not A.activeScepters[901]and not A.activeShards[901]and removes==2)
update();assert(removes==2)
`));

test('legacy tracked-but-unapplied and untracked-but-retained states reconcile from real presence',()=>lua(`
A.activeScepters[901]=true;A.activeShards[901]=true;update()
assert(hero.mods[s]and hero.mods[d]and adds==2)
A.activeScepters[901]=nil;A.activeShards[901]=nil;hero.scepter=false;hero.shard=false;update()
assert(not next(hero.mods)and removes==2)
`));

test('existing observed effects can restore missing tracking without another native addition',()=>lua(`
hero.mods[s]=true;hero.mods[d]=true;update();update()
assert(A.activeScepters[901]and A.activeShards[901]and adds==0 and removes==0)
`));

test('unknown and nonboolean generic presence cannot authorize additions or removals',()=>lua(`
local read=hero.HasModifier;local value
hero.HasModifier=function(self,name)if name==s or name==d then return value end;return read(self,name)end
for _,row in ipairs({{}, {v=1},{v='false'},{v={}}})do value=row.v;update();assert(adds==0 and removes==0 and not A.activeScepters[901]and not A.activeShards[901])end
hero.HasModifier=read;update();assert(adds==2 and hero.mods[s]and hero.mods[d])
`));

test('a failed generic observation does not retire the periodic loop or block the independently known other effect',()=>lua(`
local read=hero.HasModifier
hero.HasModifier=function(self,name)if name==s then error('scepter presence unavailable')end;return read(self,name)end
A:Init();assert(frames[1]()==1 and A.thinkerRunning and not hero.mods[s]and hero.mods[d]and not A.activeScepters[901]and A.activeShards[901])
hero.HasModifier=read;assert(frames[1]()==1 and hero.mods[s]and adds==2)
`));

test('reentrant updates cannot enter ownership/native helpers before an active upgrade update finishes',()=>lua(`
local observed
hero.onAdd=function(self,name)if name==s then local before=ownershipReads;update();observed=ownershipReads==before end end
update();assert(observed and adds==2 and hero.mods[s]and hero.mods[d])
`));

test('changed native ownership during the first effect cannot grant the stale second upgrade snapshot',()=>lua(`
hero.onAdd=function(self,name)if name==s then self.shard=false end end
update();assert(hero.mods[s]and not hero.mods[d]and adds==1 and A.activeScepters[901]and not A.activeShards[901])
update();assert(adds==1)
`));

test('actor invalidation during native application cannot commit stale tracking or call the second effect',()=>lua(`
hero.onAdd=function(self,name)if name==s then self.deleted=true end end
update();assert(adds==1 and not A.activeScepters[901]and not A.activeShards[901]and not hero.mods[d])
assert(not next(A.upgradeInFlight))
`));

test('terminal callback during native application cannot commit tracking or start the second effect',()=>lua(`
hero.onAdd=function(_,name)if name==s then require('boons/boon_manager'):EndMatch()end end
update();assert(adds==1 and not A.activeScepters[901]and not A.activeShards[901]and not hero.mods[d])
assert(not next(A.upgradeInFlight))
`));

test('a new Blessing owner created by a native callback suspends the remaining update',()=>lua(`
local pending={phase='granting'}
hero.onAdd=function(self,name)if name==s then self.enfosBlessingTransaction=pending end end
update();assert(hero.enfosBlessingTransaction==pending and adds==1 and not A.activeScepters[901]and not hero.mods[d])
`));

test('replaced tracking maps are preserved instead of receiving old callback acknowledgements',()=>lua(`
local newer={sentinel=true}
hero.onAdd=function(_,name)if name==s then A.activeScepters=newer end end
update();assert(A.activeScepters==newer and not newer[901]and not A.activeShards[901]and adds==1)
`));

test('a same-index different actor cannot reenter the active update and later reconciles its own observed effects',()=>lua(`
local other=setmetatable({mods={},scepter=true,shard=true,index=901},{__index=hero});local nested=false
hero.onAdd=function(self,name)if name==s then update(other);nested=not next(other.mods)end end
update();assert(nested and hero.mods[s]and hero.mods[d]and adds==2)
other.onAdd=false;selected=other;update(other);assert(other.mods[s]and other.mods[d]and adds==4)
`));

test('optional diagnostics remain bounded during refused effects and cannot strand retry recovery',()=>lua(`
addMode[s]='refuse';addMode[d]='refuse'
Log.Warn=function()warnings=warnings+1;error('diagnostic unavailable')end
for n=1,20 do update()end
assert(warnings==2 and adds==40 and not A.activeScepters[901]and not A.activeShards[901])
addMode={};update();assert(hero.mods[s]and hero.mods[d]and adds==42 and not next(A.upgradeInFlight))
`));

test('missing native modifier APIs never acknowledge effects that were not applied or removed',()=>lua(`
local add,remove=hero.AddNewModifier,hero.RemoveModifierByName
hero.AddNewModifier=nil;update();assert(not next(hero.mods)and not A.activeScepters[901]and not A.activeShards[901])
hero.AddNewModifier=add;update();hero.scepter=false;hero.shard=false;hero.RemoveModifierByName=nil;update()
assert(hero.mods[s]and hero.mods[d]and A.activeScepters[901]and A.activeShards[901])
hero.RemoveModifierByName=remove;update();assert(not next(hero.mods)and not A.activeScepters[901]and not A.activeShards[901])
`));

test('same-match Init reentry retains the active update and does not duplicate either effect',()=>lua(`
hero.onAdd=function()A:Init()end
update();assert(adds==2 and #frames==1 and A.activeScepters[901]and A.activeShards[901]and not next(A.upgradeInFlight))
`));

test('lost post-add observations hold acknowledgement and recover without resubmitting the accepted modifier',()=>lua(`
local read=hero.HasModifier
hero.onAdd=function(self,name)if name==s then self.HasModifier=function(h,id)if id==s or id==d then error('post-add observation unavailable')end;return read(h,id)end end end
update();assert(hero.mods[s]and adds==1 and not A.activeScepters[901]and not A.activeShards[901])
hero.HasModifier=read;hero.onAdd=nil;update();update()
assert(hero.mods[s]and hero.mods[d]and A.activeScepters[901]and A.activeShards[901]and adds==2)
`));

test('lost post-remove observations retain acknowledgement until known absence without deleting the same effect again',()=>lua(`
update();local read=hero.HasModifier;hero.scepter=false;hero.shard=false
hero.onRemove=function(self,name)if name==s then self.HasModifier=function(h,id)if id==s or id==d then return nil end;return read(h,id)end end end
update();assert(not hero.mods[s]and hero.mods[d]and A.activeScepters[901]and removes==1)
hero.HasModifier=read;hero.onRemove=nil;update();update()
assert(not next(hero.mods)and not A.activeScepters[901]and not A.activeShards[901]and removes==2)
`));

test('an unexpected ownership read error releases the active update before explicit recovery',()=>lua(`
local query=hero.HasScepter;hero.HasScepter=function()error('native ownership unavailable')end
assert(not pcall(update)and not next(A.upgradeInFlight)and adds==0)
hero.HasScepter=query;update();assert(hero.mods[s]and hero.mods[d]and adds==2)
`));

test('a changed native entity index cannot receive an old callback acknowledgement',()=>lua(`
hero.onAdd=function(self,name)if name==s then self.index=902 end end
update();assert(adds==1 and not A.activeScepters[901]and not A.activeShards[901])
hero.onAdd=nil;update();assert(A.activeScepters[902]and A.activeShards[902]and adds==2)
`));

test('Witch Doctor auxiliary setters and removal are idempotent during generic modifier retries',()=>lua(`
hero.scepter=false;hero.GetUnitName=function()return 'npc_dota_hero_witch_doctor'end
local extra,created,writes,deleted=nil,0,0,0
hero.FindAbilityByName=function(_,name)if name=='enfos_wd_voodoo_switcheroo'then return extra end end
hero.AddAbility=function()created=created+1;extra={rank=0,hidden=true,active=false,
 GetAbilityName=function()return 'enfos_wd_voodoo_switcheroo'end,GetCaster=function()return hero end,
 IsNull=function()return false end,GetLevel=function(self)return self.rank end,IsHidden=function(self)return self.hidden end,IsActivated=function(self)return self.active end,
 SetLevel=function(self,n)writes=writes+1;self.rank=n end,SetHidden=function(self,v)writes=writes+1;self.hidden=v end,SetActivated=function(self,v)writes=writes+1;self.active=v end};return extra end
hero.RemoveAbility=function()deleted=deleted+1;extra=nil end
addMode[d]='refuse';for n=1,5 do update()end
assert(created==1 and writes==3 and extra.rank==1 and not extra.hidden and extra.active and not A.activeShards[901])
addMode={};update();assert(A.activeShards[901]and created==1 and writes==3)
hero.shard=false;removeMode[d]='refuse';for n=1,5 do update()end
assert(extra==nil and deleted==1 and A.activeShards[901])
removeMode={};update();assert(not A.activeShards[901]and deleted==1)
`));

test('Lich extra-slot presentation is not repeatedly reset while generic modifier cleanup is pending',()=>lua(`
function IsServer()return true end;function LinkLuaModifier()end
hero.scepter=false;hero.GetUnitName=function()return 'npc_dota_hero_lich'end
local writes=0;local extra={rank=0,hidden=true,active=false,
 IsNull=function()return false end,GetLevel=function(self)return self.rank end,IsHidden=function(self)return self.hidden end,IsActivated=function(self)return self.active end,
 SetLevel=function(self,n)writes=writes+1;self.rank=n end,SetHidden=function(self,v)writes=writes+1;self.hidden=v end,SetActivated=function(self,v)writes=writes+1;self.active=v end}
hero.FindAbilityByName=function(_,name)if name=='enfos_lich_ice_spire'then return extra end end
addMode[d]='refuse';for n=1,5 do update()end
assert(writes==3 and extra.rank==1 and extra.active and not extra.hidden)
addMode={};update();hero.shard=false;removeMode[d]='refuse';for n=1,5 do update()end
assert(writes==6 and extra.rank==0 and not extra.active and extra.hidden and A.activeShards[901])
removeMode={};update();assert(writes==6 and not A.activeShards[901])
`));

test('modifier-reconciliation policy is snapshotted without loading Aghanim runtime',()=>lua(`
package.loaded['heroes/aghanim_manager']=nil;class=nil
local config=require('waves/balance_config')
assert(config.Snapshot('normal',1,1).aghanimReconciliationVersion=='aghanim-reconciliation-2026-11-28-1')
assert(not package.loaded['heroes/aghanim_manager'])
`));

for(const [kind,acquired,lost]of [['scepter','OnScepterAcquired','OnScepterLost'],['shard','OnShardAcquired','OnShardLost']])for(const direction of ['gain','loss']){
 test(`missing ${kind} ${direction} callback cannot dispatch the opposite transition or another resource`,()=>lua(`
hero.mods[s]=true;hero.mods[d]=true
${direction==='loss'?`A.activeScepters[901]=true;A.activeShards[901]=true;hero.${kind}=false`:''}
local original=A.${direction==='gain'?acquired:lost};A.${direction==='gain'?acquired:lost}=nil
assert(pcall(update)and adds==0 and removes==0 and hero.mods[s]and hero.mods[d])
A.${direction==='gain'?acquired:lost}=original;update()
${direction==='gain'?`assert(A.${kind==='scepter'?'activeScepters':'activeShards'}[901]and adds==0 and removes==0)`:`assert(not hero.mods[${kind==='scepter'?'s':'d'}]and hero.mods[${kind==='scepter'?'d':'s'}]and adds==0 and removes==1)`}
`));
}
