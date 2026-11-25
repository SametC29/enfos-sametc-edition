-- Native expiry owns movement invalidation. Damage stays in the shared Boon
-- modifier so eligible team damage percentages form one native component.
modifier_enfos_battle_rhythm = class({})
local M = modifier_enfos_battle_rhythm
function M:IsHidden() return true end
function M:IsPurgable() return false end
function M:RemoveOnDeath() return false end
function M:AllowIllusionDuplicate() return false end
function M:ReadValues(kv)
    self.wave = tonumber(kv and kv.wave) or 0
    self.moveSpeed = tonumber(kv and kv.move_speed) or 0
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
function M:GetWave() return self.wave end
function M:AddCustomTransmitterData() return {wave = self.wave, move_speed = self.moveSpeed} end
function M:HandleCustomTransmitterData(data) self:ReadValues(data) end
function M:DeclareFunctions() return {MODIFIER_PROPERTY_MOVESPEED_BONUS_CONSTANT} end
function M:GetModifierMoveSpeedBonus_Constant() return self.moveSpeed or 0 end
