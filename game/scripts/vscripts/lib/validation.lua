local Validation = {}
Validation.PLAYER_ID_VERSION = "match-player-ids-2026-11-26-1"
Validation.SELECTED_HERO_VERSION = "selected-hero-authority-2026-11-28-1"
-- Match ledgers use non-spectator slots, not all 64 connected-client IDs.
-- Validate shape/range before invoking native APIs with an int parameter.
function Validation.PlayerID(value)
    return type(value) == "number" and value >= 0 and value < (DOTA_MAX_TEAM_PLAYERS or 24)
        and value == math.floor(value) and PlayerResource ~= nil
        and PlayerResource:IsValidPlayerID(value) or false
end

local HERO_METHODS = {"IsNull", "IsRealHero", "IsIllusion", "IsClone", "IsTempestDouble", "GetPlayerID", "GetTeamNumber"}

-- Read-only current-actor authority, shared by discovery and direct delivery.
-- An expected actor must remain selected; never redirect its operation to a
-- replacement. Capture the native service so a callback cannot change owners.
local function selectedHero(id, expected, players, alive)
    if not players or players ~= PlayerResource or type(players.IsValidPlayerID) ~= "function"
        or type(players.GetSelectedHeroEntity) ~= "function" or type(players.GetTeam) ~= "function" then return nil end
    if id == nil and expected ~= nil then
        if (type(expected) ~= "table" and type(expected) ~= "userdata")
            or type(expected.IsNull) ~= "function" or expected:IsNull() ~= false
            or type(expected.GetPlayerID) ~= "function" then return nil end
        id = expected:GetPlayerID()
    end
    if not Validation.PlayerID(id) or players ~= PlayerResource then return nil end
    local hero = players:GetSelectedHeroEntity(id)
    if not hero or (expected ~= nil and hero ~= expected)
        or (type(hero) ~= "table" and type(hero) ~= "userdata") then return nil end
    for _, method in ipairs(HERO_METHODS) do
        if type(hero[method]) ~= "function" then return nil end
    end
    if hero:IsNull() ~= false or not hero:IsRealHero() or hero:IsIllusion() or hero:IsClone()
        or hero:IsTempestDouble() or hero.isBoss or hero:GetPlayerID() ~= id then return nil end
    local team = hero:GetTeamNumber()
    if (team ~= (DOTA_TEAM_GOODGUYS or 2) and team ~= (DOTA_TEAM_BADGUYS or 3))
        or players:GetTeam(id) ~= team then return nil end
    if alive and (type(hero.IsAlive) ~= "function" or hero:IsAlive() ~= true) then return nil end
    if players ~= PlayerResource or not players:IsValidPlayerID(id)
        or players:GetSelectedHeroEntity(id) ~= hero or hero:IsNull() ~= false
        or players ~= PlayerResource then return nil end
    return hero, id
end

function Validation.SelectedHero(id, expected, players, alive)
    local ok, hero, playerId = pcall(selectedHero, id, expected, players or PlayerResource, alive)
    if ok then return hero, playerId end
    Validation.selectedHeroLookupFailures = (Validation.selectedHeroLookupFailures or 0) + 1
    if Validation.selectedHeroLookupFailures == 1 then
        pcall(function()
            require("lib/log"):Warn("system", "selected_hero_lookup_failed version=%s error=%s",
                Validation.SELECTED_HERO_VERSION, tostring(hero):sub(1,512))
        end)
    end
    return nil
end
function Validation.Finite(value)
    local n = tonumber(value)
    return n and n == n and n > -math.huge and n < math.huge and n or nil
end
function Validation.Amount(value)
    local n = Validation.Finite(value)
    if not n or n <= 0 or n > 100000000 then return nil end
    return math.floor(n)
end

-- Player-requested writes stop during pause and after the authoritative match
-- end, even before the engine has advanced to POST_GAME. Pregame is preserved.
function Validation.CanMutateMatch(finished)
    if finished or not GameRules or not GameRules.State_Get or not GameRules.IsGamePaused
        or not DOTA_GAMERULES_STATE_POST_GAME then return false end
    return GameRules:State_Get() < DOTA_GAMERULES_STATE_POST_GAME and not GameRules:IsGamePaused()
end
return Validation
