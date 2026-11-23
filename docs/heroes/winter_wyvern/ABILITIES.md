# Winter Wyvern

Final planned addition in the owner-requested48-to56 expansion. Native hero112,
Intelligence, Enfos Support. Current source roster55. Classification precedes
gameplay changes. Source integration and owner Dota acceptance are pending.

Primary evidence: [build6989 snapshot](../../audit/WINTER_WYVERN_NATIVE_SOURCE_2026-11-23.json)
and [native archive](../../audit/sources/winter_wyvern_native_hero_6989.txt), read
November23, SourceRevision11264029. Model, sound/voice banks and five icons were
verified. Snapshot also records native Edda item definition/hash and API sides.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_ww_arctic_burn` / `winter_wyvern_arctic_burn` | TUNE | Keep native flight, enhanced attacks, current-health magical burn, five-attack limit and dispel/Roshan rules. Ten ranks span duration7..10, bonus range250..325, current-health DPS4..10%, slow15..30%, cooldown29..20 and mana100..115. Preserve Scepter toggle/mana20 per second/movement25. |
| W | `enfos_ww_splinter_blast` / `winter_wyvern_splinter_blast` | TUNE | Already targets BOTH/HERO\|BASIC. Keep primary target unaffected, nondisjointable projectile1200/secondary1000, split500,4s slow and ally targeting/self exclusion. Ten ranks span80..320 damage, slow27..36% and mana105..135; range1150/cooldown6. No baseline stun. |
| E | `enfos_ww_cold_embrace` / `winter_wyvern_cold_embrace` | TUNE | Keep native immobilizing4s cocoon, physical damage block and flat+max-health healing. Ten ranks span heal32..56 plus1.5..4.5% per second, range850..1000, cooldown24..15 and mana50..80. Shard keeps cooldown-4 and emerging60% damage buff6s. No obsolete Splinter emission. |
| R | `enfos_ww_winters_curse` / `winter_wyvern_winters_curse` | TUNE | Already targets HERO\|CREEP. Keep native dispel/freeze, forced ally attacks, Wyvern/controlled-unit damage exception and primary-only immunity pierce. Ten ranks span attack-speed50..80, cooldown100..80 and mana150..250. Preserve radius525, base2/max6s and native hero1.5/creep0.5 duration additions. No duplicate forced attacks/damage. |
| D | `enfos_ww_eldwurms_edda` / original Edda knowledge | REPLACE | Native consumable adds a basic ability level and raises its maximum, incompatible with five skills capped at10. Preserve knowledge/intellect theme through an original non-purgable match-local passive: ten ranks grant2..25% of base intellect. No item, extra levels, permanent account state or spell-copy logic. Keep native book icon. |

## Why native Edda cannot stay unchanged

Installed localization explicitly grants an extra current and maximum basic-skill
level. The native ability only exposes tooltip fields; its25% intellect item
in `scripts/npc/items.txt` has no verified switch disabling the extra rank. Its
tooltip time420 and item cooldown600 also differ. Merely editing tooltip values
does not establish a progression-safe native ability. Rewriting the upstream
item or relying on guessed C++ overrides is a larger unsafe change.

KEEP/TUNE therefore cannot meet the locked ten-rank/49-point contract, and a
small target conversion does not remove the item rank grant. REPLACE is confined
to D. The new passive preserves knowledge and match-local intellect while using
the existing paid/free-rank system. Its base-intellect percentage is deliberate
tuning rather than a claim of parity with native one-time current-intellect
consumption. No native Edda item or unused legacy innate is granted.

## Original passive boundary and API evidence

The MCP API identifies `GetBaseIntellect` as server-only. Compute the bonus on
the server, cache it and use the existing engine modifier transmitter callbacks
for client stat queries. Getters must never call server APIs or total Intellect,
which would recurse through their own bonus. One intrinsic modifier refreshes
at0.5s, without a global scan, and refreshes immediately on paid ranks. It only
sends/recalculates when the result changes. Base-stat changes/tomes and levels
are read live; death/Break preserve knowledge, and invalid source/illusion
instances clean up. No new manager or account storage is required.

All four active spells remain native. Current E Shard/R control and Q Scepter
ownership come from installed KV/localization. Generic Support Shard healing and
generic ultimate Scepter effects must be suppressed only for the owned kit.
Source numbers are provisional pending real match captures.

## Research and provenance

[Valve's Winter Wyvern page](https://www.dota2.com/hero/winterwyvern) has an
unreadable dynamic body. Installed files are primary. A reference search found
WORLD OF DOTA's custom Edda hero assignment. No exact version/license was
established and no code/custom assets imported. Original D uses verified VScript
stats/transmitter APIs and existing project lifecycle patterns.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Test Q five-hit flight/burn/current-health behavior and Scepter toggle/drain,
W primary immunity/secondary projectiles, E healing/physical block/Shard buff,
R creep/Boss/forced attacks/duration cap/damage exceptions and D actual base-
intellect growth/ranks/tomes/client display. Confirm no native Edda item or11th
rank appears,49 paid points/free D, death/Break/illusions, item loss/Blessing,
reconnect, dense waves, four locales, native VFX/SFX/cold resources and VConsole.
