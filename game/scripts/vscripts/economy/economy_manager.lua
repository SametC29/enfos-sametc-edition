--------------------------------------------------------------------------------
-- economy_manager.lua
-- Server-authoritative economy system for Enfos Team Survival — SametC Edition
-- Handles Lumber currency, Gold <-> Lumber conversion, teammate transfers,
-- Boss Lumber awards, and escalating Tome stat purchases.
-- Reference: docs/GAME_DESIGN_MASTER.md § 20, 21, 22, 24
-- Reference: docs/IMPLEMENTATION_ROADMAP.md § Phase 7
--------------------------------------------------------------------------------

require("lib/log")
local Validation = require("lib/validation")
local Boons = require("boons/boon_manager")

local EconomyManager = {}
EconomyManager.__index = EconomyManager
EconomyManager.ASCENDED_RESERVATION_VERSION = "ascended-reservation-2026-11-29-1"
EconomyManager.PUBLICATION_VERSION = "economy-publication-2026-11-26-1"
EconomyManager.INITIALIZATION_VERSION = "economy-initialization-2026-11-26-1"
EconomyManager.LUMBER_TRANSFER_VERSION = "lumber-transfer-settlement-2026-11-28-1"
EconomyManager.CURRENCY_SETTLEMENT_VERSION = "currency-settlement-2026-11-28-1"

local function matchSlot(id)
	return type(id)=="number" and id>=0 and id<(DOTA_MAX_TEAM_PLAYERS or 24) and id==math.floor(id)
end

-- A committed ledger never depends on building or delivering optional UI.
-- Catch the whole builder as well as transport; retain only the latest row.
local function publishEconomy(self,id)
	if not matchSlot(id) then return false end
	local ok,result=pcall(self.SyncNetTable,self,id)
	if not ok or result==false then
		self.pendingPublications=self.pendingPublications or {}
		local first=not self.pendingPublications[id]
		self.pendingPublications[id]=true
		if first then
			pcall(function()Log:Warn("economy","Economy snapshot builder pending: player=%d error=%s",id,tostring(result))end)
		end
		return false
	end
	return true
end

-- Conversion seeds (docs/GAME_DESIGN_MASTER.md § 21)
EconomyManager.GOLD_TO_LUMBER_RATE = 100 -- 100 Gold = 1 Lumber (1000 Gold -> 10 Lumber)
EconomyManager.LUMBER_TO_GOLD_RATE = 90  -- 1 Lumber = 90 Gold (10 Lumber -> 900 Gold, 10% loss)
EconomyManager.BOSS_LUMBER_BASE = 9      -- 10..21 per boss (186 over 12 boss waves)

-- Tome base configuration (docs/GAME_DESIGN_MASTER.md § 22)
EconomyManager.TOME_BASE_COST = 500       -- Base Gold cost per tome
EconomyManager.TOME_PRICE_GROWTH = 0.10   -- +10% price escalation per same-type purchase
EconomyManager.TOME_STAT_BONUS = 2        -- +2 permanent attribute per tome

--------------------------------------------------------------------------------
-- Initialize Economy Manager
--------------------------------------------------------------------------------
function EconomyManager:Init(waveManager)
	self.waveManager = waveManager
	-- Rebinding services in this match must preserve paid/earned state. A fresh
	-- server Lua module starts empty; Init is not a financial reset operation.
	self.playerLumber = self.playerLumber or {}
	self.playerBonusLumber = self.playerBonusLumber or {}
	self.tomePurchases = self.tomePurchases or {}
	self.pendingTomePurchases = self.pendingTomePurchases or {}
	self.pendingCurrencyOperations = self.pendingCurrencyOperations or {}
	self.currencyInFlight = self.currencyInFlight or {}
	self.tomeItemReceipts = self.tomeItemReceipts or {}
	self.pendingPublications = self.pendingPublications or {}

	for id = 0, (DOTA_MAX_TEAM_PLAYERS or 24) - 1 do
		self.playerLumber[id] = self.playerLumber[id] or 0
		self.tomePurchases[id] = self.tomePurchases[id] or { str = 0, agi = 0, int = 0 }
	end

	self:RegisterEventHandlers()
	self:SyncAllNetTables()

	Log:Info("economy", "EconomyManager initialized successfully.")
end

--------------------------------------------------------------------------------
-- NetTable Synchronization
--------------------------------------------------------------------------------
function EconomyManager:SyncNetTable(playerId)
	-- Include empty native match slots in the initial snapshot, but never create
	-- pending channels outside the bounded integer player-slot range.
	if type(playerId) ~= "number" or playerId < 0 or playerId >= (DOTA_MAX_TEAM_PLAYERS or 24)
		or playerId ~= math.floor(playerId) then return false end
	self.pendingPublications = self.pendingPublications or {}

	local lumber = self:GetLumber(playerId)
	local exchangeBase, exchangeBonus = self:GetExchangeLumberAmounts(playerId, 1000)
	local tomes = self.tomePurchases[playerId] or { str = 0, agi = 0, int = 0 }

	local value = {
		lumber = lumber,
		lumber_bonus = self:GetBonusLumber(playerId),
		lumber_convertible = self:GetConvertibleLumber(playerId),
		currency_pending = self.pendingCurrencyOperations and self.pendingCurrencyOperations[playerId]
			and self.pendingCurrencyOperations[playerId].phase~="committed" and self.pendingCurrencyOperations[playerId].phase~="rejected" and 1 or 0,
		tome_pending = self.pendingTomePurchases and self.pendingTomePurchases[playerId]
			and self.pendingTomePurchases[playerId].phase~="committed" and self.pendingTomePurchases[playerId].phase~="rejected" and 1 or 0,
		gold_to_lumber_gold = exchangeBase * self.GOLD_TO_LUMBER_RATE,
		gold_to_lumber_base = exchangeBase,
		gold_to_lumber_bonus = exchangeBonus,
		lumber_to_gold_lumber = 10,
		lumber_to_gold_gold = 10 * self.LUMBER_TO_GOLD_RATE,
		tome_str_count = tomes.str or 0,
		tome_agi_count = tomes.agi or 0,
		tome_int_count = tomes.int or 0,
		tome_str_cost = self:GetTomeCost(playerId, "str"),
		tome_agi_cost = self:GetTomeCost(playerId, "agi"),
		tome_int_cost = self:GetTomeCost(playerId, "int"),
	}
	-- Delivery is optional; a committed debit must not throw before the matching
	-- credit, protected-bonus grant or Ascended provenance assignment can finish.
	local ok, result = false, "net-table API unavailable"
	if CustomNetTables and CustomNetTables.SetTableValue then
		ok, result = pcall(CustomNetTables.SetTableValue, CustomNetTables, "economy_state", tostring(playerId), value)
	end
	if ok and result ~= false then
		self.pendingPublications[playerId] = nil
		return true
	end
	local first=not self.pendingPublications[playerId]
	self.pendingPublications[playerId] = true
	if first then
		pcall(function()Log:Warn("economy", "Economy publication pending: player=%d error=%s", playerId, tostring(result))end)
	end
	return false
end

function EconomyManager:SyncAllNetTables()
	local synced = true
	for id = 0, (DOTA_MAX_TEAM_PLAYERS or 24) - 1 do
		if not publishEconomy(self,id) then synced = false end
	end
	return synced
end

-- The existing main thinker retries at most one latest row per native slot.
-- Rebuild from current ledgers/prices; never replay the original transaction.
function EconomyManager:RetryPublications()
	for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
		if self.pendingPublications and self.pendingPublications[id] then publishEconomy(self,id) end
	end
	return not self.pendingPublications or next(self.pendingPublications) == nil
end

--------------------------------------------------------------------------------
-- Lumber Queries and Mutations
--------------------------------------------------------------------------------
function EconomyManager:GetLumber(playerId)
	if playerId == nil then return 0 end
	return self.playerLumber[playerId] or 0
end

function EconomyManager:GetBonusLumber(playerId)
	return self.playerBonusLumber and self.playerBonusLumber[playerId] or 0
end

function EconomyManager:GetConvertibleLumber(playerId)
	return self:GetLumber(playerId) - self:GetBonusLumber(playerId)
end

-- Permission callbacks precede fresh raw ledger reads. The paired writes and
-- receipt transition contain no native, logger, UI or metatable callbacks.
local function ascendedPair(total,bonus)
	return type(total)=="number" and total>=0 and total<=100000000 and total%1==0
		and type(bonus)=="number" and bonus>=0 and bonus<=total and bonus%1==0
end
function EconomyManager:ReserveAscendedLumber(playerId,amount,approve)
	amount=Validation.Amount(amount)
	local totals,bonuses=self.playerLumber,self.playerBonusLumber
	if not amount or amount<1 or type(totals)~="table" or type(bonuses)~="table"
		or not Validation.PlayerID(playerId) then return nil end
	if approve~=nil and (type(approve)~="function" or approve()~=true) then return nil end
	if self.playerLumber~=totals or self.playerBonusLumber~=bonuses then return nil end
	local current,bonus=rawget(totals,playerId),rawget(bonuses,playerId)
	if current==nil then current=0 end
	if bonus==nil then bonus=0 end
	if not ascendedPair(current,bonus) or current<amount then return nil end
	local receipt={economy=self,playerId=playerId,amount=amount,bonus=math.min(bonus,amount),phase="reserved"}
	rawset(totals,playerId,current-amount)
	rawset(bonuses,playerId,bonus-receipt.bonus)
	return receipt
end

function EconomyManager:SettleAscendedLumber(receipt,consumed)
	if type(receipt)~="table" or receipt.economy~=self or type(consumed)~="boolean" then return false end
	local phase=consumed and "committed" or "refunded"
	if receipt.phase~="reserved" then return receipt.phase==phase end
	if not consumed then
		local id,amount,bonus=receipt.playerId,receipt.amount,receipt.bonus
		local totals,bonuses=self.playerLumber,self.playerBonusLumber
		if not matchSlot(id) or type(totals)~="table" or type(bonuses)~="table"
			or not ascendedPair(amount,bonus) or amount<=0 then return false end
		local current,protected=rawget(totals,id),rawget(bonuses,id)
		if current==nil then current=0 end
		if protected==nil then protected=0 end
		if not ascendedPair(current,protected) or not ascendedPair(current+amount,protected+bonus) then return false end
		rawset(totals,id,current+amount)
		rawset(bonuses,id,protected+bonus)
	end
	rawset(receipt,"phase",phase)
	return true
end

local function refundQuote(self,id,total,bonus)
	if type(self.playerLumber)~="table" or type(self.playerBonusLumber)~="table"
		or type(id)~="number" or id<0 or id>=(DOTA_MAX_TEAM_PLAYERS or 24) or id~=math.floor(id) then return nil end
	total,bonus=Validation.Finite(total),Validation.Finite(bonus)
	if not total or not bonus or total<0 or total>100000000 or total~=math.floor(total)
		or bonus<0 or bonus>total or bonus~=math.floor(bonus) then return nil end
	return total,bonus
end

-- Validate required ledger readiness before the caller deletes a paid item.
function EconomyManager:PrepareAscendedRefund(playerId,total,bonus)
	total,bonus=refundQuote(self,playerId,total,bonus)
	if total==nil then return nil end
	return {economy=self,playerId=playerId,lumberRefund=total,bonusRefund=bonus}
end

-- Refund both ledger components without external callbacks, then acknowledge
-- this exact receipt. A duplicate acknowledgement cannot mint currency.
function EconomyManager:CreditAscendedRefund(receipt)
	if type(receipt)~="table" or receipt.economy~=self then return false end
	if receipt.lumberCredited==true then return true end
	local id=receipt.playerId
	local total,bonus=refundQuote(self,id,receipt.lumberRefund,receipt.bonusRefund)
	if total==nil then return false end
	local current,protected=self:GetLumber(id),self:GetBonusLumber(id)
	self.playerLumber[id],self.playerBonusLumber[id],receipt.lumberCredited=current+total,protected+bonus,true
	return true
end

function EconomyManager:GrantBonusLumber(playerId, amount, reason)
	amount = Validation.Amount(amount)
	if playerId == nil or not amount or amount < 1 then return 0 end
	self.playerBonusLumber[playerId] = self:GetBonusLumber(playerId) + amount
	self:ModifyLumber(playerId, amount, reason)
	return amount
end

-- Ordinary debits cannot spend the protected subset. Only the Ascended purchase
-- path opts in, consuming bonus first and returning provenance for later sale.
function EconomyManager:ModifyLumber(playerId, amount, reason, allowBonus)
	if playerId == nil or amount == nil then return 0 end
	amount = Validation.Finite(amount)
	if not amount or math.abs(amount)>100000000 then return self:GetLumber(playerId) end
	amount = math.floor(amount)
	if amount == 0 then return self:GetLumber(playerId) end

	local current = self.playerLumber[playerId] or 0
	local bonus = self:GetBonusLumber(playerId)
	local updated = math.max(allowBonus and 0 or bonus, current + amount)
	local bonusSpent = allowBonus and amount < 0 and math.min(bonus, current - updated) or 0
	if bonusSpent > 0 then self.playerBonusLumber[playerId] = bonus - bonusSpent end
	self.playerLumber[playerId] = updated

	pcall(function()Log:Info("economy", "Player %d Lumber modified: %d -> %d (Delta: %d, Reason: %s)",
		playerId, current, updated, amount, tostring(reason or "generic"))end)

	publishEconomy(self,playerId)
	return updated, bonusSpent
end

function EconomyManager:GetExchangeLumberAmounts(playerId, goldAmount)
	local base = math.floor(goldAmount / self.GOLD_TO_LUMBER_RATE)
	local percent = Boons:GetBonus(PlayerResource:GetTeam(playerId), "efficient_exchange")
	return base, math.floor(base * percent / 100 + 0.000001)
end

--------------------------------------------------------------------------------
-- Gold <-> Lumber Conversions (docs/GAME_DESIGN_MASTER.md § 21)
--------------------------------------------------------------------------------
local function currencyInteger(value)
	return type(value)=="number" and value>=0 and value<=2147483647 and value%1==0
end
local function lumberBalances(self,id)
	local total,bonus=self.playerLumber[id],self.playerBonusLumber[id]
	if total==nil then total=0 end
	if bonus==nil then bonus=0 end
	if type(total)~="number" or total<0 or total>=math.huge or total%1~=0
		or type(bonus)~="number" or bonus<0 or bonus>total or bonus%1~=0 then return nil end
	return total,bonus
end
local function ownsCurrency(self,r)
	return self.pendingCurrencyOperations==r.pending and r.pending[r.id]==r
		and self.currencyInFlight==r.flights and PlayerResource==r.players
		and self.playerLumber==r.totals and self.playerBonusLumber==r.bonuses
end
local function currencyAllowed(self,r)
	if not ownsCurrency(self,r) or not Validation.CanMutateMatch(Boons:StopIfFinished())
		or not Validation.PlayerID(r.id) then return false end
	if r.kind=="gift" then
		if not Validation.PlayerID(r.recipient) then return false end
		if r.phase=="preparing" and r.players:GetConnectionState(r.id)~=DOTA_CONNECTION_STATE_CONNECTED then return false end
		if r.team~=nil and (r.players:GetTeam(r.id)~=r.team
			or r.players:GetTeam(r.recipient)~=r.team) then return false end
	end
	return Validation.CanMutateMatch(Boons:StopIfFinished()) and ownsCurrency(self,r)
end
local function warnCurrency(r,reason)
	local ok,value=pcall(tostring,reason)
	r.reason=ok and value:sub(1,512) or "diagnostic_unavailable"
	if r.warnedPhase==r.phase then return end
	r.warnedPhase=r.phase
	pcall(function()Log:Warn("economy","Currency settlement pending: player=%d kind=%s phase=%s reason=%s",r.id,r.kind,r.phase,r.reason)end)
end
local function flightAvailable(self,id)
	local tome=self.pendingTomePurchases and self.pendingTomePurchases[id]
	return not (self.currencyInFlight and self.currencyInFlight[id])
		and not (self.activeLumberTransfers and self.activeLumberTransfers[id]) and not (tome and tome.busy)
end
local function takeCurrencyFlight(self,r)
	if not ownsCurrency(self,r) or not flightAvailable(self,r.id)
		or (r.kind=="gift" and not flightAvailable(self,r.recipient)) then return false end
	r.flights[r.id]=r
	if r.kind=="gift" then r.flights[r.recipient]=r end
	r.busy=true
	return true
end
-- Other existing economy services may observe one native Gold attempt under
-- the same synchronous fence. The caller releases only its matching map/token
-- on every exit; this never creates a currency transaction or persistent lock.
function EconomyManager:AcquireGoldObservation(id,token)
	if not matchSlot(id) or type(token)~="table" or not flightAvailable(self,id) then return nil end
	self.currencyInFlight=self.currencyInFlight or {}
	self.currencyInFlight[id]=token
	return self.currencyInFlight
end
local function settleCurrency(self,r)
	if not ownsCurrency(self,r) then return false end
	if r.phase=="lumber_ready" and r.credit.lumberCredited==true then r.phase="committed";return true end
	if not currencyAllowed(self,r) then return false end
	if r.phase=="lumber_ready" then
		local total,bonus=lumberBalances(self,r.id)
		if not total or total+r.gain-total~=r.gain or bonus+r.bonus-bonus~=r.bonus then return false end
		self:CreditAscendedRefund(r.credit)
		if ownsCurrency(self,r) and r.credit.lumberCredited==true then r.phase="committed";return true end
	elseif r.phase=="credit_ready" then
		local target=r.recipient or r.id
		if type(r.players.ModifyGold)~="function" then return false end
		local before=r.players:GetGold(target)
		if not currencyInteger(before) or not currencyInteger(before+r.gain) or not currencyAllowed(self,r) then return false end
		local credit=r.players.ModifyGold
		if type(credit)~="function" then return false end
		-- This additive native effect is submitted once. An API return (including
		-- its integer value) is not a causal receipt; observe this attempt now.
		r.phase="credit_unknown"
		local ran,reason=pcall(credit,r.players,target,r.gain,true,r.creditReason)
		if not ownsCurrency(self,r) then return false end
		local observed,after=pcall(r.players.GetGold,r.players,target)
		if not ownsCurrency(self,r) then return false end
		if observed and currencyInteger(after) and after==before+r.gain then r.phase="committed";return true end
		warnCurrency(r,ran and "credit_outcome_unconfirmed" or reason)
	end
	return false
end
local function prepareCurrency(self,r)
	if not currencyAllowed(self,r) then return false end
	if r.kind=="gift" then
		r.team=r.players:GetTeam(r.id)
		if not currencyInteger(r.team) or r.players:GetTeam(r.recipient)~=r.team
			or r.players:GetConnectionState(r.id)~=DOTA_CONNECTION_STATE_CONNECTED then return false end
	end
	if r.kind=="exchange" then
		local base,bonus=self:GetExchangeLumberAmounts(r.id,r.request)
		if not currencyInteger(base) or base<1 or not currencyInteger(bonus) then return false end
		r.cost,r.bonus,r.gain=base*self.GOLD_TO_LUMBER_RATE,bonus,base+bonus
		r.debitReason=DOTA_ModifyGold_PurchaseConsumable
		local total,protected=lumberBalances(self,r.id)
		if not total or total+r.gain-total~=r.gain or protected+bonus-protected~=bonus then return false end
		r.credit=self:PrepareAscendedRefund(r.id,r.gain,bonus)
		if not r.credit then return false end
	else
		r.gain=r.kind=="gift" and r.request or r.request*self.LUMBER_TO_GOLD_RATE
		r.cost=r.request
		r.debitReason=DOTA_ModifyGold_AbilityCost
		r.creditReason=r.kind=="gift" and DOTA_ModifyGold_SharedGold or DOTA_ModifyGold_SellItem
		if not currencyInteger(r.gain) or r.gain<1 or type(r.players.ModifyGold)~="function"
			or not currencyInteger(r.creditReason) then return false end
		local targetGold=r.players:GetGold(r.recipient or r.id)
		if not currencyInteger(targetGold) or not currencyInteger(targetGold+r.gain) then return false end
	end
	if not currencyAllowed(self,r) then return false end
	if r.kind=="redeem" then
		local total,bonus=lumberBalances(self,r.id)
		if not total or total-bonus<r.cost or total-(total-r.cost)~=r.cost then return false end
		-- Pure ordinary-Lumber reservation. Publish only after the native attempt.
		r.totals[r.id],r.phase=total-r.cost,"credit_ready"
	else
		if not currencyInteger(r.cost) or r.cost<1 or not currencyInteger(r.debitReason)
			or type(r.players.SpendGold)~="function" then return false end
		local before=r.players:GetGold(r.id)
		if not currencyInteger(before) or before<r.request or not currencyAllowed(self,r) then return false end
		local debit=r.players.SpendGold
		if type(debit)~="function" then return false end
		r.phase="debit_unknown"
		local ran,reason=pcall(debit,r.players,r.id,r.cost,r.debitReason)
		if not ownsCurrency(self,r) then return false end
		local observed,after=pcall(r.players.GetGold,r.players,r.id)
		if not ownsCurrency(self,r) then return false end
		if observed and currencyInteger(after) and after==before-r.cost then
			r.phase=r.kind=="exchange" and "lumber_ready" or "credit_ready"
		else warnCurrency(r,ran and "debit_outcome_unconfirmed" or reason) end
	end
	return settleCurrency(self,r)
end
local function finishCurrency(self,r,ran,reason)
	if not ran then warnCurrency(r,reason) end
	if r.phase=="preparing" then r.phase="rejected" end
	if self.pendingCurrencyOperations==r.pending and r.pending[r.id]==r then
		if r.phase~="rejected" then
			if r.phase~="committed" then warnCurrency(r,r.reason or "unsubmitted_step_not_ready") end
			publishEconomy(self,r.id)
		end
		if r.phase=="committed" or r.phase=="rejected" then r.pending[r.id]=nil end
	end
	if r.phase=="committed" then
		pcall(function()Log:Info("economy","CURRENCY: player=%d recipient=%s kind=%s cost=%d gain=%d bonus=%d",r.id,tostring(r.recipient),r.kind,r.cost,r.gain,r.bonus or 0)end)
	end
	if r.flights[r.id]==r then r.flights[r.id]=nil end
	if r.recipient and r.flights[r.recipient]==r then r.flights[r.recipient]=nil end
	r.busy=false
	return ran and r.phase=="committed"
end
local function startCurrency(self,kind,id,recipient,amount)
	if not matchSlot(id) or (kind=="gift" and (not matchSlot(recipient) or id==recipient)) then return false end
	amount=Validation.Amount(amount)
	if not amount or amount<1 or (kind=="exchange" and amount<self.GOLD_TO_LUMBER_RATE) then return false end
	self.pendingCurrencyOperations=self.pendingCurrencyOperations or {}
	self.currencyInFlight=self.currencyInFlight or {}
	if self.pendingCurrencyOperations[id] or (self.pendingTomePurchases and self.pendingTomePurchases[id]) then return false end
	local r={id=id,kind=kind,recipient=recipient,request=amount,phase="preparing",pending=self.pendingCurrencyOperations,
		players=PlayerResource,totals=self.playerLumber,bonuses=self.playerBonusLumber,flights=self.currencyInFlight}
	-- For a gift, capture the team inside the protected preparation after taking
	-- both synchronous slots; permission queries must not run before reservation.
	r.pending[id]=r
	if not takeCurrencyFlight(self,r) then r.pending[id]=nil;return false end
	local ran,result=pcall(prepareCurrency,self,r)
	local success=finishCurrency(self,r,ran,result)
	return success,r
end
function EconomyManager:ConvertGoldToLumber(id,amount)
	local ok,r=startCurrency(self,"exchange",id,nil,amount)
	if not ok then return false,0,0 end
	return true,r.gain,r.cost,r.bonus
end
function EconomyManager:ConvertLumberToGold(id,amount)
	local ok,r=startCurrency(self,"redeem",id,nil,amount)
	return ok,ok and r.gain or 0
end
function EconomyManager:TransferGold(id,recipient,amount)
	local ok=startCurrency(self,"gift",id,recipient,amount)
	return ok
end
function EconomyManager:HasPendingCurrencyOperation(id)
	return (self.pendingCurrencyOperations and self.pendingCurrencyOperations[id]~=nil)
		or (self.currencyInFlight and self.currencyInFlight[id]~=nil) or false
end
function EconomyManager:RecoverCurrencyOperation(id)
	local r=self.pendingCurrencyOperations and self.pendingCurrencyOperations[id]
	if not r or r.busy or (r.phase~="lumber_ready" and r.phase~="credit_ready") or not takeCurrencyFlight(self,r) then return false end
	local ran,result=pcall(settleCurrency,self,r)
	return finishCurrency(self,r,ran,result)
end
function EconomyManager:RetryPendingCurrencyOperations()
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) then return end
	for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
		local r=self.pendingCurrencyOperations and self.pendingCurrencyOperations[id]
		if r and not r.busy and (r.phase=="lumber_ready" or r.phase=="credit_ready") then
			local ran,reason=pcall(self.RecoverCurrencyOperation,self,id)
			if not ran then warnCurrency(r,reason) end
		end
	end
end

function EconomyManager:TransferLumber(senderId, recipientId, amount)
	if not matchSlot(senderId) or not matchSlot(recipientId) or senderId==recipientId then return false end
	amount = Validation.Amount(amount)
	if not amount or amount<1 then return false end
	-- Reserve both participants before any native permission query. Keep this
	-- synchronous guard through optional observers; no persistent financial lock.
	self.activeLumberTransfers=self.activeLumberTransfers or {}
	local active=self.activeLumberTransfers
	if active[senderId] or active[recipientId] then return false end
	if self.currencyInFlight and (self.currencyInFlight[senderId] or self.currencyInFlight[recipientId]) then return false end
	local token={}
	active[senderId],active[recipientId]=token,token
	local players,total,bonus=PlayerResource,self.playerLumber,self.playerBonusLumber
	local ok,accepted=pcall(function()
		if not Validation.CanMutateMatch(Boons:StopIfFinished())
			or not Validation.PlayerID(senderId) or not Validation.PlayerID(recipientId) then return false end
		local team=players:GetTeam(senderId)
		if team~=players:GetTeam(recipientId)
			or players:GetConnectionState(senderId)~=DOTA_CONNECTION_STATE_CONNECTED then return false end
		if not Validation.CanMutateMatch(Boons:StopIfFinished()) or PlayerResource~=players
			or self.playerLumber~=total or self.playerBonusLumber~=bonus
			or self.activeLumberTransfers~=active or active[senderId]~=token or active[recipientId]~=token
			or type(total)~="table" or type(bonus)~="table" then return false end
		-- All external permission calls precede these reads. Validate both latest
		-- ledgers and write the pair without a native/log/UI callback in between.
		local function value(row,id)
			if row[id]==nil then return 0 end
			return row[id]
		end
		local from,to=value(total,senderId),value(total,recipientId)
		local fromBonus,toBonus=value(bonus,senderId),value(bonus,recipientId)
		local function balance(value,protected)
			return type(value)=="number" and value>=0 and value<math.huge and value%1==0
				and type(protected)=="number" and protected>=0 and protected<=value and protected%1==0
		end
		if not balance(from,fromBonus) or not balance(to,toBonus) or from-fromBonus<amount then return false end
		local debited,credited=from-amount,to+amount
		if from-debited~=amount or credited-to~=amount then return false end
		total[senderId],total[recipientId]=debited,credited
		publishEconomy(self,senderId)
		publishEconomy(self,recipientId)
		pcall(function()Log:Info("economy", "TRANSFER: Player %d sent %d Lumber to teammate Player %d", senderId, amount, recipientId)end)
		return true
	end)
	if not ok then
		pcall(function()Log:Warn("economy","Lumber transfer rejected before settlement: sender=%d recipient=%d error=%s",senderId,recipientId,tostring(accepted))end)
	end
	if active[senderId]==token then active[senderId]=nil end
	if active[recipientId]==token then active[recipientId]=nil end
	return ok and accepted==true
end

--------------------------------------------------------------------------------
-- Boss Lumber Award (docs/GAME_DESIGN_MASTER.md § 24)
--------------------------------------------------------------------------------
function EconomyManager:AwardBossLumber(team, waveNumber)
	if Boons:StopIfFinished() then return end
	if not team or not waveNumber then return end

	-- Formula: 9 + floor(waveNumber / 5) (10..21; 186 across all 12 bosses)
	local lumberAmount = self.BOSS_LUMBER_BASE + math.floor(waveNumber / 5)
		+ Boons:GetBonus(team, "boss_dividend")
	-- Use the same match participants as shared Gold/XP. A temporary disconnect
	-- with a selected hero must not erase a Boss reward; abandonment stays excluded.
	local awardedPlayers = require("waves/rewards"):Players(team)
	for _, id in ipairs(awardedPlayers) do
		self:ModifyLumber(id, lumberAmount, "boss_clear_wave_" .. tostring(waveNumber))
	end

	Log:Info("economy", "BOSS REWARD: Awarded %d Lumber to %d players on Team %d for clearing Boss Wave %d",
		lumberAmount, #awardedPlayers, team, waveNumber)

	return lumberAmount, #awardedPlayers
end

--------------------------------------------------------------------------------
-- Tomes: Scaling Price & Permanent Stat Growth (docs/GAME_DESIGN_MASTER.md § 22)
--------------------------------------------------------------------------------
function EconomyManager:GetTomeCost(playerId, tomeType)
	if not self.tomePurchases[playerId] then
		self.tomePurchases[playerId] = { str = 0, agi = 0, int = 0 }
	end

	local count = self.tomePurchases[playerId][tomeType] or 0
	-- The unique Boon changes the growth rate, not the base price or stat gain.
	local growth = self.TOME_PRICE_GROWTH
	local knowledge = Boons:GetBonus(PlayerResource:GetTeam(playerId), "tome_knowledge")
	if knowledge > 0 then growth = knowledge / 100 end
	return math.floor(self.TOME_BASE_COST * (1 + growth * count))
end

local TOME_STATS={str={"GetBaseStrength","ModifyStrength","item_enfos_tome_str"},agi={"GetBaseAgility","ModifyAgility","item_enfos_tome_agi"},int={"GetBaseIntellect","ModifyIntellect","item_enfos_tome_int"}}
local function tomeNumber(value)
	return type(value)=="number" and value==value and value>-math.huge and value<math.huge
end
local function ownsTome(self,id,receipt)
	return self.pendingTomePurchases==receipt.pending and receipt.pending[id]==receipt
		and self.tomePurchases==receipt.counters and self.tomePurchases[id]==receipt.row
		and PlayerResource==receipt.players and (receipt.row[receipt.stat]or 0)==receipt.count
		and (receipt.kind~="item" or (self.tomeItemReceipts==receipt.items and receipt.items[receipt.item]==receipt))
end
local function canApplyTome(self,id,receipt)
	if not ownsTome(self,id,receipt) or not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false end
	local selected=receipt.players:GetSelectedHeroEntity(id)
	return selected==receipt.hero and selected and selected:IsNull()==false and selected:IsAlive()==true
		and ownsTome(self,id,receipt) and Validation.CanMutateMatch(Boons:StopIfFinished())
end
local function pendingTome(receipt,reason)
	local ok,text=pcall(tostring,reason)
	receipt.reason=ok and text:sub(1,512) or "diagnostic_unavailable"
	if receipt.warnedPhase==receipt.phase then return end
	receipt.warnedPhase=receipt.phase
	pcall(function()Log:Warn("economy","Tome purchase pending: player=%d phase=%s reason=%s",receipt.id,receipt.phase,receipt.reason)end)
end
local publishTome=publishEconomy

local function clearTome(self,id,receipt)
	if self.pendingTomePurchases==receipt.pending and receipt.pending[id]==receipt then receipt.pending[id]=nil end
	if receipt.kind=="item" and self.tomeItemReceipts==receipt.items and receipt.items[receipt.item]==receipt then receipt.items[receipt.item]=nil end
end
local function holdsTomeItem(hero,item,name)
	if hero:IsNull()~=false or item:IsNull()~=false or item:GetCaster()~=hero or item:GetAbilityName()~=name then return false end
	for slot=0,5 do if hero:GetItemInSlot(slot)==item then return true end end
	return false
end
local function cleanupTome(self,id,receipt)
	if not ownsTome(self,id,receipt) then return false end
	local item=receipt.item
	local deleted=item:IsNull()
	if deleted==true then receipt.phase="committed";return true end
	if deleted~=false then pendingTome(receipt,"item_cleanup_observation_unavailable");return false end
	local count=item:GetCurrentCharges()
	if not ownsTome(self,id,receipt) then return false end
	if not tomeNumber(count) or count<0 or count%1~=0 then pendingTome(receipt,"item_cleanup_charges_unavailable");return false end
	-- A remaining stack is usable content, not an empty shell to remove.
	if count>0 then receipt.phase="committed";return true end
	if not canApplyTome(self,id,receipt) or not holdsTomeItem(receipt.hero,item,receipt.name) then return false end
	pcall(receipt.hero.RemoveItem,receipt.hero,item)
	if not ownsTome(self,id,receipt) then return false end
	if item:IsNull()==true then receipt.phase="committed";return true end
	pendingTome(receipt,"empty_item_cleanup_pending")
	return false
end

local function settleTome(self,id,receipt)
	if receipt.phase=="cleanup_ready" then return cleanupTome(self,id,receipt) end
	if receipt.phase~="stat_ready" or not canApplyTome(self,id,receipt) then return false end
	local hero=receipt.hero
	local before=hero[receipt.getter](hero)
	if not canApplyTome(self,id,receipt) then return false end
	if not tomeNumber(before) or type(hero[receipt.modifier])~="function" then error("stat_readiness_unavailable") end
	-- This additive call is submitted once. Later observations cannot attribute
	-- unrelated base-stat changes to an uncertain native operation.
	receipt.phase="stat_unknown"
	local ran,reason=pcall(hero[receipt.modifier],hero,receipt.amount)
	if not ownsTome(self,id,receipt) then return false end
	local valid,deleted=pcall(hero.IsNull,hero)
	if not valid or deleted~=false then pendingTome(receipt,"stat_actor_unavailable");return false end
	local observed,after=pcall(hero[receipt.getter],hero)
	if not ownsTome(self,id,receipt) then return false end
	local tolerance=math.min(receipt.amount/4,math.max(0.00001,math.abs(before+receipt.amount)*0.0000001))
	if not observed or not tomeNumber(after) or after<=before or math.abs(after-before-receipt.amount)>tolerance then
		pendingTome(receipt,ran and "stat_outcome_unconfirmed" or reason)
		return false
	end
	-- Required bookkeeping follows the observed grant, even if its native
	-- callback changed selection/life/end state. No further native grant occurs.
	if receipt.kind=="item" then
		receipt.phase="cleanup_ready"
		local ok,reason=pcall(cleanupTome,self,id,receipt)
		if not ok then pendingTome(receipt,reason) end
	else
		receipt.row[receipt.stat]=receipt.count+1
		receipt.phase="committed"
	end
	if hero.EmitSound then pcall(hero.EmitSound,hero,"Item.TomeOfKnowledge") end
	if ParticleManager then pcall(function()
		local fx=ParticleManager:CreateParticle("particles/generic_hero_status/hero_levelup.vpcf",PATTACH_ABSORIGIN_FOLLOW,hero)
		ParticleManager:ReleaseParticleIndex(fx)
	end)end
	pcall(Log.Info,Log,"economy","TOME: player=%d type=%s amount=%s gold=%d source=%s",id,receipt.stat,tostring(receipt.amount),receipt.cost,receipt.kind or "gold")
	return receipt.phase=="committed"
end

function EconomyManager:RecoverTomePurchase(playerId)
	if self.currencyInFlight and self.currencyInFlight[playerId] then return false end
	if not Validation.PlayerID(playerId) then return false end
	local receipt=self.pendingTomePurchases and self.pendingTomePurchases[playerId]
	if not receipt or receipt.busy or (receipt.phase~="stat_ready" and receipt.phase~="cleanup_ready") then return false end
	receipt.busy=true
	local ran,result=pcall(settleTome,self,playerId,receipt)
	if not ran then pendingTome(receipt,result) end
	if self.pendingTomePurchases==receipt.pending and receipt.pending[playerId]==receipt then
		publishTome(self,playerId)
		if receipt.phase=="committed" then clearTome(self,playerId,receipt) end
	end
	receipt.busy=false
	return ran and result==true
end

function EconomyManager:RetryPendingTomePurchases()
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) then return end
	for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
		local receipt=self.pendingTomePurchases and self.pendingTomePurchases[id]
		if receipt and (receipt.phase=="stat_ready" or receipt.phase=="cleanup_ready") and not receipt.busy then
			local ran,reason=pcall(self.RecoverTomePurchase,self,id)
			if not ran and self.pendingTomePurchases[id]==receipt then pendingTome(receipt,reason) end
		end
	end
end

local function finishTomeAttempt(self,id,receipt,ran,reason)
	receipt.busy=false
	if not ran then pendingTome(receipt,reason) end
	if self.pendingTomePurchases~=receipt.pending or receipt.pending[id]~=receipt then return false end
	if receipt.phase=="preparing" then receipt.phase="rejected"
	elseif receipt.phase=="stat_ready" then return self:RecoverTomePurchase(id) end
	receipt.busy=true
	publishTome(self,id)
	if receipt.phase=="rejected" then clearTome(self,id,receipt) end
	receipt.busy=false
	return false
end

local function prepareTome(self,id,receipt)
	local hero=receipt.players:GetSelectedHeroEntity(id)
	receipt.hero=hero
	if not hero or not canApplyTome(self,id,receipt) then return false end
	receipt.cost=self:GetTomeCost(id,receipt.stat)
	if not canApplyTome(self,id,receipt) then return false end
	local gold=receipt.players:GetGold(id)
	if not canApplyTome(self,id,receipt) then return false end
	if not tomeNumber(receipt.cost) or receipt.cost<=0 or receipt.cost%1~=0
		or not tomeNumber(gold) or gold<receipt.cost or gold%1~=0
		or not tomeNumber(receipt.amount) or receipt.amount<=0 then return false end
	local before=hero[receipt.getter](hero)
	if not canApplyTome(self,id,receipt) then return false end
	if not tomeNumber(before) or type(hero[receipt.modifier])~="function" or type(receipt.players.SpendGold)~="function"
		or type(DOTA_ModifyGold_PurchaseConsumable)~="number" then return false end
	-- Keep the reservation before the quote/read/native call: reentry cannot buy
	-- another type at an old count. Never resubmit an uncertain native debit.
	receipt.phase="debit_unknown"
	local ran,reason=pcall(receipt.players.SpendGold,receipt.players,id,receipt.cost,DOTA_ModifyGold_PurchaseConsumable)
	if not ownsTome(self,id,receipt) then return false end
	local observed,after=pcall(receipt.players.GetGold,receipt.players,id)
	if not ownsTome(self,id,receipt) then return false end
	if observed and tomeNumber(after) and after==gold-receipt.cost then
		receipt.phase="stat_ready"
	else pendingTome(receipt,ran and "debit_outcome_unconfirmed" or reason) end
	return false
end

function EconomyManager:PurchaseTome(playerId,tomeType)
	if self:HasPendingCurrencyOperation(playerId) then return false end
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) or not Validation.PlayerID(playerId) then return false end
	local stat=TOME_STATS[tomeType]
	if not stat then return false end
	self.pendingTomePurchases=self.pendingTomePurchases or {}
	if self.pendingTomePurchases[playerId] then return false end
	local row=self.tomePurchases and self.tomePurchases[playerId]
	if not row then return false end
	local count=row[tomeType]or 0
	if not tomeNumber(count) or count<0 or count%1~=0 then return false end
	local receipt={id=playerId,stat=tomeType,getter=stat[1],modifier=stat[2],amount=self.TOME_STAT_BONUS,
		count=count,row=row,counters=self.tomePurchases,players=PlayerResource,pending=self.pendingTomePurchases,phase="preparing",busy=true}
	self.pendingTomePurchases[playerId]=receipt
	local ran,reason=pcall(prepareTome,self,playerId,receipt)
	return finishTomeAttempt(self,playerId,receipt,ran,reason)
end

local function consumeTomeItem(self,item,statKey,context)
	if not item or item:IsNull()~=false or (self.tomeItemReceipts and self.tomeItemReceipts[item]) then return false end
	local hero=item:GetCaster()
	if not hero or hero:IsNull()~=false or hero:IsRealHero()~=true or hero:IsIllusion()~=false or hero:IsAlive()~=true then return false end
	local id=hero:GetPlayerOwnerID()
	if self:HasPendingCurrencyOperation(id) then return false end
	if not Validation.PlayerID(id) or PlayerResource:GetSelectedHeroEntity(id)~=hero then return false end
	self.pendingTomePurchases=self.pendingTomePurchases or {}
	self.tomeItemReceipts=self.tomeItemReceipts or {}
	if self.pendingTomePurchases[id] then return false end
	local row=self.tomePurchases and self.tomePurchases[id]
	if not row then return false end
	local stat=TOME_STATS[statKey]
	local count=row[statKey]or 0
	if not tomeNumber(count) or count<0 or count%1~=0 then return false end
	local receipt={id=id,hero=hero,stat=statKey,getter=stat[1],modifier=stat[2],count=count,row=row,counters=self.tomePurchases,
		players=PlayerResource,pending=self.pendingTomePurchases,kind="item",item=item,name=stat[3],items=self.tomeItemReceipts,cost=0,phase="preparing",busy=true}
	context.receipt=receipt
	receipt.pending[id]=receipt;receipt.items[item]=receipt
	if not holdsTomeItem(hero,item,receipt.name) or not canApplyTome(self,id,receipt) then return false end
	receipt.amount=item:GetSpecialValueFor("stat_bonus")
	local before=hero[receipt.getter](hero)
	if not canApplyTome(self,id,receipt) or not tomeNumber(before) or not tomeNumber(receipt.amount) or receipt.amount<=0
		or type(hero[receipt.modifier])~="function" or type(item.SpendCharge)~="function" then return false end
	if not holdsTomeItem(hero,item,receipt.name) then return false end
	local initial=item:GetCurrentCharges()
	if not canApplyTome(self,id,receipt) or not tomeNumber(initial) or initial<=0 or initial%1~=0 then return false end
	receipt.phase="charge_unknown"
	local ran,reason=pcall(item.SpendCharge,item)
	if not ownsTome(self,id,receipt) then return false end
	local deleted=item:IsNull()
	if deleted==true and initial==1 then receipt.phase="stat_ready";return true end
	if deleted==false then
		local remaining=item:GetCurrentCharges()
		if not ownsTome(self,id,receipt) then return false end
		-- The resource belonged to the captured actor at submission. Detachment
		-- after an observed decrement does not transfer that redeemed charge.
		-- Cleanup independently requires current ownership before any deletion.
		if tomeNumber(remaining) and remaining==initial-1 and item:IsNull()==false and item:GetAbilityName()==receipt.name then
			receipt.phase="stat_ready";return true
		end
	end
	pendingTome(receipt,ran and "charge_outcome_unconfirmed" or reason)
	return false
end

function EconomyManager:ConsumeInventoryTome(item,statKey)
	if not TOME_STATS[statKey] or self.preparingTomeItem or not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false end
	local token={};self.preparingTomeItem=token
	local context={}
	local ran,result=pcall(consumeTomeItem,self,item,statKey,context)
	if self.preparingTomeItem==token then self.preparingTomeItem=nil end
	local receipt=context.receipt
	if not receipt then return false end
	return finishTomeAttempt(self,receipt.id,receipt,ran,result)
end

--------------------------------------------------------------------------------
-- Register Panorama Custom Game Event Listeners
--------------------------------------------------------------------------------
function EconomyManager:RegisterEventHandlers()
	if not CustomGameEventManager or not CustomGameEventManager.RegisterListener then return false end
	self.registeredEvents = self.registeredEvents or {}
	local function register(name, callback)
		if self.registeredEvents[name] ~= nil then return end
		local listener = CustomGameEventManager:RegisterListener(name, callback)
		if listener == false then error("Economy listener registration rejected: " .. name) end
		self.registeredEvents[name] = listener or true -- Legacy nil-returning local adapters.
	end

	register("enfos_convert_gold_to_lumber", function(_, event)
		local playerId = event.PlayerID
		local amount = event.amount or 1000
		EconomyManager:ConvertGoldToLumber(playerId, amount)
	end)

	register("enfos_convert_lumber_to_gold", function(_, event)
		local playerId = event.PlayerID
		local amount = event.amount or 10
		EconomyManager:ConvertLumberToGold(playerId, amount)
	end)

	register("enfos_transfer_gold", function(_, event)
		local senderId = event.PlayerID
		local recipientId = event.recipient_id
		local amount = event.amount
		EconomyManager:TransferGold(senderId, recipientId, amount)
	end)

	register("enfos_transfer_lumber", function(_, event)
		local senderId = event.PlayerID
		local recipientId = event.recipient_id
		local amount = event.amount
		EconomyManager:TransferLumber(senderId, recipientId, amount)
	end)

	register("enfos_buy_tome", function(_, event)
		local playerId = event.PlayerID
		local tomeType = event.tome_type
		EconomyManager:PurchaseTome(playerId, tomeType)
	end)
	return true
end

return EconomyManager
