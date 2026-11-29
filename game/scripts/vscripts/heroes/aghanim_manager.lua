-- Enfos Team Survival — SametC Edition
-- Aghanim's Shard & Aghanim's Scepter System (GAME_DESIGN_MASTER.md § 16, § 23)
-- Server-authoritative mechanics evolution for all 40 heroes across 5 roles.
-- Shard: smaller mechanic evolution + role empowerment.
-- Scepter: major ultimate evolution + wave-clear & boss shredding.
-- Aghanim's Blessing: consumes Scepter + Lumber, frees inventory slot while retaining Scepter.

local Log = require("lib/log")
local Validation = require("lib/validation")
local Boons = require("boons/boon_manager")
local HeroTrace = require("lib/hero_trace")
local NecrophosShard = require("abilities/heroes/necrolyte/shard")

local function uses_sand_king_epicenter(hero)
	local epicenter = hero and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_sand_king"
		and hero.FindAbilityByName and hero:FindAbilityByName("enfos_sand_king_epicenter")
	return epicenter and (not epicenter.IsNull or not epicenter:IsNull())
end

local function uses_dawnbreaker_upgrade(hero, name)
	local ability = hero and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_dawnbreaker"
		and hero.FindAbilityByName and hero:FindAbilityByName(name)
	return ability and (not ability.IsNull or not ability:IsNull())
end

local function owns_oracle_kit(hero)
	local promise = hero and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_oracle"
		and hero.FindAbilityByName and hero:FindAbilityByName("enfos_oracle_false_promise")
	return promise and (not promise.IsNull or not promise:IsNull())
end

local native_expansion_kits = {
    npc_dota_hero_gyrocopter = "enfos_gyro_flak_cannon",
    npc_dota_hero_life_stealer = "enfos_ls_infest",
    npc_dota_hero_mars = "enfos_mars_arena_of_blood",
    npc_dota_hero_kunkka = "enfos_kunkka_ghostship",
    npc_dota_hero_death_prophet = "enfos_dp_exorcism",
    npc_dota_hero_abaddon = "enfos_abaddon_borrowed_time",
    npc_dota_hero_magnataur = "enfos_magnus_reverse_polarity",
    npc_dota_hero_bloodseeker = "enfos_bs_rupture",
    npc_dota_hero_queenofpain = "enfos_qop_sonic_wave",
    npc_dota_hero_disruptor = "enfos_disruptor_static_storm",
    npc_dota_hero_spectre = "enfos_spectre_haunt",
    npc_dota_hero_winter_wyvern = "enfos_ww_winters_curse",
}

local function owns_native_expansion_kit(hero)
    local name = hero and hero.GetUnitName and hero:GetUnitName()
    local id = native_expansion_kits[name]
    local ability = id and hero.FindAbilityByName and hero:FindAbilityByName(id)
    return ability and (not ability.IsNull or not ability:IsNull())
end

local function requireUpgradeProperty(getter,value)
	local valid
	if getter=="GetLevel" then
		valid=type(value)=="number" and value>=0 and value~=math.huge and value==value and value%1==0
	else valid=type(value)=="boolean" end
	if not valid then error("upgrade_property_unavailable:"..getter) end
end

local function reconcile_native_upgrade(hero,name,enabled,admit)
	if not admit() then return end
	local ability=hero:FindAbilityByName(name)
	if not admit() or not ability or ability:IsNull()~=false or not admit() then return end
	for _,property in ipairs({{"GetLevel","SetLevel",enabled and 1 or 0},
		{"IsHidden","SetHidden",not enabled},{"IsActivated","SetActivated",enabled}}) do
		local value=ability[property[1]](ability)
		if not admit() then return end
		requireUpgradeProperty(property[1],value)
		if value~=property[3] then
			ability[property[2]](ability,property[3])
			if not admit() then return end
		end
	end
end

if LinkLuaModifier then
	LinkLuaModifier("modifier_enfos_scepter_upgrade", "heroes/aghanim_manager", LUA_MODIFIER_MOTION_NONE)
	LinkLuaModifier("modifier_enfos_shard_upgrade", "heroes/aghanim_manager", LUA_MODIFIER_MOTION_NONE)
	LinkLuaModifier("modifier_enfos_shard_slow", "heroes/aghanim_manager", LUA_MODIFIER_MOTION_NONE)
	LinkLuaModifier("modifier_item_ascended_aghanims_blessing_consumed", "heroes/aghanim_manager", LUA_MODIFIER_MOTION_NONE)
end

local AghanimManager = {
	initialized = false,
	activeScepters = {}, -- Last acknowledged generic modifier presence, [heroEntIndex] = true.
	activeShards = {},   -- Native ownership is queried separately for each reconciliation.
}
local BLESSING_MODIFIERS = {
	"modifier_item_ascended_aghanims_blessing_consumed",
	"modifier_item_ultimate_scepter_consumed",
}

-- 40-Hero Role Mapping
AghanimManager.HERO_ROLES = {}
for _, hero in ipairs(require("heroes/roster")) do AghanimManager.HERO_ROLES[hero.id] = hero.role end

-- Role-based Aghanim Shard Configuration
AghanimManager.SHARD_ROLE_BUFFS = {
	Tank = {
		bonus_hp = 350,
		damage_reflect_pct = 15,
		name = "Çelik Dikenler / Iron Thorns",
	},
	Fighter = {
		bonus_as = 35,
		attack_slow_pct = 25,
		duration = 3.0,
		name = "Savaş Şevki / Battle Drive",
	},
	Carry = {
		bonus_ms_pct = 15,
		pure_damage_pct = 12,
		name = "Hassas Delme / Precision Pierce",
	},
	Mage = {
		spell_amp = 15,
		mana_restore_pct = 5,
		name = "Ark Taşkını / Arc Surge",
	},
	Support = {
		heal_amp_pct = 25,
		pulse_heal = 200,
		name = "Semavi Şifa / Seraphic Grace",
	},
}

-- Scepter Major Evolutions
AghanimManager.SCEPTER_BONUSES = {
	ult_damage_amp_pct = 40,
	ult_cdr_pct = 25,
	bonus_all_stats = 10,
	bonus_hp = 175,
	bonus_mana = 175,
}

function AghanimManager:DetectHeroRole(heroName)
	if not heroName then return "Tank" end
	return self.HERO_ROLES[heroName] or "Tank"
end

local function initialize(self)
	self.activeScepters = self.activeScepters or {}
	self.activeShards = self.activeShards or {}
	if not self.thinkerRunning then
		local session = {}
		self.thinkerSession, self.thinkerRunning = session, true
		local ok, err = pcall(function()
			GameRules:GetGameModeEntity():SetContextThink("AghanimManagerPeriodicThink", function()
				if self.thinkerSession ~= session then return nil end
				local ran, interval = pcall(self.OnThink, self)
				if not ran or interval == nil then
					if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, nil end
				end
				if not ran then error(interval) end
				return interval
			end, 1.0)
		end)
		if not ok then
			if self.thinkerSession == session then self.thinkerSession, self.thinkerRunning = nil, nil end
			error(err)
		end
	end
	self.initialized = true
	pcall(Log.Info, Log, "aghanim_manager", "AghanimManager initialized successfully.")
end

function AghanimManager:Init()
	if self.initializing then return false end
	self.initializing = true
	local ok, err = pcall(initialize, self)
	self.initializing = nil
	if not ok then error(err) end
	return true
end

function AghanimManager:OnThink()
	if Boons:StopIfFinished() then return nil end
	if not Validation.CanMutateMatch(false) then return 1.0 end
	local players=PlayerResource
	local function current(playerId,hero)
		return PlayerResource==players and Validation.CanMutateMatch(Boons:StopIfFinished())
			and players:GetSelectedHeroEntity(playerId)==hero and hero:IsNull()==false and hero:IsAlive()==true
			and PlayerResource==players and Validation.CanMutateMatch(Boons:StopIfFinished())
	end
	if players then
		for playerId=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
			if Boons:StopIfFinished() then return nil end
			if PlayerResource~=players or not Validation.CanMutateMatch(false) then return 1.0 end
			local hero=players:GetSelectedHeroEntity(playerId)
			if hero and not hero:IsNull() and hero:IsAlive() then
				self:RecoverBlessingTransaction(hero)
				if Boons:StopIfFinished() then return nil end
				if not Validation.CanMutateMatch(false) then return 1.0 end
				if not hero.enfosBlessingTransaction and current(playerId,hero) then
					local heroName=hero.GetUnitName and hero:GetUnitName() or ""
					local role=hero.heroRole or self:DetectHeroRole(heroName)
					if current(playerId,hero) then self:UpdateHeroAghanimState(hero,role) end
				end
			end
		end
	end
	if Boons:StopIfFinished() then return nil end
	return 1.0
end

-- Both Blessing entry points must install the permanent state before consuming anything.
function AghanimManager:ApplyBlessing(hero,admit,attempted)
	if not hero or not hero.HasModifier or not hero.AddNewModifier or not hero.RemoveModifierByName then
		return false
	end
	local added = attempted or {}
	for _, name in ipairs(BLESSING_MODIFIERS) do
		local present=hero:HasModifier(name)
		if admit and (not admit() or present~=false) then return false end
		if not present then
			added[#added + 1] = name
			local ok = pcall(hero.AddNewModifier, hero, hero, nil, name, {})
			if not ok or not hero:HasModifier(name) then
				-- An admitted transaction owns compensating cleanup. Do not remove
				-- another transaction's state after losing the hero reservation.
				if not admit then
					for _, created in ipairs(added) do
						if hero:HasModifier(created) then hero:RemoveModifierByName(created) end
					end
				end
				return false
			end
		end
	end
	return true
end

-- Roll back only this attempted grant. If native modifier removal is refused,
-- retain the per-hero reservation and retry in the existing one-second thinker.
local function blessingReason(value)
	local ok,text=pcall(tostring,value)
	return ok and text:sub(1,512) or "unprintable_error"
end
local function owns_blessing_item(hero,item)
	for slot=0,14 do if hero:GetItemInSlot(slot)==item then return true end end
	return false
end
function AghanimManager:RecoverBlessingTransaction(hero,immediate)
	if type(hero)~="table" and type(hero)~="userdata" then return false end
	local transaction=hero.enfosBlessingTransaction
	if not transaction or transaction.busy then return false end
	local phase=transaction.phase
	if phase~="consuming" and phase~="settling" and phase~="rollback" then return false end
	local item,options,modifiers,consumed=transaction.item,transaction.options,transaction.modifiers,transaction.consumed
	local players,token=PlayerResource,{}
	transaction.busy,transaction.recoveryToken=true,token
	local settleCallback,consumedCallback
	if type(options)=="table" then settleCallback,consumedCallback=rawget(options,"settle"),rawget(options,"onConsumed") end
	immediate=immediate==true
	-- Internal journals contain at most the two known grant attempts. Snapshot
	-- their values as well as the list identity; never clean an injected name.
	local names,validNames={},type(modifiers)=="table"
	if validNames then
		for index=1,3 do
			local name=rawget(modifiers,index)
			if index==3 then if name~=nil then validNames=false end
			elseif name~=nil then
				if (name~=BLESSING_MODIFIERS[1] and name~=BLESSING_MODIFIERS[2]) or (index==2 and name==names[1]) then validNames=false end
				names[index]=name
			elseif index==1 and rawget(modifiers,2)~=nil then validNames=false end
		end
	end
	local function owns()
		if hero.enfosBlessingTransaction~=transaction or transaction.phase~=phase
			or transaction.item~=item or transaction.options~=options or transaction.modifiers~=modifiers
			or transaction.consumed~=consumed or transaction.recoveryToken~=token or transaction.busy~=true
			or PlayerResource~=players then return false end
		if type(options)=="table" and (rawget(options,"settle")~=settleCallback or rawget(options,"onConsumed")~=consumedCallback) then return false end
		if validNames then
			for index=1,3 do if rawget(modifiers,index)~=names[index] then return false end end
		end
		return true
	end
	local function ready()
		if not owns() or hero:IsNull()~=false or not owns() then return false end
		if not immediate then
			if not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false end
			-- Captured receipt/deletion observation is data-only and can finish
			-- for an old living actor. New rollback mutations need current authority.
			if phase=="rollback" then
				if Validation.SelectedHero(nil,hero,players,true)~=hero then return false end
			elseif hero:IsAlive()~=true then return false end
			if not Validation.CanMutateMatch(Boons:StopIfFinished()) then return false end
		end
		return owns()
	end
	local function uncertain(reason)transaction.reason=blessingReason(reason)end
	local ran,result=pcall(function()
		if not ready() then return false end
		if phase=="consuming" then
			if not item or type(options)~="table" then
				if not transaction.consumptionLogged then
					transaction.consumptionLogged=true
					pcall(Log.Error,Log,"aghanim_manager","Blessing consumption pending: transaction context unavailable")
				end
				return false
			end
			local inspected,observed=pcall(function()
				local deleted=item:IsNull()
				if not owns() then return nil end
				if deleted==true then return true end
				if deleted==false then
					for slot=0,14 do
						if hero:IsNull()~=false or not owns() then return nil end
						local held=hero:GetItemInSlot(slot)
						if not owns() then return nil end
						if held==item then return false end
					end
				end
				return nil -- absence is not global deletion
			end)
			if not owns() then return false end
			if not inspected or type(observed)~="boolean" then
				uncertain(inspected and "item_deletion_unconfirmed" or observed)
				if not transaction.consumptionLogged then
					transaction.consumptionLogged=true
					pcall(Log.Warn,Log,"aghanim_manager","Blessing consumption observation pending: reason=%s",transaction.reason)
				end
				return false
			end
			consumed,phase=observed,"settling"
			transaction.consumed,transaction.phase=consumed,phase
		end
		if phase=="settling" then
			if type(options)~="table" or type(consumed)~="boolean" then return false end
			local settled,ack=true,true
			if settleCallback then settled,ack=pcall(settleCallback,consumed) end
			if not owns() then return false end
			if not settled or ack~=true then
				uncertain(settled and "payment_not_settled" or ack)
				if not transaction.settlementLogged then
					transaction.settlementLogged=true
					pcall(Log.Error,Log,"aghanim_manager","Blessing settlement pending: reason=%s",transaction.reason)
				end
				return false
			end
			if consumed then
				transaction.phase="committed"
				hero.enfosBlessingTransaction=nil
				if consumedCallback then pcall(consumedCallback) end
				return true
			end
			phase="rollback";transaction.phase=phase
		end
		if phase~="rollback" or not validNames then return false end
		local complete=true
		for _,name in ipairs(names) do
			if not ready() then return false end
			local inspected,present=pcall(hero.HasModifier,hero,name)
			if not owns() then return false end
			if not inspected then complete=false;uncertain(present)
			elseif type(present)~="boolean" then complete=false;uncertain("modifier presence unavailable")
			elseif present then
				if not ready() then return false end
				local removed,reason=pcall(hero.RemoveModifierByName,hero,name)
				if not owns() then return false end
				if not removed then uncertain(reason) end
				-- Observe the already submitted removal even after an inner result;
				-- the next native mutation needs a fresh ready() admission.
				local checked,remaining=pcall(hero.HasModifier,hero,name)
				if not owns() then return false end
				if not checked then complete=false;uncertain(remaining)
				elseif type(remaining)~="boolean" then complete=false;uncertain("modifier removal observation unavailable")
				elseif remaining then complete=false end
			end
		end
		if not owns() then return false end
		if complete then hero.enfosBlessingTransaction=nil;return true end
		if not transaction.logged then
			transaction.logged=true
			pcall(Log.Error,Log,"aghanim_manager","Blessing rollback pending: reason=%s",blessingReason(transaction.reason or "modifier_retained"))
		end
		return false
	end)
	if not ran and owns() then uncertain(result) end
	if transaction.recoveryToken==token then transaction.recoveryToken=nil;transaction.busy=false end
	return ran and result==true
end

-- Shared by the Shop's Scepter conversion and the consumable item callback.
-- A void RemoveItem call is committed only after exact-item deletion is observed.

function AghanimManager:ConsumeBlessing(hero,item,options)
	if (type(hero)~="table" and type(hero)~="userdata")
		or (type(item)~="table" and type(item)~="userdata")
		or (options~=nil and type(options)~="table") or hero.enfosBlessingTransaction then return false end
	local players=PlayerResource
	local callbacks,attempted=options or {},{}
	-- Reserve before the first native query, including IsNull/selection/modifier
	-- reads. Recovery never treats this preparation as an already submitted grant.
	local transaction={phase="preparing",modifiers=attempted,item=item,options=callbacks,busy=true}
	hero.enfosBlessingTransaction=transaction
	local playerId,name,reservationAttempted
	local function owns(phase)
		return hero.enfosBlessingTransaction==transaction and transaction.phase==phase
			and transaction.item==item and transaction.options==callbacks and transaction.modifiers==attempted
	end
	local function admitted(phase)
		if not owns(phase) or not transaction.busy or not Validation.CanMutateMatch(Boons:StopIfFinished())
			or Validation.SelectedHero(playerId,hero,players,true)~=hero then return false end
		if item:IsNull()~=false or (name and item:GetAbilityName()~=name) or not owns_blessing_item(hero,item) then return false end
		if phase=="granting" and callbacks.authorize then
			local ran,allowed=pcall(callbacks.authorize)
			if not ran or allowed~=true then return false end
		end
		return Validation.CanMutateMatch(Boons:StopIfFinished())
			and Validation.SelectedHero(playerId,hero,players,true)==hero
			and Validation.CanMutateMatch(Boons:StopIfFinished()) and owns(phase) and transaction.busy==true
	end
	local function reject(reason)
		if not owns("preparing") and not owns("granting") then return false end
		transaction.reason=reason
		if not reservationAttempted and #attempted==0 then
			transaction.busy=false
			hero.enfosBlessingTransaction=nil
			return false
		end
		transaction.phase,transaction.consumed,transaction.busy="settling",false,false
		self:RecoverBlessingTransaction(hero,true)
		return false
	end
	local ran,result=pcall(function()
		local current,id=Validation.SelectedHero(nil,hero,players,true)
		if current~=hero or not owns("preparing") then return reject("actor_unavailable") end
		playerId=id
		if item:IsNull()~=false then return reject("item_unavailable") end
		name=item:GetAbilityName()
		if name~="item_ultimate_scepter" and name~="item_ascended_aghanims_blessing" then return reject("invalid_item") end
		if not admitted("preparing") then return reject("admission_changed") end
		for _, modifier in ipairs(BLESSING_MODIFIERS) do
			local present=hero:HasModifier(modifier)
			if present~=false or not admitted("preparing") then return reject("existing_or_unknown_modifier") end
		end
		if not owns("preparing") then return false end
		transaction.phase="granting"
		if not admitted("granting") then return reject("admission_changed") end
		if callbacks.reserve then
			reservationAttempted=true
			local ok,reserved=pcall(callbacks.reserve)
			if not owns("granting") then return false end
			if not ok or reserved~=true then return reject("reservation_rejected") end
		end
		if not admitted("granting") then return reject("admission_changed") end
		local ok,granted=pcall(self.ApplyBlessing,self,hero,function()return admitted("granting")end,attempted)
		if not owns("granting") then return false end
		if not ok or granted~=true or not admitted("granting") then
			return reject(ok and "grant_rejected" or blessingReason(granted))
		end
		transaction.phase="consuming"
		local removed,err=pcall(hero.RemoveItem,hero,item)
		transaction.busy=false
		if not owns("consuming") then return false end
		transaction.reason=removed and "item_retained" or blessingReason(err)
		self:RecoverBlessingTransaction(hero,true)
		return transaction.phase=="committed"
	end)
	if not ran then
		pcall(reject,blessingReason(result))
		pcall(Log.Warn,Log,"aghanim_manager","Blessing entry rejected: reason=%s",blessingReason(result))
	end
	-- Release only this transaction's busy latch, never a replacement record's.
	transaction.busy=false
	return ran and result==true
end

function AghanimManager:HasScepter(hero)
	if not hero or (hero.IsNull and hero:IsNull()) then return false end

	if hero.HasScepter and hero:HasScepter() then
		return true
	end

	if hero.HasModifier then
		if hero:HasModifier("modifier_item_ultimate_scepter_consumed") or
		   hero:HasModifier("modifier_item_ascended_aghanims_blessing_passive") or
		   hero:HasModifier("modifier_item_ascended_aghanims_blessing_consumed") or
		   hero:HasModifier("modifier_ultimate_scepter_consumed") then
			return true
		end
	end

	-- Oracle's native card effects depend on an active Scepter, not a stored item.
	if (owns_oracle_kit(hero) or owns_native_expansion_kit(hero)) and hero.HasScepter then return false end
	if hero.HasItemInInventory and hero:HasItemInInventory("item_ultimate_scepter") then
		return true
	end

	return false
end

function AghanimManager:HasShard(hero)
	if not hero or (hero.IsNull and hero:IsNull()) then return false end

	-- Jakiro's native upgrade is granted on consumption, never by a stored item.
	if hero.GetUnitName and hero:GetUnitName()=="npc_dota_hero_jakiro" then
		return type(hero.HasModifier)=="function" and (hero:HasModifier("modifier_item_aghanims_shard_permanent_buff")==true
			or hero:HasModifier("modifier_item_aghanims_shard_consumed")==true
			or hero:HasModifier("modifier_aghanims_shard_consumed")==true)
	end

	if hero.HasModifier then
		if NecrophosShard.OwnsKit(hero) and hero:HasModifier("modifier_item_aghanims_shard_permanent_buff") then return true end
		if owns_oracle_kit(hero) and hero:HasModifier("modifier_item_aghanims_shard_permanent_buff") then return true end
		if owns_native_expansion_kit(hero) and hero:HasModifier("modifier_item_aghanims_shard_permanent_buff") then return true end
		-- Installed native localization identifies this permanent Shard buff.
		if require('tools/hero_test_room'):IsEnabled() and hero:HasModifier('modifier_item_aghanims_shard_permanent_buff') then return true end
		-- Introduce the compatibility branch only for the hero under review.
		if hero.GetUnitName and (hero:GetUnitName()=="npc_dota_hero_lich" or hero:GetUnitName()=="npc_dota_hero_vengefulspirit" or hero:GetUnitName()=="npc_dota_hero_jakiro" or hero:GetUnitName()=="npc_dota_hero_lion" or hero:GetUnitName()=="npc_dota_hero_dragon_knight" or hero:GetUnitName()=="npc_dota_hero_witch_doctor")
			and hero:HasModifier("modifier_item_aghanims_shard_permanent_buff") then return true end
		if hero:HasModifier("modifier_item_aghanims_shard_consumed") or
		   hero:HasModifier("modifier_aghanims_shard_consumed") then
			return true
		end
	end

	-- Native-upgrade kits require consumed Shard state.
	if NecrophosShard.OwnsKit(hero) or owns_oracle_kit(hero) or owns_native_expansion_kit(hero)
        or require('abilities/heroes/dragon_knight/ownership').UsesNativeShard(hero) then return false end
	if hero.HasItemInInventory and hero:HasItemInInventory("item_aghanims_shard") then
		return true
	end

	return false
end

local UPGRADE_MODIFIERS={scepter="modifier_enfos_scepter_upgrade",shard="modifier_enfos_shard_upgrade"}
local function upgradeFailure(hero,kind,reason)
	hero.enfosUpgradeFailures=hero.enfosUpgradeFailures or {}
	if reason==nil then hero.enfosUpgradeFailures[kind]=nil;return end
	if hero.enfosUpgradeFailures[kind] then return end
	hero.enfosUpgradeFailures[kind]=blessingReason(reason)
	pcall(function()Log:Warn("aghanim_manager","Upgrade reconciliation pending: kind=%s reason=%s",kind,hero.enfosUpgradeFailures[kind])end)
end

local function reconcileUpgrade(self,hero,key,kind,desired,role,scope)
	local ownership,tracking
	if kind=="scepter" then ownership,tracking=self.HasScepter,self.activeScepters
	else ownership,tracking=self.HasShard,self.activeShards end
	if type(ownership)~="function" or type(tracking)~="table" then error("upgrade tracking unavailable") end
	local current=ownership(self,hero)
	if not scope.owns() or type(current)~="boolean" or current~=desired then return false end
	local name=UPGRADE_MODIFIERS[kind]
	local present=hero:HasModifier(name)
	if not scope.owns() then return false end
	if type(present)~="boolean" then error("modifier presence unavailable") end
	local attempted=present~=desired or (tracking[key]==true)~=desired
	local ran,reason=true,nil
	if attempted then
		local callback
		if kind=="scepter" then
			if desired then callback=self.OnScepterAcquired else callback=self.OnScepterLost end
		else
			if desired then callback=self.OnShardAcquired else callback=self.OnShardLost end
		end
		if type(callback)~="function" then error("upgrade callback unavailable") end
		ran,reason=pcall(callback,self,hero,role,scope)
		if not scope.owns() then return true end
		present=hero:HasModifier(name)
		if not scope.owns() then return true end
		if type(present)~="boolean" then error("modifier outcome unavailable") end
	end
	current=ownership(self,hero)
	if not scope.owns() or type(current)~="boolean" or current~=desired then return attempted end
	-- The flags acknowledge actual modifier presence, never a void/error return.
	tracking[key]=present and true or nil
	if not ran then upgradeFailure(hero,kind,reason)
	elseif present~=desired then upgradeFailure(hero,kind,"modifier_outcome_pending")
	else upgradeFailure(hero,kind,nil) end
	return attempted
end

local function attemptUpgrade(self,hero,key,kind,desired,role,scope)
	local ran,attempted=pcall(reconcileUpgrade,self,hero,key,kind,desired,role,scope)
	if not ran then upgradeFailure(hero,kind,attempted);return false end
	return attempted
end

local WD_SHARD_ABILITY="enfos_wd_voodoo_switcheroo"
local function reconcileWitchDoctorShard(self,hero,desired,scope)
	if not hero.GetUnitName or hero:GetUnitName()~="npc_dota_hero_witch_doctor" then return end
	local function owns()
		if not scope.owns() then return false end
		local current=self:HasShard(hero)
		return current==desired and scope.owns() and hero:GetUnitName()=="npc_dota_hero_witch_doctor" and scope.owns()
	end
	local function read()
		if not owns() then return false end
		local ability=hero:FindAbilityByName(WD_SHARD_ABILITY)
		if not owns() then return false end
		-- A failed/foreign/deleted observation is not proof of an empty slot.
		if ability~=nil then
			if ability:IsNull()~=false or ability:GetAbilityName()~=WD_SHARD_ABILITY or ability:GetCaster()~=hero then
				error("wd_shard_identity_unavailable")
			end
			if not owns() then return false end
			if hero:FindAbilityByName(WD_SHARD_ABILITY)~=ability then error("wd_shard_identity_changed") end
			if not owns() then return false end
		end
		return true,ability
	end
	local known,ability=read()
	if not known then return end
	if not desired then
		if ability then
			pcall(hero.RemoveAbility,hero,WD_SHARD_ABILITY)
			local remaining
			known,remaining=read()
			if not known then return end
			if remaining~=nil then error("wd_shard_removal_pending") end
		end
		return true
	end
	if not ability then
		-- Ignore the native return: even a throwing call may have created the slot.
		pcall(hero.AddAbility,hero,WD_SHARD_ABILITY)
		known,ability=read()
		if not known then return end
		if not ability then error("wd_shard_creation_pending") end
	end
	local function ensure(getter,setter,target,valueType)
		local value=ability[getter](ability)
		if not owns() then return false end
		if type(value)~=valueType or (valueType=="number" and (value~=value or value<0 or value==math.huge or value%1~=0)) then
			error("wd_shard_state_unavailable:"..getter)
		end
		local selected
		known,selected=read()
		if not known then return false end
		if selected~=ability then error("wd_shard_identity_changed") end
		if value~=target then
			pcall(ability[setter],ability,target)
			known,selected=read()
			if not known then return false end
			if selected~=ability then error("wd_shard_identity_changed") end
			value=ability[getter](ability)
			if not owns() then return false end
			if value~=target then error("wd_shard_state_pending:"..getter) end
		end
		return true
	end
	if not ensure("GetLevel","SetLevel",1,"number") then return end
	if not ensure("IsHidden","SetHidden",false,"boolean") then return end
	if not ensure("IsActivated","SetActivated",true,"boolean") then return end
	-- A later native setter may disturb an earlier property; acknowledge the set.
	known,ability=read()
	if not known then return end
	if not ability or ability:GetLevel()~=1 or ability:IsHidden()~=false or ability:IsActivated()~=true then
		error("wd_shard_preparation_pending")
	end
	if not owns() then return end
	return true
end

local function updateHero(self,hero,role,entIndex,scope)
	local hasScepter = self:HasScepter(hero)
	if not scope.owns() then return end
	local hasShard = self:HasShard(hero)
	if not scope.owns() or type(hasScepter)~="boolean" or type(hasShard)~="boolean" then return end
	local assignedRole = role or (hero.GetUnitName and self:DetectHeroRole(hero:GetUnitName())) or "Tank"
	if not scope.owns() then return end
	if NecrophosShard.OwnsKit(hero) and scope.owns() then NecrophosShard.Reconcile(hero,hasShard,function()return scope.admit("shard",hasShard)end) end
	if owns_oracle_kit(hero) and IsServer() and hero:IsRealHero() and not hero:IsIllusion() then
		reconcile_native_upgrade(hero, "oracle_rain_of_destiny", hasShard, function()return scope.admit("shard",hasShard)end)
		reconcile_native_upgrade(hero, "enfos_oracle_diviners_deck", hasScepter, function()return scope.admit("scepter",hasScepter)end)
	end
	if owns_native_expansion_kit(hero) and hero:GetUnitName() == "npc_dota_hero_gyrocopter" and IsServer() and hero:IsRealHero() and not hero:IsIllusion() then
		reconcile_native_upgrade(hero, "gyrocopter_side_gunner_spawn_ability", hasScepter, function()return scope.admit("scepter",hasScepter)end)
	end
	if owns_native_expansion_kit(hero) and hero:GetUnitName() == "npc_dota_hero_kunkka" and IsServer() and hero:IsRealHero() and not hero:IsIllusion() then
		reconcile_native_upgrade(hero, "kunkka_tidal_wave", hasShard, function()return scope.admit("shard",hasShard)end)
	end
	if owns_native_expansion_kit(hero) and hero:GetUnitName() == "npc_dota_hero_magnataur" and IsServer() and hero:IsRealHero() and not hero:IsIllusion() then
		reconcile_native_upgrade(hero, "magnataur_horn_toss", hasScepter, function()return scope.admit("scepter",hasScepter)end)
	end
	if owns_native_expansion_kit(hero) and hero:GetUnitName() == "npc_dota_hero_disruptor" and IsServer() and hero:IsRealHero() and not hero:IsIllusion() then
		reconcile_native_upgrade(hero, "disruptor_kinetic_fence", hasShard, function()return scope.admit("shard",hasShard)end)
	end
	if require('abilities/heroes/dragon_knight/ownership').UsesNativeShard(hero) and scope.owns() then
		require('abilities/heroes/dragon_knight/integration').ReconcileFireball(hero,hasShard,function()return scope.admit("shard",hasShard)end)
	end
	if hero.GetUnitName and hero:GetUnitName()=="npc_dota_hero_jakiro" and scope.owns() then
		require('abilities/heroes/jakiro/e_pair').Reconcile(hero,scope.owns)
	end
	if hero.GetUnitName and hero:GetUnitName()=="npc_dota_hero_vengefulspirit" and scope.owns() then
		require('abilities/heroes/vengefulspirit/upgrades').Reconcile(hero, hasScepter)
	end

	if not scope.owns() then return end
	attemptUpgrade(self,hero,entIndex,"scepter",hasScepter,assignedRole,scope)
	if not scope.owns() then return end
	local shardAttempted=attemptUpgrade(self,hero,entIndex,"shard",hasShard,assignedRole,scope)
	if not scope.owns() then return end
	-- Auxiliary readiness is independent of the generic modifier acknowledgement.
	local ran,ready=pcall(reconcileWitchDoctorShard,self,hero,hasShard,scope)
	if not scope.owns() then return end
	if not ran then upgradeFailure(hero,"wd_shard",ready)
	elseif ready then upgradeFailure(hero,"wd_shard",nil) end
	if not shardAttempted and hasShard and hero.GetUnitName and hero:GetUnitName()=="npc_dota_hero_lich" then
		-- Existing periodic reconciliation also restores a missing/hidden extra slot
		-- after reload/reconnect without duplicating the ability or restarting casts.
		self:EnsureLichShardAbility(hero,scope)
	end
end

function AghanimManager:UpdateHeroAghanimState(hero,role)
	if type(hero)~="table" and type(hero)~="userdata" then return end
	local preparing=self.upgradePreparing or {}
	self.upgradePreparing=preparing
	if preparing[hero] then return end
	local token={}
	preparing[hero]=token
	local players,scepters,shards=PlayerResource,self.activeScepters,self.activeShards
	local flights,key,scope=self.upgradeInFlight or {},nil,nil
	self.upgradeInFlight=flights
	local function context()
		return self.upgradePreparing==preparing and preparing[hero]==token and PlayerResource==players
			and self.upgradeInFlight==flights and self.activeScepters==scepters and self.activeShards==shards
			and not hero.enfosBlessingTransaction
	end
	local ran,reason=pcall(function()
		if not context() or not Validation.CanMutateMatch(Boons:StopIfFinished()) then return end
		local selected,id=Validation.SelectedHero(nil,hero,players,true)
		if selected~=hero or not context() then return end
		key=hero.GetEntityIndex and hero:GetEntityIndex() or tostring(hero)
		if not context() or flights[key] then return end
		scope={scepters=scepters,shards=shards}
		flights[key]=scope
		scope.owns=function()
			return context() and flights[key]==scope
				and (hero.GetEntityIndex and hero:GetEntityIndex() or tostring(hero))==key
				and Validation.CanMutateMatch(Boons:StopIfFinished())
				and Validation.SelectedHero(id,hero,players,true)==hero
				and Validation.CanMutateMatch(Boons:StopIfFinished()) and context() and flights[key]==scope
		end
		scope.admit=function(kind,desired)
			if not scope.owns() then return false end
			local ownsUpgrade=kind=="scepter" and self.HasScepter or self.HasShard
			local value=ownsUpgrade(self,hero)
			return type(value)=="boolean" and value==desired and scope.owns()
		end
		if scope.owns() then updateHero(self,hero,role,key,scope) end
	end)
	if key and scope and flights[key]==scope then flights[key]=nil end
	if preparing[hero]==token then preparing[hero]=nil end
	if not ran then error(reason) end
end

function AghanimManager:EnsureLichShardAbility(hero,scope)
	if not IsServer() or not hero or hero:IsNull() or not self:HasShard(hero) then return end
	local function admitted()return not scope or scope.admit("shard",true)end
	if not admitted() then return end
	local ability=hero:FindAbilityByName("enfos_lich_ice_spire")
	if not admitted() then return end
	if ability and ability:IsNull() then ability=nil end
	if not admitted() then return end
	if not ability then ability=hero:AddAbility("enfos_lich_ice_spire") end
	if not admitted() then return end
	if not ability or ability:IsNull() then
		HeroTrace:Log('LICH','D','shard_ability_missing retry=existing_periodic_reconcile')
		return
	end
	local changed=false
	for _,property in ipairs({{"GetLevel","SetLevel",1},{"IsHidden","SetHidden",false},{"IsActivated","SetActivated",true}}) do
		local value=ability[property[1]](ability)
		if not admitted() then return end
		requireUpgradeProperty(property[1],value)
		if value~=property[3] then
			ability[property[2]](ability,property[3]);changed=true
			if not admitted() then return end
		end
	end
	if changed then HeroTrace:Log('LICH','D','shard_ability_restored rank=1 visible=true activated=true') end
	return ability
end

function AghanimManager:OnScepterAcquired(hero, role, scope)
	if scope and not scope.owns() then return end
	pcall(function() Log:Info("aghanim_manager", "Aghanim's Scepter activated on hero (Role: %s)", tostring(role)) end)

	if hero.AddNewModifier and hero.HasModifier and hero:HasModifier("modifier_enfos_scepter_upgrade")==false then
		pcall(function()
			if scope and not scope.admit("scepter",true) then return end
			hero:AddNewModifier(hero, nil, "modifier_enfos_scepter_upgrade", {
				ult_amp = self.SCEPTER_BONUSES.ult_damage_amp_pct,
				ult_cdr = self.SCEPTER_BONUSES.ult_cdr_pct,
			})
		end)
	end
end

function AghanimManager:OnScepterLost(hero, role, scope)
	if scope and not scope.owns() then return end
	pcall(function() Log:Info("aghanim_manager", "Aghanim's Scepter removed from hero.") end)
	if hero.RemoveModifierByName and hero.HasModifier and hero:HasModifier("modifier_enfos_scepter_upgrade")==true then
		if scope and not scope.admit("scepter",false) then return end
		hero:RemoveModifierByName("modifier_enfos_scepter_upgrade")
	end
end

function AghanimManager:OnShardAcquired(hero, role, scope)
	if scope and not scope.owns() then return end
	local roleData = self.SHARD_ROLE_BUFFS[role] or self.SHARD_ROLE_BUFFS.Tank
	pcall(function() Log:Info("aghanim_manager", "Aghanim's Shard activated on hero (Role: %s - %s)", tostring(role), roleData.name) end)

	if hero.AddNewModifier and hero.HasModifier and hero:HasModifier("modifier_enfos_shard_upgrade")==false then
		pcall(function()
			if scope and not scope.admit("shard",true) then return end
			hero:AddNewModifier(hero, nil, "modifier_enfos_shard_upgrade", {
				role = role,
			})
		end)
	end
	if scope and not scope.admit("shard",true) then return end
	-- Periodic scoped updates reconcile WD once, independently, after the hook.
	-- Preserve direct hook compatibility for existing Tools/test callers.
	if not scope and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_witch_doctor" then
		local ability = hero.FindAbilityByName and hero:FindAbilityByName("enfos_wd_voodoo_switcheroo")
		if not ability and hero.AddAbility then ability = hero:AddAbility("enfos_wd_voodoo_switcheroo") end
		if ability then
			if ability.SetLevel and (not ability.GetLevel or ability:GetLevel()~=1) then ability:SetLevel(1) end
			if ability.SetHidden and (not ability.IsHidden or ability:IsHidden()~=false) then ability:SetHidden(false) end
			if ability.SetActivated and (not ability.IsActivated or ability:IsActivated()~=true) then ability:SetActivated(true) end
		end
	end
	if hero.GetUnitName and hero:GetUnitName()=="npc_dota_hero_lich" then
		self:EnsureLichShardAbility(hero,scope)
	end
end

function AghanimManager:OnShardLost(hero, role, scope)
	if scope and not scope.owns() then return end
	pcall(function() Log:Info("aghanim_manager", "Aghanim's Shard removed from hero.") end)
	if hero.RemoveModifierByName and hero.HasModifier and hero:HasModifier("modifier_enfos_shard_upgrade")==true then
		if scope and not scope.admit("shard",false) then return end
		hero:RemoveModifierByName("modifier_enfos_shard_upgrade")
	end
	if scope and not scope.admit("shard",false) then return end
	if not scope and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_witch_doctor" then
		local ability=hero.FindAbilityByName and hero:FindAbilityByName("enfos_wd_voodoo_switcheroo")
		if ability and (not ability.IsNull or ability:IsNull()==false) and hero.RemoveAbility then hero:RemoveAbility("enfos_wd_voodoo_switcheroo") end
	end
	if hero.GetUnitName and hero:GetUnitName()=="npc_dota_hero_lich" then
		local function admitted()return not scope or scope.admit("shard",false)end
		if not admitted() then return end
		require('abilities/heroes/lich/spire').Retire(hero, 'shard_lost')
		if not admitted() then return end
		local ability=hero:FindAbilityByName("enfos_lich_ice_spire")
		if not admitted() then return end
		if ability and not ability:IsNull() then
			for _,property in ipairs({{"IsActivated","SetActivated",false},{"IsHidden","SetHidden",true},{"GetLevel","SetLevel",0}}) do
				local value=ability[property[1]](ability)
				if not admitted() then return end
				requireUpgradeProperty(property[1],value)
				if value~=property[3] then ability[property[2]](ability,property[3]) end
				if not admitted() then return end
			end
		end
	end
end

--------------------------------------------------------------------------------
-- Modifiers
--------------------------------------------------------------------------------

-- Scepter Major Upgrade Modifier
modifier_enfos_scepter_upgrade = class({})
local function uses_necrophos_scepter(modifier)
    local hero = modifier.GetParent and modifier:GetParent()
    return hero and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_necrolyte"
        and hero.FindAbilityByName and hero:FindAbilityByName("enfos_necro_heartstopper_aura") ~= nil
end
function modifier_enfos_scepter_upgrade:IsHidden()
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return true end
    if owns_oracle_kit(self.GetParent and self:GetParent()) then return true end
    if uses_dawnbreaker_upgrade(self.GetParent and self:GetParent(), "enfos_dawnbreaker_solar_guardian") then return true end
    if uses_sand_king_epicenter(self.GetParent and self:GetParent()) then return true end
    if uses_necrophos_scepter(self) then return true end
    if require('abilities/heroes/dragon_knight/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return true end
    if require('abilities/heroes/storm_spirit/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return true end
    local parent = self.GetParent and self:GetParent()
    local name = parent and parent.GetUnitName and parent:GetUnitName()
    return name == "npc_dota_hero_lion" or name == "npc_dota_hero_jakiro" or name == "npc_dota_hero_vengefulspirit" or name == "npc_dota_hero_lich" or name == "npc_dota_hero_sven" or name == "npc_dota_hero_shadow_shaman" or name == "npc_dota_hero_tidehunter"
        or require('abilities/heroes/luna/integration').UsesNativeScepter(parent)
        or require('abilities/heroes/nevermore/ownership').IsEnfos(parent)
        or require('abilities/heroes/slark/ownership').UsesNativeScepter(parent)
        or require('abilities/heroes/ursa/ownership').UsesNativeScepter(parent)
        or require('abilities/heroes/antimage/ownership').UsesNativeScepter(parent)
end
function modifier_enfos_scepter_upgrade:IsPurgable() return false end
function modifier_enfos_scepter_upgrade:IsPermanent() return true end
function modifier_enfos_scepter_upgrade:RemoveOnDeath() return false end
function modifier_enfos_scepter_upgrade:GetTexture() return "item_ultimate_scepter" end

function modifier_enfos_scepter_upgrade:DeclareFunctions()
	return {
		MODIFIER_PROPERTY_SPELL_AMPLIFY_PERCENTAGE,
		MODIFIER_PROPERTY_COOLDOWN_PERCENTAGE,
	}
end
function modifier_enfos_scepter_upgrade:GetModifierSpellAmplify_Percentage(event)
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return 0 end
    if owns_oracle_kit(self.GetParent and self:GetParent()) then return 0 end
    if uses_dawnbreaker_upgrade(self.GetParent and self:GetParent(), "enfos_dawnbreaker_solar_guardian") then return 0 end
    if uses_sand_king_epicenter(self.GetParent and self:GetParent()) then return 0 end
    if uses_necrophos_scepter(self) then return 0 end
    if require('abilities/heroes/dragon_knight/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/storm_spirit/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/ursa/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/antimage/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/slark/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/bristleback/ownership').IsEnfos(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/nevermore/ownership').IsEnfos(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/luna/integration').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_lion" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_jakiro" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_vengefulspirit" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_lich" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_tidehunter" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_sven" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_shadow_shaman" then return 0 end
	local a=event and event.inflictor
	return a and a.GetAbilityType and a:GetAbilityType()==ABILITY_TYPE_ULTIMATE and 40 or 0
end
function modifier_enfos_scepter_upgrade:GetModifierPercentageCooldown(event)
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return 0 end
    if owns_oracle_kit(self.GetParent and self:GetParent()) then return 0 end
    if uses_dawnbreaker_upgrade(self.GetParent and self:GetParent(), "enfos_dawnbreaker_solar_guardian") then return 0 end
    if uses_sand_king_epicenter(self.GetParent and self:GetParent()) then return 0 end
    if uses_necrophos_scepter(self) then return 0 end
    if require('abilities/heroes/dragon_knight/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/storm_spirit/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/ursa/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/antimage/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/slark/ownership').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/bristleback/ownership').IsEnfos(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/nevermore/ownership').IsEnfos(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/luna/integration').UsesNativeScepter(self.GetParent and self:GetParent()) then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_lion" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_jakiro" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_vengefulspirit" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_lich" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_tidehunter" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_sven" then return 0 end
	local a=event and event.ability
	return a and a.GetAbilityType and a:GetAbilityType()==ABILITY_TYPE_ULTIMATE and 25 or 0
end

-- Shard Role Upgrade Modifier
modifier_enfos_shard_upgrade = class({})
function modifier_enfos_shard_upgrade:IsHidden()
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return true end
    if owns_oracle_kit(self.GetParent and self:GetParent()) then return true end
    if uses_dawnbreaker_upgrade(self.GetParent and self:GetParent(), "enfos_dawnbreaker_fire_wreath") then return true end
    if uses_sand_king_epicenter(self.GetParent and self:GetParent()) then return true end
    if require('abilities/heroes/dragon_knight/ownership').UsesNativeShard(self.GetParent and self:GetParent()) then return true end
    local parent = self.GetParent and self:GetParent()
    local name = parent and parent.GetUnitName and parent:GetUnitName()
    if NecrophosShard.OwnsKit(parent) then return true end
    return name == "npc_dota_hero_lion" or name == "npc_dota_hero_jakiro" or name == "npc_dota_hero_lich" or name == "npc_dota_hero_sven" or name == "npc_dota_hero_shadow_shaman" or name == "npc_dota_hero_tidehunter"
        or require('abilities/heroes/luna/integration').UsesNativeShard(parent)
        or require('abilities/heroes/antimage/ownership').UsesNativeShard(parent)
        or require('abilities/heroes/storm_spirit/ownership').UsesNativeShard(parent)
        or require('abilities/heroes/nevermore/ownership').IsEnfos(parent)
end
function modifier_enfos_shard_upgrade:IsPurgable() return false end
function modifier_enfos_shard_upgrade:IsPermanent() return true end
function modifier_enfos_shard_upgrade:RemoveOnDeath() return false end
function modifier_enfos_shard_upgrade:GetTexture() return "item_aghanims_shard" end

function modifier_enfos_shard_upgrade:OnCreated(kv)
	self.role = AghanimManager:DetectHeroRole(self:GetParent():GetUnitName())
	if kv and kv.role then
		self.role = kv.role
	end
end

function modifier_enfos_shard_upgrade:DeclareFunctions()
	return {
		MODIFIER_PROPERTY_HEALTH_BONUS,
		MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT,
		MODIFIER_PROPERTY_MOVESPEED_BONUS_PERCENTAGE,
		MODIFIER_PROPERTY_SPELL_AMPLIFY_PERCENTAGE,
		MODIFIER_PROPERTY_HEAL_AMPLIFY_PERCENTAGE_SOURCE,
		MODIFIER_EVENT_ON_TAKEDAMAGE,
		MODIFIER_EVENT_ON_ATTACK_LANDED,
	}
end

function modifier_enfos_shard_upgrade:GetModifierHealthBonus()
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return 0 end
    if uses_sand_king_epicenter(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/dragon_knight/ownership').UsesNativeShard(self.GetParent and self:GetParent()) then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_tidehunter" then return 0 end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_sven" then return 0 end
	if self.role == "Tank" then return 350 end
	return 0
end

function modifier_enfos_shard_upgrade:GetModifierAttackSpeedBonus_Constant()
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return 0 end
    if uses_dawnbreaker_upgrade(self.GetParent and self:GetParent(), "enfos_dawnbreaker_fire_wreath") then return 0 end
	if self.role == "Fighter" then return 35 end
	return 0
end

function modifier_enfos_shard_upgrade:GetModifierMoveSpeedBonus_Percentage()
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/luna/integration').UsesNativeShard(self:GetParent()) then return 0 end
    if require('abilities/heroes/antimage/ownership').UsesNativeShard(self:GetParent()) then return 0 end
	if self.role == "Carry" then return 15 end
	return 0
end

function modifier_enfos_shard_upgrade:GetModifierSpellAmplify_Percentage()
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return 0 end
    if NecrophosShard.OwnsKit(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/storm_spirit/ownership').UsesNativeShard(self.GetParent and self:GetParent()) then return 0 end
    if require('abilities/heroes/nevermore/ownership').IsEnfos(self.GetParent and self:GetParent()) then return 0 end
	if self.role == "Mage" then return 15 end
	return 0
end

function modifier_enfos_shard_upgrade:GetModifierHealAmplify_PercentageSource()
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return 0 end
    if owns_oracle_kit(self.GetParent and self:GetParent()) then return 0 end
	local parent = self.GetParent and self:GetParent()
	if parent and parent.GetUnitName and (parent:GetUnitName() == "npc_dota_hero_lion" or parent:GetUnitName() == "npc_dota_hero_jakiro" or parent:GetUnitName() == "npc_dota_hero_lich" or parent:GetUnitName() == "npc_dota_hero_vengefulspirit") then return 0 end
	if parent and parent.GetUnitName and parent:GetUnitName() == "npc_dota_hero_shadow_shaman" then return 0 end
	if self.role == "Support" then return 25 end
	return 0
end

function modifier_enfos_shard_upgrade:OnTakeDamage(keys)
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return end
    if uses_sand_king_epicenter(self.GetParent and self:GetParent()) then return end
    if require('abilities/heroes/dragon_knight/ownership').UsesNativeShard(self.GetParent and self:GetParent()) then return end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_tidehunter" then return end
    if self.GetParent and self:GetParent().GetUnitName and self:GetParent():GetUnitName()=="npc_dota_hero_sven" then return end
	if not IsServer or not IsServer() then return end
	if keys.unit ~= self:GetParent() then return end
	if bit.band(keys.damage_flags or 0, DOTA_DAMAGE_FLAG_REFLECTION) ~= 0 then return end

	-- Tank: reflect 15% damage
	if self.role == "Tank" and keys.attacker and not keys.attacker:IsNull() and keys.attacker:IsAlive() and keys.attacker:GetTeamNumber() ~= self:GetParent():GetTeamNumber() then
		local reflect = (keys.original_damage or 0) * 0.15
		if reflect > 0 then
			ApplyDamage({
				victim = keys.attacker,
				attacker = self:GetParent(),
				damage = reflect,
				damage_type = DAMAGE_TYPE_PHYSICAL,
				damage_flags = DOTA_DAMAGE_FLAG_REFLECTION + DOTA_DAMAGE_FLAG_NO_SPELL_AMPLIFICATION,
			})
		end
	end
end

function modifier_enfos_shard_upgrade:OnAttackLanded(keys)
    if owns_native_expansion_kit(self.GetParent and self:GetParent()) then return end
    if uses_dawnbreaker_upgrade(self.GetParent and self:GetParent(), "enfos_dawnbreaker_fire_wreath") then return end
	if not IsServer or not IsServer() then return end
	if keys.attacker ~= self:GetParent() then return end
    if require('abilities/heroes/luna/integration').UsesNativeShard(self:GetParent()) then return end
    if require('abilities/heroes/antimage/ownership').UsesNativeShard(self:GetParent()) then return end
	local target = keys.target
	if not target or target:IsNull() or not target:IsAlive() or target:GetTeamNumber()==self:GetParent():GetTeamNumber() then return end

	if self.role == "Fighter" then
		target:AddNewModifier(self:GetParent(), nil, "modifier_enfos_shard_slow", { duration = 3.0 })
	elseif self.role == "Carry" then
		ApplyDamage({
			victim = target,
			attacker = self:GetParent(),
			damage = (keys.damage or 0) * 0.12,
			damage_type = DAMAGE_TYPE_PURE,
			damage_flags = DOTA_DAMAGE_FLAG_NO_SPELL_AMPLIFICATION,
		})
	end
end

-- Shard Fighter Slow Debuff
modifier_enfos_shard_slow = class({})
function modifier_enfos_shard_slow:IsHidden() return false end
function modifier_enfos_shard_slow:IsDebuff() return true end
function modifier_enfos_shard_slow:IsPurgable() return true end
function modifier_enfos_shard_slow:DeclareFunctions()
	return {
		MODIFIER_PROPERTY_MOVESPEED_BONUS_PERCENTAGE,
		MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT,
	}
end
function modifier_enfos_shard_slow:GetModifierMoveSpeedBonus_Percentage() return -25 end
function modifier_enfos_shard_slow:GetModifierAttackSpeedBonus_Constant() return -25 end

-- Ascended Aghanim's Blessing Consumed Modifier (Permanent Stats)
modifier_item_ascended_aghanims_blessing_consumed = class({})
function modifier_item_ascended_aghanims_blessing_consumed:IsHidden() return false end
function modifier_item_ascended_aghanims_blessing_consumed:IsPurgable() return false end
function modifier_item_ascended_aghanims_blessing_consumed:IsPermanent() return true end
function modifier_item_ascended_aghanims_blessing_consumed:RemoveOnDeath() return false end
function modifier_item_ascended_aghanims_blessing_consumed:GetTexture() return "item_ultimate_scepter_2" end

function modifier_item_ascended_aghanims_blessing_consumed:DeclareFunctions()
	return {
		MODIFIER_PROPERTY_STATS_STRENGTH_BONUS,
		MODIFIER_PROPERTY_STATS_AGILITY_BONUS,
		MODIFIER_PROPERTY_STATS_INTELLECT_BONUS,
		MODIFIER_PROPERTY_HEALTH_BONUS,
		MODIFIER_PROPERTY_MANA_BONUS,
	}
end
function modifier_item_ascended_aghanims_blessing_consumed:GetModifierBonusStats_Strength() return 10 end
function modifier_item_ascended_aghanims_blessing_consumed:GetModifierBonusStats_Agility() return 10 end
function modifier_item_ascended_aghanims_blessing_consumed:GetModifierBonusStats_Intellect() return 10 end
function modifier_item_ascended_aghanims_blessing_consumed:GetModifierHealthBonus() return 175 end
function modifier_item_ascended_aghanims_blessing_consumed:GetModifierManaBonus() return 175 end

return AghanimManager
