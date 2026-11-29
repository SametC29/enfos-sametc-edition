local Shard = {}
local pulseName = "enfos_necro_death_pulse"
local providerName = "necrolyte_death_pulse"
local shardName = "necrolyte_death_seeker"
local modifierName = "modifier_enfos_necro_death_pulse_provider"
local Trace = require("lib/hero_trace")
local Validation = require("lib/validation")
local Boons = require("boons/boon_manager")
local Log = require("lib/log")
local shardMarkers = {"modifier_item_aghanims_shard_permanent_buff", "modifier_item_aghanims_shard_consumed", "modifier_aghanims_shard_consumed"}
local function rankValue(value)
    return type(value)=="number" and value>=0 and value~=math.huge and value==value and value%1==0
end

local function valid(entity)
    return (type(entity)=="table" or type(entity)=="userdata") and type(entity.IsNull)=="function" and entity:IsNull()==false
end

function Shard.OwnsKit(hero)
    return hero and hero.GetUnitName and hero:GetUnitName() == "npc_dota_hero_necrolyte"
        and hero.FindAbilityByName and valid(hero:FindAbilityByName(pulseName))
end

function Shard.Reconcile(hero,hasShard,parentAdmit)
    if (type(hero)~="table" and type(hero)~="userdata") or type(hasShard)~="boolean"
        or (parentAdmit~=nil and type(parentAdmit)~="function") or hero.enfosNecroShardToken then return false end
    local token,players={},PlayerResource
    hero.enfosNecroShardToken=token
    local pulse,rank
    local presentationChanged=false
    local function owns()return hero.enfosNecroShardToken==token and PlayerResource==players end
    local function actorReady()
        if not owns() or not Validation.CanMutateMatch(Boons:StopIfFinished())
            or Validation.SelectedHero(nil,hero,players,true)~=hero
            or hero:GetUnitName()~="npc_dota_hero_necrolyte" then return false end
        local consumed=false
        for _,name in ipairs(shardMarkers)do
            local present=hero:HasModifier(name)
            if type(present)~="boolean" then error("shard_entitlement_unavailable") end
            consumed=consumed or present
        end
        if consumed~=hasShard then return false end
        if parentAdmit and parentAdmit()~=true then return false end
        return owns() and Validation.CanMutateMatch(Boons:StopIfFinished())
    end
    local function held(ability,name)
        return valid(ability) and ability:GetCaster()==hero and ability:GetAbilityName()==name
            and hero:FindAbilityByName(name)==ability
    end
    local function admitted()
        if not actorReady() then return false end
        if pulse and (not held(pulse,pulseName) or (rank~=nil and pulse:GetLevel()~=rank)) then return false end
        return actorReady()
    end
    local function readAbility(name)
        if not admitted() then return false end
        local ability=hero:FindAbilityByName(name)
        if not admitted() then return false end
        if ability~=nil and not held(ability,name) then error("shard_ability_identity_unavailable:"..name) end
        if not admitted() then return false end
        return true,ability
    end
    local function bridgeHeld(bridge)
        return valid(bridge) and bridge:GetParent()==hero and bridge:GetCaster()==hero
            and bridge:GetAbility()==pulse and hero:FindModifierByName(modifierName)==bridge
    end
    local function readBridge()
        if not admitted() then return false end
        local bridge=hero:FindModifierByName(modifierName)
        if not admitted() then return false end
        if bridge~=nil then
            if not bridgeHeld(bridge) then error("shard_bridge_identity_unavailable") end
        else
            if hero:HasModifier(modifierName)~=false then error("shard_bridge_absence_unavailable") end
        end
        if not admitted() then return false end
        return true,bridge
    end
    local function value(ability,name,getter)
        if not admitted() or not held(ability,name) or not admitted() then return false end
        local result=ability[getter](ability)
        if not admitted() or not held(ability,name) or not admitted() then return false end
        if getter=="GetLevel" then
            if not rankValue(result) then error("shard_rank_unavailable") end
        elseif type(result)~="boolean" then error("shard_state_unavailable:"..getter) end
        return true,result
    end
    local function ensure(ability,name,getter,setter,target,prepare)
        local known,current=value(ability,name,getter)
        if not known or (prepare and not prepare()) then return false end
        if current==target then return true end
        pcall(ability[setter],ability,target)
        known,current=value(ability,name,getter)
        if not known then return false end
        if current~=target then error("shard_state_pending:"..getter) end
        if name==shardName and getter~="GetLevel" then presentationChanged=true end
        return true
    end
    local function allocate(name)
        local known,ability=readAbility(name)
        if not known then return false end
        if ability then return true,ability end
        if not admitted() then return false end
        pcall(hero.AddAbility,hero,name)
        known,ability=readAbility(name)
        if not known then return false end
        if not ability then error("shard_allocation_pending:"..name) end
        return true,ability
    end
    local ran,result=pcall(function()
        if not IsServer() or not admitted() then return false end
        local known;known,pulse=readAbility(pulseName)
        if not known or not pulse then return false end
        local observed=pulse:GetLevel()
        if not rankValue(observed) then error("shard_q_rank_unavailable") end
        rank=observed
        if not admitted() then return false end
        local seeker;known,seeker=readAbility(shardName)
        if not known then return false end
        if not seeker and hasShard then known,seeker=allocate(shardName) end
        if not known or not seeker then return known==true end
        local desired=hasShard and rank>0
        local function disable()
            return ensure(seeker,shardName,"IsHidden","SetHidden",true)
                and ensure(seeker,shardName,"IsActivated","SetActivated",false)
        end
        if not desired and not disable() then return false end
        local provider;known,provider=readAbility(providerName)
        if not known then return false end
        local bridge
        if desired then
            known,bridge=readBridge()
            if not known then return false end
            if not provider or not bridge then if not disable() then return false end end
            if not provider then known,provider=allocate(providerName) end
            if not known or not provider then return false end
        end
        local function providerReady()
            if not provider then return false end
            for _,property in ipairs({{"IsHidden",true},{"IsActivated",false},{"GetLevel",math.min(rank,4)}})do
                local ok,current=value(provider,providerName,property[1])
                if not ok or current~=property[2] then return false end
            end
            return true
        end
        if provider then
            -- Keep the private native provider hidden/inactive before training it.
            if not ensure(provider,providerName,"IsHidden","SetHidden",true)
                or not ensure(provider,providerName,"IsActivated","SetActivated",false)
                or not ensure(provider,providerName,"GetLevel","SetLevel",math.min(rank,4)) then return false end
            if not providerReady() then error("shard_provider_preparation_pending") end
        end
        if not desired then
            for _,property in ipairs({{"IsHidden",true},{"IsActivated",false}})do
                local ok,current=value(seeker,shardName,property[1])
                if not ok then return false end
                if current~=property[2] then error("shard_seeker_retirement_pending") end
            end
            if presentationChanged then pcall(Trace.Log,Trace,"NECROPHOS","Q","death_seeker_ready=%s pulse_rank=%d",tostring(false),rank) end
            return true
        end
        if not bridge then
            known,bridge=readBridge()
            if not known then return false end
            if not bridge then
                if not admitted() or not providerReady() or not admitted() then return false end
                pcall(hero.AddNewModifier,hero,hero,pulse,modifierName,{})
                known,bridge=readBridge()
                if not known then return false end
                if not bridge then error("shard_bridge_pending") end
            end
        end
        local function prepared()
            return admitted() and providerReady() and bridgeHeld(bridge) and admitted()
        end
        if not ensure(seeker,shardName,"GetLevel","SetLevel",1,prepared)
            or not ensure(seeker,shardName,"IsHidden","SetHidden",false,prepared)
            or not ensure(seeker,shardName,"IsActivated","SetActivated",true,prepared) then return false end
        if not prepared() then return false end
        for _,property in ipairs({{"GetLevel",1},{"IsHidden",false},{"IsActivated",true}})do
            local ok,current=value(seeker,shardName,property[1])
            if not ok then return false end
            if current~=property[2] then error("shard_seeker_preparation_pending") end
        end
        if presentationChanged then pcall(Trace.Log,Trace,"NECROPHOS","Q","death_seeker_ready=%s pulse_rank=%d",tostring(true),rank) end
        return true
    end)
    if owns() then
        if ran and result==true then hero.enfosNecroShardFailure=nil
        elseif not ran then
            local converted,reason=pcall(tostring,result)
            reason=converted and reason:sub(1,512) or "unprintable_error"
            if not hero.enfosNecroShardFailure then pcall(Log.Warn,Log,"aghanim_manager","necro_shard_pending reason=%s",reason) end
            hero.enfosNecroShardFailure=reason
        end
    end
    if hero.enfosNecroShardToken==token then hero.enfosNecroShardToken=nil end
    return ran and result==true
end

modifier_enfos_necro_death_pulse_provider = class({})
local Provider = modifier_enfos_necro_death_pulse_provider
local pulseSpecials = {AbilityDamage = true, heal = true, area_of_effect = true, projectile_speed = true}

function Provider:IsHidden() return true end
function Provider:IsPurgable() return false end
function Provider:RemoveOnDeath() return false end
function Provider:DeclareFunctions()
    return {MODIFIER_PROPERTY_OVERRIDE_ABILITY_SPECIAL, MODIFIER_PROPERTY_OVERRIDE_ABILITY_SPECIAL_VALUE}
end

local function overrideContext(self,params)
    if type(params)~="table" or not pulseSpecials[params.ability_special_value] then return nil end
    local key,ability=params.ability_special_value,params.ability
    if key=="AbilityDamage" and not IsServer() then return nil end
    local pulse,parent,caster=self:GetAbility(),self:GetParent(),self:GetCaster()
    if not valid(pulse) or not valid(parent) or caster~=parent or not valid(ability) then return nil end
    local rank=pulse:GetLevel()
    if not rankValue(rank) or rank<=0 then return nil end
    local function current()
        return params.ability==ability and params.ability_special_value==key
            and (key~="AbilityDamage" or IsServer())
            and self:GetAbility()==pulse and self:GetParent()==parent and self:GetCaster()==parent
            and valid(pulse) and valid(ability) and valid(parent)
            and pulse:GetCaster()==parent and pulse:GetAbilityName()==pulseName
            and parent:FindAbilityByName(pulseName)==pulse and pulse:GetLevel()==rank
            and ability:GetCaster()==parent and ability:GetAbilityName()==providerName
            and parent:FindAbilityByName(providerName)==ability
    end
    if not current() then return nil end
    return pulse,key,current
end

local function queryFailure(self,reason)
    pcall(function()
        if not IsServer() then return end
        local converted,text=pcall(tostring,reason)
        text=converted and text:sub(1,512) or "unprintable_error"
        local first=self.enfosNecroPulseQueryFailure==nil
        self.enfosNecroPulseQueryFailure=text
        if first then pcall(Log.Warn,Log,"aghanim_manager","necro_pulse_override_pending reason=%s",text) end
    end)
end

function Provider:GetModifierOverrideAbilitySpecial(params)
    local ok,pulse=pcall(overrideContext,self,params)
    if not ok then queryFailure(self,pulse) end
    return ok and pulse~=nil and 1 or 0
end

function Provider:GetModifierOverrideAbilitySpecialValue(params)
    local ok,value,verified=pcall(function()
        local pulse,key,current=overrideContext(self,params)
        if not pulse then return 0,false end
        local result
        if key=="AbilityDamage" then result=pulse:GetAbilityDamage() else result=pulse:GetSpecialValueFor(key) end
        if not current() then return 0,false end
        if type(result)~="number" or result~=result or result==math.huge or result==-math.huge then error("pulse_special_value_unavailable") end
        return result,true
    end)
    if not ok then queryFailure(self,value)
    elseif verified then self.enfosNecroPulseQueryFailure=nil end
    return ok and value or 0
end

if LinkLuaModifier then
    LinkLuaModifier(modifierName, "abilities/heroes/necrolyte/shard", LUA_MODIFIER_MOTION_NONE)
end

return Shard
