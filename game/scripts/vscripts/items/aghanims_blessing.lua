--------------------------------------------------------------------------------
-- aghanims_blessing.lua
-- Ascended Aghanim's Blessing Item (GAME_DESIGN_MASTER.md § 16, § 23)
-- Consumes Scepter + 40 Lumber to free inventory slot while retaining Scepter bonuses.
--------------------------------------------------------------------------------

local AghanimManager = require("heroes/aghanim_manager")

if item_ascended_aghanims_blessing == nil then
	item_ascended_aghanims_blessing = class({})
end

local Validation=require("lib/validation")
local Boons=require("boons/boon_manager")
local Log=require("lib/log")

function item_ascended_aghanims_blessing:OnSpellStart()
	if self.enfosBlessingCastToken then return end
	local token={}
	self.enfosBlessingCastToken=token
	local players,caster,playerId=PlayerResource,nil,nil
	local function owns()return self.enfosBlessingCastToken==token end
	local function feedbackReady()
		local ok,allowed=pcall(function()
			return Validation.CanMutateMatch(Boons:StopIfFinished())
				and Validation.SelectedHero(playerId,caster,players,true)==caster
				and caster~=nil and not caster.enfosBlessingTransaction
				and Validation.CanMutateMatch(Boons:StopIfFinished())
		end)
		return ok and allowed==true
	end
	local ran,err=pcall(function()
		if self:IsNull()~=false then return end
		caster=self:GetCaster()
		local current,id=Validation.SelectedHero(nil,caster,players,true)
		if not owns() or not caster or current~=caster then return end
		playerId=id
		local options={authorize=function()return owns()end}
		options.onConsumed=function()
			-- Delayed completion outlives the original cast token. Native cues
			-- require fresh actor/lifecycle admission; payment is already settled.
			if feedbackReady() then pcall(caster.EmitSound,caster,"DOTA_Item.Refresher.Activate") end
			if feedbackReady() and ParticleManager then pcall(function()
				local fx=ParticleManager:CreateParticle("particles/items_fx/aegis_respawn_spotlight.vpcf",PATTACH_ABSORIGIN_FOLLOW,caster)
				ParticleManager:ReleaseParticleIndex(fx)
			end) end
		end
		if not AghanimManager:ConsumeBlessing(caster,self,options) then return end
		if feedbackReady() then
			local heroName=caster.GetUnitName and caster:GetUnitName() or ""
			local role=caster.heroRole or AghanimManager:DetectHeroRole(heroName)
			if feedbackReady() then AghanimManager:UpdateHeroAghanimState(caster,role) end
		end
	end)
	if owns() then self.enfosBlessingCastToken=nil end
	if not ran then pcall(function()Log:Warn("aghanim_manager","Direct Blessing entry interrupted: %s",tostring(err):sub(1,512))end) end
end
