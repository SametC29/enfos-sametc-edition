# Sand King

Owner approved Sand King as the second expansion hero. Enfos role Tank, with frontline initiation and area denial. Installed Valve hero ID 16, universal primary attribute. [Installed source](../../audit/sources/sand_king_native_hero_6975.txt) was read from `scripts/npc/heroes/npc_dota_hero_sand_king.txt`, build 6975, revision 11236380. The VPK confirms the hero model, Sand King particle folder and native sound bank exist. In-game playback remains pending.

| Slot | Native ID | Classification | Decision |
| --- | --- | --- | --- |
| Q | `sandking_burrowstrike` | TUNE | Keep the point-target burrow, line stun and magical damage. Author ten ranks while bounding stun uptime. Confirm root, strong dispel, creep and Boss behavior. Check whether applying Caustic Finale to heroes requires its exact native ID. |
| W | `sandking_sand_storm` | TUNE | Keep the native persistent area and damage ticks. Bound coverage to at most one full scheduled cooldown before external reductions and test cleanup. Confirm invisibility and relocation against the installed native behavior. |
| E | `sandking_scorpion_strike` | TUNE | Keep the short-range area attack, inner damage bonus and slow. Check attack proc and Caustic ownership during E and Scepter Epicenter pulses. |
| R | `sandking_epicenter` | TUNE | Keep the native windup, expanding pulse sequence, slow, Shard periodic pulse and Scepter strike interactions. Keep pulse count within the installed native maximum to bound dense-wave work. Check interrupt, death, item acquisition, Blessing and Boss behavior. |
| D | `sandking_caustic_finale` | PVE-CONVERT | Keep attack marks and death explosions. Replace the marked unit's max-health contribution with a flat rank curve so killing a high-HP wave unit or Boss cannot create disproportionate collateral damage. Only one Caustic Finale owner. Free first rank followed by nine paid ranks. |

The installed ability definitions are the identifier and numerical source. [Valve’s hero page](https://www.dota2.com/hero/sandking?l=spanish) describes the death explosion and the Q link to Caustic Finale. The Workshop corpus identified Aghanim’s Pathfinders (2208582400) as a reference for a boss-specific Epicenter tell. That path solves boss telegraphing and is outside this player-kit implementation. No code or assets imported.

Acceptance remains pending for targeting, actual damage, VFX/SFX, native modifiers, cleanup, rank gates, upgrades, dense waves, death and reconnect. No Elite spawn framework applies.

Sand King is registered as the 42nd selectable hero in source. All five definitions have ten ranks and four-language tooltips. At rank 10, Q declares 1.8 seconds of stun on a ten-second base cooldown, W lasts 28 seconds on a 30-second base cooldown, R has a maximum of 20 main pulses, and D declares 165 flat magical damage per death explosion. The native particle folder and sound bank are precached. Epicenter owns Shard and Scepter, so the generic Tank health, damage reflection and ultimate bonuses are suppressed on the Enfos kit.

The installed KV contains no explicit exact-name links between these slots. Valve describes the gameplay links but does not document their native lookups. The source candidate has one Caustic owner and one Stinger. Test whether Burrowstrike marks heroes and Epicenter Scepter triggers the authored Stinger. Adding an unmodified hidden Caustic would risk double marks and reintroduce health-scaled explosions. Add any bridge only after a live failure identifies a missing lookup.

In `enfos_test`, compare ordinary attacks and Stinger against equal-armor wave creeps, then mark and kill different-HP targets to compare Caustic damage. Check a stopped and completed Epicenter, Scepter strikes and Shard pulses. In normal `enfos`, compare before and after upgrades, check the Boss, and exercise selecting, leveling and reconnecting. Capture VConsole, visuals and audio for the tested build and commit.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_sand_king`; role: Tank. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_sand_king_burrowstrike` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_ROOT_DISABLES \| DOTA_ABILITY_BEHAVIOR_ALT_CASTABLE | NOT_EXPLICIT | sandking_burrowstrike |
| 2 | `enfos_sand_king_sand_storm` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_DONT_RESUME_ATTACK | NOT_EXPLICIT | sandking_sand_storm |
| 3 | `enfos_sand_king_scorpion_strike` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING \| DOTA_ABILITY_BEHAVIOR_AOE | NOT_EXPLICIT | sandking_scorpion_strike |
| 4 | `enfos_sand_king_epicenter` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | sandking_epicenter |
| 5 | `enfos_sand_king_caustic_finale` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | sandking_caustic_finale |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_sand_king.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `37cd5c1c1f8b9ef331e3ead4a28cc06ea25c3a9d9bdb42564edbf56f04b2fd2b`.
Installed build: ClientVersion=6975; SourceRevision=11236380; Nov 12 2026. Snapshot observation UTC: 2026-11-14.
Archive provenance: [source snapshot](../../audit/sources/sand_king_native_hero_6975.txt). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| HeroID | `16` |
| AttributePrimary | `DOTA_ATTRIBUTE_ALL` |
| Ability1 | `sandking_burrowstrike` |
| Ability2 | `sandking_sand_storm` |
| Ability3 | `sandking_scorpion_strike` |
| Ability4 | `sandking_caustic_finale` |
| Ability6 | `sandking_epicenter` |

### Per-ability review leads

- `enfos_sand_king_burrowstrike`: world position, travel/impact timing and radius alignment.
- `enfos_sand_king_sand_storm`: cast/impact/modifier contract and lifetime.
- `enfos_sand_king_scorpion_strike`: world position, travel/impact timing and radius alignment.
- `enfos_sand_king_epicenter`: ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_sand_king_caustic_finale`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_sand_king_burrowstrike`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Confirm travel, line hit and stun on clustered wave units. |
| Targeting | PENDING | Verify creep, hero, immunity and invalid-target behavior where applicable. |
| Ranks | PENDING | Inspect level 1 and 50 gates and free D rank. |
| VFX | PENDING | Observe native cast and impact effects in Dota. |
| SFX | PENDING | Listen for native audio and verify termination. |
| Animation | PENDING | Verify cast and windup presentation. |
| Modifiers | PENDING | Inspect native effects, dispel and Break as applicable. |
| Precache | PENDING | Check cold load and first cast for missing resources. |
| Cleanup | PENDING | Check repeated use, death and interruption for stale effects. |
| Boss | PENDING | Measure damage and effective control against a Boss. |
| Upgrades | PENDING | Test before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect the localized HUD title and description. |
| Performance | PENDING | Observe sustained dense-wave performance. |
| Reconnect | PENDING | Check restored ranks and modifiers after reconnect. |
| VConsole | PENDING | Review VConsole for script and resource errors. |


## Slot 2: `enfos_sand_king_sand_storm`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Measure the storm tick and total lifespan. |
| Targeting | PENDING | Verify creep, hero, immunity and invalid-target behavior where applicable. |
| Ranks | PENDING | Inspect level 1 and 50 gates and free D rank. |
| VFX | PENDING | Observe native cast and impact effects in Dota. |
| SFX | PENDING | Listen for native audio and verify termination. |
| Animation | PENDING | Verify cast and windup presentation. |
| Modifiers | PENDING | Inspect native effects, dispel and Break as applicable. |
| Precache | PENDING | Check cold load and first cast for missing resources. |
| Cleanup | PENDING | Check repeated use, death and interruption for stale effects. |
| Boss | PENDING | Measure damage and effective control against a Boss. |
| Upgrades | PENDING | Test before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect the localized HUD title and description. |
| Performance | PENDING | Observe sustained dense-wave performance. |
| Reconnect | PENDING | Check restored ranks and modifiers after reconnect. |
| VConsole | PENDING | Review VConsole for script and resource errors. |


## Slot 3: `enfos_sand_king_scorpion_strike`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Compare outer and inner hits on equal armor targets. |
| Targeting | PENDING | Verify creep, hero, immunity and invalid-target behavior where applicable. |
| Ranks | PENDING | Inspect level 1 and 50 gates and free D rank. |
| VFX | PENDING | Observe native cast and impact effects in Dota. |
| SFX | PENDING | Listen for native audio and verify termination. |
| Animation | PENDING | Verify cast and windup presentation. |
| Modifiers | PENDING | Inspect native effects, dispel and Break as applicable. |
| Precache | PENDING | Check cold load and first cast for missing resources. |
| Cleanup | PENDING | Check repeated use, death and interruption for stale effects. |
| Boss | PENDING | Measure damage and effective control against a Boss. |
| Upgrades | PENDING | Test before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect the localized HUD title and description. |
| Performance | PENDING | Observe sustained dense-wave performance. |
| Reconnect | PENDING | Check restored ranks and modifiers after reconnect. |
| VConsole | PENDING | Review VConsole for script and resource errors. |


## Slot 4: `enfos_sand_king_epicenter`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Count main pulses after a completed windup. |
| Targeting | PENDING | Verify creep, hero, immunity and invalid-target behavior where applicable. |
| Ranks | PENDING | Inspect level 1 and 50 gates and free D rank. |
| VFX | PENDING | Observe native cast and impact effects in Dota. |
| SFX | PENDING | Listen for native audio and verify termination. |
| Animation | PENDING | Verify cast and windup presentation. |
| Modifiers | PENDING | Inspect native effects, dispel and Break as applicable. |
| Precache | PENDING | Check cold load and first cast for missing resources. |
| Cleanup | PENDING | Check repeated use, death and interruption for stale effects. |
| Boss | PENDING | Measure damage and effective control against a Boss. |
| Upgrades | PENDING | Test before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect the localized HUD title and description. |
| Performance | PENDING | Observe sustained dense-wave performance. |
| Reconnect | PENDING | Check restored ranks and modifiers after reconnect. |
| VConsole | PENDING | Review VConsole for script and resource errors. |


## Slot 5: `enfos_sand_king_caustic_finale`

Classification: PVE-CONVERT

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Kill marked units of different max HP and compare blast damage. |
| Targeting | PENDING | Verify creep, hero, immunity and invalid-target behavior where applicable. |
| Ranks | PENDING | Inspect level 1 and 50 gates and free D rank. |
| VFX | PENDING | Observe native cast and impact effects in Dota. |
| SFX | PENDING | Listen for native audio and verify termination. |
| Animation | PENDING | Verify cast and windup presentation. |
| Modifiers | PENDING | Inspect native effects, dispel and Break as applicable. |
| Precache | PENDING | Check cold load and first cast for missing resources. |
| Cleanup | PENDING | Check repeated use, death and interruption for stale effects. |
| Boss | PENDING | Measure damage and effective control against a Boss. |
| Upgrades | PENDING | Test before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect the localized HUD title and description. |
| Performance | PENDING | Observe sustained dense-wave performance. |
| Reconnect | PENDING | Check restored ranks and modifiers after reconnect. |
| VConsole | PENDING | Review VConsole for script and resource errors. |
