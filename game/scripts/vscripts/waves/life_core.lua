--------------------------------------------------------------------------------
-- life_core.lua
-- Server-authoritative Life Core management, leak penalties, and match resolution
-- Reference: docs/GAME_DESIGN_MASTER.md §§ 4, 5
--------------------------------------------------------------------------------

require("lib/log")
local WaveDefinitions = require("waves/wave_definitions")

local LifeCore = {}
LifeCore.__index = LifeCore

LifeCore.STARTING_LIFE = 100

LifeCore.CORE_POSITIONS = {
	[DOTA_TEAM_GOODGUYS or 2] = Vector(7656.83, -3451.99, 726.59),
	[DOTA_TEAM_BADGUYS or 3] = Vector(-7809.26, -3683.53, 470.43),
}

LifeCore.CORE_TRIGGER_RADIUS = 320

--------------------------------------------------------------------------------
-- Init
--------------------------------------------------------------------------------
function LifeCore:Init(waveManager)
    if waveManager ~= nil then self.waveManager = waveManager end
    self.life = self.life or {}
    for _, team in ipairs({2, 3}) do
        if self.life[team] == nil then self.life[team] = LifeCore.STARTING_LIFE end
    end
    if self.isGameOver == nil then self.isGameOver = false end
    self:SyncNetTable()
    pcall(Log.Info, Log, "life_core", "Life Core bound: goodguys=%d badguys=%d", self.life[2], self.life[3])
end

--------------------------------------------------------------------------------
-- Get / Set Life
--------------------------------------------------------------------------------
function LifeCore:GetLife(team)
	return self.life[team] or 0
end

function LifeCore:SetLife(team, amount)
	local oldLife = self.life[team] or 0
	self.life[team] = math.max(0, amount)
	Log:Info("life_core", "Team %s Life updated: %d -> %d", tostring(team), oldLife, self.life[team])
	self:SyncNetTable()
	self:CheckGameOver()
end

--------------------------------------------------------------------------------
-- Restore Life (Boons or Special Mechanics)
--------------------------------------------------------------------------------
function LifeCore:RestoreLife(team, amount, reason)
	if self.isGameOver then return end
	if amount <= 0 then return end

	local current = self.life[team] or 0
	local newLife = math.min(LifeCore.STARTING_LIFE, current + amount)
	self.life[team] = newLife

	Log:Info("life_core", "Team %s restored %d Life (Reason: %s). New Life: %d",
		tostring(team), amount, tostring(reason or "restore"), newLife)

	self:SyncNetTable()
end

--------------------------------------------------------------------------------
-- Apply Damage (Leak or Overflow)
--------------------------------------------------------------------------------
function LifeCore:ApplyDamage(team, damage, reason, unitName, unit)
	if self.isGameOver then return end
	if damage <= 0 then return end

	local current = self.life[team] or 0
	local newLife = math.max(0, current - damage)
	self.life[team] = newLife
	require("stats/match_report"):LifeDamage(team, current - newLife, unit)

	Log:Warn("life_core", "LEAK! Team %s lost %d Life (Reason: %s, Unit: %s). Remaining: %d",
		tostring(team), damage, tostring(reason or "leak"), tostring(unitName or "unknown"), newLife)

	-- Visual and audio feedback
	self:PlayLeakEffects(team, damage)

	-- Sync state to clients
	self:SyncNetTable()

	-- Check for elimination
	self:CheckGameOver()
end

--------------------------------------------------------------------------------
-- Process Unit Leak at Core
--------------------------------------------------------------------------------
function LifeCore:ProcessLeak(unit, team)
	if not unit or unit:IsNull() then return end
	if require("waves/creep_ai"):IsPlayerControlled(unit, team) then return end
	if unit.enfosLeaked then return end
	unit.enfosLeaked = true
	-- Count the terminal leak before Life damage can finalize the report.
	require("stats/match_report"):UnitRemoved(unit, "leaked")

	local unitName = unit:GetUnitName()
	local damage = unit.isBoss and WaveDefinitions.LEAK_PENALTIES.boss or WaveDefinitions:GetLeakPenalty(unitName)

	-- Apply the authoritative Life penalty
	if damage > 0 then
		self:ApplyDamage(team, damage, "creep_reached_core", unitName, unit)
	else
		Log:Info("life_core", "Summoned unit %s reached core without Life penalty.", unitName)
	end

	-- Notify wave manager to unregister this hostile
	if self.waveManager and self.waveManager.OnCreepRemoved then
		self.waveManager:OnCreepRemoved(unit, team, "leaked")
	end

	-- Immediately remove leaking unit from the world
	-- (No gold or XP is awarded when a unit leaks)
	if not unit:IsNull() and unit:IsAlive() then
		unit:ForceKill(false)
	end
	if not unit:IsNull() then
		UTIL_Remove(unit)
	end
end

--------------------------------------------------------------------------------
-- Effects
--------------------------------------------------------------------------------
local function leakEffect(self, channel, effect, ...)
    local ok, err = pcall(effect, ...)
    self.leakEffectFailures = self.leakEffectFailures or {}
    if ok then
        self.leakEffectFailures[channel] = nil
    else
        local count = (self.leakEffectFailures[channel] or 0) + 1
        self.leakEffectFailures[channel] = count
        if count == 1 then
            pcall(function() Log:Warn("life_core", "life_effect_failed channel=%s error=%s", channel, tostring(err):sub(1,512)) end)
        end
    end
end

function LifeCore:PlayLeakEffects(team, damage)
	local corePos = LifeCore.CORE_POSITIONS[team]
	if not corePos then return end

	-- Sound notification
	if damage >= 5 then
		-- Boss leak alert
		leakEffect(self, "sound", EmitGlobalSound, "Hero_Terrorblade.Sunder.Target")
	else
		-- Standard leak alert
		leakEffect(self, "sound", EmitGlobalSound, "Hero_Life_Stealer.Consume.Target")
	end

	-- Screen shake for defending players
	leakEffect(self, "shake", ScreenShake, corePos, 8.0, 150.0, 0.6, 2000, 0, true)
end

--------------------------------------------------------------------------------
-- Check Game Over
--------------------------------------------------------------------------------
function LifeCore:CheckGameOver()
	if self.isGameOver then return end

	local goodLife = self.life[DOTA_TEAM_GOODGUYS or 2] or 0
	local badLife = self.life[DOTA_TEAM_BADGUYS or 3] or 0
	if goodLife <= 0 or badLife <= 0 then
		require("boons/boon_manager"):EndMatch()
	end

	if goodLife <= 0 and badLife <= 0 then
		-- Draw (extremely rare)
		self.isGameOver = true
		Log:Warn("life_core", "MATCH END: Draw! Both teams reached 0 Life.")
		require("stats/match_report"):Finish("draw", 0)
		GameRules:SetGameWinner(DOTA_TEAM_GOODGUYS or 2)
	elseif goodLife <= 0 then
		self.isGameOver = true
		Log:Warn("life_core", "MATCH END: Radiant eliminated! Dire wins.")
		require("stats/match_report"):Finish("elimination", DOTA_TEAM_BADGUYS or 3)
		GameRules:SetGameWinner(DOTA_TEAM_BADGUYS or 3)
	elseif badLife <= 0 then
		-- Waves already decide which teams receive hostiles. Resolve zero Life
		-- symmetrically, even if a defender disconnected during the wave.
		self.isGameOver = true
		Log:Warn("life_core", "MATCH END: Dire eliminated! Radiant wins.")
		require("stats/match_report"):Finish("elimination", DOTA_TEAM_GOODGUYS or 2)
		GameRules:SetGameWinner(DOTA_TEAM_GOODGUYS or 2)
	end
end

--------------------------------------------------------------------------------
-- NetTable Sync
--------------------------------------------------------------------------------
-- Latest wire snapshot only; transport does not own authoritative gameplay.
function LifeCore:PublishNetTable(value)
    local prior = self.pendingPublication
    local record = {value=value, warned=prior and prior.warned}
    self.pendingPublication = record
    local ok, result = false, "net-table API unavailable"
    if CustomNetTables and CustomNetTables.SetTableValue then
        ok, result = pcall(CustomNetTables.SetTableValue, CustomNetTables, "wave_info", "team_life", value)
    end
    if ok and result ~= false then
        if self.pendingPublication == record then self.pendingPublication = nil end
    elseif self.pendingPublication == record and not record.warned then
        record.warned = true
        pcall(function() Log:Warn("life_core", "life_publication_pending error=%s", tostring(result):sub(1,512)) end)
    end
    return self.pendingPublication == nil
end

function LifeCore:RetryPublications()
    if not self.pendingPublication then return true end
    return self:PublishNetTable(self.pendingPublication.value)
end

function LifeCore:SyncNetTable()
	return self:PublishNetTable({
		goodguys = self.life[DOTA_TEAM_GOODGUYS or 2] or 0,
		badguys = self.life[DOTA_TEAM_BADGUYS or 3] or 0,
	})
end

return LifeCore
