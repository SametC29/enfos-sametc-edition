-- Callback-authorized resource loading; retry only errored submissions, never
-- a merely slow accepted request. No unit creation or per-unit thinker.
local Log = require('lib/log')
local Gate = {}
Gate.__index = Gate
local RETRY_SECONDS, MAX_ATTEMPTS = 5, 3
Gate.VERSION = 'resource-submission-recovery-2026-11-27-1'
Gate.RETRY_SECONDS, Gate.MAX_ATTEMPTS = RETRY_SECONDS, MAX_ATTEMPTS

local function log(level, message, ...)
    pcall(Log[level], Log, 'boss_resources', message, ...)
end

function Gate.New()
    return setmetatable({units = {}}, Gate)
end

function Gate:RequestPlan(plan)
    local now = GameRules and GameRules.GetGameTime and GameRules:GetGameTime() or 0
    for _, entry in ipairs(plan or {}) do
        local name = entry.unit_name
        local state = self.units[name]
        local retry = state and not state.ready and state.failed and not state.inFlight
            and (state.attempts or 1) < MAX_ATTEMPTS and now >= (state.retryAfter or 0)
        if not state or retry then
            state = state or {ready = false, attempts = 0}
            self.units[name] = state
            state.attempts = (state.attempts or 1) + 1
            state.failed, state.inFlight, state.retryAfter = false, true, nil
            log('Info', 'Precache requested: %s attempt=%d', name, state.attempts)
            local ok, err = pcall(PrecacheUnitByNameAsync, name, function()
                if state.ready then return end
                state.ready, state.failed, state.inFlight, state.retryAfter = true, false, false, nil
                log('Info', 'Precache completed: %s', name)
            end)
            if not ok then
                state.inFlight = false
                if not state.ready then
                    state.failed, state.retryAfter = true, now + RETRY_SECONDS
                end
                if state.attempts == 1 or state.attempts == MAX_ATTEMPTS then
                    log('Error', 'Precache submission error: unit=%s attempt=%d/%d completed=%s error=%s',
                        name, state.attempts, MAX_ATTEMPTS, tostring(state.ready), err)
                end
            end
        end
    end
end

function Gate:IsPlanReady(plan)
    for _, entry in ipairs(plan or {}) do
        local state = self.units[entry.unit_name]
        if not state or not state.ready then return false end
    end
    return true
end

return Gate
