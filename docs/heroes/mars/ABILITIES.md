# Mars

Third source unit of the agent-selected expansion, Enfos Tank. Native hero129,
Strength. Source integration expands the enabled roster to47. The classifications
below were recorded before gameplay changes. Actual Dota acceptance remains
pending. Kunkka/Fighter remains the fourth planned addition.

[Installed build6989 snapshot](../../audit/MARS_NATIVE_SOURCE_2026-11-23.json)
and [LF-normalized native source](../../audit/sources/mars_native_hero_6989.txt)
were read on November23. They preserve source/hash/build, actual native IDs,
behavior/target flags and upgrade fields. Model, sound bank and four distinct
ability icons exist. The native `mars_dauntless` spell icon is absent. The
independent Enfos passive uses the verified `mars_bulwark` shield icon.
The actual `particles/units/heroes/hero_mars` folder has143 entries.

| Slot | Native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q `enfos_mars_spear` | `mars_spear` | TUNE | Preserve native line projectile, impale and surface pin. Ten ranks reach native damage325, stun2.2 and range1200, with cooldown14..11. Keep the native Shard impale/fire trail fields. |
| W `enfos_mars_gods_rebuke` | `mars_gods_rebuke` | TUNE | Preserve the directional physical attack/crit, displacement and slow. Ten ranks reach native crit280%, radius575 and cooldown8, with the installed hero bonus retained for native Bosses. |
| E `enfos_mars_bulwark` | `mars_bulwark` | TUNE | Installed behavior is POINT/IMMEDIATE, so retain it. Ten ranks reach native front70%/side35% physical attack reduction. Preserve direction locking, redirection and move penalty; do not restore obsolete soldier Scepter values. |
| R `enfos_mars_arena_of_blood` | `mars_arena_of_blood` | TUNE | Preserve native ring, soldiers, spear interactions and Scepter arena kill rewards. Ten ranks reach native spear damage260 and cooldown85. Keep duration5.5, radius550 and14 warriors, plus installed item increments. |
| D `enfos_mars_dauntless` | `mars_dauntless` | PVE-CONVERT | Preserve native hero-outnumbering percentage regeneration through a ten-rank alias. Add a hero-local Lua modifier solely for ordinary wave enemies, with local ally/creep queries at0.5seconds, a six-extra-creep ceiling and break/death/ability-loss cleanup. |

## Dauntless evidence and conversion boundary

Installed English localization explicitly says enemy heroes and marks
`health_regen_per_enemy` as a percentage. The native value is50 with radius900.
A flat50 HP/second per creep or a percent-max-health heal would change its
meaning. The implemented source keeps native hero regeneration10..50% across ten
ranks. The additional creep curve is2..12% per extra qualifying wave creep,
limited to six, for a maximum72% additional regeneration amplification. Count
ordinary hostile wave units for the defending team, subtract nearby real allied
heroes (including self), and exclude native hero Bosses from the added path.
The native ability retains the hero/Boss portion.

Use a uniquely named modifier with a replicated count. Its getter reads current
rank values and returns zero under Break, death or invalid ability state.
Restore must be server-only and idempotent. Reuse the existing spawn/innate
integration and Lua registration paths. It creates one bounded modifier per
Mars, with spatial queries and an early count ceiling. No new global scans or
unit manager are required. All numerical seeds remain provisional.

The API corpus verifies `MODIFIER_PROPERTY_HP_REGEN_AMPLIFY_PERCENTAGE=52`
uses `GetModifierHPRegenAmplify_Percentage` on both sides. The distinct
`MODIFIER_PROPERTY_HEALTH_REGEN_PERCENTAGE` is percent-max-health regeneration
and is outside this design.

## Current upgrade evidence

Spear declares Shard and its additional impale target, fire trail and slow.
Arena declares Scepter, cooldown reduction, extra duration and arena kill
benefits. Bulwark's old Scepter tooltip mentions soldiers, but its installed
soldier special objects are empty. Preserve the current native data. Native
aliases, creep/Boss impale, pin surfaces, Arena kill qualification, rank refresh,
item acquisition/loss/Blessing, death, reconnect, VFX/SFX, cold resources and
VConsole require owner Dota testing. Do not infer a completed interaction from
metadata or the older tooltip.

Valve's dynamic hero page yielded no readable ability text. Reference corpus
search found no Dauntless implementation. Use installed Valve behavior and an
original bounded creep extension. No external custom-game code/assets imported.

## Source validation, 2026-11-23

Five native aliases, hero selection, free passive integration, gates, hidden
talents, EN/TR/RU/zh-CN tooltips and native particle/sound precache are installed.
The [creep extension](../../../game/scripts/vscripts/abilities/heroes/mars/integration.lua)
is restored by the existing innate path. It uses one persistent modifier and
0.5-second local queries, excludes Bosses and controlled/converted wave units,
and stops examining qualifying creeps at the ally-plus-six count. Its replicated
count serves client getters without queries. Native heroes remain entirely on
the native Dauntless path.

Three focused tests verify installed metadata, Break/death/revival, current rank
values, client safety, bounded examination, repeated restore, stale ability
replacement and invalidation, plus active/consumed/Blessing upgrade state and
suppression of duplicate generic Tank and ultimate bonuses. Existing Gyrocopter,
Lifestealer and Oracle upgrade regressions also pass. Full `npm run check` reports
zero failed checks. Automated evidence does not certify native alias linkage,
Dauntless C++ identity, current rank refresh or any actual engine visuals.

Owner acceptance must check all five spells, allied hero subtraction, creep and
Boss interactions, Spear pin/Shard trails, point Bulwark, Arena/Scepter rewards,
native+creep regeneration stacking, Break, death, replacement/reconnect and cold
resources. All per-area engine ledgers below remain PENDING.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_mars`; role: Tank. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_mars_spear` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_DIRECTIONAL | NOT_EXPLICIT | mars_spear |
| 2 | `enfos_mars_gods_rebuke` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_NORMAL_WHEN_STOLEN | NOT_EXPLICIT | mars_gods_rebuke |
| 3 | `enfos_mars_bulwark` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE | NOT_EXPLICIT | mars_bulwark |
| 4 | `enfos_mars_arena_of_blood` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_AOE | NOT_EXPLICIT | mars_arena_of_blood |
| 5 | `enfos_mars_dauntless` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | mars_bulwark |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_mars.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `037e8ef990df1dd8deabf7e07258211fed44ef7933ae5a1e380bd26f4549fc24`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/MARS_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/mars/mars.vmdl` |
| IdleExpression | `scenes/mars/mars_exp_idle_01.vcd` |
| SoundSet | `Hero_Mars` |
| Enabled | `1` |
| Role | `Carry,Initiator,Disabler,Durable` |
| Rolelevels | `1,2,2,3` |
| Complexity | `1` |
| Team | `Good` |
| HeroID | `129` |
| HeroOrderID | `117` |
| ModelScale | `0.900000` |
| VersusScale | `0.9` |
| LoadoutScale | `0.9` |
| NameAliases | `mars` |
| workshop_guide_name | `Mars` |
| PickSound | `mars_pick` |
| BanSound | `mars_ban` |
| CMEnabled | `1` |
| SimilarHeroes | `23,99,97` |
| LastHitChallengeRival | `npc_dota_hero_centaur` |
| HeroSelectSoundEffect | `Hero_Mars.Pick` |
| GibType | `default` |
| Ability1 | `mars_spear` |
| Ability2 | `mars_gods_rebuke` |
| Ability3 | `mars_bulwark` |
| Ability4 | `mars_dauntless` |
| Ability5 | `generic_hidden` |
| Ability6 | `mars_arena_of_blood` |
| Ability10 | `special_bonus_unique_mars_bulwark_damage_reduction` |
| Ability11 | `special_bonus_mp_regen_150` |
| Ability12 | `special_bonus_unique_mars_rebuke_cooldown` |
| Ability13 | `special_bonus_unique_mars_spear_bonus_damage` |
| Ability14 | `special_bonus_unique_mars_arena_of_blood_damage` |
| Ability15 | `special_bonus_unique_mars_spear_stun_duration` |
| Ability16 | `special_bonus_unique_mars_gods_rebuke_extra_crit` |
| Ability17 | `special_bonus_unique_mars_arena_of_blood_hp_regen` |
| ArmorPhysical | `0` |
| AttackCapabilities | `DOTA_UNIT_CAP_MELEE_ATTACK` |
| AttackDamageMin | `26` |
| AttackDamageMax | `34` |
| AttackRate | `1.800000` |
| AttackAnimationPoint | `0.40000` |
| AttackAcquisitionRange | `600` |
| AttackRange | `250` |
| AttributePrimary | `DOTA_ATTRIBUTE_STRENGTH` |
| AttributeBaseStrength | `23` |
| AttributeStrengthGain | `3.700000` |
| AttributeBaseAgility | `18` |
| AttributeAgilityGain | `1.7` |
| AttributeBaseIntelligence | `21` |
| AttributeIntelligenceGain | `2.4` |
| StatusManaRegen | `0.5` |
| MovementSpeed | `310` |
| MovementTurnRate | `0.800000` |
| HasAggressiveStance | `1` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_mars.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_mars.vsndevts` |

### Per-ability review leads

- `enfos_mars_spear`: world position, travel/impact timing and radius alignment.
- `enfos_mars_gods_rebuke`: world position, travel/impact timing and radius alignment.
- `enfos_mars_bulwark`: world position, travel/impact timing and radius alignment.
- `enfos_mars_arena_of_blood`: world position, travel/impact timing and radius alignment; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_mars_dauntless`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_mars_spear`

Native counterpart: `mars_spear`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |

Change/test record: Classification preceded source integration on2026-11-23; see source validation above.

## Slot 2: `enfos_mars_gods_rebuke`

Native counterpart: `mars_gods_rebuke`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |

Change/test record: Classification preceded source integration on2026-11-23; see source validation above.

## Slot 3: `enfos_mars_bulwark`

Native counterpart: `mars_bulwark`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |

Change/test record: Classification preceded source integration on2026-11-23; see source validation above.

## Slot 4: `enfos_mars_arena_of_blood`

Native counterpart: `mars_arena_of_blood`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |

Change/test record: Classification preceded source integration on2026-11-23; see source validation above.

## Slot 5: `enfos_mars_dauntless`

Native counterpart: `mars_dauntless`

Classification: PVE-CONVERT

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source integrated and automated checks passed. Actual Dota acceptance remains pending. |

Change/test record: Classification preceded source integration on2026-11-23; see source validation above.
