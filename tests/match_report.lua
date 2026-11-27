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
local nextUnitIndex=0
local function unit(wave, lane, boss, index)
    nextUnitIndex=nextUnitIndex+1
    local unitIndex=index or nextUnitIndex
    return {defendingTeam = 2, waveNumber = wave, laneName = lane, isBoss = boss,
        entindex = function() return unitIndex end,
        IsNull = function(self) return self.invalid or false end, IsAlive = function(self) return not self.dead end,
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
require('tests/lib/wave_fixture').Life(Life,{OnCreepRemoved = function(_, target) Report:UnitRemoved(target, "leaked") end})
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
require('tests/lib/wave_fixture').Life(Life,nil)
local original = CustomNetTables.SetTableValue
CustomNetTables.SetTableValue = function(_, name, key, value)
    if name == "match_report" then error("mock transport failure") end
    original(nil, name, key, value)
end
Life:ApplyDamage(2, 100, "fixture", "fixture")
assert(not Report.failed and Report.finished and GameRules.winner == 3 and Life.isGameOver,
    "optional delivery failure must preserve both the collected report and match resolution")
local emittedBeforeRecovery = #messages
CustomNetTables.SetTableValue = original
assert(Report:RetryPublications() and next(Report.pendingPublications) == nil)
assert(tables["match_report/status"].ready == 1 and tables["match_report/status"].result == "elimination")
assert(tables["match_report/2_60"].wave == 60 and #messages == emittedBeforeRecovery,
    "retry must deliver the bounded final history without replaying metrics")
print("PASS bounded wave history and telemetry failure isolation")

CustomNetTables.SetTableValue=original
reset()
Report:WaveStarted(1,config,{[2]=1,[3]=1})
Report:WaveStarted(2,config,{[2]=1,[3]=1})
Report:SpawningFinished(1);Report:SpawningFinished(2)
local first=unit(1,'left',false,901)
Report:Spawned(first)
local originalIndex=first:entindex()
first.invalid=true;first.entindex=function() error('null handle must not be queried') end
assert(type(Report.EntityRemoved)=='function','reporter needs handle-free removal by captured index')
Report:EntityRemoved(2,originalIndex,1);Report:EntityRemoved(2,originalIndex,1)
assert(Report.teams[2].waves[1].alive==0 and Report.teams[2].waves[1].removed==1)
assert(Report.teams[2].waves[1].resolved_s>=0 and not Report.failed)

local replacement=unit(2,'right',false,901)
Report:Spawned(replacement);Report:Spawned(replacement)
Report:EntityRemoved(2,901,1) -- Old-wave pruning must not consume the new wave's slot.
assert(Report.teams[2].waves[2].alive==1 and Report.teams[2].waves[2].spawned==1)
first.invalid=false;Report:UnitRemoved(first,'killed')
assert(Report.teams[2].waves[2].alive==1 and Report.teams[2].waves[1].killed==0)
replacement.defendingTeam=3;replacement.waveNumber=1
Report:UnitRemoved(replacement,'killed')
assert(Report.teams[2].waves[2].alive==0 and Report.teams[2].waves[2].killed==1,'spawn attribution must stay frozen')

local displaced=unit(1,'left',false,902);Report:Spawned(displaced)
local otherTeam=unit(2,'right',false,902);otherTeam.defendingTeam=3;Report:Spawned(otherTeam)
assert(Report.teams[2].waves[1].removed==2,'reusing a live report slot resolves its old snapshot once')
Report:EntityRemoved(2,902,1);Report:UnitRemoved(displaced,'killed')
assert(Report.teams[3].waves[2].alive==1)
Report:UnitRemoved(otherTeam,'killed');Report:UnitRemoved(otherTeam,'killed')
assert(Report.teams[3].waves[2].alive==0 and Report.teams[3].waves[2].killed==1)

local retained=unit(1,'left',false,903);Report:Spawned(retained)
Report:Finish('ended',0)
assert(next(Report.liveUnits)==nil,'finish must release live snapshot metadata')
reset();Report:WaveStarted(1,config,{[2]=1,[3]=0})
local newSession=unit(1,'left',false,903);Report:Spawned(newSession)
Report:UnitRemoved(retained,'killed')
assert(Report.teams[2].waves[1].alive==1,'old match handles cannot change a fresh reporter session')
Report:UnitRemoved(newSession,'killed')
for n=1,100 do
    local temporary=unit(1,'left',false,904)
    Report:Spawned(temporary)
    local count=0;for _ in pairs(Report.liveUnits) do count=count+1 end
    assert(count==1,'snapshot memory must follow live indices, not historical spawns')
    Report:UnitRemoved(temporary,'removed')
    assert(next(Report.liveUnits)==nil)
end
assert(not Report.failed)
print('PASS report snapshot lifetime and invalid-handle cleanup (mock engine)')
