-- One paid E rank owns two native-inspired attack components; no extra skill points.
local Trace=require('lib/hero_trace')
local Validation=require('lib/validation')
local Pair={frost='enfos_jakiro_liquid_frost'}
local fireName='enfos_jakiro_liquid_fire'
local function valid(a)
    return (type(a)=='table' or type(a)=='userdata') and type(a.IsNull)=='function' and a:IsNull()==false
end
local function finite(n)return type(n)=='number' and n==n and n>-math.huge and n<math.huge end
local function rankValue(n)return finite(n) and n>=0 and n%1==0 end
local function failure(owner,key,reason)
    local converted,text=pcall(tostring,reason)
    text=converted and text:sub(1,512) or 'unprintable_error'
    if not owner[key] then
        pcall(function()require('lib/log'):Warn('aghanim_manager','jakiro_pair_pending component=%s reason=%s',key,text)end)
    end
    owner[key]=text
end
-- Read-only on both realms: Frost derives its rank from this exact paid E slot.
function Pair.PaidFire(c)
    local ran,a,rank=pcall(function()
        if not valid(c) or c:GetUnitName()~='npc_dota_hero_jakiro' then return end
        local fire=c:FindAbilityByName(fireName)
        if not valid(fire) or fire:GetCaster()~=c or fire:GetAbilityName()~=fireName then return end
        local level=fire:GetLevel()
        if not rankValue(level) or level<1 or c:FindAbilityByName(fireName)~=fire then return end
        return fire,level
    end)
    if not ran then
        if IsServer() and (type(c)=='table' or type(c)=='userdata') then failure(c,'enfosJakiroPaidFireFailure',a) end
        return
    end
    return a,rank
end
function Pair.MatchesPaidFire(c,fire,rank,frostRank)
    local current,currentRank=Pair.PaidFire(c)
    return fire~=nil and current==fire and currentRank==rank and math.min(rank,10)==frostRank
end
-- The two entry points share actor/slot observation, without adding a manager,
-- timer or a retained native-effect journal. Each synchronous owner releases only
-- its own token; partial effects remain in their exact native slots for retry.
local function withActor(c,tokenKey,failureKey,parentAdmit,body)
    if (type(c)~='table' and type(c)~='userdata') or c[tokenKey]
        or (parentAdmit~=nil and type(parentAdmit)~='function') then return false end
    local token,players,rules={},PlayerResource,GameRules
    c[tokenKey]=token
    local scope={changed=false,bindings={}}
    local function owns()return c[tokenKey]==token and PlayerResource==players and GameRules==rules end
    local function actorReady()
        if not owns() or not Validation.CanMutateMatch(require('boons/boon_manager'):StopIfFinished())
            or Validation.SelectedHero(nil,c,players,true)~=c or c:GetUnitName()~='npc_dota_hero_jakiro' then return false end
        if parentAdmit and parentAdmit()~=true then return false end
        return owns() and Validation.CanMutateMatch(require('boons/boon_manager'):StopIfFinished())
    end
    function scope.held(a,id)
        return valid(c) and valid(a) and a:GetCaster()==c and a:GetAbilityName()==id and c:FindAbilityByName(id)==a
    end
    function scope.bind(a,id,rank)
        local binding={ability=a,id=id,rank=rank}
        scope.bindings[#scope.bindings+1]=binding
        return binding
    end
    function scope.admit()
        if not actorReady() then return false end
        for _,binding in ipairs(scope.bindings)do
            if not scope.held(binding.ability,binding.id) or (binding.rank~=nil and binding.ability:GetLevel()~=binding.rank) then return false end
        end
        return #scope.bindings==0 or actorReady()
    end
    -- Reading a field is not a grant. Keep reads bounded with local identity,
    -- rank and lifecycle observations; full primary/parent authority is checked
    -- immediately before each write and before acknowledging the final group.
    function scope.observe()
        if not owns() or not valid(c) or not Validation.CanMutateMatch(require('boons/boon_manager'):StopIfFinished()) then return false end
        for _,binding in ipairs(scope.bindings)do
            if not scope.held(binding.ability,binding.id) or (binding.rank~=nil and binding.ability:GetLevel()~=binding.rank) then return false end
        end
        return owns() and Validation.CanMutateMatch(require('boons/boon_manager'):StopIfFinished())
    end
    function scope.read(id)
        if not scope.observe() then return false end
        local a=c:FindAbilityByName(id)
        if a~=nil and not scope.held(a,id) then error('jakiro_pair_identity_unavailable:'..id) end
        if not scope.observe() then return false end
        return true,a
    end
    function scope.value(a,id,getter)
        if not scope.observe() or not scope.held(a,id) then return false end
        local v=a[getter](a)
        if not scope.held(a,id) or not scope.observe() then return false end
        if getter=='GetLevel' then
            if not rankValue(v) then error('jakiro_pair_rank_unavailable') end
        elseif getter=='GetCooldownTimeRemaining' then
            if not finite(v) or v<0 then error('jakiro_pair_cooldown_unavailable') end
        elseif type(v)~='boolean' then error('jakiro_pair_state_unavailable:'..getter) end
        return true,v
    end
    function scope.ensure(a,id,getter,setter,target)
        local known,v=scope.value(a,id,getter)
        if not known then return false end
        if v==target then return true end
        if not scope.admit() then return false end
        pcall(a[setter],a,target)
        known,v=scope.value(a,id,getter)
        if not known then return false end
        if v~=target then error('jakiro_pair_state_pending:'..getter) end
        scope.changed=true
        return true
    end
    local ran,result=pcall(function()
        if not IsServer() or not scope.admit() then return false end
        return body(scope)
    end)
    if owns() then
        if ran and result==true then c[failureKey]=nil
        elseif not ran then failure(c,failureKey,result) end
    end
    if c[tokenKey]==token then c[tokenKey]=nil end
    return ran and result==true
end
function Pair.Reconcile(c,parentAdmit)
    return withActor(c,'enfosJakiroPairToken','enfosJakiroPairFailure',parentAdmit,function(scope)
        local known,fire=scope.read(fireName)
        if not known or not fire then return false end
        local rank;known,rank=scope.value(fire,fireName,'GetLevel')
        if not known then return false end
        scope.bind(fire,fireName,rank)
        local frost;known,frost=scope.read(Pair.frost)
        if not known then return false end
        if not frost then
            if not scope.admit() then return false end
            pcall(c.AddAbility,c,Pair.frost)
            known,frost=scope.read(Pair.frost)
            if not known then return false end
            if not frost then error('jakiro_frost_allocation_pending') end
        end
        local desired=math.min(rank,10)
        local binding=scope.bind(frost,Pair.frost)
        if not scope.ensure(frost,Pair.frost,'GetLevel','SetLevel',desired) then return false end
        binding.rank=desired
        if not scope.ensure(frost,Pair.frost,'IsHidden','SetHidden',desired==0)
            or not scope.ensure(frost,Pair.frost,'IsActivated','SetActivated',desired>0) then return false end
        if desired>0 and not Pair.MirrorCooldown(fire,scope.admit) then return false end
        for _,property in ipairs({{'GetLevel',desired},{'IsHidden',desired==0},{'IsActivated',desired>0}})do
            local ok,v=scope.value(frost,Pair.frost,property[1])
            if not ok then return false end
            if v~=property[2] then error('jakiro_frost_preparation_pending') end
        end
        if not scope.admit() then return false end
        if scope.changed then pcall(Trace.Log,Trace,'JAKIRO','E','frost_reconciled rank=%s baseline=true',tostring(desired)) end
        return true
    end)
end
function Pair.MirrorCooldown(a,parentAdmit)
    if (type(a)~='table' and type(a)~='userdata') or a.enfosJakiroCooldownToken
        or (parentAdmit~=nil and type(parentAdmit)~='function') then return false end
    -- The ability is known before its caster query; reserve it before that query
    -- can reenter. Hero-level ownership then also serializes the opposite peer.
    local token={};a.enfosJakiroCooldownToken=token
    local ran,result=pcall(function()
        if not IsServer() or not valid(a) then return false end
        local c=a:GetCaster()
        local function parent()
            return a.enfosJakiroCooldownToken==token and valid(a) and a:GetCaster()==c
                and (not parentAdmit or parentAdmit()==true)
        end
        return withActor(c,'enfosJakiroCooldownToken','enfosJakiroCooldownFailure',parent,function(scope)
            local id=a:GetAbilityName()
            if id~=fireName and id~=Pair.frost then return false end
            local known,current=scope.read(id)
            if not known or current~=a then return false end
            local rank;known,rank=scope.value(a,id,'GetLevel')
            if not known or rank<1 then return false end
            scope.bind(a,id,rank)
            if id==Pair.frost then
                local paid;known,paid=scope.read(fireName)
                if not known or not paid then return false end
                local paidRank;known,paidRank=scope.value(paid,fireName,'GetLevel')
                if not known or paidRank<1 or math.min(paidRank,10)~=rank then return false end
                scope.bind(paid,fireName,paidRank)
            end
            local manager=require('heroes/aghanim_manager')
            local shard=manager:HasShard(c)
            if type(shard)~='boolean' then error('jakiro_pair_entitlement_unavailable') end
            if not scope.admit() then return false end
            if shard then return manager:HasShard(c)==true and scope.admit() end
            local peerId=id==Pair.frost and fireName or Pair.frost
            local peer;known,peer=scope.read(peerId)
            if not known or not peer then return false end
            local peerRank;known,peerRank=scope.value(peer,peerId,'GetLevel')
            if not known or peerRank<1 then return false end
            scope.bind(peer,peerId,peerRank)
            local observed=scope.admit
            scope.admit=function()
                return observed() and manager:HasShard(c)==false and observed()
            end
            local remaining,peerRemaining
            known,remaining=scope.value(a,id,'GetCooldownTimeRemaining')
            if not known then return false end
            known,peerRemaining=scope.value(peer,peerId,'GetCooldownTimeRemaining')
            if not known then return false end
            local target=math.max(remaining,peerRemaining)
            local shorter,shorterId
            if remaining<target then shorter,shorterId=a,id
            elseif peerRemaining<target then shorter,shorterId=peer,peerId end
            if shorter then
                if not scope.admit() then return false end
                pcall(shorter.StartCooldown,shorter,target)
                local observed;known,observed=scope.value(shorter,shorterId,'GetCooldownTimeRemaining')
                if not known then return false end
                if observed<target then error('jakiro_pair_cooldown_pending') end
            end
            -- No saved duration is replayed later: each retry reads both current
            -- clocks, so a prior accepted native effect naturally becomes a no-op.
            known,remaining=scope.value(a,id,'GetCooldownTimeRemaining')
            if not known then return false end
            known,peerRemaining=scope.value(peer,peerId,'GetCooldownTimeRemaining')
            if not known then return false end
            if remaining~=peerRemaining then error('jakiro_pair_cooldown_group_pending') end
            return scope.admit()
        end)
    end)
    if a.enfosJakiroCooldownToken==token then
        if not ran then failure(a,'enfosJakiroCooldownPreparationFailure',result)
        elseif result==true then a.enfosJakiroCooldownPreparationFailure=nil end
        a.enfosJakiroCooldownToken=nil
    end
    return ran and result==true
end
return Pair
