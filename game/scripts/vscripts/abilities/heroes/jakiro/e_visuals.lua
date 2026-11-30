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
        if first then require('lib/log'):Warn('hero_ability','jakiro_impact_visual_pending component=%s reason=%s',component,text) end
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
function Visuals.Clear(m)
    if not IsServer() then return end
    local p=m.ready_particle
    m.ready_particle=nil -- Detach before particle callbacks; teardown is idempotent.
    if p~=nil then
        ParticleManager:DestroyParticle(p,false)
        ParticleManager:ReleaseParticleIndex(p)
        Trace:Log('JAKIRO','E','ready_effect_removed')
    end
end
function Visuals.Update(m)
    if not IsServer() then return end
    local c,a=m:GetParent(),m:GetAbility()
    local ready=not m.closed and valid(c) and valid(a) and c:IsAlive() and not c:IsIllusion()
        and a:GetLevel()>0 and a.IsFullyCastable and a:IsFullyCastable()
        and not (c.IsSilenced and c:IsSilenced()) and not (c.IsDisarmed and c:IsDisarmed())
    if ready and m.HasPaidRank then ready=m:HasPaidRank()==true end
    local path,attachment=m:GetReadyEffect()
    if not ready or not c.ScriptLookupAttachment or c:ScriptLookupAttachment(attachment)<=0 then
        Visuals.Clear(m);return
    end
    if m.ready_particle~=nil then return end
    local origin=c:GetAbsOrigin()
    local p=ParticleManager:CreateParticle(path,PATTACH_POINT_FOLLOW,c)
    m.ready_particle=p
    if m.closed or not valid(c) or not valid(a) then Visuals.Clear(m);return end
    ParticleManager:SetParticleControlEnt(p,0,c,PATTACH_POINT_FOLLOW,attachment,origin,true)
    if m.closed or not valid(c) or not valid(a) then Visuals.Clear(m) end
    if m.ready_particle~=nil then Trace:Log('JAKIRO','E','ready_effect_created mouth=%s effect=%s',attachment,path) end
end
function Visuals.Start(m)
    if not IsServer() then return end
    local c=m:GetParent()
    if not valid(c) or not c.ScriptLookupAttachment then return end
    m.visual_polling=true
    m:StartIntervalThink(0.1)
    Visuals.Update(m)
end
function Visuals.Stop(m)
    if not IsServer() then return end
    if m.visual_polling then m.visual_polling=nil;m:StartIntervalThink(-1) end
    Visuals.Clear(m)
end
return Visuals
