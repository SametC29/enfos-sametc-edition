-- Native Dauntless retains hero outnumbering. This modifier adds only wave creeps.
local Helpers = require("abilities/shared/pve_helpers")
local Integration = {}
local modifierName = "modifier_enfos_mars_dauntless_creeps"

if LinkLuaModifier then
    LinkLuaModifier(modifierName, "abilities/heroes/mars/integration", LUA_MODIFIER_MOTION_NONE)
end

function Integration.Restore(hero)
    if not IsServer() or not hero or hero:IsNull() or not hero:IsRealHero()
        or hero:IsIllusion() or hero:GetUnitName() ~= "npc_dota_hero_mars" then return false end
    local ability = hero:FindAbilityByName("enfos_mars_dauntless")
    if not ability or ability:IsNull() or ability:GetLevel() < 1 then return false end
    local existing = hero:FindModifierByName(modifierName)
    if existing and not existing:IsNull() then
        if existing:GetAbility() == ability then return true end
        existing:Destroy()
    end
    local modifier = hero:AddNewModifier(hero, ability, modifierName, {})
    return modifier and not modifier:IsNull() or false
end

modifier_enfos_mars_dauntless_creeps = class({})
local Modifier = modifier_enfos_mars_dauntless_creeps
function Modifier:IsHidden() return self:GetStackCount() == 0 end
function Modifier:IsPurgable() return false end
function Modifier:RemoveOnDeath() return false end
function Modifier:GetTexture() return "mars_bulwark" end
function Modifier:DeclareFunctions() return {MODIFIER_PROPERTY_HP_REGEN_AMPLIFY_PERCENTAGE} end

local function source(modifier)
    local hero, ability = modifier:GetParent(), modifier:GetAbility()
    if not hero or hero:IsNull() or hero:IsIllusion()
        or not ability or ability:IsNull() or ability:GetLevel() < 1 then return end
    return hero, ability
end

function Modifier:OnCreated()
    if not IsServer() then return end
    self:StartIntervalThink(0.5)
    self:OnIntervalThink()
end

function Modifier:OnIntervalThink()
    if not IsServer() then return end
    local hero, ability = source(self)
    if not hero then
        self:Destroy()
        return
    end
    if not hero:IsAlive() or hero:PassivesDisabled() then
        self:SetStackCount(0)
        return
    end
    local team, position = hero:GetTeamNumber(), hero:GetAbsOrigin()
    local radius = ability:GetSpecialValueFor("radius")
    local cap = ability:GetSpecialValueFor("creep_count_cap")
    local allies = FindUnitsInRadius(team, position, nil, radius, DOTA_UNIT_TARGET_TEAM_FRIENDLY,
        DOTA_UNIT_TARGET_HERO, DOTA_UNIT_TARGET_FLAG_NONE, FIND_ANY_ORDER, false) or {}
    -- Include Mars even if the native query omits an out-of-game caster.
    local alliedHeroes = 1
    for _, ally in ipairs(allies) do
        if ally and not ally:IsNull() and ally ~= hero and ally:IsAlive()
            and ally:IsRealHero() and not ally:IsIllusion() then alliedHeroes = alliedHeroes + 1 end
    end
    local ownership = require("waves/creep_ai")
    local count = 0
    for _, unit in ipairs(Helpers.enemies(hero, position, radius, DOTA_UNIT_TARGET_FLAG_MAGIC_IMMUNE_ENEMIES)) do
        if unit and not unit:IsNull() and unit:IsAlive() and not unit:IsHero()
            and not unit:IsIllusion() and not Helpers.is_boss(unit) and unit.defendingTeam == team
            and not ownership:IsPlayerControlled(unit, team) then
            count = count + 1
            if count >= alliedHeroes + cap then break end
        end
    end
    self:SetStackCount(math.max(0, math.min(cap, count - alliedHeroes)))
end

function Modifier:GetModifierHPRegenAmplify_Percentage()
    local hero, ability = source(self)
    if not hero or not hero:IsAlive() or hero:PassivesDisabled() then return 0 end
    return self:GetStackCount() * ability:GetSpecialValueFor("creep_regen_amp")
end

function Modifier:OnStackCountChanged()
    if not IsServer() then return end
    local hero = self:GetParent()
    if hero and not hero:IsNull() then hero:CalculateStatBonus(true) end
end

return Integration
