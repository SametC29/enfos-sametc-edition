--------------------------------------------------------------------------------
-- boss_framework.lua
-- Server-authoritative Boss framework for Enfos Team Survival — SametC Edition
-- Implements native roster-hero Boss setup, bounded native ability/item AI, and
-- a small Boss-specific CC/reflect safety modifier. No custom Boss attacks,
-- phases, threshold adds, or fallback behavior are allowed at runtime.
-- Reference: docs/GAME_DESIGN_MASTER.md § 10, docs/QA_BALANCE_RELEASE.md § 7
--------------------------------------------------------------------------------

require("lib/log")
local WaveDefinitions = require("waves/wave_definitions")
local NativeHeroBosses = require("bosses/native_hero_bosses")
local BossModifier = require("bosses/boss_modifier")
local Boons = require("boons/boon_manager")
local BossFramework = {}
BossFramework.__index = BossFramework

-- Boss Balance Caps (docs/QA_BALANCE_RELEASE.md § 7)
BossFramework.STATUS_RESISTANCE = BossModifier.STATUS_RESISTANCE -- Percent
BossFramework.MAX_REFLECT_DAMAGE = BossModifier.MAX_REFLECT_DAMAGE -- Per damage instance

--------------------------------------------------------------------------------
-- Initialize Framework
--------------------------------------------------------------------------------
function BossFramework:Init()
	self.activeBosses = self.activeBosses or {}
	pcall(Log.Info, Log, "boss_framework", "BossFramework initialized successfully.")
end

-- Convert the selected roster hero into a hostile native-kit Boss before
-- reward configuration and match balance scaling are applied by WaveManager.
function BossFramework:PrepareBoss(unit, heroName, waveNumber, defendingTeam)
	local plan = WaveDefinitions.BOSS_HEROES or {}
	local valid = false
	for _, mappedHero in pairs(plan) do
		if mappedHero == heroName then valid = true; break end
	end
	if not valid then
		Log:Error("boss_framework", "Refusing unapproved native Boss hero: %s", tostring(heroName))
		return false
	end
	return NativeHeroBosses:Prepare(unit, heroName, waveNumber, defendingTeam, unit and unit.bossRewardName)
end

--------------------------------------------------------------------------------
-- Register Boss Entity
--------------------------------------------------------------------------------
function BossFramework:RegisterBoss(unit, bossName, waveNumber, playerCount, defendingTeam)
	if Boons:StopIfFinished() then return false end
	if not unit or unit:IsNull() then return end
	if not unit.nativeBossHero or type(unit.bossAbilityNames) ~= "table" then
		Log:Error("boss_framework", "Refusing to register legacy custom Boss %s without a prepared native hero kit", tostring(bossName))
		return false
	end

	-- Apply Boss baseline modifier (status resistance and reflect safety cap).
	unit:AddNewModifier(unit, nil, "modifier_enfos_boss_base", {})

	-- Initialize Boss AI state machine
	unit.bossState = {
		name = bossName,
		wave = waveNumber,
		players = playerCount or 1,
		defendingTeam = defendingTeam or unit.bossDefendingTeam,
		nativeHero = true,
	}

	-- Capture the valid index and this exact registry/registration. A deleted
	-- entity cannot supply its index, and an old callback must not use new state.
	local registry, index, state = self.activeBosses, unit:entindex(), unit.bossState
	registry[index] = unit
	unit:SetContextThink("BossThinker", function()
		if self.activeBosses ~= registry or registry[index] ~= unit then return nil end
		return self:OnBossThink(unit, index, state)
	end, 0.5)

	Log:Info("boss_framework", "Registered Boss '%s' for Wave %d (Players: %d)", bossName, waveNumber, playerCount or 1)
	return true
end

--------------------------------------------------------------------------------
-- Boss Thinker Loop
--------------------------------------------------------------------------------
function BossFramework:OnBossThink(unit, index, expectedState)
	if not unit or unit:IsNull() then
		self:UnregisterBossIndex(index, unit)
		return nil
	end
	if expectedState and unit.bossState ~= expectedState then return nil end
	index = index or unit:entindex()
	if self.activeBosses and self.activeBosses[index] and self.activeBosses[index] ~= unit then return nil end
	if not unit:IsAlive() then
		self:UnregisterBossIndex(index, unit)
		return nil
	end

	if Boons:StopIfFinished() then return nil end
	if GameRules and GameRules.IsGamePaused and GameRules:IsGamePaused() then
		return 0.5
	end

	local state = unit.bossState
	if not state then self:UnregisterBossIndex(index, unit);return nil end
	if not state.nativeHero then
		Log:Error("boss_framework", "Stopping unprepared legacy Boss AI for %s", tostring(state.name))
		self:UnregisterBossIndex(index, unit)
		return nil
	end
	return NativeHeroBosses:Think(unit, state)
end

-- The mandatory hostile registry can release a deleted Boss without querying
-- its native handle. Numeric slot reuse alone never authorizes removal.
function BossFramework:UnregisterBossIndex(index, unit)
	if not index or not unit or not self.activeBosses or self.activeBosses[index] ~= unit then return false end
	self.activeBosses[index] = nil
	return true
end

-- Retire the dead entity immediately; a later Boss spawn only registers its
-- own entity. The existing thinker observes the cleared state and stops.
function BossFramework:OnBossKilled(unit)
	if not unit or unit:IsNull() then return end
	unit.bossState = nil
	self:UnregisterBossIndex(unit:entindex(), unit)
end

--------------------------------------------------------------------------------
return BossFramework
