--------------------------------------------------------------------------------
-- wave_manager.lua
-- Central server-authoritative wave manager
-- Orchestrates 60 authored waves, batch spawning without a population cap,
-- Boss-only transitions, and HUD NetTable synchronization.
-- Reference: docs/GAME_DESIGN_MASTER.md §§ 3, 5, 8, 9, 10
--------------------------------------------------------------------------------

require("lib/log")
local WaveDefinitions = require("waves/wave_definitions")
local CreepAI = require("waves/creep_ai")
local LifeCore = require("waves/life_core")
local Rewards = require("waves/rewards")
local BossFramework = require("bosses/boss_framework")
local EconomyManager = require("economy/economy_manager")
local BoonManager = require("boons/boon_manager")
local BalanceConfig = require("waves/balance_config")
local BossResources = require("bosses/resource_gate")
local SpecialCreeps = require("waves/special_creeps")

local WaveManager = {}
WaveManager.__index = WaveManager

-- Wave States
WaveManager.STATE_IDLE = "IDLE"
WaveManager.STATE_PREPARATION = "PREPARATION"
WaveManager.STATE_BOSS_INCOMING = "BOSS_INCOMING"
WaveManager.STATE_SPAWNING = "SPAWNING"
WaveManager.STATE_ACTIVE = "ACTIVE"
WaveManager.STATE_CLEARED = "CLEARED"
WaveManager.STATE_VICTORY = "VICTORY"

-- Timings (seconds)
WaveManager.PREPARATION_TIME = 15.0
WaveManager.BOSS_INCOMING_TIME = 5.0
WaveManager.THINK_INTERVAL = 0.5

-- Spawner positions
WaveManager.SPAWN_LOCATIONS = {}
for team,lanes in pairs(CreepAI.ROUTES) do
    WaveManager.SPAWN_LOCATIONS[team]={}
    for lane,route in pairs(lanes) do WaveManager.SPAWN_LOCATIONS[team][lane]=route[1] end
end

--------------------------------------------------------------------------------
-- Initialize Wave Manager
--------------------------------------------------------------------------------
local function isFinished()
    return LifeCore.isGameOver or (GameRules and GameRules.State_Get and DOTA_GAMERULES_STATE_POST_GAME
        and GameRules:State_Get() >= DOTA_GAMERULES_STATE_POST_GAME)
end

local function bindListener(self, field, subscribe)
    if self[field] ~= nil then return end
    local sessionField = field .. "Session"
    local session = {}
    self[sessionField] = session
    local ok, id = pcall(subscribe, session)
    if not ok or id == false then
        if self[sessionField] == session then self[sessionField] = nil end
        error(ok and (field .. " registration rejected") or id)
    end
    self[field] = id or true -- Keep compatibility with legacy nil-returning adapters.
end

local function initialize(self)
    -- Fill absent match state; rebinding is never a fresh-match reset.
    self.currentWave = self.currentWave or 0
    self.state = self.state or WaveManager.STATE_IDLE
    self.stateTimer = self.stateTimer or 0
    self.activeCreeps = self.activeCreeps or {}
    self.waveProgress = self.waveProgress or {}
    self.creepWaveRows = self.creepWaveRows or {}
    for _, team in ipairs({2, 3}) do
        self.activeCreeps[team] = self.activeCreeps[team] or {}
        self.waveProgress[team] = self.waveProgress[team] or {}
        self.creepWaveRows[team] = self.creepWaveRows[team] or {}
    end
    self.pendingBatches = self.pendingBatches or {}
    self.spawnBlocked = self.spawnBlocked or false
    self.spawnFailureWait = self.spawnFailureWait or 0
    self.spawnPlans = self.spawnPlans or {}
    self.wavePlayers = self.wavePlayers or {}
    self.batchSpawnTimer = self.batchSpawnTimer or 0
    self.bossResources = self.bossResources or BossResources.New()
    self.bossResourceWait = self.bossResourceWait or 0
    self.difficulty = self.difficulty or "normal"
    if not self.stateInitialized then
        SpecialCreeps.Reset()
        self.stateInitialized = true
    end

    LifeCore:Init(self)
    Rewards:Init()
    BossFramework:Init()

    -- Both required input paths must be bound before gameplay is scheduled.
    bindListener(self, "deathListener", function(session)
        if not ListenToGameEvent then error("Wave death listener API unavailable") end
        return ListenToGameEvent("entity_killed", function(event)
            if self.deathListenerSession == session then self:OnEntityKilled(event) end
        end, nil)
    end)
    bindListener(self, "nextWaveListener", function(session)
        if not CustomGameEventManager or not CustomGameEventManager.RegisterListener then
            error("Wave request listener API unavailable")
        end
        return CustomGameEventManager:RegisterListener("enfos_next_wave", function(_, event)
            if self.nextWaveListenerSession == session then self:RequestNextWave(event.PlayerID) end
        end)
    end)

    if not self.resourceWarmupInitialized and not isFinished() then
        local roster = require("waves/native_roster")
        for wave = 1, 60 do self.bossResources:RequestPlan(roster.ResourcePlan(wave)) end
        self.resourceWarmupInitialized = true
    end

    if not self.thinkerRunning and not isFinished() then
        local mode = GameRules and GameRules.GetGameModeEntity and GameRules:GetGameModeEntity()
        if not mode or not mode.SetContextThink or (mode.IsNull and mode:IsNull()) then
            error("Wave thinker API unavailable")
        end
        local session = {}
        self.thinkerSession, self.thinkerRunning = session, true
        local scheduled, scheduleError = pcall(mode.SetContextThink, mode, "WaveManager_Think", function()
            if self.thinkerSession ~= session then return nil end
            local tickOK, interval = pcall(self.OnThink, self)
            if not tickOK then
                if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, false end
                error(interval)
            end
            if self.thinkerSession ~= session then return nil end
            if interval == nil then self.thinkerSession, self.thinkerRunning = nil, false end
            return interval
        end, WaveManager.THINK_INTERVAL)
        if not scheduled then
            if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, false end
            error(scheduleError)
        end
    end
    self:SyncNetTable()
    pcall(Log.Info, Log, "wave_manager", "Wave manager bound: wave=%d state=%s", self.currentWave, self.state)
end

function WaveManager:Init()
    if self.initializing then return false end
    self.initializing = true
    local ok, err = pcall(initialize, self)
    self.initializing = nil
    if not ok then error(err) end
    return true
end

function WaveManager:SetDifficulty(difficulty)
	if self.matchConfig then return false end
	self.difficulty = (difficulty or "normal"):lower()
	Log:Info("wave_manager", "Game difficulty set to: %s", self.difficulty)
end

function WaveManager:GetDifficulty()
	return self.matchConfig and self.matchConfig.difficulty or self.difficulty or "normal"
end

function WaveManager:EnsureMatchConfig()
	if not self.matchConfig then
		self.matchConfig=BalanceConfig.Snapshot(self:GetDifficulty(),self:GetActivePlayerCount(2),self:GetActivePlayerCount(3))
		require("heroes/hero_power"):SetSnapshot(self.matchConfig)
		Log:Info("wave_manager","Balance snapshot: version=%s difficulty=%s solo=%s",self.matchConfig.version,self.matchConfig.difficulty,tostring(self.matchConfig.solo))
	end
	return self.matchConfig
end

--------------------------------------------------------------------------------
-- Active Player Count Calculation
--------------------------------------------------------------------------------
function WaveManager:GetActivePlayerCount(team)
	-- Wave budgets, shared rewards and Spellbringer use one membership policy.
	return #Rewards:Players(team)
end


--------------------------------------------------------------------------------
-- Think Loop
--------------------------------------------------------------------------------
function WaveManager:OnThink()
	if GameRules:State_Get() >= DOTA_GAMERULES_STATE_POST_GAME or LifeCore.isGameOver then return nil end
	if GameRules:IsGamePaused() then return WaveManager.THINK_INTERVAL end
	local testRoom=require('tools/hero_test_room')
	if testRoom:IsEnabled() then testRoom:Tick();return WaveManager.THINK_INTERVAL end
	if GameRules:State_Get() < DOTA_GAMERULES_STATE_GAME_IN_PROGRESS then
		return WaveManager.THINK_INTERVAL
	end
	self:ResolveCompletedWaves()

	-- Auto-start once the match begins.
	if self.state == WaveManager.STATE_IDLE then
		-- The opening wave is the onboarding: start it as soon as the match is live.
		-- Later waves retain their normal preparation and Boss warning transitions.
		self:EnsureMatchConfig()
		self:StartWave(1)
		return WaveManager.THINK_INTERVAL
	end

	-- Handle Preparation Countdown
	if self.state == WaveManager.STATE_PREPARATION then
		self.stateTimer = self.stateTimer - WaveManager.THINK_INTERVAL
		if self.stateTimer <= 0 then
			local nextWave = self.currentWave + 1
			if WaveDefinitions:IsBossWave(nextWave) then
				self:StartBossIncoming()
			else
				self:StartWave(nextWave)
			end
		end
		self:SyncNetTable()
		return WaveManager.THINK_INTERVAL
	end

	-- Handle Boss Incoming Countdown
	if self.state == WaveManager.STATE_BOSS_INCOMING then
		self.stateTimer = self.stateTimer - WaveManager.THINK_INTERVAL
		if self.stateTimer <= 0 then
			self:StartWave(self.currentWave + 1)
		end
		self:SyncNetTable()
		return WaveManager.THINK_INTERVAL
	end

	-- The deadline runs while spawning and fighting, including uncleared enemies.
	-- Do not consume a Boss batch or its combat deadline before its actual
	-- native/normal and Future Reinforcement resources finish loading.
	if self.state == self.STATE_SPAWNING and self.bossResourcePlan
		and not self.bossResources:IsPlanReady(self.bossResourcePlan) then
		self.bossResources:RequestPlan(self.bossResourcePlan)
		if not self.bossResources:IsPlanReady(self.bossResourcePlan) then
			self.bossResourceWait = self.bossResourceWait + self.THINK_INTERVAL
			if self.bossResourceWait == 30 then
				Log:Error("boss_resources", "Wave %d blocked: Boss precache callback still pending after 30 seconds", self.currentWave)
			end
			return self.THINK_INTERVAL
		end
	end
	-- A failed native create/setup is undelivered work, not a completed batch.
	-- Retry through the same bounded thinker and hold its combat deadline just
	-- like pending Boss resources; never advance past an unspawned unit.
	if self.state == self.STATE_SPAWNING and self.spawnBlocked then
		self.spawnFailureWait = self.spawnFailureWait + self.THINK_INTERVAL
		if self.spawnFailureWait % 30 == 0 then
			Log:Error("wave_manager", "Spawn delivery still blocked: wave=%d wait_seconds=%d", self.currentWave, self.spawnFailureWait)
		end
		self:SpawnNextBatch()
		return self.THINK_INTERVAL
	end
	if self.state == self.STATE_SPAWNING or self.state == self.STATE_ACTIVE then
		self.stateTimer = self.stateTimer - self.THINK_INTERVAL
		if self.stateTimer <= 0 then self:AdvanceScheduledWave(); return self.THINK_INTERVAL end
	end

	-- Handle Batch Spawning
	if self.state == WaveManager.STATE_SPAWNING then
		self.batchSpawnTimer = self.batchSpawnTimer - WaveManager.THINK_INTERVAL
		if self.batchSpawnTimer <= 0 then
			self:SpawnNextBatch()
		end
		self:SyncNetTable()
		return WaveManager.THINK_INTERVAL
	end

	-- Handle Active Wave
	if self.state == WaveManager.STATE_ACTIVE then
		local goodCount = self:GetActiveCreepCount(DOTA_TEAM_GOODGUYS or 2)
		local badCount = self:GetActiveCreepCount(DOTA_TEAM_BADGUYS or 3)

		if goodCount == 0 and badCount == 0 then
			self:OnWaveCleared()
		end
		self:SyncNetTable()
		return WaveManager.THINK_INTERVAL
	end

	return WaveManager.THINK_INTERVAL
end

--------------------------------------------------------------------------------
-- Preparation Phase
--------------------------------------------------------------------------------
function WaveManager:StartPreparation(customDuration)
	local config=self:EnsureMatchConfig()
	self.state = WaveManager.STATE_PREPARATION
	local duration=config.normalPreparation
	if config.solo and self.currentWave<config.fullSupportThrough then duration=config.soloPreparation end
	self.stateTimer = customDuration or duration

	local nextWaveNum = self.currentWave + 1
	Log:Info("wave_manager", "Preparation phase started for Wave %d (Duration: %.1fs).", nextWaveNum, self.stateTimer)

	self:SyncNetTable()
end

--------------------------------------------------------------------------------
-- Boss Incoming Transition
-- Reference: docs/GAME_DESIGN_MASTER.md § 3
--------------------------------------------------------------------------------
function WaveManager:StartBossIncoming()
	self.state = WaveManager.STATE_BOSS_INCOMING
	self.stateTimer = WaveManager.BOSS_INCOMING_TIME

	local bossWaveNum = self.currentWave + 1
	local waveDef = WaveDefinitions:GetWave(bossWaveNum)
	self.bossResources:RequestPlan(WaveDefinitions:GetSpawnPlan(bossWaveNum, 1))

	Log:Warn("wave_manager", "========================================")
	Log:Warn("wave_manager", "BOSS INCOMING: Wave %d (%s)", bossWaveNum, waveDef and waveDef.boss_name or "Unknown")
	Log:Warn("wave_manager", "========================================")

	-- Announce to all players
	EmitGlobalSound("sounds/ui/stingers/boss_incoming.vsnd")
	CustomGameEventManager:Send_ServerToAllClients("enfos_boss_incoming", {
		wave = bossWaveNum,
		boss_name = waveDef and waveDef.boss_name or "",
	})

	-- Previous waves remain on the field. Scheduled hostiles only cost Life
	-- after they physically reach the Core leak trigger.
	self:SyncNetTable()
end

--------------------------------------------------------------------------------
-- Start Wave
--------------------------------------------------------------------------------
function WaveManager:StartWave(waveNumber)
	if require('tools/hero_test_room'):IsEnabled() then return false end
	if waveNumber > WaveDefinitions:GetTotalWaves() then
		Log:Info("wave_manager", "All 60 waves completed! Entering Endless or Victory.")
		self.state = WaveManager.STATE_VICTORY
		self:SyncNetTable()
		self:FinalizeClearedReport()
		return
	end

	self.currentWave = waveNumber
	self.stateTimer = WaveDefinitions:GetDuration(waveNumber)
	self.spawnPlans, self.wavePlayers = {}, {}
	for _, team in ipairs({2,3}) do
		self.wavePlayers[team] = self:GetActivePlayerCount(team)
		self.spawnPlans[team] = WaveDefinitions:GetSpawnPlan(waveNumber,self.wavePlayers[team])
	end
	local waveDef = WaveDefinitions:GetWave(waveNumber)
	if not waveDef then
		Log:Error("wave_manager", "Missing wave definition for Wave %d!", waveNumber)
		return
	end
	for _, team in ipairs({2, 3}) do
		if not self.waveProgress[team][waveNumber] then
			local planned = 0
			for _, entry in ipairs(self.spawnPlans[team]) do planned = planned + entry.count end
			self.waveProgress[team][waveNumber] = {team = team, wave = waveNumber,
				planned = planned, delivered = 0, spawned = 0, active = 0,
				killed = 0, leaked = 0, removed = 0, finished = false, resolved = false}
		end
	end

	self.state = WaveManager.STATE_SPAWNING
	self.pendingBatches = {}
	self.spawnBlocked = false
	self.spawnFailureWait = 0

	local isBoss = WaveDefinitions:IsBossWave(waveNumber)
	require("stats/match_report"):WaveStarted(waveNumber, self:EnsureMatchConfig(), self.wavePlayers, self.spawnPlans)
	self.bossResourcePlan = require("waves/native_roster").ResourcePlan(waveNumber)
	if isBoss then
		for _,entry in ipairs(WaveDefinitions:GetSpawnPlan(waveNumber,1)) do
			self.bossResourcePlan[#self.bossResourcePlan+1]=entry
		end
	end
	self.bossResourceWait = 0
	if self.bossResourcePlan then self.bossResources:RequestPlan(self.bossResourcePlan) end
	Log:Info("wave_manager", "Starting Wave %d [Type: %s, Batches: %d]",
		waveNumber, waveDef.wave_type, waveDef.batches)

	-- Prepare batches
	local totalBatches = isBoss and 1 or math.ceil(WaveDefinitions:GetScheduledCount(waveNumber,1)/6)
	self.waveBatchInterval = isBoss and 0 or (self.stateTimer * 0.60 / math.max(1,totalBatches-1))
	for b = 1, totalBatches do
		table.insert(self.pendingBatches, {
			batchIndex = b,
			totalBatches = totalBatches,
			waveDef = waveDef,
		})
	end

	self.batchSpawnTimer = 0 -- Spawn first batch immediately
	BoonManager:OnWaveStarted(waveNumber)
	self:SyncNetTable()
end

-- The existing hostile registry is authoritative. The parallel index stores
-- only a row reference so null handles can be pruned without dereferencing them.
function WaveManager:RegisterActiveCreep(unit, team, scheduled)
	local active = self.activeCreeps[team]
	if not active or not unit or unit:IsNull() then return false end
	local index = unit:entindex()
	if active[index] == unit then return false end
	-- An entity index may be reused after an old handle is invalidated.
	self:UnregisterCreepIndex(team, index, "removed")
	active[index] = unit
	local row = self.waveProgress[team][unit.waveNumber]
	if row then
		self.creepWaveRows[team][index] = row
		row.active, row.spawned = row.active + 1, row.spawned + 1
		if scheduled then
			row.delivered = row.delivered + 1
			row.finished = row.delivered >= row.planned
		end
	end
	return true
end

function WaveManager:UnregisterCreepIndex(team, index, outcome)
	local active = self.activeCreeps[team]
	local rows = self.creepWaveRows[team]
	local row = rows and rows[index]
	if not active or (not active[index] and not row) then return false end
	local unit = active[index]
	active[index] = nil
	if rows then rows[index] = nil end
	local result = outcome == "killed" and "killed" or outcome == "leaked" and "leaked" or "removed"
	if row then
		row.active = row.active - 1
		row[result] = row[result] + 1
	end
	BossFramework:UnregisterBossIndex(index, unit)
	-- Reporting is optional and failure-isolated; it never owns this registry.
	require("stats/match_report"):EntityRemoved(team, index, row and row.wave, result)
	return true
end

function WaveManager:MarkWaveSpawningFinished(wave)
	for _, team in ipairs({2, 3}) do
		local row = self.waveProgress[team][wave]
		if row then row.finished = row.delivered >= row.planned end
	end
end

-- Poll only the authored team-wave rows in the existing half-second thinker.
-- A valid dead registration still awaits its reward/death callback; it is not
-- equivalent to a HUD count of zero. No actor scan or timer is added here.
function WaveManager:ResolveCompletedWaves()
	if LifeCore.isGameOver or GameRules:State_Get() >= DOTA_GAMERULES_STATE_POST_GAME or GameRules:IsGamePaused() then return end
	for _, team in ipairs({2, 3}) do
		for wave = 1, math.min(self.currentWave, WaveDefinitions:GetTotalWaves()) do
			local row = self.waveProgress[team][wave]
			if row and row.planned > 0 and row.finished and row.active == 0 and not row.resolved then
				row.resolved, row.resolvedAt = true, GameRules:GetGameTime()
				local ok, err = pcall(self.OnTeamWaveResolved, self, row)
				if not ok then
					row.notificationFailed = true
					Log:Error("wave_resolution", "Resolution observer failed: team=%d wave=%d error=%s", team, wave, tostring(err))
				end
			end
		end
	end
end

function WaveManager:OnTeamWaveResolved(row)
	Log:Info("wave_resolution", "ENFOS_METRIC schema=1 event=team_wave_resolved team=%d wave=%d planned=%d delivered=%d spawned=%d killed=%d leaked=%d removed=%d version=%s",
		row.team, row.wave, row.planned, row.delivered, row.spawned, row.killed, row.leaked, row.removed,
		self:EnsureMatchConfig().waveResolutionVersion or "unsnapshotted")
end

--------------------------------------------------------------------------------
-- Spawn Batch (all scheduled units spawn regardless of active population)
-- Reference: docs/GAME_DESIGN_MASTER.md § 5
--------------------------------------------------------------------------------
function WaveManager:SpawnNextBatch()
	if self.bossResourcePlan and not self.bossResources:IsPlanReady(self.bossResourcePlan) then
		self.bossResources:RequestPlan(self.bossResourcePlan)
		if not self.bossResources:IsPlanReady(self.bossResourcePlan) then return end
	end
	if #self.pendingBatches == 0 then
		self.state = WaveManager.STATE_ACTIVE
		self:MarkWaveSpawningFinished(self.currentWave)
		require("stats/match_report"):SpawningFinished(self.currentWave)
		self:SyncNetTable()
		return
	end

	local batch = self.pendingBatches[1]
	local isBoss = WaveDefinitions:IsBossWave(self.currentWave)

	if not batch.spawns then
		batch.spawns, batch.nextSpawn = {}, 1
		-- Prepare only this batch. Its cursor survives native creation/setup
		-- failures without rebuilding or replaying already delivered units.
		local teams = { DOTA_TEAM_GOODGUYS or 2, DOTA_TEAM_BADGUYS or 3 }

		for _, team in ipairs(teams) do
			local activePlayers = self.wavePlayers[team] or self:GetActivePlayerCount(team)

			if activePlayers > 0 then
				for _, creepEntry in ipairs(self.spawnPlans[team] or {}) do
					local unitName = creepEntry.unit_name
					local bossRewardName = creepEntry.boss_reward_name
					local laneAssignment = creepEntry.lane or "both"
					local totalToSpawn = creepEntry.count

					-- Determine lanes for this creep entry.
					local lanes = {}
					if isBoss or laneAssignment == "center" then
						lanes = { "center" }
					elseif laneAssignment == "left" then
						lanes = { "left" }
					elseif laneAssignment == "right" then
						lanes = { "right" }
					else
						-- "both" lanes: split evenly between left and right.
						lanes = { "left", "right" }
					end

					-- Distribute total units across batches.
					local previous = math.floor(totalToSpawn * (batch.batchIndex - 1) / batch.totalBatches)
					local unitsThisBatch = math.floor(totalToSpawn * batch.batchIndex / batch.totalBatches) - previous

					for i = 1, unitsThisBatch do
						local lane = lanes[((previous + i - 1) % #lanes) + 1]
						table.insert(batch.spawns, {unitName=unitName, team=team, lane=lane,
							players=activePlayers, bossRewardName=bossRewardName})
					end
				end
			end
		end
	end

	while batch.nextSpawn <= #batch.spawns do
		local spawn = batch.spawns[batch.nextSpawn]
		local unit, stage = self:SpawnCreepEntity(spawn.unitName, spawn.team, spawn.lane,
			isBoss, spawn.players, spawn.bossRewardName)
		if not unit then
			if not self.spawnBlocked then
				Log:Error("wave_manager", "Spawn delivery blocked: wave=%d team=%d lane=%s unit=%s stage=%s",
					self.currentWave, spawn.team, spawn.lane, spawn.unitName, tostring(stage or "unknown"))
			end
			self.spawnBlocked = true
			self:SyncNetTable()
			return false
		end
		batch.nextSpawn = batch.nextSpawn + 1
	end
	if self.spawnBlocked then
		Log:Info("wave_manager", "Spawn delivery recovered: wave=%d wait_seconds=%.1f", self.currentWave, self.spawnFailureWait)
	end
	self.spawnBlocked, self.spawnFailureWait = false, 0
	table.remove(self.pendingBatches, 1)

	-- Set timer for next batch
	self.batchSpawnTimer = self.waveBatchInterval or 1

	if #self.pendingBatches == 0 then
		self.state = WaveManager.STATE_ACTIVE
		self:MarkWaveSpawningFinished(self.currentWave)
		require("stats/match_report"):SpawningFinished(self.currentWave)
	end

	self:SyncNetTable()
end

--------------------------------------------------------------------------------
-- Spawn Creep Entity & Attach AI
--------------------------------------------------------------------------------
function WaveManager:SpawnCreepEntity(unitName, defendingTeam, lane, isBoss, activePlayers, bossRewardName)
	local spawnLocs = WaveManager.SPAWN_LOCATIONS[defendingTeam]
	if not spawnLocs then return nil, "spawn_location" end

	local spawnPos = spawnLocs[lane] or spawnLocs.left
	-- Slight random offset to prevent stacking
	local offset = RandomVector(RandomFloat(0, 60))
	local finalPos = spawnPos + Vector(offset.x, offset.y, 0)

	-- Creeps are on DOTA_TEAM_NEUTRALS (4) so both players and towers can target them
	local creep = CreateUnitByName(unitName, finalPos, true, nil, nil, DOTA_TEAM_NEUTRALS or 4)
	if not creep or creep:IsNull() then
		return nil, "create"
	end

	-- Tag creep metadata
	creep.defendingTeam = defendingTeam
	creep.laneName = lane
	creep.waveNumber = self.currentWave
	creep.isBoss = isBoss
	creep.bossRewardName = isBoss and bossRewardName or nil
	-- A wave Boss is a one-life hostile, even though its entity is a native
	-- hero. Disable the engine's automatic hero respawn before any setup fails.
	if isBoss then creep:SetRespawnsDisabled(true) end
	if isBoss and not BossFramework:PrepareBoss(creep, unitName, self.currentWave, defendingTeam) then
		creep:ForceKill(false)
		UTIL_Remove(creep)
		return nil, "boss_prepare"
	end
	Rewards:Configure(creep, unitName, creep.bossRewardName)
	creep:SetIdleAcquire(true)
	creep:SetAcquisitionRange(unitName == "enfos_creep_runner" and 0 or 650)

	-- Boss HP scaling: 1 + 0.75 * (players - 1)
	if isBoss and activePlayers > 1 then
		local multiplier = 1 + 0.75 * (activePlayers - 1)
		local baseHealth = creep:GetMaxHealth()
		local scaledHealth = math.floor(baseHealth * multiplier)
		creep:SetMaxHealth(scaledHealth)
		creep:SetBaseMaxHealth(scaledHealth)
		creep:SetHealth(scaledHealth)
		Log:Info("wave_manager", "Scaled Boss HP for %d players: %d -> %d", activePlayers, baseHealth, scaledHealth)
	end

	BalanceConfig.Apply(creep,self:EnsureMatchConfig(),self.currentWave)
	if not isBoss then SpecialCreeps.Configure(creep,self.currentWave,defendingTeam,false) end
	-- A Boss without its native roster kit must not enter the live wave as an
	-- unarmed legacy unit. Register before indexing it as active.
	if isBoss and not BossFramework:RegisterBoss(creep, creep.bossRewardName or unitName, self.currentWave, activePlayers, defendingTeam) then
		creep:ForceKill(false)
		UTIL_Remove(creep)
		return nil, "boss_register"
	end
	-- Register active creep
	self:RegisterActiveCreep(creep, defendingTeam, true)
	require("stats/match_report"):Spawned(creep)

	-- Attach AI navigation and leak callback
	CreepAI:Attach(creep, defendingTeam, lane, function(leakingUnit, team)
		LifeCore:ProcessLeak(leakingUnit, team)
	end)

	return creep
end

--------------------------------------------------------------------------------
-- Creep Removed / Killed Handling
--------------------------------------------------------------------------------
function WaveManager:OnCreepRemoved(unit, team, outcome)
	if not unit or unit:IsNull() then return false end
	local entIndex = unit:entindex()
	if not self.activeCreeps[team] or self.activeCreeps[team][entIndex] ~= unit then return false end
	self:UnregisterCreepIndex(team, entIndex, outcome)
	require("stats/match_report"):UnitRemoved(unit, outcome)
	self:SyncNetTable()
	self:FinalizeClearedReport()
	return true
end

function WaveManager:OnEntityKilled(event)
	local killedUnit = EntIndexToHScript(event.entindex_killed)
	if not killedUnit or killedUnit:IsNull() then return end

	local killerUnit = event.entindex_attacker and EntIndexToHScript(event.entindex_attacker) or nil
	local defendingTeam = killedUnit.defendingTeam

	if defendingTeam and self.activeCreeps[defendingTeam] then
		-- Queued native deaths can arrive after LifeCore has fixed the result.
		-- Close awards, but always retire hostile/Boss tracking below.
		if self.activeCreeps[defendingTeam][killedUnit:entindex()] == killedUnit and not BoonManager:StopIfFinished() then
			Rewards:OnKill(killedUnit, killerUnit)
			if killedUnit.isBoss and not killedUnit.enfosLeaked then
				if EconomyManager then
					EconomyManager:AwardBossLumber(defendingTeam, killedUnit.waveNumber)
				end
				if BoonManager and killedUnit.waveNumber % self:EnsureMatchConfig().boonEvery == 0 then
					BoonManager:StartVote(defendingTeam, killedUnit.waveNumber)
				end
			end
		end
		self:OnCreepRemoved(killedUnit, defendingTeam, "killed")
		if killedUnit.isBoss then BossFramework:OnBossKilled(killedUnit) end
	end
end

--------------------------------------------------------------------------------
-- Wave Cleared
--------------------------------------------------------------------------------
function WaveManager:OnWaveCleared()
    -- Keep the existing deadline when cleared early; the button can skip it.
    if self.currentWave == WaveDefinitions:GetTotalWaves() then
        self.state = self.STATE_VICTORY
        self:FinalizeClearedReport()
        return
    end
    self:StartPreparation(math.max(0,self.stateTimer))
end

-- The final deadline can leave living hostiles in VICTORY. Report completion
-- after the last one is resolved, including a late kill or nonlethal leak.
function WaveManager:FinalizeClearedReport()
    if self.state == self.STATE_VICTORY and self.currentWave == WaveDefinitions:GetTotalWaves()
        and #self.pendingBatches == 0 and self:GetActiveCreepCount(2) == 0 and self:GetActiveCreepCount(3) == 0
        -- Zero living hostiles can precede their queued death events. Let each
        -- registered death record its rewards and report outcome before closing.
        and next(self.activeCreeps[2]) == nil and next(self.activeCreeps[3]) == nil then
        require("stats/match_report"):Finish("completed", 0)
    end
end

function WaveManager:AdvanceScheduledWave()
    self.pendingBatches = {}
    -- A wave deadline advances scheduling only; living units stay active and
    -- are charged Life only by the physical Core leak callback.
    if WaveDefinitions:IsBossWave(self.currentWave+1) then self:StartBossIncoming()
    else self:StartWave(self.currentWave+1) end
end

--------------------------------------------------------------------------------
-- Helpers
--------------------------------------------------------------------------------
function WaveManager:GetActiveCreepCount(team)
	local count = 0
	local teamCreeps = self.activeCreeps[team]
	if teamCreeps then
		for entIndex, creep in pairs(teamCreeps) do
			if not creep or creep:IsNull() then
				self:UnregisterCreepIndex(team, entIndex, "removed")
			elseif creep:IsAlive() then
				count = count + 1
			end
			-- A valid dead handle can still await entity_killed. Counting/HUD
			-- updates must not remove the registration used to authorize its payout.
		end
	end
	return count
end

--------------------------------------------------------------------------------
-- NetTable Sync
--------------------------------------------------------------------------------
-- Latest wire snapshot only; transport does not own authoritative gameplay.
function WaveManager:PublishNetTable(value)
    local prior = self.pendingPublication
    local record = {value=value, warned=prior and prior.warned}
    self.pendingPublication = record
    local ok, result = false, "net-table API unavailable"
    if CustomNetTables and CustomNetTables.SetTableValue then
        ok, result = pcall(CustomNetTables.SetTableValue, CustomNetTables, "wave_info", "status", value)
    end
    if ok and result ~= false then
        if self.pendingPublication == record then self.pendingPublication = nil end
    elseif self.pendingPublication == record and not record.warned then
        record.warned = true
        pcall(function() Log:Warn("wave_manager", "wave_publication_pending error=%s", tostring(result):sub(1,512)) end)
    end
    return self.pendingPublication == nil
end

function WaveManager:RetryPublications()
    if not self.pendingPublication then return true end
    return self:PublishNetTable(self.pendingPublication.value)
end

function WaveManager:SyncNetTable()

	local waveDef = WaveDefinitions:GetWave(self.currentWave)
	local nextWaveNum = (self.state == WaveManager.STATE_PREPARATION or self.state == WaveManager.STATE_BOSS_INCOMING)
		and (self.currentWave + 1) or self.currentWave

	local displayDef = WaveDefinitions:GetWave(nextWaveNum) or waveDef
	local summaries = {}
	for _, team in ipairs({2,3}) do
		local plan = self.spawnPlans[team] or {}
		if self.state == self.STATE_PREPARATION or self.state == self.STATE_IDLE then
			plan = WaveDefinitions:GetSpawnPlan(math.min(self.currentWave+1,WaveDefinitions:GetTotalWaves()),self:GetActivePlayerCount(team))
		end
		summaries[team] = Rewards:Estimate(plan)
	end

	return self:PublishNetTable({
		solo_support = self.matchConfig and self.matchConfig.solo and 1 or 0,
		current_wave = self.currentWave,
		next_wave = nextWaveNum,
		max_waves = WaveDefinitions:GetTotalWaves(),
		state = self.state,
		can_send_next = self:CanSendNextWave() and 1 or 0,
		planned_goodguys = summaries[2].count,
		planned_badguys = summaries[3].count,
		gold_min_goodguys = summaries[2].goldMin,
		gold_max_goodguys = summaries[2].goldMax,
		gold_min_badguys = summaries[3].goldMin,
		gold_max_badguys = summaries[3].goldMax,
		clear_gold = 0,
		state_timer = math.max(0, math.floor(self.stateTimer + 0.5)),
		is_boss = displayDef and WaveDefinitions:IsBossWave(displayDef.wave_number) or false,
		title = displayDef and displayDef.title or "",
		active_goodguys = self:GetActiveCreepCount(DOTA_TEAM_GOODGUYS or 2),
		active_badguys = self:GetActiveCreepCount(DOTA_TEAM_BADGUYS or 3),
		hostile_cap_enabled = 0,
	})
end

function WaveManager:CanSendNextWave()
	return self.currentWave > 0 and self.currentWave < WaveDefinitions:GetTotalWaves()
		and self.state == self.STATE_PREPARATION and #self.pendingBatches == 0
		and not LifeCore.isGameOver
		and self:GetActiveCreepCount(2) == 0 and self:GetActiveCreepCount(3) == 0
end

function WaveManager:RequestNextWave(playerID)
	if require('tools/hero_test_room'):IsEnabled() then return false end
	if type(playerID) ~= "number" or not PlayerResource:IsValidPlayerID(playerID) then return false end
	local team = PlayerResource:GetTeam(playerID)
	if team ~= 2 and team ~= 3 then return false end
	if GameRules:State_Get() ~= DOTA_GAMERULES_STATE_GAME_IN_PROGRESS or GameRules:IsGamePaused() then return false end
	if not self:CanSendNextWave() then return false end
	-- Transition immediately: repeated clicks cannot enqueue another wave.
	if WaveDefinitions:IsBossWave(self.currentWave + 1) then self:StartBossIncoming()
	else self:StartWave(self.currentWave + 1) end
	return true
end

return WaveManager
