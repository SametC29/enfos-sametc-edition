-- Match-owned team bonuses; native modifier properties remain additive to
-- hero abilities/items. No hero kit, resource grant, particle or thinker.
modifier_enfos_team_boons = class({})
local M = modifier_enfos_team_boons
function M:IsHidden() return true end
function M:IsPurgable() return false end
function M:RemoveOnDeath() return false end
function M:AllowIllusionDuplicate() return false end
function M:OnCreated(kv)
    self.attackSpeed = 0
    if not IsServer() then return end
    self.attackSpeed = tonumber(kv.attack_speed) or 0
    self:SetHasCustomTransmitterData(true)
end
function M:OnRefresh(kv)
    if not IsServer() then return end
    self.attackSpeed = tonumber(kv.attack_speed) or 0
    self:SendBuffRefreshToClients()
end
function M:AddCustomTransmitterData() return {attack_speed = self.attackSpeed or 0} end
function M:HandleCustomTransmitterData(data) self.attackSpeed = tonumber(data.attack_speed) or 0 end
function M:Matches(attackSpeed) return self.attackSpeed == attackSpeed end
function M:DeclareFunctions() return {MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT} end
function M:GetModifierAttackSpeedBonus_Constant() return self.attackSpeed or 0 end
