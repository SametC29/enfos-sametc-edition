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

The five ten-rank aliases and their four-language descriptions are authored. The VPK model, particle folder and sound bank exist, and the latter two are registered for startup precache. Q caps final stun at 1.2 seconds, W caps range at 1300, and R caps landing stun at 1.6 seconds. D's bonus base damage cap runs from 8% to 26% with its own ranks. These numbers remain provisional. Converge and Land registration, exact-name swaps, and the native Aghanim ownership path must be integrated with roster activation. Valve describes the allied anchor but does not establish solo self-targeting in this addon. No third-party code or assets were used.
