--------------------------------------------------------------------------------
-- ascended_shop.lua
-- Server-authoritative Ascended Shop service for Enfos Team Survival — SametC Edition
-- Manages the 30 launch Ascended items:
-- Recipe: required normal Dota item + Lumber -> Ascended version.
-- Enforces: base item consumed, 1 copy per hero, 90% sellback, stacking & Boss caps.
-- Reference: docs/GAME_DESIGN_MASTER.md § 23
-- Reference: docs/IMPLEMENTATION_ROADMAP.md § Phase 8
--------------------------------------------------------------------------------

require("lib/log")
local Boons = require("boons/boon_manager")
local Validation = require("lib/validation")

local AscendedShop = {}
AscendedShop.__index = AscendedShop

-- Lumber cost tiers (docs/GAME_DESIGN_MASTER.md § 23)
AscendedShop.TIER_1_LUMBER = 55
AscendedShop.TIER_2_LUMBER = 70
AscendedShop.TIER_3_LUMBER = 85

-- Sellback refund percentage (~90% underlying Gold and Lumber)
AscendedShop.SELLBACK_REFUND_PERCENT = 0.90

-- Catalog of 30 launch Ascended items
AscendedShop.ITEMS = {
	-- Tier 1 (55 Lumber)
	{ id = "item_ascended_thornplate", baseItem = "item_blade_mail", tier = 1, lumber = 55, gold = 2350, role = "Tank" },
	{ id = "item_ascended_sacred_reliquary", baseItem = "item_holy_locket", tier = 1, lumber = 55, gold = 2250, role = "Support" },
	{ id = "item_ascended_sunward_crest", baseItem = "item_solar_crest", tier = 1, lumber = 55, gold = 2575, role = "Support" },

	-- Tier 2 (70 Lumber)
	{ id = "item_ascended_bastion_guard", baseItem = "item_crimson_guard", tier = 2, lumber = 70, gold = 3725, role = "Tank" },
	{ id = "item_ascended_aegis_of_insight", baseItem = "item_pipe", tier = 2, lumber = 70, gold = 3725, role = "Tank" },
	{ id = "item_ascended_leviathan_harpoon", baseItem = "item_harpoon", tier = 2, lumber = 70, gold = 4700, role = "Fighter" },
	{ id = "item_ascended_warstride", baseItem = "item_sange_and_yasha", tier = 2, lumber = 70, gold = 4000, role = "Fighter" },
	{ id = "item_ascended_seraphic_greaves", baseItem = "item_guardian_greaves", tier = 2, lumber = 70, gold = 4350, role = "Support" },
	{ id = "item_ascended_mirror_lotus", baseItem = "item_lotus_orb", tier = 2, lumber = 70, gold = 3850, role = "Support" },
	{ id = "item_ascended_war_drums", baseItem = "item_boots_of_bearing", tier = 2, lumber = 70, gold = 4225, role = "Support" },
	{ id = "item_ascended_sovereign_bkb", baseItem = "item_black_king_bar", tier = 2, lumber = 70, gold = 4050, role = "Fighter" },
	{ id = "item_ascended_chrono_disk", baseItem = "item_aeon_disk", tier = 2, lumber = 70, gold = 3000, role = "Mage" },
	{ id = "item_ascended_astral_sphere", baseItem = "item_sphere", tier = 2, lumber = 70, gold = 4800, role = "Mage" },

	-- Tier 3 (85 Lumber)
	{ id = "item_ascended_worldheart", baseItem = "item_heart", tier = 3, lumber = 85, gold = 5300, role = "Tank" },
	{ id = "item_ascended_abyssal_dominion", baseItem = "item_abyssal_blade", tier = 3, lumber = 85, gold = 6150, role = "Fighter" },
	{ id = "item_ascended_blood_oath", baseItem = "item_satanic", tier = 3, lumber = 85, gold = 5050, role = "Carry" },
	{ id = "item_ascended_starforged_daedalus", baseItem = "item_greater_crit", tier = 3, lumber = 85, gold = 5200, role = "Carry" },
	{ id = "item_ascended_phantomwing", baseItem = "item_butterfly", tier = 3, lumber = 85, gold = 5000, role = "Carry" },
	{ id = "item_ascended_heavenpiercer", baseItem = "item_monkey_king_bar", tier = 3, lumber = 85, gold = 5000, role = "Carry" },
	{ id = "item_ascended_stormfather", baseItem = "item_mjollnir", tier = 3, lumber = 85, gold = 5500, role = "Carry" },
	{ id = "item_ascended_chronocore", baseItem = "item_octarine_core", tier = 3, lumber = 85, gold = 5100, role = "Mage" },
	{ id = "item_ascended_arc_bloodstone", baseItem = "item_bloodstone", tier = 3, lumber = 85, gold = 4700, role = "Mage" },
	{ id = "item_ascended_eternity_orb", baseItem = "item_refresher", tier = 3, lumber = 85, gold = 5000, role = "Mage" },
	{ id = "item_ascended_grand_vyse", baseItem = "item_sheepstick", tier = 3, lumber = 85, gold = 5200, role = "Mage" },
	{ id = "item_ascended_legion_cuirass", baseItem = "item_assault", tier = 3, lumber = 85, gold = 5125, role = "Fighter" },
	{ id = "item_ascended_absolute_zero", baseItem = "item_shivas_guard", tier = 3, lumber = 85, gold = 4500, role = "Mage" },
	{ id = "item_ascended_eye_of_deep_winter", baseItem = "item_skadi", tier = 3, lumber = 85, gold = 5900, role = "Carry" },
	{ id = "item_ascended_world_chain", baseItem = "item_gungir", tier = 3, lumber = 85, gold = 4650, role = "Carry" },
	{ id = "item_ascended_tempest_waker", baseItem = "item_wind_waker", tier = 3, lumber = 85, gold = 6800, role = "Mage" },
	{ id = "item_ascended_soulpiercer", baseItem = "item_bloodthorn", tier = 3, lumber = 85, gold = 6250, role = "Carry" },

	-- Special Ascended Blessing (Consumes Scepter + 40 Lumber -> frees slot)
	{ id = "item_ascended_aghanims_blessing", baseItem = "item_ultimate_scepter", tier = 1, lumber = 40, gold = 4200, role = "All" },
}

-- Fast lookup map
AscendedShop.LOOKUP = {}
for _, entry in ipairs(AscendedShop.ITEMS) do
	-- Native-derived items retain their base active/passive implementation.
	entry.available = true
	AscendedShop.LOOKUP[entry.id] = entry
end

--------------------------------------------------------------------------------
-- Initialize Ascended Shop Service
--------------------------------------------------------------------------------
function AscendedShop:Init(economyManager)
	self.economyManager = economyManager
	-- One in-flight original/replacement pair per player, match-local only.
	-- Reinitializing this service must not forget a detached original item.
	self.preparingUpgrades = self.preparingUpgrades or {}
	self.pendingRestorations = self.pendingRestorations or {}
	self.pendingSales = self.pendingSales or {}
	self.saleCreditFailures = self.saleCreditFailures or {}
	self:RegisterEventHandlers()
	self:SyncCatalogNetTable()
	Log:Info("ascended_shop", "AscendedShop service initialized with %d items.", #self.ITEMS)
end

--------------------------------------------------------------------------------
-- Catalog Synchronization via NetTable
--------------------------------------------------------------------------------
function AscendedShop:SyncCatalogNetTable()
	if not CustomNetTables then return end

	local catalogData = {}
	for idx, item in ipairs(self.ITEMS) do
		catalogData[tostring(idx)] = {
			id = item.id,
			base_item = item.baseItem,
			tier = item.tier,
			lumber = item.lumber,
			gold = item.gold,
			role = item.role,
			available = item.available and 1 or 0,
		}
	end

	CustomNetTables:SetTableValue("ascended_shop", "catalog", catalogData)
end

--------------------------------------------------------------------------------
-- Inventory Helpers
--------------------------------------------------------------------------------
function AscendedShop:FindItemInHero(hero, itemName)
	if not hero or hero:IsNull() then return nil, -1 end

	-- Check inventory slots 0 to 5, and stash slots 9 to 14
	for slot = 0, 14 do
		local item = hero:GetItemInSlot(slot)
		if item and not item:IsNull() and item:GetAbilityName() == itemName then
			return item, slot
		end
	end
	return nil, -1
end

function AscendedShop:HasAscendedCopy(hero, ascendedId)
	if not hero or hero:IsNull() then return false end
	if ascendedId == "item_ascended_aghanims_blessing" and hero.HasModifier then
		if hero:HasModifier("modifier_item_ascended_aghanims_blessing_consumed") or
		   hero:HasModifier("modifier_item_ultimate_scepter_consumed") then
			return true
		end
	end
	local item = self:FindItemInHero(hero, ascendedId)
	return item ~= nil
end

local function itemSlot(hero, item)
	for slot=0,14 do if hero:GetItemInSlot(slot)==item then return slot end end
	return -1
end

local function publishPayment(economy,playerId)
	economy.pendingPublications=economy.pendingPublications or {}
	economy.pendingPublications[playerId]=true
	pcall(economy.SyncNetTable,economy,playerId)
end

local function transactionReason(value)
	local ok,text=pcall(tostring,value)
	return ok and text:sub(1,512) or "unprintable_error"
end

-- Match-local aggregate diagnostics, never a native Gold retry queue.
function AscendedShop:RecordSaleCreditFailure(playerId,resource,amount,reason,outcome,receipt)
	if type(playerId)~="number" or playerId<0 or playerId>=(DOTA_MAX_TEAM_PLAYERS or 24)
		or playerId~=math.floor(playerId) or (resource~="gold" and resource~="lumber")
		or (outcome~="unsubmitted" and outcome~="unconfirmed") then return false end
	amount=Validation.Finite(amount)
	if not amount or amount<0 or amount>100000000 then return false end
	self.saleCreditFailures=self.saleCreditFailures or {}
	local row=self.saleCreditFailures[playerId] or {}
	self.saleCreditFailures[playerId]=row
	local key=resource.."Failures"
	local recorded=resource.."FailureRecorded"
	if not receipt or not receipt[recorded] then
		row[resource]=(row[resource] or 0)+amount
		row[key]=(row[key] or 0)+1
		if receipt then receipt[recorded]=true end
	end
	row[resource.."Outcome"]=outcome
	row.lastError=transactionReason(reason)
	local diagnostic=resource.."_"..outcome.."_logged"
	if not row[diagnostic] then
		row[diagnostic]=true
		pcall(Log.Error,Log,"ascended_shop","Sale credit incomplete: player=%d resource=%s requested=%d outcome=%s reason=%s",
			playerId,resource,amount,outcome,row.lastError)
	end
	return true
end

local function ownsSale(self,id,pending,phase)
	return self.pendingSales and self.pendingSales[id]==pending
		and (phase and pending.phase==phase or not phase and (pending.phase=="observing" or pending.phase=="crediting"))
end

local function goldInteger(value)
	return type(value)=="number" and value>=0 and value<=2147483647 and value%1==0
end

local function attemptSaleGold(self,id,pending)
	local receipt=pending.receipt
	local function unsubmitted(reason)
		pcall(self.RecordSaleCreditFailure,self,id,"gold",receipt.goldRefund,reason,"unsubmitted",receipt)
	end
	local players,economy=receipt.players,receipt.economy
	if not players or players~=PlayerResource or type(players.GetGold)~="function"
		or type(players.ModifyGold)~="function" or not goldInteger(receipt.goldReason)
		or not goldInteger(receipt.goldRefund) or type(economy.AcquireGoldObservation)~="function" then
		unsubmitted("native_gold_readiness_unavailable");return
	end
	local token={}
	local slots=economy:AcquireGoldObservation(id,token)
	if not slots then unsubmitted("native_gold_observer_busy");return end
	pending.goldFlights,pending.goldObserver=slots,token
	local function owns()
		return ownsSale(self,id,pending,"crediting") and pending.receipt==receipt and pending.deletionConfirmed==true
			and PlayerResource==players and economy.currencyInFlight==slots and slots[id]==token
	end
	local observed,before=pcall(players.GetGold,players,id)
	if not observed or not goldInteger(before) or not goldInteger(before+receipt.goldRefund) then
		unsubmitted(observed and "native_gold_balance_unavailable" or before);return
	end
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) or not Validation.PlayerID(id) or not owns() then
		unsubmitted("native_gold_context_unavailable");return
	end
	local credit=players.ModifyGold
	if type(credit)~="function" then unsubmitted("native_gold_api_unavailable");return end
	-- Reserve submission once; only this attempt's immediate balance observation
	-- can acknowledge payment. A return value or later coincidence cannot do so.
	receipt.goldAttempted=true
	local ran,reason=pcall(credit,players,id,receipt.goldRefund,true,receipt.goldReason)
	receipt.goldCallReturned=ran
	local read,after=pcall(players.GetGold,players,id)
	if owns() and read and goldInteger(after) and after==before+receipt.goldRefund then
		receipt.goldConfirmed=true
	else
		pcall(self.RecordSaleCreditFailure,self,id,"gold",receipt.goldRefund,
			ran and "native_gold_outcome_unconfirmed" or reason,"unconfirmed",receipt)
	end
end

-- Only observation and idempotent/unsubmitted credit are retried. Native item
-- removal is submitted once by Sellback; an attempted Gold call is never replayed.
function AscendedShop:RecoverPendingSale(playerId,immediate)
	if type(playerId)~="number" or playerId<0 or playerId>=(DOTA_MAX_TEAM_PLAYERS or 24) or playerId~=math.floor(playerId) then return false end
	local pending=self.pendingSales and self.pendingSales[playerId]
	if not pending or pending.busy or not ownsSale(self,playerId,pending) then return false end
	if not immediate then
		if not Validation.CanMutateMatch(Boons:StopIfFinished()) or Time()<(pending.nextRetryAt or 0) then return false end
	end
	pending.busy=true
	local ran,completed,status=pcall(function()
		local receipt=pending.receipt
		if pending.phase=="observing" then
			local deleted=pending.item:IsNull()
			if not ownsSale(self,playerId,pending,"observing") then return false,"sale_ownership_changed" end
			if deleted==true then pending.deletionConfirmed=true;pending.phase="crediting"
			elseif deleted==false and pending.hero and pending.hero:IsNull()==false then
				local slot=itemSlot(pending.hero,pending.item)
				if not ownsSale(self,playerId,pending,"observing") then return false,"sale_ownership_changed" end
				if slot>=0 then
					if pending.item.enfosAscendedSaleReceipt==receipt then
						pending.item.enfosAscendedSaleResolved=nil
						pending.item.enfosAscendedSaleReceipt=nil
					end
					pending.phase="rejected"
					self.pendingSales[playerId]=nil
					return false,"item_retained"
				end
			end
			if pending.phase=="observing" then return false,"sale_observation_pending" end
		end
		if not ownsSale(self,playerId,pending,"crediting") or pending.deletionConfirmed~=true then return false,"sale_observation_pending" end
		if not Validation.CanMutateMatch(Boons:StopIfFinished()) or not ownsSale(self,playerId,pending,"crediting") then return false,"sale_credit_pending" end
		local newlyCredited=receipt.lumberCredited~=true
		if newlyCredited then
			local ok,err=pcall(receipt.economy.CreditAscendedRefund,receipt.economy,receipt)
			if not ownsSale(self,playerId,pending,"crediting") then return false,"sale_ownership_changed" end
			if receipt.lumberCredited~=true then
				pcall(self.RecordSaleCreditFailure,self,playerId,"lumber",receipt.lumberRefund,ok and "not_credited" or err,"unconfirmed",receipt)
			end
		end
		if not ownsSale(self,playerId,pending,"crediting") then return false,"sale_ownership_changed" end
		if not receipt.goldAttempted then
			attemptSaleGold(self,playerId,pending)
		end
		if not ownsSale(self,playerId,pending,"crediting") then return false,"sale_ownership_changed" end
		local noRetryWork=receipt.lumberCredited==true and receipt.goldAttempted==true
		if noRetryWork then
			pending.phase=receipt.goldConfirmed and "committed" or "uncertain"
			self.pendingSales[playerId]=nil
		end
		if newlyCredited and receipt.lumberCredited==true then publishPayment(receipt.economy,playerId) end
		if noRetryWork then
			pcall(Log.Info,Log,"ascended_shop","SELLBACK: player=%d item=%s gold_requested=%d lumber=%d bonus=%d gold_call_returned=%s gold_confirmed=%s lumber_credited=true",
				playerId,receipt.id,receipt.goldRefund,receipt.lumberRefund,receipt.bonusRefund,tostring(receipt.goldCallReturned==true),tostring(receipt.goldConfirmed==true))
		end
		if not receipt.goldAttempted then return false,"gold_unavailable" end
		if not receipt.goldConfirmed then return false,"gold_outcome_unknown" end
		if receipt.lumberCredited~=true then return false,"lumber_credit_pending" end
		return true
	end)
	local finalized,finalError=pcall(function()
		if not ran and ownsSale(self,playerId,pending) then pending.reason=transactionReason(completed) end
		if ownsSale(self,playerId,pending) then
			pending.nextRetryAt=Time()+1
			if (pending.phase=="observing" or pending.deletionConfirmed~=true) and not pending.observationLogged then
				pending.observationLogged=true
				pcall(Log.Warn,Log,"ascended_shop","Sale observation pending: player=%d item=%s reason=%s",playerId,pending.receipt.id,pending.reason or "deletion_unconfirmed")
			end
		end
	end)
	if pending.goldFlights and pending.goldFlights[playerId]==pending.goldObserver then pending.goldFlights[playerId]=nil end
	pending.goldFlights,pending.goldObserver=nil,nil
	pending.busy=false
	if not finalized then error(finalError) end
	if not ran then return false,pending.phase=="observing" and "sale_observation_pending" or "lumber_credit_pending" end
	return completed,status
end

function AscendedShop:RetryPendingSales()
	if not self.pendingSales or next(self.pendingSales)==nil then return true end
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false end
	for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
		if self.pendingSales[id] then self:RecoverPendingSale(id) end
	end
	return next(self.pendingSales)==nil
end

-- Native deletion is submitted once by PurchaseUpgrade. Recovery observes that
-- exact original and settles the retained receipt; it never deletes it again.
local function finishPendingUpgrade(self,playerId,hero,pending,owns,players)
	local ran,committed=pcall(function()
		if not owns() or not pending.payment or not pending.economy then return false end
		if pending.phase=="committing" then
			local removed=pending.item:IsNull()
			if not owns() or removed~=true then return false end
			pending.phase="settling"
		end
		pending.replacement.enfosAscendedBonusLumberSpent=pending.payment.bonus
		if not owns() or pending.economy:SettleAscendedLumber(pending.payment,true)~=true then return false end
		if not owns() then return false end
		pending.phase="committed"
		self.pendingRestorations[playerId]=nil
		return true
	end)
	if not ran and owns() then pending.reason=transactionReason(committed) end
	if not ran or not committed then return false end

	-- Receipt completion is data-only, including a result during observation of
	-- already submitted deletion. New native success cues need a current actor.
	local function feedbackReady()
		local ok,allowed=pcall(function()
			return not Boons:StopIfFinished() and Validation.SelectedHero(playerId,hero,players)==hero
				and not Boons:StopIfFinished()
		end)
		return ok and allowed==true
	end
	publishPayment(pending.economy,playerId)
	if feedbackReady() and hero.EmitSound then pcall(hero.EmitSound,hero,"Item.PickUpGemWorld") end
	if feedbackReady() and ParticleManager then pcall(function()
		local fx=ParticleManager:CreateParticle("particles/generic_hero_status/hero_levelup.vpcf",PATTACH_ABSORIGIN_FOLLOW,hero)
		ParticleManager:ReleaseParticleIndex(fx)
	end) end
	pcall(Log.Info,Log,"ascended_shop","SUCCESS: Player %d upgraded %s -> %s (Cost: %d Lumber)",playerId,pending.baseName,pending.id,pending.cost)
	pcall(function()require("stats/match_report"):AscendedPurchased(playerId,pending.id)end)
	return true
end

-- Native admission/read callbacks share the journal's existing busy latch.
-- Immediate compensating rollback retains its pause/death/end allowance; later
-- recovery must not start another native mutation after losing live admission.
function AscendedShop:RecoverPendingItem(playerId,hero,immediate)
	if type(playerId)~="number" or playerId<0 or playerId>=(DOTA_MAX_TEAM_PLAYERS or 24)
		or playerId~=math.floor(playerId) then return false end
	local records=self.pendingRestorations
	local pending=records and records[playerId]
	if not pending or pending.busy then return false end
	local phase=pending.phase
	if phase~="restoring" and phase~="committing" and phase~="settling" then return false end
	local item,slot,replacement=pending.item,pending.slot,pending.replacement
	local allocationOnly=pending.restoreOriginal==false
	if allocationOnly then
		if pending.payment~=nil then return false end
		hero=pending.hero
	end
	if not hero or pending.hero~=hero or type(slot)~="number" or slot<0 or slot>14 or slot%1~=0 then return false end
	local recordedPlayers=pending.players
	local players,economy,payment=recordedPlayers or PlayerResource,pending.economy,pending.payment
	local token={}
	pending.busy,pending.recoveryToken=true,token
	immediate=immediate==true
	local attempted,deferred,blocked=false,false,false
	local clockFailed,clockError=false,nil
	local function clock()
		local ok,value=pcall(Time)
		if not ok or type(value)~="number" or value~=value or value==math.huge or value==-math.huge then
			clockFailed,clockError=true,ok and "Ascended recovery clock unavailable" or value
			error(clockError)
		end
		return value
	end
	local function owns()
		return self.pendingRestorations==records and records[playerId]==pending
			and pending.recoveryToken==token and pending.busy==true and PlayerResource==players
			and pending.hero==hero and pending.item==item and pending.slot==slot
			and pending.replacement==replacement and pending.economy==economy and pending.payment==payment
			and pending.players==recordedPlayers and (pending.restoreOriginal==false)==allocationOnly
			and (phase=="restoring" and pending.phase=="restoring"
				or phase~="restoring" and (pending.phase=="committing" or pending.phase=="settling"))
	end
	local function current()
		return owns() and (allocationOnly or Validation.SelectedHero(playerId,hero,players)==hero) and owns()
	end
	local function ready()
		if not immediate and not Validation.CanMutateMatch(Boons:StopIfFinished()) then blocked=true;return false end
		if not owns() or (not allocationOnly and Validation.SelectedHero(playerId,hero,players,not immediate)~=hero) or not owns() then
			blocked=true;return false
		end
		if not immediate and not Validation.CanMutateMatch(Boons:StopIfFinished()) then blocked=true;return false end
		return owns()
	end
	local function slotOf(handle)
		if not current() then return nil end
		if allocationOnly and hero:IsNull()==true then return -1 end
		for index=0,14 do
			if hero:IsNull()~=false then return nil end
			if hero:GetItemInSlot(index)==handle then
				if current() then return index end
				return nil
			end
		end
		if current() then return -1 end
		return nil
	end
	local ok,result=pcall(function()
		if not ready() then return false end
		if not immediate and clock()<(pending.nextRetryAt or 0) then
			deferred=true
			if phase~="restoring" or replacement or payment then return false end
			if allocationOnly then return owns() end
			local actual=slotOf(item)
			return actual==slot and item:IsNull()==false and current()
		end
		if not ready() then return false end
		if phase~="restoring" then return finishPendingUpgrade(self,playerId,hero,pending,owns,players) end
		if replacement then
			local removed=replacement:IsNull()
			if not current() or type(removed)~="boolean" then return false end
			if not removed then
				if not ready() then return false end
				attempted=true
				local ran,reason=pcall(UTIL_Remove,replacement)
				if not owns() then return false end
				if not ran then pending.reason=transactionReason(reason) end
				removed=replacement:IsNull()
				if not owns() or removed~=true then return false end
			end
			local actual=slotOf(replacement)
			if actual~= -1 or not owns() then return false end
			pending.replacement,replacement=nil,nil
		end
		if allocationOnly then return owns() end
		if not current() or item:IsNull()~=false or not current() then return false end
		local actual=slotOf(item)
		if actual==nil or not owns() then return false end
		if actual<0 then
			if not ready() then return false end
			attempted=true
			pcall(hero.AddItem,hero,item)
			if not owns() then return false end
			actual=slotOf(item)
		end
		if actual==nil or actual<0 or not owns() then return false end
		if actual~=slot then
			if not ready() then return false end
			attempted=true
			pcall(hero.SwapItems,hero,actual,slot)
		end
		if not owns() then return false end
		local finalSlot=slotOf(item)
		return finalSlot==slot and item:IsNull()==false and current()
	end)
	local finalized,finalError=pcall(function()
		if clockFailed or (ok and result and phase~="restoring") then return end
		if not owns() then return end
		if ok and result==true and payment then
			local settled,ack=pcall(economy.SettleAscendedLumber,economy,payment,false)
			if not owns() then result=false;return end
			publishPayment(economy,playerId)
			if not owns() then result=false;return end
			if not settled or ack~=true then
				ok,result=false,settled and "refund_not_acknowledged" or ack
			end
		end
		if ok and result==true then
			records[playerId]=nil
			if allocationOnly then
				pcall(Log.Info,Log,"ascended_shop","Unsubmitted upgrade allocation retired: player=%d",playerId)
			else
				pcall(Log.Info,Log,"ascended_shop","Original item recovered: player=%d slot=%d",playerId,slot)
			end
			return
		end
		if not deferred and (attempted or not blocked) then
			local nextRetryAt=clock()+1
			if owns() then pending.nextRetryAt=nextRetryAt end
		end
		if not owns() then return end
		if phase~="restoring" then
			if not ok then pending.reason=transactionReason(result) end
			if not pending.commitLogged then
				pending.commitLogged=true
				pcall(Log.Error,Log,"ascended_shop","Upgrade commit pending: player=%d item=%s reason=%s",playerId,pending.id,pending.reason or "awaiting_deletion_or_payment")
			end
		elseif not pending.logged and not blocked then
			pending.logged=true
			pcall(Log.Error,Log,"ascended_shop","Original item recovery pending: player=%d slot=%d reason=%s",playerId,slot,transactionReason(ok and "not_restored" or result))
		end
	end)
	if pending.recoveryToken==token then pending.recoveryToken=nil;pending.busy=false end
	if clockFailed then error(clockError) end
	if not finalized then error(finalError) end
	return ok and result==true
end

--------------------------------------------------------------------------------
-- Upgrade Eligibility Check
--------------------------------------------------------------------------------
function AscendedShop:CanUpgrade(playerId,ascendedId,preparation)
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false,"not_available" end
	local entry=self.LOOKUP[ascendedId]
	if not entry then return false,"unknown_item" end
	if not entry.available then return false,"not_available" end
	if not Validation.PlayerID(playerId) then return false,"invalid_player" end
	if self.preparingUpgrades and self.preparingUpgrades[playerId] and self.preparingUpgrades[playerId]~=preparation then
		return false,"item_creation_failed"
	end
	local players,economy=PlayerResource,self.economyManager
	local cost,baseName=entry.lumber,entry.baseItem
	local hero=Validation.SelectedHero(playerId,nil,players,true)
	if not hero then return false,"hero_unavailable" end
	if hero.enfosBlessingTransaction then return false,"item_creation_failed" end
	if self.pendingRestorations and self.pendingRestorations[playerId] then
		self:RecoverPendingItem(playerId,hero)
		if self.pendingRestorations[playerId] then return false,"item_creation_failed" end
	end
	if self:HasAscendedCopy(hero,ascendedId) then return false,"already_owned" end
	local baseItem,slot=self:FindItemInHero(hero,baseName)
	if not baseItem then return false,"missing_base_item" end
	if not economy or type(economy.GetLumber)~="function" then return false,"not_available" end
	if economy:GetLumber(playerId)<cost then return false,"insufficient_lumber" end
	if self.economyManager~=economy or self.LOOKUP[ascendedId]~=entry or entry.lumber~=cost or entry.baseItem~=baseName
		or not Validation.CanMutateMatch(Boons:StopIfFinished())
		or Validation.SelectedHero(playerId,hero,players,true)~=hero
		or hero:GetItemInSlot(slot)~=baseItem or baseItem:IsNull()~=false
		or not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false,"hero_unavailable" end
	return true,"ok",baseItem,slot,hero
end

--------------------------------------------------------------------------------
-- Transactional Purchase / Upgrade
--------------------------------------------------------------------------------
function AscendedShop:PurchaseUpgrade(playerId,ascendedId)
	if type(playerId)~="number" or playerId<0 or playerId>=(DOTA_MAX_TEAM_PLAYERS or 24)
		or playerId~=math.floor(playerId) then return false,"invalid_player" end
	local preparing=self.preparingUpgrades or {}
	self.preparingUpgrades=preparing
	if preparing[playerId] then return false,"item_creation_failed" end
	local token={}
	preparing[playerId]=token
	local players,economy,lookup=PlayerResource,self.economyManager,self.LOOKUP
	local entry=lookup and lookup[ascendedId]
	local cost,baseName=entry and entry.lumber,entry and entry.baseItem
	local records,pending,hero,baseItem,slot,newItem,payment
	local function context()
		return self.preparingUpgrades==preparing and preparing[playerId]==token and PlayerResource==players
			and self.economyManager==economy and self.LOOKUP==lookup and lookup[ascendedId]==entry
			and entry and entry.available==true and entry.lumber==cost and entry.baseItem==baseName
	end
	local function owns()
		return pending and self.pendingRestorations==records and records[playerId]==pending
			and pending.purchaseToken==token and pending.hero==hero and pending.item==baseItem
			and pending.slot==slot and pending.replacement==newItem and pending.payment==payment
			and pending.economy==economy and pending.players==players and pending.id==ascendedId
			and pending.cost==cost and pending.baseName==baseName
	end
	local function actorReady()
		return context() and Validation.CanMutateMatch(Boons:StopIfFinished())
			and Validation.SelectedHero(playerId,hero,players,true)==hero
			and Validation.CanMutateMatch(Boons:StopIfFinished()) and context()
	end
	local function feedbackReady()
		local ok,allowed=pcall(function()
			return Validation.CanMutateMatch(Boons:StopIfFinished())
				and Validation.SelectedHero(playerId,hero,players,true)==hero
				and Validation.CanMutateMatch(Boons:StopIfFinished())
		end)
		return ok and allowed==true
	end
	local function ready(stage)
		if not actorReady() or (pending and (not owns() or pending.phase~="upgrading" or pending.busy~=true)) then return false end
		if baseItem:IsNull()~=false or baseItem:GetAbilityName()~=baseName then return false end
		if newItem and (newItem:IsNull()~=false or newItem:GetAbilityName()~=ascendedId) then return false end
		local originalSlot=itemSlot(hero,baseItem)
		if stage=="original" then
			if originalSlot~=slot then return false end
		else
			if originalSlot~=-1 or not newItem or newItem:IsNull()~=false then return false end
			if stage=="delivered" and itemSlot(hero,newItem)~=slot then return false end
		end
		if ascendedId~="item_ascended_aghanims_blessing" then
			for index=0,14 do
				if hero:IsNull()~=false then return false end
				local it=hero:GetItemInSlot(index)
				if it and it~=newItem and it:IsNull()==false and it:GetAbilityName()==ascendedId then return false end
			end
		end
		return actorReady() and (not pending or (owns() and pending.phase=="upgrading" and pending.busy==true))
	end
	local function rollback(reason)
		if not owns() or (pending.phase~="upgrading" and pending.phase~="allocating") then return false,"item_creation_failed" end
		pending.phase,pending.busy="restoring",true
		pending.reason=transactionReason(reason or "admission_changed")
		pcall(Log.Warn,Log,"ascended_shop","Upgrade rollback: player=%d item=%s reason=%s",playerId,ascendedId,pending.reason)
		pending.busy=false
		self:RecoverPendingItem(playerId,hero,true)
		return false,"item_creation_failed"
	end
	local ran,accepted,reason,replacement=pcall(function()
		if not entry then return false,"unknown_item" end
		if type(cost)~="number" or cost<1 or cost>100000000 or cost%1~=0 or type(baseName)~="string" then return false,"not_available" end
		local allowed,why,original,index,selected=self:CanUpgrade(playerId,ascendedId,token)
		if not allowed then return false,why end
		hero,baseItem,slot=selected,original,index
		if not hero or type(slot)~="number" or slot<0 or slot>14 or slot%1~=0 or not ready("original") then return false,"hero_unavailable" end

		if ascendedId=="item_ascended_aghanims_blessing" then
			local AghanimManager=require("heroes/aghanim_manager")
			local receipt
			local options={}
			options.authorize=function()
				local active=hero.enfosBlessingTransaction
				return active and active.options==options and active.item==baseItem and active.phase=="granting" and ready("original")
			end
			options.reserve=function()
				receipt=economy:ReserveAscendedLumber(playerId,cost,options.authorize)
				if receipt then publishPayment(economy,playerId) end
				return receipt~=nil and options.authorize()==true
			end
			options.settle=function(consumed)
				if not receipt then return not consumed end
				if not economy:SettleAscendedLumber(receipt,consumed) then return false end
				publishPayment(economy,playerId)
				return true
			end
			options.onConsumed=function()
				if feedbackReady() and hero.EmitSound then pcall(hero.EmitSound,hero,"DOTA_Item.Refresher.Activate") end
				if feedbackReady() and ParticleManager then pcall(function()
					local fx=ParticleManager:CreateParticle("particles/items_fx/aegis_respawn_spotlight.vpcf",PATTACH_ABSORIGIN_FOLLOW,hero)
					ParticleManager:ReleaseParticleIndex(fx)
				end) end
				pcall(Log.Info,Log,"ascended_shop","Player %d upgraded Scepter -> Aghanim's Blessing (slot freed).",playerId)
				pcall(function()require("stats/match_report"):AscendedPurchased(playerId,ascendedId)end)
			end
			if not AghanimManager:ConsumeBlessing(hero,baseItem,options) then return false,"item_creation_failed" end
			pcall(function()
				if actorReady() then
					local name=hero.GetUnitName and hero:GetUnitName() or ""
					local role=hero.heroRole or AghanimManager:DetectHeroRole(name)
					if actorReady() then AghanimManager:UpdateHeroAghanimState(hero,role) end
				end
			end)
			return true,"ok",nil
		end

		local state={}
		for _,field in ipairs({{"GetCooldownTimeRemaining","StartCooldown",false},{"GetCurrentCharges","SetCurrentCharges",true},{"GetSecondaryCharges","SetSecondaryCharges",true}}) do
			if type(baseItem[field[1]])=="function" then
				local value=baseItem[field[1]](baseItem)
				if type(value)~="number" or value~=value or value==math.huge or value==-math.huge
					or (field[3] and (value%1~=0 or value< -2147483648 or value>2147483647)) then return false,"item_creation_failed" end
				state[#state+1]={setter=field[2],value=value}
				if not ready("original") then return false,"item_creation_failed" end
			end
		end
		self.pendingRestorations=self.pendingRestorations or {}
		records=self.pendingRestorations
		if records[playerId] then return false,"item_creation_failed" end
		pending={hero=hero,item=baseItem,slot=slot,phase="allocating",busy=true,purchaseToken=token,
			economy=economy,players=players,id=ascendedId,cost=cost,baseName=baseName,restoreOriginal=false}
		records[playerId]=pending
		local created,value=pcall(CreateItem,ascendedId,hero,hero)
		if not created then
			if owns() and pending.phase=="allocating" then
				pending.phase="allocation_unknown";pending.reason=transactionReason(value)
				pcall(Log.Error,Log,"ascended_shop","Upgrade allocation pending: player=%d item=%s reason=%s",playerId,ascendedId,pending.reason)
			end
			return false,"item_creation_failed"
		end
		if not value then
			if owns() and pending.phase=="allocating" then records[playerId]=nil end
			return false,"item_creation_failed"
		end
		-- Retain a returned native handle in its original journal, never in a
		-- replacement map/transaction installed by a callback.
		if pending.purchaseToken==token and pending.replacement==nil then pending.replacement=value;newItem=value end
		if not owns() or pending.phase~="allocating" then return false,"item_creation_failed" end
		local identified,validReplacement=pcall(function()
			return newItem~=baseItem and newItem:IsNull()==false and newItem:GetAbilityName()==ascendedId
		end)
		if not owns() or pending.phase~="allocating" then return false,"item_creation_failed" end
		if not identified or validReplacement~=true then
			pending.phase="allocation_unknown"
			pending.reason=identified and "replacement_identity_unconfirmed" or transactionReason(validReplacement)
			pcall(Log.Error,Log,"ascended_shop","Upgrade allocation pending: player=%d item=%s reason=%s",playerId,ascendedId,pending.reason)
			return false,"item_creation_failed"
		end
		pending.phase="upgrading"
		if not ready("original") then return rollback("allocation_admission_changed") end
		pending.restoreOriginal=true
		hero:TakeItem(baseItem)
		if not ready("detached") then return rollback("detachment_not_admitted") end
		hero:AddItem(newItem)
		if not actorReady() or not owns() then return rollback("delivery_admission_changed") end
		local actualSlot=itemSlot(hero,newItem)
		if actualSlot<0 then return rollback("replacement_not_owned") end
		if actualSlot~=slot then
			if not ready("detached") then return rollback("positioning_not_admitted") end
			hero:SwapItems(actualSlot,slot)
		end
		if not ready("delivered") then return rollback("replacement_slot_unconfirmed") end
		for _,field in ipairs(state) do
			if not ready("delivered") then return rollback("state_transfer_not_admitted") end
			newItem[field.setter](newItem,field.value)
		end
		if not ready("delivered") then return rollback("payment_not_admitted") end
		local reserved,receipt=pcall(economy.ReserveAscendedLumber,economy,playerId,cost,function()return ready("delivered")end)
		if reserved and receipt then payment=receipt;pending.payment=receipt end
		if not owns() then return false,"item_creation_failed" end
		if not reserved or not receipt then return rollback("payment_not_reserved") end
		publishPayment(economy,playerId)
		if not ready("delivered") then return rollback("original_deletion_not_admitted") end
		pending.phase,pending.busy="committing",true
		local removed,removeError=pcall(UTIL_Remove,baseItem)
		if not owns() or pending.phase~="committing" then return false,"item_creation_failed" end
		if not removed then pending.reason=transactionReason(removeError) end
		pending.busy=false
		if self:RecoverPendingItem(playerId,hero,true) then return true,"success",newItem end
		return false,"item_creation_failed"
	end)
	if not ran and owns() and (pending.phase=="allocating" or pending.phase=="upgrading") then
		local repaired=pcall(rollback,accepted)
		if not repaired then pending.reason=transactionReason(accepted) end
	end
	if pending and pending.purchaseToken==token then
		pending.purchaseToken=nil
		if pending.recoveryToken==nil then pending.busy=false end
	end
	if preparing[playerId]==token then preparing[playerId]=nil end
	if not ran then
		pcall(Log.Warn,Log,"ascended_shop","Upgrade interrupted: player=%d reason=%s",playerId,transactionReason(accepted))
		return false,"item_creation_failed"
	end
	return accepted,reason,replacement
end

--------------------------------------------------------------------------------
-- Sellback with 90% Refund
--------------------------------------------------------------------------------
local function prepareSale(self,playerId,item,attempt)
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false, 0, 0 end
	if not Validation.PlayerID(playerId) then return false, 0, 0 end
	if self.pendingSales and self.pendingSales[playerId] then return false,0,0,"sale_pending" end
	if not item or item:IsNull() then return false, 0, 0 end
	if item.enfosAscendedSaleResolved then return false, 0, 0 end
	for _, pending in pairs(self.pendingSales or {}) do
		if pending.item==item then return false,0,0,"sale_pending" end
	end
	local itemName = item:GetAbilityName()
	local entry = self.LOOKUP[itemName]
	if not entry then return false, 0, 0 end
	-- A delivered replacement is not paid/committed until its purchase ends.
	-- A failed rollback may leave it visible until cleanup succeeds. Reserve the
	-- exact handles across inventories so sale cannot fund a free base recovery.
	for _, pending in pairs(self.pendingRestorations or {}) do
		if pending.item == item or pending.replacement == item then return false, 0, 0 end
	end

	local hero = attempt.players:GetSelectedHeroEntity(playerId)
	if not hero or hero:IsNull() then return false, 0, 0 end

	local owned=false
	for slot=0,14 do if hero:GetItemInSlot(slot)==item then owned=true;break end end
	if not owned then return false,0,0 end
	local refundRate = self.SELLBACK_REFUND_PERCENT
		+ Boons:GetBonus(PlayerResource:GetTeam(playerId), "merchants_favor") / 100
	local goldRefund = math.floor(entry.gold * refundRate)
	local lumberRefund = math.floor(entry.lumber * refundRate)
	local bonusSpent = math.min(entry.lumber, item.enfosAscendedBonusLumberSpent or 0)
	local bonusRefund = math.min(lumberRefund, math.floor(bonusSpent * refundRate))
	local economy=self.economyManager
	if economy~=attempt.economy then return false,0,0 end
	if not economy or not economy.PrepareAscendedRefund then return false,0,0 end
	local receipt=economy:PrepareAscendedRefund(playerId,lumberRefund,bonusRefund)
	if not receipt then return false,0,0 end
	receipt.id,receipt.goldRefund=itemName,goldRefund
	receipt.players,receipt.goldReason=attempt.players,attempt.goldReason
	if not goldInteger(receipt.goldReason) or not goldInteger(goldRefund) then return false,0,0 end
	if item:IsNull()~=false or hero:IsNull()~=false or item:GetAbilityName()~=itemName
		or attempt.players:GetSelectedHeroEntity(playerId)~=hero or itemSlot(hero,item)<0 then return false,0,0 end
	if not Validation.CanMutateMatch(Boons:StopIfFinished()) or PlayerResource~=attempt.players
		or self.economyManager~=attempt.economy or self.preparingSales~=attempt.preparing
		or attempt.preparing[playerId]~=attempt or self.pendingSales~=attempt.sales or self.pendingSales[playerId] then return false,0,0 end

	-- Remove item
	self.pendingSales=self.pendingSales or {}
	local pending={hero=hero,item=item,receipt=receipt,phase="observing",busy=true}
	self.pendingSales[playerId]=pending
	item.enfosAscendedSaleResolved = true
	item.enfosAscendedSaleReceipt=receipt
	attempt.submitted=true
	local removed, removeError = pcall(hero.RemoveItem, hero, item)
	if not ownsSale(self,playerId,pending,"observing") then pending.busy=false;return false,goldRefund,lumberRefund,"sale_ownership_changed" end
	if not removed then
		pending.reason=transactionReason(removeError)
		pcall(Log.Warn,Log,"ascended_shop", "Sale removal raised: player=%d item=%s outcome=awaiting_observation reason=%s",playerId,itemName,pending.reason)
	end
	pending.busy=false
	if not ownsSale(self,playerId,pending,"observing") then return false,goldRefund,lumberRefund,"sale_ownership_changed" end
	local completed,status=self:RecoverPendingSale(playerId,true)
	if pending.phase=="rejected" then return false,0,0,status end
	return completed,goldRefund,lumberRefund,status
end

function AscendedShop:Sellback(playerId,item)
	if type(playerId)~="number" or playerId<0 or playerId>=(DOTA_MAX_TEAM_PLAYERS or 24) or playerId%1~=0 then return false,0,0 end
	self.preparingSales=self.preparingSales or {}
	if self.preparingSales[playerId] or (self.pendingSales and self.pendingSales[playerId]) then return false,0,0,"sale_pending" end
	for _,attempt in pairs(self.preparingSales) do if attempt.item==item then return false,0,0,"sale_pending" end end
	self.pendingSales=self.pendingSales or {}
	local attempt={item=item,players=PlayerResource,economy=self.economyManager,goldReason=DOTA_ModifyGold_SellItem,
		preparing=self.preparingSales,sales=self.pendingSales}
	attempt.preparing[playerId]=attempt
	local ran,accepted,gold,lumber,status=pcall(prepareSale,self,playerId,item,attempt)
	if attempt.preparing[playerId]==attempt then attempt.preparing[playerId]=nil end
	if not ran then
		if attempt.submitted then error(accepted) end -- Required post-submission errors stay visible after releasing preparation.
		pcall(Log.Warn,Log,"ascended_shop","Sale preparation rejected: player=%d reason=%s",playerId,transactionReason(accepted))
		return false,0,0,"sale_preparation_unavailable"
	end
	return accepted,gold,lumber,status
end

--------------------------------------------------------------------------------
-- Register Panorama Custom Game Events
--------------------------------------------------------------------------------
function AscendedShop:RegisterEventHandlers()
	if not CustomGameEventManager or not CustomGameEventManager.RegisterListener then return false end
	self.registeredEvents = self.registeredEvents or {}
	local function register(name, callback)
		if self.registeredEvents[name] ~= nil then return end
		local listener = CustomGameEventManager:RegisterListener(name, callback)
		if listener == false then error("Ascended listener registration rejected: " .. name) end
		self.registeredEvents[name] = listener or true -- Legacy nil-returning local adapters.
	end

	register("enfos_buy_ascended_item", function(_, event)
		local playerId = event.PlayerID
		local ascendedId = event.ascended_id
		AscendedShop:PurchaseUpgrade(playerId, ascendedId)
	end)

	register("enfos_sell_ascended_item", function(_, event)
		local playerId = event.PlayerID
		if not Validation.PlayerID(playerId) then return end
		local slot = tonumber(event.slot)
		if not slot or slot~=math.floor(slot) or slot<0 or slot>14 then return end
		local hero = PlayerResource:GetSelectedHeroEntity(playerId)
		if hero and not hero:IsNull() and slot then
			local item = hero:GetItemInSlot(slot)
			if item then
				AscendedShop:Sellback(playerId, item)
			end
		end
	end)
	return true
end

return AscendedShop
