# Magnus

Third source addition in the owner-requested48-to56 expansion. Native hero97,
Universal, Enfos Tank. Classification preceded gameplay changes. Source roster
is now51. Actual owner Dota acceptance remains pending.

Primary evidence: [build6989 snapshot](../../audit/MAGNUS_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/magnataur_native_hero_6989.txt),
read November23, SourceRevision11264029. Native model, sound/voice banks, six
icons and98 particle-folder entries were verified. This does not certify display.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_magnus_shockwave` / `magnataur_shockwave` | TUNE | Keep native point/unit-target magical projectile, speed1200, width200, range1200, pull150 over0.2s. Ten ranks span damage90..300, cooldown13..10, mana85..100 and basic slow0.55..1s. Preserve current return-wave talent defaults0 and native max_level metadata4 without guessing its C++ purpose. No obsolete Shard. |
| W | `enfos_magnus_empower` / `magnataur_empower` | TUNE | Keep allied native damage/cleave and always-on self buff with30% larger multiplier. Ten ranks span16..40% bonus/cleave, duration30..39 and mana45..75. Keep cleave150/360/650 geometry, range800, cooldown8 and ranged units unable to cleave. Zero-duration legacy self-stack fields remain unmodified. |
| E | `enfos_magnus_skewer` / `magnataur_skewer` | PVE-CONVERT | Add BASIC to native HERO target metadata. Preserve movement900, root restriction, interrupt rules and145 capture radius. Ten ranks span damage80..320, range800..1100, slow20..50%, distance damage6..15% and cooldown22..16. Keep Shard+300 range and tree/cliff damage40/150 with0.5s terrain gate. No Lua teleport/drag. |
| R | `enfos_magnus_reverse_polarity` / `magnataur_reverse_polarity` | TUNE | Keep native magical pull/stun, immunity piercing and strong-dispel metadata. Ten ranks span damage100..300, hero stun2.5..3.5 and mana150..300. Preserve radius430 and cooldown115. Scepter UI points to the installed native Horn Toss auxiliary. No reversed-facet state or talent stat gains. |
| D | `enfos_magnus_solid_core` / `magnataur_solid_core` | TUNE | Preserve native50% forced-movement reduction and Break. Replace hidden/Innate metadata and hero-level growth with ten explicit slow-resistance ranks24..53%. Native motion/slow stacking remains engine owned. |

## Native auxiliary and PvE boundary

Installed active hero slots include Horn Toss and Solid Core. Reverse Polarity
declares Horn Toss as its Scepter extra ability. Register `magnataur_horn_toss`
in slot6 and reconcile level1/visible/active only for an active/consumed Scepter,
including Blessing. Shard remains on Skewer. Generic Tank Shard HP/reflect and
generic ultimate Scepter bonuses must be suppressed only for this owned kit.

The source also contains unassigned Greater Shockwave and Strength of Joelrak,
with grant metadata. These definitions are not the active native slots and do
not establish additional upgrades. Do not enable them. Native Reverse Reverse
Polarity and talent specials stay inactive without granting those abilities.

Skewer's source and localization explicitly describe hero dragging. BASIC is a
minimal target-metadata conversion; actual C++ drag selection may still enforce
heroes. Owner testing must establish creeps/Bosses, pathing, root/interrupt,
motion priority and repeat cleanup. Do not claim PvE drag from KV alone or add a
copied motion controller before an observed native failure. All seeds remain
provisional pending real match measurements.

## Research and provenance

[Valve's Magnus page](https://www.dota2.com/hero/magnus) corroborates the native
pull/Skewer/empowered attack identity. Installed KV/localization are primary.
Reference searches found native Solid Core beside custom Magnus skills in
Aghanim's Pathfinders and its custom Skewer KV. Searches did not find an exact
Skewer Lua class or a max_level getter. Exact version/license was not verified;
no code/custom assets imported and no native filter behavior inferred.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_magnataur`; role: Tank. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_magnus_shockwave` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_POINT | NOT_EXPLICIT | magnataur_shockwave |
| 2 | `enfos_magnus_empower` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_DONT_RESUME_ATTACK | NOT_EXPLICIT | magnataur_empower |
| 3 | `enfos_magnus_skewer` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_ROOT_DISABLES | NOT_EXPLICIT | magnataur_skewer |
| 4 | `enfos_magnus_reverse_polarity` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET | NOT_EXPLICIT | magnataur_reverse_polarity |
| 5 | `enfos_magnus_solid_core` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | magnataur_solid_core |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_magnataur.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `1698bb0c64fa90bc39bd2b22f9a28b91ef5a5e6db18f152f529b22b5308dca22`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/MAGNUS_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/magnataur/magnataur.vmdl` |
| SoundSet | `Hero_Magnataur` |
| HeroID | `97` |
| HeroOrderID | `92` |
| Enabled | `1` |
| HeroUnlockOrder | `0` |
| Role | `Initiator,Disabler,Nuker,Escape` |
| Rolelevels | `3,2,1,1` |
| Complexity | `2` |
| Team | `Bad` |
| ModelScale | `0.920000` |
| VersusScale | `0.92` |
| LoadoutScale | `0.92` |
| NameAliases | `magnataur, magnus` |
| workshop_guide_name | `Magnus` |
| PickSound | `magnataur_magn_spawn_06` |
| BanSound | `magnataur_magn_anger_07` |
| CMEnabled | `1` |
| new_player_enable | `1` |
| SimilarHeroes | `23,129,18` |
| LastHitChallengeRival | `npc_dota_hero_tidehunter` |
| HeroSelectSoundEffect | `Hero_Magnataur.Pick` |
| GibType | `default` |
| Ability1 | `magnataur_shockwave` |
| Ability2 | `magnataur_empower` |
| Ability3 | `magnataur_skewer` |
| Ability4 | `magnataur_horn_toss` |
| Ability5 | `magnataur_solid_core` |
| Ability6 | `magnataur_reverse_polarity` |
| Ability10 | `special_bonus_mp_regen_150` |
| Ability11 | `special_bonus_unique_magnus_6` |
| Ability12 | `special_bonus_unique_magnus_reverse_polarity_stats` |
| Ability13 | `special_bonus_unique_magnus_7` |
| Ability14 | `special_bonus_unique_magnus` |
| Ability15 | `special_bonus_unique_magnus_skewer_damage_distance` |
| Ability16 | `special_bonus_unique_magnus_2` |
| Ability17 | `special_bonus_unique_magnus_5` |
| ArmorPhysical | `1` |
| AttackCapabilities | `DOTA_UNIT_CAP_MELEE_ATTACK` |
| AttackDamageMin | `31` |
| AttackDamageMax | `39` |
| AttackRate | `1.800000` |
| AttackAnimationPoint | `0.500000` |
| AttackAcquisitionRange | `600` |
| AttackRange | `200` |
| AttributePrimary | `DOTA_ATTRIBUTE_ALL` |
| AttributeBaseStrength | `24` |
| AttributeStrengthGain | `3.1` |
| AttributeBaseAgility | `14` |
| AttributeAgilityGain | `2.2` |
| AttributeBaseIntelligence | `20` |
| AttributeIntelligenceGain | `2.1` |
| StatusHealthRegen | `0.5` |
| StatusManaRegen | `0.5` |
| VisionDaytimeRange | `1800` |
| MovementSpeed | `305` |
| MovementTurnRate | `0.800000` |
| BoundsHullName | `DOTA_HULL_SIZE_HERO` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_magnataur.vsndevts` |
| particle_folder | `particles/units/heroes/hero_magnataur` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_magnataur.vsndevts` |

### Per-ability review leads

- `enfos_magnus_shockwave`: target flags, immunity, spell block/reflect if applicable, target loss; world position, travel/impact timing and radius alignment.
- `enfos_magnus_empower`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_magnus_skewer`: world position, travel/impact timing and radius alignment.
- `enfos_magnus_reverse_polarity`: ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_magnus_solid_core`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, ten-rank/free-passive gates, hidden talents, selection,
Horn Toss Scepter reconciliation, Skewer Shard, native particle/sound precache
and four-language presentation are implemented. BASIC Skewer metadata is the
only targeting conversion. No copied native movement, pull or cleave code.

Three focused tests verify source/hash, preserved native mechanics, paid-rank
metadata, current item owners and the real Lua upgrade-manager lifecycle.
Scepter/Blessing/loss, independent consumed Shard, repeated updates, missing/
invalid helpers, client/illusion guards and generic Tank suppression are covered.
The combined content suite passes96 tests and full `npm run check` passes with
zero failed checks. The255-slot inventory records176 Lua mocked passes and79
native slots pending owner Dota acceptance. The missing-helper regression was
also strengthened and rerun successfully after the full source check.

## Owner acceptance pending

Test all five ten-rank spells and free D/49-point budget, Q primary/creep/Boss
slow/pull at ranks1/5/10, W self/ally/ranged targets, E ordinary waves/hero Bosses,
interrupts/roots and Shard terrain collisions, R immunity and cleanup, D enemy
knockbacks and Break. Check Horn Toss active Scepter/Blessing/loss, reconnect,
native particles/sounds/cold precache, all four locales and VConsole.

## Slot 1: `enfos_magnus_shockwave`

Native counterpart: `magnataur_shockwave`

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

## Slot 2: `enfos_magnus_empower`

Native counterpart: `magnataur_empower`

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

## Slot 3: `enfos_magnus_skewer`

Native counterpart: `magnataur_skewer`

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

## Slot 4: `enfos_magnus_reverse_polarity`

Native counterpart: `magnataur_reverse_polarity`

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

## Slot 5: `enfos_magnus_solid_core`

Native counterpart: `magnataur_solid_core`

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
