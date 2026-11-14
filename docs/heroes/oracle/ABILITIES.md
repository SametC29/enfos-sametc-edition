# Oracle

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

The five ten-rank definitions and the one-rank Diviner’s Deck alias are authored. The Oracle model, particle folder, sound bank and chosen passive icon were found in the installed VPK. Four-language descriptions cover the five skills, the Deck and both upgrades. R retains a ten-second duration cap and 63-second minimum base cooldown. D reaches 7.5% heal amplification at rank 10. The existing wave gold service remains the only authored reward path. Selection and the Shard/Scepter ownership integration are pending.
