-- Versioned onboarding seed; snapshot once before the first wave.
local Power = require("heroes/power_config")
local Curve = require("waves/difficulty_curve")
local Config = {VERSION="2026-10-04-opening-balance-6",SPAWN_DELIVERY_VERSION="wave-spawn-delivery-2026-11-24-1",
    WAVE_RESOLUTION_VERSION="wave-resolution-2026-11-26-1",REPORT_TRACKING_VERSION="report-unit-lifetime-2026-11-26-1",
    HOSTILE_AI_VERSION="hostile-ai-lifecycle-2026-11-26-1",BOSS_TRACKING_VERSION="boss-registration-lifetime-2026-11-26-1",
    SPELLBRINGER_PUBLICATION_VERSION="spellbringer-publication-2026-11-26-1",
    SPELLBRINGER_INITIALIZATION_VERSION="spellbringer-initialization-2026-11-26-1",
    SELECTED_HERO_TRACKING_VERSION="selected-hero-tracking-2026-11-26-1",
    WAVE_PUBLICATION_VERSION="wave-life-publication-2026-11-27-1",
    WAVE_INITIALIZATION_VERSION="wave-initialization-2026-11-27-1",
    ROOT_TERMINAL_VERSION="root-terminal-boundary-2026-11-28-1",
    GAME_INITIALIZATION_VERSION="game-initialization-2026-11-27-1",
    AGHANIM_INITIALIZATION_VERSION="aghanim-initialization-2026-11-27-1",
    BLESSING_ROLLBACK_VERSION="blessing-rollback-2026-11-28-2",
    BLESSING_CONSUMPTION_VERSION="blessing-consumption-2026-11-28-2",
    PORTAL_INITIALIZATION_VERSION="portal-initialization-2026-11-28-1",
    ASCENDED_UPGRADE_LIFECYCLE_VERSION="ascended-upgrade-lifecycle-2026-11-29-1",
    JAKIRO_READY_LIFECYCLE_VERSION="jakiro-ready-lifecycle-2026-11-30-1",
    JAKIRO_IMPACT_PRESENTATION_VERSION="jakiro-impact-presentation-2026-11-30-1",
    JAKIRO_FROST_BONUS_VERSION="jakiro-frost-bonus-2026-11-30-1",
    JAKIRO_FROST_ENTRY_VERSION="jakiro-frost-entry-2026-11-30-1",
    JAKIRO_UPGRADE_OWNERSHIP_VERSION="jakiro-upgrade-ownership-2026-11-30-1",
    JAKIRO_ORB_ADMISSION_VERSION="jakiro-orb-admission-2026-11-29-1",
    JAKIRO_PAIR_RECONCILIATION_VERSION="jakiro-pair-reconciliation-2026-11-29-1",
    DK_FIREBALL_RECONCILIATION_VERSION="dk-fireball-reconciliation-2026-11-29-1",
    NECRO_SHARD_RECONCILIATION_VERSION="necro-shard-reconciliation-2026-11-29-1",
    AGHANIM_AUTHORITY_VERSION="aghanim-authority-2026-11-29-1",
    BLESSING_RECOVERY_LIFECYCLE_VERSION="blessing-recovery-lifecycle-2026-11-29-1",
    BLESSING_ENTRY_AUTHORITY_VERSION="blessing-entry-authority-2026-11-29-1",
    BLESSING_ADMISSION_VERSION="blessing-admission-2026-11-29-1",
    ASCENDED_COMMIT_VERSION="ascended-commit-2026-11-28-1",
    ASCENDED_RECOVERY_LIFECYCLE_VERSION="ascended-recovery-lifecycle-2026-11-29-1",
    ASCENDED_RESTORATION_VERSION="ascended-restoration-2026-11-28-1",
    ASCENDED_SALE_CREDIT_VERSION="ascended-sale-credit-2026-11-28-1",
    ASCENDED_SALE_RECOVERY_VERSION="ascended-sale-recovery-2026-11-28-1",
    ASCENDED_GOLD_SETTLEMENT_VERSION="ascended-gold-settlement-2026-11-28-1",
    AGHANIM_RECONCILIATION_VERSION="aghanim-reconciliation-2026-11-28-1",
    WD_SHARD_RECOVERY_VERSION="wd-shard-recovery-2026-11-28-1",
    SHARD_DETECTION_VERSION="shard-detection-2026-11-28-1",
    TOME_PURCHASE_ROUTE_VERSION="tome-purchase-route-2026-11-28-1",
    TOME_SETTLEMENT_VERSION="tome-settlement-2026-11-28-1",
    TOME_ITEM_SETTLEMENT_VERSION="tome-item-settlement-2026-11-28-1"}
local DIFFICULTY = {
    casual={hp=0.75,damage=0.80}, normal={hp=1,damage=1},
    hard={hp=1.25,damage=1.10}, nightmare={hp=1.5,damage=1.20}, hell={hp=2,damage=1.35},
}
function Config.Snapshot(difficulty, radiant, dire)
    local d=DIFFICULTY[difficulty] or DIFFICULTY.normal
    local solo=radiant+dire==1 and (radiant==1 or dire==1)
    return {version=Config.VERSION,difficulty=difficulty,hp=d.hp,damage=d.damage,
        solo=solo,heroPower=Power.Values(solo),heroPowerVersion=Power.VERSION,
        regularHP=1.50,matchXPVersion=require("heroes/match_levels").VERSION,
        boonEconomyVersion=require("boons/boon_manager").ECONOMY_EFFECTS_VERSION,
        boonSpellbringerVersion=require("boons/boon_manager").SPELLBRINGER_EFFECTS_VERSION,
        boonHeroVersion=require("boons/boon_manager").HERO_EFFECTS_VERSION,
        boonPublicationVersion=require("boons/boon_manager").PUBLICATION_VERSION,
        boonInitializationVersion=require("boons/boon_manager").INITIALIZATION_VERSION,
        spellbringerPublicationVersion=Config.SPELLBRINGER_PUBLICATION_VERSION,
        spellbringerInitializationVersion=Config.SPELLBRINGER_INITIALIZATION_VERSION,
        selectedHeroAuthorityVersion=require("lib/validation").SELECTED_HERO_VERSION,
        rootTerminalVersion=Config.ROOT_TERMINAL_VERSION,
        selectedHeroTrackingVersion=Config.SELECTED_HERO_TRACKING_VERSION,
        waveSpawnVersion=Config.SPAWN_DELIVERY_VERSION,
        wavePublicationVersion=Config.WAVE_PUBLICATION_VERSION,
        waveInitializationVersion=Config.WAVE_INITIALIZATION_VERSION,
        gameInitializationVersion=Config.GAME_INITIALIZATION_VERSION,
        toolsRoomInitializationVersion=require("tools/hero_test_room").INITIALIZATION_VERSION,
        toolsRoomSwitchVersion=require("tools/hero_test_room").SWITCH_VERSION,
        aghanimInitializationVersion=Config.AGHANIM_INITIALIZATION_VERSION,
        aghanimReconciliationVersion=Config.AGHANIM_RECONCILIATION_VERSION,
        wdShardRecoveryVersion=Config.WD_SHARD_RECOVERY_VERSION,
        shardDetectionVersion=Config.SHARD_DETECTION_VERSION,
        tomePurchaseRouteVersion=Config.TOME_PURCHASE_ROUTE_VERSION,
        tomeSettlementVersion=Config.TOME_SETTLEMENT_VERSION,
        tomeItemSettlementVersion=Config.TOME_ITEM_SETTLEMENT_VERSION,
        blessingRollbackVersion=Config.BLESSING_ROLLBACK_VERSION,
        blessingConsumptionVersion=Config.BLESSING_CONSUMPTION_VERSION,
        portalInitializationVersion=Config.PORTAL_INITIALIZATION_VERSION,
        ascendedUpgradeLifecycleVersion=Config.ASCENDED_UPGRADE_LIFECYCLE_VERSION,
        jakiroReadyLifecycleVersion=Config.JAKIRO_READY_LIFECYCLE_VERSION,
        jakiroImpactPresentationVersion=Config.JAKIRO_IMPACT_PRESENTATION_VERSION,
        jakiroFrostBonusVersion=Config.JAKIRO_FROST_BONUS_VERSION,
        jakiroFrostEntryVersion=Config.JAKIRO_FROST_ENTRY_VERSION,
        jakiroUpgradeOwnershipVersion=Config.JAKIRO_UPGRADE_OWNERSHIP_VERSION,
        jakiroOrbAdmissionVersion=Config.JAKIRO_ORB_ADMISSION_VERSION,
        jakiroPairReconciliationVersion=Config.JAKIRO_PAIR_RECONCILIATION_VERSION,
        dkFireballReconciliationVersion=Config.DK_FIREBALL_RECONCILIATION_VERSION,
        necroShardReconciliationVersion=Config.NECRO_SHARD_RECONCILIATION_VERSION,
        aghanimAuthorityVersion=Config.AGHANIM_AUTHORITY_VERSION,
        blessingRecoveryLifecycleVersion=Config.BLESSING_RECOVERY_LIFECYCLE_VERSION,
        blessingEntryAuthorityVersion=Config.BLESSING_ENTRY_AUTHORITY_VERSION,
        blessingAdmissionVersion=Config.BLESSING_ADMISSION_VERSION,
        ascendedReservationVersion=require("economy/economy_manager").ASCENDED_RESERVATION_VERSION,
        ascendedCommitVersion=Config.ASCENDED_COMMIT_VERSION,
        ascendedRecoveryLifecycleVersion=Config.ASCENDED_RECOVERY_LIFECYCLE_VERSION,
        ascendedRestorationVersion=Config.ASCENDED_RESTORATION_VERSION,
        ascendedSaleCreditVersion=Config.ASCENDED_SALE_CREDIT_VERSION,
        ascendedSaleRecoveryVersion=Config.ASCENDED_SALE_RECOVERY_VERSION,
        ascendedGoldSettlementVersion=Config.ASCENDED_GOLD_SETTLEMENT_VERSION,
        waveResolutionVersion=Config.WAVE_RESOLUTION_VERSION,
        reportTrackingVersion=Config.REPORT_TRACKING_VERSION,
        waveRewardVersion=require("waves/rewards").VERSION,
        waveRewardDeliveryVersion=require("waves/rewards").DELIVERY_VERSION,
        waveRewardGoldSettlementVersion=require("waves/rewards").GOLD_SETTLEMENT_VERSION,
        waveRewardXPDispatchVersion=require("waves/rewards").XP_DISPATCH_VERSION,
        waveRewardInitializationVersion=require("waves/rewards").INITIALIZATION_VERSION,
        matchParticipationVersion=require("waves/rewards").PARTICIPATION_VERSION,
        hostileAIVersion=Config.HOSTILE_AI_VERSION,
        bossTrackingVersion=Config.BOSS_TRACKING_VERSION,
        bossResourceVersion=require("bosses/resource_gate").VERSION,
        setupAuthorityVersion=require("setup/enfos_setup_manager").AUTHORITY_VERSION,
        setupFinalizationVersion=require("setup/enfos_setup_manager").FINALIZATION_VERSION,
        setupInitializationVersion=require("setup/enfos_setup_manager").INITIALIZATION_VERSION,
        scoreboardVersion=require("stats/scoreboard_manager").VERSION,
        scoreboardKillLifetimeVersion=require("stats/scoreboard_manager").KILL_LIFETIME_VERSION,
        scoreboardInitializationVersion=require("stats/scoreboard_manager").INITIALIZATION_VERSION,
        matchReportPublicationVersion=require("stats/match_report").PUBLICATION_VERSION,
        nativeShopVersion=require("economy/native_shop").VERSION,
        economyPublicationVersion=require("economy/economy_manager").PUBLICATION_VERSION,
        economyInitializationVersion=require("economy/economy_manager").INITIALIZATION_VERSION,
        lumberTransferVersion=require("economy/economy_manager").LUMBER_TRANSFER_VERSION,
        currencySettlementVersion=require("economy/economy_manager").CURRENCY_SETTLEMENT_VERSION,
        requestPlayerVersion=require("lib/validation").PLAYER_ID_VERSION,
        playerOwnerVersion=require("lib/player_owner").VERSION,
        fullSupportThrough=10,boonEvery=5,hostileCapEnabled=false,heroEvolutionVersion="hero-evolution-1",
        soloPreparation=20,normalPreparation=15,soloBatchInterval=5,bossHP=1.20,bossDamage=1.15}
end
function Config.Multipliers(snapshot,wave)
    local hp,damage=1,1
    if snapshot.solo then hp,damage=Curve.Solo(wave) end
    return snapshot.hp*hp,snapshot.damage*damage
end
function Config.Apply(unit,snapshot,wave)
    local hpMult,damageMult=Config.Multipliers(snapshot,wave)
    if unit.isBoss then
        local bossHP,bossDamage=Curve.Boss(wave)
        -- Snapshot the boss-only pressure adjustment; older match snapshots
        -- retain their original tuning when these fields are absent.
        hpMult,damageMult=hpMult*bossHP*(snapshot.bossHP or 1),damageMult*bossDamage*(snapshot.bossDamage or 1)
    else
        hpMult=hpMult*(snapshot.regularHP or 1)
    end
    local hp=math.max(1,math.floor(unit:GetMaxHealth()*hpMult))
    unit:SetBaseMaxHealth(hp);unit:SetMaxHealth(hp);unit:SetHealth(hp)
    unit:SetBaseDamageMin(math.max(1,math.floor(unit:GetBaseDamageMin()*damageMult)))
    unit:SetBaseDamageMax(math.max(1,math.floor(unit:GetBaseDamageMax()*damageMult)))
end
return Config
