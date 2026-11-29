# Oracle

Shared controller note,2026-11-29: Oracle is a source pilot for
[A107](../../audit/ALL_CODE_REVIEW_2026-11-24.md). The existing Rain/Deck helper
rechecks current actor/lifecycle and actual item entitlement before each native
rank/visibility/activation write. Existing classifications remain: Rain KEEP,
Deck PVE-CONVERT, ordinary skills TUNE. No numeric/ID/resource changes; native
card/rain behavior and all owner Dota/VFX/SFX/reconnect gates remain PENDING.

Fourth owner-approved expansion hero. Support, focused on dispels, magic protection and rescue. Valve hero ID 111. [Installed hero file](../../audit/sources/oracle_native_hero_6975.txt), build 6975, revision 11236380. The installed file supplies the current ability keys and values. [Valve’s 2026 update](https://www.dota2.com/summerscrub2026) confirms enemy dispel behavior for allied Fate’s Edict and False Promise's 800–900 cast range.

| Slot | Native ability | Classification | Decision |
| --- | --- | --- | --- |
| Q | `oracle_fortunes_end` | TUNE | Keep the channel, tracking bolt, enemy root and dispel. Scale damage while retaining the native maximum root and a bounded cooldown. |
| W | `oracle_fates_edict` | TUNE | Keep the native ally magic protection and enemy disarm. Preserve target flags and limit duration to five seconds. |
| E | `oracle_purifying_flames` | TUNE | Preserve initial magical damage followed by healing. Check allied nonlethal behavior and the W and Q combinations. |
| R | `oracle_false_promise` | TUNE | Keep the allied save and deferred damage/healing. Preserve the ten-second maximum duration and check self-target on solo. |
| D | `oracle_clairvoyant_cure` | TUNE | Use the installed breakable healing amplification passive at ten ranks in the independent Enfos slot. Native rune forecasting has no role in the authored wave loop, and remains outside the Enfos kit. Test native passive ownership and real healing output. |
| Shard | `oracle_rain_of_destiny` | KEEP | Keep the native item-granted point spell, healing and area pressure. |
| Scepter | `oracle_diviners_deck` | PVE-CONVERT | Retain the card mechanics with a hero-local alias. Set the gold bonus to zero. Wave units have zero native bounty, but Enfos explicitly pays gold through PlayerResource. Native modifier coverage of that custom payout is unverified, so suppress the variable at the source. |

The Workshop reference corpus listed World of Dota 2880603428 with a custom False Promise implementation. No external code or assets were reused. Engine behavior, VFX/SFX, dense-wave performance, death and reconnect remain pending.

The server requires a consumed Shard modifier before enabling Rain and checks native active Scepter or consumed Blessing for Deck. The regression simulates stored items, native activation, Blessing conversion and upgrade removal. The engine still has to prove actual card and rain effects.

Oracle is the 44th hero in the selection list. The existing Aghanim manager reconciles slot 6 Rain of Destiny with Shard and slot 7 Diviner’s Deck with Scepter or Blessing. Generic Support Shard heal amplification and generic Scepter ultimate bonuses are suppressed for the Enfos kit. The five ten-rank definitions and the one-rank Deck alias have four-language descriptions. R retains a ten-second duration cap and 63-second minimum base cooldown. D reaches 7.5% heal amplification at rank 10. Check actual native card activation and rotation on all five cards, zero extra gold on a controlled wave kill, and Rain/Deck recovery after respawn and reconnect. The existing wave gold service remains the only authored reward path.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_oracle`; role: Support. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_oracle_fortunes_end` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_AOE \| DOTA_ABILITY_BEHAVIOR_CHANNELLED \| DOTA_ABILITY_BEHAVIOR_DONT_CANCEL_CHANNEL | NOT_EXPLICIT | oracle_fortunes_end |
| 2 | `enfos_oracle_fates_edict` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | oracle_fates_edict |
| 3 | `enfos_oracle_purifying_flames` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | oracle_purifying_flames |
| 4 | `enfos_oracle_false_promise` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | oracle_false_promise |
| 5 | `enfos_oracle_clairvoyant_cure` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | oracle_innate_rune_prediction_top |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_oracle.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `e0b79426cf1bca19cef72569003620dddc92f1f25011a38ad06e7807b112cdf2`.
Installed build: ClientVersion=6975; SourceRevision=11236380; Nov 12 2026. See dossier for source observation.
Archive provenance: [source snapshot](../../audit/sources/oracle_native_hero_6975.txt). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| HeroID | `111` |
| Ability1 | `oracle_fortunes_end` |
| Ability2 | `oracle_fates_edict` |
| Ability3 | `oracle_purifying_flames` |
| Ability4 | `oracle_rain_of_destiny` |
| Ability5 | `oracle_diviners_deck` |
| Ability6 | `oracle_false_promise` |
| Ability7 | `oracle_prognosticate` |

### Per-ability review leads

- `enfos_oracle_fortunes_end`: channel tick, interrupt, looping audio and thinker expiry; target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_oracle_fates_edict`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_oracle_purifying_flames`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_oracle_false_promise`: target flags, immunity, spell block/reflect if applicable, target loss; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_oracle_clairvoyant_cure`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_oracle_fortunes_end`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Measure tap and full channel against a creep and check allied dispel. |
| Targeting | PENDING | Verify targeting in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks in Dota and record the tested build. |
| VFX | PENDING | Verify vfx in Dota and record the tested build. |
| SFX | PENDING | Verify sfx in Dota and record the tested build. |
| Animation | PENDING | Verify animation in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers in Dota and record the tested build. |
| Precache | PENDING | Verify precache in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup in Dota and record the tested build. |
| Boss | PENDING | Verify boss in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades in Dota and record the tested build. |
| Localization | PENDING | Verify localization in Dota and record the tested build. |
| Performance | PENDING | Verify performance in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole in Dota and record the tested build. |

## Slot 2: `enfos_oracle_fates_edict`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Check allied magic protection and enemy disarm, including Boss duration. |
| Targeting | PENDING | Verify targeting in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks in Dota and record the tested build. |
| VFX | PENDING | Verify vfx in Dota and record the tested build. |
| SFX | PENDING | Verify sfx in Dota and record the tested build. |
| Animation | PENDING | Verify animation in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers in Dota and record the tested build. |
| Precache | PENDING | Verify precache in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup in Dota and record the tested build. |
| Boss | PENDING | Verify boss in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades in Dota and record the tested build. |
| Localization | PENDING | Verify localization in Dota and record the tested build. |
| Performance | PENDING | Verify performance in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole in Dota and record the tested build. |

## Slot 3: `enfos_oracle_purifying_flames`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Test W–E on an ally and E–Q on a creep. |
| Targeting | PENDING | Verify targeting in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks in Dota and record the tested build. |
| VFX | PENDING | Verify vfx in Dota and record the tested build. |
| SFX | PENDING | Verify sfx in Dota and record the tested build. |
| Animation | PENDING | Verify animation in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers in Dota and record the tested build. |
| Precache | PENDING | Verify precache in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup in Dota and record the tested build. |
| Boss | PENDING | Verify boss in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades in Dota and record the tested build. |
| Localization | PENDING | Verify localization in Dota and record the tested build. |
| Performance | PENDING | Verify performance in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole in Dota and record the tested build. |

## Slot 4: `enfos_oracle_false_promise`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Verify self and ally cast, delayed lethal damage and healing. |
| Targeting | PENDING | Verify targeting in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks in Dota and record the tested build. |
| VFX | PENDING | Verify vfx in Dota and record the tested build. |
| SFX | PENDING | Verify sfx in Dota and record the tested build. |
| Animation | PENDING | Verify animation in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers in Dota and record the tested build. |
| Precache | PENDING | Verify precache in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup in Dota and record the tested build. |
| Boss | PENDING | Verify boss in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades in Dota and record the tested build. |
| Localization | PENDING | Verify localization in Dota and record the tested build. |
| Performance | PENDING | Verify performance in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole in Dota and record the tested build. |

## Slot 5: `enfos_oracle_clairvoyant_cure`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Measure healing at ranks 1 and 10 with and without Break. |
| Targeting | PENDING | Verify targeting in Dota and record the tested build. |
| Ranks | PENDING | Verify ranks in Dota and record the tested build. |
| VFX | PENDING | Verify vfx in Dota and record the tested build. |
| SFX | PENDING | Verify sfx in Dota and record the tested build. |
| Animation | PENDING | Verify animation in Dota and record the tested build. |
| Modifiers | PENDING | Verify modifiers in Dota and record the tested build. |
| Precache | PENDING | Verify precache in Dota and record the tested build. |
| Cleanup | PENDING | Verify cleanup in Dota and record the tested build. |
| Boss | PENDING | Verify boss in Dota and record the tested build. |
| Upgrades | PENDING | Verify upgrades in Dota and record the tested build. |
| Localization | PENDING | Verify localization in Dota and record the tested build. |
| Performance | PENDING | Verify performance in Dota and record the tested build. |
| Reconnect | PENDING | Verify reconnect in Dota and record the tested build. |
| VConsole | PENDING | Verify vconsole in Dota and record the tested build. |
