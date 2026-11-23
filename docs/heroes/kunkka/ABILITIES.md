# Kunkka

Fourth planned source unit of the agent-selected expansion, Enfos Fighter.
Native hero23, Strength. Current source roster47. This classification precedes
gameplay changes. Source implementation and owner Dota acceptance are pending.

Primary evidence: [installed build6989 snapshot](../../audit/KUNKKA_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/kunkka_native_hero_6989.txt), read
November23. All seven relevant icons, native model, hero sound/voice banks and
147 particle-folder entries were verified. Native engine mechanics and visuals
are preserved; these resource checks do not certify rendering.

| Slot | Stable alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_kunkka_torrent` / `kunkka_torrent` | TUNE | Keep delayed magical eruption, airborne ticks, slow, native cast animation. Ten ranks reach native320 damage, cooldown10 and slow4s. Keep radius250, delay1.6 and stun1.4. |
| W | `enfos_kunkka_tidebringer` / `kunkka_tidebringer` | TUNE | Keep attack/autocast, physical cone cleave and Break. Ten ranks reach native140 bonus damage, endwidth650, distance1025 and cooldown4. Keep cleave150%, startwidth150 and native attack delivery. |
| E | `enfos_kunkka_x_marks_the_spot` / `kunkka_x_marks_the_spot` | PVE-CONVERT | Add BASIC beside HERO while preserving BOTH team, native return behavior, enemy3s/allied6s duration and existing immunity/dispels. Ten ranks reach native range1000 and cooldown12. No custom teleport listener. Actual C++ target filter and helper lookup remain pending. |
| R | `enfos_kunkka_ghostship` / `kunkka_ghostship` | TUNE | Keep directional ship, impact, stun1.2, speed650, width450 and Rum factor2. Ten ranks reach native550 damage/cooldown70. Preserve native Scepter fleet2, interval2.5, cannon40% and three volleys. Register native Shard Tidal Wave. |
| D | `enfos_kunkka_admirals_rum` / `kunkka_admirals_rum` | TUNE | Keep native automatic hero/building/Roshan trigger below65% HP, five-second Rum and nonlethal deferred repayment. Preserve18% delay. Replace innate/hero-level scaling with ten paid ranks of8..15% movement and cooldown50..35. D supplies Ghostship's native buff parameters. |

## Native dependencies and PvE boundary

Installed localization explicitly restricts Rum's automatic trigger to enemy
heroes, buildings and Roshan. It remains useful against native hero Bosses and
through Ghostship's allied buff. Ordinary wave attacks do not gain an invented
automatic Rum proc. Native primary control and Boss immunity rules remain engine
owned. Source targets alone do not prove X returns creeps or a Boss.

Keep `kunkka_return` in an auxiliary slot, with engine-owned swap visibility.
Keep `kunkka_tidal_wave` in another auxiliary slot, reconcile level1/visible/active
only for consumed Shard through the existing Aghanim manager. Scope ownership
to Enfos Kunkka and disable duplicate generic Fighter Shard attack-speed/slow
and generic ultimate Scepter bonuses. No Torrent Storm button: installed data
marks it not granted by Scepter and its fields do not override current fleet.

Native alias lookups among X, Return, Ghostship and Rum are a material runtime
gate. Do not create exact-name providers, fake native damage or expand filters
without actual engine evidence. All seed curves are provisional pending new
match telemetry. There is no persistent growth or new unit/thinker service.

## Research and reuse

[Valve's Kunkka page](https://www.dota2.com/hero/kunkka) has a dynamic body that
was unreadable to the browser. Its search excerpt corroborates Rum's trigger
and Ghostship factor; installed KV and localization are primary.
Reference searches found native X/Ghostship in Aghanim's Pathfinders Boss KV
and WORLD OF DOTA's custom Rum. The latter broadens triggers and rewrites delayed
damage. Exact version/license was not established; both are reference only and
no code or custom assets were imported. Neither proves native alias behavior.

## Acceptance ledger

Gameplay, targeting, ranks, VFX, SFX, animation, modifiers, precache, cleanup,
Boss, upgrades, localization, performance, reconnect and VConsole remain PENDING
for each slot. The following test records will be updated after implementation.

| Slot | Source decision | Engine-specific acceptance still needed |
| --- | --- | --- |
| Q | TUNE before implementation | Real airborne tick total, slow timing, surfaces, cast animation and native effects at ranks1/5/10. |
| W | TUNE before implementation | Native autocast/manual attack, primary target vs cleave, geometry, Break, ranks and sound/trail. |
| E | PVE-CONVERT before implementation | Creeps/allies/Boss target filter, Return swap and actual return, magic immunity, target death/removal and reconnect. |
| R | TUNE before implementation | Native direction/impact, Rum2x interaction, Scepter/Blessing fleet/cannons and consumed-Shard helper lifecycle. |
| D | TUNE before implementation | Free first rank/49 paid points, native hero-only auto trigger, actual delayed damage/nonlethal repayment, Ghostship link, Break/death and rank refresh. |
