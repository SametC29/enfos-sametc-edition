import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const historical=process.env.ENFOS_RECOVERY_LIFECYCLE_REVISION;
let override='';
if(historical){const r=spawnSync('git',['show',historical+':game/scripts/vscripts/economy/ascended_shop.lua'],{encoding:'utf8'});
 assert.equal(r.status,0,r.stderr);override=`package.preload['economy/ascended_shop']=function()\n${r.stdout}\nend\n`;}
function lua(body){const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function Vector()return{}end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
local now,phase,paused=100,10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end;Log.Error=function()end
CustomNetTables={SetTableValue=function()end};CustomGameEventManager={RegisterListener=function()end}
local testing=false;local hooks,counts={},{},{}
local function visit(name,obj)
 counts[name]=(counts[name]or 0)+1
 if testing and hooks[name]then hooks[name](obj)end
end
local function once(name,fn)hooks[name]=function(obj)hooks[name]=nil;fn(obj)end end
local function count(name)return counts[name]or 0 end
function Time()visit('clock');return now end
local selected;local base;local mode={new='refuse',original='refuse',removeReplacement='ok',removeOriginal='ok'}
local function item(name)
 local it={name=name,charges=17,secondary=3,cooldown=9}
 function it:IsNull()visit(self==base and 'original_null'or 'replacement_null',self);return self.deleted==true end
 function it:GetAbilityName()return self.name end
 function it:GetCooldownTimeRemaining()return self.cooldown end
 function it:GetCurrentCharges()return self.charges end
 function it:GetSecondaryCharges()return self.secondary end
 function it:StartCooldown(v)self.cooldown=v end
 function it:SetCurrentCharges(v)self.charges=v end
 function it:SetSecondaryCharges(v)self.secondary=v end
 return it
end
local function hero()
 local h={items={},alive=true,id=0,team=2}
 function h:IsNull()visit('hero_null',self);return self.deleted==true end
 function h:IsAlive()assert(not self.deleted,'read deleted hero');visit('alive',self);return self.alive end
 function h:IsRealHero()return true end
 function h:IsIllusion()return self.illusion==true end
 function h:IsClone()return self.clone==true end
 function h:IsTempestDouble()return self.double==true end
 function h:GetPlayerID()return self.id end
 function h:GetTeamNumber()return self.team end
 function h:GetItemInSlot(slot)assert(not self.deleted,'read deleted inventory');visit('slot',self);return self.items[slot]end
 function h:TakeItem(it)for slot,value in pairs(self.items)do if value==it then self.items[slot]=nil end end end
 function h:AddItem(it)
  visit(it==base and 'add_original'or 'add_replacement',it)
  local outcome=it==base and mode.original or mode.new
  if outcome=='throw_before'then error('AddItem before effect')end
  if outcome=='refuse'then return nil end
  for slot=0,14 do if not self.items[slot]then self.items[slot]=it;break end end
  if outcome=='throw_after'then error('AddItem after effect')end
  return it
 end
 function h:SwapItems(a,b)
  visit('swap',self);if mode.swap=='refuse'then return end
  self.items[a],self.items[b]=self.items[b],self.items[a]
  if mode.swap=='throw_after'then error('SwapItems after effect')end
 end
 function h:EmitSound()visit('sound',self)end
 return h
end
local h=hero();local other=hero();selected=h;base=item('item_blade_mail');h.items[12]=base
local players={IsValidPlayerID=function(_,id)assert(type(id)=='number'and id>=0 and id<24 and id%1==0);visit('valid');return id==0 end,
 GetSelectedHeroEntity=function()visit('selection');return selected end,GetTeam=function()return 2 end}
PlayerResource=players
function CreateItem(name)visit('create');return item(name)end
function UTIL_Remove(it)
 visit(it==base and 'remove_original'or 'remove_replacement',it)
 local outcome=it==base and mode.removeOriginal or mode.removeReplacement
 if outcome=='refuse'then return end
 it.deleted=true;h:TakeItem(it)
 if outcome=='throw_after'then error('UTIL_Remove after effect')end
end
ParticleManager={CreateParticle=function()visit('fx');return 0 end,ReleaseParticleIndex=function()end}
${override}
local B=require('boons/boon_manager');local E=require('economy/economy_manager');E:Init()
E:ModifyLumber(0,25,'ordinary');E:GrantBonusLumber(0,30,'protected')
local S=require('economy/ascended_shop');S:Init(E)
local reports=0;require('stats/match_report').AscendedPurchased=function()reports=reports+1 end
local function prepare(kind,cleanup)
 if kind=='commit'then mode.new='ok';mode.removeOriginal='refuse'end
 if cleanup then mode.removeReplacement='refuse'end
 assert(not S:PurchaseUpgrade(0,'item_ascended_thornplate'))
 local p=S.pendingRestorations[0];assert(p and not p.busy and p.item==base and p.hero==h)
 mode.original='ok';mode.removeReplacement='ok';now=102;counts={};testing=true;return p
end
local function close()B:EndMatch()end
local function recover()return S:RecoverPendingItem(0,h)end
local function retained(p)
 assert(S.pendingRestorations[0]==p and not p.busy,'lost pending recovery owner/latch')
 assert(base.charges==17 and base.secondary==3 and base.cooldown==9 and count('create')==0)
end
`;
const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:setup+body+"\nprint('RECOVERY_LIFECYCLE_PASS')\n",encoding:'utf8',timeout:30000});
assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);assert.match(r.stdout,/RECOVERY_LIFECYCLE_PASS/);}
for(const state of ['authoritative','native','pause','dead','selection'])test(`deferred recovery does not start ${state} item work`,()=>lua(`
local p=prepare();${{authoritative:'close()',native:'phase=11',pause:'paused=true',dead:'h.alive=false',selection:'selected=other'}[state]}
assert(not recover());retained(p);assert(count('add_original')==0 and count('swap')==0)
`));
for(const stage of ['selection','alive','clock','original_null','slot'])for(const state of ['authoritative','native','pause','selection'])test(`${stage} ${state} interruption fences deferred AddItem`,()=>lua(`
local p=prepare();once('${stage}',function()${{authoritative:'close()',native:'phase=11',pause:'paused=true',selection:'selected=other'}[state]} end)
assert(not recover());retained(p);assert(count('add_original')==0 and count('swap')==0)
`));
for(const stage of ['replacement_null'])for(const state of ['authoritative','pause','selection'])test(`cleanup ${stage} ${state} interruption prevents native replacement removal`,()=>lua(`
local p=prepare(nil,true);local replacement=p.replacement;assert(replacement)
once('${stage}',function()${{authoritative:'close()',pause:'paused=true',selection:'selected=other'}[state]} end)
assert(not recover());retained(p);assert(p.replacement==replacement and count('remove_replacement')==0 and count('add_original')==0)
`));
for(const state of ['authoritative','pause','selection'])test(`post-cleanup inventory ${state} interruption prevents insertion after the already submitted removal`,()=>lua(`
local p=prepare(nil,true);once('slot',function()${{authoritative:'close()',pause:'paused=true',selection:'selected=other'}[state]} end)
assert(not recover());retained(p);assert(count('remove_replacement')==1 and count('add_original')==0 and count('swap')==0)
`));
for(const state of ['authoritative','pause','selection','dead'])test(`cleanup callback ${state} cannot continue to a new original-item insertion`,()=>lua(`
local p=prepare(nil,true);once('remove_replacement',function()${{authoritative:'close()',pause:'paused=true',selection:'selected=other',dead:'h.alive=false'}[state]} end)
assert(not recover());retained(p);assert(count('remove_replacement')==1 and count('add_original')==0)
`));
for(const state of ['authoritative','native','pause','selection','dead'])test(`accepted AddItem followed by ${state} cannot submit positioning or another insertion`,()=>lua(`
local p=prepare();once('add_original',function()${{authoritative:'close()',native:'phase=11',pause:'paused=true',selection:'selected=other',dead:'h.alive=false'}[state]} end)
assert(not recover());retained(p);assert(count('add_original')==1 and count('swap')==0 and h.items[0]==base)
`));
test('a live pause resumes exact-item positioning without repeating the already accepted AddItem',()=>lua(`
local p=prepare();once('add_original',function()paused=true end);assert(not recover());retained(p)
paused=false;now=104;assert(recover()and h.items[12]==base and count('add_original')==1 and E:GetLumber(0)==55 and E:GetBonusLumber(0)==30)
`));
test('a thrown accepted AddItem interrupted by pause also resumes without re-adding or losing the original',()=>lua(`
local p=prepare();mode.original='throw_after';once('add_original',function()paused=true end)
assert(not recover());retained(p);assert(count('swap')==0)
paused=false;mode.original='ok';now=104;assert(recover()and h.items[12]==base and count('add_original')==1)
`));
test('a final accepted positioning callback may complete data-only acknowledgement after the result without another world effect',()=>lua(`
local p=prepare();once('swap',close);assert(recover()and not S.pendingRestorations[0]and h.items[12]==base)
assert(B.finished and count('swap')==1 and count('add_original')==1 and count('create')==0)
`));
for(const point of ['selection','slot','original_null'])test(`${point} reentry cannot acquire recovery before its outer native eligibility/read completes`,()=>lua(`
local p=prepare();once('${point}',function()assert(p.busy and not recover(),'nested recovery entered an owned journal')end)
assert(recover()and h.items[12]==base and count('add_original')==1)
`));
test('same-match initialization during native selection retains the active recovery latch and exact record',()=>lua(`
local p=prepare();once('selection',function()S:Init(E);assert(S.pendingRestorations[0]==p and p.busy and not recover())end)
assert(recover()and h.items[12]==base and count('add_original')==1)
`));
for(const point of ['selection','slot','original_null'])test(`${point} replaced pending map retires old recovery without clearing the newer record`,()=>lua(`
local p=prepare();local newer={phase='restoring',busy=true}
once('${point}',function()S.pendingRestorations={[0]=newer}end)
assert(not recover()and S.pendingRestorations[0]==newer and newer.busy and count('add_original')==0)
`));
test('missing or throwing native selection is contained and retains the existing deadline and exact item',()=>lua(`
local p=prepare();local deadline=p.nextRetryAt
players.GetSelectedHeroEntity=function()error('selection unavailable')end
local ran,result=pcall(recover);assert(ran and not result);retained(p);assert(p.nextRetryAt==deadline)
players.GetSelectedHeroEntity=nil;assert(not recover());retained(p);assert(count('add_original')==0)
`));
for(const state of ['pause','dead','authoritative','native'])test(`immediate compensating rollback preserves its existing ${state} allowance`,()=>lua(`
local p=prepare();${{pause:'paused=true',dead:'h.alive=false',authoritative:'close()',native:'phase=11'}[state]}
assert(S:RecoverPendingItem(0,h,true)and h.items[12]==base and not S.pendingRestorations[0])
assert(count('add_original')==1 and count('swap')==1 and E:GetLumber(0)==55 and E:GetBonusLumber(0)==30)
`));
for(const state of ['authoritative','pause','selection'])test(`pending commit ${state} interruption before consumption observation cannot start deferred settlement`,()=>lua(`
local p=prepare('commit');base.deleted=true;local receipt=p.payment
once('selection',function()${{authoritative:'close()',pause:'paused=true',selection:'selected=other'}[state]} end)
assert(not recover());retained(p);assert(receipt.phase=='reserved'and reports==0 and count('sound')==0 and count('fx')==0)
`));
test('already submitted deletion observed as consumed during a result may settle its exact receipt without new post-result feedback',()=>lua(`
local p=prepare('commit');base.deleted=true;local receipt=p.payment
once('original_null',close);assert(recover()and receipt.phase=='committed'and not S.pendingRestorations[0])
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and count('remove_original')==0 and count('sound')==0 and count('fx')==0 and reports==1)
`));
test('normal pending commit keeps one-shot payment, provenance and original native success cues',()=>lua(`
local p=prepare('commit');base.deleted=true;local replacement=p.replacement
assert(recover()and replacement.enfosAscendedBonusLumberSpent==30 and reports==1)
assert(count('sound')==1 and count('fx')==1 and count('remove_original')==0 and E:GetLumber(0)==0)
assert(not recover()and reports==1 and count('sound')==1)
`));
test('root respects an authoritative result raised only inside the actual deferred recovery call',()=>lua(`
local p=prepare();local inside=false;local actual=S.RecoverPendingItem;local get=players.GetSelectedHeroEntity
S.RecoverPendingItem=function(self,...)inside=true;local a,b=actual(self,...);inside=false;return a,b end
players.GetSelectedHeroEntity=function(self,id)if inside then close()end;return get(self,id)end
package.loaded['waves/rewards']={FlushXP=function()end,FlushGoldCredits=function()end}
package.loaded['heroes/health']={OnSpawn=function()end};function AddFOWViewer()end
require('enfos_sametc');local root=setmetatable({playerHeroes={}},{__index=EnfosSametC})
assert(root:OnThink()==nil and B.finished and count('add_original')==0 and count('swap')==0);retained(p)
`));
test('recovery lifecycle metadata is data-only and leaves earlier restoration/commit versions available',{skip:!!historical},()=>lua(`
local c=require('waves/balance_config').Snapshot('normal',1,1)
assert(c.ascendedRecoveryLifecycleVersion=='ascended-recovery-lifecycle-2026-11-29-1')
assert(c.ascendedRestorationVersion=='ascended-restoration-2026-11-28-1'and c.ascendedCommitVersion=='ascended-commit-2026-11-28-1')
`));

test('required retry-clock failure releases the busy latch and preserves the original receipt before propagating',()=>lua(`
local p=prepare();local deadline=p.nextRetryAt;local time=Time
Time=function()error('required_clock_fixture')end
local ran,reason=pcall(recover);assert(not ran and tostring(reason):find('required_clock_fixture',1,true))
retained(p);assert(p.recoveryToken==nil and p.nextRetryAt==deadline and count('add_original')==0)
Time=time;assert(recover()and h.items[12]==base and count('add_original')==1)
`));
test('a final retry-clock failure after accepted insertion retains the handle and cannot cause a second AddItem on recovery',()=>lua(`
local p=prepare();mode.swap='refuse';local time=Time;local reads=0
Time=function()reads=reads+1;if reads==2 then error('final_clock_fixture')end;return time()end
local ran,reason=pcall(recover);assert(not ran and tostring(reason):find('final_clock_fixture',1,true))
retained(p);assert(h.items[0]==base and count('add_original')==1 and not p.recoveryToken)
Time=time;mode.swap=nil;now=104;assert(recover()and h.items[12]==base and count('add_original')==1)
`));
test('terminal deferred commit retains its captured payment and cannot resume from a regressed native state',()=>lua(`
local p=prepare('commit');base.deleted=true;local receipt=p.payment;phase=11
assert(not recover()and B.finished);retained(p)
phase=10;assert(not recover()and receipt.phase=='reserved'and reports==0 and E:GetLumber(0)==0)
retained(p)
`));

test('a result during the first native success cue prevents the later particle without undoing confirmed payment',()=>lua(`
local p=prepare('commit');base.deleted=true;local receipt=p.payment
once('sound',close);assert(recover()and receipt.phase=='committed'and reports==1)
assert(count('sound')==1 and count('fx')==0 and count('remove_original')==0)
`));
test('a result during optional settled-balance publication prevents both native success cues and preserves the completed receipt',()=>lua(`
local p=prepare('commit');base.deleted=true;local receipt=p.payment;local publish=E.SyncNetTable
E.SyncNetTable=function(self,id)if receipt.phase=='committed'then close()end;return publish(self,id)end
assert(recover()and receipt.phase=='committed'and reports==1 and not S.pendingRestorations[0])
assert(count('sound')==0 and count('fx')==0 and E:GetLumber(0)==0 and E:GetBonusLumber(0)==0)
`));
test('native selection reentry cannot settle a committing record before its outer recovery admission completes',()=>lua(`
local p=prepare('commit');base.deleted=true;local receipt=p.payment
once('selection',function()assert(p.busy and not recover()and receipt.phase=='reserved')end)
assert(recover()and receipt.phase=='committed'and reports==1 and count('sound')==1 and count('remove_original')==0)
`));
