# Abaddon

Second source addition in the owner-requested48-to56 expansion. Native hero102,
Universal, Enfos Support. Classification preceded gameplay changes. Source roster
is now50. Actual owner Dota acceptance remains pending.

Primary evidence: [build6989 snapshot](../../audit/ABADDON_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/abaddon_native_hero_6989.txt),
read November23, SourceRevision11264029. Native model, sound/voice banks and all
five ability icons were verified. Actual rendering/audio is a separate gate.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_abaddon_death_coil` / `abaddon_death_coil` | TUNE | Keep native ally heal/speed buff and enemy magical damage/slow. Preserve actual BOTH/HERO\|CREEP flags, nonlethal40% self-cost and barrier interaction. Ten ranks span damage/heal95..320, cooldown8..5, mana50..65, slow/buff duration0.7..1.0. Current Scepter adds400 AoE and native100% attack damage/80% item potency on enemy hits. |
| W | `enfos_abaddon_aphotic_shield` / `abaddon_aphotic_shield` | TUNE | Keep native all-damage barrier, strong dispel and675-radius explosion, including fog restrictions. Ten ranks span absorption120..210, cooldown/recharge12..6, mana110..140. Preserve12s lifetime. Shard returns75% absorbed damage in native675 radius. No baseline charges from removed talents. |
| E | `enfos_abaddon_frostmourne` / `abaddon_frostmourne` | TUNE | Keep current native attack-applied curse,3s duration,0.5s DoT ticks and Break. Ten ranks span slow10..25%, allied attack speed15..30, self22.5..45 and DoT12..36. No obsolete four-hit/silence logic. |
| R | `enfos_abaddon_borrowed_time` / `abaddon_borrowed_time` | TUNE | Keep native strong dispel, damage-to-heal transformation, manual disabled casting and auto activation below400 health while ready. Ten ranks span duration4..6 and cooldown85..65, zero mana. Break disables native automatic activation. No invented Scepter or copied heal listener. |
| D | `enfos_abaddon_withering_mist` / `abaddon_withering_mist` | TUNE | Keep native non-item damage applying5s restoration reduction, increasing as target health falls. Minimum10% stays fixed; ten paid ranks span maximum40..69%, replacing native hero-level scaling. Strip innate/hidden metadata while preserving Break. |

## Current upgrades and native identity

The [official7.42 patch page](https://www.dota2.com/patches/7.42069666) search
extract corroborates the current Mist Coil Scepter attack/AoE upgrade. Installed
KV/localization confirm Q owns Scepter and W owns Shard. Older automatic healing
coils attached to Borrowed Time are obsolete and must not be reconstructed.
The current native curse applies directly on attacks. Old four-hit silence
guides are not the installed behavior.

All five mechanics remain native. No Lua barrier, damage inversion, reflected
damage, curse or additional modifier manager is planned. Enfos generic Support
Shard heal amplification and generic ultimate Scepter bonuses must be suppressed
only for the owned Abaddon expansion kit. Other heroes stay outside that path.

Withering Mist already applies to enemies through non-item damage. Native target
health scaling and source exclusion are retained. The native normal-level cap
informs the provisional40..69% paid-rank maximum; match-only level50 must not
silently apply extra hero-level growth. Actual native rank refresh remains
owner pending. No persistent growth or extra account state is introduced.

Reference corpus search found native Withering Mist in WORLD OF DOTA's hero KV.
Exact source version/license was not established. No external code or custom
assets were imported; that reference does not prove our native alias behavior.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_abaddon`; role: Support. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_abaddon_death_coil` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | abaddon_death_coil |
| 2 | `enfos_abaddon_aphotic_shield` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | abaddon_aphotic_shield |
| 3 | `enfos_abaddon_frostmourne` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | abaddon_frostmourne |
| 4 | `enfos_abaddon_borrowed_time` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE \| DOTA_ABILITY_BEHAVIOR_IGNORE_PSEUDO_QUEUE | NOT_EXPLICIT | abaddon_borrowed_time |
| 5 | `enfos_abaddon_withering_mist` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | abaddon_withering_mist |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_abaddon.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `5fb70fdb7db03d3002bd1bd1c7fe741b1ff3f01845a988e1e4d3a5c58d5794f6`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/ABADDON_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/abaddon/abaddon.vmdl` |
| SoundSet | `Hero_Abaddon` |
| Enabled | `1` |
| Role | `Support,Carry,Durable` |
| Rolelevels | `2,1,2` |
| Complexity | `1` |
| Team | `Bad` |
| HeroID | `102` |
| HeroOrderID | `102` |
| ModelScale | `0.780000` |
| VersusScale | `0.78` |
| LoadoutScale | `0.78` |
| SpectatorLoadoutScale | `0.72` |
| NameAliases | `Abaddon` |
| workshop_guide_name | `Abaddon` |
| PickSound | `abaddon_abad_spawn_01` |
| BanSound | `abaddon_abad_anger_07` |
| NoCombine | `1` |
| CMEnabled | `1` |
| new_player_enable | `1` |
| SimilarHeroes | `57,99,104` |
| LastHitChallengeRival | `npc_dota_hero_chaos_knight` |
| HeroSelectSoundEffect | `Hero_Abaddon.Pick` |
| GibType | `ethereal` |
| GibTintColor | `76 147 148 255` |
| Ability1 | `abaddon_death_coil` |
| Ability2 | `abaddon_aphotic_shield` |
| Ability3 | `abaddon_frostmourne` |
| Ability4 | `abaddon_withering_mist` |
| Ability5 | `generic_hidden` |
| Ability6 | `abaddon_borrowed_time` |
| Ability10 | `special_bonus_unique_abaddon_5` |
| Ability11 | `special_bonus_unique_abaddon_7` |
| Ability12 | `special_bonus_unique_abaddon_6` |
| Ability13 | `special_bonus_unique_abaddon_borrowed_time_cd` |
| Ability14 | `special_bonus_unique_abaddon` |
| Ability15 | `special_bonus_unique_abaddon_4` |
| Ability16 | `special_bonus_unique_abaddon_3` |
| Ability17 | `special_bonus_unique_abaddon_2` |
| ArmorPhysical | `-1` |
| AttackCapabilities | `DOTA_UNIT_CAP_MELEE_ATTACK` |
| AttackDamageMin | `22` |
| AttackDamageMax | `32` |
| BaseAttackSpeed | `100` |
| AttackRate | `1.500000` |
| AttackAnimationPoint | `0.560000` |
| AttackAcquisitionRange | `600` |
| AttackRange | `150` |
| AttributePrimary | `DOTA_ATTRIBUTE_ALL` |
| AttributeBaseStrength | `21` |
| AttributeStrengthGain | `2.6` |
| AttributeBaseAgility | `22` |
| AttributeAgilityGain | `1.5` |
| AttributeBaseIntelligence | `19` |
| AttributeIntelligenceGain | `2.0` |
| StatusManaRegen | `0` |
| StatusHealthRegen | `1` |
| MovementSpeed | `325` |
| MovementTurnRate | `0.600000` |
| HasAggressiveStance | `1` |
| particle_folder | `particles/units/heroes/hero_abaddon` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_abaddon.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_abaddon.vsndevts` |

### Per-ability review leads

- `enfos_abaddon_death_coil`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_abaddon_aphotic_shield`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_abaddon_frostmourne`: intrinsic modifier, Break/illusion behavior, live rank refresh.
- `enfos_abaddon_borrowed_time`: ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_abaddon_withering_mist`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, ten-rank/free-passive gates, hidden talents, selection,
current Q Scepter/W Shard ownership, native particle/sound precache and four-
language presentation are implemented. No custom shield, damage inversion,
curse or additional native-effect listener was introduced.

Three focused tests cover installed source/hash and mechanical metadata,
current item owners, active/consumed/Blessing state and isolation from generic
Support/ultimate bonuses. The content/hero run passes96 tests. The initial full
run caught an accidental test-only49-point expectation edit during roster-count
maintenance. It was restored without changing gameplay. The final `npm run check`
passes with zero failed checks, including wave-pressure and12 native Boss source
audits. The250-slot inventory records176 Lua mocked passes and74 native slots
pending owner acceptance. All actual engine ledgers below remain PENDING.

## Owner acceptance pending

Verify native ally/enemy Q, self-cost under barriers and Borrowed Time, Q
Scepter multi-target attacks/item potency, W strong dispel/barrier/explosion/
Shard under fog, E curse and allied/self speed, R manual/automatic activation,
Break, D non-item damage exclusion/health-dependent reduction and ranks1/5/10.
Include creeps, Bosses, immunity, death, repeated casts, current item state and
Blessing,49 paid points/free passive, reconnect, all four locales, VFX/SFX,
cold resources and VConsole. Source/mocks do not certify these areas.

## Slot 1: `enfos_abaddon_death_coil`

Native counterpart: `abaddon_death_coil`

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

## Slot 2: `enfos_abaddon_aphotic_shield`

Native counterpart: `abaddon_aphotic_shield`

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

## Slot 3: `enfos_abaddon_frostmourne`

Native counterpart: `abaddon_frostmourne`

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

## Slot 4: `enfos_abaddon_borrowed_time`

Native counterpart: `abaddon_borrowed_time`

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

## Slot 5: `enfos_abaddon_withering_mist`

Native counterpart: `abaddon_withering_mist`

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
