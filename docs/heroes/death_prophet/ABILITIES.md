# Death Prophet

First planned addition in the owner-requested48-to56 expansion. Native hero43,
Universal, Enfos Mage. This classification precedes gameplay changes. Current
source roster48. Source implementation and owner Dota acceptance are pending.

Primary evidence: [build6989 snapshot](../../audit/DEATH_PROPHET_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/death_prophet_native_hero_6989.txt),
read November23, SourceRevision11264029. Native model, sound/voice banks and all
five spell icons exist. The native particle folder has135 entries. Resource
presence is independent of actual engine rendering or sound acceptance.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_dp_carrion_swarm` / `death_prophet_carrion_swarm` | TUNE | Keep native point/unit-target widening swarm, magical damage, cast animation and non-blockable delivery. Ten ranks span native damage100..325, mana80..110 and cooldown10..7. Preserve current Shard2 charges, one-second interval and0.5s full slow. Expand its rank-specific recharge override to ten values10..7. |
| W | `enfos_dp_silence` / `death_prophet_silence` | TUNE | Keep travelling area silence, projectile1750/radius450 and native dispel/immunity. Ten ranks span duration3.5..5, cooldown17..11 and mana80..110. No added slow or damage. |
| E | `enfos_dp_spirit_siphon` / `death_prophet_spirit_siphon` | TUNE | Already targets HERO and BASIC. Keep native link, distance break, charge storage and damage/healing semantics. Ten ranks span damage25..100 and charges1..4, retaining duration6, recharge35, range500, buffer250, mana60. Current Scepter adds2% max-health drain and steals120 attack speed from enemy heroes only. |
| R | `enfos_dp_exorcism` / `death_prophet_exorcism` | TUNE | Keep finite native returning physical spirits and end heal. Ten ranks span10..26 spirits, cooldown145..125, mana200..400, min damage62..68/max68..74. Preserve duration40, radius700, end-heal25% and zero per-kill extension. No invented Scepter. |
| D | `enfos_dp_witchcraft` / `death_prophet_witchcraft` | TUNE | Preserve native attack-created return spirit,50% heal of damage, finite20s lifetime and native Break. Remove Innate/hidden UI metadata and hero-level scaling; ten paid ranks give15..44% attack-damage spirits and0.5..15% movement. Keep one spirit per attack and native target/return restrictions. |

## Native identity and bounded behavior

Installed English localization now describes an attack spirit and movement/ghost
damage growth for Witchcraft. Older web summaries describe CDR and would recreate
the wrong skill. Native KV and current localization are authoritative. Q Shard
and E Scepter are preserved at their current owners. Generic Enfos Mage Shard
spell amplification and generic ultimate Scepter amplification/cooldown must be
suppressed only for this owned expansion kit.

Native attacks, projectiles, link timing, charge restore, Exorcism's return cycle
and Witchcraft's returning heal stay engine-owned. No extra Lua unit/thinker
manager or damage listener is planned. Exorcism keeps at most26 authored spirits
per cast and its40s duration; Witchcraft keeps the native per-attack spawn and20s
lifetime. Native cleanup, refreshed casts, Break, death and actual peak resource
cost in dense waves remain runtime gates.

Source also contains unassigned Spirit Collector, Healing Mastery and Mourning
Ritual definitions. They are not granted by the active native slots and do not
authorize extra buttons or a second innate. Do not add guessed providers before
an actual alias-lookup failure is observed.

## Research and provenance

Official [Death Prophet page](https://www.dota2.com/hero/deathprophet) search
evidence corroborates the current attack-created Witchcraft ghost. Dynamic web
text and secondary summaries disagree about older CDR. The installed KV and
localization in the snapshot settle the source decision, not C++ acceptance.
Reference corpus searches found WORLD OF DOTA's custom Witchcraft/Siphon Lua/KV.
No exact version/license was established and no code or custom assets imported.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Test Q/W projectiles, all ten live ranks and gates, E charges/link distance and
single-target restriction, Scepter hero/Boss speed theft versus ordinary creeps,
Q consumed-Shard charges/recharge/slow, R returning damage/end heal and D attack
ghost/heal/Break. Verify paid points/free D, repeated updates, death, reconnect,
all four locales, native VFX/SFX, cold resource loading and VConsole. Source and
automated passes cannot satisfy these checks.
