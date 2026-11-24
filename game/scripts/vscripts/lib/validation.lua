local Validation = {}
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
