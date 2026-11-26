import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
local freshBoonFixture=require('tests/lib/boon_fixture')
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_POST_GAME=8
local phase,now,winner,writes=7,100,nil,0
local timers,tables={},{}
GameRules={State_Get=function() return phase end,GetGameTime=function() return now end,
    SetGameWinner=function(_,team) winner=team end,
    GetGameModeEntity=function() return {SetContextThink=function(_,name,callback) timers[name]=callback end} end}
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 end,
    GetTeam=function(_,id) return id==0 and 2 or 3 end,GetConnectionState=function() return 2 end}
CustomGameEventManager={RegisterListener=function() end}
CustomNetTables={SetTableValue=function(_,name,key,data) writes=writes+1;tables[name..'/'..key]=data end}
RandomFloat=function() return 0 end;RandomInt=function() return 1 end
local B=require('boons/boon_manager');B:Init()
assert(B:StartVote(2,5));assert(B:StartVote(2,10));assert(B:StartVote(3,5))
assert(B:CastVote(0,1,5))
local timer=timers.BoonVote_2_5
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'],
    {input: setup + body, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '');
}

test('post-game callback closes both teams and queued votes before any late reward, without waiting for the state-change handler', () => lua(`
phase=8;now=110;timer()
assert(#B.teamHistory[2]==0,'post-game timer must not grant a reward')
assert(B.finished and not B.activeVotes[2] and not B.activeVotes[3])
assert(#B.pendingVotes[2]==0 and #B.pendingVotes[3]==0)
assert(not tables['boon_state/team_2'].active_vote and not tables['boon_state/team_3'].active_vote)
assert(not timers.BoonVote_2_10,'queued vote must not be scheduled after match end')
`));

test('all Boon mutation entry points reject terminal state and explicit cleanup is idempotent', () => lua(`
phase=8
assert(not B:CastVote(0,2,5),'late network input must not mutate a finished match')
assert(not B:StartVote(2,15));assert(not B:OpenVote(2,20))
assert(not B:ResolveVote(2));assert(not B:ApplyBoon(2,'war_training',5))
local before=writes;B:EndMatch();B:EndMatch();assert(writes==before)
assert(#B.teamHistory[2]==0 and B:GetStackCount(2,'war_training')==0)
`));

test('Life elimination closes votes immediately even before the native game phase changes', () => lua(`
local life=require('waves/life_core');life:Init()
life:SetLife(3,0)
assert(phase==7 and winner==2 and life.isGameOver)
assert(B.finished and not B.activeVotes[2] and #B.pendingVotes[2]==0,'Life result is already terminal')
now=200;timer();assert(#B.teamHistory[2]==0)
`));

test('the existing native game-state handler performs immediate cleanup on external post-game transition', () => lua(`
require('enfos_sametc');phase=8
EnfosSametC:OnGameRulesStateChange()
assert(B.finished and not B.activeVotes[2] and not B.activeVotes[3])
assert(#B.pendingVotes[2]==0 and #B.teamHistory[2]==0)
`));

test('failed Boon UI publication cannot interrupt the authoritative Life result or retain queued rewards', () => lua(`
local original=CustomNetTables.SetTableValue
CustomNetTables.SetTableValue=function(self,name,key,data)
    if name=='boon_state' then error('injected Boon UI transport failure') end
    return original(self,name,key,data)
end
local life=require('waves/life_core');life:Init();life:SetLife(2,0)
assert(winner==3 and life.isGameOver and B.finished)
assert(not B.activeVotes[2] and not B.activeVotes[3] and #B.pendingVotes[2]==0)
now=200;timer();assert(#B.teamHistory[2]==0)
`));

test('cleanup retains earlier accepted Boon history while preventing new awards', () => lua(`
now=110;timer();assert(#B.teamHistory[2]==1 and B.activeVotes[2].wave==10)
local selected=B.teamHistory[2][1].id
phase=8;B:EndMatch()
assert(#B.teamHistory[2]==1 and B:GetStackCount(2,selected)==1)
timers.BoonVote_2_10();assert(#B.teamHistory[2]==1 and not B.activeVotes[2])
`));

test('the final scheduled Boss reward is not discarded merely because the scheduler marks its authored waves complete', () => lua(`
freshBoonFixture(B,{state='VICTORY'})
assert(B:StartVote(2,60))
now=110;timers.BoonVote_2_60()
assert(not B.finished and #B.teamHistory[2]==1 and B.teamHistory[2][1].wave==60)
`));

test('terminal Life handling remains safe if optional Boon initialization never completed', () => lua(`
B.finished=false;B.activeVotes=nil;B.pendingVotes=nil;B.teamStacks=nil;B.teamHistory=nil
local life=require('waves/life_core');life:Init();life:SetLife(2,0)
assert(winner==3 and B.finished and life.isGameOver)
`));
