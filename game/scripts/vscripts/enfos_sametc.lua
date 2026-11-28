--------------------------------------------------------------------------------
-- enfos_sametc.lua
-- Main game mode class for Enfos Team Survival — SametC Edition
--------------------------------------------------------------------------------

require("lib/log")
local InventoryTransfer = require("lib/inventory_transfer")
local Validation = require("lib/validation")

local function ReadBuildVersion()
	return "1.0.2"
end

if EnfosSametC == nil then
	EnfosSametC = class({})
end

--------------------------------------------------------------------------------
-- InitGameMode
--------------------------------------------------------------------------------
local function stage(self, name, initialize)
	self.initializationStages = self.initializationStages or {}
	if self.initializationStages[name] then return end
	-- Only completed calls are checkpointed. Native void returns are not receipts;
	-- an explicit false stays retryable.
	if initialize() ~= false then self.initializationStages[name] = true end
end

local function listen(self, field, eventName, method)
	if self[field] ~= nil then return end
	local session = {}
	local token = field .. "Session"
	self[token] = session
	local ok, id = pcall(function()
		return ListenToGameEvent(eventName, function(event)
			if self[token] == session then self[method](self, event) end
		end, nil)
	end)
	if not ok or id == false then
		if self[token] == session then self[token] = nil end
		error(ok and ("Listener rejected: " .. eventName) or id)
	end
	self[field] = id or true -- Keep native ID0, and tolerate legacy void adapters.
end

local function initialize(self)
	self.buildVersion = ReadBuildVersion()
	self.playerHeroes = self.playerHeroes or {}
	self.initializedHeroAbilityPoints = self.initializedHeroAbilityPoints or {}

	stage(self, "banner", function()
		Log:Info("system", "========================================")
		Log:Info("system", "Enfos Team Survival — SametC Edition")
		Log:Info("system", "Build: %s", self.buildVersion)
		Log:Info("system", "========================================")
	end)

	local gameMode = GameRules:GetGameModeEntity()
	stage(self, "rules", function()
		-- Hero death costs defensive uptime, never Gold (game design section25).
		gameMode:SetLoseGoldOnDeath(false)
		-- Hero levels and ability ranks belong to this match only.
		require("heroes/match_levels"):Configure(gameMode)

		-- Basic game settings
		GameRules:SetCustomGameTeamMaxPlayers(DOTA_TEAM_GOODGUYS, 5)
		GameRules:SetCustomGameTeamMaxPlayers(DOTA_TEAM_BADGUYS, 5)
		GameRules:SetUseUniversalShopMode(true)

		-- Custom Game Setup & Hero Selection Settings
		GameRules:EnableCustomGameSetupAutoLaunch(false)
		GameRules:SetCustomGameSetupTimeout(45.0)
		GameRules:SetCustomGameSetupAutoLaunchDelay(0.0)
		GameRules:SetCustomGameSetupRemainingTime(45.0)
		GameRules:SetHeroSelectionTime(90.0)
		GameRules:SetStrategyTime(0.0)
		GameRules:SetShowcaseTime(0.0)
		GameRules:SetPreGameTime(10.0)
		GameRules:SetPostGameTime(60.0)
		GameRules:SetSameHeroSelectionEnabled(true)

		-- Full Map Vision & Disable Fog of War
		gameMode:SetFogOfWarDisabled(true)
		gameMode:SetUnseenFogOfWarEnabled(false)

		-- Direct Inventory Purchasing Rules (No Couriers)
		gameMode:SetFreeCourierModeEnabled(false)
		gameMode:SetUseTurboCouriers(false)
		gameMode:SetCanSellAnywhere(true)
		GameRules:SetUseUniversalShopMode(true)
		gameMode:SetStashPurchasingDisabled(false)
		if gameMode.SetSendToStashEnabled then
			gameMode:SetSendToStashEnabled(false)
		end
	end)
	stage(self, "respawn", function() require("heroes/respawn"):Init() end)
	-- This bounded repair checks native marker validity and retries missing starts.
	-- Its void result does not certify that every marker exists.
	require("map/hero_spawns"):Init()
	stage(self, "retiredTriggers", function() require("map/retired_triggers"):Init() end)

	-- Native recipes and secret-shop components use one universal home shop.
	-- Its own handle check also repairs a subsequently removed global trigger.
	if not require("economy/native_shop"):Init() then
		Log:Warn("native_shop", "Native shop coverage is not ready; verify trigger creation in Dota.")
	end

	-- Order Filter to intercept item sellback
	stage(self, "orderFilter", function()
		gameMode:SetExecuteOrderFilter(Dynamic_Wrap(EnfosSametC, "OrderFilter"), self)
	end)

	-- Atmospheric Theme: Colosseum / Motes Ambient Particles
	stage(self, "ambient", function()
		if self.weatherFx == nil then
			local index = ParticleManager:CreateParticle("particles/rain_fx/coloseum_terrain_motes.vpcf", PATTACH_WORLDORIGIN, nil)
			if index == nil or index == false then error("Ambient particle allocation failed") end
			self.weatherFx = index
		end
		ParticleManager:SetParticleControl(self.weatherFx, 0, Vector(0, 0, 256))
	end)

	-- Authoritative Stats & Scoreboard Manager
	local stats=require("stats/scoreboard_manager")
	-- Stats owns retained handles and can rearm a retired/failed update. Forward
	-- explicit rebinding instead of hiding that recovery behind a root checkpoint.
	if stats:Init() == false then return false end
	stage(self, "goldFilter", function() gameMode:SetModifyGoldFilter(Dynamic_Wrap(stats, "GoldFilter"), stats) end)

	-- Required input is installed before starting periodic gameplay work.
	listen(self, "stateListener", "game_rules_state_change", "OnGameRulesStateChange")
	listen(self, "spawnListener", "npc_spawned", "OnNPCSpawned")

	if not self.thinkerRunning then
		local session = {}
		self.thinkerSession, self.thinkerRunning = session, true
		local ok, err = pcall(function()
			gameMode:SetThink(function()
				if self.thinkerSession ~= session then return nil end
				local ran, interval = pcall(self.OnThink, self)
				if not ran or interval == nil then
					if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, nil end
				end
				if not ran then error(interval) end
				return interval
			end, nil, "GlobalThink", 0.25)
		end)
		if not ok then
			if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, nil end
			error(err)
		end
	end

	pcall(Log.Info, Log, "system", "Game mode initialized successfully.")
end

function EnfosSametC:InitGameMode()
	if self.initializing then return false end
	self.initializing = true
	local ok, result = pcall(initialize, self)
	self.initializing = nil
	if not ok then error(result) end
	return result ~= false
end

--------------------------------------------------------------------------------
-- Helper: Direct Inventory & Stash Auto-Transfer / Auto-Combine
--------------------------------------------------------------------------------
function EnfosSametC:TransferStashToInventory(hero)
	if not hero or hero:IsNull() or not hero:IsAlive() then return end

	-- 1. Check stash slots (9 to 14) and move items into inventory (0..5) or backpack (6..8)
	for stashSlot = 9, 14 do
		local item = hero:GetItemInSlot(stashSlot)
		if item and not item:IsNull() then
			-- Prefer main inventory slots 0 to 5 first so recipes auto-combine
			local targetSlot = nil
			for slot = 0, 5 do
				if hero:GetItemInSlot(slot) == nil then
					targetSlot = slot
					break
				end
			end
			-- If main inventory is full, fall back to backpack slots 6 to 8
			if targetSlot == nil then
				for slot = 6, 8 do
					if hero:GetItemInSlot(slot) == nil then
						targetSlot = slot
						break
					end
				end
			end

			if targetSlot ~= nil then
				hero:SwapItems(stashSlot, targetSlot)
			end
		end
	end

	-- 2. If main inventory (0..5) has an empty slot and backpack (6..8) has items,
	-- promote backpack items to main inventory so recipes auto-combine smoothly.
	for mainSlot = 0, 5 do
		if hero:GetItemInSlot(mainSlot) == nil then
			for bpSlot = 6, 8 do
				local bpItem = hero:GetItemInSlot(bpSlot)
				if bpItem and not bpItem:IsNull() then
					hero:SwapItems(bpSlot, mainSlot)
					break
				end
			end
		end
	end
end

--------------------------------------------------------------------------------
-- OrderFilter
--------------------------------------------------------------------------------
function EnfosSametC:OrderFilter(filterTable)
	if not filterTable then return true end
	if require("economy/native_shop"):BlocksTomePurchase(filterTable) then return false end
	-- Read-only diagnostics are armed explicitly by the owner in Tools mode.
	if _G.EnfosSpellbringerOrderAudit then
		local ok, err = pcall(_G.EnfosSpellbringerOrderAudit, filterTable)
		if not ok then
			_G.EnfosSpellbringerOrderAudit = nil
			Log:Warn("spellbringer", "Order observation disabled after diagnostic error: %s", tostring(err))
		end
	end
	local playerID = filterTable.issuer_player_id_const
	if playerID == nil or not PlayerResource:IsValidPlayerID(playerID) then return true end
	-- Keep the original group order for heroes and other selected units. The
	-- allied reinforcements need their own NPC motor call after that order.
	require("spellbringer/manual_orders").Forward(filterTable)
	if DOTA_UNIT_ORDER_CAST_TOGGLE_AUTO and filterTable.order_type==DOTA_UNIT_ORDER_CAST_TOGGLE_AUTO then
		require("abilities/heroes/bristleback/integration").AutocastOrder(filterTable)
	end
	if filterTable.order_type == DOTA_UNIT_ORDER_SELL_ITEM then
		local it = filterTable.entindex_ability and EntIndexToHScript(filterTable.entindex_ability)
		if it and not it:IsNull() and require("economy/ascended_shop").LOOKUP[it:GetAbilityName()] then
			require("economy/ascended_shop"):Sellback(playerID, it)
			return false
		end
	end
	return true
end

--------------------------------------------------------------------------------
-- OnThink
--------------------------------------------------------------------------------
-- The native selected entity owns periodic player delivery, not the last NPC
-- reporting that player's ID. Selection can become ready after npc_spawned.
function EnfosSametC:GetSelectedPlayerHero(playerId)
	if not PlayerResource or not PlayerResource.IsValidPlayerID or not PlayerResource.GetSelectedHeroEntity
		or not PlayerResource.GetTeam or not Validation.PlayerID(playerId) then return nil end
	local hero = PlayerResource:GetSelectedHeroEntity(playerId)
	if not hero or hero:IsNull() or not hero.IsRealHero or not hero.IsIllusion or not hero.IsClone
		or not hero.IsTempestDouble or not hero.GetPlayerID or not hero.GetTeamNumber then return nil end
	if not hero:IsRealHero() or hero:IsIllusion() or hero:IsClone() or hero:IsTempestDouble()
		or hero.isBoss or hero:GetPlayerID() ~= playerId then return nil end
	local team = hero:GetTeamNumber()
	if (team ~= DOTA_TEAM_GOODGUYS and team ~= DOTA_TEAM_BADGUYS)
		or PlayerResource:GetTeam(playerId) ~= team then return nil end
	return hero
end

function EnfosSametC:RefreshPlayerHeroes()
	local current = {}
	for playerId = 0, (DOTA_MAX_TEAM_PLAYERS or 24) - 1 do
		local hero = self:GetSelectedPlayerHero(playerId)
		if hero then current[playerId] = hero end
	end
	self.playerHeroes = current
end

function EnfosSametC:OnThink()
	local economySynced = require("economy/economy_manager"):RetryPublications()
	local boonsSynced = require("boons/boon_manager"):RetryPublications()
	local reportSynced = require("stats/match_report"):RetryPublications()
	local lifeSynced = require("waves/life_core"):RetryPublications()
	local waveSynced = require("waves/wave_manager"):RetryPublications()
	local toolsSynced = require("tools/hero_test_room"):RetryPublications()
	if GameRules:State_Get() >= DOTA_GAMERULES_STATE_POST_GAME then
		if not economySynced or not boonsSynced or not reportSynced or not lifeSynced or not waveSynced or not toolsSynced then return 0.25 end
		return nil
	end

	require("economy/ascended_shop"):RetryPendingSales()
	require("economy/economy_manager"):RetryPendingCurrencyOperations()
	require("economy/economy_manager"):RetryPendingTomePurchases()

	-- Permanent 100% full map vision
	AddFOWViewer(DOTA_TEAM_GOODGUYS, Vector(0, 0, 0), 20000, 1.5, false)
	AddFOWViewer(DOTA_TEAM_BADGUYS, Vector(0, 0, 0), 20000, 1.5, false)

	-- Direct-to-inventory purchasing: auto-transfer stash items into inventory/backpack
	local rewards = require("waves/rewards")
	rewards:FlushGoldCredits()
	self:RefreshPlayerHeroes()
	for playerId, hero in pairs(self.playerHeroes) do
		if hero and not hero:IsNull() and hero:IsAlive() then
			require("economy/ascended_shop"):RecoverPendingItem(playerId,hero)
			rewards:FlushXP(playerId)
			-- Selection can become authoritative after npc_spawned; report once when ready.
			require("heroes/health").OnSpawn(hero)
			require("economy/native_shop"):FollowHero(hero)
			self:TransferStashToInventory(hero)
		end
	end

	return 0.25
end

--------------------------------------------------------------------------------
-- Event handlers
--------------------------------------------------------------------------------
function EnfosSametC:OnGameRulesStateChange()
	local state = GameRules:State_Get()
	Log:Info("system", "Game state changed to: %d", state)
	if state >= DOTA_GAMERULES_STATE_POST_GAME then
		require("boons/boon_manager"):EndMatch()
		require("stats/match_report"):Finish("ended", 0)
	end
end

function EnfosSametC:OnNPCSpawned(event)
	local spawnedUnit = EntIndexToHScript(event.entindex)
	if not spawnedUnit or spawnedUnit:IsNull() then return end
	require("stats/scoreboard_manager"):OnUnitSpawned(spawnedUnit)

	-- Eliminate any courier spawned by engine
	if spawnedUnit:IsCourier() then
		spawnedUnit:RemoveSelf()
		return
	end

	-- Register Hero
	local team = spawnedUnit:GetTeamNumber()
	local playerId = spawnedUnit:IsRealHero() and spawnedUnit:GetPlayerID() or -1
	if spawnedUnit:IsRealHero() and (team == DOTA_TEAM_GOODGUYS or team == DOTA_TEAM_BADGUYS)
		and playerId and playerId >= 0 then
		require("map/hero_spawns"):ConfigureHero(spawnedUnit)
		require("heroes/hero_power"):Apply(spawnedUnit)
		require("boons/boon_manager"):RefreshHero(spawnedUnit)
		require("heroes/innates"):Apply(spawnedUnit)
		require("heroes/match_levels"):InitializeStartingAbilityPoints(
			spawnedUnit, self.initializedHeroAbilityPoints)
		require("heroes/health").OnSpawn(spawnedUnit)
		require('tools/hero_test_room'):OnSpawn(spawnedUnit)
		if self:GetSelectedPlayerHero(playerId) == spawnedUnit then
			self.playerHeroes[playerId] = spawnedUnit
		end
	end
end
