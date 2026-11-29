require('abilities/heroes/dragon_knight/modifier_links')
local Integration={}
local function restoreBlood(hero)
    local e=hero:FindAbilityByName('enfos_dk_dragon_blood')
    if not e then return true end
    if e:IsNull() or e:GetCaster()~=hero then return false end
    local native=hero:FindAbilityByName('dragon_knight_dragon_blood')
    if native and native:IsNull() then native=nil end
    if not native then native=hero:AddAbility('dragon_knight_dragon_blood') end
    if not native or native:IsNull() or native:GetCaster()~=hero then return false end
    if native:GetLevel()~=1 then native:SetLevel(1) end
    native:SetHidden(true)
    native:SetActivated(e:GetLevel()>0)
    require('lib/hero_trace'):Log('DK','E','native_blood_ready paid_rank=%s native_rank=%s',tostring(e:GetLevel()),tostring(native:GetLevel()))
    return true
end
local function restoreWrath(hero)
    local d=hero:FindAbilityByName('enfos_dk_wyrm_vigor')
    if not d then return true end
    if d:IsNull() or d:GetCaster()~=hero then return false end
    local native=hero:FindAbilityByName('dragon_knight_wyrms_wrath')
    if native and native:IsNull() then native=nil end
    if not native then native=hero:AddAbility('dragon_knight_wyrms_wrath') end
    if not native or native:IsNull() or native:GetCaster()~=hero then return false end
    local rank=d:GetLevel()>0 and 1 or 0
    if native:GetLevel()~=rank then native:SetLevel(rank) end
    native:SetHidden(true)
    native:SetActivated(rank>0)
    require('lib/hero_trace'):Log('DK','D','native_wrath_ready paid_rank=%s native_rank=%s',tostring(d:GetLevel()),tostring(rank))
    return true
end
local function restoreForm(hero)
    local r=hero:FindAbilityByName('enfos_dk_elder_dragon_form')
    if not r then return true end
    if r:IsNull() or r:GetCaster()~=hero then return false end
    local native=hero:FindAbilityByName('dragon_knight_elder_dragon_form')
    if native and native:IsNull() then native=nil end
    if not native then native=hero:AddAbility('dragon_knight_elder_dragon_form') end
    if not native or native:IsNull() or native:GetCaster()~=hero then return false end
    local rank=math.min(3,r:GetLevel())
    if native:GetLevel()~=rank then native:SetLevel(rank) end
    native:SetHidden(true)
    native:SetActivated(rank>0)
    require('lib/hero_trace'):Log('DK','R','native_form_ready paid_rank=%s native_rank=%s',tostring(r:GetLevel()),tostring(rank))
    return true
end
function Integration.Restore(hero)
    if not IsServer() or not hero or hero:IsNull() or not hero:IsRealHero() or hero:IsIllusion()
        or hero:GetUnitName()~='npc_dota_hero_dragon_knight' then return false end
    local q=hero:FindAbilityByName('enfos_dk_breathe_fire')
    if not q or q:IsNull() or q:GetCaster()~=hero then return false end
    if not hero:HasModifier('modifier_enfos_dk_native_scaling') then
        local m=hero:AddNewModifier(hero,q,'modifier_enfos_dk_native_scaling',{})
        if not m or m:IsNull() then return false end
    end
    require('lib/hero_trace'):Log('DK','Q','native_scaling_ready paid_rank=%s',tostring(q:GetLevel()))
    return restoreBlood(hero) and restoreWrath(hero) and restoreForm(hero)
end
function Integration.RefreshDragonBlood(hero)
    if not Integration.Restore(hero) then return false end
    local e=hero:FindAbilityByName('enfos_dk_dragon_blood')
    if not e or e:IsNull() or e:GetLevel()<1 then return false end
    local native=hero:FindAbilityByName('dragon_knight_dragon_blood')
    if not native or native:IsNull() then return false end
    local name=native:GetIntrinsicModifierName()
    local m=name and name~='' and hero:FindModifierByName(name)
    if not m or m:IsNull() then
        require('lib/hero_trace'):Log('DK','E','native_blood_intrinsic_missing')
        return false
    end
    -- A stat-only native intrinsic; ordinary restore never invokes refresh.
    m:ForceRefresh()
    return true
end
function Integration.RefreshWyrmsWrath(hero)
    if not Integration.Restore(hero) then return false end
    local native=hero:FindAbilityByName('dragon_knight_wyrms_wrath')
    if not native or native:IsNull() or native:GetLevel()<1 then return false end
    local name=native:GetIntrinsicModifierName()
    local m=name and name~='' and hero:FindModifierByName(name)
    if not m or m:IsNull() then
        require('lib/hero_trace'):Log('DK','D','native_wrath_intrinsic_missing')
        return false
    end
    m:ForceRefresh()
    return true
end
function Integration.FormProvider(ability)
    if not IsServer() or not ability or ability:IsNull() or ability:GetAbilityName()~='enfos_dk_elder_dragon_form'
        or ability:GetLevel()<1 then return end
    local hero=ability:GetCaster()
    if not Integration.Restore(hero) or not hero:IsAlive() then return end
    return hero:FindAbilityByName('dragon_knight_elder_dragon_form')
end
-- The periodic manager supplies its captured upgrade authority. Direct Tools
-- callers retain the explicit Boolean grant contract, with current-actor gates.
function Integration.ReconcileFireball(hero,hasShard,parentAdmit)
    if (type(hero)~="table" and type(hero)~="userdata") or type(hasShard)~="boolean"
        or (parentAdmit~=nil and type(parentAdmit)~="function") or hero.enfosDkFireballToken then return false end
    local token,players={},PlayerResource
    hero.enfosDkFireballToken=token
    local Validation,Boons
    local name,kitName='dragon_knight_fireball','enfos_dk_elder_dragon_form'
    local kit,changed
    local function valid(a)
        return (type(a)=="table" or type(a)=="userdata") and type(a.IsNull)=="function" and a:IsNull()==false
    end
    local function owns()return hero.enfosDkFireballToken==token and PlayerResource==players end
    local function actorReady()
        if not owns() or not Validation.CanMutateMatch(Boons:StopIfFinished())
            or Validation.SelectedHero(nil,hero,players,true)~=hero
            or hero:GetUnitName()~='npc_dota_hero_dragon_knight' then return false end
        if parentAdmit and parentAdmit()~=true then return false end
        return owns() and Validation.CanMutateMatch(Boons:StopIfFinished())
    end
    local function held(a,id)
        return valid(a) and a:GetCaster()==hero and a:GetAbilityName()==id and hero:FindAbilityByName(id)==a
    end
    local function admitted()
        if not actorReady() or (kit and not held(kit,kitName)) then return false end
        return actorReady()
    end
    local function read(id)
        if not admitted() then return false end
        local a=hero:FindAbilityByName(id)
        if not admitted() then return false end
        if a~=nil and not held(a,id) then error('dk_fireball_identity_unavailable:'..id) end
        if not admitted() then return false end
        return true,a
    end
    local function value(a,getter)
        if not admitted() or not held(a,name) or not admitted() then return false end
        local v=a[getter](a)
        if not admitted() or not held(a,name) or not admitted() then return false end
        if getter=='GetLevel' then
            if type(v)~='number' or v<0 or v~=v or v==math.huge or v%1~=0 then error('dk_fireball_rank_unavailable') end
        elseif type(v)~='boolean' then error('dk_fireball_state_unavailable:'..getter) end
        return true,v
    end
    local function ensure(a,getter,setter,target)
        local known,v=value(a,getter)
        if not known then return false end
        if v==target then return true end
        pcall(a[setter],a,target)
        known,v=value(a,getter)
        if not known then return false end
        if v~=target then error('dk_fireball_state_pending:'..getter) end
        changed=true
        return true
    end
    local ran,result=pcall(function()
        if not IsServer() then return false end
        Validation=require('lib/validation');Boons=require('boons/boon_manager')
        if not admitted() then return false end
        local known;known,kit=read(kitName)
        if not known or not kit or not admitted() then return false end
        local a;known,a=read(name)
        if not known then return false end
        if not a and hasShard then
            if not admitted() then return false end
            -- Native callbacks may have installed the slot before raising/returning nil.
            pcall(hero.AddAbility,hero,name)
            known,a=read(name)
            if not known then return false end
            if not a then error('dk_fireball_allocation_pending') end
        end
        if not a then return true end
        if hasShard and not ensure(a,'GetLevel','SetLevel',1) then return false end
        if not ensure(a,'IsHidden','SetHidden',not hasShard)
            or not ensure(a,'IsActivated','SetActivated',hasShard) then return false end
        local properties={{'IsHidden',not hasShard},{'IsActivated',hasShard}}
        if hasShard then properties[#properties+1]={'GetLevel',1} end
        for _,property in ipairs(properties)do
            local ok,v=value(a,property[1])
            if not ok then return false end
            if v~=property[2] then error('dk_fireball_preparation_pending') end
        end
        if changed then
            pcall(function()require('lib/hero_trace'):Log('DK','R','native_fireball_ready shard=%s rank=%s',tostring(hasShard),tostring(a:GetLevel()))end)
        end
        return true
    end)
    if owns() then
        if ran and result==true then hero.enfosDkFireballFailure=nil
        elseif not ran then
            local converted,reason=pcall(tostring,result)
            reason=converted and reason:sub(1,512) or 'unprintable_error'
            if not hero.enfosDkFireballFailure then
                pcall(function()require('lib/log'):Warn('aghanim_manager','dk_fireball_pending reason=%s',reason)end)
            end
            hero.enfosDkFireballFailure=reason
        end
    end
    if hero.enfosDkFireballToken==token then hero.enfosDkFireballToken=nil end
    return ran and result==true
end
return Integration
