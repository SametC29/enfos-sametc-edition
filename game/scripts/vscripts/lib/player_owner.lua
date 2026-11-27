-- Shared read-only attribution. No unit registry, cached owner or gameplay state.
local Validation = require("lib/validation")
local Log = require("lib/log")
local MAX_DEPTH = 8
local Owner = {VERSION="player-owner-resolution-2026-11-27-1", MAX_DEPTH=MAX_DEPTH, lookupFailures=0}

local function resolve(entity)
    for _ = 1, MAX_DEPTH do
        if not entity or entity:IsNull() then return -1 end
        if entity.GetPlayerOwnerID then
            local id = entity:GetPlayerOwnerID()
            if Validation.PlayerID(id) then return id end
        end
        if entity.GetPlayerID then
            local id = entity:GetPlayerID()
            if Validation.PlayerID(id) then return id end
        end
        local parent = entity.GetOwner and entity:GetOwner() or nil
        if parent == entity then return -1 end
        entity = parent
    end
    return -1
end

function Owner.Resolve(entity)
    local ok, id = pcall(resolve, entity)
    if ok then return id end
    -- An unknown killer must not interrupt shared rewards or hostile cleanup.
    -- Keep a scalar diagnostic only; do not guess an owner or replay a bonus.
    Owner.lookupFailures = Owner.lookupFailures + 1
    if Owner.lookupFailures == 1 then
        pcall(function()
            Log:Warn("system", "player_owner_lookup_failed version=%s error=%s",
                Owner.VERSION, tostring(id):sub(1, 512))
        end)
    end
    return -1
end

return Owner
