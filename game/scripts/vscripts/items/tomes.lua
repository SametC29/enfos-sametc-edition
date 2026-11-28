--------------------------------------------------------------------------------
-- tomes.lua
-- Consumable stat tomes for Enfos Team Survival — SametC Edition
-- Purchases use the Economy UI. These physical callbacks serve Tools/legacy items.
-- Reference: docs/GAME_DESIGN_MASTER.md § 22
--------------------------------------------------------------------------------

local Economy = require("economy/economy_manager")

--------------------------------------------------------------------------------
-- Strength Tome
--------------------------------------------------------------------------------
if item_enfos_tome_str == nil then
	item_enfos_tome_str = class({})
end

function item_enfos_tome_str:OnSpellStart()
	return Economy:ConsumeInventoryTome(self,"str")
end

--------------------------------------------------------------------------------
-- Agility Tome
--------------------------------------------------------------------------------
if item_enfos_tome_agi == nil then
	item_enfos_tome_agi = class({})
end

function item_enfos_tome_agi:OnSpellStart()
	return Economy:ConsumeInventoryTome(self,"agi")
end

--------------------------------------------------------------------------------
-- Intelligence Tome
--------------------------------------------------------------------------------
if item_enfos_tome_int == nil then
	item_enfos_tome_int = class({})
end

function item_enfos_tome_int:OnSpellStart()
	return Economy:ConsumeInventoryTome(self,"int")
end
