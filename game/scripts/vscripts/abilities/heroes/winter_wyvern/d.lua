-- Match-local knowledge replaces Edda's incompatible extra ability rank.
local modifierName = "modifier_enfos_ww_eldwurms_edda"
LinkLuaModifier(modifierName, "abilities/heroes/winter_wyvern/d", LUA_MODIFIER_MOTION_NONE)

enfos_ww_eldwurms_edda=class({})
function enfos_ww_eldwurms_edda:GetIntrinsicModifierName() return modifierName end
function enfos_ww_eldwurms_edda:OnUpgrade()
    if not IsServer() then return end
    local hero = self:GetCaster()
    if not hero or hero:IsNull() then return end
    local modifier = hero:FindModifierByName(modifierName)
    if modifier and not modifier:IsNull() then modifier:RefreshWisdom() end
end

modifier_enfos_ww_eldwurms_edda = class({})
function modifier_enfos_ww_eldwurms_edda:IsHidden() return true end
function modifier_enfos_ww_eldwurms_edda:IsPurgable() return false end
function modifier_enfos_ww_eldwurms_edda:RemoveOnDeath() return false end
function modifier_enfos_ww_eldwurms_edda:AllowIllusionDuplicate() return false end
function modifier_enfos_ww_eldwurms_edda:GetTexture() return "winter_wyvern_eldwurms_edda" end
function modifier_enfos_ww_eldwurms_edda:DeclareFunctions() return { MODIFIER_PROPERTY_STATS_INTELLECT_BONUS } end

local function source(modifier)
    local hero, ability = modifier:GetParent(), modifier:GetAbility()
    if not hero or hero:IsNull() or not hero:IsRealHero() or hero:IsIllusion()
        or hero:GetUnitName() ~= "npc_dota_hero_winter_wyvern"
        or not ability or ability:IsNull() or ability:GetLevel() < 1
        or ability:GetCaster() ~= hero or ability:GetAbilityName() ~= "enfos_ww_eldwurms_edda" then return end
    return hero, ability
end

function modifier_enfos_ww_eldwurms_edda:OnCreated()
    self.bonus = self.bonus or 0
    if not IsServer() then return end
    self:SetHasCustomTransmitterData(true)
    if self:RefreshWisdom() then self:StartIntervalThink(0.5) end
end
function modifier_enfos_ww_eldwurms_edda:OnRefresh()
    if IsServer() then self:RefreshWisdom() end
end
function modifier_enfos_ww_eldwurms_edda:OnIntervalThink()
    if IsServer() then self:RefreshWisdom() end
end
function modifier_enfos_ww_eldwurms_edda:RefreshWisdom()
    if not IsServer() then return false end
    local hero, ability = source(self)
    if not hero then self:Destroy(); return false end
    -- GetBaseIntellect is server-only. Total Intellect would include this bonus.
    local bonus = math.max(0, hero:GetBaseIntellect()) * ability:GetSpecialValueFor("base_intellect_pct") / 100
    if math.abs(bonus - (self.bonus or 0)) > 0.000001 then
        self.bonus = bonus
        self:SendBuffRefreshToClients()
        hero:CalculateStatBonus(true)
    end
    return true
end
function modifier_enfos_ww_eldwurms_edda:GetModifierBonusStats_Intellect()
    local ability = self:GetAbility()
    if not ability or ability:IsNull() or ability:GetLevel() < 1 then return 0 end
    return self.bonus or 0
end
function modifier_enfos_ww_eldwurms_edda:AddCustomTransmitterData() return { bonus = self.bonus or 0 } end
function modifier_enfos_ww_eldwurms_edda:HandleCustomTransmitterData(data) self.bonus = tonumber(data.bonus) or 0 end
function modifier_enfos_ww_eldwurms_edda:OnDestroy()
    self.bonus = 0
    if not IsServer() then return end
    local hero = self:GetParent()
    if hero and not hero:IsNull() then hero:CalculateStatBonus(true) end
end
