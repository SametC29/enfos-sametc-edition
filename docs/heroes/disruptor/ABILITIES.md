# Disruptor

Sixth planned addition in the owner-requested48-to56 expansion. Native hero87,
Intelligence, Enfos Support. Current source roster53. Classification precedes
gameplay changes. Source integration and owner Dota acceptance are pending.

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
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Test all ten ranks/free D/49 paid points, four Q ticks/vision/slow, creature/Boss
Glimpse history/range/damage and illusions, E barrier pathing/immunity and finite
cleanup, R ramp/silence/item mute, D damage counter/INT/Break and shared Shard
touch cadence. Include Fence vector targeting, active/consumed Shard/Blessing,
death, recasts, reconnect, dense waves, four locales, native VFX/SFX/cold resource
loading and VConsole. Source/mocks do not certify these areas.
