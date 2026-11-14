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

All five `enfos_sand_king_*` definitions are present with ten ranks and four-language descriptions. Selection is pending. At rank 10, Q stuns for 1.8 seconds on a ten-second base cooldown, W lasts 28 seconds on a 30-second base cooldown, R emits at most 20 main pulses, and D deals 165 flat magical damage per death explosion. The VPK-verified hero particle folder and sound bank are registered for precache. Next, resolve whether native Q, E and Epicenter look up Caustic Finale or Stinger by their exact names and route Shard and Scepter through the native Epicenter without generic bonuses.
