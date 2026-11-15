# Dawnbreaker

Third owner-approved addition. Enfos role Fighter, with melee damage and nearby ally sustain. Valve hero ID 135. [Installed source](../../audit/sources/dawnbreaker_native_hero_6975.txt), build 6975, revision 11236380. [Valve’s hero page](https://www.dota2.com/hero/dawnbreaker/) describes the native hammer and allied hero landing mechanics.

| Enfos slot | Native ability | Classification | Decision |
| --- | --- | --- | --- |
| Q | `dawnbreaker_fire_wreath` | TUNE | Keep three attack swings and the landing stun. Preserve Shard movement and resistance values. Bound the stun within native rank-four duration. |
| W | `dawnbreaker_celestial_hammer` | TUNE | Keep outbound projectile, fire trail, and early recall. Preserve native Converge and verify exact-name swap and death cleanup. |
| E | `dawnbreaker_luminosity` | TUNE | Keep the charged critical strike and nearby healing. Preserve reduced healing from creeps and partial healing to allies. |
| R | `dawnbreaker_solar_guardian` | TUNE | Keep the native allied-hero anchor, pulses, channel and landing. Verify self-anchoring in solo and that a cast cannot invade the opposing arena. Keep Scepter and its native Land subability. Reclassify targeting only if the engine test proves a solo gap. |
| D | `dawnbreaker_break_of_dawn` | TUNE | Keep daylight synergy and native Scepter flag. Replace native hero-level damage scaling with the paid rank curve plus the one free starting rank. Author one passive owner. |

Engine acceptance is pending. Verify Q attack proc and interruption, W recall mid-flight and after return, E creep/hero healing and Break, R solo/ally/missing ally/interrupt/Boss, D day/night and rank gates, and both native upgrade lifecycles. VFX, SFX, dense waves and reconnect require a live match.

The roster registers Dawnbreaker as Fighter. Slot 6 uses native Converge, and slot 7 uses the hidden Land alias linked in both directions to the Enfos Solar Guardian. Aghanim gameplay is owned by the native ability classes. The generic Fighter Shard and ultimate Scepter bonuses are suppressed for these Enfos aliases. The exact ability swaps and native Aghanim interactions remain owner engine tests.

The five ten-rank aliases and their four-language descriptions are authored. The VPK model, particle folder and sound bank exist, and the latter two are registered for startup precache. Q caps final stun at 1.2 seconds, W caps range at 1300, and R caps landing stun at 1.6 seconds. D's bonus base damage cap runs from 8% to 26% with its own ranks. These numbers remain provisional. Valve describes the allied anchor but does not establish solo self-targeting in this addon. No third-party code or assets were used.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_dawnbreaker`; role: Fighter. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_dawnbreaker_fire_wreath` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_CAN_SELF_CAST \| DOTA_ABILITY_BEHAVIOR_DONT_RESUME_MOVEMENT | NOT_EXPLICIT | dawnbreaker_fire_wreath |
| 2 | `enfos_dawnbreaker_celestial_hammer` | 10 | DOTA_ABILITY_BEHAVIOR_POINT | NOT_EXPLICIT | dawnbreaker_celestial_hammer |
| 3 | `enfos_dawnbreaker_luminosity` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | dawnbreaker_luminosity |
| 4 | `enfos_dawnbreaker_solar_guardian` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_CHANNELLED | NOT_EXPLICIT | dawnbreaker_solar_guardian |
| 5 | `enfos_dawnbreaker_break_of_dawn` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | keeper_of_the_light_blinding_light |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_dawnbreaker.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `25e9db7e1e0dec7712ff626b1cc884f68c5ced8a7e7fb5278375c5b6284af138`.
Installed build: ClientVersion=6975; SourceRevision=11236380; Nov 12 2026. See dossier for source observation.
Archive provenance: [source snapshot](../../audit/sources/dawnbreaker_native_hero_6975.txt). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| HeroID | `135` |
| Ability1 | `dawnbreaker_fire_wreath` |
| Ability2 | `dawnbreaker_celestial_hammer` |
| Ability3 | `dawnbreaker_luminosity` |
| Ability4 | `dawnbreaker_converge` |
| Ability5 | `dawnbreaker_break_of_dawn` |
| Ability6 | `dawnbreaker_solar_guardian` |
| Ability7 | `dawnbreaker_land` |

### Per-ability review leads

- `enfos_dawnbreaker_fire_wreath`: world position, travel/impact timing and radius alignment.
- `enfos_dawnbreaker_celestial_hammer`: world position, travel/impact timing and radius alignment.
- `enfos_dawnbreaker_luminosity`: intrinsic modifier, Break/illusion behavior, live rank refresh.
- `enfos_dawnbreaker_solar_guardian`: channel tick, interrupt, looping audio and thinker expiry; world position, travel/impact timing and radius alignment; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_dawnbreaker_break_of_dawn`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_dawnbreaker_fire_wreath`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Check all three swings and final stun. |
| Targeting | PENDING | Verify targeting for this slot in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks for this slot in Dota and record the tested build. |
| VFX | PENDING | Verify vfx for this slot in Dota and record the tested build. |
| SFX | PENDING | Verify sfx for this slot in Dota and record the tested build. |
| Animation | PENDING | Verify animation for this slot in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers for this slot in Dota and record the tested build. |
| Precache | PENDING | Verify precache for this slot in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup for this slot in Dota and record the tested build. |
| Boss | PENDING | Verify boss for this slot in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades for this slot in Dota and record the tested build. |
| Localization | PENDING | Verify localization for this slot in Dota and record the tested build. |
| Performance | PENDING | Verify performance for this slot in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect for this slot in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole for this slot in Dota and record the tested build. |

## Slot 2: `enfos_dawnbreaker_celestial_hammer`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Check outbound hit, trail, and Converge before and after return. |
| Targeting | PENDING | Verify targeting for this slot in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks for this slot in Dota and record the tested build. |
| VFX | PENDING | Verify vfx for this slot in Dota and record the tested build. |
| SFX | PENDING | Verify sfx for this slot in Dota and record the tested build. |
| Animation | PENDING | Verify animation for this slot in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers for this slot in Dota and record the tested build. |
| Precache | PENDING | Verify precache for this slot in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup for this slot in Dota and record the tested build. |
| Boss | PENDING | Verify boss for this slot in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades for this slot in Dota and record the tested build. |
| Localization | PENDING | Verify localization for this slot in Dota and record the tested build. |
| Performance | PENDING | Verify performance for this slot in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect for this slot in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole for this slot in Dota and record the tested build. |

## Slot 3: `enfos_dawnbreaker_luminosity`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Compare charged attack healing on creeps and heroes. |
| Targeting | PENDING | Verify targeting for this slot in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks for this slot in Dota and record the tested build. |
| VFX | PENDING | Verify vfx for this slot in Dota and record the tested build. |
| SFX | PENDING | Verify sfx for this slot in Dota and record the tested build. |
| Animation | PENDING | Verify animation for this slot in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers for this slot in Dota and record the tested build. |
| Precache | PENDING | Verify precache for this slot in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup for this slot in Dota and record the tested build. |
| Boss | PENDING | Verify boss for this slot in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades for this slot in Dota and record the tested build. |
| Localization | PENDING | Verify localization for this slot in Dota and record the tested build. |
| Performance | PENDING | Verify performance for this slot in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect for this slot in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole for this slot in Dota and record the tested build. |

## Slot 4: `enfos_dawnbreaker_solar_guardian`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Verify self/ally anchor, pulses, stun, interruption and early Land. |
| Targeting | PENDING | Verify targeting for this slot in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks for this slot in Dota and record the tested build. |
| VFX | PENDING | Verify vfx for this slot in Dota and record the tested build. |
| SFX | PENDING | Verify sfx for this slot in Dota and record the tested build. |
| Animation | PENDING | Verify animation for this slot in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers for this slot in Dota and record the tested build. |
| Precache | PENDING | Verify precache for this slot in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup for this slot in Dota and record the tested build. |
| Boss | PENDING | Verify boss for this slot in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades for this slot in Dota and record the tested build. |
| Localization | PENDING | Verify localization for this slot in Dota and record the tested build. |
| Performance | PENDING | Verify performance for this slot in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect for this slot in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole for this slot in Dota and record the tested build. |

## Slot 5: `enfos_dawnbreaker_break_of_dawn`

Classification: TUNE

Build 6975 has no `dawnbreaker_break_of_dawn` spell texture in the installed VPK. The Enfos passive now uses the VPK-verified Blinding Light icon as distinct light-themed art. HUD rendering remains pending.

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Compare daylight and nighttime effects, including daylight created by R. |
| Targeting | PENDING | Verify targeting for this slot in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks for this slot in Dota and record the tested build. |
| VFX | PENDING | Verify vfx for this slot in Dota and record the tested build. |
| SFX | PENDING | Verify sfx for this slot in Dota and record the tested build. |
| Animation | PENDING | Verify animation for this slot in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers for this slot in Dota and record the tested build. |
| Precache | PENDING | Verify precache for this slot in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup for this slot in Dota and record the tested build. |
| Boss | PENDING | Verify boss for this slot in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades for this slot in Dota and record the tested build. |
| Localization | PENDING | Verify localization for this slot in Dota and record the tested build. |
| Performance | PENDING | Verify performance for this slot in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect for this slot in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole for this slot in Dota and record the tested build. |
