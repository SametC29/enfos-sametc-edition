# Queen of Pain

Fifth planned addition in the owner-requested48-to56 expansion. Native hero39,
Intelligence, Enfos Mage. Current source roster52. Classification precedes
gameplay changes. Source integration and owner Dota acceptance are pending.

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

## Research and provenance

[Valve's Queen of Pain page](https://www.dota2.com/hero/queenofpain/) search text
corroborates pure-damage spell-lifesteal support. Installed KV/localization are
primary for current values and Scream cost. Reference search found native
Succubus overrides in Aghanim's Pathfinders. No exact version/license was
established, no code/assets imported and no engine linkage inferred.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Test all ten ranks/free D/49 paid points, Q poison/reset/deny and native Scepter
hero-only Scream versus creature AoE, rooted/overshoot Blink and two Shard hits,
E invisible/nondisjointable targets and nonlethal hero reflection, R pure damage/
knockback and D near/far lifesteal including pure damage. Verify no reflection
healing loop, Break, death, recasts, item loss/Blessing, reconnect, cold resources,
both ability/modifier icon fallback, four locales, VFX/SFX and VConsole.
