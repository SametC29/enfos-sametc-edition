-- Match-owned team bonuses coexist with hero abilities/items; the native engine
-- owns property stacking and caps. No direct HP/Mana grant, particle or thinker.
modifier_enfos_team_boons = class({})
local M = modifier_enfos_team_boons
local Stats = require("boons/hero_effects")
function M:IsHidden() return true end
function M:IsPurgable() return false end
function M:RemoveOnDeath() return false end
function M:AllowIllusionDuplicate() return false end
function M:ReadValues(data)
    self.values = {}
    for _, stat in ipairs(Stats) do self.values[stat.key] = tonumber(data and data[stat.key]) or 0 end
end
function M:OnCreated(kv)
    self:ReadValues(IsServer() and kv or nil)
    if IsServer() then self:SetHasCustomTransmitterData(true) end
end
function M:OnRefresh(kv)
    if not IsServer() then return end
    self:ReadValues(kv)
    self:SendBuffRefreshToClients()
end
function M:AddCustomTransmitterData() return self.values or {} end
function M:HandleCustomTransmitterData(data) self:ReadValues(data) end
function M:Value(key) return self.values and self.values[key] or 0 end
function M:Matches(values)
    for _, stat in ipairs(Stats) do if self:Value(stat.key) ~= values[stat.key] then return false end end
    return true
end
function M:DeclareFunctions()
    local properties, seen = {}, {}
    for _, stat in ipairs(Stats) do
        if stat.property and not seen[stat.property] then
            properties[#properties + 1] = stat.property
            seen[stat.property] = true
        end
    end
    return properties
end
function M:GetModifierAttackSpeedBonus_Constant() return self:Value("attack_speed") end
function M:GetModifierPhysicalArmorBonus() return self:Value("armor") end
function M:GetModifierMagicalResistanceBonus() return self:Value("magic_resistance") end
function M:GetModifierStatusResistanceStacking() return self:Value("status_resistance") end
function M:GetModifierMoveSpeedBonus_Constant() return self:Value("move_speed") end
function M:GetModifierHealthBonus() return self:Value("health") end
function M:GetModifierExtraHealthPercentage() return self:Value("health_percent") end
function M:GetModifierHealAmplify_PercentageTarget() return self:Value("heal_amp") end
function M:GetModifierHPRegenAmplify_Percentage() return self:Value("regen_amp") end
function M:GetModifierTotalDamageOutgoing_Percentage(params)
    if not IsServer() or not params then return 0 end
    local pve, boss = self:Value("pve_damage") + self:Value("pact_pve_damage"), self:Value("boss_damage")
    local magic, execution = self:Value("ability_magic"), self:Value("execution_damage")
    local rhythm = self:Value("rhythm_damage")
    if pve == 0 and boss == 0 and magic == 0 and execution == 0 and rhythm == 0 then return 0 end
    local parent, target = self:GetParent(), params.target
    if not parent or parent:IsNull() or not target or target:IsNull() then return 0 end
    if target:GetTeamNumber() == parent:GetTeamNumber() then return 0 end
    local bonus = 0
    if rhythm ~= 0 then
        local window = parent:FindModifierByName("modifier_enfos_battle_rhythm")
        if window and not window:IsNull() and window:GetRemainingTime() > 0 then bonus = rhythm end
    end
    -- Arcane Knowledge promises magical ability damage, not item damage or
    -- physical/pure spells. Its target scope is broader than the PvE Boons.
    if magic ~= 0 and params.damage_type == DAMAGE_TYPE_MAGICAL then
        local ability = params.inflictor
        if ability and not ability:IsNull() and not ability:IsItem() and ability:GetCaster() == parent then
            bonus = bonus + magic
        end
    end
    if target:IsBuilding()
        or target:IsCourier() or target:IsIllusion() or target:GetPlayerOwnerID() >= 0
        or target:IsControllableByAnyPlayer() then return bonus end
    -- Wave Bosses are native hero entities. A Boss summon is still a normal
    -- creep; current player ownership/control overrides any stale wave tags.
    local isBoss = target.isBoss == true
    if not isBoss and not target:IsCreep() then return bonus end
    bonus = bonus + pve + (isBoss and boss or 0)
    -- Normal-wave children inherit wave identity. Future Reinforcements do
    -- too, so waveNumber alone must not classify them as hostile wave creeps.
    local wave = target.waveNumber
    if execution ~= 0 and not isBoss and type(wave) == "number" and wave > 0 and wave % 1 == 0
        and (target.defendingTeam == DOTA_TEAM_GOODGUYS or target.defendingTeam == DOTA_TEAM_BADGUYS)
        and not target.is_spellbringer_summon and not target.is_allied_reinforcement then
        local health, maximum = target:GetHealth(), target:GetMaxHealth()
        if maximum > 0 and health > 0 and health * 100 < maximum * self:Value("execution_threshold") then
            bonus = bonus + execution
        end
    end
    -- One native percentage component; no recursive damage or manual mitigation.
    return bonus
end
