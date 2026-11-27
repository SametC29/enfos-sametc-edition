-- Explicit Tools-only match mode; uses existing progression/upgrade/Boss services.
local Room={enabled=false,rooms={},lastAction={},selection={}}
local Log=require('lib/log')
local Validation=require('lib/validation')
Room.INITIALIZATION_VERSION='tools-room-initialization-2026-11-27-1'
Room.SWITCH_VERSION='tools-room-switch-2026-11-27-1'
function Room:IsEnabled() return self.enabled and IsInToolsMode() and GetMapName()=='enfos_test' end
function Room:PublishValue(tableName,key,value)
    self.pendingPublications=self.pendingPublications or {}
    local channel=tableName..'/'..key
    local previous=self.pendingPublications[channel]
    local record={tableName=tableName,key=key,value=value,warned=previous and previous.warned}
    self.pendingPublications[channel]=record
    local ok,result=false,'net-table API unavailable'
    if CustomNetTables and CustomNetTables.SetTableValue then
        ok,result=pcall(CustomNetTables.SetTableValue,CustomNetTables,tableName,key,value)
    end
    if self.pendingPublications[channel]~=record then return self.pendingPublications[channel]==nil end
    if ok and result~=false then self.pendingPublications[channel]=nil;return true end
    if not record.warned then
        record.warned=true
        pcall(function()Log:Warn('hero_test','publication_pending channel=%s error=%s',channel,tostring(result):sub(1,512))end)
    end
    return false
end
function Room:RetryPublications()
    for _,record in pairs(self.pendingPublications or {}) do self:PublishValue(record.tableName,record.key,record.value) end
    return next(self.pendingPublications or {})==nil
end
function Room:Publish()
    return self:PublishValue('game_setup','hero_test_room',{enabled=self:IsEnabled(),available=IsInToolsMode()})
end
function Room:RegisterListeners()
    for _,input in ipairs({{'enfos_test_room_action','Action','actionListener'},{'enfos_test_room_pick','Pick','pickListener'}}) do
        local name,method,field=input[1],input[2],input[3]
        if self[field]==nil then
            local token=field..'Session';local session={};self[token]=session
            local ok,id=pcall(function()
                return CustomGameEventManager:RegisterListener(name,function(_,event)
                    if self[token]==session then self[method](self,event) end
                end)
            end)
            if not ok or id==false then
                if self[token]==session then self[token]=nil end
                error(ok and ('Listener rejected: '..name) or id)
            end
            self[field]=id or true
        end
    end
end
local function initialize(self)
    self.rooms=self.rooms or {};self.lastAction=self.lastAction or {};self.selection=self.selection or {}
    self.pendingPublications=self.pendingPublications or {}
    if self.enabled==nil then self.enabled=false end
    self:RegisterListeners()
    if IsInToolsMode() and GetMapName()=='enfos_test' then self:Enable() else self:Publish() end
end
function Room:Init()
    if self.initializing then return false end
    self.initializing=true
    local ok,err=pcall(initialize,self)
    self.initializing=nil
    if not ok then error(err) end
    return true
end
function Room:PublishSelection(id)
    if not Validation.PlayerID(id) then return false end
    local s=self.selection[id]
    return self:PublishValue('hero_test_room','player_'..id,{open=s and s.open or false,pending=s and s.pending or false})
end
local function switchAllowed(self)
    return self:IsEnabled() and not (DOTA_GAMERULES_STATE_POST_GAME
        and GameRules:State_Get()>=DOTA_GAMERULES_STATE_POST_GAME)
end
local function ownsSwitch(self,id,request)
    local selection=request.selection
    return not request.finished and selection and self.selection[id]==selection and selection.switchRequest==request
end
local function switchWarning(request,id,reason)
    if request.warned then return end
    request.warned=true
    pcall(function()Log:Warn('hero_test','hero_switch_pending_or_failed player=%d target=%s error=%s',id,request.name,tostring(reason):sub(1,512))end)
end
local function publishSwitch(self,id,selection)
    -- The request's slot/hero was validated before reservation. Settlement must
    -- still publish its authoritative flags if that player has since vanished.
    self:PublishValue('hero_test_room','player_'..id,{open=selection.open or false,pending=selection.pending or false})
end
local function finishSwitch(self,id,request,success,close)
    local owns=ownsSwitch(self,id,request);local selection=request.selection
    if request.finished then return end
    request.finished,request.succeeded=true,success
    if owns then
        selection.switchRequest=nil;selection.pending=false
        if success or close then selection.open=false end
    end
    -- Native precache may retain its callback. Release captured actor/table refs.
    request.selection,request.state,request.hero=nil,nil,nil
    request.pointOwner,request.pointTable,request.pointMarker=nil,nil,nil
    if owns then publishSwitch(self,id,selection) end
    if success then pcall(Log.Info,Log,'hero_test','hero_switched player=%d hero=%s',id,request.name) end
end
local function validReplacement(unit,id,request)
    local ok,valid=pcall(function()
        return unit and unit~=request.hero and not unit:IsNull() and unit:IsRealHero() and not unit:IsIllusion()
            and unit:GetPlayerID()==id and unit:GetUnitName()==request.name
            and (unit:GetTeamNumber()==2 or unit:GetTeamNumber()==3)
    end)
    return ok and valid
end
function Room:ReconcileSwitch(id)
    local selection=self.selection[id];local request=selection and selection.switchRequest
    if not request or not ownsSwitch(self,id,request) or not request.awaitingOutcome or request.reconciling then return end
    if self.rooms[id]~=request.state then finishSwitch(self,id,request,false,true);return end
    request.reconciling=true
    local ok,current,outcome=pcall(function()
        local h=self:Hero(id)
        if not h then return nil end
        return h,h==request.hero and 'original' or (h:GetUnitName()==request.name and 'accepted' or 'superseded')
    end)
    request.reconciling=nil
    if not ownsSwitch(self,id,request) then return end
    if self.rooms[id]~=request.state then finishSwitch(self,id,request,false,true);return end
    if not ok or not current then
        switchWarning(request,id,ok and 'native replacement outcome unavailable' or current)
        return false -- No blind replay or invented timeout while native state is unknown.
    end
    if outcome=='original' then
        local owner,points=request.pointOwner,request.pointTable
        if points and GameRules.EnfosSametC==owner and owner.initializedHeroAbilityPoints==points and points[id]==nil then
            points[id]=request.pointMarker
        end
        switchWarning(request,id,'native replacement did not replace the selected hero')
        finishSwitch(self,id,request,false,false)
    else
        finishSwitch(self,id,request,outcome=='accepted',true)
    end
    return true
end
function Room:Pick(event)
    if not switchAllowed(self) or not event then return false end
    local id,name=event.PlayerID,event.hero_name
    local state=self.rooms[id]
    local selection=self.selection[id]
    if not selection or not selection.open or selection.pending or type(name)~='string' then return false end
    local hero=self:Hero(id)
    if not hero or not state or state.hero~=hero or name==hero:GetUnitName() then return false end
    local listed=false
    for _,entry in ipairs(require('heroes/roster')) do
        if entry.id==name then listed=true;break end
    end
    if not listed then return false end
    local request={selection=selection,state=state,hero=hero,name=name}
    selection.pending=true;selection.switchRequest=request;publishSwitch(self,id,selection)
    local function ready()
        if request.callbackEntered or request.finished then return end
        request.callbackEntered=true -- Reserve before any native call/reentrant event.
        local ran,err=pcall(function()
            if not ownsSwitch(self,id,request) or not switchAllowed(self) or self.rooms[id]~=request.state
                or self:Hero(id)~=request.hero then finishSwitch(self,id,request,false,true);return end
            if not PlayerResource.ReplaceHeroWith then
                switchWarning(request,id,'native replacement API unavailable');finishSwitch(self,id,request,false,false);return
            end
            local owner=GameRules.EnfosSametC
            local points=owner and owner.initializedHeroAbilityPoints
            request.pointOwner,request.pointTable=owner,points
            if points then request.pointMarker=points[id];points[id]=nil end
            request.mutationAttempted=true
            local replaced,result=pcall(PlayerResource.ReplaceHeroWith,PlayerResource,id,request.name,0,0)
            if not ownsSwitch(self,id,request) then finishSwitch(self,id,request,false,true);return end
            if replaced and validReplacement(result,id,request) then finishSwitch(self,id,request,true,true);return end
            request.awaitingOutcome=true
            if not replaced then switchWarning(request,id,result) end
            self:ReconcileSwitch(id)
        end)
        if not ran then
            switchWarning(request,id,err)
            if request.mutationAttempted and ownsSwitch(self,id,request) then request.awaitingOutcome=true
            else finishSwitch(self,id,request,false,false) end
        end
    end
    if not ownsSwitch(self,id,request) then finishSwitch(self,id,request,false,true);return false end
    local submitted,err=pcall(PrecacheUnitByNameAsync,name,ready,id)
    if not submitted then
        switchWarning(request,id,err)
        if not request.callbackEntered then finishSwitch(self,id,request,false,false) end
    end
    return submitted or request.succeeded==true
end
function Room:Plan()
    local waves=require('waves/wave_definitions')
    local reward=waves:GetWave(5).boss_name
    return require('waves/native_roster').Get(1).unit,waves.BOSS_HEROES[reward],reward
end
function Room:Enable()
    if not IsInToolsMode() or GetMapName()~='enfos_test' then return false end
    self:RegisterListeners()
    if not self.plan then
        local creep,boss=self:Plan()
        self.plan={{unit_name=creep},{unit_name=boss}}
    end
    self.resources=self.resources or require('bosses/resource_gate').New()
    self.resources:RequestPlan(self.plan)
    self.enabled=true;self:Publish();return true
end
function Room:Hero(id)
    if not Validation.PlayerID(id) then return end
    local h=PlayerResource:GetSelectedHeroEntity(id)
    if h and not h:IsNull() and h:IsRealHero() and not h:IsIllusion() and h:GetPlayerID()==id
        and (h:GetTeamNumber()==2 or h:GetTeamNumber()==3) then return h end
end
function Room:Clear(state)
    if state.bossIndex then
        require('bosses/boss_framework'):UnregisterBossIndex(state.bossIndex,(state.units or {})[11])
        state.bossIndex=nil
    end
    for _,u in ipairs(state.units or {}) do
        if u and not u:IsNull() then
            if u.isBoss then require('bosses/boss_framework'):OnBossKilled(u) end
            UTIL_Remove(u)
        end
    end
    state.units={}
end
function Room:Position(hero,index)
    local origin=hero:GetAbsOrigin()
    for _,radius in ipairs({420,560,700}) do
        local angle=(index-1)*math.pi*2/11
        local p=GetGroundPosition(origin+Vector(math.cos(angle)*radius,math.sin(angle)*radius,0),hero)
        if GridNav:IsTraversable(p) and not GridNav:IsBlocked(p) and GridNav:CanFindPath(origin,p) then return p end
    end
end
function Room:Spawn(hero,state)
    self:Clear(state)
    local creepName,bossName,rewardName=self:Plan()
    for index=1,11 do
        local p=self:Position(hero,index)
        if not p then self:Clear(state);Log:Warn('hero_test','spawn_failed reason=navigation index=%d',index);return false end
        local boss=index==11
        local u=CreateUnitByName(boss and bossName or creepName,p,true,nil,nil,DOTA_TEAM_NEUTRALS)
        if not u or u:IsNull() then self:Clear(state);Log:Warn('hero_test','spawn_failed reason=unit index=%d',index);return false end
        state.units[#state.units+1]=u
        u.enfosNoReward=true;u.enfosTestTarget=true;u.isBoss=boss
        if boss then
            state.bossIndex=u:entindex()
            u.bossRewardName=rewardName
            u:SetRespawnsDisabled(true)
            local framework=require('bosses/boss_framework')
            if not framework:PrepareBoss(u,bossName,5,hero:GetTeamNumber())
                or not framework:RegisterBoss(u,bossName,5,1,hero:GetTeamNumber()) then
                self:Clear(state);Log:Warn('hero_test','spawn_failed reason=boss_setup');return false
            end
        end
        u:SetDeathXP(0);u:SetMinimumGoldBounty(0);u:SetMaximumGoldBounty(0)
        u:SetIdleAcquire(true);u:SetAcquisitionRange(650)
    end
    Log:Info('hero_test','targets_ready player=%d creeps=10 boss=%s',hero:GetPlayerID(),bossName)
    return true
end
function Room:Refresh(hero)
    if not hero:IsAlive() then hero:RespawnHero(false,false) end
    hero:SetHealth(hero:GetMaxHealth());hero:SetMana(hero:GetMaxMana())
    for index=0,22 do local a=hero:GetAbilityByIndex(index);if a and not a:IsNull() then a:EndCooldown() end end
    for index=0,8 do local a=hero:GetItemInSlot(index);if a and not a:IsNull() then a:EndCooldown() end end
end
function Room:Prepare(hero,state)
    -- Level-up normally. Never SetLevel/UpgradeAbility/SetAbilityPoints here.
    local levels=require('heroes/match_levels')
    local xp=levels:BuildXPThresholds()[10]
    if hero:GetLevel()<10 then hero:AddExperience(math.max(0,xp-hero:GetCurrentXP()),DOTA_ModifyXP_Unspecified,false,true) end
    if hero:GetLevel()~=10 then Log:Warn('hero_test','prepare_failed reason=level actual=%d',hero:GetLevel());return false end
    if not state.center then
        local anchor=Vector(0,0,128)
        local p=GetGroundPosition(anchor,hero)
        if not GridNav:IsTraversable(p) or GridNav:IsBlocked(p) then
            Log:Warn('hero_test','prepare_failed reason=arena_navigation');return false
        end
        state.center=p
    end
    FindClearSpaceForUnit(hero,state.center,true);hero:SetRespawnPosition(state.center)
    local upgrades=require('heroes/aghanim_manager')
    if not upgrades:HasScepter(hero) then
        local item=hero:AddItemByName('item_ultimate_scepter')
        if not item or item:IsNull() then return false end
    end
    if not upgrades:HasShard(hero) then
        local item=hero:AddItemByName('item_aghanims_shard')
        if not item or item:IsNull() then return false end
        -- Native item owns the permanent upgrade and item consumption.
        item:OnSpellStart()
    end
    upgrades:UpdateHeroAghanimState(hero)
    if not upgrades:HasScepter(hero) or not upgrades:HasShard(hero) then
        Log:Warn('hero_test','prepare_failed reason=native_upgrade');return false
    end
    self:Refresh(hero)
    if not self:Spawn(hero,state) then return false end
    state.ready=true
    Log:Info('hero_test','hero_ready player=%d hero=%s level=%d points=%d scepter=%s shard=%s',
        hero:GetPlayerID(),hero:GetUnitName(),hero:GetLevel(),hero:GetAbilityPoints(),tostring(upgrades:HasScepter(hero)),tostring(upgrades:HasShard(hero)))
    require('heroes/health').Report(hero,hero:GetPlayerID())
    return true
end
function Room:Tick()
    if not self:IsEnabled() or GameRules:State_Get()<DOTA_GAMERULES_STATE_PRE_GAME then return end
    if not self.resources then return end
    if not self.resources:IsPlanReady(self.plan) then
        self.resources:RequestPlan(self.plan)
        if not self.resources:IsPlanReady(self.plan) then return end
    end
    for id=0,(DOTA_MAX_TEAM_PLAYERS or 24)-1 do
        self:ReconcileSwitch(id)
        local state=self.rooms[id]
        local boss=state and state.bossIndex and state.units and state.units[11]
        if boss and (boss:IsNull() or not boss:IsAlive()) then
            require('bosses/boss_framework'):UnregisterBossIndex(state.bossIndex,boss)
            state.bossIndex=nil
        end
        local h=self:Hero(id)
        if h and h:IsAlive() and h:GetLevel()>=6 and not (self.selection[id] and self.selection[id].open) then
            if not state or state.hero~=h then
                if state then self:Clear(state) end
                state={hero=h,units={}};self.rooms[id]=state
            end
            if not state.attempted then state.attempted=true;self:Prepare(h,state) end
        end
    end
end
function Room:Action(event)
    if not self:IsEnabled() or not event then return false end
    local id=event.PlayerID;local hero=self:Hero(id);local state=self.rooms[id]
    if not hero or not state or state.hero~=hero then return false end
    local now=GameRules:GetGameTime()
    if now-(self.lastAction[id] or -10)<0.5 then return false end
    if event.action~='reset' and event.action~='refresh' and event.action~='health' and event.action~='selection' then return false end
    if event.action=='selection' and self.selection[id] and self.selection[id].pending then return false end
    self.lastAction[id]=now
    if event.action=='selection' then
        -- Reuse the authored roster; the server validates the subsequent pick.
        self:Clear(state)
        self.selection[id]={open=true,pending=false}
        self:PublishSelection(id)
        Log:Info('hero_test','return_to_selection player=%d hero=%s',id,hero:GetUnitName())
        return true
    end
    if not state.ready and event.action=='reset' then state.attempted=true;return self:Prepare(hero,state) end
    if event.action=='refresh' then self:Refresh(hero)
    elseif event.action=='health' then require('heroes/health').Report(hero,id)
    else self:Refresh(hero);FindClearSpaceForUnit(hero,state.center,true);self:Spawn(hero,state) end
    return true
end
function Room:OnSpawn(hero)
    if not self:IsEnabled() then return end
    local state=self.rooms[hero:GetPlayerID()]
    if state and state.hero==hero and state.ready and state.center then
        hero:SetRespawnPosition(state.center);FindClearSpaceForUnit(hero,state.center,true)
    end
end
return Room
