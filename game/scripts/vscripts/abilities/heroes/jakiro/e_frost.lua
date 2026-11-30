-- Linked E component: impact and per-instance bonus damage, never a Frost DoT.
require('abilities/heroes/jakiro/e')
local H = require('abilities/shared/pve_helpers')
local Trace = require('lib/hero_trace')
local Visuals = require('abilities/heroes/jakiro/e_visuals')
local function valid(x) return x and not (x.IsNull and x:IsNull()) end
local function immune(x) return (x.IsDebuffImmune and x:IsDebuffImmune()) or (x.IsMagicImmune and x:IsMagicImmune()) end
local function eligible(c,t)
    return valid(c) and valid(t) and t:IsAlive() and t:GetTeamNumber()~=c:GetTeamNumber()
        and not (t.IsBuilding and t:IsBuilding()) and not immune(t)
end
LinkLuaModifier('modifier_enfos_jakiro_liquid_frost_orb','abilities/heroes/jakiro/e_frost',LUA_MODIFIER_MOTION_NONE)
LinkLuaModifier('modifier_enfos_jakiro_liquid_frost_debuff','abilities/heroes/jakiro/e_frost',LUA_MODIFIER_MOTION_NONE)
enfos_jakiro_liquid_frost=class({})
enfos_jakiro_liquid_frost.GetManaCost=enfos_jakiro_liquid_fire.GetManaCost
enfos_jakiro_liquid_frost.SyncLinkedCooldown=enfos_jakiro_liquid_fire.SyncLinkedCooldown
function enfos_jakiro_liquid_frost:OnSpellStart()
    -- Common admission reserves before cursor queries and enforces Frost's building rule.
    return enfos_jakiro_liquid_fire.OnSpellStart(self)
end
function enfos_jakiro_liquid_frost:GetIntrinsicModifierName() return 'modifier_enfos_jakiro_liquid_frost_orb' end
function enfos_jakiro_liquid_frost:SnapshotImpact()
    return {impact=H.value(self,'impact_damage'),bonus=H.value(self,'bonus_damage'),
        slow=H.value(self,'movement_slow'),duration=H.value(self,'duration')}
end
function enfos_jakiro_liquid_frost:FireAt(t,data)
    if not IsServer() or not valid(self) then return false end
    local c=self:GetCaster()
    if not eligible(c,t) then return false end
    data=data or self:SnapshotImpact()
    local origin=t:GetAbsOrigin()
    local function presentationReady()return valid(self) and eligible(c,t) end
    Visuals.ImpactParticle(self,t,'particles/units/heroes/hero_jakiro/jakiro_base_attack_frost_explosion.vpcf',function()
        -- Smoke children attract to CP1; the finite root also consumes CP3.
        return {{0,origin},{1,origin},{3,origin}}
    end,presentationReady)
    if not presentationReady() then return false end
    Visuals.Sound(self,t,'Hero_Jakiro.LiquidFire',presentationReady)
    if not valid(self) or not eligible(c,t) then return false end
    -- Apply damage before the new debuff; this hit cannot amplify itself.
    H.damage(self,t,data.impact,DAMAGE_TYPE_MAGICAL)
    if not valid(self) or not eligible(c,t) then return false end
    t:AddNewModifier(c,self,'modifier_enfos_jakiro_liquid_frost_debuff',{
        duration=data.duration,slow=data.slow,bonus=data.bonus})
    pcall(function()Trace:Log('JAKIRO','E','frost_impact target=%s impact=%s bonus=%s',Trace:Name(t),tostring(data.impact),tostring(data.bonus))end)
    return true
end
modifier_enfos_jakiro_liquid_frost_orb=class({})
-- Inherit admission before target queries; the common handler also rejects Frost buildings.
-- A distinct modifier keeps both funded-record owners independent.
for _,method in ipairs({'IsHidden','IsPurgable','IsPurgeException','RemoveOnDeath','OnCreated',
    'OnAttack','OnAttackLanded','ForgetRecord','OnAttackFail','OnAttackRecordDestroy','OnDestroy','OnIntervalThink'}) do
    modifier_enfos_jakiro_liquid_frost_orb[method]=modifier_enfos_jakiro_liquid_fire_passive[method]
end
function modifier_enfos_jakiro_liquid_frost_orb:HasPaidRank()
    local pair=require('abilities/heroes/jakiro/e_pair')
    local c,a=self:GetParent(),self:GetAbility()
    local paid,rank=pair.PaidFire(c)
    return valid(a) and pair.MatchesPaidFire(c,paid,rank,a:GetLevel())
end
function modifier_enfos_jakiro_liquid_frost_orb:GetReadyEffect()
    return 'particles/units/heroes/hero_jakiro/jakiro_liquid_ice_ready.vpcf','attach_attack2'
end
function modifier_enfos_jakiro_liquid_frost_orb:DeclareFunctions()
    return {MODIFIER_PROPERTY_PROJECTILE_NAME,MODIFIER_EVENT_ON_ATTACK,MODIFIER_EVENT_ON_ATTACK_LANDED,MODIFIER_EVENT_ON_ATTACK_FAIL,MODIFIER_EVENT_ON_ATTACK_RECORD_DESTROY}
end
function modifier_enfos_jakiro_liquid_frost_orb:GetModifierProjectileName()
    local t=require('abilities/heroes/jakiro/e_visuals').ProjectileTarget(self)
    if t and not (t.IsBuilding and t:IsBuilding()) then
        return 'particles/units/heroes/hero_jakiro/jakiro_liquid_ice_projectile_attack.vpcf'
    end
end
modifier_enfos_jakiro_liquid_frost_debuff=class({})
function modifier_enfos_jakiro_liquid_frost_debuff:IsDebuff() return true end
function modifier_enfos_jakiro_liquid_frost_debuff:IsPurgable() return true end
function modifier_enfos_jakiro_liquid_frost_debuff:GetTexture() return 'jakiro_liquid_ice' end
function modifier_enfos_jakiro_liquid_frost_debuff:GetEffectName() return 'particles/generic_gameplay/generic_slowed_cold.vpcf' end
function modifier_enfos_jakiro_liquid_frost_debuff:GetEffectAttachType() return PATTACH_ABSORIGIN_FOLLOW end
function modifier_enfos_jakiro_liquid_frost_debuff:Read(params)
    self.slow=math.max(0,tonumber(params and params.slow) or 0)
    self.bonus=math.max(0,tonumber(params and params.bonus) or 0)
end
function modifier_enfos_jakiro_liquid_frost_debuff:OnCreated(params)
    if not IsServer() then return end
    self.closed=false;self.proccing=false;self:Read(params);self:SetHasCustomTransmitterData(true)
    Trace:Log('JAKIRO','E','frost_debuff_applied target=%s slow=%s bonus=%s',Trace:Name(self:GetParent()),tostring(self.slow),tostring(self.bonus))
end
function modifier_enfos_jakiro_liquid_frost_debuff:OnRefresh(params)
    if not IsServer() or self.closed then return end
    self:Read(params);self:SendBuffRefreshToClients()
end
function modifier_enfos_jakiro_liquid_frost_debuff:AddCustomTransmitterData() return {slow=self.slow or 0,bonus=self.bonus or 0} end
function modifier_enfos_jakiro_liquid_frost_debuff:HandleCustomTransmitterData(data) self:Read(data) end
function modifier_enfos_jakiro_liquid_frost_debuff:DeclareFunctions()
    return {MODIFIER_PROPERTY_MOVESPEED_BONUS_PERCENTAGE,MODIFIER_PROPERTY_TOOLTIP,MODIFIER_EVENT_ON_TAKEDAMAGE}
end
function modifier_enfos_jakiro_liquid_frost_debuff:GetModifierMoveSpeedBonus_Percentage()
    local t,c,a=self:GetParent(),self:GetCaster(),self:GetAbility()
    return not self.closed and valid(c) and valid(a) and valid(t) and t:IsAlive() and not immune(t) and -(self.slow or 0) or 0
end
function modifier_enfos_jakiro_liquid_frost_debuff:OnTooltip() return self.bonus or 0 end
local function finite(n)return type(n)=='number' and n==n and n>-math.huge and n<math.huge end
local function bonusFailure(m,reason)
    local known,text=pcall(tostring,reason)
    text=known and text:sub(1,512) or 'unprintable_error'
    local first=m.enfosFrostBonusFailure==nil
    m.enfosFrostBonusFailure=text
    if first then pcall(function()require('lib/log'):Warn('hero_ability','jakiro_frost_bonus_pending reason=%s',text)end) end
end
function modifier_enfos_jakiro_liquid_frost_debuff:OnTakeDamage(keys)
    if not IsServer() or self.closed or self.proccing or self.enfosFrostBonusToken or type(keys)~='table' then return end
    local token={};self.enfosFrostBonusToken=token;self.proccing=true
    local ran,completed=pcall(function()
        local unit,attacker,inflictor,received,flags=keys.unit,keys.attacker,keys.inflictor,keys.damage,keys.damage_flags or 0
        local bonus=self.bonus
        if not finite(received) or received<=0 or not finite(bonus) or bonus<=0
            or not finite(flags) or flags%1~=0 then return false end
        local c,a,t=self:GetCaster(),self:GetAbility(),self:GetParent()
        if unit~=t or attacker~=c or inflictor==a or bit.band(flags,DOTA_DAMAGE_FLAG_REFLECTION)~=0 then return false end
        local function same()
            return self.enfosFrostBonusToken==token and not self.closed
                and self:GetCaster()==c and self:GetAbility()==a and self:GetParent()==t and self.bonus==bonus
                and keys.unit==unit and keys.attacker==attacker and keys.inflictor==inflictor
                and keys.damage==received and (keys.damage_flags or 0)==flags
                and self.enfosFrostBonusToken==token and not self.closed
        end
        if not same() or not valid(a) or not eligible(c,t) or a:GetCaster()~=c or not same() then return false end
        -- Existing debuff, not a new orb: use its captured caster/bonus even after
        -- paid E loss or caster death. No helper re-query may adopt another source.
        local actual=ApplyDamage({victim=t,attacker=c,ability=a,damage=bonus,
            damage_type=DAMAGE_TYPE_MAGICAL,damage_flags=0}) or 0
        pcall(function()Trace:Log('JAKIRO','E','frost_bonus target=%s requested=%s actual=%s',
            Trace:Name(t),tostring(bonus),tostring(actual))end)
        return true
    end)
    if self.enfosFrostBonusToken==token then
        if not ran then bonusFailure(self,completed)
        elseif completed==true then self.enfosFrostBonusFailure=nil end
        -- Diagnostics and native calls may reenter; retire only this operation.
        if self.enfosFrostBonusToken==token then self.enfosFrostBonusToken=nil;self.proccing=false end
    end
end
function modifier_enfos_jakiro_liquid_frost_debuff:OnDestroy()
    if not IsServer() or self.closed then return end
    self.closed=true
    Trace:Log('JAKIRO','E','frost_debuff_removed target=%s',Trace:Name(self:GetParent()))
end
