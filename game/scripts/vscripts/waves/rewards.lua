local Rewards = {VERSION="wave-reward-lifecycle-2026-11-26-1",
    PARTICIPATION_VERSION="match-participation-2026-11-27-1",
    INITIALIZATION_VERSION="wave-reward-initialization-2026-11-27-1",
    DELIVERY_VERSION="wave-reward-delivery-2026-11-27-1",goldCarry={}, xpCarry={}}
local Boons = require("boons/boon_manager")
local PlayerOwner = require("lib/player_owner")
local function playerSlot(id)
    return type(id) == "number" and id >= 0 and id < (DOTA_MAX_TEAM_PLAYERS or 24) and id == math.floor(id)
end

function Rewards:Players(team)
    local result = {}
    if team ~= nil and team ~= 2 and team ~= 3 then return result end
    for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
        if PlayerResource:IsValidPlayerID(id) then
            local playerTeam = PlayerResource:GetTeam(id)
            if (playerTeam == 2 or playerTeam == 3) and (team == nil or playerTeam == team) then
                local connection = PlayerResource:GetConnectionState(id)
                if connection ~= (DOTA_CONNECTION_STATE_ABANDONED or 4) then
                    local eligible = connection == (DOTA_CONNECTION_STATE_CONNECTED or 2)
                    if not eligible and PlayerResource.GetSelectedHeroEntity then
                        local hero = PlayerResource:GetSelectedHeroEntity(id)
                        -- A dead hero still participates; a deleted native handle does not.
                        eligible = hero and hero.IsNull and not hero:IsNull()
                    end
                    if eligible then result[#result+1] = id end
                end
            end
        end
    end
    return result
end

function Rewards:Init()
    -- Same-object initialization belongs to this match, including callbacks
    -- currently reserving a native credit. It is not a financial reset.
    self.goldCarry = self.goldCarry or {}
    self.xpCarry = self.xpCarry or {}
    self.goldInFlight = self.goldInFlight or {}
    self.xpInFlight = self.xpInFlight or {}
    self.creditFailures = self.creditFailures or {}
    -- Keep already loaded authored rewards stable. A missing first read remains
    -- retryable; it must not latch an empty fallback as successfully loaded data.
    if not self.units or next(self.units) == nil then
        self.units = LoadKeyValues("scripts/npc/npc_units_custom.txt")
    end
end

function Rewards:Configure(unit, name, rewardTemplateName)
	local units = self.units or {}
	local kv = units[name] or units[rewardTemplateName] or {}
    unit.enfosGold = RandomInt(tonumber(kv.BountyGoldMin) or 0, tonumber(kv.BountyGoldMax) or 0)
    unit.enfosXP = tonumber(kv.BountyXP) or 0
    -- Native last-hit/radius payouts would duplicate the shared award.
    unit:SetMinimumGoldBounty(0); unit:SetMaximumGoldBounty(0); unit:SetDeathXP(0)
end

function Rewards:Estimate(plan)
    local out={count=0,goldMin=0,goldMax=0,xp=0}
    for _,entry in ipairs(plan) do
        local units=self.units or {}
        local kv=units[entry.unit_name] or units[entry.boss_reward_name] or {}
        out.count=out.count+entry.count
        out.goldMin=out.goldMin+entry.count*(tonumber(kv.BountyGoldMin) or 0)
        out.goldMax=out.goldMax+entry.count*(tonumber(kv.BountyGoldMax) or 0)
        out.xp=out.xp+entry.count*(tonumber(kv.BountyXP) or 0)
    end
    return out
end

function Rewards:Credit(id, gold, xp)
    if not playerSlot(id) or Boons:StopIfFinished() then return false end
    self.goldCarry[id] = (self.goldCarry[id] or 0)+gold
    self.xpCarry[id] = (self.xpCarry[id] or 0)+xp
    local goldDone = self:FlushGold(id)
    local xpDone = self:FlushXP(id)
    return goldDone and xpDone
end

-- Aggregate diagnostics only, never a payout queue. A thrown native mutation
-- may already have applied; replaying it can mint duplicate Gold or XP.
function Rewards:RecordCreditFailure(id, resource, amount, err)
    if not playerSlot(id) then return end
    if resource ~= "gold" and resource ~= "xp" and resource ~= "xpLookup" then return end
    self.creditFailures = self.creditFailures or {}
    local record = self.creditFailures[id] or {}
    self.creditFailures[id] = record
    record[resource] = (record[resource] or 0)+amount
    local key = resource .. "Failures"
    record[key] = (record[key] or 0)+1
    if record[key] == 1 then
        pcall(Log.Error, Log, "rewards",
            "Reward delivery failed: player=%d resource=%s attempted=%d outcome=%s version=%s error=%s",
            id, resource, amount, resource == "xpLookup" and "deferred" or "unconfirmed",
            self.DELIVERY_VERSION, tostring(err):sub(1,512))
    end
end

function Rewards:FlushGold(id)
    if not playerSlot(id) or Boons:StopIfFinished() then return false end
    self.goldInFlight = self.goldInFlight or {}
    if self.goldInFlight[id] then return false end
    local pending = self.goldCarry[id] or 0
    local amount = math.floor(pending+0.000001)
    if amount <= 0 then return true end
    if not PlayerResource or not PlayerResource.ModifyGold then return false end
    self.goldCarry[id] = pending-amount
    self.goldInFlight[id] = true
    local ok, err = pcall(PlayerResource.ModifyGold, PlayerResource, id, amount, true, DOTA_ModifyGold_CreepKill)
    self.goldInFlight[id] = nil
    if not ok then self:RecordCreditFailure(id,"gold",amount,err) end
    return ok
end

-- The existing main update also reaches connected slots without a hero. Only
-- known-unattempted whole Gold is retried; fractional and uncertain sums are not.
function Rewards:FlushGoldCredits()
    if Boons:StopIfFinished() then return false end
    local complete = true
    for id in pairs(self.goldCarry or {}) do
        if not self:FlushGold(id) then complete = false end
    end
    return complete
end

function Rewards:FlushXP(id)
    if not playerSlot(id) or Boons:StopIfFinished() then return false end
    self.xpInFlight = self.xpInFlight or {}
    if self.xpInFlight[id] then return false end
    local pending = self.xpCarry[id] or 0
    local amount = math.floor(pending+0.000001)
    if amount<=0 then return true end
    if not PlayerResource or not PlayerResource.GetSelectedHeroEntity then return false end
    self.xpInFlight[id] = true
    local found, hero = pcall(function()
        local selected = PlayerResource:GetSelectedHeroEntity(id)
        if selected and selected.IsNull and not selected:IsNull() and selected.AddExperience then return selected end
    end)
    if not found then
        self.xpInFlight[id] = nil
        self:RecordCreditFailure(id,"xpLookup",0,hero)
        return false
    end
    if not hero then self.xpInFlight[id] = nil;return false end
    -- Lookup/native callbacks can book new XP. Reserve the latest carry under
    -- the same latch, not the amount read before those callbacks executed.
    pending = self.xpCarry[id] or 0
    amount = math.floor(pending+0.000001)
    if amount <= 0 then self.xpInFlight[id] = nil;return true end
    self.xpCarry[id] = pending-amount
    local ok, err = pcall(hero.AddExperience, hero, amount, DOTA_ModifyXP_CreepKill, false, true)
    self.xpInFlight[id] = nil
    if not ok then self:RecordCreditFailure(id,"xp",amount,err) end
    return ok
end

function Rewards:OnKill(unit, killer)
    if unit.enfosRewardResolved then return false end
    unit.enfosRewardResolved = true
    if unit.enfosLeaked or Boons:StopIfFinished() then return false end
    local ids = self:Players(unit.defendingTeam)
    if #ids==0 then return false end
    local killerID = PlayerOwner.Resolve(killer)
    local goldMultiplier = 1 + Boons:GetBonus(unit.defendingTeam, "prosperity") / 100
    for _, id in ipairs(ids) do
        local share=(unit.enfosGold or 0)/#ids
        self:Credit(id,share*(id==killerID and 1.2 or 1)*goldMultiplier,(unit.enfosXP or 0)/#ids)
    end
    return true
end
return Rewards
