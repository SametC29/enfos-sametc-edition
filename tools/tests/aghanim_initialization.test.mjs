import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
let override='';
if(process.env.ENFOS_AGHANIM_TEST_REVISION){
  const r=spawnSync('git',['show',process.env.ENFOS_AGHANIM_TEST_REVISION+':game/scripts/vscripts/heroes/aghanim_manager.lua'],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);override="package.preload['heroes/aghanim_manager']=function(...)\n"+r.stdout+'\nend\n';
}
function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local A;local phase,paused=10,false;local modeAvailable=true;local timerMode='ok';local timerHook
local queriedSlots={};local frames={};local sets,updates,queries,grants,removed=0,0,0,0,0;local infoThrows=false
local mode={SetContextThink=function(_,name,fn,delay)
 assert(name=='AghanimManagerPeriodicThink'and delay==1);sets=sets+1;if timerHook then timerHook()end
 if timerMode=='throw'then error('timer rejected')end;frames[#frames+1]=fn
 if timerMode=='accept_throw'then error('accepted timer failure')end
end}
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end,
 GetGameModeEntity=function()return modeAvailable and mode or nil end}
local hero={mods={},items={},scepter=false,shard=false,
 IsNull=function()return false end,IsAlive=function(self)return not self.dead end,
 IsRealHero=function()return true end,IsIllusion=function()return false end,
 IsClone=function()return false end,IsTempestDouble=function()return false end,
 GetPlayerID=function()return 0 end,GetTeamNumber=function()return 2 end,
 GetUnitName=function()return 'fixture_hero'end,GetEntityIndex=function()return 901 end,
 HasScepter=function(self)return self.scepter end,HasItemInInventory=function(self,name)return name=='item_aghanims_shard'and self.shard end,
 HasModifier=function(self,name)return self.mods[name]or false end,
 AddNewModifier=function(self,_,_,name)grants=grants+1;self.mods[name]=true;return {}end,
 RemoveModifierByName=function(self,name)removed=removed+1;if not self.rejectCleanup then self.mods[name]=nil end end,
 GetItemInSlot=function(self,slot)return self.items[slot]end,RemoveItem=function()end}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,GetSelectedHeroEntity=function(_,id)queries=queries+1;queriedSlots[id]=true;return id==0 and hero or nil end}
require('lib/log');Log.Info=function()if infoThrows then error('diagnostic failed')end end;Log.Warn=function()end;Log.Error=function()end
local function scannedAllSlots()for id=0,23 do if not queriedSlots[id]then return false end end;queriedSlots={};return true end
A=require('heroes/aghanim_manager');local productionUpdate=A.UpdateHeroAghanimState
A.UpdateHeroAghanimState=function()updates=updates+1 end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:override+setup+body+"\nprint('AGHANIM_INITIALIZATION_PASS')\n",encoding:'utf8',timeout:30000});
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/AGHANIM_INITIALIZATION_PASS/);
}
test('cold healthy initialization keeps one second update and original pause/dead/post-game behavior',()=>lua(`
A:Init();A:Init();assert(sets==1 and frames[1]()==1 and updates==1 and queries==26)
paused=true;assert(frames[1]()==1 and updates==1 and queries==26)
paused=false;hero.dead=true;assert(frames[1]()==1 and updates==1 and queries==50)
phase=11;assert(frames[1]()==nil and updates==1 and queries==50)
`));
test('first Init preserves upgrades applied earlier in partial bootstrap without repeating acquisition',()=>lua(`
hero.scepter=true;hero.shard=true;A.activeScepters[901]=true;A.activeShards[901]=true
hero.mods.modifier_enfos_scepter_upgrade=true;hero.mods.modifier_enfos_shard_upgrade=true
local scepters,shards=A.activeScepters,A.activeShards;A:Init();productionUpdate(A,hero,'Tank')
assert(A.activeScepters==scepters and A.activeShards==shards and scepters[901]and shards[901]and grants==0)
`));
for(const failure of ['throw','accept_throw'])test(`timer ${failure} remains retryable without losing tracking or authorizing the stale callback`,()=>lua(`
timerMode='${failure}';local scepters,shards=A.activeScepters,A.activeShards;A.activeScepters[901]=true
assert(not pcall(function()A:Init()end));local old=frames[1];timerMode='ok';assert(A:Init()==true)
assert(A.activeScepters==scepters and A.activeShards==shards and scepters[901]and sets==2)
if old then assert(old()==nil and queries==0)end;assert(frames[#frames]()==1 and updates==1 and queries==26)
`));
test('a missing mode entity is visible and a later Init can install the required update',()=>lua(`
modeAvailable=false;assert(not pcall(function()A:Init()end));modeAvailable=true
assert(A:Init()==true and sets==1 and frames[1]()==1 and updates==1)
`));
test('a missing context setter cannot poison future initialization',()=>lua(`
local set=mode.SetContextThink;mode.SetContextThink=nil;assert(not pcall(function()A:Init()end));mode.SetContextThink=set
assert(A:Init()==true and sets==1 and frames[1]()==1)
`));
test('initialization diagnostics cannot prevent context setup or later tracking',()=>lua(`
infoThrows=true;assert(A:Init()==true);assert(sets==1 and frames[1]()==1 and updates==1)
`));
test('synchronous Init reentry cannot duplicate the context or replace ledgers',()=>lua(`
local entries=0;timerHook=function()entries=entries+1;if entries<3 then assert(A:Init()==false)end end
assert(A:Init()==true and entries==1 and sets==1)
`));
test('retired and failed contexts explicitly rearm while stale callbacks cannot clear newer ownership',()=>lua(`
A:Init();local originalThink=A.OnThink;A.OnThink=function()return nil end
assert(frames[1]()==nil);A.OnThink=originalThink;A:Init();assert(#frames==2 and frames[1]()==nil and frames[2]()==1)
A.OnThink=function()error('update failed')end;assert(not pcall(frames[2]));A.OnThink=originalThink;A:Init()
assert(#frames==3 and frames[2]()==nil and frames[3]()==1)
`));
test('actual pending Blessing rollback survives failed Init and recovers through the rearmed original loop',()=>lua(`
timerMode='throw';assert(not pcall(function()A:Init()end))
local item={IsNull=function()return false end,GetAbilityName=function()return 'item_ultimate_scepter'end};hero.items[0]=item;hero.rejectCleanup=true
assert(not A:ConsumeBlessing(hero,item));local transaction=hero.enfosBlessingTransaction;assert(transaction and transaction.phase=='rollback')
local count=grants;timerMode='ok';A:Init();assert(hero.enfosBlessingTransaction==transaction and hero.items[0]==item)
paused=true;frames[1]();assert(hero.enfosBlessingTransaction==transaction)
paused=false;hero.rejectCleanup=false;frames[1]();assert(not hero.enfosBlessingTransaction and hero.items[0]==item and grants==count and updates==1)
assert(not hero:HasModifier('modifier_item_ultimate_scepter_consumed')and not hero:HasModifier('modifier_item_ascended_aghanims_blessing_consumed'))
`));
test('unexpected native read error remains visible and releases only that callback ownership for explicit repair',()=>lua(`
A:Init();local read=PlayerResource.GetSelectedHeroEntity;PlayerResource.GetSelectedHeroEntity=function()error('read failed')end
assert(not pcall(frames[1]));PlayerResource.GetSelectedHeroEntity=read;A:Init();assert(frames[1]()==nil and frames[2]()==1 and updates==1)
`));
test('snapshot version stays data-only without loading the Aghanim runtime or requiring native class registration',()=>lua(`
package.loaded['heroes/aghanim_manager']=nil;class=nil
local config=require('waves/balance_config');assert(config.Snapshot('normal',1,1).aghanimInitializationVersion=='aghanim-initialization-2026-11-27-1')
assert(not package.loaded['heroes/aghanim_manager']and sets==0)
`));

test('authoritative end retires the periodic callback before queries or pending settlement and retains tracking',()=>lua(`
local settled=0;local transaction={phase='settling',consumed=true,options={settle=function()settled=settled+1;return true end}}
hero.enfosBlessingTransaction=transaction;A.activeScepters[901]=true;A.activeShards[901]=true
A:Init();require('boons/boon_manager'):EndMatch();assert(phase==10)
assert(frames[1]()==nil and queries==0 and updates==0 and settled==0 and hero.enfosBlessingTransaction==transaction)
assert(A.activeScepters[901]and A.activeShards[901]and not A.thinkerRunning and not A.thinkerSession)
A:Init();assert(frames[1]()==nil and frames[2]()==nil and queries==0 and settled==0)
`));

test('actual Life elimination closes the periodic Aghanim loop before the native phase advances',()=>lua(`
function Vector(x,y,z)return {x=x,y=y,z=z}end
CustomNetTables={SetTableValue=function()end};local winner
GameRules.SetGameWinner=function(_,team)winner=team end
local life=require('waves/life_core');life:Init();A:Init();life:SetLife(3,0)
assert(life.isGameOver and winner==2 and phase==10)
assert(frames[1]()==nil and queries==0 and updates==0 and grants==0 and removed==0)
`));

test('native terminal retirement cannot resume upgrades on a lower phase read or explicit service rebind',()=>lua(`
A:Init();phase=11;assert(frames[1]()==nil);phase=10;A:Init()
assert(frames[2]()==nil and queries==0 and updates==0 and grants==0 and removed==0)
`));

test('missing lifecycle readiness defers the same periodic callback without querying heroes or losing tracking',()=>lua(`
A:Init();A.activeScepters[901]=true;local rule=GameRules;local state,pause,terminal=rule.State_Get,rule.IsGamePaused,DOTA_GAMERULES_STATE_POST_GAME
for _,missing in ipairs({'rules','state','pause','enum'})do
 GameRules=rule;rule.State_Get=state;rule.IsGamePaused=pause;DOTA_GAMERULES_STATE_POST_GAME=terminal
 if missing=='rules'then GameRules=nil elseif missing=='state'then rule.State_Get=nil elseif missing=='pause'then rule.IsGamePaused=nil else DOTA_GAMERULES_STATE_POST_GAME=nil end
 local ran,interval=pcall(frames[1]);assert(ran and interval==1 and queries==0 and updates==0 and A.thinkerRunning and A.activeScepters[901])
end
GameRules=rule;rule.State_Get=state;rule.IsGamePaused=pause;DOTA_GAMERULES_STATE_POST_GAME=terminal
assert(frames[1]()==1 and queries==26 and updates==1 and sets==1)
`));

test('direct upgrade reconciliation cannot acquire or erase tracking after authoritative end',()=>lua(`
local B=require('boons/boon_manager');B:EndMatch()
hero.scepter=true;hero.shard=true;productionUpdate(A,hero,'Tank')
assert(not A.activeScepters[901]and not A.activeShards[901]and grants==0 and removed==0)
A.activeScepters[901]=true;A.activeShards[901]=true;hero.scepter=false;hero.shard=false
productionUpdate(A,hero,'Tank');assert(A.activeScepters[901]and A.activeShards[901]and grants==0 and removed==0)
`));

test('direct upgrade reconciliation respects native terminal state and retains that retirement on a lower read',()=>lua(`
hero.scepter=true;hero.shard=true;phase=11;productionUpdate(A,hero,'Tank');phase=10;productionUpdate(A,hero,'Tank')
assert(not A.activeScepters[901]and not A.activeShards[901]and grants==0 and removed==0)
`));

test('deferred Blessing recovery holds payment while paused and resumes the exact receipt without replay',()=>lua(`
local settled,feedback=0,0
local t={phase='settling',consumed=true,options={settle=function()settled=settled+1;return true end,onConsumed=function()feedback=feedback+1 end}}
hero.enfosBlessingTransaction=t;paused=true
assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==t and not t.busy and settled==0 and feedback==0)
paused=false;assert(A:RecoverBlessingTransaction(hero)and not hero.enfosBlessingTransaction and settled==1 and feedback==1)
assert(not A:RecoverBlessingTransaction(hero)and settled==1 and feedback==1)
`));

test('default recovery preserves every pending phase and its modifiers after authoritative end',()=>lua(`
require('boons/boon_manager'):EndMatch();local settled,observed=0,0
for _,phase in ipairs({'consuming','settling','rollback'})do
 local t={phase=phase,consumed=true,item={IsNull=function()observed=observed+1;return true end},modifiers={'old'},options={settle=function()settled=settled+1;return true end}}
 hero.mods.old=true;hero.enfosBlessingTransaction=t
 assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==t and not t.busy and hero.mods.old)
end
assert(settled==0 and observed==0 and removed==0 and grants==0)
`));

test('default recovery fails closed during missing match readiness and resumes the same transaction afterward',()=>lua(`
local settled=0;local t={phase='settling',consumed=true,options={settle=function()settled=settled+1;return true end}}
hero.enfosBlessingTransaction=t;local pause=GameRules.IsGamePaused;GameRules.IsGamePaused=nil
assert(not A:RecoverBlessingTransaction(hero)and hero.enfosBlessingTransaction==t and settled==0 and not t.busy)
GameRules.IsGamePaused=pause;assert(A:RecoverBlessingTransaction(hero)and settled==1 and not hero.enfosBlessingTransaction)
`));

test('failed optional acquisition logs cannot leave tracked Scepter or Shard without its modifier',()=>lua(`
hero.scepter=true;hero.shard=true;infoThrows=true
assert(pcall(productionUpdate,A,hero,'Tank'))
assert(A.activeScepters[901]and A.activeShards[901]and hero.mods.modifier_enfos_scepter_upgrade and hero.mods.modifier_enfos_shard_upgrade and grants==2)
infoThrows=false;productionUpdate(A,hero,'Tank');assert(grants==2 and removed==0)
`));

test('failed optional loss logs cannot strand modifiers after their tracked ownership is cleared',()=>lua(`
hero.scepter=true;hero.shard=true;productionUpdate(A,hero,'Tank');assert(grants==2)
hero.scepter=false;hero.shard=false;infoThrows=true;assert(pcall(productionUpdate,A,hero,'Tank'))
assert(not A.activeScepters[901]and not A.activeShards[901]and not next(hero.mods)and removed==2)
infoThrows=false;productionUpdate(A,hero,'Tank');assert(removed==2 and grants==2)
`));

test('actual periodic acquisition and loss survive logging failure without retiring context or repeating effects',()=>lua(`
A.UpdateHeroAghanimState=productionUpdate;A:Init();infoThrows=true;hero.scepter=true;hero.shard=true
assert(frames[1]()==1 and A.thinkerRunning and grants==2 and scannedAllSlots())
assert(frames[1]()==1 and grants==2 and removed==0 and scannedAllSlots())
hero.scepter=false;hero.shard=false
assert(frames[1]()==1 and removed==2 and not next(hero.mods)and A.thinkerRunning)
assert(frames[1]()==1 and grants==2 and removed==2 and sets==1)
`));

test('the actual structured logger cannot interrupt upgrades when its clock formatting fails',()=>lua(`
dofile('game/scripts/vscripts/lib/log.lua')
GameRules.GetGameTime=function()return 'unavailable' end
hero.scepter=true;hero.shard=true;assert(pcall(productionUpdate,A,hero,'Support'))
assert(hero.mods.modifier_enfos_scepter_upgrade and hero.mods.modifier_enfos_shard_upgrade and grants==2)
hero.scepter=false;hero.shard=false;assert(pcall(productionUpdate,A,hero,'Support'))
assert(not next(hero.mods)and removed==2 and not A.activeScepters[901]and not A.activeShards[901])
`));

test('unavailable optional logging does not prevent either upgrade transition',()=>lua(`
Log.Info=nil;hero.scepter=true;hero.shard=true;assert(pcall(productionUpdate,A,hero,'Mage'))
hero.scepter=false;hero.shard=false;assert(pcall(productionUpdate,A,hero,'Mage'))
assert(grants==2 and removed==2 and not next(hero.mods))
`));

test('healthy generic transitions preserve one grant and removal per upgrade in all five roles',()=>lua(`
for _,role in ipairs({'Tank','Fighter','Carry','Mage','Support'})do
 hero.scepter=true;hero.shard=true;productionUpdate(A,hero,role);productionUpdate(A,hero,role)
 assert(A.activeScepters[901]and A.activeShards[901]and hero.mods.modifier_enfos_scepter_upgrade and hero.mods.modifier_enfos_shard_upgrade)
 hero.scepter=false;hero.shard=false;productionUpdate(A,hero,role);productionUpdate(A,hero,role)
 assert(not A.activeScepters[901]and not A.activeShards[901]and not next(hero.mods))
end
assert(grants==10 and removed==10)
`));
