-- Test-only fresh Wave/Life/Boss fixture state; callers own the fake engine/peers.
-- Production Init only rebinds live state. This is not a VM-lifetime proof.
local Fresh = {}
local function clearLife(manager)
    for _, field in ipairs({'life','isGameOver','waveManager','pendingPublication','leakEffectFailures'}) do manager[field] = nil end
end
function Fresh.Life(manager, waveManager)
    clearLife(manager)
    return manager:Init(waveManager)
end
function Fresh.Boss(manager)
    manager.activeBosses = nil
    return manager:Init()
end
function Fresh.Wave(manager)
    for _, field in ipairs({'currentWave','matchConfig','state','stateTimer','activeCreeps','pendingBatches',
        'waveProgress','creepWaveRows','spawnBlocked','spawnFailureWait','spawnPlans','wavePlayers',
        'batchSpawnTimer','waveBatchInterval','bossResources','bossResourcePlan','bossResourceWait',
        'difficulty','pendingPublication','stateInitialized','resourceWarmupInitialized','initializing',
        'thinkerSession','thinkerRunning'}) do manager[field] = nil end
    -- The fixture keeps its same fake event bus; registered input handles remain.
    -- Old thinker/resource callbacks lose ownership of the new fixture state.
    clearLife(require('waves/life_core'))
    require('bosses/boss_framework').activeBosses = nil
    return manager:Init()
end
return Fresh
