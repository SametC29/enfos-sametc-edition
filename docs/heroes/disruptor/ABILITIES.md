# Disruptor

Sixth source addition in the owner-requested48-to56 expansion. Native hero87,
Intelligence, Enfos Support. Classification preceded gameplay changes. Source
roster is now54. Actual owner Dota acceptance remains pending.

Primary evidence: [build6989 snapshot](../../audit/DISRUPTOR_NATIVE_SOURCE_2026-11-23.json)
and [native archive](../../audit/sources/disruptor_native_hero_6989.txt), read
November23, SourceRevision11264029. Model, sound/voice banks and six ability
icons were verified. Native resource presence does not certify display/audio.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_disruptor_thunder_strike` / `disruptor_thunder_strike` | TUNE | Preserve four native lightning strikes,2s interval,260 radius, vision and0.3s full movement/attack slow. Ten ranks span30..120 damage per strike, cooldown18..9 and mana115..130. Keep current HasShardUpgrade0 and inactive old/facet fields. |
| W | `enfos_disruptor_glimpse` / `disruptor_glimpse` | PVE-CONVERT | Add BASIC to native HERO metadata. Preserve four-second native history, illusion kill, distance-based damage and native teleport rules. Ten ranks span range600..1800 in both header/special, cooldown24..18, max damage100..280, distance coefficient20..35% and mana70..115. Min damage25; no copied position history. Actual non-hero history is pending. |
| E | `enfos_disruptor_kinetic_field` / `disruptor_kinetic_field` | TUNE | Preserve native circular barrier, radius350,1s formation, immunity passage and100 thickness. Ten ranks span duration2.6..4.4 and cooldown20..14. Mana70. Shard retains Repulsion on wall touch, half knockback and native shared3s target gate, plus Kinetic Fence auxiliary. |
| R | `enfos_disruptor_static_storm` / `disruptor_static_storm` | TUNE | Preserve native ramping magical damage/silence,550 radius,20 pulses and6s duration. Ten ranks span max DPS200..350, cooldown100..70 and mana125..225. Preserve current Scepter item mute. No copied thinker or added stun. |
| D | `enfos_disruptor_electromagnetic_repulsion` / `disruptor_electromagnetic_repulsion` | TUNE | Preserve native nearby damage-triggered pulse,250 threshold,400 radius,5s cooldown,7s counter reset and0.2s displacement. Ten paid ranks span0.6..1.5 INT damage coefficient; keep distance_per_int0 and native Shard half-knockback/contact timing. Strip innate/not-learnable metadata. |

## Native coupling and PvE boundary

Glimpse's original HERO-only target and localization establish the missing
ordinary-creep path. Adding BASIC is minimal metadata only. C++ may still track
history only for heroes. Owner testing must establish actual creature history,
recently spawned targets, illusions, removal, interrupted return and Boss motion.
Do not claim a working creep return from KV or invent a global history manager.

Current active slots include native Kinetic Fence, and Kinetic Field names it as
the Shard extra. Register `disruptor_kinetic_fence` in slot6 and reconcile
level1/visibility/activation for consumed Shard. Preserve its1200 vector wall,
0.5s formation,4.4s lifetime,12s cooldown and50 mana. Field/Fence/D shared
Repulsion target gate and half knockback stay native. Alias lookup among those
skills is an owner runtime gate, including paid D coefficient refresh.

Thunder Strike's old Shard ground-cast tooltip remains installed, but its active
HasShardUpgrade is0. Field owns current Shard contact effects and Fence. Do not
restore obsolete ground casting or inactive Thunderstorm facet effects. Static
Storm owns native Scepter item mute, useful against the native hero Boss items.
Suppress generic Support Shard healing and ultimate Scepter effects only for
the owned kit. No additional Lua damage/movement/thinker service is introduced.

## Research and provenance

[Valve's Disruptor page](https://www.dota2.com/hero/disruptor) confirms the native
four-second hero history and reactive INT-damage pulse. Installed KV/localization
settle current Shard ownership despite stale Thunder Strike text. Reference
search found WORLD OF DOTA custom Repulsion KV. Exact version/license was not
established; no code/custom assets imported or native behavior inferred.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_disruptor`; role: Support. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_disruptor_thunder_strike` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | disruptor_thunder_strike |
| 2 | `enfos_disruptor_glimpse` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | disruptor_glimpse |
| 3 | `enfos_disruptor_kinetic_field` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | disruptor_kinetic_field |
| 4 | `enfos_disruptor_static_storm` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | disruptor_static_storm |
| 5 | `enfos_disruptor_electromagnetic_repulsion` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | disruptor_electromagnetic_repulsion |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_disruptor.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `0277a532f1c3c4b9acdbc0b3dcdc88bc8fa69b50bb15148b3fec70befccbb784`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/DISRUPTOR_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/disruptor/disruptor.vmdl` |
| SoundSet | `Hero_Disruptor` |
| Enabled | `1` |
| Role | `Support,Disabler,Nuker,Initiator` |
| Rolelevels | `2,2,1,1` |
| Complexity | `2` |
| Team | `Good` |
| HeroID | `87` |
| HeroOrderID | `85` |
| ModelScale | `0.790000` |
| VersusScale | `0.79` |
| LoadoutScale | `0.79` |
| SpectatorLoadoutScale | `0.74` |
| NameAliases | `disruptor` |
| workshop_guide_name | `Disruptor` |
| PickSound | `disruptor_dis_spawn_01` |
| BanSound | `disruptor_dis_anger_06` |
| CMEnabled | `1` |
| new_player_enable | `1` |
| SimilarHeroes | `68,3,75` |
| LastHitChallengeRival | `npc_dota_hero_warlock` |
| HeroSelectSoundEffect | `Hero_Disruptor.Pick` |
| GibType | `default` |
| Ability1 | `disruptor_thunder_strike` |
| Ability2 | `disruptor_glimpse` |
| Ability3 | `disruptor_kinetic_field` |
| Ability4 | `disruptor_kinetic_fence` |
| Ability5 | `disruptor_electromagnetic_repulsion` |
| Ability6 | `disruptor_static_storm` |
| Ability10 | `special_bonus_movement_speed_20` |
| Ability11 | `special_bonus_unique_disruptor_consecutive_strike_damage` |
| Ability12 | `special_bonus_unique_disruptor_9` |
| Ability13 | `special_bonus_unique_disruptor` |
| Ability14 | `special_bonus_unique_disruptor_5` |
| Ability15 | `special_bonus_unique_disruptor_8` |
| Ability16 | `special_bonus_unique_disruptor_4` |
| Ability17 | `special_bonus_unique_disruptor_thunder_strike_strikes` |
| ArmorPhysical | `0.000000` |
| AttackCapabilities | `DOTA_UNIT_CAP_RANGED_ATTACK` |
| AttackDamageMin | `26` |
| AttackDamageMax | `36` |
| AttackRate | `1.700000` |
| AttackAnimationPoint | `0.400000` |
| AttackAcquisitionRange | `800` |
| AttackRange | `625` |
| ProjectileModel | `particles/units/heroes/hero_disruptor/disruptor_base_attack.vpcf` |
| ProjectileSpeed | `1200` |
| AttributePrimary | `DOTA_ATTRIBUTE_INTELLECT` |
| AttributeBaseStrength | `21` |
| AttributeStrengthGain | `2.400000` |
| AttributeBaseAgility | `15` |
| AttributeAgilityGain | `1.400000` |
| AttributeBaseIntelligence | `21` |
| AttributeIntelligenceGain | `2.900000` |
| MovementSpeed | `300` |
| particle_folder | `particles/units/heroes/hero_disruptor` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_disruptor.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_disruptor.vsndevts` |

### Per-ability review leads

- `enfos_disruptor_thunder_strike`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_disruptor_glimpse`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_disruptor_kinetic_field`: world position, travel/impact timing and radius alignment.
- `enfos_disruptor_static_storm`: world position, travel/impact timing and radius alignment; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_disruptor_electromagnetic_repulsion`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, ten-rank/free-passive gates, hidden talents, selection,
current Field/Fence Shard and Storm Scepter ownership, native particle/sound
precache and four-language presentation are implemented. Glimpse's BASIC
metadata is the only targeting conversion. No history or damage manager added.

Three focused tests verify source/hash, finite native spell fields, exact Fence
assignment, paid-rank metadata and native upgrade-manager lifecycle. Stored/
consumed Shard, independent Scepter/Blessing/loss, idempotence, missing/invalid
helpers, client/illusion guards and generic Support suppression are covered.
The content run passes96 tests and full `npm run check` passes with zero failed
checks, including wave-pressure and12 native Boss source audits. The270-slot
inventory records176 Lua mocked passes and94 native slots pending owner Dota.
All actual engine acceptance ledgers below remain PENDING.

## Owner acceptance pending

Test all ten ranks/free D/49 paid points, four Q ticks/vision/slow, creature/Boss
Glimpse history/range/damage and illusions, E barrier pathing/immunity and finite
cleanup, R ramp/silence/item mute, D damage counter/INT/Break and shared Shard
touch cadence. Include Fence vector targeting, active/consumed Shard/Blessing,
death, recasts, reconnect, dense waves, four locales, native VFX/SFX/cold resource
loading and VConsole. Source/mocks do not certify these areas.

## Slot 1: `enfos_disruptor_thunder_strike`

Native counterpart: `disruptor_thunder_strike`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 2: `enfos_disruptor_glimpse`

Native counterpart: `disruptor_glimpse`

Classification: PVE-CONVERT

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 3: `enfos_disruptor_kinetic_field`

Native counterpart: `disruptor_kinetic_field`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 4: `enfos_disruptor_static_storm`

Native counterpart: `disruptor_static_storm`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 5: `enfos_disruptor_electromagnetic_repulsion`

Native counterpart: `disruptor_electromagnetic_repulsion`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
