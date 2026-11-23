# Bloodseeker

Fourth source addition in the owner-requested48-to56 expansion. Native hero4,
Agility, Enfos Fighter. Classification preceded gameplay changes. Source roster
is now52. Actual owner Dota acceptance remains pending.

Primary evidence: [build6989 snapshot](../../audit/BLOODSEEKER_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/bloodseeker_native_hero_6989.txt),
read November23, SourceRevision11264029. Model, sound/voice banks and all five
icons were verified. Native resource presence does not establish VFX/SFX PASS.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_bs_bloodrage` / `bloodseeker_bloodrage` | TUNE | Keep native immediate self buff, nonlethal1.2% health/second cost, duration8 and zero mana. Ten ranks span attack speed55..130, spell amplification12..24% and cooldown14..8. Preserve Shard1.5% target-max-health pure attack damage, without adding healing or ally casting. |
| W | `enfos_bs_blood_bath` / `bloodseeker_blood_bath` | TUNE | Keep native delayed pure area ritual/silence, radius600, range1500, delay2.6 plus cast0.3. Ten ranks span damage100..265, silence3..6, cooldown15..12 and mana90..120. Keep baseline heal/strong-dispel fields0. |
| E | `enfos_bs_thirst` / `bloodseeker_thirst` | TUNE | Keep native hero-wound movement/vision/True Sight and max-speed unlock, with ten movement ranks12..36%. Preserve health thresholds100/25, hero stacking,4s death linger, illusion exclusion and Break. Ordinary creeps do not trigger it; native hero Bosses retain that interaction. No guessed active facet or Lua global scan. |
| R | `enfos_bs_rupture` / `bloodseeker_rupture` | TUNE | Already targets HERO and BASIC. Keep native10% current-health initial pure damage, movement45..55% and damage_cap_amount200 metadata. Ten ranks span duration7..11, cooldown75..65 and mana125..225. Preserve Scepter+5 initial percentage,2 charges and cooldown-10, without copied distance tracking or Boss caps. |
| D | `enfos_bs_sanguivore` / `bloodseeker_sanguivore` | TUNE | Keep native kill heal30 plus killed-unit health percentage, creep reduction40% and nearby allied hero-kill half heal. Strip innate/hidden UI and replace hero-level growth with ten paid healing ranks1.5..45%. Preserve Break. Talent overheal barrier and pure-damage lifesteal remain0. |

## PvE and current upgrade boundary

Normal waves use creature units. Boss planning in
`game/scripts/vscripts/waves/wave_definitions.lua` resolves every Boss slot to a
real native `npc_dota_hero_*` name before spawning. Thirst therefore retains
its native hero/Boss-wound purpose, while Sanguivore provides wave-kill sustain.
Actual native recognition/stacking must still be verified in Dota. Do not claim
that ordinary creeps contribute Thirst or add an invisible creep bonus.

Rupture already accepts BASIC in installed KV, so no target conversion is needed.
Native current-health opening damage, path damage, displacement/teleport rules,
purge/immunity, native cap metadata and cleanup remain engine owned. No Lua
distance thinker or secondary damage event is planned. All numbers are
provisional seeds until real match measurements are available.

The active native slots assign Q/W/E/Sanguivore/R, with generic_hidden in slot4.
An unassigned Blood Mist definition remains in the source with Scepter grant
metadata and older text. Current Rupture explicitly owns Scepter charges/damage/
cooldown and current native hero slots do not assign Blood Mist. Keep it
unassigned rather than guessing an additional button. Q owns Shard1.5%, matching
installed data rather than older web summaries. Suppress generic Fighter Shard
attack speed/slow and generic ultimate Scepter bonuses only for the owned kit.

## Research and provenance

[Valve's Bloodseeker page](https://www.dota2.com/hero/bloodseeker) search text
corroborates hero-wound Thirst and current-health Rupture. Installed localization
is primary for all damage/heal and upgrade semantics. A reference search found
native Sanguivore and Rupture in Watcher of Samsara's exported hero KV. No exact
version/license was established, no code/custom assets imported and no engine
alias behavior inferred from the reference.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_bloodseeker`; role: Fighter. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_bs_bloodrage` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE | NOT_EXPLICIT | bloodseeker_bloodrage |
| 2 | `enfos_bs_blood_bath` | 10 | DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_POINT | NOT_EXPLICIT | bloodseeker_blood_bath |
| 3 | `enfos_bs_thirst` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | bloodseeker_thirst |
| 4 | `enfos_bs_rupture` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | bloodseeker_rupture |
| 5 | `enfos_bs_sanguivore` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | bloodseeker_sanguivore |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_bloodseeker.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `f3351c59daab2586617014b72f992ef7f79bb36ec9b14d165584760a9d19c23a`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/BLOODSEEKER_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/blood_seeker/blood_seeker.vmdl` |
| IdleExpression | `scenes/bloodseeker/bloodseeker_exp_idle_01.vcd` |
| SoundSet | `Hero_Bloodseeker` |
| PickSound | `bloodseeker_blod_spawn_01` |
| BanSound | `bloodseeker_blod_anger_06` |
| Enabled | `1` |
| BotImplemented | `1` |
| HeroUnlockOrder | `3` |
| Role | `Carry,Disabler,Nuker,Initiator` |
| Rolelevels | `1,1,1,1` |
| Complexity | `1` |
| Team | `Bad` |
| HeroID | `4` |
| HeroOrderID | `47` |
| ModelScale | `0.880000` |
| VersusScale | `0.88` |
| LoadoutScale | `0.88` |
| SpectatorLoadoutScale | `1.05` |
| HeroGlowColor | `247 60 12` |
| CMEnabled | `1` |
| NameAliases | `bs` |
| workshop_guide_name | `Bloodseeker` |
| LastHitChallengeRival | `npc_dota_hero_juggernaut` |
| HeroSelectSoundEffect | `Hero_Bloodseeker.Pick` |
| GibType | `default` |
| new_player_enable | `1` |
| SimilarHeroes | `54,93,63` |
| Ability1 | `bloodseeker_bloodrage` |
| Ability2 | `bloodseeker_blood_bath` |
| Ability3 | `bloodseeker_thirst` |
| Ability4 | `generic_hidden` |
| Ability5 | `bloodseeker_sanguivore` |
| Ability6 | `bloodseeker_rupture` |
| Ability10 | `special_bonus_hp_200` |
| Ability11 | `special_bonus_unique_bloodseeker_5` |
| Ability12 | `special_bonus_unique_bloodseeker` |
| Ability13 | `special_bonus_unique_bloodseeker_2` |
| Ability14 | `special_bonus_unique_bloodseeker_3` |
| Ability15 | `special_bonus_agility_15` |
| Ability16 | `special_bonus_unique_bloodseeker_7` |
| Ability17 | `special_bonus_unique_bloodseeker_4` |
| ArmorPhysical | `2` |
| AttackCapabilities | `DOTA_UNIT_CAP_MELEE_ATTACK` |
| AttackDamageMin | `35` |
| AttackDamageMax | `41` |
| AttackRate | `1.700000` |
| AttackAnimationPoint | `0.430000` |
| AttackAcquisitionRange | `600` |
| AttackRange | `150` |
| AttributePrimary | `DOTA_ATTRIBUTE_AGILITY` |
| AttributeBaseStrength | `24` |
| AttributeStrengthGain | `2.700000` |
| AttributeBaseAgility | `24` |
| AttributeAgilityGain | `3.100000` |
| AttributeBaseIntelligence | `17` |
| AttributeIntelligenceGain | `2.0` |
| MovementSpeed | `290` |
| BoundsHullName | `DOTA_HULL_SIZE_HERO` |
| particle_folder | `particles/units/heroes/hero_bloodseeker` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_bloodseeker.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_bloodseeker.vsndevts` |

### Per-ability review leads

- `enfos_bs_bloodrage`: cast/impact/modifier contract and lifetime.
- `enfos_bs_blood_bath`: world position, travel/impact timing and radius alignment.
- `enfos_bs_thirst`: intrinsic modifier, Break/illusion behavior, live rank refresh.
- `enfos_bs_rupture`: target flags, immunity, spell block/reflect if applicable, target loss; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_bs_sanguivore`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, ten-rank/free-passive gates, hidden talents, selection,
current Q Shard/R Scepter ownership, native particle/sound precache and four-
language presentation are implemented. Thirst retains its hero-only scope and
Sanguivore its native wave-kill sustain. No distance, healing or extra damage
listener and no Blood Mist auxiliary were added.

Three focused tests cover installed source/hash, actual targets/health/damage
metadata, no talent shield/lifesteal grants, paid-rank healing, native upgrade
state and generic Fighter/ultimate suppression. The content run passes96 tests.
Full `npm run check` passes with zero failed checks, including wave-pressure and
12 native Boss source audits. Its260-slot inventory records176 Lua mocked passes
and84 native slots pending actual owner Dota acceptance. All engine ledgers
below remain PENDING.

## Owner acceptance pending

Verify all ten ranks/free D/49 paid points, Q nonlethal self cost and Shard,
W delayed hit/silence, native Thirst on wounded hero Bosses/illusions, R opening
damage and moving/stationary creature/Boss targets, teleports/displacements,
Scepter charges/Blessing/loss and D creep/hero/nearby allied-kill healing.
Check Break, death, repeated casts, reconnect, peak-wave cost, all locales,
native effects/audio/cold resources and VConsole. No source test certifies these.

## Slot 1: `enfos_bs_bloodrage`

Native counterpart: `bloodseeker_bloodrage`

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

## Slot 2: `enfos_bs_blood_bath`

Native counterpart: `bloodseeker_blood_bath`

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

## Slot 3: `enfos_bs_thirst`

Native counterpart: `bloodseeker_thirst`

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

## Slot 4: `enfos_bs_rupture`

Native counterpart: `bloodseeker_rupture`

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

## Slot 5: `enfos_bs_sanguivore`

Native counterpart: `bloodseeker_sanguivore`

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
