local Shard = {}
local pulseName = "enfos_necro_death_pulse"
local providerName = "necrolyte_death_pulse"
local shardName = "necrolyte_death_seeker"
local modifierName = "modifier_enfos_necro_death_pulse_provider"
local Trace = require("lib/hero_trace")

local function valid(entity)
    return entity and not entity:IsNull()
end

function Shard.OwnsKit(hero)
    return hero and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_necrolyte"
        and hero.FindAbilityByName and valid(hero:FindAbilityByName(pulseName))
end

function Shard.Reconcile(hero, hasShard)
    if not IsServer() or not Shard.OwnsKit(hero) or not hero:IsRealHero() or hero:IsIllusion() then return end

    local pulse = hero:FindAbilityByName(pulseName)
    local seeker = hero:FindAbilityByName(shardName)
    if not valid(seeker) and hasShard then seeker = hero:AddAbility(shardName) end
    if not valid(seeker) then return end

    local provider = hero:FindAbilityByName(providerName)
    local trained = pulse:GetLevel() > 0
    if hasShard and trained and not valid(provider) then provider = hero:AddAbility(providerName) end
    local ready = false
    if valid(provider) then
        local nativeRank = math.min(pulse:GetLevel(), 4)
        if provider:GetLevel() ~= nativeRank then provider:SetLevel(nativeRank) end
        if not provider:IsHidden() then provider:SetHidden(true) end
        if provider:IsActivated() then provider:SetActivated(false) end
        if hasShard and trained then
            local bridge = hero:FindModifierByName(modifierName)
            if not valid(bridge) then bridge = hero:AddNewModifier(hero, pulse, modifierName, {}) end
            ready = valid(bridge)
        end
    end

    if ready and seeker:GetLevel() ~= 1 then seeker:SetLevel(1) end
    if seeker:IsHidden() == ready or seeker:IsActivated() ~= ready then
        seeker:SetHidden(not ready)
        seeker:SetActivated(ready)
        Trace:Log("NECROPHOS", "Q", "death_seeker_ready=%s pulse_rank=%d", tostring(ready), pulse:GetLevel())
    end
end

modifier_enfos_necro_death_pulse_provider = class({})
local Provider = modifier_enfos_necro_death_pulse_provider
local pulseSpecials = {AbilityDamage = true, heal = true, area_of_effect = true, projectile_speed = true}

function Provider:IsHidden() return true end
function Provider:IsPurgable() return false end
function Provider:RemoveOnDeath() return false end
function Provider:DeclareFunctions()
    return {MODIFIER_PROPERTY_OVERRIDE_ABILITY_SPECIAL, MODIFIER_PROPERTY_OVERRIDE_ABILITY_SPECIAL_VALUE}
end

function Provider:GetModifierOverrideAbilitySpecial(params)
    local ability = params and params.ability
    local pulse = self:GetAbility()
    if params and params.ability_special_value == "AbilityDamage" and not IsServer() then return 0 end
    return valid(pulse) and pulse:GetLevel() > 0 and valid(ability)
        and ability:GetCaster() == self:GetParent() and ability:GetAbilityName() == providerName
        and pulseSpecials[params.ability_special_value] and 1 or 0
end

function Provider:GetModifierOverrideAbilitySpecialValue(params)
    if self:GetModifierOverrideAbilitySpecial(params) == 0 then return 0 end
    local pulse = self:GetAbility()
    local key = params.ability_special_value
    if key == "AbilityDamage" then return pulse:GetAbilityDamage() end
    return pulse:GetSpecialValueFor(key)
end

if LinkLuaModifier then
    LinkLuaModifier(modifierName, "abilities/heroes/necrolyte/shard", LUA_MODIFIER_MOTION_NONE)
end

return Shard
