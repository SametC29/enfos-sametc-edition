package.path = "game/scripts/vscripts/?.lua;" .. package.path

local now = 100
local tables, messages = {}, {}
function Vector(x, y, z) return {x = x, y = y, z = z} end
function EmitGlobalSound() end
function ScreenShake() end
function UTIL_Remove(unit) unit.removed = true end
GameRules = {GetGameTime = function() return now end,
    SetGameWinner = function(self, team) self.winner = team end}
PlayerResource = {GetTeam = function(_, player) return player == 0 and 2 or 3 end}
CustomNetTables = {SetTableValue = function(_, name, key, value)
    assert(name == "match_report" or name == "wave_info")
    tables[name .. "/" .. key] = value
end}
local Report = require("stats/match_report")
local Life = require("waves/life_core")
Log.Info = function(_, _, message) messages[#messages + 1] = message end
local config = {version = "fixture-1", difficulty = "normal", solo = false, hp = 1}
local function reset()
    Report.initialized, Report.startedAt, Report.finished, Report.failed = nil, nil, nil, nil
    Report:Init()
    assert(not Report.failed)
end
local function unit(wave, lane, boss)
    return {defendingTeam = 2, waveNumber = wave, laneName = lane, isBoss = boss,
        IsNull = function() return false end, IsAlive = function(self) return not self.dead end,
        GetUnitName = function() return boss and "npc_dota_hero_sven" or "enfos_creep_soldier" end,
        ForceKill = function(self) self.dead = true end}
end

reset()
Report:AscendedPurchased(0, "item_ascended_fixture")
Report:Finish("ended", 0)
assert(not Report.startedAt and tables["match_report/status"].ready == 0)
Report:WaveStarted(1, config, {[2] = 1, [3] = 1})
now = 110
local old = unit(1, "left", false)
Report:Spawned(old)
Report:Spawned(old)
assert(Report.teams[2].waves[1].spawned == 1)
Report:WaveStarted(2, config, {[2] = 1, [3] = 1})
Report:LifeDamage(2, 3, old)
Report:UnitRemoved(old, "leaked")
Report:UnitRemoved(old, "killed")
assert(Report.teams[2].waves[1].life_lost == 3)
assert(Report.teams[2].waves[2].life_lost == 0)
assert(Report.teams[2].waves[1].leaked == 1)
assert(Report.teams[2].waves[1].resolved_s == -1, "batch gaps must not resolve a wave")
now = 111
Report:SpawningFinished(1)
assert(Report.teams[2].waves[1].resolved_s == 11)
Report:WaveStarted(2, config, {[2] = 1, [3] = 1})
assert(Report.teams[2].waves[2].started_s == 10, "repeat notification must preserve the first start")
now = 120
Report:WaveStarted(5, config, {[2] = 1, [3] = 1})
now = 130
local boss = unit(5, "center", true)
Report:Spawned(boss)
Report:SpawningFinished(5)
now = 142.5
Report:UnitRemoved(boss, "killed")
Report:UnitRemoved(boss, "killed")
assert(Report.teams[2].waves[5].boss_kill_s == 12.5, "Boss resource wait is not combat time")
Report:AscendedPurchased(0, "item_ascended_fixture")
now = 150
Report:AscendedPurchased(0, "item_ascended_other")
assert(Report.teams[2].first_ascended_s == 42.5 and Report.teams[2].ascended_count == 2)
Report:Finish("completed", 0)
local before = #messages
Report:Finish("ended", 3)
Report:LifeDamage(2, 9, old)
assert(#messages == before and Report.teams[2].life_lost == 3)
assert(tables["match_report/status"].ready == 1 and tables["match_report/status"].result == "completed")
assert(tables["match_report/2_5"].boss_kill_s == 12.5)
assert(tables["match_report/team_2"].left == 3 and tables["match_report/team_3"].life_lost == 0)
assert(tables["match_report/status"].schema == 2)
assert(tables["match_report/team_2"].wave_ids == "1,2,5")
assert(tables["match_report/team_3"].wave_ids == "1,2,5")
assert(not Report.failed)
print("PASS report delayed-wave attribution, batch completion, Boss timing, replay guards and final state")

reset()
Report:WaveStarted(5, config, {[2] = 1, [3] = 0})
Life:Init({OnCreepRemoved = function(_, target) Report:UnitRemoved(target, "leaked") end})
Life.life[2] = 2
local terminal = unit(5, "center", true)
Report:Spawned(terminal)
Report:SpawningFinished(5)
Life:ProcessLeak(terminal, 2)
Life:ProcessLeak(terminal, 2)
assert(GameRules.winner == 3 and Life:GetLife(2) == 0)
assert(tables["match_report/2_5"].leaked == 1 and tables["match_report/2_5"].alive == 0)
assert(tables["match_report/2_5"].boss_kill_s == -1)
assert(tables["match_report/team_2"].life_lost == 2, "overkill records actual Life lost")
assert(tables["match_report/team_2"].wave_ids == "5")
assert(tables["match_report/team_3"].wave_ids == "")
assert(tables["match_report/status"].result == "elimination")
assert(not Report.failed)
print("PASS terminal leak is finalized once before game over with capped Life loss")

reset()
Report:WaveStarted(1, config, {[2] = 1, [3] = 0})
for wave = 2, 60 do Report:WaveStarted(wave, config, {[2] = 1, [3] = 0}) end
Report:WaveStarted(61, config, {[2] = 1, [3] = 0})
assert(Report.teams[2].reached_wave == 60 and not Report.teams[2].waves[61])
Life:Init(nil)
local original = CustomNetTables.SetTableValue
CustomNetTables.SetTableValue = function(_, name, key, value)
    if name == "match_report" then error("mock transport failure") end
    original(nil, name, key, value)
end
Life:ApplyDamage(2, 100, "fixture", "fixture")
assert(Report.failed and GameRules.winner == 3 and Life.isGameOver,
    "optional report failure must preserve match resolution")
print("PASS bounded wave history and telemetry failure isolation")
