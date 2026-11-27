import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP=2;DOTA_GAMERULES_STATE_HERO_SELECTION=3
local phase,now,remaining,finish,calls=3,100,90,0,0
local timer,transport='normal','immediate'
local selected,teams,events,tables={},{[0]=2,[1]=2,[2]=3},{},{}
local registered,nativeRegistered=0,0
function Time() return now end
function ListenToGameEvent(name,callback) nativeRegistered=nativeRegistered+1;events[name]=callback;return nativeRegistered end
GameRules={State_Get=function() return phase end,GetStateTransitionTime=function() return remaining end,
 FinishCustomGameSetup=function() finish=finish+1;phase=3 end,
 GetGameModeEntity=function() return {SetContextThink=function(_,name,callback) timer=callback end} end}
PlayerResource={IsValidPlayerID=function(_,id) return teams[id]~=nil end,
 GetTeam=function(_,id) return teams[id] end,
 GetSelectedHeroName=function(_,id) return selected[id] or '' end,
 GetPlayer=function(_,id)
  if transport=='missing' then return nil end
  if transport=='no_method' then return {} end
  return {SetSelectedHero=function(_,hero)
   calls=calls+1
   if transport=='throw' then error('injected native selection error') end
   if transport=='immediate' then selected[id]=hero end
   if transport=='accept_then_throw' then
    selected[id]=hero;events.dota_player_pick_hero({});error('injected error after native acceptance')
   end
   if transport=='reentrant' then
    assert(not S:OnLockInHero({PlayerID=1,hero_name=hero}))
    selected[id]=hero;events.dota_player_pick_hero({hero='untrusted_event_payload'})
   end
  end}
 end}
CustomGameEventManager={RegisterListener=function() registered=registered+1 end}
CustomNetTables={SetTableValue=function(_,name,key,value) tables[name..'/'..key]=value end}
S=require('setup/enfos_setup_manager');S:Init()
local function pick(id,hero) return S:OnLockInHero({PlayerID=id,hero_name=hero or 'npc_dota_hero_sven'}) end
local function confirmed(id) return tables['hero_selection_state/state'].picks[tostring(id)] end
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('PASS native selection acknowledgement')\n", encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '', result.stdout + result.stderr);
  assert.match(result.stdout, /PASS native selection acknowledgement/);
}

test('missing player/controller API and native errors cannot publish a fake locked hero', () => lua(`
for _,failure in ipairs({'missing','no_method','throw'}) do
 transport=failure
 assert(not pick(0))
 assert(not S.playerPicks[0] and not confirmed(0) and not S.teamPicks[2].npc_dota_hero_sven,
  'failed native assignment must leave the roster available')
end
transport='immediate';pick(1);assert(confirmed(1)=='npc_dota_hero_sven')
`));

test('void native call waits for observed selection and reserves only its pending team slot', () => lua(`
transport='delayed'
pick(0)
assert(not S.playerPicks[0] and not confirmed(0),'a request is not an engine acknowledgement')
assert(not pick(0,'npc_dota_hero_lina') and not pick(1))
assert(calls==1,'repeated and competing requests must not reach the native setter')
transport='immediate';pick(2);assert(confirmed(2)=='npc_dota_hero_sven')
selected[0]='npc_dota_hero_sven';events.dota_player_pick_hero({hero='npc_dota_hero_lina'})
assert(confirmed(0)=='npc_dota_hero_sven','the native query, not event text, determines the accepted hero')
assert(not pick(0,'npc_dota_hero_lina') and calls==2)
`));

test('unacknowledged reservation expires and permits a fresh request without losing a late actual pick', () => lua(`
transport='delayed';pick(0)
now=103;timer()
assert(not confirmed(0))
transport='immediate';pick(1);assert(confirmed(1)=='npc_dota_hero_sven')
selected[0]='npc_dota_hero_lina';events.dota_player_pick_hero({})
assert(confirmed(0)=='npc_dota_hero_lina','late native/autopick state must still be visible')
`));

test('synchronous native pick event and reentrant competing request cannot bypass the team reservation', () => lua(`
transport='reentrant';pick(0)
assert(calls==1 and confirmed(0)=='npc_dota_hero_sven' and not confirmed(1))
`));

test('native autopicks and reconnect snapshots use actual names without calling the setter again', () => lua(`
selected[0]='npc_dota_hero_lina';selected[2]='npc_dota_hero_lina'
events.dota_player_pick_hero({})
assert(confirmed(0)=='npc_dota_hero_lina' and confirmed(2)=='npc_dota_hero_lina')
assert(not pick(1,'npc_dota_hero_lina') and calls==0)
selected[0]='';S:BroadcastHeroSelectionState()
assert(confirmed(0)=='npc_dota_hero_lina','temporary empty query must preserve an already confirmed pick')
S:Init()
assert(confirmed(2)=='npc_dota_hero_lina' and calls==0,'rebuild from native state after initialization')
`));

test('automatic setup completion keeps the selection thinker alive through native acknowledgement and the final phase snapshot', () => lua(`
phase=2
for i=1,45 do assert(timer()==1,'setup expiry must not stop selection updates') end
assert(finish==1 and phase==3)
transport='delayed';pick(0)
selected[0]='npc_dota_hero_sven';remaining=37
assert(timer()==1 and confirmed(0)=='npc_dota_hero_sven')
assert(tables['hero_selection_state/state'].remaining_time==37)
phase=4;selected[1]='npc_dota_hero_lina'
assert(timer()==nil and confirmed(1)=='npc_dota_hero_lina','transition must publish one final native snapshot')
`));

test('repeated setup initialization does not duplicate custom or native selection listeners', () => lua(`
assert(registered==4)
S:Init();S:Init()
assert(registered==4 and nativeRegistered==1,'listener lifetime must be independent of setup state resets')
`));

test('all56 roster heroes can be acknowledged by native name without waiting for an entity', () => lua(`
for _,hero in ipairs(S.HERO_ROSTER) do
 selected={};require('tests/lib/setup_fixture').Selection(S);pick(0,hero.id)
 assert(confirmed(0)==hero.id and S.teamPicks[2][hero.id])
 assert(not pick(1,hero.id))
end
`));

test('observed native acceptance remains authoritative even if the setter raises afterwards', () => lua(`
transport='accept_then_throw';pick(0)
assert(confirmed(0)=='npc_dota_hero_sven' and S.playerPicks[0]=='npc_dota_hero_sven')
assert(not pick(1) and not pick(0,'npc_dota_hero_lina') and calls==1)
`));
