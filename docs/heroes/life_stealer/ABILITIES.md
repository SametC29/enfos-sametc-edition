# Lifestealer

Second source unit in the agent-selected Gyrocopter/Lifestealer/Mars/Kunkka
working roster, following the unanswered optional preference. Enfos Carry,
native hero54, Strength. The expansion goes from45 to46 enabled heroes, with
ten Carries and nine per other role. Actual engine acceptance stays pending.

[Installed build6989 snapshot](../../audit/LIFESTEALER_NATIVE_SOURCE_2026-11-23.json)
and [LF-normalized native file](../../audit/sources/life_stealer_native_hero_6989.txt)
were read on November23. The snapshot contains original and archive hashes,
native fields, full ability definitions and verified model/sound/icon paths.

| Slot | Native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q `enfos_ls_rage` | `life_stealer_rage` | TUNE | Preserve native debuff immunity,80% magic resistance and self-cast. Spread duration3..6, movement6..15 and cooldown21..18 across ten ranks. |
| W `enfos_ls_open_wounds` | `life_stealer_open_wounds` | TUNE | Native HERO+BASIC target already supports waves. Preserve seven-second healing-on-damage and its native slow sequence. Spread heal20..50, cast range300..600 and cooldown30..15 across ten ranks. |
| E `enfos_ls_feast` | `life_stealer_feast` | TUNE | Preserve native physical max-health attack damage and healing, Break and kill-based match-local health growth. Ten ranks run1.45..3.25%. Keep one health per creep and ten per hero, with engine Boss behavior tested separately. |
| R `enfos_ls_infest` | `life_stealer_infest` | TUNE | Preserve native CUSTOM host validity, regeneration, control/exit, normal-creep consumption and its native Scepter/Shard. Spread explosion150..400, host health400..1200, regen2..4 and cooldown80..50. Do not introduce a Lua execute or replace the native target filter. |
| D `enfos_ls_ghoul_frenzy` | `life_stealer_ghoul_frenzy` | TUNE | Expose one breakable paid passive. Movement1.5..15 and attack speed20..200 across ten ranks, with a free first rank. Remove hidden/Innate/not-learnable and hero-level increments. |

All numerical seeds are provisional. Existing native immunity/dispel/attack
rules and the Boss framework remain the behavior owners. The native Infest
Scepter enemy-hero duration and cooldown, and Shard's blood/Open Wounds, are
preserved. Consume occupies native slot6 and remains engine-managed. Its
Infest association and Shard's alias lookup need owner engine evidence.
Normal creeps, native hero Bosses, target loss, host/caster death and late
resource callbacks are distinct tests. There is no Elite-wave framework.

## Host-control dependency found before implementation

The existing CreepAI thinker advances waypoints, orders attacks against the
defending team and invokes LifeCore without checking current player control.
Infest's installed native description explicitly supports controlling a creep.
The public Lua API confirms `IsControllableByAnyPlayer` and `GetTeamNumber`.
Reproduce a player-controlled or allied wave unit at its final waypoint in a
mock before adding a focused ownership guard. Keep its wave handle registered
and its original route available for control loss. Actual native Infest host
ownership remains owner-runtime evidence.

Valve's hero page yielded no readable dynamic text. The Workshop corpus search
found Pathfinders2208582400 creature/transition effects using Infest particles,
which does not establish a player-kit or control solution. Reference-only,
without imported custom-game code or assets.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_life_stealer`; role: Carry. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_ls_rage` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE | NOT_EXPLICIT | life_stealer_rage |
| 2 | `enfos_ls_open_wounds` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | life_stealer_open_wounds |
| 3 | `enfos_ls_feast` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | life_stealer_feast |
| 4 | `enfos_ls_infest` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_DONT_RESUME_ATTACK | NOT_EXPLICIT | life_stealer_infest |
| 5 | `enfos_ls_ghoul_frenzy` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | life_stealer_ghoul_frenzy |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_life_stealer.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `d4c1c71d9e1241381828e9b9e544ddab5c677fbabf41c11240f4fe503b9b3ca8`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/LIFESTEALER_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/life_stealer/life_stealer.vmdl` |
| IdleExpression | `scenes/life_stealer/life_stealer_exp_idle_01.vcd` |
| SoundSet | `Hero_LifeStealer` |
| IdleSoundLoop | `Hero_LifeStealer.IdleLoop` |
| Enabled | `1` |
| HeroUnlockOrder | `1` |
| Role | `Carry,Durable,Escape,Disabler` |
| Rolelevels | `2,2,1,1` |
| Complexity | `2` |
| Team | `Bad` |
| HeroID | `54` |
| HeroOrderID | `61` |
| ModelScale | `0.810000` |
| VersusScale | `0.81` |
| SpectatorLoadoutScale | `0.87` |
| HeroGlowColor | `209 4 1` |
| CMEnabled | `1` |
| PickSound | `life_stealer_lifest_spawn_01` |
| BanSound | `life_stealer_lifest_anger_05` |
| NameAliases | `ls;Naix` |
| workshop_guide_name | `Lifestealer` |
| new_player_enable | `1` |
| SimilarHeroes | `104,28,93` |
| LastHitChallengeRival | `npc_dota_hero_skeleton_king` |
| HeroSelectSoundEffect | `Hero_LifeStealer.Pick` |
| GibType | `default` |
| Ability1 | `life_stealer_rage` |
| Ability2 | `life_stealer_open_wounds` |
| Ability3 | `life_stealer_feast` |
| Ability4 | `life_stealer_ghoul_frenzy` |
| Ability5 | `generic_hidden` |
| Ability6 | `life_stealer_infest` |
| Ability7 | `life_stealer_consume` |
| Ability10 | `special_bonus_all_stats_4` |
| Ability11 | `special_bonus_movement_speed_15` |
| Ability12 | `special_bonus_unique_lifestealer_infest_damage` |
| Ability13 | `special_bonus_unique_lifestealer_4` |
| Ability14 | `special_bonus_unique_lifestealer_infest_target_bonus` |
| Ability15 | `special_bonus_unique_lifestealer_6` |
| Ability16 | `special_bonus_unique_lifestealer_3` |
| Ability17 | `special_bonus_unique_lifestealer` |
| ArmorPhysical | `1` |
| AttackCapabilities | `DOTA_UNIT_CAP_MELEE_ATTACK` |
| AttackDamageMin | `23` |
| AttackDamageMax | `29` |
| AttackRate | `1.7000` |
| AttackAnimationPoint | `0.390000` |
| AttackAcquisitionRange | `600` |
| AttackRange | `150` |
| BaseAttackSpeed | `120` |
| AttributePrimary | `DOTA_ATTRIBUTE_STRENGTH` |
| AttributeBaseStrength | `23` |
| AttributeStrengthGain | `2.400000` |
| AttributeBaseAgility | `15` |
| AttributeAgilityGain | `1.900000` |
| AttributeBaseIntelligence | `15` |
| AttributeIntelligenceGain | `1.8000` |
| MovementSpeed | `320` |
| MovementTurnRate | `0.900000` |
| HasAggressiveStance | `1` |
| BoundsHullName | `DOTA_HULL_SIZE_HERO` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_life_stealer.vsndevts` |
| particle_folder | `particles/units/heroes/hero_life_stealer` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_life_stealer.vsndevts` |

### Per-ability review leads

- `enfos_ls_rage`: cast/impact/modifier contract and lifetime.
- `enfos_ls_open_wounds`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_ls_feast`: intrinsic modifier, Break/illusion behavior, live rank refresh.
- `enfos_ls_infest`: target flags, immunity, spell block/reflect if applicable, target loss; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_ls_ghoul_frenzy`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_ls_rage`

Native counterpart: `life_stealer_rage`

Classification: TUNE

The source-backed behavior contract is recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Ranks | PENDING | Five ten-rank KV gates and separate free passive source contracts pass. Native HUD and point use require Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Upgrades | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |

Change/test record: Classified before implementation on2026-11-23. Source native alias, rank/target metadata and upgrade-isolation tests pass. Owner Dota/VConsole acceptance remains pending.

## Slot 2: `enfos_ls_open_wounds`

Native counterpart: `life_stealer_open_wounds`

Classification: TUNE

The source-backed behavior contract is recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Ranks | PENDING | Five ten-rank KV gates and separate free passive source contracts pass. Native HUD and point use require Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Upgrades | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |

Change/test record: Classified before implementation on2026-11-23. Source native alias, rank/target metadata and upgrade-isolation tests pass. Owner Dota/VConsole acceptance remains pending.

## Slot 3: `enfos_ls_feast`

Native counterpart: `life_stealer_feast`

Classification: TUNE

The source-backed behavior contract is recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Ranks | PENDING | Five ten-rank KV gates and separate free passive source contracts pass. Native HUD and point use require Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Upgrades | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |

Change/test record: Classified before implementation on2026-11-23. Source native alias, rank/target metadata and upgrade-isolation tests pass. Owner Dota/VConsole acceptance remains pending.

## Slot 4: `enfos_ls_infest`

Native counterpart: `life_stealer_infest`

Classification: TUNE

The source-backed behavior contract is recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Ranks | PENDING | Five ten-rank KV gates and separate free passive source contracts pass. Native HUD and point use require Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Upgrades | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |

Change/test record: Classified before implementation on2026-11-23. Source native alias, rank/target metadata and upgrade-isolation tests pass. Owner Dota/VConsole acceptance remains pending.

## Slot 5: `enfos_ls_ghoul_frenzy`

Native counterpart: `life_stealer_ghoul_frenzy`

Classification: TUNE

The source-backed behavior contract is recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Ranks | PENDING | Five ten-rank KV gates and separate free passive source contracts pass. Native HUD and point use require Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Upgrades | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota acceptance awaits owner testing. |

Change/test record: Classified before implementation on2026-11-23. Source native alias, rank/target metadata and upgrade-isolation tests pass. Owner Dota/VConsole acceptance remains pending.

## Source delivery and validation

The five native aliases, Consume slot, four-language tooltips and resource
precache are implemented. The same native upgrade manager tracks active
Scepter/consumed Blessing and consumed Shard. Generic Carry pure damage and
movement bonuses and generic ultimate amplification/cooldown are suppressed
only for the Enfos Infest kit. Native Lifestealer stays outside that path.

The full `npm run check` suite passes with zero failed checks, including both
dedicated Lifestealer regressions, Gyrocopter/Oracle upgrade coverage and the
control-ownership reproduction. Inventory is46 heroes/230 primary abilities,
with176 Lua mock passes and54 native entries awaiting owner engine tests.
The [shared host-control repair](../../audit/WAVE_PLAYER_CONTROL_2026-11-23.md)
is committed separately as `d99f03a`. Existing contributor Lich work is excluded
from this source unit. Source/automated results do not establish engine pass.

Owner tests cover hostile creep and allied host, Consume/Control swaps, native
Scepter enemy-hero/Boss duration, Shard-to-Open-Wounds lookup at W1/W10, Feast
percentage damage/healing and health growth, break/dispel, full rank/point HUD,
death inside a host, reconnect, resource cold load, VFX/SFX/cleanup, dense waves
and VConsole. A native lookup failure reopens the minimal bridge decision.
