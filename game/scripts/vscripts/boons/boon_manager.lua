--------------------------------------------------------------------------------
-- boon_manager.lua
-- Server-authoritative Boons & Pacts system for Enfos Team Survival — SametC Edition
-- Handles 2-card team votes after Boss kills, candidate generation, recent weighting,
-- stack caps (3 max / 1 Unique), Pacts (wave 20+), and opponent-visible NetTable history.
-- Reference: docs/GAME_DESIGN_MASTER.md §§ 24, 25
-- Reference: docs/IMPLEMENTATION_ROADMAP.md § Phase 9
--------------------------------------------------------------------------------

require("lib/log")
local Validation = require("lib/validation")
local HeroStats = require("boons/hero_effects")
local HERO_MODIFIER = "modifier_enfos_team_boons"
local RHYTHM_MODIFIER = "modifier_enfos_battle_rhythm"
if LinkLuaModifier then LinkLuaModifier(HERO_MODIFIER, "boons/hero_modifier", LUA_MODIFIER_MOTION_NONE) end
if LinkLuaModifier then LinkLuaModifier(RHYTHM_MODIFIER, "boons/battle_rhythm_modifier", LUA_MODIFIER_MOTION_NONE) end

local BoonManager = {}
BoonManager.__index = BoonManager
BoonManager.PUBLICATION_VERSION = "boon-publication-2026-11-26-1"
BoonManager.INITIALIZATION_VERSION = "boon-initialization-2026-11-26-1"

BoonManager.VOTE_DURATION = 10.0 -- 10 seconds voting window
BoonManager.DEFAULT_MAX_STACKS = 3
BoonManager.ECONOMY_EFFECTS_VERSION = "boon-economy-2026-11-24-2"
BoonManager.SPELLBRINGER_EFFECTS_VERSION = "spellbringer-boons-2026-11-24-1"
BoonManager.HERO_EFFECTS_VERSION = "boon-hero-effects-2026-11-26-7"

-- Registry of 24 Authored Boons + 3 Pacts (docs/GAME_DESIGN_MASTER.md § 24)
BoonManager.DEFINITIONS = {
	-- Offensive Boons
	{ id = "war_training", category = "offensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 10 },
	{ id = "quickening", category = "offensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 25 },
	{ id = "arcane_knowledge", category = "offensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 12 },
	{ id = "execution_training", category = "offensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 30, healthThresholdPercent = 35 },
	{ id = "boss_slayers", category = "offensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 25 },
	{ id = "battle_rhythm", category = "offensive", isUnique = true, maxStacks = 1, minWave = 1, bonus = 35, duration = 15, moveSpeed = 40 },

	-- Defensive Boons
	{ id = "vitality", category = "defensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 250 },
	{ id = "reinforced_armor", category = "defensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 5 },
	{ id = "arcane_protection", category = "defensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 15 },
	{ id = "recovery", category = "defensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 15 },
	{ id = "second_wind", category = "defensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 4 },
	{ id = "emergency_seal", category = "defensive", isUnique = true, maxStacks = 1, minWave = 1, bonus = 15 },
	{ id = "resilience", category = "defensive", isUnique = false, maxStacks = 3, minWave = 1, bonus = 25 },

	-- Economy / Utility Boons
	{ id = "prosperity", category = "economy", isUnique = false, maxStacks = 3, minWave = 1, bonus = 15 },
	{ id = "boss_dividend", category = "economy", isUnique = false, maxStacks = 3, minWave = 1, bonus = 3 },
	{ id = "efficient_exchange", category = "economy", isUnique = false, maxStacks = 3, minWave = 1, bonus = 10 },
	{ id = "tome_knowledge", category = "economy", isUnique = true, maxStacks = 1, minWave = 1, bonus = 5 },
	{ id = "merchants_favor", category = "economy", isUnique = true, maxStacks = 1, minWave = 1, bonus = 5 },
	{ id = "swift_response", category = "utility", isUnique = false, maxStacks = 3, minWave = 1, bonus = 30 },
	{ id = "field_medicine", category = "utility", isUnique = false, maxStacks = 3, minWave = 1, bonus = 20 },

	-- Spellbringer Boons
	{ id = "mana_spring", category = "spellbringer", isUnique = false, maxStacks = 3, minWave = 1, bonus = 1.0 },
	{ id = "deep_reservoir", category = "spellbringer", isUnique = false, maxStacks = 3, minWave = 1, bonus = 40 },
	{ id = "efficient_invocation", category = "spellbringer", isUnique = false, maxStacks = 3, minWave = 1, bonus = 10 },
	{ id = "reinforcement_mastery", category = "spellbringer", isUnique = true, maxStacks = 1, minWave = 1, bonus = 2 },

	-- Pacts (Risk / Reward - starting after wave 20)
	{ id = "blood_pact", category = "pact", isUnique = true, maxStacks = 1, minWave = 20, damageBonus = 30, hpPenalty = 20 },
	{ id = "greed_pact", category = "pact", isUnique = true, maxStacks = 1, minWave = 20, goldBonus = 35, enemyHpBuff = 25 },
	{ id = "arcane_pact", category = "pact", isUnique = true, maxStacks = 1, minWave = 20, manaRegenBonus = 4.0, maxManaPenalty = 50 },
}

-- Fast lookup
BoonManager.LOOKUP = {}
for _, b in ipairs(BoonManager.DEFINITIONS) do
	BoonManager.LOOKUP[b.id] = b
end

--------------------------------------------------------------------------------
-- Initialize Boon Manager
--------------------------------------------------------------------------------
function BoonManager:Init(waveManager, economyManager, spellbringerService)
	-- This module owns one match. Rebinding services must not discard rewards,
	-- reopen a finished match or replace the vote objects captured by native timers.
	if waveManager ~= nil then self.waveManager = waveManager end
	if economyManager ~= nil then self.economyManager = economyManager end
	if spellbringerService ~= nil then self.spellbringerService = spellbringerService end
	self.teamStacks = self.teamStacks or {}
	self.teamHistory = self.teamHistory or {}
	self.recentCandidates = self.recentCandidates or {}
	self.activeVotes = self.activeVotes or {}
	self.pendingVotes = self.pendingVotes or {}
	self.voteWaves = self.voteWaves or {}
	if self.finished == nil then self.finished = false end
	self.pendingPublications = self.pendingPublications or {}

	for _, team in ipairs({ 2, 3 }) do
		self.teamStacks[team] = self.teamStacks[team] or {}
		self.teamHistory[team] = self.teamHistory[team] or {}
		self.recentCandidates[team] = self.recentCandidates[team] or {}
		self.pendingVotes[team] = self.pendingVotes[team] or {}
		self.voteWaves[team] = self.voteWaves[team] or {}
		for _, b in ipairs(self.DEFINITIONS) do
			self.teamStacks[team][b.id] = self.teamStacks[team][b.id] or 0
		end
	end

	self:RegisterEventHandlers()
	self:SyncNetTable(2)
	self:SyncNetTable(3)
	-- Republish only: leave existing native modifiers and their remaining time alone.

	Log:Info("boon_manager", "BoonManager initialized with %d Boons and Pacts; hero_effects_version=%s.", #self.DEFINITIONS, self.HERO_EFFECTS_VERSION)
end

--------------------------------------------------------------------------------
-- Query Stacks and Active Buffs
--------------------------------------------------------------------------------
function BoonManager:GetStackCount(team, boonId)
	if not self.teamStacks or not self.teamStacks[team] then return 0 end
	return self.teamStacks[team][boonId] or 0
end

function BoonManager:GetBonus(team, boonId, field)
	local def = self.LOOKUP[boonId]
	local value = def and def[field or "bonus"]
	return value and self:GetStackCount(team, boonId) * value or 0
end

function BoonManager:HasBoon(team, boonId)
	return self:GetStackCount(team, boonId) > 0
end

-- Only the explicit native hero-effect adapters are implemented here. Remaining Boons
-- stay open rather than being approximated by one generic combat multiplier.
function BoonManager:GetHeroBonuses(team)
	local values, active = {}, false
	for _, stat in ipairs(HeroStats) do
		if stat.fixedField then
			-- Eligibility parameters, unlike per-rank bonuses, never scale with stacks.
			values[stat.key] = self:HasBoon(team, stat.boon) and self.LOOKUP[stat.boon][stat.fixedField] or 0
		else
			values[stat.key] = self:GetBonus(team, stat.boon, stat.field) * (stat.sign or 1)
		end
		if values[stat.key] ~= 0 then active = true end
	end
	return values, active
end

-- Acquisition/reset is a bounded player pass; spawn/reconnect refresh one hero.
function BoonManager:RefreshHero(hero)
	if self.finished or not hero or hero:IsNull() or not hero:IsRealHero() or hero:IsIllusion()
		or hero:IsClone() or hero:IsTempestDouble() or hero.isBoss then return false end
	local team, id = hero:GetTeamNumber(), hero:GetPlayerID()
	if (team ~= 2 and team ~= 3) or not Validation.PlayerID(id)
		or PlayerResource:GetSelectedHeroEntity(id) ~= hero then return false end
	local values, active = self:GetHeroBonuses(team)
	local existing = hero:FindModifierByName(HERO_MODIFIER)
	if not active then
		local changed = self:RefreshBattleRhythm(hero)
		if existing and not existing:IsNull() then hero:RemoveModifierByName(HERO_MODIFIER);return true end
		return changed
	end
	if existing and not existing:IsNull() and existing:Matches(values) then return self:RefreshBattleRhythm(hero) end
	local modifier = hero:AddNewModifier(hero, nil, HERO_MODIFIER, values)
	if not modifier or modifier:IsNull() then
		Log:Warn("boon_manager", "Hero Boon attachment failed: player=%d version=%s", id, self.HERO_EFFECTS_VERSION)
		return false
	end
	self:RefreshBattleRhythm(hero)
	return true
end

-- One window per accepted wave; acquiring/restoring the Boon can only use its
-- remaining game-clock time. Duplicate/old notifications cannot renew it.
function BoonManager:OnWaveStarted(wave)
	if self:StopIfFinished() or type(wave) ~= "number" or wave < 1 or wave % 1 ~= 0
		or (self.rhythmWave and wave <= self.rhythmWave) then return false end
	self.rhythmWave, self.rhythmStartedAt = wave, GameRules:GetGameTime()
	for _, team in ipairs({2, 3}) do
		if self:HasBoon(team, "battle_rhythm") then self:RefreshTeamHeroes(team) end
	end
	return true
end

-- Called only after RefreshHero's selected-real-player ownership checks.
function BoonManager:RefreshBattleRhythm(hero)
	local existing = hero:FindModifierByName(RHYTHM_MODIFIER)
	if existing and existing:IsNull() then existing = nil end
	local remaining = 0
	if self:HasBoon(hero:GetTeamNumber(), "battle_rhythm") and self.rhythmStartedAt then
		remaining = self.rhythmStartedAt + self.LOOKUP.battle_rhythm.duration - GameRules:GetGameTime()
	end
	if remaining <= 0 then
		if existing then hero:RemoveModifierByName(RHYTHM_MODIFIER);return true end
		return false
	end
	if existing and existing:GetWave() == self.rhythmWave and existing:GetRemainingTime() > 0 then return false end
	local modifier = hero:AddNewModifier(hero, nil, RHYTHM_MODIFIER, {
		duration = remaining, wave = self.rhythmWave,
		move_speed = self:GetBonus(hero:GetTeamNumber(), "battle_rhythm", "moveSpeed"),
	})
	if not modifier or modifier:IsNull() then
		Log:Warn("boon_manager", "Battle Rhythm attachment failed: player=%d wave=%d", hero:GetPlayerID(), self.rhythmWave)
		return false
	end
	return true
end

function BoonManager:ClearBattleRhythm(team)
	if not PlayerResource or not PlayerResource.GetSelectedHeroEntity then return end
	for id = 0, (DOTA_MAX_TEAM_PLAYERS or 24) - 1 do
		if Validation.PlayerID(id) and PlayerResource:GetTeam(id) == team then
			local hero = PlayerResource:GetSelectedHeroEntity(id)
			if hero and not hero:IsNull() and hero:FindModifierByName(RHYTHM_MODIFIER) then
				hero:RemoveModifierByName(RHYTHM_MODIFIER)
			end
		end
	end
end

function BoonManager:RefreshTeamHeroes(team)
	if not PlayerResource or not PlayerResource.GetSelectedHeroEntity then return end
	for id = 0, (DOTA_MAX_TEAM_PLAYERS or 24) - 1 do
		if Validation.PlayerID(id) and PlayerResource:GetTeam(id) == team then
			self:RefreshHero(PlayerResource:GetSelectedHeroEntity(id))
		end
	end
end

function BoonManager:EndMatch()
	if self.finished then return end
	self.finished = true
	self.rhythmStartedAt = nil
	for _, team in ipairs({2, 3}) do
		if self:HasBoon(team, "battle_rhythm") then
			local ok, err = pcall(self.ClearBattleRhythm, self, team)
			if not ok then Log:Warn("boon_manager", "Could not clear ended Battle Rhythm: %s", tostring(err)) end
		end
	end
	if not self.activeVotes then return end
	self.activeVotes = { [2] = nil, [3] = nil }
	self.pendingVotes = { [2] = {}, [3] = {} }
	-- Close both authoritative sessions before optional UI publication. A failed
	-- net-table write must not interrupt LifeCore's winner or retain queued work.
	for _, team in ipairs({2, 3}) do
		local ok, err = pcall(self.SyncNetTable, self, team)
		if not ok then Log:Warn("boon_manager", "Could not publish ended vote state: %s", tostring(err)) end
	end
end

function BoonManager:StopIfFinished()
	if not self.finished and GameRules and GameRules.State_Get and DOTA_GAMERULES_STATE_POST_GAME
		and GameRules:State_Get() >= DOTA_GAMERULES_STATE_POST_GAME then self:EndMatch() end
	return self.finished == true
end

--------------------------------------------------------------------------------
-- Candidate Generation (Category Diversity + Recent Weighting + Stack Cap Check)
--------------------------------------------------------------------------------
function BoonManager:GetAvailableCandidates(team, waveNumber)
	local pool = {}
	local recent = self.recentCandidates[team] or {}

	for _, def in ipairs(self.DEFINITIONS) do
		local currentStacks = self:GetStackCount(team, def.id)
		local maxStacks = def.maxStacks or (def.isUnique and 1 or self.DEFAULT_MAX_STACKS)

		-- Must not exceed stack cap and must meet minimum wave requirement
		if currentStacks < maxStacks and waveNumber >= (def.minWave or 1) then
			-- Weight: recent cards offered have lower priority
			local weight = 1.0
			if recent[def.id] then
				weight = 0.25
			end
			table.insert(pool, { def = def, weight = weight })
		end
	end

	return pool
end

function BoonManager:GenerateTwoCandidates(team, waveNumber)
	local pool = self:GetAvailableCandidates(team, waveNumber)
	if #pool < 2 then
		-- Fallback if pool is exhausted: reset recent and take available
		self.recentCandidates[team] = {}
		pool = self:GetAvailableCandidates(team, waveNumber)
	end

	if #pool == 0 then return nil, nil end
	if #pool == 1 then return pool[1].def, pool[1].def end

	-- Weighted selection of Card 1
	local totalWeight = 0
	for _, entry in ipairs(pool) do totalWeight = totalWeight + entry.weight end
	local roll1 = (RandomFloat and RandomFloat(0, totalWeight) or (math.random() * totalWeight))
	local cumulative = 0
	local card1Idx = 1

	for idx, entry in ipairs(pool) do
		cumulative = cumulative + entry.weight
		if roll1 <= cumulative then
			card1Idx = idx
			break
		end
	end

	local card1 = pool[card1Idx].def

	-- Select Card 2: Prefer a different category for meaningful player choice
	local card2 = nil
	local diffCatCandidates = {}
	for idx, entry in ipairs(pool) do
		if idx ~= card1Idx and entry.def.category ~= card1.category then
			table.insert(diffCatCandidates, entry)
		end
	end

	if #diffCatCandidates > 0 then
		local roll2 = (RandomInt and RandomInt(1, #diffCatCandidates)) or math.random(1, #diffCatCandidates)
		card2 = diffCatCandidates[roll2].def
	else
		-- Fallback to any other card
		for idx, entry in ipairs(pool) do
			if idx ~= card1Idx then
				card2 = entry.def
				break
			end
		end
	end

	-- Update recent candidate memory
	self.recentCandidates[team] = {
		[card1.id] = true,
		[card2.id] = true,
	}

	return card1, card2
end

--------------------------------------------------------------------------------
-- Start 2-Card Vote Session
--------------------------------------------------------------------------------
function BoonManager:StartVote(team, waveNumber)
	if self:StopIfFinished() then return false end
	if team ~= 2 and team ~= 3 then return false end
	if type(waveNumber) ~= "number" or waveNumber ~= waveNumber
		or waveNumber < 5 or waveNumber > 60 or waveNumber % 5 ~= 0 then return false end
	if self.voteWaves[team][waveNumber] then return false end
	self.voteWaves[team][waveNumber] = true
	-- Bosses from earlier waves remain alive. Preserve each earned vote in kill
	-- order instead of replacing a teammate's still-open reward. At most12 exist.
	if self.activeVotes[team] then
		table.insert(self.pendingVotes[team], waveNumber)
		return true
	end
	return self:OpenVote(team, waveNumber)
end

-- Internal: candidates are generated only when the queued vote actually opens,
-- so earlier rewards and stack caps are reflected in the new choices.
function BoonManager:OpenVote(team, waveNumber)
	if self:StopIfFinished() then return false end
	local card1, card2 = self:GenerateTwoCandidates(team, waveNumber)
	if not card1 or not card2 then
		Log:Warn("boon_manager", "Team %d has no available boon candidates for Wave %d", team, waveNumber)
		return false
	end

	local now = (GameRules and GameRules.GetGameTime and GameRules:GetGameTime()) or 0
	local expiresAt = now + self.VOTE_DURATION

	self.activeVotes[team] = {
		wave = waveNumber,
		card1 = card1,
		card2 = card2,
		votes = {}, -- [playerId] = 1 or 2
		startedAt = now,
		expiresAt = expiresAt,
		timerName = "BoonVote_" .. tostring(team) .. "_" .. tostring(waveNumber),
	}

	Log:Info("boon_manager", "VOTE STARTED: Team %d voting between [%s] and [%s] for Wave %d (Duration: %.1fs)",
		team, card1.id, card2.id, waveNumber, self.VOTE_DURATION)

	self:SyncNetTable(team)

	-- Schedule automatic resolution when vote expires
	if GameRules and GameRules.GetGameModeEntity and GameRules:GetGameModeEntity() then
		local vote = self.activeVotes[team]
		GameRules:GetGameModeEntity():SetContextThink(vote.timerName, function()
			if self:StopIfFinished() then return nil end
			if self.activeVotes[team] ~= vote then return nil end
			if GameRules.GetGameTime then
				local remaining = vote.expiresAt - GameRules:GetGameTime()
				if remaining > 0 then return remaining end
			end
			self:ResolveVote(team, vote)
			return nil
		end, self.VOTE_DURATION)
	end

	return true, card1, card2
end

--------------------------------------------------------------------------------
-- Cast Player Vote
--------------------------------------------------------------------------------
function BoonManager:CastVote(playerId, cardIndex, waveNumber)
	if self:StopIfFinished() then return false end
	if not Validation.PlayerID(playerId) then return false end
	if cardIndex ~= 1 and cardIndex ~= 2 then return false end

	local team = PlayerResource:GetTeam(playerId)
	local activeVote = self.activeVotes[team]
	if activeVote and (activeVote.resolving or activeVote.wave ~= waveNumber
		or (GameRules.GetGameTime and GameRules:GetGameTime() >= activeVote.expiresAt)) then return false end
	if not activeVote then
		Log:Warn("boon_manager", "Player %d attempted vote but no active vote for team %d", playerId, team)
		return false
	end

	-- Record or update player vote
	activeVote.votes[playerId] = cardIndex
	Log:Info("boon_manager", "Player %d (Team %d) voted for Card %d", playerId, team, cardIndex)

	self:SyncNetTable(team)
	return true
end

--------------------------------------------------------------------------------
-- Resolve Vote & Apply Winner
--------------------------------------------------------------------------------
function BoonManager:ResolveVote(team, expectedVote)
	if self:StopIfFinished() then return nil end
	local activeVote = self.activeVotes[team]
	if not activeVote or activeVote.resolving or (expectedVote and activeVote ~= expectedVote) then return nil end
	activeVote.resolving = true

	-- Tally votes
	local votesCard1 = 0
	local votesCard2 = 0

	for playerId, choice in pairs(activeVote.votes) do
		-- Only tally active connected teammates
		if PlayerResource:IsValidPlayerID(playerId) and PlayerResource:GetTeam(playerId) == team
			and PlayerResource:GetConnectionState(playerId) == DOTA_CONNECTION_STATE_CONNECTED then
			if choice == 1 then
				votesCard1 = votesCard1 + 1
			elseif choice == 2 then
				votesCard2 = votesCard2 + 1
			end
		end
	end

	local winningCard = nil
	if votesCard1 > votesCard2 then
		winningCard = activeVote.card1
	elseif votesCard2 > votesCard1 then
		winningCard = activeVote.card2
	else
		-- Tie or no votes cast: random choice
		local tieBreak = (RandomInt and RandomInt(1, 2)) or math.random(1, 2)
		winningCard = (tieBreak == 1) and activeVote.card1 or activeVote.card2
		Log:Info("boon_manager", "Team %d vote tied or empty (%d - %d). Random resolution: Card %d (%s)",
			team, votesCard1, votesCard2, tieBreak, winningCard.id)
	end

	-- Apply winning Boon to team
	self:ApplyBoon(team, winningCard.id, activeVote.wave)

	-- Clear active vote
	self.activeVotes[team] = nil
	self:SyncNetTable(team)

	Log:Info("boon_manager", "VOTE RESOLVED: Team %d selected [%s] on Wave %d (Votes: %d vs %d)",
		team, winningCard.id, activeVote.wave, votesCard1, votesCard2)
	while not self.activeVotes[team] and #self.pendingVotes[team] > 0 do
		self:OpenVote(team, table.remove(self.pendingVotes[team], 1))
	end

	return winningCard
end

--------------------------------------------------------------------------------
-- Apply Boon to Team
--------------------------------------------------------------------------------
function BoonManager:ApplyBoon(team, boonId, waveNumber)
	if self:StopIfFinished() then return false end
	local def = self.LOOKUP[boonId]
	if not def then return false end

	local currentStacks = self:GetStackCount(team, boonId)
	local maxStacks = def.maxStacks or (def.isUnique and 1 or self.DEFAULT_MAX_STACKS)

	if currentStacks >= maxStacks then
		Log:Warn("boon_manager", "Team %d cannot exceed stack cap (%d/%d) for boon %s",
			team, currentStacks, maxStacks, boonId)
		return false
	end

	self.teamStacks[team][boonId] = currentStacks + 1
	table.insert(self.teamHistory[team], {
		wave = waveNumber or 0,
		id = boonId,
		stacks = self.teamStacks[team][boonId],
	})
	for _, stat in ipairs(HeroStats) do
		if stat.boon == boonId then self:RefreshTeamHeroes(team);break end
	end

	-- Specific Boon Immediate Procs (e.g. Emergency Seal restores +15 Life)
	if boonId == "emergency_seal" then
		local LifeCore = require("waves/life_core")
		if LifeCore and LifeCore.RestoreLife then
			LifeCore:RestoreLife(team, 15, "emergency_seal")
		elseif LifeCore and LifeCore.SetLife then
			LifeCore:SetLife(team, math.min(100, (LifeCore:GetLife(team) or 0) + 15))
		end
	end
	-- Tome prices are already authoritative net-table fields. Refresh them on
	-- acquisition as well as on purchase so the open shop/reconnect view agrees.
	if (boonId == "tome_knowledge" or boonId == "efficient_exchange")
		and self.economyManager and self.economyManager.SyncNetTable then
		for id = 0, (DOTA_MAX_TEAM_PLAYERS or 24) - 1 do
			if PlayerResource:IsValidPlayerID(id) and PlayerResource:GetTeam(id) == team then
				self.economyManager:SyncNetTable(id)
			end
		end
	end
	if (boonId == "mana_spring" or boonId == "deep_reservoir"
		or boonId == "efficient_invocation" or boonId == "arcane_pact")
		and self.spellbringerService and self.spellbringerService.RefreshTeam then
		self.spellbringerService:RefreshTeam(team)
	end

	Log:Info("boon_manager", "APPLIED: Team %d gained [%s] (Stacks: %d/%d)",
		team, boonId, self.teamStacks[team][boonId], maxStacks)

	return true
end

--------------------------------------------------------------------------------
-- NetTable Synchronization (Opponent-Visible History)
--------------------------------------------------------------------------------
function BoonManager:SyncNetTable(team)
	if team ~= 2 and team ~= 3 then return false end
	self.pendingPublications = self.pendingPublications or {}

	local activeVote = self.activeVotes[team]
	local activeVoteData = nil
	if activeVote then
		activeVoteData = {
			wave = activeVote.wave,
			started_at = activeVote.startedAt or (activeVote.expiresAt - self.VOTE_DURATION),
			card1_id = activeVote.card1.id,
			card2_id = activeVote.card2.id,
			card1_category = activeVote.card1.category,
			card2_category = activeVote.card2.category,
			card1_max_stacks = activeVote.card1.maxStacks or (activeVote.card1.isUnique and 1 or self.DEFAULT_MAX_STACKS),
			card2_max_stacks = activeVote.card2.maxStacks or (activeVote.card2.isUnique and 1 or self.DEFAULT_MAX_STACKS),
			card1_unique = activeVote.card1.isUnique and 1 or 0,
			card2_unique = activeVote.card2.isUnique and 1 or 0,
			expires_at = activeVote.expiresAt,
			votes = activeVote.votes,
		}
	end

	-- Send team state (stacks and history visible to all players / opponents)
	local value = {
		stacks = self.teamStacks[team] or {},
		history = self.teamHistory[team] or {},
		active_vote = activeVoteData,
	}
	-- Optional UI delivery cannot prevent the timer, accepted vote, resolution
	-- or next earned reward from completing. Retry only the latest team state.
	local ok, result = false, "net-table API unavailable"
	if CustomNetTables and CustomNetTables.SetTableValue then
		ok, result = pcall(CustomNetTables.SetTableValue, CustomNetTables, "boon_state", "team_" .. tostring(team), value)
	end
	if ok and result ~= false then
		self.pendingPublications[team] = nil
		return true
	end
	if not self.pendingPublications[team] then
		Log:Warn("boon_manager", "Boon publication pending: team=%d error=%s", team, tostring(result))
	end
	self.pendingPublications[team] = true
	return false
end

-- Reuse the main update, including final delivery after native POST_GAME.
-- Close authoritative sessions first even if the state-change event is late.
function BoonManager:RetryPublications()
	self:StopIfFinished()
	for _, team in ipairs({2, 3}) do
		if self.pendingPublications and self.pendingPublications[team] then self:SyncNetTable(team) end
	end
	return not self.pendingPublications or next(self.pendingPublications) == nil
end

--------------------------------------------------------------------------------
-- Panorama Event Handlers
--------------------------------------------------------------------------------
function BoonManager:RegisterEventHandlers()
	if self.voteListener ~= nil then return end
	if not CustomGameEventManager or not CustomGameEventManager.RegisterListener then return end

	local listener = CustomGameEventManager:RegisterListener("enfos_cast_boon_vote", function(_, event)
		if type(event) ~= "table" then return end
		local playerId = event.PlayerID
		local cardIndex = event.card_index
		self:CastVote(playerId, cardIndex, event.vote_wave)
	end)
	if listener == false then error("Boon vote listener registration rejected") end
	-- Native IDs include zero; older test adapters return nil after accepting.
	self.voteListener = listener == nil and true or listener
end

return BoonManager
