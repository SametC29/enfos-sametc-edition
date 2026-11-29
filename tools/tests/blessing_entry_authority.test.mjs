import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const revision=process.env.ENFOS_BLESSING_ENTRY_REVISION;
let override='';
if(revision)for(const name of ['heroes/aghanim_manager','items/aghanims_blessing']){
 const r=spawnSync('git',['show',revision+':game/scripts/vscripts/'+name+'.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override+=`package.preload['${name}']=function()\n${r.stdout}\nend\n`;
}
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
 GetSelectedHeroEntity=function()visit('selection');return selected end}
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
local function funding()assert(E:GetLumber(0)==40 and E:GetBonusLumber(0)==20,'direct item must not debit or refund its already paid cost')end
local function preserved()
 assert(not it.deleted and count('consume')==0 and count('sound')==0 and count('fx')==0 and count('update')==0)
 funding()
end
`;
 const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('BLESSING_ENTRY_PASS')\n",encoding:'utf8',timeout:30000});
 assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/BLESSING_ENTRY_PASS/);
}
test('healthy direct consumption preserves no-second-charge and one native consumption/cue/reconciliation',()=>lua(`
cast();assert(it.deleted and count('consume')==1 and count('sound')==1 and count('fx')==1 and count('update')==1)
assert(h.mods[custom]and h.mods[native]and not h.enfosBlessingTransaction);funding()
cast();assert(count('consume')==1 and count('sound')==1)
`));
const stop={end:'B:EndMatch()',native:'phase=11',pause:'paused=true',dead:'h.alive=false',selection:'selected=nil',provider:'PlayerResource={}',item:'h.items[12]=nil'};
for(const stage of ['caster','item_name','slot','has','grant'])for(const state of Object.keys(stop))test(`${stage}: ${state} loss prevents direct consumption and preserves payment`,()=>lua(`
once('${stage}',function()${stop[state]} end);local ran=pcall(cast);assert(ran);preserved()
assert(not h.mods[custom]and not h.mods[native],'only fresh grant must be compensated')
`));
for(const kind of ['illusion','clone','double','nonhero'])test(`${kind} cannot consume a direct Blessing`,()=>lua(`
h.${kind}=true;cast();preserved();assert(count('grant')==0)
`));
for(const stage of ['caster','hero_null','item_null','item_name','slot','has'])test(`${stage}: recursive same-input call cannot submit a second consumption`,()=>lua(`
once('${stage}',function()cast()end);cast()
assert(it.deleted and count('consume')==1 and count('sound')==1 and not h.enfosBlessingTransaction);funding()
`));
test('last pre-journal modifier read cannot reenter manager and replay native consumption',()=>lua(`
hooks.has=function(name)if name==native then hooks.has=nil;assert(not A:ConsumeBlessing(h,it))end end
cast();assert(it.deleted and count('consume')==1 and count('sound')==1);funding()
`));
for(const stage of ['caster','hero_null','item_name','slot','has'])test(`${stage}: thrown admission query releases preparation and permits an independent retry`,()=>lua(`
once('${stage}',function()error('native query unavailable')end);local ran=pcall(cast);assert(ran);preserved()
assert(not h.enfosBlessingTransaction and not it.enfosBlessingCastToken)
cast();assert(it.deleted and count('consume')==1);funding()
`));
for(const state of ['end','pause','selection','provider','dead'])test(`already submitted consumption: ${state} settles data without new native success work`,()=>lua(`
once('consume',function()${stop[state]} end);cast()
assert(it.deleted and count('consume')==1 and not h.enfosBlessingTransaction)
assert(count('sound')==0 and count('fx')==0 and count('update')==0);funding()
`));
test('sound callback invalidation cannot authorize subsequent particle or role writes',()=>lua(`
once('sound',function()B:EndMatch()end);cast()
assert(it.deleted and count('sound')==1 and count('fx')==0 and count('update')==0);funding()
`));
for(const stage of ['sound','fx','unit_name','update'])test(`${stage}: optional post-consumption error cannot escape or reopen payment/consumption`,()=>lua(`
once('${stage}',function()error('optional observer failed')end);assert(pcall(cast))
assert(it.deleted and count('consume')==1 and not h.enfosBlessingTransaction and not it.enfosBlessingCastToken);funding()
cast();assert(count('consume')==1)
`));
for(const name of ['custom','native'])test(`preexisting ${name} modifier cannot be removed by rejected preparation`,()=>lua(`
h.mods[${name}]=true;cast();preserved();assert(h.mods[${name}]and count('cleanup')==0 and not h.enfosBlessingTransaction)
`));
test('newer preparation transaction cannot be overwritten or cleaned by an older caller',()=>lua(`
local newer={phase='granting',busy=true}
once('has',function()h.enfosBlessingTransaction=newer end);cast()
preserved();assert(h.enfosBlessingTransaction==newer and count('grant')==0 and newer.busy)
`));
test('unknown consumption observes and settles later without replay, native cues use fresh actor state',()=>lua(`
once('consume',function()it.IsNull=function()error('deletion unavailable')end end)
cast();local t=h.enfosBlessingTransaction;assert(t and t.phase=='consuming'and not t.busy and count('consume')==1)
it.IsNull=function()return true end;assert(A:RecoverBlessingTransaction(h))
assert(count('consume')==1 and count('sound')==1 and count('fx')==1 and not h.enfosBlessingTransaction);funding()
`));
test('entry authority version is independently snapshotted', {skip:!!revision},()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).blessingEntryAuthorityVersion=='blessing-entry-authority-2026-11-29-1')
`));

test('an accepted-then-thrown native grant is compensated using only its attempted modifier',()=>lua(`
h.AddNewModifier=function(self,_,_,name)visit('grant',name);self.mods[name]=true;error('grant after effect')end
cast();preserved();assert(not h.mods[custom]and not h.mods[native]and count('cleanup')==1 and not h.enfosBlessingTransaction)
`));
test('unknown initial modifier presence cannot grant, consume or erase unverified state',()=>lua(`
h.HasModifier=function()return nil end;cast();preserved();assert(count('grant')==0 and count('cleanup')==0 and not h.enfosBlessingTransaction)
`));
test('a modifier installed by another callback before our first grant retains its provenance',()=>lua(`
once('has',function()h.mods[custom]=true end);cast();preserved()
assert(h.mods[custom]and not h.mods[native]and count('grant')==0 and count('cleanup')==0 and not h.enfosBlessingTransaction)
`));
test('delayed observed consumption can settle its data while suppressing cues for an old actor',()=>lua(`
once('consume',function()it.IsNull=function()error('deletion unavailable')end end)
cast();assert(h.enfosBlessingTransaction and count('consume')==1);selected=nil
it.IsNull=function()return true end;assert(A:RecoverBlessingTransaction(h))
assert(count('consume')==1 and count('sound')==0 and count('fx')==0 and not h.enfosBlessingTransaction);funding()
`));
