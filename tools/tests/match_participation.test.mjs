import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
function LoadKeyValues() return {} end
function PrecacheUnitByNameAsync(_,callback) callback() end -- Offline readiness adapter, not native acceptance.
function ListenToGameEvent() return 0 end
function Dynamic_Wrap(t,k) return t[k] end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_CONNECTION_STATE_CONNECTED=2;DOTA_CONNECTION_STATE_DISCONNECTED=3
DOTA_CONNECTION_STATE_ABANDONED=4;DOTA_CONNECTION_STATE_LOADING=5
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_CreepKill=13;DOTA_ModifyXP_CreepKill=1
local phase,paused,now=10,false,100
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
 GetGameTime=function() return now end,
 GetGameModeEntity=function() return {SetContextThink=function() end} end}
CustomGameEventManager={RegisterListener=function() return 0 end}
local rows={};CustomNetTables={SetTableValue=function(_,name,key,value) rows[name..'/'..key]=value;return true end}
local teams,states,heroes,gold,entities={[0]=2,[1]=2,[2]=3,[3]=1},{[0]=2,[1]=2,[2]=2,[3]=2},{},{},{}
local selectedQueries=0
local function hero(null)
 local h={xp=0,null=null or false}
 function h:IsNull() return self.null end
 function h:IsAlive() error('participation must not depend on life/respawn state') end
 function h:AddExperience(n) assert(not self.null,'XP delivered to a deleted hero');self.xp=self.xp+n end
 return h
end
for id=0,2 do heroes[id]=hero();gold[id]=0 end
PlayerResource={IsValidPlayerID=function(_,id)
 assert(id>=0 and id<24 and id%1==0,'unbounded native player query');return teams[id]~=nil
end,GetTeam=function(_,id) return teams[id] end,GetConnectionState=function(_,id) return states[id] end,
 GetSelectedHeroEntity=function(_,id) selectedQueries=selectedQueries+1;return heroes[id] end,
 GetGold=function(_,id)return gold[id]end,
 ModifyGold=function(_,id,amount,_,reason) assert(reason==13);gold[id]=(gold[id] or 0)+amount end}
function EntIndexToHScript(index) return entities[index] end
-- Hero combat setup is unrelated to membership; keep actual wave/reward/Boss paths.
package.loaded['heroes/hero_power']={SetSnapshot=function() end}
local B=require('boons/boon_manager');B:Init()
local W=require('waves/wave_manager');W:Init()
local R=require('waves/rewards');R:Init()
local E=require('economy/economy_manager');E:Init(W)
local S=require('spellbringer/spellbringer_service');S:Init(W)
B:Init(W,E,S)
local function boss(index)
 local u={defendingTeam=2,waveNumber=5,isBoss=true,enfosGold=200,enfosXP=100,
  IsNull=function() return false end,IsAlive=function() return false end,
  entindex=function() return index end,GetUnitName=function() return 'npc_dota_hero_sven' end}
 entities[index]=u;W.activeCreeps[2][index]=u
 require('bosses/boss_framework').activeBosses[index]=u
 return u
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('MATCH_PARTICIPATION_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /MATCH_PARTICIPATION_PASS/);
}

test('a deleted selected hero cannot keep an offline slot in wave, Gold/XP or Boss Lumber membership', () => lua(`
states[1]=3;heroes[1].null=true
assert(W:GetActivePlayerCount(2)==1 and #R:Players(2)==1,'deleted offline hero counted as a defender')
local target=boss(901);W:OnEntityKilled({entindex_killed=901});W:OnEntityKilled({entindex_killed=901})
assert(gold[0]==200 and gold[1]==0 and gold[2]==0)
assert(heroes[0].xp==100 and heroes[1].xp==0 and R.xpCarry[1]==nil)
assert(E:GetLumber(0)==10 and E:GetLumber(1)==0 and E:GetLumber(2)==0)
assert(next(W.activeCreeps[2])==nil and target.enfosRewardResolved and not B.finished)
`));

test('all connection states retain the existing living-or-dead selected hero policy while rejecting deleted or absent handles', () => lua(`
local expected={
 absent={[0]=false,false,true,false,false,false,false},
 deleted={[0]=false,false,true,false,false,false,false},
 present={[0]=true,true,true,true,false,true,true},
}
for _,kind in ipairs({'absent','deleted','present'}) do
 for connection=0,6 do
  states[1]=connection;heroes[1]=kind=='absent' and nil or hero(kind=='deleted')
  if kind=='absent' then heroes[1]=nil end
  local wanted=expected[kind][connection] and 2 or 1
  assert(#R:Players(2)==wanted,'reward membership mismatch: '..kind..'/'..connection)
  assert(W:GetActivePlayerCount(2)==wanted,'wave membership differs from reward membership')
 end
end
`));

test('Spellbringer normalization follows valid membership without refilling mana or resetting cooldowns', () => lua(`
S:EnsurePlayer(0);S:EnsurePlayer(2)
S:SetMana(0,50);S.playerState[0].cooldowns.spellbringer_reveal=8
assert(S.playerState[0].regen==1.25 and S.playerState[2].regen==5)
states[1]=5;heroes[1].null=true;S:UpdateNormalization()
assert(S.playerState[0].regen==2.5 and S.playerState[2].regen==2.5,'deleted loading hero changes team mana normalization')
heroes[1]=hero();S:UpdateNormalization()
assert(S.playerState[0].regen==1.25 and S.playerState[2].regen==5)
assert(S:GetMana(0)==50 and S:GetCooldownRemaining(0,'spellbringer_reveal')==8)
assert(rows['spellbringer_state/0'].regen==1.2,'existing HUD payload truncates regen to one decimal')
`));

test('a genuine temporarily disconnected selected hero still earns one complete Boss reward and reconnect does not replay it', () => lua(`
states[1]=3;local target=boss(901)
W:OnEntityKilled({entindex_killed=901});W:OnEntityKilled({entindex_killed=901})
assert(W:GetActivePlayerCount(2)==2 and #R:Players(2)==2)
assert(gold[0]==100 and gold[1]==100 and heroes[1].xp==50 and E:GetLumber(1)==10)
states[1]=2;E:SyncNetTable(1);W:OnEntityKilled({entindex_killed=901})
assert(gold[1]==100 and heroes[1].xp==50 and rows['economy_state/1'].lumber==10)
`));

test('connected slots remain eligible before hero selection and keep pending XP until the real hero returns', () => lua(`
heroes[1]=nil;assert(#R:Players(2)==2 and W:GetActivePlayerCount(2)==2)
R:OnKill({defendingTeam=2,enfosGold=200,enfosXP=100},nil)
assert(gold[1]==100 and R.xpCarry[1]==50)
heroes[1]=hero();R:FlushXP(1);R:FlushXP(1)
assert(heroes[1].xp==50 and R.xpCarry[1]==0)
`));

test('spectators and invalid teams never become defenders, including the optional total-count query', () => lua(`
assert(W:GetActivePlayerCount()==3,'total defender count includes spectator')
assert(#R:Players()==3)
for _,team in ipairs({1,4,5,'2',false}) do
 assert(#R:Players(team)==0 and W:GetActivePlayerCount(team)==0)
end
assert(#R:Players(2)==2 and #R:Players(3)==1)
`));

test('a current wave retains its frozen participant plan after a handle is deleted; future queries update', () => lua(`
W:StartWave(1);local plan=W.spawnPlans[2];local count=0
for _,entry in ipairs(plan) do count=count+entry.count end
assert(W.wavePlayers[2]==2 and count==40)
states[1]=3;heroes[1].null=true
assert(W:GetActivePlayerCount(2)==1 and #R:Players(2)==1)
assert(W.wavePlayers[2]==2 and W.spawnPlans[2]==plan)
local unchanged=0;for _,entry in ipairs(plan) do unchanged=unchanged+entry.count end
assert(unchanged==40,'membership change rewrote an already scheduled wave')
`));

test('connected or abandoned slots do not require a selected-entity query for membership', () => lua(`
states[1]=4;selectedQueries=0
assert(#R:Players(2)==1 and W:GetActivePlayerCount(2)==1 and selectedQueries==0)
states[1]=2;heroes[1]=nil;PlayerResource.GetSelectedHeroEntity=nil
assert(#R:Players(2)==2 and W:GetActivePlayerCount(2)==2)
states[1]=3;assert(#R:Players(2)==1 and W:GetActivePlayerCount(2)==1)
`));

test('membership stays ordered and bounded to native non-spectator slots, including slot23', () => lua(`
teams[23]=2;states[23]=3;heroes[23]=hero()
local players=R:Players(2)
assert(#players==3 and players[1]==0 and players[2]==1 and players[3]==23)
assert(W:GetActivePlayerCount(2)==3 and W:GetActivePlayerCount()==4)
heroes[23].null=true;players=R:Players(2)
assert(#players==2 and players[1]==0 and players[2]==1)
`));

test('the match snapshot records shared participation separately from the unchanged reward lifecycle version', () => lua(`
local config=require('waves/balance_config').Snapshot('normal',1,1)
assert(type(R.PARTICIPATION_VERSION)=='string' and config.matchParticipationVersion==R.PARTICIPATION_VERSION)
assert(config.waveRewardVersion=='wave-reward-lifecycle-2026-11-26-1')
`));
