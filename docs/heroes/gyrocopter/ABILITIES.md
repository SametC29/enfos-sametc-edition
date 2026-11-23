# Gyrocopter

The owner requested four additional heroes after the summary/balance features.
The proposed names received no preference reply. Gyrocopter/Carry is the first
source unit under that reversible working assumption. Source roster goes from
44 to45. Lifestealer/Carry, Mars/Tank and Kunkka/Fighter remain the other planned
candidates, subject to owner steering.

Installed Valve hero72, agility. Read directly on November23 from build6989.
[Exact source and hash](../../audit/GYROCOPTER_NATIVE_SOURCE_2026-11-23.json),
[archived native hero](../../audit/sources/gyrocopter_native_hero_6989.txt).
The source provides the native IDs, target flags, animations, Shard/Scepter
fields, model, particle folder, sound bank and attack projectile. All five icons
and those literal assets were found in the VPK. Playback remains pending.
The snapshot retains the original VPK SHA256 and the separate LF-normalized
archive SHA256. Upstream whitespace is retained in the archived source.

| Enfos slot | Native counterpart | Classification | Pre-implementation decision |
| --- | --- | --- | --- |
| Q `enfos_gyro_rocket_barrage` | `gyrocopter_rocket_barrage` | TUNE | Native area barrage works against waves. Spread damage8..26 and cooldown7..5.5 across ten ranks. Preserve radius400, ten rockets/second and three-second duration. |
| W `enfos_gyro_homing_missile` | `gyrocopter_homing_missile` | TUNE | Native HERO+BASIC targeting already covers creeps and native Bosses. Preserve destroyable tracking missile, delay, speed and Shard effects. Spread damage90..360, stun1.3..2.5 and cooldown26..11 across ten ranks. |
| E `enfos_gyro_flak_cannon` | `gyrocopter_flak_cannon` | TUNE | Keep native attack-charge ownership and50% secondary attack effectiveness. Four through seven attacks across ten ranks, radius1050, duration12, cooldown25. Preserve Side Gunner helper registration. |
| R `enfos_gyro_call_down` | `gyrocopter_call_down` | TUNE | Preserve the installed three sequential strikes and point-target footprint. Spread damage200..500 and cooldown75..55 across ten ranks. Keep slow60%, duration4, radius425 and strike separation500. |
| D `enfos_gyro_afterburner` | `gyrocopter_afterburner` | TUNE | Expose one breakable passive owner as the Enfos paid slot. Duration5..9.5 depends on its ten ranks, with native one movement-speed stack per hero hit and0.5 per creep hit. Remove native Innate/hidden/not-learnable metadata and the hero-level duration increment. |

These are provisional numerical curves reaching the current native maxima for
Q/W/E/R. Normal creep and Boss damage/control still use native immunity,
resistance and dispel rules plus the existing Boss framework. There are no Elite
waves or units. Native modifiers own native projectiles, gestures, sounds,
particles, stacking and cleanup. No duplicate Lua cast or attack proc is planned.

Scepter Side Gunner is the exact native auxiliary ability in slot6, reconciled
through the existing upgrade manager. Native Shard stays on Homing Missile.
Suppress generic Carry Shard movement and generic ultimate Scepter bonuses for
this specific Enfos kit. Verify actual missile-to-barrage special queries and
Side Gunner's Flak linkage before accepting the alias implementation. Source
contains `gyrocopter_lock_on` and `gyrocopter_chop_shop` outside the installed
default primary slot list. Their presence alone does not justify granting
additional player abilities or economy changes.

Valve's [hero page](https://www.dota2.com/hero/gyrocopter) was checked, but its
dynamic content yielded no readable ability data. Workshop corpus search found
Aghanim's Pathfinders2208582400 `scripts/vscripts/events.lua` special-casing the
native Homing Missile creature. That concerns its hostile NPC bookkeeping,
outside this player's native kit. No external code or assets are imported.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_gyrocopter`; role: Carry. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_gyro_rocket_barrage` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE | NOT_EXPLICIT | gyrocopter_rocket_barrage |
| 2 | `enfos_gyro_homing_missile` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | gyrocopter_homing_missile |
| 3 | `enfos_gyro_flak_cannon` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE | NOT_EXPLICIT | gyrocopter_flak_cannon |
| 4 | `enfos_gyro_call_down` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_SHOW_IN_GUIDES | NOT_EXPLICIT | gyrocopter_call_down |
| 5 | `enfos_gyro_afterburner` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | gyrocopter_afterburner |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_gyrocopter.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `791272595ad0ec29e18250a5508733a70a03e8d74333c6808a83d9475b8b54d5`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/GYROCOPTER_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/gyro/gyro.vmdl` |
| SoundSet | `Hero_Gyrocopter` |
| IdleSoundLoop | `Hero_Gyrocopter.IdleLoop` |
| Enabled | `1` |
| HeroUnlockOrder | `2` |
| Role | `Carry,Nuker,Disabler` |
| Rolelevels | `3,1,1` |
| Complexity | `1` |
| Team | `Good` |
| HeroID | `72` |
| HeroOrderID | `78` |
| ModelScale | `0.840000` |
| VersusScale | `0.84` |
| SpectatorLoadoutScale | `0.82` |
| PickSound | `gyrocopter_gyro_spawn_01` |
| BanSound | `gyrocopter_gyro_anger_08` |
| CMEnabled | `1` |
| workshop_guide_name | `Gyrocopter` |
| new_player_enable | `1` |
| SimilarHeroes | `94,109,6` |
| LastHitChallengeRival | `npc_dota_hero_sniper` |
| HeroSelectSoundEffect | `Hero_Gyrocopter.Pick` |
| GibType | `motor` |
| NameAliases | `Aurel` |
| Ability1 | `gyrocopter_rocket_barrage` |
| Ability2 | `gyrocopter_homing_missile` |
| Ability3 | `gyrocopter_flak_cannon` |
| Ability4 | `gyrocopter_afterburner` |
| Ability5 | `gyrocopter_side_gunner_spawn_ability` |
| Ability6 | `gyrocopter_call_down` |
| Ability7 | `generic_hidden` |
| Ability8 | `generic_hidden` |
| Ability10 | `special_bonus_unique_gyrocopter_homing_missile_damage` |
| Ability11 | `special_bonus_hp_175` |
| Ability12 | `special_bonus_unique_gyrocopter_6` |
| Ability13 | `special_bonus_unique_gyrocopter_5` |
| Ability14 | `special_bonus_unique_gyrocopter_2` |
| Ability15 | `special_bonus_unique_gyrocopter_3` |
| Ability16 | `special_bonus_unique_gyrocopter_1` |
| Ability17 | `special_bonus_unique_gyrocopter_4` |
| ArmorPhysical | `1` |
| AttackCapabilities | `DOTA_UNIT_CAP_RANGED_ATTACK` |
| BaseAttackSpeed | `115` |
| AttackDamageMin | `18` |
| AttackDamageMax | `24` |
| AttackRate | `1.700000` |
| AttackAnimationPoint | `0.200000` |
| AttackAcquisitionRange | `800` |
| AttackRange | `365` |
| ProjectileSpeed | `3000` |
| ProjectileModel | `particles/units/heroes/hero_gyrocopter/gyro_base_attack.vpcf` |
| AttributePrimary | `DOTA_ATTRIBUTE_AGILITY` |
| AttributeBaseStrength | `22` |
| AttributeStrengthGain | `2.500000` |
| AttributeBaseAgility | `25` |
| AttributeAgilityGain | `3.4` |
| AttributeBaseIntelligence | `21` |
| AttributeIntelligenceGain | `2.400000` |
| VisionNighttimeRange | `1000` |
| MovementSpeed | `315` |
| HasAggressiveStance | `1` |
| particle_folder | `particles/units/heroes/hero_gyrocopter` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_gyrocopter.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_gyrocopter.vsndevts` |

### Per-ability review leads

- `enfos_gyro_rocket_barrage`: cast/impact/modifier contract and lifetime.
- `enfos_gyro_homing_missile`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_gyro_flak_cannon`: cast/impact/modifier contract and lifetime.
- `enfos_gyro_call_down`: world position, travel/impact timing and radius alignment; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_gyro_afterburner`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_gyro_rocket_barrage`

Native counterpart: `gyrocopter_rocket_barrage`

Classification: TUNE

The slot decision and expected native behavior are recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Ranks | PENDING | All five ten-rank KV gates and separate first-passive contract pass. Actual rank HUD/point use needs Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Upgrades | PENDING | Mock active/consumed/stored item, repeated reconciliation, loss, illusion/client and native isolation tests pass. Missile/Side Gunner native lookups need Dota. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |

Change/test record: Source implementation on2026-11-23. Native alias/KV and upgrade lifecycle regressions pass. Actual Dota rank HUD, gameplay, VFX/SFX and lifecycle acceptance remain pending.

## Slot 2: `enfos_gyro_homing_missile`

Native counterpart: `gyrocopter_homing_missile`

Classification: TUNE

The slot decision and expected native behavior are recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Ranks | PENDING | All five ten-rank KV gates and separate first-passive contract pass. Actual rank HUD/point use needs Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Upgrades | PENDING | Mock active/consumed/stored item, repeated reconciliation, loss, illusion/client and native isolation tests pass. Missile/Side Gunner native lookups need Dota. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |

Change/test record: Source implementation on2026-11-23. Native alias/KV and upgrade lifecycle regressions pass. Actual Dota rank HUD, gameplay, VFX/SFX and lifecycle acceptance remain pending.

## Slot 3: `enfos_gyro_flak_cannon`

Native counterpart: `gyrocopter_flak_cannon`

Classification: TUNE

The slot decision and expected native behavior are recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Ranks | PENDING | All five ten-rank KV gates and separate first-passive contract pass. Actual rank HUD/point use needs Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Upgrades | PENDING | Mock active/consumed/stored item, repeated reconciliation, loss, illusion/client and native isolation tests pass. Missile/Side Gunner native lookups need Dota. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |

Change/test record: Source implementation on2026-11-23. Native alias/KV and upgrade lifecycle regressions pass. Actual Dota rank HUD, gameplay, VFX/SFX and lifecycle acceptance remain pending.

## Slot 4: `enfos_gyro_call_down`

Native counterpart: `gyrocopter_call_down`

Classification: TUNE

The slot decision and expected native behavior are recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Ranks | PENDING | All five ten-rank KV gates and separate first-passive contract pass. Actual rank HUD/point use needs Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Upgrades | PENDING | Mock active/consumed/stored item, repeated reconciliation, loss, illusion/client and native isolation tests pass. Missile/Side Gunner native lookups need Dota. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |

Change/test record: Source implementation on2026-11-23. Native alias/KV and upgrade lifecycle regressions pass. Actual Dota rank HUD, gameplay, VFX/SFX and lifecycle acceptance remain pending.

## Slot 5: `enfos_gyro_afterburner`

Native counterpart: `gyrocopter_afterburner`

Classification: TUNE

The slot decision and expected native behavior are recorded above before implementation.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Targeting | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Ranks | PENDING | All five ten-rank KV gates and separate first-passive contract pass. Actual rank HUD/point use needs Dota. |
| VFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| SFX | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Animation | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Modifiers | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Precache | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Cleanup | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Boss | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Upgrades | PENDING | Mock active/consumed/stored item, repeated reconciliation, loss, illusion/client and native isolation tests pass. Missile/Side Gunner native lookups need Dota. |
| Localization | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Performance | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| Reconnect | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |
| VConsole | PENDING | Installed build6989 source inspected. Actual Dota/VConsole evidence is pending. |

Change/test record: Source implementation on2026-11-23. Native alias/KV and upgrade lifecycle regressions pass. Actual Dota rank HUD, gameplay, VFX/SFX and lifecycle acceptance remain pending.

## Implementation verification

The source unit uses five native aliases and one native Scepter auxiliary.
Dedicated regressions preserve native timing/targeting/presentation metadata,
fixed barrage and strike counts, the seventh-attack ceiling, and the independent
Enfos passive. The native helper reconciliation is idempotent, follows active
Scepter and consumed Blessing, and excludes stored items, illusions, clients and
ordinary native Gyrocopter. The same tests suppress generic Carry pure damage
and movement bonuses and generic ultimate cooldown/spell bonuses for this kit.

The existing44 hero definitions and their five primary ability definitions are
preserved by this addition. Four-language tooltips and generated mirrors are
synchronized. The full `npm run check` suite passed with zero failed checks.
The inventory now contains45 heroes and225 primary abilities (176 Lua mock
passes and49 native entries awaiting owner engine tests). A separate staged-KV
comparison proves all44 prior hero definitions and every prior ability
definition are preserved. Existing uncommitted Lich changes stay outside this
source unit.

Owner runtime still covers W attackable missile and target loss, Shard barrage
values at Q ranks1/10, Flak charge/attack-modifier ownership, Side Gunner
activation/loss/Blessing, three directional R strikes, D stacking/expiry/Break,
ordinary creeps/Bosses, passive free rank and paid points, death/reconnect, cold
load, dense-wave performance, all presentation and VConsole. The owner runs Dota.
