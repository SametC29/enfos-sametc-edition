# Magnus

Third planned addition in the owner-requested48-to56 expansion. Native hero97,
Universal, Enfos Tank. Current source roster50. Classification precedes gameplay
changes. Source integration and owner Dota acceptance are pending.

Primary evidence: [build6989 snapshot](../../audit/MAGNUS_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/magnataur_native_hero_6989.txt),
read November23, SourceRevision11264029. Native model, sound/voice banks, six
icons and98 particle-folder entries were verified. This does not certify display.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_magnus_shockwave` / `magnataur_shockwave` | TUNE | Keep native point/unit-target magical projectile, speed1200, width200, range1200, pull150 over0.2s. Ten ranks span damage90..300, cooldown13..10, mana85..100 and basic slow0.55..1s. Preserve current return-wave talent defaults0 and native max_level metadata4 without guessing its C++ purpose. No obsolete Shard. |
| W | `enfos_magnus_empower` / `magnataur_empower` | TUNE | Keep allied native damage/cleave and always-on self buff with30% larger multiplier. Ten ranks span16..40% bonus/cleave, duration30..39 and mana45..75. Keep cleave150/360/650 geometry, range800, cooldown8 and ranged units unable to cleave. Zero-duration legacy self-stack fields remain unmodified. |
| E | `enfos_magnus_skewer` / `magnataur_skewer` | PVE-CONVERT | Add BASIC to native HERO target metadata. Preserve movement900, root restriction, interrupt rules and145 capture radius. Ten ranks span damage80..320, range800..1100, slow20..50%, distance damage6..15% and cooldown22..16. Keep Shard+300 range and tree/cliff damage40/150 with0.5s terrain gate. No Lua teleport/drag. |
| R | `enfos_magnus_reverse_polarity` / `magnataur_reverse_polarity` | TUNE | Keep native magical pull/stun, immunity piercing and strong-dispel metadata. Ten ranks span damage100..300, hero stun2.5..3.5 and mana150..300. Preserve radius430 and cooldown115. Scepter UI points to the installed native Horn Toss auxiliary. No reversed-facet state or talent stat gains. |
| D | `enfos_magnus_solid_core` / `magnataur_solid_core` | TUNE | Preserve native50% forced-movement reduction and Break. Replace hidden/Innate metadata and hero-level growth with ten explicit slow-resistance ranks24..53%. Native motion/slow stacking remains engine owned. |

## Native auxiliary and PvE boundary

Installed active hero slots include Horn Toss and Solid Core. Reverse Polarity
declares Horn Toss as its Scepter extra ability. Register `magnataur_horn_toss`
in slot6 and reconcile level1/visible/active only for an active/consumed Scepter,
including Blessing. Shard remains on Skewer. Generic Tank Shard HP/reflect and
generic ultimate Scepter bonuses must be suppressed only for this owned kit.

The source also contains unassigned Greater Shockwave and Strength of Joelrak,
with grant metadata. These definitions are not the active native slots and do
not establish additional upgrades. Do not enable them. Native Reverse Reverse
Polarity and talent specials stay inactive without granting those abilities.

Skewer's source and localization explicitly describe hero dragging. BASIC is a
minimal target-metadata conversion; actual C++ drag selection may still enforce
heroes. Owner testing must establish creeps/Bosses, pathing, root/interrupt,
motion priority and repeat cleanup. Do not claim PvE drag from KV alone or add a
copied motion controller before an observed native failure. All seeds remain
provisional pending real match measurements.

## Research and provenance

[Valve's Magnus page](https://www.dota2.com/hero/magnus) corroborates the native
pull/Skewer/empowered attack identity. Installed KV/localization are primary.
Reference searches found native Solid Core beside custom Magnus skills in
Aghanim's Pathfinders and its custom Skewer KV. Searches did not find an exact
Skewer Lua class or a max_level getter. Exact version/license was not verified;
no code/custom assets imported and no native filter behavior inferred.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Test all five ten-rank spells and free D/49-point budget, Q primary/creep/Boss
slow/pull at ranks1/5/10, W self/ally/ranged targets, E ordinary waves/hero Bosses,
interrupts/roots and Shard terrain collisions, R immunity and cleanup, D enemy
knockbacks and Break. Check Horn Toss active Scepter/Blessing/loss, reconnect,
native particles/sounds/cold precache, all four locales and VConsole.
