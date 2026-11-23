# Queen of Pain

Fifth source addition in the owner-requested48-to56 expansion. Native hero39,
Intelligence, Enfos Mage. Classification preceded gameplay changes. Source roster
is now53. Actual owner Dota acceptance remains pending.

Primary evidence: [build6989 snapshot](../../audit/QUEEN_OF_PAIN_NATIVE_SOURCE_2026-11-23.json)
and [native archive](../../audit/sources/queenofpain_native_hero_6989.txt), read
November23, SourceRevision11264029. Native model, sound/voice banks and four
active spell icons were verified. The Succubus spell icon is absent. The visible
Enfos D uses verified native `leoric_lifesteal_aura`, a lifesteal symbol. Actual
spell/modifier icons, rendering and sound acceptance remain pending.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_qop_shadow_strike` / `queenofpain_shadow_strike` | TUNE | Keep native targeted dagger, magical initial/periodic damage, gradual slow recovery and deny rules. Ten ranks span initial50..140, tick25..100, slow-25..-55, range450..600, cooldown11..5 and mana100..115. Preserve13s duration and3s ticks. Scepter keeps300 AoE and hero-only expiry/reapply Scream. |
| W | `enfos_qop_blink` / `queenofpain_blink` | TUNE | Keep native point/root/overshoot teleport, projectile dodge and min range200. Ten ranks span range1075..1300 and cooldown12..6, mana65. Keep Shard125 damage,300 radius and1.75s silence at origin and destination. No manual teleport/listeners. |
| E | `enfos_qop_scream_of_pain` / `queenofpain_scream_of_pain` | TUNE | Keep native no-target magical projectiles, speed900/radius600, invisibility hits and nondisjointable delivery. Ten ranks span90..345 damage and cooldown7.5..6, mana120. Preserve25% real-hero damage reflection, nonlethal/pre-mitigation behavior and illusion/no-reflection/no-lifesteal exclusions. |
| R | `enfos_qop_sonic_wave` / `queenofpain_sonic_wave` | TUNE | Keep native directional pure wave and knockback350 over1.4s, speed900, length900 and100..450 width. Ten ranks span damage325..585, cooldown105..75 and mana250..550. No generic Scepter or guessed Boss cap. |
| D | `enfos_qop_succubus` / `queenofpain_succubus` | TUNE | Preserve native distance-dependent spell lifesteal and extension of spell lifesteal to pure damage. Ten paid ranks span far1..3% and close5..17%, with native close150/max800 radii, reflected-lifesteal0 and Break. Strip Innate/UI metadata and use verified lifesteal icon. |

## Native coupling and PvE boundary

Q already targets HERO and BASIC. Its current Scepter poison gains an AoE, but
the installed description specifically restricts expiry/reapply Scream to enemy
heroes. Preserve that path for native hero Bosses, while ordinary creatures
retain AoE poison. Do not promise creep-expiry screams or create manual Scream
casts. Q-to-E native alias lookup is an owner runtime gate.

Current native Scream explicitly reflects25% of damage dealt to real heroes.
This is not an unassigned Masochist facet: it appears in the active skill's
installed KV/localization. It is nonlethal, ignores illusion damage and cannot
lifesteal or reflect again. Preserve the native path with Succubus rather than
adding healing/damage listeners that could create a loop.

The active native slot is Succubus. Unassigned Masochist and Bondage definitions
do not authorize additional amplification, self-damage or reflect auras. D's
near/far lifesteal seeds remain provisional, with fixed native radii and no
extra account growth. Generic Mage Shard and ultimate Scepter bonuses must be
suppressed only for this owned expansion kit. No auxiliary native buttons.
Installed localization labels `spell_lifesteal` as MINIMUM and
`spell_lifesteal_close` as MAXIMUM, confirming the two authored endpoints.

## Research and provenance

[Valve's Queen of Pain page](https://www.dota2.com/hero/queenofpain/) search text
corroborates pure-damage spell-lifesteal support. Installed KV/localization are
primary for current values and Scream cost. Reference search found native
Succubus overrides in Aghanim's Pathfinders. No exact version/license was
established, no code/assets imported and no engine linkage inferred.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_queenofpain`; role: Mage. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_qop_shadow_strike` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | queenofpain_shadow_strike |
| 2 | `enfos_qop_blink` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_ROOT_DISABLES \| DOTA_ABILITY_BEHAVIOR_OVERSHOOT | NOT_EXPLICIT | queenofpain_blink |
| 3 | `enfos_qop_scream_of_pain` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET | NOT_EXPLICIT | queenofpain_scream_of_pain |
| 4 | `enfos_qop_sonic_wave` | 10 | DOTA_ABILITY_BEHAVIOR_DIRECTIONAL \| DOTA_ABILITY_BEHAVIOR_POINT | NOT_EXPLICIT | queenofpain_sonic_wave |
| 5 | `enfos_qop_succubus` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | leoric_lifesteal_aura |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_queenofpain.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `1881db80c277b972abd61503c2f42d8c00dc0fce45aa729f536f617c72420aee`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/QUEEN_OF_PAIN_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/queenofpain/queenofpain.vmdl` |
| SoundSet | `Hero_QueenOfPain` |
| Enabled | `1` |
| HeroUnlockOrder | `1` |
| Role | `Carry,Nuker,Escape` |
| Rolelevels | `1,3,3` |
| Complexity | `2` |
| Team | `Bad` |
| HeroID | `39` |
| HeroOrderID | `51` |
| ModelScale | `0.840000` |
| VersusScale | `0.84` |
| LoadoutScale | `0.84` |
| SpectatorLoadoutScale | `0.91` |
| HeroGlowColor | `175 41 128` |
| CMEnabled | `1` |
| PickSound | `queenofpain_pain_spawn_04` |
| BanSound | `queenofpain_pain_anger_03` |
| NameAliases | `qop;Akasha` |
| workshop_guide_name | `Queen of Pain` |
| new_player_enable | `1` |
| SimilarHeroes | `25,21,13` |
| LastHitChallengeRival | `npc_dota_hero_vengefulspirit` |
| HeroSelectSoundEffect | `Hero_QueenOfPain.Pick` |
| GibType | `default` |
| Ability1 | `queenofpain_shadow_strike` |
| Ability2 | `queenofpain_blink` |
| Ability3 | `queenofpain_scream_of_pain` |
| Ability4 | `queenofpain_succubus` |
| Ability5 | `generic_hidden` |
| Ability6 | `queenofpain_sonic_wave` |
| Ability10 | `special_bonus_unique_queen_of_pain_1` |
| Ability11 | `special_bonus_strength_7` |
| Ability12 | `special_bonus_unique_queen_of_pain_4` |
| Ability13 | `special_bonus_attack_damage_35` |
| Ability14 | `special_bonus_unique_queen_of_pain_2` |
| Ability15 | `special_bonus_unique_queen_of_pain_3` |
| Ability16 | `special_bonus_unique_queen_of_pain_6` |
| Ability17 | `special_bonus_unique_queen_of_pain_7` |
| ArmorPhysical | `0` |
| AttackCapabilities | `DOTA_UNIT_CAP_RANGED_ATTACK` |
| AttackDamageMin | `26` |
| AttackDamageMax | `32` |
| AttackRate | `1.500000` |
| AttackAnimationPoint | `0.560000` |
| AttackAcquisitionRange | `800` |
| AttackRange | `550` |
| ProjectileModel | `particles/units/heroes/hero_queenofpain/queen_base_attack.vpcf` |
| ProjectileSpeed | `1500` |
| AttributePrimary | `DOTA_ATTRIBUTE_INTELLECT` |
| AttributeBaseStrength | `20` |
| AttributeStrengthGain | `2.4` |
| AttributeBaseAgility | `20` |
| AttributeAgilityGain | `2.5` |
| AttributeBaseIntelligence | `25` |
| AttributeIntelligenceGain | `3.7` |
| MovementSpeed | `290` |
| HasAggressiveStance | `1` |
| particle_folder | `particles/units/heroes/hero_queenofpain` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_queenofpain.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_queenofpain.vsndevts` |

### Per-ability review leads

- `enfos_qop_shadow_strike`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_qop_blink`: world position, travel/impact timing and radius alignment.
- `enfos_qop_scream_of_pain`: cast/impact/modifier contract and lifetime.
- `enfos_qop_sonic_wave`: world position, travel/impact timing and radius alignment; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_qop_succubus`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, ten-rank/free-passive gates, hidden talents, selection,
current Q Scepter/W Shard ownership, verified icon fallback, native particle/
sound precache and four-language presentation are implemented. Native dagger,
Scream reflection and Succubus healing remain engine-owned without Lua replicas.

Three focused tests cover installed source/hash, native coupling/metadata,
reflection and pure-lifesteal fields, missing-icon fallback, item state and
suppression of generic Mage/ultimate bonuses. The content run passes96 tests.
Full `npm run check` passes with zero failed checks, including wave-pressure
and12 native Boss source audits. Its265-slot inventory records176 Lua mocked
passes and89 native slots pending owner Dota acceptance. All engine ledgers
below remain PENDING.

## Owner acceptance pending

Test all ten ranks/free D/49 paid points, Q poison/reset/deny and native Scepter
hero-only Scream versus creature AoE, rooted/overshoot Blink and two Shard hits,
E invisible/nondisjointable targets and nonlethal hero reflection, R pure damage/
knockback and D near/far lifesteal including pure damage. Verify no reflection
healing loop, Break, death, recasts, item loss/Blessing, reconnect, cold resources,
both ability/modifier icon fallback, four locales, VFX/SFX and VConsole.

## Slot 1: `enfos_qop_shadow_strike`

Native counterpart: `queenofpain_shadow_strike`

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

## Slot 2: `enfos_qop_blink`

Native counterpart: `queenofpain_blink`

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

## Slot 3: `enfos_qop_scream_of_pain`

Native counterpart: `queenofpain_scream_of_pain`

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

## Slot 4: `enfos_qop_sonic_wave`

Native counterpart: `queenofpain_sonic_wave`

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

## Slot 5: `enfos_qop_succubus`

Native counterpart: `queenofpain_succubus`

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
