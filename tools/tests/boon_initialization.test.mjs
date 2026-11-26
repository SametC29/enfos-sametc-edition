import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end
local warnings=0;Log.Warn=function() warnings=warnings+1 end
local now,phase=100,10
local registrations,timers,rows={},{},{}
local mode={SetContextThink=function(_,name,callback,delay)
 timers[#timers+1]={name=name,callback=callback,delay=delay}
end}
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_CONNECTION_STATE_CONNECTED=2
GameRules={State_Get=function() return phase end,GetGameTime=function() return now end,
 GetGameModeEntity=function() return mode end}
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 end,
 GetTeam=function(_,id) return id==0 and 2 or 3 end,GetConnectionState=function() return 2 end}
CustomGameEventManager={RegisterListener=function(_,name,callback)
 registrations[#registrations+1]={name=name,callback=callback};return #registrations-1
end}
local delivery=true
CustomNetTables={SetTableValue=function(_,_,key,data)
 if not delivery then return false end;rows[key]=data;return true
end}
RandomFloat=function() return 0 end;RandomInt=function() return 1 end
local B=require('boons/boon_manager');B:Init()
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'],
    {input: setup + body + "\nprint('BOON_INIT_PASS')\n", encoding: 'utf8'});
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /BOON_INIT_PASS/);
}

test('same-match initialization retains earned stacks, Unique caps, history and candidate weights', () => lua(`
assert(B:ApplyBoon(2,'efficient_exchange',5));assert(B:ApplyBoon(2,'efficient_exchange',10))
assert(B:ApplyBoon(2,'tome_knowledge',15));assert(B:ApplyBoon(3,'prosperity',5))
B:GenerateTwoCandidates(2,20)
local stacks,history,recent=B.teamStacks,B.teamHistory,B.recentCandidates
local memory=B.recentCandidates[2]
for i=1,10 do B:Init() end
assert(B.teamStacks==stacks and B.teamHistory==history and B.recentCandidates==recent)
assert(B:GetStackCount(2,'efficient_exchange')==2 and B:GetStackCount(3,'prosperity')==1)
assert(#B.teamHistory[2]==3 and B.teamHistory[2][3].wave==15)
assert(B.recentCandidates[2]==memory and next(memory)~=nil)
assert(not B:ApplyBoon(2,'tome_knowledge',20),'Unique reward cannot be earned again')
assert(B:ApplyBoon(2,'efficient_exchange',25) and not B:ApplyBoon(2,'efficient_exchange',30))
assert(rows.team_2.stacks.efficient_exchange==3)
`));

test('same-match initialization preserves exact vote, original deadline, earned backlog and duplicate ledger', () => lua(`
assert(B:StartVote(2,10));assert(B:CastVote(0,2,10))
assert(B:StartVote(2,5));assert(B:StartVote(2,15));assert(B:StartVote(3,5))
local vote,queue,ledger=B.activeVotes[2],B.pendingVotes[2],B.voteWaves[2]
local first=timers[1].callback;now=105
for i=1,10 do B:Init() end
assert(B.activeVotes[2]==vote and vote.votes[0]==2 and vote.expiresAt==110)
assert(B.pendingVotes[2]==queue and #queue==2 and queue[1]==5 and queue[2]==15)
assert(B.voteWaves[2]==ledger and not B:StartVote(2,10) and not B:StartVote(2,5))
assert(#timers==2,'Init must not renew or replace either vote timer')
assert(first()==5 and #B.teamHistory[2]==0)
now=110;assert(first()==nil)
assert(#B.teamHistory[2]==1 and B.teamHistory[2][1].id==vote.card2.id)
local nextVote=B.activeVotes[2];assert(nextVote.wave==5 and nextVote.expiresAt==120)
first();assert(B.activeVotes[2]==nextVote and #B.teamHistory[2]==1)
now=120;timers[3].callback();assert(B.activeVotes[2].wave==15)
assert(#B.teamHistory[2]==2 and not B:StartVote(2,10) and B.activeVotes[3].wave==5)
`));

test('initialization retains terminal closure and history instead of reopening rewards', () => lua(`
assert(B:ApplyBoon(2,'efficient_exchange',5));assert(B:StartVote(2,10));assert(B:StartVote(2,15))
local old=timers[1].callback;B:EndMatch('fixture')
for i=1,5 do B:Init() end
assert(B.finished and B:GetStackCount(2,'efficient_exchange')==1 and #B.teamHistory[2]==1)
assert(not B.activeVotes[2] and #B.pendingVotes[2]==0)
assert(not B:StartVote(2,20) and not B:ApplyBoon(2,'prosperity',20))
assert(not B:CastVote(0,1,10));old();assert(#B.teamHistory[2]==1)
assert(not rows.team_2.active_vote)
`));

test('one accepted native vote listener dispatches once even when its ID is zero', () => lua(`
assert(B:StartVote(2,5))
local actual,calls=B.CastVote,0
B.CastVote=function(self,...) calls=calls+1;return actual(self,...) end
for i=1,20 do B:Init() end
for _,entry in ipairs(registrations) do
 assert(entry.name=='enfos_cast_boon_vote')
 entry.callback(1234,{PlayerID=0,card_index=2,vote_wave=5})
end
assert(#registrations==1 and calls==1 and B.activeVotes[2].votes[0]==2)
assert(B.voteListener==0,'native listener zero must count as accepted')
`));

test('omitted dependencies preserve bindings; supplied dependencies rebind without resetting state', () => lua(`
local w,e,s={},{},{};B:Init(w,e,s)
assert(B:ApplyBoon(2,'efficient_exchange',5));B:Init()
assert(B.waveManager==w and B.economyManager==e and B.spellbringerService==s)
local newer={};B:Init(newer,nil,nil)
assert(B.waveManager==newer and B.economyManager==e and B.spellbringerService==s)
assert(B:GetStackCount(2,'efficient_exchange')==1)
`));

test('unavailable and rejected listener registration can retry without erasing accepted rewards', () => lua(`
package.loaded['boons/boon_manager']=nil;CustomGameEventManager=nil
B=require('boons/boon_manager');B:Init();assert(B:ApplyBoon(2,'efficient_exchange',5))
CustomGameEventManager={};assert(pcall(B.Init,B))
local attempts=0;CustomGameEventManager.RegisterListener=function(_,name,callback)
 attempts=attempts+1
 if attempts==1 then return false end
 registrations[#registrations+1]={name=name,callback=callback};return 0
end
assert(not pcall(B.Init,B) and B.voteListener==nil)
assert(B:GetStackCount(2,'efficient_exchange')==1)
B:Init();B:Init();assert(attempts==2 and B.voteListener==0)
assert(B:GetStackCount(2,'efficient_exchange')==1 and #B.teamHistory[2]==1)
`));

test('pending optional publication and the original wave-rhythm clock survive initialization', () => lua(`
assert(B:ApplyBoon(2,'efficient_exchange',5));assert(B:OnWaveStarted(7))
delivery=false;B:SyncNetTable(2);B:SyncNetTable(3)
local pending=B.pendingPublications;local warningCount=warnings;now=105
for i=1,5 do B:Init() end
assert(B.pendingPublications==pending and pending[2] and pending[3] and warnings==warningCount)
assert(B.rhythmWave==7 and B.rhythmStartedAt==100 and not B:OnWaveStarted(7))
delivery=true;assert(B:RetryPublications())
assert(rows.team_2.stacks.efficient_exchange==1 and next(pending)==nil)
`));

test('registration throwing before native acceptance retries, while a legacy nil adapter binds only once', () => lua(`
package.loaded['boons/boon_manager']=nil
local attempts=0
CustomGameEventManager.RegisterListener=function(_,name,callback)
 attempts=attempts+1
 if attempts==1 then error('before native acceptance') end
 registrations[#registrations+1]={name=name,callback=callback}
end
B=require('boons/boon_manager');assert(not pcall(B.Init,B))
assert(B:ApplyBoon(2,'efficient_exchange',5))
assert(B:StartVote(2,5));local vote=B.activeVotes[2]
for i=1,5 do B:Init() end
assert(attempts==2 and B.voteListener==true and B.activeVotes[2]==vote)
assert(B:GetStackCount(2,'efficient_exchange')==1 and #B.teamHistory[2]==1)
`));

test('filling missing authored keys and team rows does not replace existing team state', () => lua(`
assert(B:ApplyBoon(2,'efficient_exchange',5));assert(B:StartVote(2,5))
local history,stacks,vote=B.teamHistory[2],B.teamStacks[2],B.activeVotes[2]
B.teamStacks[2].prosperity=nil
for _,field in ipairs({'teamStacks','teamHistory','recentCandidates','pendingVotes','voteWaves'}) do B[field][3]=nil end
B:Init()
assert(B.teamStacks[2]==stacks and B.teamHistory[2]==history and B.activeVotes[2]==vote)
assert(stacks.efficient_exchange==1 and stacks.prosperity==0 and #history==1)
assert(B:ApplyBoon(3,'prosperity',5) and B:StartVote(3,5))
assert(B:GetStackCount(2,'prosperity')==0 and B:GetStackCount(3,'prosperity')==1)
`));

test('a genuinely fresh server module starts empty with no open vote or rhythm window', () => lua(`
assert(not B.finished and #B.teamHistory[2]==0 and #B.teamHistory[3]==0)
assert(not B.activeVotes[2] and not B.activeVotes[3] and #timers==0)
assert(not B.rhythmWave and not B.rhythmStartedAt)
for _,team in ipairs({2,3}) do
 for _,definition in ipairs(B.DEFINITIONS) do assert(B:GetStackCount(team,definition.id)==0) end
 assert(next(B.voteWaves[team])==nil and #B.pendingVotes[team]==0)
end
`));

test('the match configuration records the initializer version', () => lua(`
local snapshot=require('waves/balance_config').Snapshot('normal',4,1)
assert(type(B.INITIALIZATION_VERSION)=='string' and snapshot.boonInitializationVersion==B.INITIALIZATION_VERSION)
`));
