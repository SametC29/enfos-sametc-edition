-- Local presentation ownership. Never changes attack funding, damage or resources.
local Visuals = {}
local Trace = require('lib/hero_trace')
local function valid(x) return x and not (x.IsNull and x:IsNull()) end
local function requestStatus(owner,key,component,ok,reason)
    pcall(function()
        if ok then owner[key]=nil;return end
        local converted,text=pcall(tostring,reason)
        text=converted and text:gsub('[\r\n]',' '):sub(1,512) or 'unprintable_error'
        local first=owner[key]==nil;owner[key]=text
        if first then require('lib/log'):Warn('hero_ability','jakiro_visual_pending component=%s reason=%s',component,text) end
    end)
end
function Visuals.Sound(owner,target,event,admit)
    if not IsServer() then return false end
    local ran,done=pcall(function()
        if type(admit)~='function' or admit()~=true then return false end
        target:EmitSound(event) -- Native void return is normal; never replay this request.
        return true
    end)
    if not ran then requestStatus(owner,'enfosJakiroImpactSoundFailure','sound',false,done)
    elseif done==true then requestStatus(owner,'enfosJakiroImpactSoundFailure','sound',true) end
    return ran and done==true
end
function Visuals.ImpactParticle(owner,target,path,points,admit)
    if not IsServer() then return false end
    local manager,particle=ParticleManager,nil
    local function ready()
        return ParticleManager==manager and type(admit)=='function' and admit()==true and ParticleManager==manager
    end
    local ran,done=pcall(function()
        if not ready() then return false end
        local index=manager:CreateParticle(path,PATTACH_WORLDORIGIN,target)
        -- No invented sentinel/range: accept an observed integer ID, including0.
        if type(index)~='number' or index~=index or index==math.huge or index==-math.huge or index%1~=0 then
            error('particle_index_unavailable')
        end
        particle=index
        for _,point in ipairs(points())do
            if not ready() then return false end
            manager:SetParticleControl(particle,point[1],point[2])
        end
        return true
    end)
    local released,releaseReason=true,nil
    if particle~=nil then
        -- Finite native emitter owns expiry. A known index gets one independent
        -- release attempt, even after setup/cancellation, on its original manager.
        released,releaseReason=pcall(function()manager:ReleaseParticleIndex(particle)end)
    end
    if not ran then requestStatus(owner,'enfosJakiroImpactParticleFailure','particle_setup',false,done)
    elseif done==true then requestStatus(owner,'enfosJakiroImpactParticleFailure','particle_setup',true) end
    if not released then requestStatus(owner,'enfosJakiroImpactReleaseFailure','particle_release',false,releaseReason)
    elseif particle~=nil then requestStatus(owner,'enfosJakiroImpactReleaseFailure','particle_release',true) end
    return ran and done==true and released
end
function Visuals.ProjectileTarget(m)
    if not IsServer() or m.closed then return end
    local c,a=m:GetParent(),m:GetAbility()
    if not valid(c) or not valid(a) or not c:IsAlive() or c:IsIllusion() or a:GetLevel()<1 then return end
    if (c.IsSilenced and c:IsSilenced()) or (c.IsDisarmed and c:IsDisarmed()) then return end
    if m.HasPaidRank and m:HasPaidRank()~=true then return end
    local t=a.manual_target or (c.GetAggroTarget and c:GetAggroTarget())
    if not valid(t) or not t:IsAlive() or t:GetTeamNumber()==c:GetTeamNumber() then return end
    if a.manual_target==t or (a:GetAutoCastState() and a.IsFullyCastable and a:IsFullyCastable()) then return t end
end
-- One persistent lease per modifier; unknown native outcomes are not replayed.
local function readyCleanup(m,lease)
    if not lease or lease.state=='retired' or lease.state=='uncertain' or lease.state=='cleaning' then return false end
    lease.cancelled=true
    if m.enfosJakiroReadyLease==lease then m.ready_particle=nil end
    if lease.busy then return false end -- Native allocation/binding must return first.
    if lease.particle==nil then return false end
    lease.state='cleaning'
    local destroyed,destroyReason=pcall(function()lease.manager:DestroyParticle(lease.particle,false)end)
    local released,releaseReason=pcall(function()lease.manager:ReleaseParticleIndex(lease.particle)end)
    requestStatus(m,'enfosJakiroReadyDestroyFailure','ready_destroy',destroyed,destroyReason)
    requestStatus(m,'enfosJakiroReadyReleaseFailure','ready_release',released,releaseReason)
    if destroyed and released then
        pcall(function()Trace:Log('JAKIRO','E','ready_effect_removed')end)
        lease.state='retired'
        if m.enfosJakiroReadyLease==lease then m.enfosJakiroReadyLease=nil end
        return true
    end
    lease.state='uncertain' -- Keep one bounded tombstone; never allocate a replacement.
    return false
end
local function legacyReady(m)
    if not m.enfosJakiroReadyLease and m.ready_particle~=nil then
        -- Old script state has an index but no original-manager ownership proof.
        -- Retain uncertainty instead of creating a second root or guessing cleanup.
        m.enfosJakiroReadyLease={particle=m.ready_particle,state='uncertain',legacy=true}
        m.ready_particle=nil
        requestStatus(m,'enfosJakiroReadyFailure','ready_legacy',false,'ready_legacy_owner_unavailable')
    end
end
function Visuals.Clear(m)
    if not IsServer() then return false end
    legacyReady(m)
    return readyCleanup(m,m.enfosJakiroReadyLease)
end
function Visuals.Update(m)
    if not IsServer() or m.enfosJakiroReadyUpdateToken or m.enfosJakiroReadyStopToken then return false end
    legacyReady(m)
    local prior=m.enfosJakiroReadyLease
    if prior and prior.state~='active' then return false end
    local token={};m.enfosJakiroReadyUpdateToken=token
    local lease
    local ran,done=pcall(function()
        if m.closed then Visuals.Clear(m);return false end
        local c,a=m:GetParent(),m:GetAbility()
        local path,attachment=m:GetReadyEffect()
        local function ready()
            return m.enfosJakiroReadyUpdateToken==token and not m.closed
                and m:GetParent()==c and m:GetAbility()==a and valid(c) and valid(a)
                and c:IsAlive() and not c:IsIllusion() and a:GetLevel()>0
                and a.IsFullyCastable and a:IsFullyCastable()
                and not (c.IsSilenced and c:IsSilenced()) and not (c.IsDisarmed and c:IsDisarmed())
                and (not m.HasPaidRank or m:HasPaidRank()==true)
                and c.ScriptLookupAttachment and c:ScriptLookupAttachment(attachment)>0
                and m.enfosJakiroReadyUpdateToken==token and not m.closed
        end
        if type(path)~='string' or type(attachment)~='string' or not ready() then Visuals.Clear(m);return false end
        if prior then
            if prior.caster==c and prior.ability==a and prior.path==path and prior.attachment==attachment
                and prior.manager==ParticleManager then return true end
            readyCleanup(m,prior)
            if m.enfosJakiroReadyLease or not ready() then return false end
        end
        local origin=c:GetAbsOrigin()
        if not ready() then return false end
        local manager=ParticleManager
        local allocator=manager and manager.CreateParticle
        if type(allocator)~='function' then error('ready_allocator_unavailable') end
        if ParticleManager~=manager or not ready() then return false end
        lease={manager=manager,caster=c,ability=a,path=path,attachment=attachment,state='creating',busy=true}
        m.enfosJakiroReadyLease=lease
        local index=allocator(manager,path,PATTACH_POINT_FOLLOW,c)
        if type(index)~='number' or index~=index or index==math.huge or index==-math.huge or index%1~=0 then
            error('ready_particle_index_unavailable')
        end
        lease.particle=index
        if lease.cancelled or ParticleManager~=manager or not ready() then return false end
        lease.state='binding'
        manager:SetParticleControlEnt(index,0,c,PATTACH_POINT_FOLLOW,attachment,origin,true)
        if lease.cancelled or ParticleManager~=manager or not ready() then return false end
        lease.state='active';m.ready_particle=index
        pcall(function()Trace:Log('JAKIRO','E','ready_effect_created mouth=%s effect=%s',attachment,path)end)
        return true
    end)
    local failureReason=done
    if lease then
        lease.busy=false
        if not ran or done~=true or lease.cancelled then
            done=false
            if lease.particle~=nil then readyCleanup(m,lease)
            else lease.state='uncertain' end -- Allocation was submitted but no handle was observed.
        end
    elseif not ran and prior and m.enfosJakiroReadyLease==prior then readyCleanup(m,prior) end
    if m.enfosJakiroReadyUpdateToken==token then
        if not ran then requestStatus(m,'enfosJakiroReadyFailure','ready_request',false,failureReason)
        elseif done==true then requestStatus(m,'enfosJakiroReadyFailure','ready_request',true) end
        if m.enfosJakiroReadyUpdateToken==token then m.enfosJakiroReadyUpdateToken=nil end
    end
    return ran and done==true
end
function Visuals.Start(m)
    if not IsServer() or m.enfosJakiroReadyStartToken or m.enfosJakiroReadyStopToken then return false end
    local token={};m.enfosJakiroReadyStartToken=token
    local ran,done=pcall(function()
        if m.closed then return false end
        local c=m:GetParent()
        if not valid(c) or not c.ScriptLookupAttachment then return false end
        if not m.visual_polling then
            m.visual_polling=true -- Submitted once; an exception is not a scheduling rejection.
            m:StartIntervalThink(0.1)
        end
        Visuals.Update(m)
        return true
    end)
    if m.enfosJakiroReadyStartToken==token then
        if not ran then requestStatus(m,'enfosJakiroReadyStartFailure','ready_start',false,done)
        elseif done==true then requestStatus(m,'enfosJakiroReadyStartFailure','ready_start',true) end
        if m.enfosJakiroReadyStartToken==token then m.enfosJakiroReadyStartToken=nil end
    end
    return ran and done==true
end
function Visuals.Stop(m)
    if not IsServer() or m.enfosJakiroReadyStopToken then return false end
    local token={};m.enfosJakiroReadyStopToken=token
    if m.visual_polling then
        m.visual_polling=nil
        local stopped,reason=pcall(function()m:StartIntervalThink(-1)end)
        requestStatus(m,'enfosJakiroReadyStopFailure','ready_stop',stopped,reason)
    end
    local done=Visuals.Clear(m) -- Interval failure must not skip known-root cleanup.
    if m.enfosJakiroReadyStopToken==token then m.enfosJakiroReadyStopToken=nil end
    return done
end
return Visuals
