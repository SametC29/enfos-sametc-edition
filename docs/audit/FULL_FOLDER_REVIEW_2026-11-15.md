# Game folder review after V1.0.19

Scope covered VScript and NPC definitions, wave and Boss contracts, map integrity, hero roster and ranks, localization and Panorama mirrors, and the setup, economy, shop, Spellbringer and reconnect regression suites. The installed Dota archive was used to check literal particles, models, sound banks and declared spell icons. This source review does not establish the result of a Dota match.

| Finding | Verified cause and repair |
| --- | --- |
| Two ranged troll definitions referenced missing projectiles | Neither custom projectile string existed in the installed VPK. Both corresponding Valve neutral unit definitions specify `particles/base_attacks/ranged_badguy.vpcf`. The replacement exists in the VPK. Attack values and projectile speeds were preserved. |
| Dawnbreaker’s Break of Dawn pointed to a missing HUD texture | The configured texture key has no entry in the installed VPK. The D slot uses the verified Blinding Light icon as distinct light-themed art. No gameplay metadata changed. |
| Aghanim’s Blessing could consume its cost after a failed modifier grant | The shop and item paths previously discarded modifier results. Both now require the permanent modifiers to be present before consuming anything. If a grant fails, the helper removes only modifiers added during that attempt. The regression injects a rejected native modifier and verifies the original Scepter slot and 40 Lumber are preserved, then retries successfully. |

Post-fix `npm run check` completed with zero failed checks. The VPK scan found 599 distinct resolvable references across 149 Lua and KV files, including the generated hero sound-bank precache list and spell icons. It checks asset existence. Visual behavior, audio playback and C++ ability internals require Dota testing.

Next owner Dota check: confirm the two troll projectiles are visible, Dawnbreaker D has an icon, and an acquired Blessing frees the inventory slot while retaining the native Scepter upgrade after death and reconnect. The local VConsole log predates these changes.
