# Kunkka

Fourth source unit of the agent-selected expansion, Enfos Fighter. Native hero23,
Strength. Source integration expands the roster to48. The classifications below
preceded gameplay changes. Owner Dota acceptance remains pending.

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

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_kunkka`; role: Fighter. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_kunkka_torrent` | 10 | DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | kunkka_torrent |
| 2 | `enfos_kunkka_tidebringer` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_AUTOCAST \| DOTA_ABILITY_BEHAVIOR_ATTACK | NOT_EXPLICIT | kunkka_tidebringer |
| 3 | `enfos_kunkka_x_marks_the_spot` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | kunkka_x_marks_the_spot |
| 4 | `enfos_kunkka_ghostship` | 10 | DOTA_ABILITY_BEHAVIOR_DIRECTIONAL \| DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_IGNORE_BACKSWING | NOT_EXPLICIT | kunkka_ghostship |
| 5 | `enfos_kunkka_admirals_rum` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | kunkka_admirals_rum |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_kunkka.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `fba9319b8b184f7e461bfaa8e958d436949223f3eb140bcd0989c716324c7220`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/KUNKKA_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/kunkka/kunkka.vmdl` |
| IdleExpression | `scenes/kunkka/kunkka_exp_idle_01.vcd` |
| SoundSet | `Hero_Kunkka` |
| PickSound | `kunkka_kunk_spawn_11` |
| BanSound | `kunkka_kunk_anger_04` |
| Enabled | `1` |
| HeroUnlockOrder | `3` |
| BotImplemented | `1` |
| Role | `Carry,Support,Disabler,Initiator,Durable,Nuker` |
| Rolelevels | `2,1,2,2,1,1` |
| Complexity | `2` |
| Team | `Good` |
| HeroID | `23` |
| HeroOrderID | `49` |
| ModelScale | `0.840000` |
| LoadoutScale | `0.840000` |
| VersusScale | `0.840000` |
| SpectatorLoadoutScale | `0.94` |
| HeroGlowColor | `50 150 165` |
| CMEnabled | `1` |
| workshop_guide_name | `Kunkka` |
| new_player_enable | `1` |
| SimilarHeroes | `19,129,18` |
| LastHitChallengeRival | `npc_dota_hero_tidehunter` |
| HeroSelectSoundEffect | `Hero_Kunkka.Pick` |
| GibType | `default` |
| NameAliases | `Admiral` |
| Ability1 | `kunkka_torrent` |
| Ability2 | `kunkka_tidebringer` |
| Ability3 | `kunkka_x_marks_the_spot` |
| Ability4 | `kunkka_admirals_rum` |
| Ability5 | `kunkka_tidal_wave` |
| Ability6 | `kunkka_ghostship` |
| Ability7 | `kunkka_return` |
| Ability10 | `special_bonus_unique_kunkka_rum_duration` |
| Ability11 | `special_bonus_unique_kunkka_tidebringer_slow` |
| Ability12 | `special_bonus_unique_kunkka_7` |
| Ability13 | `special_bonus_unique_kunkka_2` |
| Ability14 | `special_bonus_unique_kunkka_torrent_cooldown` |
| Ability15 | `special_bonus_unique_kunkka_4` |
| Ability16 | `special_bonus_spell_aoe_75` |
| Ability17 | `special_bonus_unique_kunkka_tidebringer_armor_pierce` |
| ArmorPhysical | `2` |
| AttackCapabilities | `DOTA_UNIT_CAP_MELEE_ATTACK` |
| AttackDamageMin | `30` |
| AttackDamageMax | `36` |
| AttackRate | `1.700000` |
| AttackAnimationPoint | `0.400000` |
| AttackAcquisitionRange | `600` |
| AttackRange | `150` |
| AttributePrimary | `DOTA_ATTRIBUTE_STRENGTH` |
| AttributeBaseStrength | `24` |
| AttributeStrengthGain | `3.600000` |
| AttributeBaseAgility | `14` |
| AttributeAgilityGain | `1.600000` |
| AttributeBaseIntelligence | `18` |
| AttributeIntelligenceGain | `1.800000` |
| StatusHealthRegen | `0.75` |
| MovementSpeed | `315` |
| BoundsHullName | `DOTA_HULL_SIZE_HERO` |
| particle_folder | `particles/units/heroes/hero_kunkka` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_kunkka.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_kunkka.vsndevts` |

### Per-ability review leads

- `enfos_kunkka_torrent`: world position, travel/impact timing and radius alignment.
- `enfos_kunkka_tidebringer`: manual/autocast parity, attack proc and duplicate events; target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_kunkka_x_marks_the_spot`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_kunkka_ghostship`: world position, travel/impact timing and radius alignment; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_kunkka_admirals_rum`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, roster selection, ten-rank gates, free passive first rank,
hidden talents, EN/TR/RU/zh-CN tooltips, Return/Tidal Wave auxiliary slots and
native particle/sound precache are implemented. No custom Kunkka spell wrapper,
thinker, damage listener or teleport logic was added.

Three focused tests cover native source/hash and preserved attack/delay/fleet
semantics, localized presentation and native upgrade ownership. The actual Lua
Aghanim manager is tested for consumed Shard, stored items, Blessing, independent
Scepter loss, idempotent repeated reconciliation, invalid helpers, illusions,
client safety, untouched Return visibility and suppression of generic Fighter
upgrades. The combined content and expansion regressions pass104 tests.
The first full check exposed an omitted native-helper allowlist entry, which
was corrected with exact hero/slot/source conditions. The final `npm run check`
passes with zero failed checks, including wave-pressure and installed native
Boss-kit audits. All actual engine acceptance remains pending.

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

## Slot 1: `enfos_kunkka_torrent`

Native counterpart: `kunkka_torrent`

Classification: TUNE

Decision and required engine checks appear in the pre-implementation table above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |

## Slot 2: `enfos_kunkka_tidebringer`

Native counterpart: `kunkka_tidebringer`

Classification: TUNE

Decision and required engine checks appear in the pre-implementation table above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |

## Slot 3: `enfos_kunkka_x_marks_the_spot`

Native counterpart: `kunkka_x_marks_the_spot`

Classification: PVE-CONVERT

Decision and required engine checks appear in the pre-implementation table above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |

## Slot 4: `enfos_kunkka_ghostship`

Native counterpart: `kunkka_ghostship`

Classification: TUNE

Decision and required engine checks appear in the pre-implementation table above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |

## Slot 5: `enfos_kunkka_admirals_rum`

Native counterpart: `kunkka_admirals_rum`

Classification: TUNE

Decision and required engine checks appear in the pre-implementation table above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 source inspected. Actual owner Dota acceptance remains pending. |
