import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup=`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function Vector(x,y,z) return {x=x,y=y,z=z} end
DOTA_MAX_TEAM_PLAYERS=24;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=10;DOTA_GAMERULES_STATE_POST_GAME=11
DOTA_CONNECTION_STATE_CONNECTED=2
local now,phase,paused=100,10,false
local timers,listeners,tables={},{},{}
local writes,warnings,views=0,0,0
local transport='ok';local failedTeam=nil
require('lib/log');Log.Info=function() end
Log.Warn=function(_,scope,message)
 if scope=='boon_manager' and message:find('publication pending',1,true) then warnings=warnings+1 end
end
GameRules={GetGameTime=function() return now end,State_Get=function() return phase end,
 IsGamePaused=function() return paused end,
 GetGameModeEntity=function() return {SetContextThink=function(_,name,fn,delay) timers[name]={fn=fn,delay=delay} end} end}
PlayerResource={IsValidPlayerID=function(_,id) return id==0 or id==1 end,
 GetTeam=function(_,id) return id==0 and 2 or 3 end,
 GetConnectionState=function() return 2 end,GetSelectedHeroEntity=function() return nil end}
local function copy(value)
 if type(value)~='table' then return value end
 local result={};for key,item in pairs(value) do result[key]=copy(item) end;return result
end
local function publish(_,name,key,value)
 if name~='boon_state' then return true end
 writes=writes+1
 local failed=not failedTeam or key=='team_'..failedTeam
 if failed and transport=='throw' then error('injected Boon delivery failure') end
 if failed and transport=='false' then return false end
 tables[key]=copy(value)
 if failed and transport=='accept_throw' then error('injected error after accepted delivery') end
 if transport=='legacy_nil' then return nil end
 return true
end
CustomNetTables={SetTableValue=publish}
CustomGameEventManager={RegisterListener=function(_,name,fn) listeners[name]=fn end}
function AddFOWViewer() views=views+1 end
RandomFloat=function() return 0 end;RandomInt=function() return 1 end
local B=require('boons/boon_manager');B:Init()
B.GenerateTwoCandidates=function(self) return self.LOOKUP.quickening,self.LOOKUP.vitality end
local function main()
 require('enfos_sametc');return setmetatable({playerHeroes={}},{__index=EnfosSametC})
end
local function countPending()
 local n=0;for _ in pairs(B.pendingPublications or {}) do n=n+1 end;return n
end
`;
  const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:setup+body+"\nprint('BOON_PUBLICATION_PASS')\n",encoding:'utf8',timeout:30000,
  });
  assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'',r.stdout+r.stderr);
  assert.match(r.stdout,/BOON_PUBLICATION_PASS/);
}

test('initial Boon delivery exceptions do not abort initialization or omit the opponent row',()=>lua(`
transport='throw';failedTeam=2;writes=0
local ok,err=pcall(B.Init,B)
assert(ok,'optional first-team delivery interrupted initialization: '..tostring(err))
assert(writes==2 and tables.team_3 and countPending()==1 and warnings==1)
transport='ok';main():OnThink();assert(tables.team_2 and countPending()==0)
`));

test('a failed vote display cannot prevent its authoritative timer or extend the original window on retry',()=>lua(`
transport='throw';failedTeam=2
local ok,accepted=pcall(B.StartVote,B,2,5)
assert(ok and accepted,'optional vote display prevented timer creation')
local vote=B.activeVotes[2];local timer=timers[vote.timerName]
assert(timer and timer.delay==10 and vote.startedAt==100 and vote.expiresAt==110)
now=104;transport='ok';local m=main();m:OnThink()
assert(tables.team_2.active_vote.expires_at==110 and countPending()==0)
now=110;assert(timer.fn()==nil)
assert(#B.teamHistory[2]==1 and not B.activeVotes[2] and B:GetStackCount(2,'quickening')==1)
m:OnThink();timer.fn();assert(#B.teamHistory[2]==1,'publication retry must not regrant the reward')
`));

test('resolution continues into the earned Boss backlog despite a thrown cleared-vote snapshot',()=>lua(`
assert(B:StartVote(2,5) and B:StartVote(2,10))
local first=B.activeVotes[2];local old=timers[first.timerName].fn
transport='throw';failedTeam=2;now=110
local ok,card=pcall(B.ResolveVote,B,2,first)
assert(ok and card,'optional resolution delivery stopped the queued reward')
assert(#B.teamHistory[2]==1 and B.activeVotes[2].wave==10 and #B.pendingVotes[2]==0)
local second=B.activeVotes[2];assert(second.expiresAt==120 and timers[second.timerName])
transport='ok';main():OnThink();old()
assert(tables.team_2.active_vote.wave==10 and tables.team_2.history[1].wave==5)
assert(B.activeVotes[2]==second and #B.teamHistory[2]==1)
now=120;timers[second.timerName].fn()
assert(#B.teamHistory[2]==2 and not B.activeVotes[2])
`));

test('registered vote messages retain the latest choice through thrown publication without accepting stale waves',()=>lua(`
assert(B:StartVote(2,5));transport='throw';failedTeam=2
local emit=listeners.enfos_cast_boon_vote
local ok=pcall(emit,0,{PlayerID=0,card_index=1,vote_wave=5});assert(ok)
ok=pcall(emit,0,{PlayerID=0,card_index=2,vote_wave=5});assert(ok and B.activeVotes[2].votes[0]==2)
assert(next(tables.team_2.active_vote.votes)==nil,'fixture must model copied network data, not alias server votes')
transport='ok';main():OnThink();assert(tables.team_2.active_vote.votes[0]==2 and countPending()==0)
assert(not B:CastVote(0,1,10));now=110;timers.BoonVote_2_5.fn()
assert(B:GetStackCount(2,'vitality')==1 and B:GetStackCount(2,'quickening')==0)
`));

test('false and missing transport keep at most two latest rows and warn once per team outage',()=>lua(`
assert(B:StartVote(2,5));transport='false';failedTeam=2
for i=1,20 do assert(B:CastVote(0,i%2+1,5)) end
assert(countPending()==1 and warnings==1)
local m=main();paused=true
for i=1,5 do m:OnThink() end
assert(warnings==1 and countPending()==1 and #B.teamHistory[2]==0)
CustomNetTables=nil;assert(not B:SyncNetTable(2) and not B:SyncNetTable(3))
for _,team in ipairs({0,4,-1,2.5,'2',math.huge}) do assert(not B:SyncNetTable(team)) end
assert(not B:SyncNetTable(nil) and countPending()==2 and warnings==2)
CustomNetTables={};m:OnThink();assert(countPending()==2 and warnings==2)
CustomNetTables={SetTableValue=publish};transport='legacy_nil';failedTeam=nil
m:OnThink();assert(countPending()==0 and tables.team_2.active_vote.expires_at==110)
assert(#B.teamHistory[2]==0 and next(B.teamHistory[3])==nil)
transport='false';failedTeam=2;B:SyncNetTable(2);assert(warnings==3)
`));

test('ended vote rows retry after native POST_GAME while main gameplay and old rewards remain stopped',()=>lua(`
assert(B:StartVote(2,5) and B:StartVote(2,10) and B:StartVote(3,5))
transport='false';B:EndMatch();assert(B.finished and not B.activeVotes[2] and #B.pendingVotes[2]==0)
local m=main()
for _,state in ipairs({11,12}) do phase=state;assert(m:OnThink()==0.25,'retain only failed final publication') end
assert(views==0 and countPending()==2 and #B.teamHistory[2]==0)
transport='ok';assert(m:OnThink()==nil and countPending()==0)
assert(not tables.team_2.active_vote and not tables.team_3.active_vote and views==0)
now=200;timers.BoonVote_2_5.fn();assert(#B.teamHistory[2]==0 and not B:StartVote(2,15))
`));

test('accepted-then-thrown delivery cannot replay a committed reward or resurrect its old vote',()=>lua(`
assert(B:StartVote(2,5));transport='accept_throw';failedTeam=2;now=110
local ok,err=pcall(timers.BoonVote_2_5.fn)
assert(ok,'accepted final delivery interrupted the timer: '..tostring(err))
assert(#B.teamHistory[2]==1 and not B.activeVotes[2] and countPending()==1)
transport='ok';local m=main();m:OnThink();m:OnThink();timers.BoonVote_2_5.fn()
assert(#B.teamHistory[2]==1 and tables.team_2.history[1].wave==5 and not tables.team_2.active_vote)
assert(B:GetStackCount(2,'quickening')==1 and countPending()==0)
`));

test('healthy Boon publication creates no repeated main-loop writes or extra timers',()=>lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).boonPublicationVersion=='boon-publication-2026-11-26-1')
local before=writes;local m=main()
for i=1,10 do assert(m:OnThink()==0.25) end
assert(writes==before and countPending()==0 and next(timers)==nil)
phase=11;assert(m:OnThink()==nil and B.finished)
local finalWrites=writes;m:OnThink();assert(writes==finalWrites,'final closure must not repeat')
`));

test('a delayed native state-change event cannot publish an open vote as the final snapshot',()=>lua(`
assert(B:StartVote(2,5));transport='false';failedTeam=2;assert(B:CastVote(0,1,5))
phase=11;local m=main();assert(m:OnThink()==0.25)
assert(B.finished and not B.activeVotes[2] and #B.teamHistory[2]==0 and views==0)
transport='ok';assert(m:OnThink()==nil)
assert(not tables.team_2.active_vote and not tables.team_3.active_vote and countPending()==0)
now=200;timers.BoonVote_2_5.fn();assert(#B.teamHistory[2]==0)
`));
