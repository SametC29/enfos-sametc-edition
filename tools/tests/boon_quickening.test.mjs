import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
local freshBoonFixture=require('tests/lib/boon_fixture')
function class(t) t.__index=t;return t end
local server=true
function IsServer() return server end
LUA_MODIFIER_MOTION_NONE=0;MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT=33
MODIFIER_PROPERTY_PHYSICAL_ARMOR_BONUS=76;MODIFIER_PROPERTY_MAGICAL_RESISTANCE_BONUS=84
MODIFIER_PROPERTY_STATUS_RESISTANCE_STACKING=69;MODIFIER_PROPERTY_MOVESPEED_BONUS_CONSTANT=16
MODIFIER_PROPERTY_HEALTH_BONUS=95;MODIFIER_PROPERTY_HEAL_AMPLIFY_PERCENTAGE_TARGET=51
MODIFIER_PROPERTY_HP_REGEN_AMPLIFY_PERCENTAGE=52;MODIFIER_PROPERTY_HEAL_AMPLIFY_PERCENTAGE_SOURCE=50
MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE=46
MODIFIER_PROPERTY_EXTRA_HEALTH_PERCENTAGE=101
DAMAGE_TYPE_PHYSICAL=1;DAMAGE_TYPE_MAGICAL=2;DAMAGE_TYPE_PURE=4
local links={}
function LinkLuaModifier(name,path) links[name]=path end
require('lib/log');Log.Info=function() end;Log.Warn=function() end
DOTA_GAMERULES_STATE_POST_GAME=11;DOTA_TEAM_GOODGUYS=2;DOTA_TEAM_BADGUYS=3
local now=100
GameRules={State_Get=function() return 10 end,GetGameTime=function() return now end}
local selected,units={},{}
local additions,refreshes,removals=0,0,0
local NAME='modifier_enfos_team_boons'
local RHYTHM='modifier_enfos_battle_rhythm'
local function hero(id,name,team)
 local h={id=id,name=name,team=team or 2,health=77,mana=44,points=4,modifiers={}}
 function h:IsNull() return self.null or false end
 function h:IsRealHero() return not self.creep end
 function h:IsIllusion() return self.illusion or false end
 function h:IsClone() return self.clone or false end
 function h:IsTempestDouble() return self.double or false end
 function h:IsCourier() return false end
 function h:GetPlayerID() return self.id end
 function h:GetTeamNumber() return self.team end
 function h:GetUnitName() return self.name end
 function h:FindModifierByName(name) return self.modifiers[name] end
 function h:RemoveModifierByName(name) removals=removals+1;self.modifiers[name]=nil end
 function h:AddNewModifier(caster,ability,name,kv)
  assert(caster==self and ability==nil and (name==NAME or name==RHYTHM),'match Boon must not take over a hero ability')
  if self.failAdd or (name==RHYTHM and self.failRhythm) then return nil end
  local cls
  if name==NAME then require('boons/hero_modifier');cls=modifier_enfos_team_boons
  else require('boons/battle_rhythm_modifier');cls=modifier_enfos_battle_rhythm end
  local m=self.modifiers[name]
  if m then
   refreshes=refreshes+1
   if kv.duration then m.expiresAt=now+kv.duration end
   m:OnRefresh(kv);return m
  end
  additions=additions+1
  m=setmetatable({parent=self,expiresAt=kv.duration and now+kv.duration,
   IsNull=function() return false end,GetParent=function(self) return self.parent end,
   GetRemainingTime=function(self) return self.expiresAt and self.expiresAt-now or -1 end,
   SetHasCustomTransmitterData=function(self,on) self.transmitting=on end,
   SendBuffRefreshToClients=function(self) self.transmitted=self:AddCustomTransmitterData() end},cls)
  self.modifiers[name]=m;m:OnCreated(kv);return m
 end
 function h:SetHealth() error('Boon refresh must not heal') end
 function h:SetMana() error('Boon refresh must not refill mana') end
 return h
end
for id,name in ipairs({'npc_dota_hero_sven','npc_dota_hero_lina','npc_dota_hero_dazzle','npc_dota_hero_sniper','npc_dota_hero_lich'}) do
 selected[id-1]=hero(id-1,name,id==5 and 3 or 2)
end
PlayerResource={IsValidPlayerID=function(_,id) return type(id)=='number' and id>=0 and id<=4 end,
 GetTeam=function(_,id) return id==4 and 3 or 2 end,
 GetSelectedHeroEntity=function(_,id) return selected[id] end}
CustomNetTables={SetTableValue=function() end}
CustomGameEventManager={RegisterListener=function() end}
local B=require('boons/boon_manager');B:Init()
local function bonus(h) local m=h:FindModifierByName(NAME);return m and m:GetModifierAttackSpeedBonus_Constant() or 0 end
local function damageTarget(options)
 local t=options or {}
 function t:IsNull() return self.null or false end
 function t:GetTeamNumber() return self.team or 4 end
 function t:IsCreep() return not self.hero and not self.building and not self.other end
 function t:IsBuilding() return self.building or false end
 function t:IsCourier() return self.courier or false end
 function t:IsIllusion() return self.illusion or false end
 function t:GetPlayerOwnerID() return self.owner or -1 end
 function t:IsControllableByAnyPlayer() return self.controlled or false end
 function t:GetHealth() return self.health or 100 end
 function t:GetMaxHealth() return self.maxHealth or 100 end
 return t
end
local function damageAbility(caster,options)
 local a=options or {}
 function a:IsNull() return self.null or false end
 function a:IsItem() return self.item or false end
 function a:GetCaster() return caster end
 return a
end
local function damageBonus(h,target,extra)
 local m=h:FindModifierByName(NAME)
 if not m or not m.GetModifierTotalDamageOutgoing_Percentage then return 0 end
 local params=extra or {};params.target=target
 return m:GetModifierTotalDamageOutgoing_Percentage(params)
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('QUICKENING_PASS')\n", encoding: 'utf8'
  });
  assert.equal(r.status, 0, r.stdout + r.stderr); assert.equal(r.stderr, '', r.stdout + r.stderr);
  assert.match(r.stdout, /QUICKENING_PASS/);
}

test('Quickening grants 25/50/75 native attack speed to four selected pilot heroes and no opponent', () => lua(`
local snapshot=require('waves/balance_config').Snapshot('normal',4,1)
assert(type(snapshot.boonHeroVersion)=='string' and snapshot.boonHeroVersion==B.HERO_EFFECTS_VERSION)
for rank=1,3 do
 assert(B:ApplyBoon(2,'quickening',5*rank))
 for id=0,3 do
  assert(bonus(selected[id])==25*rank,'selected '..selected[id].name..' must receive the authored rank bonus')
  assert(selected[id].health==77 and selected[id].mana==44 and selected[id].points==4)
 end
 assert(bonus(selected[4])==0)
end
assert(not B:ApplyBoon(2,'quickening',20) and B:GetStackCount(2,'quickening')==3)
assert(additions==4 and refreshes==8,'one modifier per selected hero; later ranks refresh it')
`));

test('same-match initialization leaves four pilot modifiers, resources and the original timed window untouched', () => lua(`
for _,id in ipairs({'quickening','vitality','blood_pact','battle_rhythm'}) do assert(B:ApplyBoon(2,id,20)) end
assert(B:OnWaveStarted(21))
local stat,window={},{}
for id=0,3 do
 stat[id]=selected[id]:FindModifierByName(NAME);window[id]=selected[id]:FindModifierByName(RHYTHM)
 selected[id].modifiers.other_item_modifier={}
end
local a,r,d=additions,refreshes,removals;now=105
for i=1,10 do B:Init() end
assert(additions==a and refreshes==r and removals==d,'Init must not touch native modifiers')
assert(B.rhythmStartedAt==100 and B.rhythmWave==21 and #B.teamHistory[2]==4)
for id=0,3 do
 local h=selected[id]
 assert(h:FindModifierByName(NAME)==stat[id] and h:FindModifierByName(RHYTHM)==window[id])
 assert(bonus(h)==25 and stat[id]:GetModifierHealthBonus()==250 and stat[id]:GetModifierExtraHealthPercentage()==-20)
 assert(window[id]:GetRemainingTime()==10 and h.health==77 and h.mana==44 and h.points==4)
 assert(h.modifiers.other_item_modifier)
end
assert(not selected[4]:FindModifierByName(NAME) and not selected[4]:FindModifierByName(RHYTHM))
`));

test('late hero spawn restores the existing Boon through the real spawn handler without a second grant', () => lua(`
local delayed=selected[0];selected[0]=nil
assert(B:ApplyBoon(2,'quickening',5));assert(bonus(delayed)==0)
for _,module in ipairs({'map/hero_spawns','heroes/hero_power','heroes/innates','heroes/match_levels','heroes/health','tools/hero_test_room'}) do
 package.loaded[module]={ConfigureHero=function() end,Apply=function() end,
  InitializeStartingAbilityPoints=function() end,OnSpawn=function() end}
end
selected[0]=delayed;units[10]=delayed
function EntIndexToHScript(id) return units[id] end
require('enfos_sametc');EnfosSametC.playerHeroes={}
for n=1,16 do EnfosSametC:OnNPCSpawned({entindex=10}) end
assert(bonus(delayed)==25 and additions==4 and B:GetStackCount(2,'quickening')==1)
assert(#B.teamHistory[2]==1 and EnfosSametC.playerHeroes[0]==delayed)
assert(not delayed:FindModifierByName(NAME):RemoveOnDeath())
`));

test('only selected real player heroes receive the Boon; a fresh fixture removes only the Boon modifier', () => lua(`
assert(type(B.RefreshHero)=='function','Boon manager needs an authoritative hero refresh path')
assert(B:ApplyBoon(2,'quickening',5))
for _,flag in ipairs({'null','creep','illusion','clone','double','isBoss'}) do
 local h=hero(0,'npc_dota_hero_sven');h[flag]=true
 assert(not B:RefreshHero(h) and bonus(h)==0,flag..' must not receive the team hero Boon')
end
local unselected=hero(0,'npc_dota_hero_sven');assert(not B:RefreshHero(unselected))
assert(not B:RefreshHero(hero(-1,'npc_dota_hero_sven')))
local h=selected[0];h.modifiers.other_item_modifier={}
freshBoonFixture(B);assert(bonus(h)==0 and h.modifiers.other_item_modifier~=nil)
assert(removals==4 and next(B.teamHistory[2])==nil)
`));

test('a failed native attachment can recover on a later hero refresh without new stacks or history', () => lua(`
assert(type(B.RefreshHero)=='function')
selected[0].failAdd=true
assert(B:ApplyBoon(2,'quickening',5));assert(bonus(selected[0])==0)
selected[0].failAdd=false;assert(B:RefreshHero(selected[0]))
assert(bonus(selected[0])==25 and B:GetStackCount(2,'quickening')==1 and #B.teamHistory[2]==1)
assert(not B:RefreshHero(selected[0]))
`));

test('native attack-speed property uses transmitted authoritative data on the client', () => lua(`
assert(B:ApplyBoon(2,'quickening',5))
local m=selected[0]:FindModifierByName(NAME);assert(m and m.transmitting)
assert(m:DeclareFunctions()[1]==MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT)
assert(not m:IsPurgable() and not m:AllowIllusionDuplicate())
assert(B:ApplyBoon(2,'quickening',10))
assert(m.transmitted and m.transmitted.attack_speed==50)
server=false
local client=setmetatable({},modifier_enfos_team_boons);client:OnCreated({attack_speed=999})
assert(client:GetModifierAttackSpeedBonus_Constant()==0,'client cannot take creation KV as authority')
client:HandleCustomTransmitterData(m.transmitted)
assert(client:GetModifierAttackSpeedBonus_Constant()==50)
client:OnRefresh({attack_speed=999});assert(client:GetModifierAttackSpeedBonus_Constant()==50)
`));

test('all 56 authored roster names use the same selected-player attachment path without skill changes', () => lua(`
assert(type(B.RefreshHero)=='function')
assert(B:ApplyBoon(2,'quickening',5))
local count=0
for _,entry in ipairs(require('heroes/roster')) do
 local h=hero(0,entry.id);selected[0]=h
 assert(B:RefreshHero(h) and bonus(h)==25,entry.id)
 assert(h.health==77 and h.mana==44 and h.points==4)
 count=count+1
end
assert(count==56)
`));

for (const [id, getter, amount] of [
  ['reinforced_armor', 'GetModifierPhysicalArmorBonus', 5],
  ['arcane_protection', 'GetModifierMagicalResistanceBonus', 15],
  ['resilience', 'GetModifierStatusResistanceStacking', 25],
  ['swift_response', 'GetModifierMoveSpeedBonus_Constant', 30]
]) test(`${id} grants its authored three ranks to selected heroes without another boon or opponent benefit`, () => lua(`
for rank=1,3 do
 assert(B:ApplyBoon(2,'${id}',rank*5))
 for player=0,3 do
  local m=selected[player]:FindModifierByName(NAME)
  local value=m and m.${getter} and m:${getter}() or 0
  assert(value==${amount}*rank,'${id} must contribute its exact authored property at each rank')
  assert(m:GetModifierAttackSpeedBonus_Constant()==0,'a different Boon is not required')
  assert(selected[player].health==77 and selected[player].mana==44 and selected[player].points==4)
 end
 assert(not selected[4]:FindModifierByName(NAME),'opponent must remain untouched')
end
assert(not B:ApplyBoon(2,'${id}',20))
assert(additions==4 and refreshes==8)
freshBoonFixture(B)
for player=0,3 do assert(not selected[player]:FindModifierByName(NAME),'reset without Quickening must remove the stat modifier') end
assert(removals==4)
`));

test('five stat Boons coexist in one modifier, replicate all values, restore late heroes and reset together', () => lua(`
for _,id in ipairs({'quickening','reinforced_armor','arcane_protection','resilience','swift_response'}) do
 assert(B:ApplyBoon(2,id,5));assert(B:ApplyBoon(2,id,10))
end
local m=selected[0]:FindModifierByName(NAME)
assert(m:GetModifierAttackSpeedBonus_Constant()==50 and m:GetModifierPhysicalArmorBonus()==10)
assert(m:GetModifierMagicalResistanceBonus()==30 and m:GetModifierStatusResistanceStacking()==50)
assert(m:GetModifierMoveSpeedBonus_Constant()==60 and additions==4)
local declared={}
for _,property in ipairs(m:DeclareFunctions()) do declared[property]=true end
for _,property in ipairs({33,76,84,69,16}) do assert(declared[property],'all native stat properties must be registered') end
local restored=hero(0,'npc_dota_hero_sven');selected[0]=restored
assert(B:RefreshHero(restored));local restoredModifier=restored:FindModifierByName(NAME)
assert(restoredModifier:GetModifierPhysicalArmorBonus()==10 and restoredModifier:GetModifierMoveSpeedBonus_Constant()==60)
server=false
local client=setmetatable({},modifier_enfos_team_boons);client:OnCreated({armor=999,move_speed=999})
assert(client:GetModifierPhysicalArmorBonus()==0)
client:HandleCustomTransmitterData(m:AddCustomTransmitterData())
assert(client:GetModifierAttackSpeedBonus_Constant()==50 and client:GetModifierPhysicalArmorBonus()==10)
assert(client:GetModifierMagicalResistanceBonus()==30 and client:GetModifierStatusResistanceStacking()==50)
assert(client:GetModifierMoveSpeedBonus_Constant()==60)
server=true;freshBoonFixture(B)
assert(not restored:FindModifierByName(NAME) and removals==4)
`));

test('Vitality contributes 250/500/750 maximum-health bonus without explicit healing or duplicate spawn grants', () => lua(`
for rank=1,3 do
 assert(B:ApplyBoon(2,'vitality',rank*5))
 for id=0,3 do
  local m=selected[id]:FindModifierByName(NAME)
  assert(m and m.GetModifierHealthBonus and m:GetModifierHealthBonus()==250*rank,'Vitality native health property is missing')
  assert(selected[id].health==77 and selected[id].mana==44 and selected[id].points==4,'no manual heal/resource/point write')
 end
end
assert(not B:ApplyBoon(2,'vitality',20) and not selected[4]:FindModifierByName(NAME))
local m=selected[0]:FindModifierByName(NAME);local previous=refreshes
for n=1,16 do assert(not B:RefreshHero(selected[0])) end
assert(refreshes==previous and m:GetModifierHealthBonus()==750)
assert(B:ApplyBoon(2,'quickening',25))
assert(m:GetModifierHealthBonus()==750 and m:GetModifierAttackSpeedBonus_Constant()==25)
freshBoonFixture(B);assert(not selected[0]:FindModifierByName(NAME))
`));

test('Field Medicine supplies one native incoming-heal coefficient and one regeneration coefficient at each rank', () => lua(`
for rank=1,3 do
 assert(B:ApplyBoon(2,'field_medicine',rank*5))
 for id=0,3 do
  local m=selected[id]:FindModifierByName(NAME)
  assert(m and m.GetModifierHealAmplify_PercentageTarget,'Field Medicine needs a native incoming-heal property')
  assert(m:GetModifierHealAmplify_PercentageTarget()==20*rank)
  assert(m:GetModifierHPRegenAmplify_Percentage()==20*rank)
  local declared={};for _,property in ipairs(m:DeclareFunctions()) do declared[property]=true end
  assert(declared[51] and declared[52] and not declared[50],'no additional outgoing coefficient')
  assert(selected[id].health==77 and selected[id].mana==44 and selected[id].points==4)
 end
end
assert(additions==4 and refreshes==8 and not B:ApplyBoon(2,'field_medicine',20))
assert(not selected[4]:FindModifierByName(NAME))
freshBoonFixture(B);assert(removals==4)
`));

test('health and restoration fields coexist, restore late selected heroes and reach client properties', () => lua(`
assert(B:ApplyBoon(2,'vitality',5));assert(B:ApplyBoon(2,'field_medicine',10))
local h=hero(0,'npc_dota_hero_dazzle');selected[0]=h
assert(B:RefreshHero(h));local m=h:FindModifierByName(NAME)
assert(m:GetModifierHealthBonus()==250 and m:GetModifierHealAmplify_PercentageTarget()==20 and m:GetModifierHPRegenAmplify_Percentage()==20)
server=false
local client=setmetatable({},modifier_enfos_team_boons);client:OnCreated({health=999,heal_amp=999,regen_amp=999})
assert(client:GetModifierHealthBonus()==0 and client:GetModifierHealAmplify_PercentageTarget()==0)
client:HandleCustomTransmitterData(m:AddCustomTransmitterData())
assert(client:GetModifierHealthBonus()==250 and client:GetModifierHealAmplify_PercentageTarget()==20 and client:GetModifierHPRegenAmplify_Percentage()==20)
server=true
assert(h.health==77 and h.mana==44 and h.points==4)
`));

for (const [id, amount, boss] of [['war_training', 10, false], ['boss_slayers', 25, true]])
test(`${id} supplies its authored three ranks on eligible PvE targets without another boon`, () => lua(`
local target=damageTarget({hero=${boss},isBoss=${boss}})
for rank=1,3 do
 assert(B:ApplyBoon(2,'${id}',rank*5))
 for player=0,3 do
  assert(damageBonus(selected[player],target)==${amount}*rank,'${id} has no authored damage component')
  assert(selected[player].health==77 and selected[player].mana==44 and selected[player].points==4)
 end
 assert(damageBonus(selected[4],target)==0)
end
assert(not B:ApplyBoon(2,'${id}',20) and additions==4 and refreshes==8)
freshBoonFixture(B);assert(removals==4 and damageBonus(selected[0],target)==0)
`));

test('War Training covers PvE creeps and native hero Bosses; Boss Slayers excludes normal and Boss-summoned creeps', () => lua(`
assert(B:ApplyBoon(2,'boss_slayers',5))
local normal=damageTarget({defendingTeam=2,waveNumber=1})
local boss=damageTarget({hero=true,isBoss=true,defendingTeam=2,waveNumber=5})
local summon=damageTarget({}) -- Native Boss summons need not carry wave tags.
assert(damageBonus(selected[0],normal)==0 and damageBonus(selected[0],summon)==0)
assert(damageBonus(selected[0],boss)==25,'native Boss is a hero entity, not a basic creep')
assert(B:ApplyBoon(2,'war_training',10))
assert(damageBonus(selected[0],normal)==10 and damageBonus(selected[0],summon)==10)
assert(damageBonus(selected[0],boss)==35,'eligible Boon contributions share one native percentage property')
local m=selected[0]:FindModifierByName(NAME);local count=0
for _,property in ipairs(m:DeclareFunctions()) do
 if property==MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE then count=count+1 end
end
assert(count==1,'shared damage property must be declared exactly once')
`));

test('PvE damage excludes player heroes, player-owned or controlled creatures, allies, illusions, structures and stale targets', () => lua(`
assert(B:ApplyBoon(2,'war_training',5));assert(B:ApplyBoon(2,'boss_slayers',10))
for _,options in ipairs({{hero=true,team=3},{owner=0},{controlled=true},{team=2},
 {illusion=true},{building=true},{courier=true},{other=true},{null=true},
 {hero=true,isBoss=true,owner=0},{isBoss=true,controlled=true}}) do
 assert(damageBonus(selected[0],damageTarget(options))==0,'ineligible target received PvE damage')
end
assert(damageBonus(selected[0],nil)==0)
local m=selected[0]:FindModifierByName(NAME)
assert(m:GetModifierTotalDamageOutgoing_Percentage(nil)==0)
local converted=damageTarget({defendingTeam=2,waveNumber=1})
assert(damageBonus(selected[0],converted)==10)
converted.owner=0;assert(damageBonus(selected[0],converted)==0,'stale wave tags cannot override current player ownership')
converted.owner=nil;converted.controlled=true;assert(damageBonus(selected[0],converted)==0)
server=false
assert(damageBonus(selected[0],damageTarget({}))==0,'client must not evaluate server-owned target classifications')
`));

test('PvE native damage component is independent of attack/spell type and never emits a second damage event', () => lua(`
function ApplyDamage() error('Boon must not recursively emit damage') end
assert(B:ApplyBoon(2,'war_training',5));assert(B:ApplyBoon(2,'boss_slayers',10))
local target=damageTarget({isBoss=true,hero=true})
for _,params in ipairs({{damage_type=1},{damage_type=2,inflictor={}},{damage_type=4,inflictor={}}}) do
 assert(damageBonus(selected[0],target,params)==35)
end
`));

test('damage bonuses coexist with health/stat Boons, restore a late selected hero and transmit only authoritative fields', () => lua(`
for _,id in ipairs({'war_training','boss_slayers','vitality','quickening'}) do assert(B:ApplyBoon(2,id,5)) end
local h=hero(0,'npc_dota_hero_lina');selected[0]=h;assert(B:RefreshHero(h))
local m=h:FindModifierByName(NAME)
assert(damageBonus(h,damageTarget({isBoss=true,hero=true}))==35)
assert(m:GetModifierHealthBonus()==250 and m:GetModifierAttackSpeedBonus_Constant()==25)
local previous=refreshes;for n=1,16 do assert(not B:RefreshHero(h)) end;assert(refreshes==previous)
server=false
local client=setmetatable({},modifier_enfos_team_boons);client:OnCreated({pve_damage=999,boss_damage=999})
assert(client:Value('pve_damage')==0 and client:Value('boss_damage')==0)
client:HandleCustomTransmitterData(m:AddCustomTransmitterData())
assert(client:Value('pve_damage')==10 and client:Value('boss_damage')==25 and client:GetModifierHealthBonus()==250)
`));

test('Arcane Knowledge contributes 12/24/36 to each selected hero own magical abilities without another Boon', () => lua(`
local target=damageTarget({})
for rank=1,3 do
 assert(B:ApplyBoon(2,'arcane_knowledge',rank*5))
 for player=0,3 do
  assert(damageBonus(selected[player],target,{damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(selected[player])})==12*rank,
   'Arcane Knowledge has no authored magical ability component')
 end
 assert(damageBonus(selected[4],target,{damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(selected[4])})==0)
end
assert(not B:ApplyBoon(2,'arcane_knowledge',20) and additions==4 and refreshes==8)
freshBoonFixture(B);assert(removals==4)
`));

test('Arcane Knowledge distinguishes magical ability damage from attacks, items, foreign or stale abilities and nonmagical spells', () => lua(`
assert(B:ApplyBoon(2,'arcane_knowledge',5))
local h=selected[0];local a=damageAbility(h);local target=damageTarget({})
for _,params in ipairs({{}, {damage_type=DAMAGE_TYPE_MAGICAL},
 {damage_type=DAMAGE_TYPE_PHYSICAL,inflictor=a},{damage_type=DAMAGE_TYPE_PURE,inflictor=a},
 {damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(h,{item=true})},
 {damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(h,{null=true})},
 {damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(selected[1])}}) do
 assert(damageBonus(h,target,params)==0,'ineligible damage source received Arcane Knowledge')
end
for _,options in ipairs({{},{hero=true,isBoss=true},{hero=true,team=3,owner=4},{owner=4},{illusion=true}}) do
 assert(damageBonus(h,damageTarget(options),{damage_type=DAMAGE_TYPE_MAGICAL,inflictor=a})==12,
  'Arcane Knowledge is not restricted to PvE targets')
end
assert(damageBonus(h,damageTarget({team=2}),{damage_type=DAMAGE_TYPE_MAGICAL,inflictor=a})==0)
assert(damageBonus(h,nil,{damage_type=DAMAGE_TYPE_MAGICAL,inflictor=a})==0)
`));

test('Execution Training grants 30/60/90 only below the authored nonstacking 35 percent threshold', () => lua(`
local target=damageTarget({waveNumber=1,defendingTeam=2,health=34})
for rank=1,3 do
 assert(B:ApplyBoon(2,'execution_training',rank*5))
 for player=0,3 do
  assert(damageBonus(selected[player],target)==30*rank,'Execution Training has no low-health normal-wave component')
  target.health=35;assert(damageBonus(selected[player],target)==0,'threshold must remain35 at every rank')
  target.health=34
 end
 assert(damageBonus(selected[4],target)==0)
end
assert(not B:ApplyBoon(2,'execution_training',20) and additions==4 and refreshes==8)
freshBoonFixture(B);assert(removals==4)
`));

test('Execution Training reads current health precisely without rounding or retaining a former low-health state', () => lua(`
assert(B:ApplyBoon(2,'execution_training',5))
local target=damageTarget({waveNumber=1,defendingTeam=3,health=349,maxHealth=1000})
assert(damageBonus(selected[0],target)==30)
target.health=350;assert(damageBonus(selected[0],target)==0)
target.health=351;assert(damageBonus(selected[0],target)==0)
target.health=340;assert(damageBonus(selected[0],target)==30)
target.health=0;assert(damageBonus(selected[0],target)==0)
target.health=1;target.maxHealth=3;assert(damageBonus(selected[0],target)==30)
target.health=7;target.maxHealth=20;assert(damageBonus(selected[0],target)==0)
target.maxHealth=0;assert(damageBonus(selected[0],target)==0)
`));

test('Execution Training covers normal-wave children but excludes Bosses, unrelated neutrals, reinforcements and Spellbringer summons', () => lua(`
assert(B:ApplyBoon(2,'execution_training',5))
local child=damageTarget({waveNumber=9,defendingTeam=2,is_wave_child=true,enfosNoReward=true,health=10})
assert(damageBonus(selected[0],child)==30,'normal-wave children retain their source-wave identity despite no reward')
for _,options in ipairs({{}, {waveNumber=1}, {defendingTeam=2}, {waveNumber=0,defendingTeam=2},
 {waveNumber=1.5,defendingTeam=2},{waveNumber='1',defendingTeam=2},{waveNumber=1,defendingTeam=4},
 {waveNumber=5,defendingTeam=2,isBoss=true,hero=true},
 {waveNumber=1,defendingTeam=2,is_spellbringer_summon=true},
 {waveNumber=1,defendingTeam=2,is_allied_reinforcement=true},
 {waveNumber=1,defendingTeam=2,is_wave_child=true,is_allied_reinforcement=true},
 {waveNumber=1,defendingTeam=2,owner=0},{waveNumber=1,defendingTeam=2,controlled=true},
 {waveNumber=1,defendingTeam=2,hero=true,team=3}}) do
 options.health=10
 assert(damageBonus(selected[0],damageTarget(options))==0,'non-normal-wave target received execution damage')
end
`));

test('Execution threshold comes from the definition, does not multiply by rank and reaches its authoritative client field', () => lua(`
assert(B.LOOKUP.execution_training.healthThresholdPercent==35,'existing35 percent promise needs an authored data field')
B.LOOKUP.execution_training.healthThresholdPercent=40
assert(B:ApplyBoon(2,'execution_training',5));assert(B:ApplyBoon(2,'execution_training',10))
local target=damageTarget({waveNumber=1,defendingTeam=2,health=39})
assert(damageBonus(selected[0],target)==60)
target.health=40;assert(damageBonus(selected[0],target)==0)
local m=selected[0]:FindModifierByName(NAME)
assert(m:AddCustomTransmitterData().execution_threshold==40)
local seen={};for _,property in ipairs(m:DeclareFunctions()) do
 assert(not seen[property],'native properties must remain unique');seen[property]=true
end
assert(seen[MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE])
`));

test('all four damage Boons contribute only their eligible components without a second damage event', () => lua(`
function ApplyDamage() error('Boon damage must remain one native property, not a recursive hit') end
for _,id in ipairs({'war_training','boss_slayers','arcane_knowledge','execution_training'}) do assert(B:ApplyBoon(2,id,5)) end
local h=selected[0];local spell={damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(h)}
local normal=damageTarget({waveNumber=1,defendingTeam=2,health=34})
local boss=damageTarget({waveNumber=5,defendingTeam=2,health=10,isBoss=true,hero=true})
assert(damageBonus(h,normal,spell)==52 and damageBonus(h,normal)==40)
normal.health=35;assert(damageBonus(h,normal,spell)==22 and damageBonus(h,normal)==10)
assert(damageBonus(h,boss,spell)==47 and damageBonus(h,boss)==35)
assert(damageBonus(h,damageTarget({hero=true,team=3,owner=4}),spell)==12)
normal.health=34
for _,kind in ipairs({DAMAGE_TYPE_PHYSICAL,DAMAGE_TYPE_PURE}) do
 assert(damageBonus(h,normal,{damage_type=kind,inflictor=damageAbility(h)})==40)
end
assert(damageBonus(h,normal,{damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(h,{item=true})})==40)
`));

test('Arcane and Execution restore late selected heroes idempotently, coexist with health and replicate only server values', () => lua(`
for _,id in ipairs({'arcane_knowledge','execution_training','vitality'}) do assert(B:ApplyBoon(2,id,5)) end
local h=hero(0,'npc_dota_hero_lina');selected[0]=h;assert(B:RefreshHero(h))
local m=h:FindModifierByName(NAME);local target=damageTarget({waveNumber=1,defendingTeam=2,health=10})
assert(damageBonus(h,target,{damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(h)})==42)
assert(m:GetModifierHealthBonus()==250 and h.health==77 and h.mana==44 and h.points==4)
local previous=refreshes;for n=1,16 do assert(not B:RefreshHero(h)) end;assert(refreshes==previous)
server=false
local client=setmetatable({},modifier_enfos_team_boons)
client:OnCreated({ability_magic=999,execution_damage=999,execution_threshold=999})
assert(client:Value('ability_magic')==0 and client:Value('execution_damage')==0 and client:Value('execution_threshold')==0)
client:HandleCustomTransmitterData(m:AddCustomTransmitterData())
assert(client:Value('ability_magic')==12 and client:Value('execution_damage')==30 and client:Value('execution_threshold')==35)
assert(client:GetModifierHealthBonus()==250 and client:GetModifierTotalDamageOutgoing_Percentage({target=target})==0)
`));

test('Battle Rhythm adds its authored damage and a native timed movement modifier for selected heroes during the wave opening', () => lua(`
assert(type(B.OnWaveStarted)=='function','Battle Rhythm needs the authoritative wave-start hook')
assert(B:ApplyBoon(2,'battle_rhythm',5))
assert(not selected[0]:FindModifierByName(RHYTHM) and damageBonus(selected[0],damageTarget({}))==0)
assert(B:OnWaveStarted(6))
for id=0,3 do
 local m=selected[id]:FindModifierByName(RHYTHM)
 assert(m and m:GetRemainingTime()==15 and m:GetModifierMoveSpeedBonus_Constant()==40)
 assert(m:DeclareFunctions()[1]==MODIFIER_PROPERTY_MOVESPEED_BONUS_CONSTANT)
 assert(not m:IsPurgable() and not m:RemoveOnDeath() and not m:AllowIllusionDuplicate())
 assert(damageBonus(selected[id],damageTarget({}))==35)
 assert(damageBonus(selected[id],damageTarget({hero=true,team=3,owner=4}),{damage_type=DAMAGE_TYPE_PURE})==35)
 assert(selected[id].health==77 and selected[id].mana==44 and selected[id].points==4)
end
assert(links[RHYTHM]=='boons/battle_rhythm_modifier')
assert(not selected[4]:FindModifierByName(RHYTHM) and not B:ApplyBoon(2,'battle_rhythm',10))
`));

test('mid-window acquisition and repeated refresh share the original deadline instead of granting another 15 seconds', () => lua(`
assert(type(B.OnWaveStarted)=='function');assert(B:OnWaveStarted(6))
now=105;assert(B:ApplyBoon(2,'battle_rhythm',5))
local m=selected[0]:FindModifierByName(RHYTHM);assert(m and m:GetRemainingTime()==10 and m.expiresAt==115)
local previous=refreshes
now=106
for n=1,16 do assert(not B:RefreshHero(selected[0])) end
assert(not B:OnWaveStarted(6) and not B:OnWaveStarted(5))
assert(refreshes==previous and m.expiresAt==115 and m:GetRemainingTime()==9)
assert(#B.teamHistory[2]==1 and B:GetStackCount(2,'battle_rhythm')==1)
`));

test('expired Battle Rhythm cannot contribute damage or renew itself; a later wave opens a new window', () => lua(`
assert(type(B.OnWaveStarted)=='function');assert(B:OnWaveStarted(6))
now=116;assert(B:ApplyBoon(2,'battle_rhythm',5))
assert(not selected[0]:FindModifierByName(RHYTHM) and damageBonus(selected[0],damageTarget({}))==0)
assert(B:OnWaveStarted(7));local m=selected[0]:FindModifierByName(RHYTHM)
assert(m:GetRemainingTime()==15)
now=130.9;assert(damageBonus(selected[0],damageTarget({}))==35)
now=131;assert(m:GetRemainingTime()==0 and damageBonus(selected[0],damageTarget({}))==0)
assert(B:RefreshHero(selected[0]) and not selected[0]:FindModifierByName(RHYTHM))
assert(not B:OnWaveStarted(7) and not selected[0]:FindModifierByName(RHYTHM))
`));

test('forward wave transition refreshes the one native window while duplicate starts and paused game time do not extend it', () => lua(`
assert(type(B.OnWaveStarted)=='function');assert(B:ApplyBoon(2,'battle_rhythm',5));assert(B:OnWaveStarted(6))
local m=selected[0]:FindModifierByName(RHYTHM)
for n=1,16 do B:RefreshHero(selected[0]) end -- The game clock has not advanced, as during a pause.
assert(m:GetRemainingTime()==15 and additions==8 and refreshes==0)
now=110;assert(B:OnWaveStarted(7))
assert(selected[0]:FindModifierByName(RHYTHM)==m and m:GetWave()==7 and m.expiresAt==125)
assert(additions==8 and refreshes==4,'one timed modifier per hero; only its forward window refreshes')
assert(not B:OnWaveStarted(7) and m.expiresAt==125)
`));

test('late selected hero restore receives only remaining Battle Rhythm time without new history or resource grants', () => lua(`
assert(type(B.OnWaveStarted)=='function');assert(B:ApplyBoon(2,'battle_rhythm',5));assert(B:OnWaveStarted(6))
now=108
local h=hero(0,'npc_dota_hero_lina');selected[0]=h
assert(B:RefreshHero(h));local m=h:FindModifierByName(RHYTHM)
assert(m and m:GetRemainingTime()==7 and m.expiresAt==115 and damageBonus(h,damageTarget({}))==35)
local previous=refreshes;for n=1,16 do assert(not B:RefreshHero(h)) end
assert(refreshes==previous and #B.teamHistory[2]==1)
assert(h.health==77 and h.mana==44 and h.points==4)
`));

test('Battle Rhythm damage shares the existing percentage component and leaves Swift Response as a separate flat movement contribution', () => lua(`
assert(type(B.OnWaveStarted)=='function')
for _,id in ipairs({'war_training','boss_slayers','arcane_knowledge','execution_training','swift_response','battle_rhythm'}) do
 assert(B:ApplyBoon(2,id,5))
end
assert(B:OnWaveStarted(6))
local h=selected[0];local spell={damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(h)}
assert(damageBonus(h,damageTarget({waveNumber=6,defendingTeam=2,health=10}),spell)==87)
assert(damageBonus(h,damageTarget({isBoss=true,hero=true}),spell)==82)
assert(damageBonus(h,damageTarget({hero=true,team=3,owner=4}),spell)==47)
assert(damageBonus(h,damageTarget({team=2}),spell)==0)
assert(h:FindModifierByName(NAME):GetModifierMoveSpeedBonus_Constant()==30)
assert(h:FindModifierByName(RHYTHM):GetModifierMoveSpeedBonus_Constant()==40)
assert(not modifier_enfos_battle_rhythm.GetModifierTotalDamageOutgoing_Percentage,'no second native damage multiplier')
`));

test('match end and fresh fixtures remove owned Battle Rhythm windows without touching unrelated modifiers', () => lua(`
assert(type(B.OnWaveStarted)=='function');assert(B:ApplyBoon(2,'battle_rhythm',5));assert(B:OnWaveStarted(6))
selected[0].modifiers.other_item_modifier={}
B:EndMatch()
assert(not selected[0]:FindModifierByName(RHYTHM) and selected[0].modifiers.other_item_modifier)
assert(damageBonus(selected[0],damageTarget({}))==0 and not B:OnWaveStarted(7))
local previous=removals;B:EndMatch();assert(removals==previous)
freshBoonFixture(B);assert(not selected[0]:FindModifierByName(NAME) and not B.rhythmWave and not B.rhythmStartedAt)
assert(B:ApplyBoon(2,'battle_rhythm',5));assert(not selected[0]:FindModifierByName(RHYTHM))
assert(B:OnWaveStarted(1));assert(selected[0]:FindModifierByName(RHYTHM))
freshBoonFixture(B);assert(not selected[0]:FindModifierByName(RHYTHM) and selected[0].modifiers.other_item_modifier)
`));

test('Battle Rhythm native attachment failure retries only the remaining window and its movement data is server authoritative', () => lua(`
assert(type(B.OnWaveStarted)=='function');assert(B:ApplyBoon(2,'battle_rhythm',5))
selected[0].failRhythm=true;assert(B:OnWaveStarted(6))
assert(not selected[0]:FindModifierByName(RHYTHM) and damageBonus(selected[0],damageTarget({}))==0)
now=102;selected[0].failRhythm=false;assert(B:RefreshHero(selected[0]))
local m=selected[0]:FindModifierByName(RHYTHM);assert(m:GetRemainingTime()==13 and #B.teamHistory[2]==1)
server=false
local client=setmetatable({},modifier_enfos_battle_rhythm);client:OnCreated({move_speed=999})
assert(client:GetModifierMoveSpeedBonus_Constant()==0)
client:HandleCustomTransmitterData(m:AddCustomTransmitterData())
assert(client:GetModifierMoveSpeedBonus_Constant()==40)
client:OnRefresh({move_speed=999});assert(client:GetModifierMoveSpeedBonus_Constant()==40)
`));

test('Blood Pact grants both authored reward and health penalty together once, after its existing offer gate', () => lua(`
for _,entry in ipairs(B:GetAvailableCandidates(2,19)) do assert(entry.def.id~='blood_pact') end
local available=false
for _,entry in ipairs(B:GetAvailableCandidates(2,20)) do if entry.def.id=='blood_pact' then available=true end end
assert(available and B:ApplyBoon(2,'blood_pact',20))
for id=0,3 do
 local h=selected[id];local m=h:FindModifierByName(NAME)
 assert(m and m.GetModifierExtraHealthPercentage,'Blood Pact needs the native percentage health-cost property')
 assert(m:GetModifierExtraHealthPercentage()==-20 and m:GetModifierHealthBonus()==0)
 assert(damageBonus(h,damageTarget({}))==30 and damageBonus(h,damageTarget({hero=true,isBoss=true}))==30)
 assert(h.health==77 and h.mana==44 and h.points==4,'no manual resource or skill-point write')
end
assert(not selected[4]:FindModifierByName(NAME) and not B:ApplyBoon(2,'blood_pact',25))
assert(additions==4 and refreshes==0 and #B.teamHistory[2]==1)
freshBoonFixture(B);assert(removals==4 and not selected[0]:FindModifierByName(NAME))
`));

test('Blood Pact keeps its health cost on beneficiaries while restricting damage to the existing PvE targets', () => lua(`
assert(B:ApplyBoon(2,'blood_pact',20));local h=selected[0];local m=h:FindModifierByName(NAME)
assert(m and m.GetModifierExtraHealthPercentage and m:GetModifierExtraHealthPercentage()==-20)
for _,options in ipairs({{},{hero=true,isBoss=true},{defendingTeam=2,waveNumber=3},{is_wave_child=true}}) do
 for _,kind in ipairs({DAMAGE_TYPE_PHYSICAL,DAMAGE_TYPE_MAGICAL,DAMAGE_TYPE_PURE}) do
  assert(damageBonus(h,damageTarget(options),{damage_type=kind})==30)
 end
end
for _,options in ipairs({{team=2},{hero=true,team=3,owner=4},{owner=0},{controlled=true},
 {illusion=true},{building=true},{courier=true},{other=true},{null=true}}) do
 assert(damageBonus(h,damageTarget(options))==0,'PvP/controlled or otherwise ineligible target gained Pact damage')
end
assert(damageBonus(h,nil)==0 and m:GetModifierExtraHealthPercentage()==-20,'ineligible damage must not waive the health cost')
`));

test('Blood Pact reads named definition fields with negative API polarity, including a health-cost-only definition', () => lua(`
B.LOOKUP.blood_pact.damageBonus=17;B.LOOKUP.blood_pact.hpPenalty=9
assert(B:ApplyBoon(2,'blood_pact',20));local m=selected[0]:FindModifierByName(NAME)
assert(m and m.GetModifierExtraHealthPercentage and m:GetModifierExtraHealthPercentage()==-9)
assert(damageBonus(selected[0],damageTarget({}))==17,'damageBonus field must not fall back to absent bonus')
freshBoonFixture(B);B.LOOKUP.blood_pact.damageBonus=0;B.LOOKUP.blood_pact.hpPenalty=27
assert(B:ApplyBoon(2,'blood_pact',20));m=selected[0]:FindModifierByName(NAME)
assert(m and m:GetModifierExtraHealthPercentage()==-27 and damageBonus(selected[0],damageTarget({}))==0)
freshBoonFixture(B);assert(not selected[0]:FindModifierByName(NAME),'negative-only properties must remain active/resettable')
`));

test('Blood Pact shares one damage component and coexists with flat health, other Boons and a timed wave window', () => lua(`
function ApplyDamage() error('no recursive Pact hit or health-cost damage event') end
for _,id in ipairs({'blood_pact','war_training','boss_slayers','arcane_knowledge','execution_training','battle_rhythm','vitality'}) do
 assert(B:ApplyBoon(2,id,20))
end
assert(B:OnWaveStarted(21))
local h=selected[0];local m=h:FindModifierByName(NAME)
assert(m and m.GetModifierExtraHealthPercentage and m:GetModifierExtraHealthPercentage()==-20 and m:GetModifierHealthBonus()==250)
local spell={damage_type=DAMAGE_TYPE_MAGICAL,inflictor=damageAbility(h)}
assert(damageBonus(h,damageTarget({waveNumber=21,defendingTeam=2,health=10}),spell)==117)
assert(damageBonus(h,damageTarget({isBoss=true,hero=true}),spell)==112)
assert(damageBonus(h,damageTarget({hero=true,team=3,owner=4}),spell)==47)
local declared={};for _,property in ipairs(m:DeclareFunctions()) do
 assert(not declared[property]);declared[property]=true
end
assert(declared[MODIFIER_PROPERTY_EXTRA_HEALTH_PERCENTAGE] and declared[MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE])
assert(h.health==77 and h.mana==44 and h.points==4)
`));

test('Blood Pact restores both sides on late selected heroes, retries a failed attachment and transmits authoritative values without repeated cost', () => lua(`
selected[0].failAdd=true;assert(B:ApplyBoon(2,'blood_pact',20))
assert(not selected[0]:FindModifierByName(NAME) and damageBonus(selected[0],damageTarget({}))==0)
selected[0].failAdd=false;assert(B:RefreshHero(selected[0]))
local h=hero(0,'npc_dota_hero_dazzle');selected[0]=h;assert(B:RefreshHero(h))
local m=h:FindModifierByName(NAME)
assert(m and m.GetModifierExtraHealthPercentage and m:GetModifierExtraHealthPercentage()==-20 and damageBonus(h,damageTarget({}))==30)
local previous=refreshes;for n=1,16 do assert(not B:RefreshHero(h)) end;assert(refreshes==previous)
assert(B:ApplyBoon(2,'quickening',25));assert(m:GetModifierExtraHealthPercentage()==-20)
assert(#B.teamHistory[2]==2 and B:GetStackCount(2,'blood_pact')==1)
server=false
local client=setmetatable({},modifier_enfos_team_boons);client:OnCreated({health_percent=-99,pact_pve_damage=999})
assert(client:GetModifierExtraHealthPercentage()==0 and client:Value('pact_pve_damage')==0)
client:HandleCustomTransmitterData(m:AddCustomTransmitterData())
assert(client:GetModifierExtraHealthPercentage()==-20 and client:Value('pact_pve_damage')==30)
assert(h.health==77 and h.mana==44 and h.points==4)
`));
