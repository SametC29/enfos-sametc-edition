-- Enfos Team Survival — SametC Edition
-- Authoritative Game Setup & Hero Selection Manager
-- Handles team assignment, difficulty selection, countdowns, and hero picking.

require("lib/log")
local Validation = require("lib/validation")

local EnfosSetupManager = {}
EnfosSetupManager.__index = EnfosSetupManager

EnfosSetupManager.DIFFICULTIES = {
	casual = { name = "CASUAL", hp_mult = 0.75, xp_mult = 0.85, label = "Creature HP x0.75" },
	normal = { name = "NORMAL", hp_mult = 1.00, xp_mult = 1.00, label = "Creature HP x1.00" },
	hard = { name = "HARD", hp_mult = 1.25, xp_mult = 1.15, label = "Creature HP x1.25" },
	nightmare = { name = "NIGHTMARE", hp_mult = 1.50, xp_mult = 1.30, label = "Creature HP x1.50" },
	hell = { name = "HELL", hp_mult = 2.00, xp_mult = 1.50, label = "Creature HP x2.00" },
}

-- One authoritative roster shared with Aghanim and validation.
EnfosSetupManager.HERO_ROSTER = require("heroes/roster")
EnfosSetupManager.PICK_ACK_TIMEOUT = 2.0
EnfosSetupManager.AUTHORITY_VERSION = "setup-authority-2026-11-26-1"
EnfosSetupManager.FINALIZATION_VERSION = "setup-finalization-2026-11-26-1"
EnfosSetupManager.INITIALIZATION_VERSION = "setup-initialization-2026-11-27-1"
local HERO_IDS = {}
for _, hero in ipairs(EnfosSetupManager.HERO_ROSTER) do HERO_IDS[hero.id] = true end

local function initialize(self, waveManager)
	if waveManager ~= nil then self.waveManager = waveManager end
	self.selectedDifficulty = self.selectedDifficulty or "normal"
	if self.setupRemainingTime == nil then self.setupRemainingTime = 45.0 end
	if self.heroSelectionRemainingTime == nil then self.heroSelectionRemainingTime = 90.0 end
	if self.isSetupComplete == nil then self.isSetupComplete = false end
	if self.finishRequested == nil then self.finishRequested = false end
	if self.finishFailureLogged == nil then self.finishFailureLogged = false end
	self.pendingPublications = self.pendingPublications or {}
	self.playerPicks = self.playerPicks or {}
	self.pendingPicks = self.pendingPicks or {}
	self.teamPicks = self.teamPicks or {}
	self.teamPicks[2], self.teamPicks[3] = self.teamPicks[2] or {}, self.teamPicks[3] or {}
	self:RegisterListeners()
	if not self.thinkerRunning then
		local session = {}
		self.thinkerSession, self.thinkerRunning = session, true
		local ok, err = pcall(function()
			GameRules:GetGameModeEntity():SetContextThink("EnfosSetupState", function()
				if self.thinkerSession ~= session then return nil end
				local ran, interval = pcall(self.OnThink, self)
				if not ran or interval == nil then
					if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, nil end
				end
				if not ran then error(interval) end
				return interval
			end, 1)
		end)
		if not ok then
			if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, nil end
			error(err)
		end
	end
	self:BroadcastSetupState()
	for _,role in ipairs({"Tank","Fighter","Carry","Mage","Support"}) do
		local heroes={}
		for _,hero in ipairs(self.HERO_ROSTER) do if hero.role==role then heroes[#heroes+1]=hero end end
		self:Publish("hero_selection_state","roster_"..role,{heroes=heroes})
	end
	self:BroadcastHeroSelectionState()

	pcall(Log.Info, Log, "setup_manager", "EnfosSetupManager initialized; authority_version=%s", self.AUTHORITY_VERSION)
end

function EnfosSetupManager:Init(waveManager)
	if self.initializing then return false end
	self.initializing = true
	local ok, err = pcall(initialize, self, waveManager)
	self.initializing = nil
	if not ok then error(err) end
	return true
end

function EnfosSetupManager:OnThink()
	local state=GameRules:State_Get()
	if state>DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP and not self.isSetupComplete then
		self.isSetupComplete, self.finishRequested = true, false
		self:BroadcastSetupState()
	end
	self:RetryPublications()
	if state>DOTA_GAMERULES_STATE_HERO_SELECTION then
		self.heroSelectionRemainingTime=0
		local published=self:BroadcastHeroSelectionState()
		return (not published or next(self.pendingPublications) ~= nil) and 1 or nil
	end
	if state==DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP and not self.isSetupComplete then
		if not self.finishRequested then
			self.setupRemainingTime = math.max(0, self.setupRemainingTime - 1)
			if self.setupRemainingTime <= 0 then
				self:FinishSetup("timeout")
				return 1 -- Retain selection updates or a failed native-start retry.
			end
		end
		self:BroadcastSetupState()
	end
	if state==DOTA_GAMERULES_STATE_HERO_SELECTION then
		self.heroSelectionRemainingTime=GameRules:GetStateTransitionTime()
		self:BroadcastHeroSelectionState()
	end
	return 1
end

-- At most seven authored setup/selection channels. Optional UI delivery cannot
-- gate native progression; the existing thinker retries only their latest data.
function EnfosSetupManager:Publish(tableName, key, value)
	local channel = tableName .. "/" .. key
	local previous = self.pendingPublications[channel]
	local entry = {tableName=tableName, key=key, value=value, warned=previous and previous.warned}
	self.pendingPublications[channel] = entry
	local ok, result = false, "net-table API unavailable"
	if CustomNetTables and CustomNetTables.SetTableValue then
		ok, result = pcall(CustomNetTables.SetTableValue, CustomNetTables, tableName, key, value)
	end
	-- Older completion must not erase newer data published during reentry.
	if self.pendingPublications[channel] ~= entry then return ok and result ~= false end
	if ok and result ~= false then
		self.pendingPublications[channel] = nil
		return true
	end
	if not entry.warned then
		entry.warned = true
		pcall(Log.Warn, Log, "setup_manager", "Setup publication pending: channel=%s error=%s", channel, tostring(result))
	end
	return false
end

function EnfosSetupManager:RetryPublications()
	for _, entry in pairs(self.pendingPublications) do self:Publish(entry.tableName, entry.key, entry.value) end
end

function EnfosSetupManager:FinishSetup(source)
	if self.isSetupComplete or self.finishRequested then return true end
	if GameRules:State_Get() ~= DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP then return false end
	local ok, err = false, "native setup finish API unavailable"
	if GameRules.FinishCustomGameSetup then
		self.finishRequested = true -- Exclude reentrant host requests before native code.
		ok, err = pcall(function()
			if self.waveManager and self.waveManager.SetDifficulty
				and self.waveManager:SetDifficulty(self.selectedDifficulty) == false then error("match difficulty rejected") end
			GameRules:FinishCustomGameSetup()
		end)
	end
	-- A void return is not phase acknowledgement. Observed transition also wins
	-- when the native call raised after accepting it, as with native hero picks.
	local complete = GameRules:State_Get() > DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP
	if complete then self.isSetupComplete, self.finishRequested = true, false
	elseif not ok then self.finishRequested = false end
	if not ok and not self.finishFailureLogged then
		Log:Warn("setup_manager", "Setup finish failed: source=%s error=%s", source, tostring(err))
		self.finishFailureLogged = true
	end
	if ok or complete then
		self.finishFailureLogged = false
		Log:Info("setup_manager", "Setup start requested: source=%s difficulty=%s", source, self.selectedDifficulty)
	end
	self:BroadcastSetupState()
	return ok or complete
end

function EnfosSetupManager:RegisterListeners()
	self.listenerHandles = self.listenerHandles or {}
	self.listenerSessions = self.listenerSessions or {}
	for _, input in ipairs({
		{"dota_player_pick_hero", "BroadcastHeroSelectionState", true},
		{"enfos_setup_set_difficulty", "OnSetDifficulty"},
		{"enfos_setup_join_team", "OnJoinTeam"},
		{"enfos_setup_start_game", "OnStartGame"},
		{"enfos_lock_in_hero", "OnLockInHero"},
	}) do
		local name, method, native = input[1], input[2], input[3]
		if self.listenerHandles[name] == nil then
			local session = {}
			self.listenerSessions[name] = session
			local function dispatch(event)
				if self.listenerSessions[name] == session then self[method](self, event) end
			end
			local ok, id = pcall(function()
				if native then return ListenToGameEvent(name, dispatch, nil) end
				-- EntityIndex is not the requesting player's identity.
				return CustomGameEventManager:RegisterListener(name, function(_, event) dispatch(event) end)
			end)
			if not ok or id == false then
				if self.listenerSessions[name] == session then self.listenerSessions[name] = nil end
				error(ok and ("Listener rejected: " .. name) or id)
			end
			self.listenerHandles[name] = id or true
		end
	end
	self.listenersRegistered = true
end

-- A void SetSelectedHero call is a request. Only native selected-name state
-- acknowledges it; no spawned hero entity is required during selection.
function EnfosSetupManager:ReconcileHeroSelections()
	local teams = { [2] = {}, [3] = {} }
	local now = Time()
	local selecting = GameRules:State_Get() == DOTA_GAMERULES_STATE_HERO_SELECTION
	for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
		local team = self:ValidPlayer(id) and PlayerResource:GetTeam(id)
		if team == 2 or team == 3 then
			local name = PlayerResource.GetSelectedHeroName and PlayerResource:GetSelectedHeroName(id)
			if type(name) == "string" and name ~= "" then
				if HERO_IDS[name] and self.playerPicks[id] ~= name then
					Log:Info("setup_manager", "Native hero confirmed: player=%d team=%d hero=%s", id, team, name)
				end
				self.playerPicks[id] = HERO_IDS[name] and name or nil
				self.pendingPicks[id] = nil
			end
			local pending = self.pendingPicks[id]
			if pending and (not selecting or pending.team ~= team or now >= pending.deadline) then
				self.pendingPicks[id] = nil
				Log:Warn("setup_manager", "Unconfirmed hero request released: player=%d hero=%s", id, pending.hero)
			end
			-- An empty query on reconnect does not revoke a previously observed pick.
			local confirmed = self.playerPicks[id]
			if confirmed then teams[team][confirmed] = true end
		else
			self.playerPicks[id], self.pendingPicks[id] = nil, nil
		end
	end
	self.teamPicks = teams
end

function EnfosSetupManager:ValidPlayer(id)
	return Validation.PlayerID(id)
end

function EnfosSetupManager:CanChooseTeam(id)
	if not self:ValidPlayer(id) then
		Log:Warn("setup_manager", "Setup action rejected: invalid PlayerID %s", tostring(id))
		return false
	end
	if self.isSetupComplete or self.finishRequested then
		Log:Warn("setup_manager", "Setup action rejected: setup start is locked (player %d)", id)
		return false
	end
	local state = GameRules:State_Get()
	if state ~= DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP then
		Log:Warn("setup_manager", "Setup action rejected: wrong game state %s (player %d)", tostring(state), id)
		return false
	end
	return true
end

-- Team choice is personal; only match configuration requires host privileges.
function EnfosSetupManager:CanConfigure(id)
	if not self:CanChooseTeam(id) then return false end
	if not (GameRules and GameRules.PlayerHasCustomGameHostPrivileges and PlayerResource.GetPlayer) then
		Log:Warn("setup_manager", "Setup action rejected: host authority unavailable (player %d)", id)
		return false
	end
	local player = PlayerResource:GetPlayer(id)
	if not player or (player.IsNull and player:IsNull()) or not GameRules:PlayerHasCustomGameHostPrivileges(player) then
		Log:Warn("setup_manager", "Setup action rejected: player %d is not the lobby host", id)
		return false
	end
	return true
end

function EnfosSetupManager:OnSetDifficulty(event)
	if not event or not event.difficulty then return end
	local playerId = event.PlayerID
	Log:Info("setup_manager", "Difficulty event received: player=%s difficulty=%s", tostring(playerId), tostring(event.difficulty))
	if not self:CanConfigure(playerId) then return false end
	local diffKey = tostring(event.difficulty):lower()
	if not self.DIFFICULTIES[diffKey] then return end

	self.selectedDifficulty = diffKey
	if self.waveManager and self.waveManager.SetDifficulty then
		self.waveManager:SetDifficulty(diffKey)
	end

	Log:Info("setup_manager", "Player %d updated difficulty to: %s", playerId, diffKey)
	self:BroadcastSetupState()
end

function EnfosSetupManager:OnJoinTeam(event)
	if not event or not event.team then return end
	local playerId = event.PlayerID
	Log:Info("setup_manager", "Team event received: player=%s team=%s", tostring(playerId), tostring(event.team))
	if not self:CanChooseTeam(playerId) then return false end
	local team = tonumber(event.team)
	if team ~= (DOTA_TEAM_GOODGUYS or 2) and team ~= (DOTA_TEAM_BADGUYS or 3) then return end

	local count=0
	for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
		if id~=playerId and self:ValidPlayer(id) and PlayerResource:GetTeam(id)==team then count=count+1 end
	end
	if count>=5 then return false end
	if PlayerResource and PlayerResource.SetCustomTeamAssignment then
		PlayerResource:SetCustomTeamAssignment(playerId, team)
	end

	Log:Info("setup_manager", "Player %d joined team %d", playerId, team)
	self:BroadcastSetupState()
end

function EnfosSetupManager:OnStartGame(event)
	local playerId = event and event.PlayerID
	Log:Info("setup_manager", "Start event received: player=%s", tostring(playerId))
	if not self:CanConfigure(playerId) then return false end
	Log:Info("setup_manager", "Start Game requested by player %d", playerId)

	return self:FinishSetup("host")
end

function EnfosSetupManager:OnLockInHero(event)
	if not event or not event.hero_name then return end
	local playerId = event.PlayerID
	Log:Info("setup_manager", "Hero request: player=%s phase=%s team=%s hero=%s", tostring(playerId), tostring(GameRules:State_Get()), tostring(self:ValidPlayer(playerId) and PlayerResource:GetTeam(playerId)), tostring(event.hero_name))
	if not self:ValidPlayer(playerId) or GameRules:State_Get() ~= DOTA_GAMERULES_STATE_HERO_SELECTION then
		Log:Warn("setup_manager", "Hero request rejected: invalid player or phase")
		return false
	end
	self:ReconcileHeroSelections()
	if self.playerPicks[playerId] or self.pendingPicks[playerId] then return false end
	local heroName = tostring(event.hero_name)

	-- Verify hero is in roster
	local validHero = false
	for _, h in ipairs(self.HERO_ROSTER) do
		if h.id == heroName then
			validHero = true
			break
		end
	end
	if not validHero then
		Log:Warn("setup_manager", "Invalid hero pick attempted: %s", heroName)
		return
	end

	local team = (PlayerResource and PlayerResource.GetTeam) and PlayerResource:GetTeam(playerId) or (DOTA_TEAM_GOODGUYS or 2)

	if team ~= 2 and team ~= 3 then Log:Warn("setup_manager", "Hero request rejected: player has no playing team") return false end
	-- Check same-team duplicate restriction
	if self.teamPicks[team] and self.teamPicks[team][heroName] then
		Log:Warn("setup_manager", "Same team duplicate hero rejected: %s for team %d", heroName, team)
		return
	end
	for _, request in pairs(self.pendingPicks) do
		if request.team == team and request.hero == heroName then return false end
	end

	local player = PlayerResource.GetPlayer and PlayerResource:GetPlayer(playerId)
	if not player or (player.IsNull and player:IsNull()) or not player.SetSelectedHero then return false end
	-- Reserve before the native call: it may emit a synchronous event or cause
	-- another request to reenter. Failed/unacknowledged calls cannot lock the UI.
	local request = {hero=heroName, team=team, deadline=Time()+self.PICK_ACK_TIMEOUT}
	self.pendingPicks[playerId] = request
	local ok, err = pcall(player.SetSelectedHero, player, heroName)
	if not ok then
		if self.pendingPicks[playerId] == request then self.pendingPicks[playerId] = nil end
		Log:Warn("setup_manager", "Native hero request failed: player=%d hero=%s error=%s", playerId, heroName, tostring(err))
	end

	self:BroadcastHeroSelectionState()
	return self.playerPicks[playerId] == heroName or (ok and self.pendingPicks[playerId] == request)
end

function EnfosSetupManager:BroadcastSetupState()
	local playersData = {}
	for pid=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
		if self:ValidPlayer(pid) then
			playersData[tostring(pid)]={player_id=pid,team=PlayerResource:GetTeam(pid),
				name=PlayerResource.GetPlayerName and PlayerResource:GetPlayerName(pid) or ""}
		end
	end

	local diffInfo = self.DIFFICULTIES[self.selectedDifficulty] or self.DIFFICULTIES.normal
	local stateData = {
		difficulty = self.selectedDifficulty,
		difficulty_name = diffInfo.name,
		hp_multiplier = diffInfo.hp_mult,
		detail_label = diffInfo.label,
		is_setup_complete = self.isSetupComplete,
		remaining_time = math.max(0, math.floor(self.setupRemainingTime)),
		players = playersData,
	}

	return self:Publish("game_setup", "state", stateData)
end

function EnfosSetupManager:BroadcastHeroSelectionState()
	self:ReconcileHeroSelections()
	local picksData = {}
	for pid, h in pairs(self.playerPicks) do
		picksData[tostring(pid)] = h
	end

	local stateData = {
		remaining_time = math.max(0, math.floor(self.heroSelectionRemainingTime)),
		picks = picksData,
	}

	return self:Publish("hero_selection_state", "state", stateData)
end

return EnfosSetupManager
