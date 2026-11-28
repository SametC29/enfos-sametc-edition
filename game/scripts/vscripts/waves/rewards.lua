local Rewards = {VERSION="wave-reward-lifecycle-2026-11-26-1",
    PARTICIPATION_VERSION="match-participation-2026-11-27-1",
    INITIALIZATION_VERSION="wave-reward-initialization-2026-11-27-1",
    DELIVERY_VERSION="wave-reward-delivery-2026-11-27-1",goldCarry={}, xpCarry={}}
Rewards.GOLD_SETTLEMENT_VERSION="wave-reward-gold-settlement-2026-11-28-1"
Rewards.XP_DISPATCH_VERSION="wave-reward-xp-dispatch-2026-11-28-1"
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
    self.goldOutcomes = self.goldOutcomes or {}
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
        pcall(function()Log:Error("rewards",
            "Reward delivery failed: player=%d resource=%s attempted=%d outcome=%s version=%s error=%s",
            id, resource, amount, resource == "xpLookup" and "deferred" or "unconfirmed",
            resource=="gold" and self.GOLD_SETTLEMENT_VERSION or self.DELIVERY_VERSION, tostring(err):sub(1,512))end)
    end
end

local function goldInteger(value)
    return type(value)=="number" and value>=0 and value<=2147483647 and value%1==0
end
local function wholeRewardAmount(value)
    -- Preserve the existing epsilon rounding, including its tiny negative residue.
    if type(value)~="number" or value~=value or value< -0.000001 or value>=math.huge then return nil end
    return math.floor(value+0.000001)
end
local function goldReason(value)
    local ok,text=pcall(tostring,value)
    return ok and text:sub(1,512) or "diagnostic_unavailable"
end

function Rewards:FlushGold(id)
    if not playerSlot(id) then return false end
    self.goldInFlight = self.goldInFlight or {}
    if self.goldInFlight[id] then return false end
    self.goldOutcomes=self.goldOutcomes or {}
    local context={players=PlayerResource,carry=self.goldCarry,latches=self.goldInFlight,outcomes=self.goldOutcomes}
    -- Fence even native readiness/lifecycle queries. Reentrant Credit may book
    -- new earnings and XP, but cannot submit another Gold attempt for this slot.
    self.goldInFlight[id] = true
    local ran,result=pcall(function()
        if Boons:StopIfFinished() then return false end
        local pending=context.carry[id]
        if pending==nil then pending=0 end
        context.amount=wholeRewardAmount(pending)
        if context.amount and context.amount<=0 then return true end
        context.actionable=true
        if not context.amount or not goldInteger(context.amount) then return false end
        local players=context.players
        local reason=DOTA_ModifyGold_CreepKill
        if not players or type(players.GetGold)~="function" or type(players.ModifyGold)~="function"
            or type(players.IsValidPlayerID)~="function" or not goldInteger(reason) then return false end
        local economy=require("economy/economy_manager")
        if type(economy.AcquireGoldObservation)~="function" then return false end
        local token={}
        local slots=economy:AcquireGoldObservation(id,token)
        if not slots then return false end
        context.economy,context.slots,context.token=economy,slots,token
        local function owns()
            return self.goldCarry==context.carry and self.goldInFlight==context.latches
                and context.latches[id]==true and PlayerResource==players
                and economy.currencyInFlight==slots and slots[id]==token
        end
        if not players:IsValidPlayerID(id) or not owns() then return false end
        local before=players:GetGold(id)
        if not goldInteger(before) or Boons:StopIfFinished() or not owns() then return false end
        -- Read after callbacks under both fences: newly earned Gold is reserved
        -- from its latest carry, never overwritten by a stale pre-query value.
        pending=context.carry[id]
        if pending==nil then pending=0 end
        local amount=wholeRewardAmount(pending)
        context.amount=amount
        if amount and amount<=0 then context.actionable=false;return true end
        if not amount or not goldInteger(amount) or not goldInteger(before+amount) then return false end
        local credit=players.ModifyGold
        if type(credit)~="function" then return false end
        context.carry[id],context.attempted=pending-amount,true
        context.callReturned,context.error=pcall(credit,players,id,amount,true,reason)
        local observed,after=pcall(players.GetGold,players,id)
        context.confirmed=owns() and observed and goldInteger(after) and after==before+amount
        if not context.confirmed and context.callReturned then context.error="native_gold_outcome_unconfirmed" end
        return context.confirmed==true
    end)
    if context.actionable then
        -- Latest evidence plus the existing aggregate failures: neither is debt,
        -- a replay queue, nor proof of causal native atomicity.
        pcall(function()
            if self.goldOutcomes==context.outcomes then
                context.outcomes[id]={amount=context.amount or 0,
                    outcome=context.attempted and (context.confirmed and "confirmed" or "unconfirmed") or "unsubmitted",
                    callReturned=context.callReturned,reason=goldReason(context.confirmed and "observed_native_gold_increase" or not ran and result or context.error or "not_ready")}
            end
        end)
        if context.attempted and not context.confirmed then
            pcall(self.RecordCreditFailure,self,id,"gold",context.amount,not ran and result or context.error)
        end
    end
    if context.slots and context.slots[id]==context.token then context.slots[id]=nil end
    if context.latches[id]==true then context.latches[id]=nil end
    return ran and result==true
end

-- The existing main update also reaches connected slots without a hero. Only
-- known-unattempted whole Gold is retried; fractional and uncertain sums are not.
function Rewards:FlushGoldCredits()
    if Boons:StopIfFinished() then return false end
    local complete = true
    for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
        if self.goldCarry and self.goldCarry[id]~=nil and not self:FlushGold(id) then complete = false end
    end
    return complete
end

function Rewards:FlushXP(id)
    if not playerSlot(id) then return false end
    self.xpInFlight=self.xpInFlight or {}
    if self.xpInFlight[id] then return false end
    local context={players=PlayerResource,carry=self.xpCarry,latches=self.xpInFlight}
    self.xpInFlight[id]=true
    local function owns()
        return self.xpCarry==context.carry and self.xpInFlight==context.latches
            and context.latches[id]==true and PlayerResource==context.players
    end
    local ran,result=pcall(function()
        if Boons:StopIfFinished() then return false end
        local pending=context.carry[id]
        if pending==nil then pending=0 end
        local amount=wholeRewardAmount(pending)
        if not amount then return false end
        if amount<=0 then return true end
        local players=context.players
        local reason=DOTA_ModifyXP_CreepKill
        if not players or type(players.GetSelectedHeroEntity)~="function"
            or type(players.IsValidPlayerID)~="function" or not goldInteger(reason) then return false end
        if not players:IsValidPlayerID(id) or not owns() then return false end
        local hero=players:GetSelectedHeroEntity(id)
        if not hero or type(hero.IsNull)~="function" or hero:IsNull()~=false
            or type(hero.AddExperience)~="function" then return false end
        -- Actor/validity queries can invalidate the result or finish the match.
        -- Confirm authoritative selection again, then end/context, before the
        -- callback-free carry reservation and one native submission.
        if players:GetSelectedHeroEntity(id)~=hero or hero:IsNull()~=false then return false end
        if not players:IsValidPlayerID(id) or Boons:StopIfFinished() or not owns() then return false end
        local credit=hero.AddExperience
        if type(credit)~="function" then return false end
        pending=context.carry[id]
        if pending==nil then pending=0 end
        amount=wholeRewardAmount(pending)
        if not amount or amount>3.4028234663852886e38 then return false end -- Native XP is a float, not Gold's int.
        if amount<=0 then return true end
        context.amount,context.attempted=amount,true
        context.carry[id]=pending-amount
        -- Preserve the established four explicit arguments. Neither the native
        -- Boolean nor an assumed XP delta at level50 is a settlement receipt.
        context.callReturned,context.error=pcall(credit,hero,amount,reason,false,true)
        return context.callReturned
    end)
    if not ran then
        pcall(self.RecordCreditFailure,self,id,context.attempted and "xp" or "xpLookup",context.amount or 0,result)
    elseif context.attempted and not context.callReturned then
        pcall(self.RecordCreditFailure,self,id,"xp",context.amount,context.error)
    end
    if context.latches[id]==true then context.latches[id]=nil end
    return ran and result==true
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
