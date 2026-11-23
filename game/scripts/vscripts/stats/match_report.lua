-- Match-local combat evidence. Aggregate scheduled waves without retaining units.
require("lib/log")

local Report = {SCHEMA_VERSION = 2}
local LANES = {left = true, right = true, center = true, unknown = true}

local function seconds(value)
    return math.floor(math.max(0, value) * 10 + 0.5) / 10
end

local function encode(value)
    return tostring(value):gsub("[^%w_.%-]", function(character)
        return string.format("%%%02X", string.byte(character))
    end)
end

function Report:Emit(event, values)
    local fields = {"schema=" .. self.SCHEMA_VERSION, "event=" .. event}
    local keys = {}
    for key in pairs(values) do
        if key ~= "schema" then keys[#keys + 1] = key end
    end
    table.sort(keys)
    for _, key in ipairs(keys) do fields[#fields + 1] = key .. "=" .. encode(values[key]) end
    Log:Info("match_report", "ENFOS_METRIC " .. table.concat(fields, " "))
end

function Report:Init()
    if self.initialized then return end
    self.initialized = true
    self.teams = {}
    for _, team in ipairs({2, 3}) do
        self.teams[team] = {team = team, players = 0, waves = {}, life_lost = 0,
            left = 0, right = 0, center = 0, unknown = 0, reached_wave = 0,
            ascended_count = 0, first_ascended_s = -1, worst_wave = 0, worst_wave_life = 0}
    end
    CustomNetTables:SetTableValue("match_report", "status", {ready = 0, schema = self.SCHEMA_VERSION})
end

function Report:Elapsed()
    return seconds(GameRules:GetGameTime() - self.startedAt)
end

function Report:WaveStarted(wave, config, players, plans)
    if not self.initialized or self.finished then return end
    if wave < 1 or wave > 60 or wave % 1 ~= 0 then return end
    if not self.startedAt then
        self.startedAt = GameRules:GetGameTime()
        self.config = config
        local fields = {radiant_players = players[2] or 0, dire_players = players[3] or 0}
        for key, value in pairs(config) do
            if type(value) ~= "table" then fields["config_" .. key] = value end
        end
        self:Emit("match_start", fields)
    end
    for _, team in ipairs({2, 3}) do
        local data = self.teams[team]
        local count = players[team] or 0
        if count > 0 and not data.waves[wave] then
            local planned = 0
            for _, entry in ipairs(plans and plans[team] or {}) do planned = planned + entry.count end
            data.players = math.max(data.players, count)
            data.reached_wave = math.max(data.reached_wave, wave)
            data.waves[wave] = {team = team, wave = wave, players = count,
                started_s = self:Elapsed(), planned = planned, spawning_finished = 0,
                spawned = 0, killed = 0, leaked = 0,
                removed = 0, alive = 0, life_lost = 0, left = 0, right = 0,
                center = 0, unknown = 0, boss_kill_s = -1, boss_name = "",
                resolved_s = -1}
        end
    end
end

function Report:Spawned(unit)
    if not self.startedAt or self.finished or unit.enfosReportTracked then return end
    local data = self.teams[unit.defendingTeam]
    local row = data and data.waves[unit.waveNumber]
    if not row then return end
    unit.enfosReportTracked = true
    unit.enfosReportSpawnedAt = GameRules:GetGameTime()
    row.spawned = row.spawned + 1
    row.alive = row.alive + 1
    if unit.isBoss then row.boss_name = unit:GetUnitName() end
end

function Report:UnitRemoved(unit, outcome)
    if not self.startedAt or self.finished or not unit.enfosReportTracked or unit.enfosReportRemoved then return end
    local data = self.teams[unit.defendingTeam]
    local row = data and data.waves[unit.waveNumber]
    if not row then return end
    unit.enfosReportRemoved = true
    row.alive = math.max(0, row.alive - 1)
    local result = outcome == "killed" and "killed" or outcome == "leaked" and "leaked" or "removed"
    row[result] = row[result] + 1
    if unit.isBoss and result == "killed" then
        row.boss_kill_s = seconds(GameRules:GetGameTime() - unit.enfosReportSpawnedAt)
    end
    self:UpdateResolution(row)
end

function Report:UpdateResolution(row)
    if row.spawning_finished == 1 and row.alive == 0 and row.spawned > 0 and row.resolved_s < 0 then
        row.resolved_s = self:Elapsed()
    end
end

-- Called after the last batch. Early zero-alive gaps between batches are not clears.
function Report:SpawningFinished(wave)
    if not self.startedAt or self.finished then return end
    for _, team in ipairs({2, 3}) do
        local row = self.teams[team].waves[wave]
        if row then
            row.spawning_finished = 1
            self:UpdateResolution(row)
        end
    end
end

function Report:LifeDamage(team, amount, unit)
    if not self.startedAt or self.finished or amount <= 0 then return end
    local data = self.teams[team]
    if not data then return end
    local lane = unit and unit.laneName or "unknown"
    if not LANES[lane] then lane = "unknown" end
    data.life_lost = data.life_lost + amount
    data[lane] = data[lane] + amount
    local row = unit and data.waves[unit.waveNumber]
    if row then
        row.life_lost = row.life_lost + amount
        row[lane] = row[lane] + amount
        if row.life_lost > data.worst_wave_life then
            data.worst_wave = row.wave
            data.worst_wave_life = row.life_lost
        end
    end
end

function Report:AscendedPurchased(playerID, item)
    if not self.startedAt or self.finished then return end
    local team = PlayerResource:GetTeam(playerID)
    local data = self.teams[team]
    if not data then return end
    data.ascended_count = data.ascended_count + 1
    if data.first_ascended_s < 0 then data.first_ascended_s = self:Elapsed() end
    self:Emit("ascended_purchase", {team = team, item = item, elapsed_s = self:Elapsed()})
end

function Report:Finish(result, winner)
    if not self.startedAt or self.finished then return end
    self.finished = true
    local duration = self:Elapsed()
    for _, team in ipairs({2, 3}) do
        local data = self.teams[team]
        local waveIDs = {}
        for wave = 1, 60 do
            local row = data.waves[wave]
            if row then
                waveIDs[#waveIDs + 1] = wave
                CustomNetTables:SetTableValue("match_report", team .. "_" .. wave, row)
                self:Emit("wave_result", row)
            end
        end
        local summary = {}
        for key, value in pairs(data) do
            if key ~= "waves" then summary[key] = value end
        end
        summary.wave_ids = table.concat(waveIDs, ",")
        CustomNetTables:SetTableValue("match_report", "team_" .. team, summary)
        self:Emit("team_result", summary)
    end
    local status = {ready = 1, schema = self.SCHEMA_VERSION, result = result,
        winner = winner or 0, duration_s = duration, balance_version = self.config.version,
        difficulty = self.config.difficulty}
    CustomNetTables:SetTableValue("match_report", "status", status)
    self:Emit("match_end", status)
end

-- Optional reporting must never interrupt spawning, purchases or match resolution.
for _, name in ipairs({"Init", "WaveStarted", "Spawned", "UnitRemoved", "SpawningFinished",
    "LifeDamage", "AscendedPurchased", "Finish"}) do
    local implementation = Report[name]
    Report[name] = function(self, ...)
        if self.failed then return end
        local ok, err = pcall(implementation, self, ...)
        if not ok then
            self.failed = true
            Log:Error("match_report", "Reporting stopped after %s failed: %s", name, tostring(err))
        end
    end
end

return Report
