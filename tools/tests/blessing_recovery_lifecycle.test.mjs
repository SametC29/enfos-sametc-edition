import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_BLESSING_RECOVERY_REVISION;
let override='';
if(revision){const r=spawnSync('git',['show',revision+':game/scripts/vscripts/heroes/aghanim_manager.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override=`package.preload['heroes/aghanim_manager']=function()\n${r.stdout}\nend\n`;}
function lua(body){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
CustomNetTables={SetTableValue=function()end};CustomGameEventManager={RegisterListener=function()end}
local hooks,counts={},{}
local function visit(stage,...)
 counts[stage]=(counts[stage]or 0)+1
 if hooks[stage]then hooks[stage](...)end
end
local function once(stage,fn)hooks[stage]=function(...)hooks[stage]=nil;fn(...)end end
local function count(stage)return counts[stage]or 0 end
local h={items={},mods={},alive=true};local selected=h
function h:IsNull()visit('hero_null');return self.deleted==true end
function h:IsAlive()visit('alive');return self.alive end
function h:IsRealHero()return not self.nonhero end
function h:IsIllusion()return self.illusion==true end
function h:IsClone()return self.clone==true end
function h:IsTempestDouble()return self.double==true end
function h:GetPlayerID()return self.id or 0 end
function h:GetTeamNumber()return 2 end
function h:GetUnitName()visit('unit_name');return 'npc_dota_hero_sven'end
function h:GetItemInSlot(slot)visit('slot');return self.items[slot]end
function h:HasModifier(name)local value=self.mods[name]==true;visit('has',name);return value end
function h:AddNewModifier(_,_,name)visit('grant',name);self.mods[name]=true;return{}end
function h:RemoveModifierByName(name)visit('cleanup',name);if not self.refuseCleanup then self.mods[name]=nil end end
function h:RemoveItem(it)
 visit('consume',it)
 if self.refuseConsume then return end
 for slot,value in pairs(self.items)do if value==it then self.items[slot]=nil end end
 it.deleted=true
 if self.throwAfter then error('remove after effect')end
end
function h:EmitSound()visit('sound')end
local players={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function(_,id)visit('selection');if id==0 then return selected end end}
PlayerResource=players
ParticleManager={CreateParticle=function()visit('fx');return 0 end,ReleaseParticleIndex=function()visit('release_fx')end}
${override}
local A=require('heroes/aghanim_manager');A.UpdateHeroAghanimState=function()visit('update')end
local E=require('economy/economy_manager');E:Init();E:ModifyLumber(0,20,'ordinary');E:GrantBonusLumber(0,20,'protected')
local B=require('boons/boon_manager')
require('items/aghanims_blessing')
local it=setmetatable({},{__index=item_ascended_aghanims_blessing});h.items[12]=it
function it:IsNull()local value=self.deleted==true;visit('item_null');return value end
function it:GetCaster()visit('caster');return h end
function it:GetAbilityName()visit('item_name');return self.name or 'item_ascended_aghanims_blessing'end
local custom='modifier_item_ascended_aghanims_blessing_consumed';local native='modifier_item_ultimate_scepter_consumed'
local function cast()return it:OnSpellStart()end
local function rollback()
 h.refuseConsume=true;h.refuseCleanup=true;cast()
 local p=h.enfosBlessingTransaction;assert(p and p.phase=='rollback'and not p.busy and h.mods[custom]and h.mods[native])
 h.refuseCleanup=false;hooks={};counts={};return p
end
local function consuming()
 once('consume',function()it.IsNull=function()error('deletion unavailable')end end);cast()
 local p=h.enfosBlessingTransaction;assert(p and p.phase=='consuming'and not p.busy)
 it.IsNull=function()visit('deletion');return true end;hooks={};counts={};return p
end
local function funding()assert(E:GetLumber(0)==40 and E:GetBonusLumber(0)==20,'direct item must not debit or refund its already paid cost')end
local function retained(p)assert(h.enfosBlessingTransaction==p and not p.busy);funding()end
local function preserved()
 assert(not it.deleted and count('consume')==0 and count('sound')==0 and count('fx')==0 and count('update')==0)
 funding()
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('BLESSING_RECOVERY_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/BLESSING_RECOVERY_PASS/);
}

const stop={end:'B:EndMatch()',native:'phase=11',pause:'paused=true',dead:'h.alive=false',selection:'selected=nil',provider:'PlayerResource={}'};
test('healthy deferred rollback clears only attempted modifiers without grant, consumption or second payment',()=>lua(`
rollback();assert(A:RecoverBlessingTransaction(h)and not h.enfosBlessingTransaction)
assert(count('cleanup')==2 and count('grant')==0 and count('consume')==0 and not h.mods[custom]and not h.mods[native]);funding()
`));
for(const stage of ['hero_null','alive','selection','has'])for(const state of Object.keys(stop))test(`${stage} ${state} prevents the next deferred cleanup submission`,()=>lua(`
local p=rollback();once('${stage}',function()${stop[state]} end)
assert(not A:RecoverBlessingTransaction(h));retained(p)
assert(count('cleanup')==0 and h.mods[custom]and h.mods[native])
`));
for(const state of Object.keys(stop))test(`native cleanup ${state} permits observation but prevents peer removal`,()=>lua(`
local p=rollback();once('cleanup',function()${stop[state]} end)
assert(not A:RecoverBlessingTransaction(h));retained(p)
assert(count('cleanup')==1 and not h.mods[custom]and h.mods[native])
`));
for(const state of ['pause','dead','selection'])test(`deferred ${state} resumes using the same journal without repeating an observed absence`,()=>lua(`
local p=rollback();once('cleanup',function()${stop[state]} end)
assert(not A:RecoverBlessingTransaction(h));retained(p)
paused=false;h.alive=true;selected=h
assert(A:RecoverBlessingTransaction(h)and not h.enfosBlessingTransaction and count('cleanup')==2 and count('grant')==0 and count('consume')==0);funding()
`));
for(const stage of ['hero_null','alive','selection','has','cleanup'])test(`${stage} recovery reentry cannot inspect or clean before the active latch releases`,()=>lua(`
rollback();once('${stage}',function()assert(not A:RecoverBlessingTransaction(h))end)
assert(A:RecoverBlessingTransaction(h)and count('cleanup')==2 and not h.enfosBlessingTransaction);funding()
`));
for(const field of ['record','phase','options','item','modifiers','modifier_contents'])test(`changed ${field} retires the old cleanup without clearing newer state`,()=>lua(`
local p=rollback();local newer={phase='granting',busy=true}
once('has',function()
 ${field==='record'?'h.enfosBlessingTransaction=newer':field==='phase'?"p.phase='granting'":field==='modifier_contents'?"p.modifiers[1]='modifier_external'":`p.${field}={}`}
end)
assert(not A:RecoverBlessingTransaction(h)and count('cleanup')==0)
assert(h.enfosBlessingTransaction==${field==='record'?'newer':'p'} and not p.busy);funding()
`));
for(const state of ['end','pause','dead','selection'])test(`explicit immediate compensation keeps its existing ${state} allowance`,()=>lua(`
rollback();${stop[state]}
assert(A:RecoverBlessingTransaction(h,true)and not h.enfosBlessingTransaction and count('cleanup')==2);funding()
`));
for(const stage of ['hero_null','alive','selection','has'])test(`${stage} query failure releases only the recovery latch and keeps a retryable original journal`,()=>lua(`
local p=rollback();once('${stage}',function()error('native query unavailable')end)
local ran,result=pcall(A.RecoverBlessingTransaction,A,h);assert(ran and not result);retained(p)
assert(A:RecoverBlessingTransaction(h)and not h.enfosBlessingTransaction);funding()
`));
test('unknown custom query does not stop an independently admitted peer cleanup',()=>lua(`
local p=rollback();local has=h.HasModifier;h.HasModifier=function(self,name)if name==custom then error('custom unknown')end;return has(self,name)end
assert(not A:RecoverBlessingTransaction(h));retained(p)
assert(h.mods[custom]and not h.mods[native]and count('cleanup')==1)
h.HasModifier=has;assert(A:RecoverBlessingTransaction(h)and count('cleanup')==2);funding()
`));
test('accepted-then-thrown cleanup is acknowledged without repeating a confirmed absent modifier',()=>lua(`
rollback();local remove=h.RemoveModifierByName
h.RemoveModifierByName=function(self,name)remove(self,name);error('native after effect')end
assert(A:RecoverBlessingTransaction(h)and count('cleanup')==2 and not h.enfosBlessingTransaction);funding()
`));
test('last already submitted cleanup may retire known absence even if its native call ends the match',()=>lua(`
rollback();hooks.cleanup=function(name)if name==native then hooks.cleanup=nil;B:EndMatch()end end
assert(A:RecoverBlessingTransaction(h)and count('cleanup')==2 and not h.enfosBlessingTransaction);funding()
`));
for(const stage of ['hero_null','selection','deletion'])test(`${stage==='selection'?'post-settlement cue query':'consumption '+stage} reentry cannot duplicate settlement or consumption`,()=>lua(`
consuming();once('${stage}',function()assert(not A:RecoverBlessingTransaction(h))end)
assert(A:RecoverBlessingTransaction(h)and not h.enfosBlessingTransaction and count('consume')==0 and count('sound')==1);funding()
`));
test('end during known global deletion observation may finish data but emits no new native cue',()=>lua(`
consuming();once('deletion',function()B:EndMatch()end)
assert(A:RecoverBlessingTransaction(h)and not h.enfosBlessingTransaction and count('consume')==0 and count('sound')==0 and count('fx')==0);funding()
`));
test('settlement callback reentry stays fenced until exact captured receipt is acknowledged',()=>lua(`
local p=consuming();local settlements=0
p.options.settle=function(consumed)assert(consumed==true);settlements=settlements+1;assert(not A:RecoverBlessingTransaction(h));return true end
assert(A:RecoverBlessingTransaction(h)and settlements==1 and not h.enfosBlessingTransaction);funding()
`));
test('actual periodic loop cannot continue role writes or later players after rollback observation ends the match',()=>lua(`
local p=rollback();once('has',function()B:EndMatch()end)
assert(A:OnThink()==nil);retained(p)
assert(count('cleanup')==0 and count('update')==0)
`));
test('actual periodic loop does not reconcile a changed selected actor after successful recovery',()=>lua(`
rollback();hooks.cleanup=function(name)if name==native then hooks.cleanup=nil;selected=nil end end
assert(A:OnThink()==1 and count('update')==0 and count('cleanup')==2);funding()
`));
test('new recovery lifecycle version is independently snapshotted',{skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).blessingRecoveryLifecycleVersion=='blessing-recovery-lifecycle-2026-11-29-1')
`));

for(const field of ['settle','onConsumed'])test(`changed ${field} callback during admission cannot replace captured settlement or success ownership`,()=>lua(`
local p=consuming();local calls=0
p.options.${field}=function()calls=calls+1;return true end
once('hero_null',function()p.options.${field}=function()calls=calls+100;return true end end)
assert(not A:RecoverBlessingTransaction(h));retained(p)
assert(calls==0 and count('sound')==0)
`));
test('actual Shop paid consumption may complete its captured receipt after a result during deletion observation',()=>lua(`
it.name='item_ultimate_scepter';local S=require('economy/ascended_shop');S:Init(E)
local reports=0;require('stats/match_report').AscendedPurchased=function()reports=reports+1 end
once('consume',function()it.IsNull=function()error('deletion unknown')end end)
assert(not S:PurchaseUpgrade(0,'item_ascended_aghanims_blessing')and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
it.IsNull=function()visit('deletion');return true end;counts={};once('deletion',function()B:EndMatch()end)
assert(A:RecoverBlessingTransaction(h)and not h.enfosBlessingTransaction and reports==1 and count('consume')==0 and count('sound')==0 and count('fx')==0)
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
`));
test('actual Shop refunded rollback retains exact protected funding and waits when a later inspection pauses',()=>lua(`
it.name='item_ultimate_scepter';local S=require('economy/ascended_shop');S:Init(E)
h.refuseConsume=true;h.refuseCleanup=true
assert(not S:PurchaseUpgrade(0,'item_ascended_aghanims_blessing'))
local p=h.enfosBlessingTransaction;assert(p and p.phase=='rollback');funding()
h.refuseCleanup=false;counts={};once('has',function()paused=true end)
assert(not A:RecoverBlessingTransaction(h));retained(p);assert(count('cleanup')==0)
paused=false;assert(A:RecoverBlessingTransaction(h)and count('cleanup')==2);funding()
`));
