import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function run(body) {
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:`
local output=print;print=function()end;dofile('tests/runtime_regressions.lua');print=output
local Log=require('lib/log');Log.Info=function()end;Log.Warn=function()end
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_CONNECTION_STATE_DISCONNECTED=3
DOTA_CONNECTION_STATE_ABANDONED=4;DOTA_CONNECTION_STATE_LOADING=5
DOTA_ModifyGold_CreepKill=13;DOTA_ModifyXP_CreepKill=1
local W=require('waves/wave_manager');local R=require('waves/rewards')
local E=require('economy/economy_manager');local B=require('boons/boon_manager')
local states={[0]=2,[1]=2,[2]=2};local teams={[0]=2,[1]=2,[2]=3}
local heroes,gold,tables={},{},{}
for id=0,2 do
 heroes[id]={xp=0,IsNull=function()return false end,IsRealHero=function()return false end,
  AddExperience=function(self,n)self.xp=self.xp+n end}
 gold[id]=0
end
PlayerResource={IsValidPlayerID=function(_,id)return teams[id]~=nil end,
 GetTeam=function(_,id)return teams[id]end,GetConnectionState=function(_,id)return states[id]end,
 GetSelectedHeroEntity=function(_,id)return heroes[id]end,
 GetGold=function(_,id)return gold[id]end,
 ModifyGold=function(_,id,amount,reliable,reason)assert(reason==13);gold[id]=(gold[id]or 0)+amount end}
CustomNetTables.SetTableValue=function(_,name,key,value)tables[name..'/'..key]=value end
GameRules.GetGameTime=function()return 100 end
W:Init();E:Init(W);B:Init(W,E,nil)
local entities={}
function EntIndexToHScript(id)return entities[id]end
local function boss(index,wave)
 local unit={defendingTeam=2,waveNumber=wave,isBoss=true,enfosGold=200,enfosXP=100,
  IsNull=function()return false end,IsAlive=function()return false end,
  entindex=function()return index end,GetUnitName=function()return 'npc_dota_hero_sven'end}
 entities[index]=unit;W.activeCreeps[2][index]=unit
 require('bosses/boss_framework').activeBosses[index]=unit
 return unit
end
local function kill(unit)W:OnEntityKilled({entindex_killed=unit:entindex()})end
`+body+`\nprint('BOSS_RECONNECT_REWARD_PASS')\n`,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
  assert.equal(result.stderr,'',result.stdout+result.stderr);
  assert.ok(result.stdout.includes('BOSS_RECONNECT_REWARD_PASS'),result.stdout);
}

test('real Boss death preserves Gold, XP, Lumber and reconnect snapshot for a temporarily disconnected teammate',()=>run(`
states[1]=DOTA_CONNECTION_STATE_DISCONNECTED
assert(W:GetActivePlayerCount(2)==2 and #R:Players(2)==2)
local unit=boss(901,5);kill(unit)
assert(gold[0]==100 and gold[1]==100 and heroes[0].xp==50 and heroes[1].xp==50)
assert(E:GetLumber(0)==10 and E:GetLumber(1)==10,'Temporary disconnect must not lose earned Boss Lumber')
assert(E:GetLumber(2)==0,'Opposing team is isolated')
states[1]=DOTA_CONNECTION_STATE_CONNECTED;E:SyncNetTable(1)
assert(tables['economy_state/1'].lumber==10,'Reconnect reads already-authoritative reward')
kill(unit);E:SyncNetTable(1)
assert(gold[1]==100 and E:GetLumber(1)==10,'Death replay or reconnect must not replay rewards')
`));

test('reloading and offline heroes share existing participation policy while abandoned and absent players are excluded',()=>run(`
states[1]=DOTA_CONNECTION_STATE_LOADING
local amount,count=E:AwardBossLumber(2,10)
assert(amount==11 and count==2 and E:GetLumber(1)==11,'Loading selected hero retains active participation')
states[1]=DOTA_CONNECTION_STATE_ABANDONED
amount,count=E:AwardBossLumber(2,15)
assert(amount==12 and count==1 and E:GetLumber(1)==11,'Abandonment does not receive or redistribute awards')
states[1]=DOTA_CONNECTION_STATE_DISCONNECTED;heroes[1]=nil
amount,count=E:AwardBossLumber(2,20)
assert(amount==13 and count==1 and E:GetLumber(1)==11,'No selected hero: offline slot is not an active participant')
states[1]=DOTA_CONNECTION_STATE_CONNECTED
amount,count=E:AwardBossLumber(2,25)
assert(amount==14 and count==2 and E:GetLumber(1)==25,'Existing connected-without-hero eligibility is preserved')
assert(E:GetLumber(2)==0)
`));

test('all twelve Boss awards and Dividend stacks survive temporary disconnect with no changed reward magnitude',()=>run(`
states[1]=DOTA_CONNECTION_STATE_DISCONNECTED
B.teamStacks[2].boss_dividend=3
for wave=5,60,5 do
 local unit=boss(900+wave,wave);kill(unit);kill(unit)
end
assert(E:GetLumber(0)==294 and E:GetLumber(1)==294,'186 authored Lumber plus12 three-stack dividends, exactly once')
assert(E:GetLumber(2)==0)
`));
