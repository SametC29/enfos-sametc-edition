-- Jakiro E: impact-snapshotted periodic Liquid Fire, with ordinary resource rules.
local Helpers = require('abilities/shared/pve_helpers')
local value, get_int, damage = Helpers.value, Helpers.get_int, Helpers.damage
local HeroTrace = require('lib/hero_trace')
local Validation = require('lib/validation')
local Pair = require('abilities/heroes/jakiro/e_pair')
local Visuals = require('abilities/heroes/jakiro/e_visuals')
LinkLuaModifier('modifier_enfos_jakiro_liquid_fire_slow', 'abilities/heroes/jakiro/e', LUA_MODIFIER_MOTION_NONE)
LinkLuaModifier('modifier_enfos_jakiro_liquid_fire_passive', 'abilities/heroes/jakiro/e', LUA_MODIFIER_MOTION_NONE)
local function valid(entity) return entity and not (entity.IsNull and entity:IsNull()) end
local function enemy(c,target) return valid(c) and valid(target) and target:GetTeamNumber()~=c:GetTeamNumber() end
local function positive(a,key,fallback) local n=value(a,key);return n>0 and n or fallback end
local function immune(target) return (target.IsDebuffImmune and target:IsDebuffImmune()) or (target.IsMagicImmune and target:IsMagicImmune()) end

-- New launch authority is separate from already-funded projectile/DoT lifetime.
local fireId,frostId='enfos_jakiro_liquid_fire','enfos_jakiro_liquid_frost'
local function launchValid(x)
    return (type(x)=='table' or type(x)=='userdata') and type(x.IsNull)=='function' and x:IsNull()==false
end
local function learnedRank(rank)
    return type(rank)=='number' and rank>0 and rank==rank and rank<math.huge and rank%1==0
end
local function launchReady(a,c,target,id,rank,players,rules,cursor,paid,paidRank)
    if PlayerResource~=players or GameRules~=rules
        or not Validation.CanMutateMatch(require('boons/boon_manager'):StopIfFinished())
        or Validation.SelectedHero(nil,c,players,true)~=c or c:GetUnitName()~='npc_dota_hero_jakiro'
        or not launchValid(a) or not launchValid(target) or target:IsAlive()~=true then return false end
    if (id~=fireId and id~=frostId) or not learnedRank(rank) or a:GetCaster()~=c
        or a:GetAbilityName()~=id or c:FindAbilityByName(id)~=a or a:GetLevel()~=rank then return false end
    if id==frostId and not Pair.MatchesPaidFire(c,paid,paidRank,rank) then return false end
    local team=target:GetTeamNumber()
    if type(team)~='number' or team~=team or team%1~=0 or team==c:GetTeamNumber()
        or c:IsSilenced()~=false or c:IsDisarmed()~=false then return false end
    if id==frostId and (type(target.IsBuilding)~='function' or target:IsBuilding()~=false) then return false end
    if cursor and a:GetCursorTarget()~=target then return false end
    return PlayerResource==players and GameRules==rules and launchValid(a) and launchValid(c)
        and launchValid(target) and Validation.CanMutateMatch(require('boons/boon_manager'):StopIfFinished())
end
local function snapshotReady(data,id)
    if type(data)~='table' then return false end
    local keys=id==fireId and {'radius','total','slow','duration','tick','building_pct'} or {'impact','bonus','slow','duration'}
    for _,key in ipairs(keys)do
        local n=data[key]
        if type(n)~='number' or n~=n or n==math.huge or n==-math.huge then return false end
    end
    return data.duration>0 and (id~=fireId or data.tick>0)
end
local function orbFailure(owner,key,reason)
    local converted,text=pcall(tostring,reason)
    text=converted and text:sub(1,512) or 'unprintable_error'
    if not owner[key] then pcall(function()require('lib/log'):Warn('hero_ability','jakiro_orb_pending component=%s reason=%s',key,text)end) end
    owner[key]=text
end

enfos_jakiro_liquid_fire=class({})
function enfos_jakiro_liquid_fire:OnUpgrade()
    require('abilities/heroes/jakiro/e_pair').Reconcile(self:GetCaster())
end
function enfos_jakiro_liquid_fire:SyncLinkedCooldown(admit)
    return require('abilities/heroes/jakiro/e_pair').MirrorCooldown(self,admit)
end
function enfos_jakiro_liquid_fire:GetManaCost(level)
    if require('heroes/aghanim_manager'):HasShard(self:GetCaster()) then return 0 end
    return self.BaseClass.GetManaCost(self,level)
end
function enfos_jakiro_liquid_fire:GetIntrinsicModifierName() return 'modifier_enfos_jakiro_liquid_fire_passive' end
function enfos_jakiro_liquid_fire:OnSpellStart()
    if self.enfosJakiroManualLaunch then return end
    local token,players,rules={},PlayerResource,GameRules
    self.enfosJakiroManualLaunch=token
    self.manual_target=nil
    local ran,result=pcall(function()
        if not IsServer() or not launchValid(self) then return false end
        local c=self:GetCaster()
        if self.enfosJakiroManualLaunch~=token or not launchValid(self) or not launchValid(c) then return false end
        local target=self:GetCursorTarget()
        if self.enfosJakiroManualLaunch~=token or not launchValid(self) then return false end
        local id,rank=self:GetAbilityName(),self:GetLevel()
        local paid,paidRank
        if id==frostId then paid,paidRank=Pair.PaidFire(c) end
        token.caster,token.target,token.phase=c,target,'preparing'
        local function admitted()
            return self.enfosJakiroManualLaunch==token
                and launchReady(self,c,target,id,rank,players,rules,true,paid,paidRank) and self.enfosJakiroManualLaunch==token
        end
        if not admitted() or self:SyncLinkedCooldown(admitted)~=true or not admitted() then return false end
        -- Native already funded this cast. Only its synchronous attack may claim
        -- the receipt; no second UseResources, guessed refund or automatic retry.
        token.phase='dispatching';self.manual_target=target
        c:PerformAttack(target,true,true,false,false,true,false,false)
        local unclaimed=token.phase~='claimed'
        pcall(HeroTrace.Log,HeroTrace,'JAKIRO','E',unclaimed and 'manual_cancelled reason=missing_attack_record' or 'manual_attack_launched')
        return true
    end)
    if self.enfosJakiroManualLaunch==token then
        token.phase='retired';self.manual_target=nil;self.enfosJakiroManualLaunch=nil
        if not ran then orbFailure(self,'enfosJakiroManualFailure',result)
        elseif result==true then self.enfosJakiroManualFailure=nil end
    end
end
function enfos_jakiro_liquid_fire:SnapshotImpact()
    local c=self:GetCaster()
    return {radius=value(self,'radius'),total=value(self,'bonus_damage')+get_int(c)*0.3,slow=value(self,'slow_as'),
        duration=positive(self,'duration',5),tick=positive(self,'tick_rate',0.5),building_pct=positive(self,'building_dmg_pct',75)}
end
function enfos_jakiro_liquid_fire:FireAt(target,snapshot)
    if not IsServer() or not valid(self) then return false end
    local c=self:GetCaster()
    if not enemy(c,target) then return false end
    -- An attack can kill its target before OnAttackLanded. Keep its valid corpse
    -- position for the area impact; do not invent a lethal-hit exclusion.
    local origin=target:GetAbsOrigin()
    local data=snapshot or self:SnapshotImpact()
    local radius,total,slow=data.radius,data.total,data.slow
    local duration,tick,building_pct=data.duration,data.tick,data.building_pct
    local function presentationReady()return valid(self) and enemy(c,target) end
    Visuals.Sound(self,target,'Hero_Jakiro.LiquidFire',presentationReady)
    if not presentationReady() then return false end
    -- Match the saved damage origin; native RingWave needs CP1 radius/speed.
    Visuals.ImpactParticle(self,target,'particles/units/heroes/hero_jakiro/jakiro_liquid_fire_explosion.vpcf',function()
        return {{0,origin},{1,Vector(radius,radius,radius)}}
    end,presentationReady)
    if not valid(self) or not valid(c) then return false end
    local targets=FindUnitsInRadius(c:GetTeamNumber(),origin,nil,radius,DOTA_UNIT_TARGET_TEAM_ENEMY,
        DOTA_UNIT_TARGET_HERO+DOTA_UNIT_TARGET_BASIC+DOTA_UNIT_TARGET_BUILDING,DOTA_UNIT_TARGET_FLAG_NONE,FIND_ANY_ORDER,false)
    for _,u in ipairs(targets) do
        if not valid(self) or not valid(c) then break end
        if enemy(c,u) and u:IsAlive() and not immune(u) then
            local dps=total/duration
            if u.IsBuilding and u:IsBuilding() then dps=dps*building_pct/100 end
            u:AddNewModifier(c,self,'modifier_enfos_jakiro_liquid_fire_slow',{
                duration=duration,slow_as=slow,dps=dps,tick_rate=tick})
            pcall(function()HeroTrace:Log('JAKIRO','E','impact target=%s burn_dps=%s duration=%s attack_slow=%s',
                HeroTrace:Name(u),tostring(dps),tostring(duration),tostring(slow))end)
        end
    end
    return true
end

modifier_enfos_jakiro_liquid_fire_slow=class({})
function modifier_enfos_jakiro_liquid_fire_slow:IsDebuff() return true end
function modifier_enfos_jakiro_liquid_fire_slow:IsPurgable() return true end
function modifier_enfos_jakiro_liquid_fire_slow:GetTexture() return 'jakiro_liquid_fire' end
function modifier_enfos_jakiro_liquid_fire_slow:GetEffectName() return 'particles/units/heroes/hero_jakiro/jakiro_liquid_fire_debuff.vpcf' end
function modifier_enfos_jakiro_liquid_fire_slow:GetEffectAttachType() return PATTACH_ABSORIGIN_FOLLOW end
function modifier_enfos_jakiro_liquid_fire_slow:ReadApplication(params)
    local a=self:GetAbility()
    local slow=tonumber(params and params.slow_as)
    if slow==nil then slow=valid(a) and value(a,'slow_as') or 0 end
    self.slow=math.max(0,slow)
    self.dps=math.max(0,tonumber(params and params.dps) or 0)
    self.last_elapsed=self:GetElapsedTime()
    self.elapsed_limit=self.last_elapsed+(self.GetRemainingTime and math.max(0,self:GetRemainingTime()) or tonumber(params and params.duration) or 5)
    self.tick=math.max(0.1,tonumber(params and params.tick_rate) or 0.5)
end
function modifier_enfos_jakiro_liquid_fire_slow:DealThrough(elapsed)
    local stop=math.min(elapsed,self.elapsed_limit or elapsed)
    local slice=math.max(0,stop-(self.last_elapsed or stop))
    self.last_elapsed=stop -- Advance before callbacks; no recursive or immunity catch-up payout.
    local p,c,a=self:GetParent(),self:GetCaster(),self:GetAbility()
    if slice<=0 or not enemy(c,p) or not valid(a) or not p:IsAlive() or immune(p) then return end
    local requested=self.dps*slice
    local actual=damage(a,p,requested,DAMAGE_TYPE_MAGICAL) or 0
    self.requested_total=(self.requested_total or 0)+requested
    self.actual_total=(self.actual_total or 0)+actual
end
function modifier_enfos_jakiro_liquid_fire_slow:OnCreated(params)
    if not IsServer() then return end
    self.closed=false;self.requested_total=0;self.actual_total=0
    self:ReadApplication(params);self:SetHasCustomTransmitterData(true)
    self:StartIntervalThink(self.tick)
    HeroTrace:Log('JAKIRO','E','burn_applied target=%s attack_slow=%s dps=%s',HeroTrace:Name(self:GetParent()),tostring(self.slow),tostring(self.dps))
end
function modifier_enfos_jakiro_liquid_fire_slow:OnRefresh(params)
    if not IsServer() or self.closed then return end
    self:DealThrough(self:GetElapsedTime())
    if self.closed then return end
    local c,a,p=self:GetCaster(),self:GetAbility(),self:GetParent()
    if not valid(c) or not valid(a) or not valid(p) or not p:IsAlive() then self:Destroy();return end
    self:ReadApplication(params);self:StartIntervalThink(self.tick);self:SendBuffRefreshToClients()
    HeroTrace:Log('JAKIRO','E','burn_refreshed target=%s attack_slow=%s dps=%s',HeroTrace:Name(p),tostring(self.slow),tostring(self.dps))
end
function modifier_enfos_jakiro_liquid_fire_slow:OnIntervalThink()
    if not IsServer() or self.closed then return end
    local c,a,p=self:GetCaster(),self:GetAbility(),self:GetParent()
    if not valid(c) or not valid(a) or not valid(p) or not p:IsAlive() then self:Destroy();return end
    self:DealThrough(self:GetElapsedTime())
end
function modifier_enfos_jakiro_liquid_fire_slow:AddCustomTransmitterData() return {slow=self.slow or 0,dps=self.dps or 0} end
function modifier_enfos_jakiro_liquid_fire_slow:HandleCustomTransmitterData(data)
    self.slow=tonumber(data and data.slow) or 0;self.dps=tonumber(data and data.dps) or 0
end
function modifier_enfos_jakiro_liquid_fire_slow:DeclareFunctions() return {MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT,MODIFIER_PROPERTY_TOOLTIP,MODIFIER_PROPERTY_TOOLTIP2} end
function modifier_enfos_jakiro_liquid_fire_slow:GetModifierAttackSpeedBonus_Constant()
    local p=self:GetParent();return valid(p) and not immune(p) and -(self.slow or 0) or 0
end
function modifier_enfos_jakiro_liquid_fire_slow:OnTooltip() return self.slow or 0 end
function modifier_enfos_jakiro_liquid_fire_slow:OnTooltip2() return self.dps or 0 end
function modifier_enfos_jakiro_liquid_fire_slow:OnDestroy()
    if not IsServer() or self.closed then return end
    self.closed=true;self:StartIntervalThink(-1)
    -- Early dispel/death cancels remaining damage; expiry settles the final partial interval.
    if self.GetRemainingTime and self:GetRemainingTime()<=0 then self:DealThrough(self:GetElapsedTime()) end
    HeroTrace:Log('JAKIRO','E','burn_removed target=%s requested_total=%s actual_total=%s',
        HeroTrace:Name(self:GetParent()),tostring(self.requested_total or 0),tostring(self.actual_total or 0))
end

modifier_enfos_jakiro_liquid_fire_passive=class({})
function modifier_enfos_jakiro_liquid_fire_passive:IsHidden() return true end
function modifier_enfos_jakiro_liquid_fire_passive:IsPurgable() return false end
function modifier_enfos_jakiro_liquid_fire_passive:IsPurgeException() return false end
function modifier_enfos_jakiro_liquid_fire_passive:RemoveOnDeath() return false end
function modifier_enfos_jakiro_liquid_fire_passive:OnCreated()
    if not IsServer() then return end
    self.records={};self.closed=false;self.proccing=false
    require('abilities/heroes/jakiro/e_visuals').Start(self)
end
function modifier_enfos_jakiro_liquid_fire_passive:GetReadyEffect()
    return 'particles/units/heroes/hero_jakiro/jakiro_liquid_fire_ready.vpcf','attach_attack1'
end
function modifier_enfos_jakiro_liquid_fire_passive:OnIntervalThink()
    require('abilities/heroes/jakiro/e_visuals').Update(self)
end
function modifier_enfos_jakiro_liquid_fire_passive:DeclareFunctions()
    return {MODIFIER_PROPERTY_PROJECTILE_NAME,MODIFIER_EVENT_ON_ATTACK,MODIFIER_EVENT_ON_ATTACK_LANDED,MODIFIER_EVENT_ON_ATTACK_FAIL,MODIFIER_EVENT_ON_ATTACK_RECORD_DESTROY}
end
function modifier_enfos_jakiro_liquid_fire_passive:GetModifierProjectileName()
    -- This engine getter has no attack-record argument. Query eligibility only;
    -- never fund an attack or carry a stale visual override between flights.
    if require('abilities/heroes/jakiro/e_visuals').ProjectileTarget(self) then
        return 'particles/units/heroes/hero_jakiro/jakiro_base_attack_fire.vpcf'
    end
end
function modifier_enfos_jakiro_liquid_fire_passive:OnAttack(params)
    if self.closed or self.proccing or self.enfosJakiroOrbEntryToken or type(params)~='table'
        or params.record==nil or params.record~=params.record then return end
    local token,records,players,rules={},self.records,PlayerResource,GameRules
    if records==nil then records={};self.records=records end
    if type(records)~='table' then return end
    local record,target,attacker=params.record,params.target,params.attacker
    self.enfosJakiroOrbEntryToken=token;self.proccing=true
    local c,a,entry,manual
    local function owned()
        return self.enfosJakiroOrbEntryToken==token and PlayerResource==players and GameRules==rules
            and not self.closed and self.records==records
            and params.record==record and params.target==target and params.attacker==attacker
    end
    local ran,result=pcall(function()
        if not IsServer() or not owned() then return false end
        c=self:GetParent()
        if not owned() or not launchValid(c) then return false end
        a=self:GetAbility()
        if not owned() or not launchValid(a) or attacker~=c then return false end
        local id,rank=a:GetAbilityName(),a:GetLevel()
        local paid,paidRank
        if id==frostId then paid,paidRank=Pair.PaidFire(c) end
        local function admitted()
            return owned() and self:GetParent()==c and self:GetAbility()==a
                and launchReady(a,c,target,id,rank,players,rules,false,paid,paidRank) and owned()
        end
        if not admitted() or records[record] then return false end
        manual=a.enfosJakiroManualLaunch
        local function hasManualGrant()
            return type(manual)=='table' and a.enfosJakiroManualLaunch==manual
                and manual.phase=='dispatching' and manual.caster==c and manual.target==target and a.manual_target==target
        end
        local manualGrant=hasManualGrant()
        if not manualGrant and (a:GetAutoCastState()~=true or a:IsFullyCastable()~=true) then return false end
        entry={target=target,funding='preparing'};records[record]=entry
        entry.snapshot=a:SnapshotImpact()
        if not snapshotReady(entry.snapshot,id) then error('orb_snapshot_unavailable') end
        if not admitted() or records[record]~=entry then return false end
        if manualGrant then
            if not hasManualGrant() then return false end
            manual.phase='claimed';a.manual_target=nil;entry.funding='funded'
        else
            if a:GetAutoCastState()~=true or a:IsFullyCastable()~=true or not admitted() then return false end
            entry.funding='submitting'
            local submitted,reason=pcall(a.UseResources,a,true,false,false,true)
            if not submitted then
                entry.funding='uncertain'
                orbFailure(self,'enfosJakiroFundingFailure',reason)
                return false -- Hold until the engine terminal event; never debit this record twice.
            end
            entry.funding='funded'
            if not owned() or records[record]~=entry then return false end
            -- Already paid/launched: linkage failure cannot charge again or erase
            -- a known funded flight. The existing periodic pair reconciliation retries it.
            if launchValid(a) and a.SyncLinkedCooldown then
                local linked,ready=pcall(a.SyncLinkedCooldown,a)
                if not linked then orbFailure(self,'enfosJakiroLinkFailure',ready)
                elseif ready==true then self.enfosJakiroLinkFailure=nil end
            end
            self.enfosJakiroFundingFailure=nil
        end
        if not owned() or records[record]~=entry then return false end
        pcall(function()HeroTrace:Log('JAKIRO','E','orb_launched record=%s funding=%s target=%s',tostring(record),manualGrant and 'manual_engine' or 'autocast_resources',HeroTrace:Name(target))end)
        return true
    end)
    if records[record]==entry and entry and entry.funding=='preparing' then records[record]=nil end
    if self.enfosJakiroOrbEntryToken==token then
        self.enfosJakiroOrbEntryToken=nil;self.proccing=false
        if not ran then
            if entry and entry.funding=='submitting' then entry.funding='uncertain' end
            orbFailure(self,'enfosJakiroOrbEntryFailure',result)
        elseif result==true then self.enfosJakiroOrbEntryFailure=nil end
    end
    if ran and result==true and entry and entry.landed and self.records==records and records[record]==entry then
        self:OnAttackLanded({attacker=c,target=target,record=record})
    end
end
function modifier_enfos_jakiro_liquid_fire_passive:OnAttackLanded(params)
    if not IsServer() or self.closed or not params or params.record==nil then return end
    local c,a=self:GetParent(),self:GetAbility()
    if not valid(c) or params.attacker~=c then return end
    local entry=self.records and self.records[params.record]
    if not entry or entry.target~=params.target then return end
    if entry.funding=='submitting' then entry.landed=true;return end
    if entry.funding~='funded' then return end
    self.records[params.record]=nil -- Before callbacks: one impact at most for this funded record.
    if not valid(a) or not enemy(c,params.target) then return end
    a:FireAt(params.target,entry.snapshot)
end
function modifier_enfos_jakiro_liquid_fire_passive:ForgetRecord(params,reason)
    if not IsServer() or not params or params.record==nil or params.attacker~=self:GetParent() then return end
    if self.records and self.records[params.record] then
        self.records[params.record]=nil
        HeroTrace:Log('JAKIRO','E','orb_cancelled record=%s reason=%s',tostring(params.record),reason)
    end
end
function modifier_enfos_jakiro_liquid_fire_passive:OnAttackFail(params) self:ForgetRecord(params,'attack_failed') end
function modifier_enfos_jakiro_liquid_fire_passive:OnAttackRecordDestroy(params) self:ForgetRecord(params,'record_destroyed') end
function modifier_enfos_jakiro_liquid_fire_passive:OnDestroy()
    if not IsServer() then return end
    self.closed=true;self.records={}
    require('abilities/heroes/jakiro/e_visuals').Stop(self)
    HeroTrace:Log('JAKIRO','E','orb_owner_removed')
end
