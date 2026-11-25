import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
local now=100
local timers,listeners,tables={},{},{}
local mode={SetContextThink=function(_,name,callback,delay)
    timers[name]={callback=callback,delay=delay}
end}
GameRules={GetGameTime=function() return now end,GetGameModeEntity=function() return mode end}
DOTA_CONNECTION_STATE_CONNECTED=2
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 end,
    GetTeam=function(_,id) return id==0 and 2 or 3 end,GetConnectionState=function() return 2 end}
CustomGameEventManager={RegisterListener=function(_,name,callback) listeners[name]=callback end}
CustomNetTables={SetTableValue=function(_,_,key,data) tables[key]=data end}
RandomFloat=function() return 0 end;RandomInt=function() return 1 end
local B=require('boons/boon_manager');B:Init()
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'],
    {input: setup + body, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '');
}

test('overlapping Boss rewards preserve both votes and each full window; stale callbacks cannot resolve the next vote', () => lua(`
assert(B:StartVote(2,5));local first=B.activeVotes[2]
assert(B:CastVote(0,2,5));local timer5=timers[first.timerName].callback
now=101;assert(B:StartVote(2,10))
assert(B.activeVotes[2]==first,'second Boss kill must not overwrite the first vote')
assert(first.votes[0]==2 and first.expiresAt==110)
assert(B:StartVote(3,5),'opponent vote is independent')
now=105;assert(timer5()==5 and #B.teamHistory[2]==0,'early think must retain game-time deadline')
now=110;timer5()
assert(#B.teamHistory[2]==1 and B.teamHistory[2][1].wave==5)
local second=B.activeVotes[2];assert(second.wave==10 and second.expiresAt==120)
assert(next(second.votes)==nil and second.card1.id~=first.card2.id,'new candidates honor the previous reward cap/weight')
timer5();assert(B.activeVotes[2]==second and #B.teamHistory[2]==1,'stale callback cannot resolve next vote')
now=120;timers[second.timerName].callback()
assert(not B.activeVotes[2] and #B.teamHistory[2]==2 and B.teamHistory[2][2].wave==10)
assert(not B:StartVote(2,5) and not B:StartVote(2,10),'resolved rewards cannot be replayed')
assert(B.activeVotes[3].wave==5)
`));

test('Boss vote backlog is bounded, deduplicated and preserves actual kill order even when earlier waves die late', () => lua(`
assert(B:StartVote(2,10));assert(B:StartVote(2,5))
for wave=15,60,5 do assert(B:StartVote(2,wave)) end
for i=1,100 do for wave=5,60,5 do assert(not B:StartVote(2,wave)) end end
assert(#B.pendingVotes[2]==11 and #B.pendingVotes[3]==0)
local order={10,5,15,20,25,30,35,40,45,50,55,60}
for index,wave in ipairs(order) do
    local vote=B.activeVotes[2];assert(vote.wave==wave)
    now=vote.expiresAt;timers[vote.timerName].callback()
    assert(#B.teamHistory[2]==index and B.teamHistory[2][index].wave==wave)
end
assert(not B.activeVotes[2] and #B.pendingVotes[2]==0)
for _,wave in ipairs({0,1,4,6,61,65,0/0,math.huge,'5'}) do assert(not B:StartVote(2,wave)) end
assert(not B:StartVote(4,5) and not B:StartVote(nil,5) and not B:StartVote(2,nil))
`));

test('network choices are bound to the active wave and cannot carry into a later or expired vote', () => lua(`
assert(B:StartVote(2,5));assert(B:StartVote(2,10))
local cast=listeners.enfos_cast_boon_vote
cast(nil,{PlayerID=0,card_index=2,vote_wave=5});assert(B.activeVotes[2].votes[0]==2)
B:ResolveVote(2);assert(B.activeVotes[2].wave==10)
cast(nil,{PlayerID=0,card_index=1,vote_wave=5});assert(next(B.activeVotes[2].votes)==nil)
cast(nil,{PlayerID=0,card_index=1});assert(next(B.activeVotes[2].votes)==nil)
cast(nil,{PlayerID=0,card_index=1,vote_wave=10});assert(B.activeVotes[2].votes[0]==1)
assert(not B:CastVote(1,2,10) and not B:CastVote(99,2,10))
now=B.activeVotes[2].expiresAt;assert(not B:CastVote(0,2,10))
assert(B.activeVotes[2].votes[0]==1)
`));

test('Boon UI resets selection for the next reward and sends its server wave identity', () => {
  const panels = new Map(), sent = [];
  function $(id) {
    if (!panels.has(id)) panels.set(id, {style: {}, SetHasClass() {}, AddClass() {}, RemoveClass() {}});
    return panels.get(id);
  }
  $.Localize = key => key;
  const context = vm.createContext({$, Game: {GetGameTime: () => 100}, Players: {GetLocalPlayer: () => 0, GetTeam: () => 2},
    CustomNetTables: {SubscribeNetTableListener() {}, GetTableValue() {return null;}},
    GameEvents: {SendCustomGameEventToServer: (name, data) => sent.push({name, ...data})}});
  vm.runInContext(fs.readFileSync('content/panorama/scripts/custom_game/boon_vote.js', 'utf8'), context);
  const update = (wave, votes) => context.OnBoonStateChanged('boon_state', 'team_2', {
    stacks: {}, active_vote: {wave, started_at: 100, expires_at: 110, card1_id: 'war_training', card2_id: 'quickening', votes}});
  update(5, {'0': 2});
  assert.equal(context.g_LocalPlayerVote, 2);
  update(10, {});
  assert.equal(context.g_LocalPlayerVote, 0);
  context.VoteForCard(1);
  assert.deepEqual(sent[0], {name: 'enfos_cast_boon_vote', card_index: 1, vote_wave: 10});
  context.OnBoonStateChanged('boon_state', 'team_2', {});
  context.VoteForCard(2);
  assert.equal(sent.length, 1);
});
