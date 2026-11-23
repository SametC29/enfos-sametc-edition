import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseKV} from '../lib/kv.mjs';
import {getAbilityValues} from '../lib/ability_values.mjs';
import {isVerifiedNativeAbility} from '../lib/native_hero_abilities.mjs';
const abilities=parseKV(fs.readFileSync('game/scripts/npc/npc_abilities_custom.txt','utf8')).DOTAAbilities;
const hero=parseKV(fs.readFileSync('game/scripts/npc/npc_heroes_custom.txt','utf8')).DOTAHeroes.npc_dota_hero_winter_wyvern;
const snapshot=JSON.parse(fs.readFileSync('docs/audit/WINTER_WYVERN_NATIVE_SOURCE_2026-11-23.json','utf8'));
const plain=v=>JSON.parse(JSON.stringify(v));
const run=lua=>{const r=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{input:lua,encoding:'utf8'});assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(r.stderr,'');return r.stdout};

test('Winter Wyvern preserves four current native spells and replaces only the incompatible Edda rank-grant path',()=>{
 const archive=fs.readFileSync('docs/audit/sources/winter_wyvern_native_hero_6989.txt');assert.equal(crypto.createHash('sha256').update(archive).digest('hex'),snapshot.archiveSha256);assert.equal(hero.HeroID,snapshot.fields.HeroID);assert.equal(hero.Role,'Support');
 for(const[i,n]of ['arctic_burn','splinter_blast','cold_embrace','winters_curse','eldwurms_edda'].entries()){
  const id='enfos_ww_'+n,a=abilities[id];assert.equal(hero['Ability'+(i+1)],id);assert.equal(a.MaxLevel,'10');assert.equal(a.RequiredLevel,i===3?'5':'1');assert.equal(a.LevelsBetweenUpgrades,i===3?'5':'1');
  if(i<4){assert.equal(a.BaseClass,'winter_wyvern_'+n);assert.ok(isVerifiedNativeAbility(id,a));assert.equal(a.AbilityBehavior,snapshot.definitions['winter_wyvern_'+n].AbilityBehavior);assert.equal(a.ScriptFile,undefined)}
 }
 for(const slot of [...Array.from({length:12},(_,i)=>i+6),19,25])assert.equal(hero['Ability'+slot],'generic_hidden');
 const q=abilities.enfos_ww_arctic_burn;assert.equal(q.HasScepterUpgrade,'1');
 for(const k of ['max_attacks','tick_rate','damage_duration','mana_cost_scepter','movement_scepter','tree_destruction_radius','attack_point'])assert.deepEqual(plain(q.AbilityValues[k]),snapshot.definitions.winter_wyvern_arctic_burn.AbilityValues[k],k);
 const w=abilities.enfos_ww_splinter_blast;assert.equal(w.AbilityUnitTargetTeam,snapshot.definitions.winter_wyvern_splinter_blast.AbilityUnitTargetTeam);assert.equal(w.AbilityUnitTargetType,snapshot.definitions.winter_wyvern_splinter_blast.AbilityUnitTargetType);
 for(const k of ['projectile_speed','projectile_max_time','split_radius','secondary_projectile_speed','slow_duration','stun_duration'])assert.deepEqual(plain(w.AbilityValues[k]),snapshot.definitions.winter_wyvern_splinter_blast.AbilityValues[k],k);
 const e=abilities.enfos_ww_cold_embrace;assert.equal(e.HasShardUpgrade,'1');
 for(const k of ['duration','tick_interval','shard_cooldown_reduction','shard_splinter_range','damage_buff_pct','damage_buff_duration','can_target_buildings'])assert.deepEqual(plain(e.AbilityValues[k]),snapshot.definitions.winter_wyvern_cold_embrace.AbilityValues[k],k);
 const r=abilities.enfos_ww_winters_curse;assert.equal(r.HasScepterUpgrade,undefined);assert.equal(r.AbilityUnitTargetType,snapshot.definitions.winter_wyvern_winters_curse.AbilityUnitTargetType);
 for(const k of ['duration','max_duration','bonus_duration_per_hero','bonus_duration_per_creep','damage_reduction','radius','transfer_on_death','transfer_duration_pct'])assert.deepEqual(plain(r.AbilityValues[k]),snapshot.definitions.winter_wyvern_winters_curse.AbilityValues[k],k);
 const d=abilities.enfos_ww_eldwurms_edda;assert.equal(d.BaseClass,'ability_lua');assert.equal(d.ScriptFile,'abilities/heroes/winter_wyvern/d');assert.equal(d.Innate,undefined);assert.equal(d.IsBreakable,'0');assert.equal(d.AbilityBehavior,'DOTA_ABILITY_BEHAVIOR_PASSIVE');
 assert.equal(getAbilityValues(d).base_intellect_pct.split(/\s+/).length,10);assert.equal(getAbilityValues(d).base_intellect_pct.split(/\s+/).at(-1),'25');
 assert.match(snapshot.localizationEvidence,/current and maximum level of a basic ability by one/);
 assert.deepEqual(Object.keys(snapshot.definitions.winter_wyvern_eldwurms_edda.AbilityValues),['tooltip_seconds','tooltip_int_pct']);
 const source=fs.readFileSync('game/scripts/vscripts/abilities/heroes/winter_wyvern/d.lua','utf8');assert.doesNotMatch(source,/CreateItem|AddExperience|SetAbilityPoints|SetBaseIntellect|SetMaxLevel|GetIntellect\(/);
});

test('Edda knowledge replicates only a server base-intellect percentage, refreshes ranks/tomes and owns one bounded lifecycle',()=>{
 assert.match(run(`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
local server=true
function IsServer() return server end
MODIFIER_PROPERTY_STATS_INTELLECT_BONUS=18
require('abilities/heroes/winter_wyvern/d')
local M=modifier_enfos_ww_eldwurms_edda
local reads,sends,calcs=0,0,0
local hero={base=100,name='npc_dota_hero_winter_wyvern'}
function hero:IsNull() return self.invalid==true end
function hero:IsRealHero() return true end
function hero:IsIllusion() return self.illusion==true end
function hero:GetUnitName() return self.name end
function hero:GetBaseIntellect() assert(server,'server-only API');reads=reads+1;return self.base end
function hero:GetIntellect() error('total Intellect would recurse') end
function hero:CalculateStatBonus() assert(server);calcs=calcs+1 end
local a={level=1}
function a:IsNull() return self.invalid==true end
function a:GetCaster() return hero end
function a:GetAbilityName() return 'enfos_ww_eldwurms_edda' end
function a:GetLevel() return self.level end
function a:GetSpecialValueFor(k) assert(k=='base_intellect_pct');return self.level==1 and 2 or 25 end
local function create()
 local m=setmetatable({starts=0},M)
 function m:IsNull() return self.destroyed==true end
 function m:GetParent() return hero end
 function m:GetAbility() return a end
 function m:SetHasCustomTransmitterData(v) assert(server and v) end
 function m:SendBuffRefreshToClients() assert(server);sends=sends+1 end
 function m:StartIntervalThink(v) assert(server and v==0.5);self.starts=self.starts+1 end
 function m:Destroy() self.destroyed=true;self:OnDestroy() end
 m:OnCreated();return m
end
local m=create()
assert(m.starts==1 and m:GetModifierBonusStats_Intellect()==2 and sends==1)
assert(m:RemoveOnDeath()==false and m:IsPurgable()==false and m:AllowIllusionDuplicate()==false)
local initialSends=sends
for i=1,10 do m:OnRefresh();m:OnIntervalThink() end
assert(m.starts==1 and sends==initialSends,'unchanged values must not create timers or network refreshes')
a.level=10
function hero:FindModifierByName(name) assert(name=='modifier_enfos_ww_eldwurms_edda');return m end
enfos_ww_eldwurms_edda.OnUpgrade(a)
assert(m:GetModifierBonusStats_Intellect()==25 and m.starts==1)
hero.base=160;m:OnIntervalThink()
assert(m:GetModifierBonusStats_Intellect()==40,'base-intellect tome/level changes are read live')
hero.dead=true;hero.broken=true;m:OnIntervalThink()
assert(m:GetModifierBonusStats_Intellect()==40,'knowledge persists through death and Break')
server=false
local beforeReads,beforeSends,beforeCalcs=reads,sends,calcs
local client=setmetatable({GetAbility=function()return a end,GetParent=function()error('client getter needs no parent API')end},M)
client:OnCreated();client:HandleCustomTransmitterData(m:AddCustomTransmitterData())
assert(client:GetModifierBonusStats_Intellect()==40)
client:OnIntervalThink();client:OnRefresh();enfos_ww_eldwurms_edda.OnUpgrade(a)
assert(reads==beforeReads and sends==beforeSends and calcs==beforeCalcs,'client must use replicated data only')
client:OnDestroy();assert(client:GetModifierBonusStats_Intellect()==0)
server=true
a.invalid=true;assert(m:GetModifierBonusStats_Intellect()==0)
m:OnIntervalThink();assert(m.destroyed and m.bonus==0)
a.invalid=false;hero.illusion=true
local illusion=create();assert(illusion.destroyed and illusion.starts==0)
hero.illusion=false;hero.name='npc_dota_hero_lina'
local foreign=create();assert(foreign.destroyed and foreign.starts==0)
hero.name='npc_dota_hero_winter_wyvern';a.level=0
local untrained=create();assert(untrained.destroyed and untrained.starts==0)
a.level=10;hero.invalid=true
local removed=create();assert(removed.destroyed and removed.starts==0)
print('PASS Edda knowledge lifecycle')
`),/PASS Edda knowledge lifecycle/);
});

test('Winter Wyvern follows native active/consumed upgrades and suppresses generic healing/ultimate effects',()=>{
 assert.match(run(`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t) t.__index=t;return t end
function LinkLuaModifier() end
function IsServer() return true end
local manager=require('heroes/aghanim_manager')
local hero={owned=true,stored=true}
function hero:GetUnitName() return 'npc_dota_hero_winter_wyvern' end
function hero:FindAbilityByName(name)
 assert(name=='enfos_ww_winters_curse','no native Edda or legacy innate grant')
 if self.owned then return {IsNull=function()return false end} end
end
function hero:HasScepter() return self.scepter==true end
function hero:HasItemInInventory() return self.stored end
function hero:HasModifier(name)return self.shard and name=='modifier_item_aghanims_shard_permanent_buff' or self.blessing and name=='modifier_item_ultimate_scepter_consumed' or false end
manager:UpdateHeroAghanimState(hero,'Support')
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
hero.scepter,hero.shard=true,true
assert(manager:HasScepter(hero) and manager:HasShard(hero))
hero.scepter,hero.blessing=false,true
assert(manager:HasScepter(hero))
hero.blessing,hero.shard,hero.stored=false,false,false
assert(not manager:HasScepter(hero) and not manager:HasShard(hero))
local m={GetParent=function()return hero end,role='Support'}
assert(modifier_enfos_scepter_upgrade.IsHidden(m))
assert(modifier_enfos_scepter_upgrade.GetModifierSpellAmplify_Percentage(m,{})==0)
assert(modifier_enfos_scepter_upgrade.GetModifierPercentageCooldown(m,{})==0)
assert(modifier_enfos_shard_upgrade.IsHidden(m))
assert(modifier_enfos_shard_upgrade.GetModifierHealAmplify_PercentageSource(m)==0)
hero.owned=false
assert(modifier_enfos_shard_upgrade.GetModifierHealAmplify_PercentageSource(m)==25)
print('PASS Winter Wyvern native upgrades')
`),/PASS Winter Wyvern native upgrades/);
});

test('Winter Wyvern localizes ten-rank knowledge, physical protection and correct item owners in all locales',()=>{
 for(const locale of ['english','turkish','russian','schinese']){
  const{Tokens:t}=JSON.parse(fs.readFileSync('localization/'+locale+'.json','utf8'));
  for(const n of ['arctic_burn','splinter_blast','cold_embrace','winters_curse','eldwurms_edda']){assert.ok(t['DOTA_Tooltip_Ability_enfos_ww_'+n]);assert.ok(t['DOTA_Tooltip_Ability_enfos_ww_'+n+'_Description'])}
  assert.ok(t.DOTA_Tooltip_Ability_enfos_ww_arctic_burn_scepter_description);assert.ok(t.DOTA_Tooltip_Ability_enfos_ww_cold_embrace_shard_description);
 }
 const t=JSON.parse(fs.readFileSync('localization/english.json','utf8')).Tokens;
 assert.match(t.DOTA_Tooltip_Ability_enfos_ww_eldwurms_edda_Description,/Does not grant an item or extra ability ranks/);assert.match(t.DOTA_Tooltip_Ability_enfos_ww_eldwurms_edda_Description,/base Intelligence/);
});
