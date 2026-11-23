# Death Prophet

First source addition in the owner-requested48-to56 expansion. Native hero43,
Universal, Enfos Mage. Classification preceded gameplay changes. Source roster
is now49. Owner Dota acceptance remains pending.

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
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_death_prophet`; role: Mage. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_dp_carrion_swarm` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_POINT | NOT_EXPLICIT | death_prophet_carrion_swarm |
| 2 | `enfos_dp_silence` | 10 | DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_POINT | NOT_EXPLICIT | death_prophet_silence |
| 3 | `enfos_dp_spirit_siphon` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | death_prophet_spirit_siphon |
| 4 | `enfos_dp_exorcism` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET | NOT_EXPLICIT | death_prophet_exorcism |
| 5 | `enfos_dp_witchcraft` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | death_prophet_witchcraft |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_death_prophet.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `c38f53c8e2f7fef6d9b08562587b1f71ca8acd0fc3636da6890b39c128fb8d9e`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/DEATH_PROPHET_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/death_prophet/death_prophet.vmdl` |
| SoundSet | `Hero_DeathProphet` |
| IdleSoundLoop | `Hero_DeathProphet.IdleLoop` |
| Enabled | `1` |
| BotImplemented | `1` |
| HeroUnlockOrder | `1` |
| Role | `Carry,Pusher,Nuker,Disabler` |
| Rolelevels | `1,3,1,1` |
| Complexity | `1` |
| Team | `Bad` |
| HeroID | `43` |
| HeroOrderID | `62` |
| ModelScale | `0.930000` |
| VersusScale | `0.93` |
| HeroGlowColor | `15 241 28` |
| CMEnabled | `1` |
| NameAliases | `dp;Krobelus` |
| PickSound | `death_prophet_dpro_spawn_01` |
| BanSound | `death_prophet_dpro_anger_01` |
| workshop_guide_name | `Death Prophet` |
| new_player_enable | `1` |
| SimilarHeroes | `36,15,45` |
| LastHitChallengeRival | `npc_dota_hero_dazzle` |
| HeroSelectSoundEffect | `Hero_DeathProphet.Pick` |
| GibType | `ethereal` |
| GibTintColor | `148 206 100 255` |
| Ability1 | `death_prophet_carrion_swarm` |
| Ability2 | `death_prophet_silence` |
| Ability3 | `death_prophet_spirit_siphon` |
| Ability4 | `death_prophet_witchcraft` |
| Ability5 | `generic_hidden` |
| Ability6 | `death_prophet_exorcism` |
| Ability10 | `special_bonus_attack_damage_20` |
| Ability11 | `special_bonus_hp_200` |
| Ability12 | `special_bonus_unique_death_prophet_silence_aoe` |
| Ability13 | `special_bonus_unique_death_prophet_5` |
| Ability14 | `special_bonus_unique_death_prophet` |
| Ability15 | `special_bonus_unique_death_prophet_crypt_swarm_damage` |
| Ability16 | `special_bonus_unique_death_prophet_4` |
| Ability17 | `special_bonus_unique_death_prophet_2` |
| ArmorPhysical | `1` |
| AttackCapabilities | `DOTA_UNIT_CAP_RANGED_ATTACK` |
| AttackDamageMin | `18` |
| AttackDamageMax | `28` |
| AttackRate | `1.700000` |
| AttackAnimationPoint | `0.5` |
| AttackAcquisitionRange | `800` |
| AttackRange | `500` |
| BaseAttackSpeed | `100` |
| ProjectileModel | `particles/units/heroes/hero_death_prophet/death_prophet_base_attack.vpcf` |
| ProjectileSpeed | `1000` |
| AttributePrimary | `DOTA_ATTRIBUTE_ALL` |
| AttributeBaseStrength | `21` |
| AttributeStrengthGain | `2.900000` |
| AttributeBaseAgility | `17` |
| AttributeAgilityGain | `2.3` |
| AttributeBaseIntelligence | `24` |
| AttributeIntelligenceGain | `3.000000` |
| StatusManaRegen | `0.5` |
| MovementSpeed | `295` |
| MovementTurnRate | `0.800000` |
| BoundsHullName | `DOTA_HULL_SIZE_HERO` |
| particle_folder | `particles/units/heroes/hero_death_prophet` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_death_prophet.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_death_prophet.vsndevts` |

### Per-ability review leads

- `enfos_dp_carrion_swarm`: target flags, immunity, spell block/reflect if applicable, target loss; world position, travel/impact timing and radius alignment.
- `enfos_dp_silence`: world position, travel/impact timing and radius alignment.
- `enfos_dp_spirit_siphon`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_dp_exorcism`: ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_dp_witchcraft`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, all ten-rank gates, separate free D rank, hidden talents,
selection/server roster, current item ownership, native particle/sound precache
and EN/TR/RU/zh-CN presentation are implemented. No custom Death Prophet Lua
spell wrapper or additional spirit/damage manager was added.

Three focused regressions verify the installed source/hash, current attack-spirit
Witchcraft instead of removed CDR, finite authored spirit lifetimes/counts, all
ten Shard recharge ranks, existing native delivery and generic-upgrade isolation.
The combined content suite passes96 tests. Full `npm run check` passes with zero
failed checks, including previous expansion regressions and the12 native Boss
source audits. Its245-slot inventory reports176 Lua mocked passes and69 native
slots explicitly pending owner engine acceptance. Neither count certifies Dota.

## Owner acceptance pending

Test Q/W projectiles, all ten live ranks and gates, E charges/link distance and
single-target restriction, Scepter hero/Boss speed theft versus ordinary creeps,
Q consumed-Shard charges/recharge/slow, R returning damage/end heal and D attack
ghost/heal/Break. Verify paid points/free D, repeated updates, death, reconnect,
all four locales, native VFX/SFX, cold resource loading and VConsole. Source and
automated passes cannot satisfy these checks.

## Slot 1: `enfos_dp_carrion_swarm`

Native counterpart: `death_prophet_carrion_swarm`

Classification: TUNE

Decision before implementation and owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |

## Slot 2: `enfos_dp_silence`

Native counterpart: `death_prophet_silence`

Classification: TUNE

Decision before implementation and owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |

## Slot 3: `enfos_dp_spirit_siphon`

Native counterpart: `death_prophet_spirit_siphon`

Classification: TUNE

Decision before implementation and owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |

## Slot 4: `enfos_dp_exorcism`

Native counterpart: `death_prophet_exorcism`

Classification: TUNE

Decision before implementation and owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |

## Slot 5: `enfos_dp_witchcraft`

Native counterpart: `death_prophet_witchcraft`

Classification: TUNE

Decision before implementation and owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Owner Dota acceptance remains pending. |
