import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

let override='';
if(process.env.ENFOS_TOME_FEEDBACK_TEST_REVISION){
  for(const module of ['items/tomes','economy/economy_manager']){
    const r=spawnSync('git',['show',process.env.ENFOS_TOME_FEEDBACK_TEST_REVISION+':game/scripts/vscripts/'+module+'.lua'],{encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);
    override+="package.preload['"+module+"']=function(...)\n"+r.stdout+'\nend\n';
  }
}

function lua(body){
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_PurchaseConsumable=3;PATTACH_ABSORIGIN_FOLLOW=1
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local modes={};local sounds,creates,releases,spends,removes=0,0,0,0,0
local gold,stats,rows,listeners=10000,{str=0,agi=0,int=0},{},{}
local hero={}
function hero:IsNull()return false end
function hero:IsRealHero()return true end
function hero:IsIllusion()return false end
function hero:GetPlayerOwnerID()return 0 end
hero.items={}
function hero:GetItemInSlot(slot)return self.items[slot]end
function hero:IsAlive()return true end
function hero:ModifyStrength(n)stats.str=stats.str+n end
function hero:ModifyAgility(n)stats.agi=stats.agi+n end
function hero:ModifyIntellect(n)stats.int=stats.int+n end
function hero:GetBaseStrength()return stats.str end
function hero:GetBaseAgility()return stats.agi end
function hero:GetBaseIntellect()return stats.int end
function hero:EmitSound(name)
 assert(name=='Item.TomeOfKnowledge');sounds=sounds+1
 if modes.sound then error('sound unavailable')end
end
function hero:RemoveItem(it)removes=removes+1;it.removed=true;for slot,value in pairs(self.items)do if value==it then self.items[slot]=nil end end end
ParticleManager={CreateParticle=function(_,path,attach,target)
 creates=creates+1;assert(path=='particles/generic_hero_status/hero_levelup.vpcf'and attach==1 and target==hero)
 if modes.create then error('particle creation unavailable')end
 return 77
end,ReleaseParticleIndex=function(_,id)
 releases=releases+1;assert(id==77)
 if modes.release then error('particle release unavailable')end
end}
PlayerResource={IsValidPlayerID=function(_,id)return id==0 end,GetTeam=function()return 2 end,
 GetSelectedHeroEntity=function()return hero end,GetGold=function()return gold end,
 SpendGold=function(_,id,n,reason)assert(id==0 and reason==3);gold=gold-n;spends=spends+1 end}
CustomNetTables={SetTableValue=function(_,name,key,row)rows[name..'/'..key]=row end}
CustomGameEventManager={RegisterListener=function(_,name,fn)listeners[name]=fn end}
local E=require('economy/economy_manager');E:Init()
require('items/tomes')
local function tome(stat,charges)
 local it=setmetatable({charges=charges or 1},{__index=_G['item_enfos_tome_'..stat]})
 function it:IsNull()return self.removed==true end
 function it:GetCaster()return hero end
 function it:GetAbilityName()return 'item_enfos_tome_'..stat end
 function it:GetSpecialValueFor(key)assert(key=='stat_bonus');return 2 end
 function it:SpendCharge()
  spends=spends+1;self.charges=self.charges-1
  if self.autoDelete and self.charges==0 then self.removed=true end
 end
 function it:GetCurrentCharges()assert(not self.removed,'read of deleted native item');return self.charges end
 hero.items[0]=it
 return it
end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:override+setup+body+"\nprint('TOME_FEEDBACK_PASS')\n",encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);
  assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/TOME_FEEDBACK_PASS/);
}

for(const route of ['item','shop'])for(const stat of ['str','agi','int'])for(const failure of ['sound','create','release']){
  test(`${route} ${stat}: ${failure} failure cannot interrupt consumption or final economy delivery`,()=>lua(`
modes.${failure}=true
if '${route}'=='item'then
 local it=tome('${stat}');local ran=pcall(it.OnSpellStart,it)
 assert(ran and it:IsNull()and it.charges==0 and spends==1 and removes==1 and gold==10000)
else
 local ran,result=pcall(E.PurchaseTome,E,0,'${stat}')
 assert(ran and result and gold==9500 and spends==1)
 assert(E.tomePurchases[0]['${stat}']==1 and rows['economy_state/0']['tome_${stat}_count']==1 and rows['economy_state/0']['tome_${stat}_cost']==550)
end
assert(stats['${stat}']==2 and sounds==1 and creates==1 and releases==('${failure}'=='create'and 0 or 1))
`));
}

test('healthy stacked inventory tomes grant one stat increment per charge and remove only the empty item',()=>lua(`
for _,stat in ipairs({'str','agi','int'})do
 local it=tome(stat,3)
 it:OnSpellStart();assert(not it:IsNull()and it.charges==2 and stats[stat]==2)
 it:OnSpellStart();assert(not it:IsNull()and it.charges==1 and stats[stat]==4)
 it:OnSpellStart();assert(it:IsNull()and it.charges==0 and stats[stat]==6)
end
assert(spends==9 and removes==3 and sounds==9 and creates==9 and releases==9 and gold==10000)
`));

test('unavailable optional sound and particle APIs do not leave inventory tomes reusable',()=>lua(`
hero.EmitSound=nil;ParticleManager=nil
for _,stat in ipairs({'str','agi','int'})do local it=tome(stat);assert(pcall(it.OnSpellStart,it)and it:IsNull()and stats[stat]==2)end
assert(spends==3 and removes==3 and sounds==0 and creates==0)
`));

test('native charge deletion requires no subsequent inventory read or second removal',()=>lua(`
local it=tome('str');it.autoDelete=true
local ran=pcall(it.OnSpellStart,it)
assert(ran and it:IsNull()and stats.str==2 and spends==1 and removes==0 and sounds==1 and creates==1 and releases==1)
`));

test('inventory success feedback follows charge consumption and cannot interrupt that operation',()=>lua(`
local it=tome('agi');local sound=hero.EmitSound
hero.EmitSound=function(self,name)assert(spends==1 and it:IsNull()and stats.agi==2);sound(self,name)end
it:OnSpellStart();assert(spends==1 and removes==1 and sounds==1)
`));

test('a failed optional purchase log cannot skip authoritative Tome count and next price publication',()=>lua(`
Log.Info=function()error('log transport unavailable')end
local ran,result=pcall(E.PurchaseTome,E,0,'int')
assert(ran and result and gold==9500 and stats.int==2 and E.tomePurchases[0].int==1)
assert(rows['economy_state/0'].tome_int_count==1 and rows['economy_state/0'].tome_int_cost==550 and spends==1)
`));

test('registered Tome purchase callback reaches the final row after optional delivery failures',()=>lua(`
modes.sound=true;modes.create=true;Log.Info=function()error('logging unavailable')end
local ran=pcall(listeners.enfos_buy_tome,0,{PlayerID=0,tome_type='str'})
assert(ran and gold==9500 and stats.str==2 and E.tomePurchases[0].str==1 and rows['economy_state/0'].tome_str_cost==550)
assert(spends==1 and sounds==1 and creates==1 and releases==0)
`));

test('required physical stat failure holds the consumed charge receipt without additive replay',()=>lua(`
hero.ModifyStrength=function()error('required native stat failed')end
local it=tome('str');assert(pcall(it.OnSpellStart,it)and spends==1 and stats.str==0 and it.charges==0 and sounds==0 and creates==0)
it:OnSpellStart();E:RetryPendingTomePurchases();assert(spends==1 and stats.str==0 and E.pendingTomePurchases[0].phase=='stat_unknown')
`));
test('required physical charge failure never grants an unconsumed stat or replays consumption',()=>lua(`
local it=tome('agi');local attempts=0;it.SpendCharge=function()attempts=attempts+1;error('required native charge failed')end
assert(pcall(it.OnSpellStart,it)and stats.agi==0 and it.charges==1 and spends==0 and sounds==0 and creates==0)
it:OnSpellStart();E:RetryPendingTomePurchases();assert(attempts==1 and stats.agi==0 and E.pendingTomePurchases[0].phase=='charge_unknown')
`));

test('a failing sound cannot leave the same single charge available for repeated native cast attempts',()=>lua(`
modes.sound=true;local it=tome('str')
for n=1,3 do if not it:IsNull()and it.charges>0 then pcall(it.OnSpellStart,it)end end
assert(stats.str==2 and it:IsNull()and spends==1 and removes==1 and sounds==1 and creates==1 and releases==1)
`));

for(const [label,condition] of [['pause','paused=true'],['post-game','phase=11'],['disconnect','phase=12'],['authoritative end',"require('boons/boon_manager'):EndMatch()"]]){
  test(`all inventory Tome callbacks reject ${label} without granting stats or consuming charges`,()=>lua(`
${condition}
for _,stat in ipairs({'str','agi','int'})do local it=tome(stat);assert(pcall(it.OnSpellStart,it)and not it:IsNull()and it.charges==1 and stats[stat]==0)end
assert(spends==0 and removes==0 and sounds==0 and creates==0 and releases==0 and gold==10000)
`));
}

test('inventory Tomes preserve pregame availability and unpause without reinitialization',()=>lua(`
phase=8;local it=tome('str',2)
paused=true;it:OnSpellStart();assert(stats.str==0 and it.charges==2 and spends==0)
paused=false;it:OnSpellStart();assert(stats.str==2 and it.charges==1 and spends==1)
phase=10;it:OnSpellStart();assert(stats.str==4 and it:IsNull()and spends==2 and removes==1)
`));

test('inventory Tome callbacks fail closed when required match APIs or terminal enum are unavailable',()=>lua(`
local rule,state,pause,terminal=GameRules,GameRules.State_Get,GameRules.IsGamePaused,DOTA_GAMERULES_STATE_POST_GAME
for _,missing in ipairs({'rules','state','pause','enum'})do
 GameRules=rule;rule.State_Get=state;rule.IsGamePaused=pause;DOTA_GAMERULES_STATE_POST_GAME=terminal
 if missing=='rules'then GameRules=nil elseif missing=='state'then rule.State_Get=nil elseif missing=='pause'then rule.IsGamePaused=nil else DOTA_GAMERULES_STATE_POST_GAME=nil end
 local it=tome('agi');assert(pcall(it.OnSpellStart,it)and stats.agi==0 and it.charges==1 and not it:IsNull())
end
assert(spends==0 and removes==0 and sounds==0 and creates==0)
`));

test('a lower native phase read cannot reopen Tome consumption after terminal retirement',()=>lua(`
local it=tome('int');phase=11;it:OnSpellStart();phase=10;it:OnSpellStart()
assert(stats.int==0 and it.charges==1 and not it:IsNull()and spends==0 and sounds==0 and creates==0)
`));

test('actual Life elimination blocks all inventory Tomes before the native phase advances',()=>lua(`
function Vector(x,y,z)return {x=x,y=y,z=z}end
local winner;GameRules.SetGameWinner=function(_,team)winner=team end
local life=require('waves/life_core');life:Init();life:SetLife(3,0)
assert(life.isGameOver and winner==2 and phase==10)
for _,stat in ipairs({'str','agi','int'})do local it=tome(stat);it:OnSpellStart();assert(stats[stat]==0 and it.charges==1 and not it:IsNull())end
assert(spends==0 and removes==0 and sounds==0 and creates==0)
`));
