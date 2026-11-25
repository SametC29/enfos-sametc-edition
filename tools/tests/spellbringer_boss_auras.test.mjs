import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    input:`
package.path='game/scripts/vscripts/?.lua;'..package.path
function class(t)t.__index=t;return t end
function LinkLuaModifier()end;function IsServer()return true end
function Vector(x,y,z)return {x=x,y=y,z=z}end
-- Current documented server masks; BASIC contains CREEP+COURIER, not HERO.
DOTA_UNIT_TARGET_HERO=1;DOTA_UNIT_TARGET_CREEP=2;DOTA_UNIT_TARGET_BASIC=18
DOTA_UNIT_TARGET_BUILDING=4;DOTA_UNIT_TARGET_OTHER=32
DOTA_UNIT_TARGET_TEAM_FRIENDLY=1;DOTA_TEAM_NEUTRALS=4
DOTA_DAMAGE_FLAG_REFLECTION=16;DOTA_DAMAGE_FLAG_NO_SPELL_AMPLIFICATION=1024
DAMAGE_TYPE_PHYSICAL=1
bit={band=function(a,b)
 local out,p=0,1;while a>0 and b>0 do
  if a%2==1 and b%2==1 then out=out+p end;a=math.floor(a/2);b=math.floor(b/2);p=p*2
 end;return out
end}
function EmitGlobalSound()end
local spawned,damage={},{}
function CreateUnitByName(name,pos,_,_,_,team)
 local index=#spawned+1;local unit={name=name,team=team,modifiers={}}
 function unit:IsNull()return false end
 function unit:IsAlive()return true end
 function unit:GetTeamNumber()return self.team end
 function unit:entindex()return index end
 function unit:SetMinimumGoldBounty(n)assert(n==0)end
 function unit:SetMaximumGoldBounty(n)assert(n==0)end
 function unit:SetDeathXP(n)assert(n==0)end
 function unit:AddNewModifier(_,_,id,kv)self.modifiers[id]=kv;return {}end
 function unit:EmitSound()end
 spawned[#spawned+1]=unit;return unit
end
function ApplyDamage(args)damage[#damage+1]=args end
local S=require('spellbringer/spellbringer_service')
local D=require('waves/wave_definitions')
local function source(kind,team)
 local prefix='spellbringer_'..kind
 local cast=kind=='war_standard' and S.CastWarStandard or S.CastThornIdol
 assert(cast(S,team==2 and 3 or 2,team,S.ABILITY_DEFS[prefix],Vector(team==2 and 7500 or -7500,0,136)))
 local unit=spawned[#spawned];local modifier='modifier_'..prefix..'_aura'
 assert(unit.modifiers[modifier] and unit.defendingTeam==team and unit.is_spellbringer_summon)
 local aura=setmetatable({GetParent=function()return unit end},_G[modifier])
 return aura,unit
end
local function target(kind,team,defendingTeam,boss,name,hp)
 return {kind=kind,defendingTeam=defendingTeam,isBoss=boss,
  IsNull=function()return false end,GetTeamNumber=function()return team end,
  GetUnitName=function()return name or 'fixture'end,GetMaxHealth=function()return hp or 1000 end}
end
-- Model only the documented classification/team gate plus real Lua reject.
-- This is not an actual native aura simulation or rendering certification.
local function eligible(aura,unit)
 return bit.band(aura:GetAuraSearchType(),unit.kind)~=0
  and aura:GetAuraSearchTeam()==DOTA_UNIT_TARGET_TEAM_FRIENDLY
  and unit:GetTeamNumber()==aura:GetParent():GetTeamNumber()
  and not aura:GetAuraEntityReject(unit)
end
`+body+`\nprint('BOSS_AURA_CONTRACT_PASS')\n`,encoding:'utf8'});
  assert.equal(result.status,0,result.stdout+result.stderr);
  assert.equal(result.stderr,'',result.stdout+result.stderr);
  assert.ok(result.stdout.includes('BOSS_AURA_CONTRACT_PASS'),result.stdout);
}

for(const kind of ['war_standard','thorn_idol']) {
  test(`${kind} can reach all12 registered native hero Boss classifications`,()=>lua(`
local aura=source('${kind}',3);local count=0
for _,hero in pairs(D.BOSS_HEROES)do
 assert(eligible(aura,target(DOTA_UNIT_TARGET_HERO,4,3,true,hero)),hero..' excluded by aura type')
 count=count+1
end
assert(count==12 and aura:GetAuraRadius()==800)
`));
  test(`${kind} retains ordinary creeps and excludes players, opposite arena and untagged neutrals`,()=>lua(`
local aura=source('${kind}',3)
assert(eligible(aura,target(DOTA_UNIT_TARGET_CREEP,4,3,false)))
assert(not eligible(aura,target(DOTA_UNIT_TARGET_HERO,2,nil,false)))
assert(not eligible(aura,target(DOTA_UNIT_TARGET_HERO,3,nil,false)))
assert(not eligible(aura,target(DOTA_UNIT_TARGET_HERO,4,2,true)))
assert(not eligible(aura,target(DOTA_UNIT_TARGET_CREEP,4,nil,false)))
assert(not eligible(aura,target(DOTA_UNIT_TARGET_BUILDING,4,3,false)))
`));
}

for(const [pilot,team,hp] of [['sven',2,5000],['drow_ranger',3,1500],['lina',3,1000],['omniknight',2,10000]]) {
  test(`${pilot} NPC callback fixture keeps support values and its HP-relative reflect cap`,()=>lua(`
local boss=target(DOTA_UNIT_TARGET_HERO,4,${team},true,'npc_dota_hero_${pilot}',${hp})
assert(eligible(source('war_standard',${team}),boss) and eligible(source('thorn_idol',${team}),boss))
local standard=setmetatable({},modifier_spellbringer_war_standard_buff)
assert(standard:GetModifierBaseDamageOutgoing_Percentage()==25 and standard:GetModifierMoveSpeedBonus_Constant()==40)
local attacker=target(DOTA_UNIT_TARGET_HERO,${team},nil,false)
local reflect=setmetatable({GetParent=function()return boss end},modifier_spellbringer_thorn_idol_buff)
reflect:OnTakeDamage({unit=boss,attacker=attacker,damage=100,damage_flags=0})
assert(#damage==1 and damage[1].damage==25 and damage[1].victim==attacker and damage[1].attacker==boss)
reflect:OnTakeDamage({unit=boss,attacker=attacker,damage=100000,damage_flags=0})
assert(#damage==2 and damage[2].damage==${hp/4},'Existing25%-maxHP per-hit cap')
reflect:OnTakeDamage({unit=boss,attacker=attacker,damage=100,damage_flags=DOTA_DAMAGE_FLAG_REFLECTION})
assert(#damage==2,'Reflected damage cannot recurse')
`));
}
