-- Universal HOME shop covers both elevated arenas. Do not overlap a SECRET shop:
-- recipes belong to HOME, and universal-shop mode already exposes secret items.
local Boons = require("boons/boon_manager")
local Validation = require("lib/validation")
local Shop = {VERSION="native-shop-delivery-2026-11-26-1",playerTriggers={}}
local CUSTOM_TOMES={item_enfos_tome_str=true,item_enfos_tome_agi=true,item_enfos_tome_int=true}

-- These instant stat purchases use EconomyManager's per-player escalating quote.
-- A native fixed-price item order cannot perform that accounting.
function Shop:BlocksTomePurchase(order)
    return type(order)=="table" and type(DOTA_UNIT_ORDER_PURCHASE_ITEM)=="number"
        and order.order_type==DOTA_UNIT_ORDER_PURCHASE_ITEM
        and type(order.shop_item_name)=="string" and CUSTOM_TOMES[order.shop_item_name]==true
end

function Shop:Init()
    if Boons:StopIfFinished() then return false end
    if self.trigger then
        local valid=not self.trigger:IsNull()
        if Boons:StopIfFinished() then return false end
        if valid then return true end
    end
    self.trigger=nil
    GameRules:SetUseUniversalShopMode(true)
    if Boons:StopIfFinished() then return false end
    if not SpawnDOTAShopTriggerRadiusApproximate then return false end
    -- CDOTA_ShopTrigger inherits CBaseTrigger, not CBaseModelEntity: it has no
    -- SetSize method. Calling it aborts Activate before setup/roster publication.
    -- Let the native radius helper create the bounds around both elevated arenas.
    local trigger = SpawnDOTAShopTriggerRadiusApproximate(Vector(0,0,256),18000)
    if not trigger or trigger:IsNull() then return false end
    -- Retain a factory result after end, without advertising failed live setup.
    if Boons:StopIfFinished() then self.trigger=trigger;return false end
    trigger:SetShopType(DOTA_SHOP_HOME or 0)
    self.trigger=trigger
    if Boons:StopIfFinished() then return false end
    return true
end

-- A flat radius trigger at world origin does not establish HOME access on all
-- elevations. Reuse one small trigger per player at the real hero's position.
-- Normal Dota purchase/recipe handling remains entirely engine-owned.
function Shop:FollowHero(hero)
    if Boons:StopIfFinished() then return false end
    local players=PlayerResource
    local current,id=Validation.SelectedHero(nil,hero,players)
    if not current or current~=hero then return false end
    local function ready()
        return not Boons:StopIfFinished() and Validation.SelectedHero(id,hero,players)==hero
            and not Boons:StopIfFinished()
    end
    if not ready() then return false end
    local trigger=self.playerTriggers[id]
    if not trigger or trigger:IsNull() then
        self.playerTriggers[id]=nil
        if not SpawnDOTAShopTriggerRadiusApproximate then return false end
        if not ready() then return false end
        local origin=hero:GetAbsOrigin()
        if not ready() then return false end
        trigger=SpawnDOTAShopTriggerRadiusApproximate(origin,256)
        if not trigger or trigger:IsNull() then return false end
        if Boons:StopIfFinished() then self.playerTriggers[id]=trigger;return false end
        -- Finish actor-independent HOME setup of the returned factory handle.
        -- A live handoff reuses it; no outgoing-actor move follows a lost guard.
        trigger:SetShopType(DOTA_SHOP_HOME or 0)
        self.playerTriggers[id]=trigger
    end
    if not ready() then return false end
    local origin=hero:GetAbsOrigin()
    if not ready() then return false end
    trigger:SetAbsOrigin(origin)
    return ready()
end
return Shop
