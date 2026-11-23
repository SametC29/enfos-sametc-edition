# Winter Wyvern

Final source addition in the owner-requested48-to56 expansion. Native hero112,
Intelligence, Enfos Support. Classification preceded gameplay changes. Source
roster is now56. Actual owner Dota acceptance remains pending.

Primary evidence: [build6989 snapshot](../../audit/WINTER_WYVERN_NATIVE_SOURCE_2026-11-23.json)
and [native archive](../../audit/sources/winter_wyvern_native_hero_6989.txt), read
November23, SourceRevision11264029. Model, sound/voice banks and five icons were
verified. Snapshot also records native Edda item definition/hash and API sides.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_ww_arctic_burn` / `winter_wyvern_arctic_burn` | TUNE | Keep native flight, enhanced attacks, current-health magical burn, five-attack limit and dispel/Roshan rules. Ten ranks span duration7..10, bonus range250..325, current-health DPS4..10%, slow15..30%, cooldown29..20 and mana100..115. Preserve Scepter toggle/mana20 per second/movement25. |
| W | `enfos_ww_splinter_blast` / `winter_wyvern_splinter_blast` | TUNE | Already targets BOTH/HERO\|BASIC. Keep primary target unaffected, nondisjointable projectile1200/secondary1000, split500,4s slow and ally targeting/self exclusion. Ten ranks span80..320 damage, slow27..36% and mana105..135; range1150/cooldown6. No baseline stun. |
| E | `enfos_ww_cold_embrace` / `winter_wyvern_cold_embrace` | TUNE | Keep native immobilizing4s cocoon, physical damage block and flat+max-health healing. Ten ranks span heal32..56 plus1.5..4.5% per second, range850..1000, cooldown24..15 and mana50..80. Shard keeps cooldown-4 and emerging60% damage buff6s. No obsolete Splinter emission. |
| R | `enfos_ww_winters_curse` / `winter_wyvern_winters_curse` | TUNE | Already targets HERO\|CREEP. Keep native dispel/freeze, forced ally attacks, Wyvern/controlled-unit damage exception and primary-only immunity pierce. Ten ranks span attack-speed50..80, cooldown100..80 and mana150..250. Preserve radius525, base2/max6s and native hero1.5/creep0.5 duration additions. No duplicate forced attacks/damage. |
| D | `enfos_ww_eldwurms_edda` / original Edda knowledge | REPLACE | Native consumable adds a basic ability level and raises its maximum, incompatible with five skills capped at10. Preserve knowledge/intellect theme through an original non-purgable match-local passive: ten ranks grant2..25% of base intellect. No item, extra levels, permanent account state or spell-copy logic. Keep native book icon. |

## Why native Edda cannot stay unchanged

Installed localization explicitly grants an extra current and maximum basic-skill
level. The native ability only exposes tooltip fields; its25% intellect item
in `scripts/npc/items.txt` has no verified switch disabling the extra rank. Its
tooltip time420 and item cooldown600 also differ. Merely editing tooltip values
does not establish a progression-safe native ability. Rewriting the upstream
item or relying on guessed C++ overrides is a larger unsafe change.

KEEP/TUNE therefore cannot meet the locked ten-rank/49-point contract, and a
small target conversion does not remove the item rank grant. REPLACE is confined
to D. The new passive preserves knowledge and match-local intellect while using
the existing paid/free-rank system. Its base-intellect percentage is deliberate
tuning rather than a claim of parity with native one-time current-intellect
consumption. No native Edda item or unused legacy innate is granted.

## Original passive boundary and API evidence

The MCP API identifies `GetBaseIntellect` as server-only. Compute the bonus on
the server, cache it and use the existing engine modifier transmitter callbacks
for client stat queries. Getters must never call server APIs or total Intellect,
which would recurse through their own bonus. One intrinsic modifier refreshes
at0.5s, without a global scan, and refreshes immediately on paid ranks. It only
sends/recalculates when the result changes. Base-stat changes/tomes and levels
are read live; death/Break preserve knowledge, and invalid source/illusion
instances clean up. No new manager or account storage is required.

All four active spells remain native. Current E Shard/R control and Q Scepter
ownership come from installed KV/localization. Generic Support Shard healing and
generic ultimate Scepter effects must be suppressed only for the owned kit.
Source numbers are provisional pending real match captures.

## Research and provenance

[Valve's Winter Wyvern page](https://www.dota2.com/hero/winterwyvern) has an
unreadable dynamic body. Installed files are primary. A reference search found
WORLD OF DOTA's custom Edda hero assignment. No exact version/license was
established and no code/custom assets imported. Original D uses verified VScript
stats/transmitter APIs and existing project lifecycle patterns.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_winter_wyvern`; role: Support. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_ww_arctic_burn` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE | NOT_EXPLICIT | winter_wyvern_arctic_burn |
| 2 | `enfos_ww_splinter_blast` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_AOE | NOT_EXPLICIT | winter_wyvern_splinter_blast |
| 3 | `enfos_ww_cold_embrace` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | winter_wyvern_cold_embrace |
| 4 | `enfos_ww_winters_curse` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_DONT_PROC_OTHER_ABILITIES | NOT_EXPLICIT | winter_wyvern_winters_curse |
| 5 | `enfos_ww_eldwurms_edda` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | abilities/heroes/winter_wyvern/d | winter_wyvern_eldwurms_edda |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), [Lua](../../../game/scripts/vscripts/abilities/heroes/winter_wyvern/d.lua), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_winter_wyvern.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `fe3a68b4b0c44c88aa7f01946f90699e29a130eafb52cd5ddb64ac524399cd2a`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/WINTER_WYVERN_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/winterwyvern/winterwyvern.vmdl` |
| IdleExpression | `scenes/winter_wyvern/winter_wyvern_exp_idle_01.vcd` |
| ModelScale | `1.000000` |
| VersusScale | `1.000000` |
| LoadoutScale | `1.000000` |
| SoundSet | `Hero_Winter_Wyvern` |
| Enabled | `1` |
| workshop_guide_name | `Winter Wyvern` |
| Role | `Support,Disabler,Nuker` |
| Rolelevels | `3,2,1` |
| Complexity | `2` |
| Team | `Bad` |
| NewHero | `0` |
| HeroPool1 | `0` |
| HeroOrderID | `110` |
| HeroUnlockOrder | `1` |
| CMEnabled | `1` |
| new_player_enable | `1` |
| SimilarHeroes | `30,64,55` |
| NoCombine | `0` |
| HeroID | `112` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_winter_wyvern.vsndevts` |
| PickSound | `winter_wyvern_winwyv_spawn_01` |
| BanSound | `winter_wyvern_winwyv_anger_07` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_winter_wyvern.vsndevts` |
| HeroSelectSoundEffect | `Hero_Winter_Wyvern.Pick` |
| GibType | `ice` |
| NameAliases | `ww;Auroth` |
| Ability1 | `winter_wyvern_arctic_burn` |
| Ability2 | `winter_wyvern_splinter_blast` |
| Ability3 | `winter_wyvern_cold_embrace` |
| Ability4 | `winter_wyvern_eldwurms_edda` |
| Ability5 | `generic_hidden` |
| Ability6 | `winter_wyvern_winters_curse` |
| Ability10 | `special_bonus_unique_winter_wyvern_5` |
| Ability11 | `special_bonus_attack_damage_30` |
| Ability12 | `special_bonus_unique_winter_wyvern_6` |
| Ability13 | `special_bonus_unique_winter_wyvern_2` |
| Ability14 | `special_bonus_unique_winter_wyvern_1` |
| Ability15 | `special_bonus_unique_winter_wyvern_7` |
| Ability16 | `special_bonus_unique_winter_wyvern_3` |
| Ability17 | `special_bonus_unique_winter_wyvern_4` |
| ArmorPhysical | `1` |
| AttackCapabilities | `DOTA_UNIT_CAP_RANGED_ATTACK` |
| AttackDamageMin | `16` |
| AttackDamageMax | `23` |
| AttackDamageType | `DAMAGE_TYPE_ArmorPhysical` |
| AttackRate | `1.700000` |
| AttackAnimationPoint | `0.250000` |
| AttackAcquisitionRange | `800` |
| AttackRange | `450` |
| ProjectileModel | `particles/units/heroes/hero_winter_wyvern/winter_wyvern_base_attack.vpcf` |
| ProjectileSpeed | `700` |
| AttributePrimary | `DOTA_ATTRIBUTE_INTELLECT` |
| AttributeBaseStrength | `22` |
| AttributeStrengthGain | `2.5` |
| AttributeBaseAgility | `16` |
| AttributeAgilityGain | `1.7` |
| AttributeBaseIntelligence | `26` |
| AttributeIntelligenceGain | `3.6` |
| VisionNighttimeRange | `1200` |
| BaseAttackSpeed | `100` |
| StatusManaRegen | `0.5` |
| BoundsHullName | `DOTA_HULL_SIZE_HERO` |
| particle_folder | `particles/units/heroes/hero_winter_wyvern` |
| MovementCapabilities | `DOTA_UNIT_CAP_MOVE_GROUND` |
| MovementSpeed | `285` |
| HasAggressiveStance | `0` |
| TeamName | `DOTA_TEAM_BADGUYS` |
| CombatClassAttack | `DOTA_COMBAT_CLASS_ATTACK_HERO` |
| CombatClassDefend | `DOTA_COMBAT_CLASS_DEFEND_HERO` |
| UnitRelationshipClass | `DOTA_NPC_UNIT_RELATIONSHIP_TYPE_HERO` |
| VisionDaytimeRange | `1800` |

### Per-ability review leads

- `enfos_ww_arctic_burn`: cast/impact/modifier contract and lifetime.
- `enfos_ww_splinter_blast`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_ww_cold_embrace`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_ww_winters_curse`: target flags, immunity, spell block/reflect if applicable, target loss; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_ww_eldwurms_edda`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Four native aliases plus original Edda knowledge, all ten-rank/free-passive gates,
hidden talents, selection, native Q Scepter/E Shard, native particle/sound
precache and four-language presentation are implemented. D is the sole skill
replacement in this eight-hero source group. It grants no item or extra ranks.

Four focused tests cover installed source/hash and native fields, the actual Lua
passive's base-vs-total stat calculation, all client/server boundaries, rank/base-
stat refresh, unchanged-data network suppression, single interval, death/Break,
invalid source/illusion cleanup, current item state and generic Support isolation.
The content run passes97 tests. The prepared all-roster mock gained verified
server-only base-intellect/stat-recalculation APIs. Initial integration checks
also caught the existing entrypoint validator's declaration-format requirement;
the new class follows the established format, with explicit modifier method
names for ownership inventory. Focused and final full `npm run check` pass.

The final280-slot inventory records177 Lua mocked passes,103 native slots pending
owner Dota and zero failures. All179 owned modifier smoke checks pass. This does
not certify actual base-stat/illusion behavior, item absence or any engine area.
The full check includes wave-pressure and12 installed native Boss source audits.

## Owner acceptance pending

Test Q five-hit flight/burn/current-health behavior and Scepter toggle/drain,
W primary immunity/secondary projectiles, E healing/physical block/Shard buff,
R creep/Boss/forced attacks/duration cap/damage exceptions and D actual base-
intellect growth/ranks/tomes/client display. Confirm no native Edda item or11th
rank appears,49 paid points/free D, death/Break/illusions, item loss/Blessing,
reconnect, dense waves, four locales, native VFX/SFX/cold resources and VConsole.

## Slot 1: `enfos_ww_arctic_burn`

Native counterpart: `winter_wyvern_arctic_burn`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |

## Slot 2: `enfos_ww_splinter_blast`

Native counterpart: `winter_wyvern_splinter_blast`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |

## Slot 3: `enfos_ww_cold_embrace`

Native counterpart: `winter_wyvern_cold_embrace`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |

## Slot 4: `enfos_ww_winters_curse`

Native counterpart: `winter_wyvern_winters_curse`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |

## Slot 5: `enfos_ww_eldwurms_edda`

Original replacement for native Edda knowledge; no native item/rank grant.

Classification: REPLACE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source and replacement boundary inspected. Actual owner Dota acceptance remains pending. |
