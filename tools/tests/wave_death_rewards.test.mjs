import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function run(body) {
  const setup = `
local freshBoonFixture=require('tests/lib/boon_fixture')
local output=print
print=function() end
dofile('tests/runtime_regressions.lua')
print=output
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10
DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_ModifyGold_CreepKill=13
DOTA_ModifyXP_CreepKill=2
GameRules.state=DOTA_GAMERULES_STATE_GAME_IN_PROGRESS
local W=require('waves/wave_manager')
local R=require('stats/match_report')
local E=require('economy/economy_manager')
local B=require('boons/boon_manager')
local entities, gold, xp, lumber, votes={},{},{},{},{}
local winner
function ScreenShake() end
GameRules.SetGameWinner=function(_,team) winner=team end
GameRules.GetGameTime=function() return 100 end
PlayerResource.IsValidPlayerID=function(_,id) return id==0 or id==1 end
PlayerResource.GetTeam=function(_,id) return id+2 end
PlayerResource.ModifyGold=function(_,id,amount) gold[id]=(gold[id] or 0)+amount end
PlayerResource.GetGold=function(_,id)return gold[id]or 0 end
local selectedHeroes={}
PlayerResource.GetSelectedHeroEntity=function(_,id)
 if not selectedHeroes[id]then
  selectedHeroes[id]={IsNull=function()return false end,IsRealHero=function()return false end,
   AddExperience=function(_,amount)xp[id]=(xp[id]or 0)+amount end}
 end
 return selectedHeroes[id]
end
function EntIndexToHScript(id) return entities[id] end
E.AwardBossLumber=function(_,team) lumber[team]=(lumber[team] or 0)+1 end
B.StartVote=function(_,team) votes[team]=(votes[team] or 0)+1 end
require('tests/lib/wave_fixture').Wave(W)
R:Init()
local function enemy(index,team,wave,boss)
 local unit={alive=true,defendingTeam=team,waveNumber=wave,isBoss=boss,
  enfosGold=100,enfosXP=20,laneName=boss and 'center' or 'left'}
 function unit:IsNull() return false end
 function unit:IsAlive() return self.alive end
 function unit:entindex() return index end
 function unit:GetUnitName() return boss and 'npc_dota_hero_sven' or 'enfos_creep_soldier' end
 entities[index]=unit
 W.activeCreeps[team][index]=unit
 R:Spawned(unit)
 return unit
end
local function wave(number)
 W.currentWave=number
 R:WaveStarted(number,W:EnsureMatchConfig(),{[2]=1,[3]=1},
  {[2]={{count=2}},[3]={{count=2}}})
end
local function kill(unit)
 local id=unit.defendingTeam-2
 entities[999]={IsNull=function() return false end,GetPlayerOwnerID=function() return id end}
 W:OnEntityKilled({entindex_killed=unit:entindex(),entindex_attacker=999})
end
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('PASS death reward ordering')\n", encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '', result.stdout + result.stderr);
  assert.match(result.stdout, /PASS death reward ordering/);
}

test('HUD counts retain valid dead units until their death event resolves', () => run(`
wave(1)
local pending=enemy(901,2,1,false)
local living=enemy(902,2,1,false)
pending.alive=false
W.activeCreeps[2][903]={IsNull=function() return true end,
 IsAlive=function() error('invalid handles must not be queried') end}
W:SyncNetTable()
assert(W:GetActiveCreepCount(2)==1,'HUD must count living hostiles only')
assert(W.activeCreeps[2][901]==pending,'counting must not discard an unpaid death')
assert(W.activeCreeps[2][902]==living and W.activeCreeps[2][903]==nil)
`));

test('simultaneous ordinary kills each pay Gold and XP once across wave boundaries', () => run(`
wave(1)
local old=enemy(901,2,1,false)
wave(2)
local current=enemy(902,2,2,false)
old.alive,current.alive=false,false
kill(old)
kill(current)
kill(old)
kill(current)
assert(gold[0]==240 and xp[0]==40,'both death events must pay exactly once')
assert(R.teams[2].waves[1].killed==1 and R.teams[2].waves[2].killed==1)
assert(next(W.activeCreeps[2])==nil)
`));

test('both teams receive simultaneous Boss rewards and clear Boss tracking', () => run(`
wave(5)
local first=enemy(901,2,5,true)
local second=enemy(902,3,5,true)
local bosses=require('bosses/boss_framework')
bosses.activeBosses[901],bosses.activeBosses[902]=first,second
first.alive,second.alive=false,false
kill(first)
kill(second)
kill(first)
kill(second)
assert(gold[0]==120 and gold[1]==120 and xp[0]==20 and xp[1]==20)
assert(lumber[2]==1 and lumber[3]==1,'each Boss must grant its team Lumber exactly once')
assert(votes[2]==1 and votes[3]==1,'both earned Boon votes must open exactly once')
assert(next(bosses.activeBosses)==nil)
`));

test('final report waits for pending death callbacks even with zero living hostiles', () => run(`
wave(59)
local old=enemy(901,2,59,false)
wave(60)
local boss=enemy(902,2,60,true)
R:SpawningFinished(59)
R:SpawningFinished(60)
W.pendingBatches={}
W.state=W.STATE_VICTORY
old.alive,boss.alive=false,false
kill(old)
assert(not R.finished,'report must wait for the last registered death callback')
kill(boss)
assert(R.finished and not R.failed)
assert(R.teams[2].waves[59].killed==1 and R.teams[2].waves[60].killed==1)
assert(R.teams[2].waves[60].alive==0 and R.teams[2].waves[60].boss_kill_s==0)
assert(gold[0]==240 and xp[0]==40 and lumber[2]==1 and votes[2]==1)
`));

test('actual Life elimination closes queued normal and Boss rewards before native phase changes, while death cleanup still runs', () => run(`
freshBoonFixture(B,W,E)
wave(4);local earned=enemy(900,2,4,false);earned.alive=false;kill(earned)
assert(gold[0]==120 and xp[0]==20)
local normal=enemy(901,3,4,false)
wave(5);local boss=enemy(902,3,5,true)
local bosses=require('bosses/boss_framework');bosses.activeBosses[902]=boss
normal.alive,boss.alive=false,false
local life=require('waves/life_core');life:ApplyDamage(2,100,'fixture_elimination')
assert(life.isGameOver and B.finished and winner==3 and GameRules.state==DOTA_GAMERULES_STATE_GAME_IN_PROGRESS)
assert(R.finished)
kill(normal);kill(boss);kill(normal);kill(boss)
assert(gold[0]==120 and xp[0]==20 and gold[1]==nil and xp[1]==nil,'preserve prior rewards without paying queued post-result deaths')
assert(next(lumber)==nil and next(votes)==nil,'queued Boss cannot grant Lumber or open a vote')
assert(next(W.activeCreeps[3])==nil and next(bosses.activeBosses)==nil,'terminal guards must preserve cleanup')
assert(R.teams[3].waves[4].killed==0 and R.teams[3].waves[5].killed==0,'finalized report must remain frozen')
`));

test('native POST_GAME and later close Boss rewards but retain registry and Boss cleanup', () => run(`
for _,phase in ipairs({DOTA_GAMERULES_STATE_POST_GAME,DOTA_GAMERULES_STATE_POST_GAME+1}) do
 GameRules.state=DOTA_GAMERULES_STATE_GAME_IN_PROGRESS;require('tests/lib/wave_fixture').Wave(W);freshBoonFixture(B,W,E);R:Init()
 wave(5);local boss=enemy(901,2,5,true)
 local bosses=require('bosses/boss_framework');bosses.activeBosses[901]=boss;boss.alive=false
 GameRules.state=phase;kill(boss);kill(boss)
 assert(next(gold)==nil and next(xp)==nil and next(lumber)==nil and next(votes)==nil,'native terminal phase paid rewards')
 assert(B.finished and next(W.activeCreeps[2])==nil and next(bosses.activeBosses)==nil)
end
`));

test('a queued death in a live paused match still settles its already-earned reward once', () => run(`
freshBoonFixture(B,W,E);wave(5)
local boss=enemy(901,2,5,true);boss.alive=false
GameRules.paused=true;kill(boss);kill(boss)
assert(gold[0]==120 and xp[0]==20 and lumber[2]==1 and votes[2]==1)
assert(not B.finished and next(W.activeCreeps[2])==nil)
`));
