import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
local freshBoonFixture=require('tests/lib/boon_fixture')
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
function Vector(x,y,z) return {x=x,y=y,z=z} end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_GAME_IN_PROGRESS=7;DOTA_GAMERULES_STATE_POST_GAME=8
local teams,connections,tables,heroes={[0]=2,[1]=3},{[0]=2,[1]=2},{},{}
local phase,paused=7,false
GameRules={State_Get=function() return phase end,IsGamePaused=function() return paused end,
    GetGameTime=function() return 100 end,GetGameModeEntity=function() return {SetContextThink=function() end} end}
PlayerResource={IsValidPlayerID=function(_,id) return teams[id]~=nil end,
    GetTeam=function(_,id) return teams[id] end,GetConnectionState=function(_,id) return connections[id] end,
    GetSelectedHeroEntity=function(_,id) return heroes[id] end}
CustomGameEventManager={RegisterListener=function() end}
CustomNetTables={SetTableValue=function(_,name,key,data) tables[name..'/'..key]=data end}
local B=require('boons/boon_manager')
local S=require('spellbringer/spellbringer_service');S:Init();B:Init(nil,nil,S)
local methods={spellbringer_arcane_barrier='CastArcaneBarrier',spellbringer_war_standard='CastWarStandard',
    spellbringer_thorn_idol='CastThornIdol',spellbringer_rift_surge='CastRiftSurge',
    spellbringer_whole_displacement='CastWholeDisplacement',spellbringer_reveal='CastReveal',
    spellbringer_purification='CastPurification',spellbringer_future_reinforcements='CastFutureReinforcements'}
for _,name in pairs(methods) do S[name]=function() return true end end
-- Each rank/participation scenario is a fresh simulated match, not service rebinding.
local function freshSpellbringerFixture(waveManager)
 S.playerState,S.summons,S.pendingPublications=nil,nil,nil
 S.modeInitialized,S.isCoop,S.waveManager=nil,nil,nil
 S.thinkerSession,S.thinkerRunning=nil,false
 S:Init(waveManager)
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'],
    {input: setup + body, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '');
}

test('selected mana Boons apply each rank to existing and late players without refilling or compounding state', () => lua(`
for rank=0,3 do
    freshSpellbringerFixture();freshBoonFixture(B,nil,nil,S);S:EnsurePlayer(0);S:EnsurePlayer(1)
    for n=1,rank do
        assert(B:ApplyBoon(2,'mana_spring',n*5));assert(B:ApplyBoon(2,'deep_reservoir',n*5))
    end
    assert(S:GetMaxMana(0)==200+40*rank,'Deep Reservoir must affect the actual cap')
    assert(S:GetMana(0)==100,'higher cap does not refill current mana')
    assert(S.playerState[0].regen==2.5+rank and S:GetMaxMana(1)==200)
    local saved=S.playerState[0];saved.cooldowns.spellbringer_reveal=9
    for n=1,10 do S:EnsurePlayer(0);S:UpdateNormalization() end
    assert(S.playerState[0]==saved and saved.mana==100 and saved.cooldowns.spellbringer_reveal==9)
    assert(saved.regen==2.5+rank and tables['spellbringer_state/0'].max_mana==200+40*rank)
    S:OnThink(1);assert(saved.mana==102.5+rank and saved.cooldowns.spellbringer_reveal==8)
end
teams[2]=2;connections[2]=2;local late=S:EnsurePlayer(2)
assert(late.max_mana==320 and late.mana==100 and late.base_regen==5.5)
local snapshot=require('waves/balance_config').Snapshot('normal',1,1)
assert(snapshot.boonSpellbringerVersion==B.SPELLBRINGER_EFFECTS_VERSION)
`));

test('flat cost reduction reaches every spell, permits free Reveal and leaves base metadata immutable', () => lua(`
for rank=1,3 do
    freshSpellbringerFixture();freshBoonFixture(B,nil,nil,S);S:EnsurePlayer(0)
    for n=1,rank do assert(B:ApplyBoon(2,'efficient_invocation',n*5)) end
    for _,name in ipairs(S.ORDERED_ABILITIES) do
        local def=S.ABILITY_DEFS[name];local paid=math.max(0,def.cost-10*rank)
        S.playerState[0].cooldowns[name]=nil;S:SetMana(0,paid)
        local pos=Vector(def.is_offensive and -1000 or 1000,0,0)
        assert(S:CanCast(0,name,pos),'server must validate the effective cost')
        assert(S:CastSpell(0,name,pos,nil));assert(S:GetMana(0)==0)
        assert(S:GetCooldownRemaining(0,name)==def.cooldown)
        assert(tables['spellbringer_state/0'].costs[name]==paid)
        assert(tables['spellbringer_meta/abilities'][name].cost==def.cost)
    end
end
assert(S:GetManaCost(0,'spellbringer_reveal')==0)
assert(S:GetManaCost(1,'spellbringer_reveal')==30)
assert(not S:CanCast(0,'unknown',nil))
`));

test('failed execution refunds exactly the paid reduced cost even when another discount is acquired during the cast', () => lua(`
S:EnsurePlayer(0);assert(B:ApplyBoon(2,'efficient_invocation',5));S:SetMana(0,50)
S.CastReveal=function()
    assert(S:GetMana(0)==30,'charge must use the selected twenty mana cost')
    assert(B:ApplyBoon(2,'efficient_invocation',10))
    return false
end
local ok,reason=S:CastSpell(0,'spellbringer_reveal',Vector(1000,0,0))
assert(not ok and reason=='CAST_FAILED')
assert(S:GetMana(0)==50 and S:GetCooldownRemaining(0,'spellbringer_reveal')==0)
assert(tables['spellbringer_state/0'].costs.spellbringer_reveal==10)
`));

test('Arcane Pact applies its regeneration benefit and mana penalty together with Reservoir and Spring', () => lua(`
S:SetMana(0,200);assert(B:ApplyBoon(2,'arcane_pact',20))
assert(S:GetMaxMana(0)==150 and S:GetMana(0)==150,'Pact must clamp current mana to its lower cap')
assert(S.playerState[0].regen==6.5)
for n=1,3 do assert(B:ApplyBoon(2,'deep_reservoir',n*5));assert(B:ApplyBoon(2,'mana_spring',n*5)) end
assert(S:GetMaxMana(0)==270 and S:GetMana(0)==150 and S.playerState[0].regen==9.5)
S:SetMana(0,0);S:OnThink(2);assert(S:GetMana(0)==19)
for n=1,10 do S:UpdateNormalization() end
assert(S:GetMana(0)==19 and S:GetMaxMana(0)==270 and not B:ApplyBoon(2,'arcane_pact',25))
assert(S:GetMaxMana(1)==200 and S.playerState[1].regen==2.5)
`));

test('an offline slot without a selected hero updates participation without resetting resources; pause and post-game do not tick', () => lua(`
teams[2]=2;connections[2]=2
S:EnsurePlayer(0);S:EnsurePlayer(1);S:EnsurePlayer(2)
assert(B:ApplyBoon(2,'mana_spring',5))
assert(S.playerState[0].regen==1.75 and S.playerState[1].regen==5)
S:SetMana(0,50);S.playerState[0].cooldowns.spellbringer_reveal=8
connections[2]=3;S:OnThink(0)
assert(S.playerState[0].regen==3.5 and S.playerState[1].regen==2.5,'offline slot without a selected hero is not an active participant')
assert(S:GetMana(0)==50 and S:GetCooldownRemaining(0,'spellbringer_reveal')==8)
connections[2]=2;S:OnThink(0);assert(S.playerState[0].regen==1.75)
paused=true;S:OnThink(10);assert(S:GetMana(0)==50 and S:GetCooldownRemaining(0,'spellbringer_reveal')==8)
paused=false;phase=8;assert(S:OnThink(10)==nil and S:GetMana(0)==50)
`));

test('temporary disconnect in a live2v2 keeps wave, reward and Spellbringer participation consistent',()=>lua(`
for id=0,3 do teams[id]=id<2 and 2 or 3;connections[id]=2;heroes[id]={IsNull=function()return false end}end
local W=require('waves/wave_manager');local R=require('waves/rewards')
freshSpellbringerFixture(W);freshBoonFixture(B,W,nil,S);S:EnsurePlayer(0);S:EnsurePlayer(2)
assert(S.playerState[0].regen==2.5 and S.playerState[2].regen==2.5)
S:SetMana(0,50);S.playerState[0].cooldowns.spellbringer_reveal=8
connections[1]=3
assert(W:GetActivePlayerCount(2)==2 and #R:Players(2)==2)
S:OnThink(2)
assert(S.playerState[0].regen==2.5 and S.playerState[2].regen==2.5,'Temporary disconnect cannot rescale a still-active2v2')
assert(S:GetMana(0)==55 and S:GetCooldownRemaining(0,'spellbringer_reveal')==6)
assert(not S.isCoop and tables['spellbringer_state/0'].regen==2.5)
`));

test('reload retains earned mana Boons and abandonment alone updates existing unequal-team formula',()=>lua(`
for id=0,3 do teams[id]=id<2 and 2 or 3;connections[id]=2;heroes[id]={IsNull=function()return false end}end
freshSpellbringerFixture();freshBoonFixture(B,nil,nil,S);S:EnsurePlayer(0);S:EnsurePlayer(2)
assert(B:ApplyBoon(2,'mana_spring',5))
S:SetMana(0,50);S.playerState[0].cooldowns.spellbringer_reveal=8
connections[1]=5
for i=1,20 do S:OnThink(0);S:RefreshTeam(2)end
assert(S.playerState[0].regen==3.5 and S.playerState[2].regen==2.5,'Reload with selected hero stays active')
connections[1]=4;S:OnThink(0)
assert(S.playerState[0].regen==7 and S.playerState[2].regen==1.25,'Confirmed abandonment uses existing multiplier; no coefficient retuning')
connections[1]=2;S:OnThink(0)
assert(S.playerState[0].regen==3.5 and S.playerState[2].regen==2.5)
assert(S:GetMana(0)==50 and S:GetCooldownRemaining(0,'spellbringer_reveal')==8,'Reconnect cannot refill mana or reset cooldown')
`));

test('offline slot without selected hero and spectator slots do not join normalization counts',()=>lua(`
for id=0,3 do teams[id]=id<2 and 2 or 3;connections[id]=2;heroes[id]={IsNull=function()return false end}end
teams[4]=1;connections[4]=2;heroes[4]={IsNull=function()return false end}
connections[1]=3;heroes[1]=nil
freshSpellbringerFixture();freshBoonFixture(B,nil,nil,S);S:EnsurePlayer(0);S:EnsurePlayer(2);S:UpdateNormalization()
assert(S.playerState[0].regen==5 and S.playerState[2].regen==1.25)
connections[1]=2;S:UpdateNormalization()
assert(S.playerState[0].regen==2.5 and S.playerState[2].regen==2.5,'Connected-without-hero eligibility stays as before')
`));

test('the HUD uses the authoritative zero-cost override in targeting and tooltips without changing static metadata', () => {
  const panels = new Map(), errors = [], tooltips = [];
  function $(id) {if (!panels.has(id)) panels.set(id, {style: {}, SetHasClass() {}});return panels.get(id);}
  $.Localize = key => key;
  $.DispatchEvent = (event, panel, text) => {if (event === 'DOTAShowTextTooltip') tooltips.push(text);};
  const metadata = {spellbringer_reveal: {cost: 30, cooldown: 15, radius: 900, duration: 15}};
  const state = {mana: 0, max_mana: 200, regen: 2.5, costs: {spellbringer_reveal: 0}};
  const ctx = vm.createContext({$, Players: {GetLocalPlayer: () => 0},
    CustomNetTables: {GetTableValue: table => table === 'spellbringer_meta' ? metadata : state, SubscribeNetTableListener() {}},
    GameEvents: {Subscribe() {}, SendEventClientSide: (_, data) => errors.push(data)},
    GameUI: {SetMouseCallback() {}}});
  vm.runInContext(fs.readFileSync('content/panorama/scripts/custom_game/spellbringer.js', 'utf8'), ctx);
  assert.equal(ctx.SpellDefinition('spellbringer_reveal').cost, 0);
  ctx.CastSpell('spellbringer_reveal');
  assert.equal(ctx.targetingSpell, 'spellbringer_reveal');
  assert.equal(errors.length, 0);
  ctx.ShowTooltip('spellbringer_reveal');
  assert.match(tooltips[0], /enfos_spellbringer_mana: 0</);
  assert.equal(metadata.spellbringer_reveal.cost, 30);
  ctx.CancelSpellTarget();delete state.costs;
  ctx.CastSpell('spellbringer_reveal');
  assert.equal(errors.length, 1);
});
