-- Test-only new selection/setup domains; callers own the native clock/players.
-- Keep the same fake bus/handles. This is not a production reset or VM proof.
local Fresh = {}
function Fresh.Selection(manager)
    manager.playerPicks, manager.pendingPicks, manager.teamPicks = nil, nil, nil
    return manager:Init()
end
function Fresh.Setup(manager, waveManager)
    for _, field in ipairs({'waveManager','selectedDifficulty','setupRemainingTime',
        'heroSelectionRemainingTime','isSetupComplete','finishRequested','finishFailureLogged',
        'pendingPublications','playerPicks','pendingPicks','teamPicks','initializing',
        'thinkerSession','thinkerRunning'}) do manager[field] = nil end
    return manager:Init(waveManager)
end
return Fresh
