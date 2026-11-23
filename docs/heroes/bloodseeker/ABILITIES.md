# Bloodseeker

Fourth planned addition in the owner-requested48-to56 expansion. Native hero4,
Agility, Enfos Fighter. Current source roster51. Classification precedes gameplay
changes. Source integration and owner Dota acceptance are pending.

Primary evidence: [build6989 snapshot](../../audit/BLOODSEEKER_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/bloodseeker_native_hero_6989.txt),
read November23, SourceRevision11264029. Model, sound/voice banks and all five
icons were verified. Native resource presence does not establish VFX/SFX PASS.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_bs_bloodrage` / `bloodseeker_bloodrage` | TUNE | Keep native immediate self buff, nonlethal1.2% health/second cost, duration8 and zero mana. Ten ranks span attack speed55..130, spell amplification12..24% and cooldown14..8. Preserve Shard1.5% target-max-health pure attack damage, without adding healing or ally casting. |
| W | `enfos_bs_blood_bath` / `bloodseeker_blood_bath` | TUNE | Keep native delayed pure area ritual/silence, radius600, range1500, delay2.6 plus cast0.3. Ten ranks span damage100..265, silence3..6, cooldown15..12 and mana90..120. Keep baseline heal/strong-dispel fields0. |
| E | `enfos_bs_thirst` / `bloodseeker_thirst` | TUNE | Keep native hero-wound movement/vision/True Sight and max-speed unlock, with ten movement ranks12..36%. Preserve health thresholds100/25, hero stacking,4s death linger, illusion exclusion and Break. Ordinary creeps do not trigger it; native hero Bosses retain that interaction. No guessed active facet or Lua global scan. |
| R | `enfos_bs_rupture` / `bloodseeker_rupture` | TUNE | Already targets HERO and BASIC. Keep native10% current-health initial pure damage, movement45..55% and damage_cap_amount200 metadata. Ten ranks span duration7..11, cooldown75..65 and mana125..225. Preserve Scepter+5 initial percentage,2 charges and cooldown-10, without copied distance tracking or Boss caps. |
| D | `enfos_bs_sanguivore` / `bloodseeker_sanguivore` | TUNE | Keep native kill heal30 plus killed-unit health percentage, creep reduction40% and nearby allied hero-kill half heal. Strip innate/hidden UI and replace hero-level growth with ten paid healing ranks1.5..45%. Preserve Break. Talent overheal barrier and pure-damage lifesteal remain0. |

## PvE and current upgrade boundary

Normal waves use creature units. Boss planning in
`game/scripts/vscripts/waves/wave_definitions.lua` resolves every Boss slot to a
real native `npc_dota_hero_*` name before spawning. Thirst therefore retains
its native hero/Boss-wound purpose, while Sanguivore provides wave-kill sustain.
Actual native recognition/stacking must still be verified in Dota. Do not claim
that ordinary creeps contribute Thirst or add an invisible creep bonus.

Rupture already accepts BASIC in installed KV, so no target conversion is needed.
Native current-health opening damage, path damage, displacement/teleport rules,
purge/immunity, native cap metadata and cleanup remain engine owned. No Lua
distance thinker or secondary damage event is planned. All numbers are
provisional seeds until real match measurements are available.

The active native slots assign Q/W/E/Sanguivore/R, with generic_hidden in slot4.
An unassigned Blood Mist definition remains in the source with Scepter grant
metadata and older text. Current Rupture explicitly owns Scepter charges/damage/
cooldown and current native hero slots do not assign Blood Mist. Keep it
unassigned rather than guessing an additional button. Q owns Shard1.5%, matching
installed data rather than older web summaries. Suppress generic Fighter Shard
attack speed/slow and generic ultimate Scepter bonuses only for the owned kit.

## Research and provenance

[Valve's Bloodseeker page](https://www.dota2.com/hero/bloodseeker) search text
corroborates hero-wound Thirst and current-health Rupture. Installed localization
is primary for all damage/heal and upgrade semantics. A reference search found
native Sanguivore and Rupture in Watcher of Samsara's exported hero KV. No exact
version/license was established, no code/custom assets imported and no engine
alias behavior inferred from the reference.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Verify all ten ranks/free D/49 paid points, Q nonlethal self cost and Shard,
W delayed hit/silence, native Thirst on wounded hero Bosses/illusions, R opening
damage and moving/stationary creature/Boss targets, teleports/displacements,
Scepter charges/Blessing/loss and D creep/hero/nearby allied-kill healing.
Check Break, death, repeated casts, reconnect, peak-wave cost, all locales,
native effects/audio/cold resources and VConsole. No source test certifies these.
