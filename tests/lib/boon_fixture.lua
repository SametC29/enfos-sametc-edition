-- Test-only fresh-match boundary. Production Init preserves the current match.
-- Keep the registered callback for this same fake native event manager; replace
-- vote objects so callbacks from the previous fixture cannot resolve new votes.
return function(manager, waveManager, economyManager, spellbringerService)
    local cleanup = {}
    for _, team in ipairs({2, 3}) do
        local _, active = manager:GetHeroBonuses(team)
        if active then cleanup[#cleanup + 1] = team end
    end
    for _, field in ipairs({"teamStacks", "teamHistory", "recentCandidates", "activeVotes",
        "pendingVotes", "voteWaves", "finished", "rhythmWave", "rhythmStartedAt",
        "pendingPublications", "waveManager", "economyManager", "spellbringerService"}) do
        manager[field] = nil
    end
    manager:Init(waveManager, economyManager, spellbringerService)
    for _, team in ipairs(cleanup) do manager:RefreshTeamHeroes(team) end
end
