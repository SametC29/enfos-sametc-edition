# Abaddon

Second planned addition in the owner-requested48-to56 expansion. Native hero102,
Universal, Enfos Support. Current source roster49. Classification precedes
gameplay changes. Source integration and actual owner Dota acceptance are pending.

Primary evidence: [build6989 snapshot](../../audit/ABADDON_NATIVE_SOURCE_2026-11-23.json)
and [native source archive](../../audit/sources/abaddon_native_hero_6989.txt),
read November23, SourceRevision11264029. Native model, sound/voice banks and all
five ability icons were verified. Actual rendering/audio is a separate gate.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_abaddon_death_coil` / `abaddon_death_coil` | TUNE | Keep native ally heal/speed buff and enemy magical damage/slow. Preserve actual BOTH/HERO\|CREEP flags, nonlethal40% self-cost and barrier interaction. Ten ranks span damage/heal95..320, cooldown8..5, mana50..65, slow/buff duration0.7..1.0. Current Scepter adds400 AoE and native100% attack damage/80% item potency on enemy hits. |
| W | `enfos_abaddon_aphotic_shield` / `abaddon_aphotic_shield` | TUNE | Keep native all-damage barrier, strong dispel and675-radius explosion, including fog restrictions. Ten ranks span absorption120..210, cooldown/recharge12..6, mana110..140. Preserve12s lifetime. Shard returns75% absorbed damage in native675 radius. No baseline charges from removed talents. |
| E | `enfos_abaddon_frostmourne` / `abaddon_frostmourne` | TUNE | Keep current native attack-applied curse,3s duration,0.5s DoT ticks and Break. Ten ranks span slow10..25%, allied attack speed15..30, self22.5..45 and DoT12..36. No obsolete four-hit/silence logic. |
| R | `enfos_abaddon_borrowed_time` / `abaddon_borrowed_time` | TUNE | Keep native strong dispel, damage-to-heal transformation, manual disabled casting and auto activation below400 health while ready. Ten ranks span duration4..6 and cooldown85..65, zero mana. Break disables native automatic activation. No invented Scepter or copied heal listener. |
| D | `enfos_abaddon_withering_mist` / `abaddon_withering_mist` | TUNE | Keep native non-item damage applying5s restoration reduction, increasing as target health falls. Minimum10% stays fixed; ten paid ranks span maximum40..69%, replacing native hero-level scaling. Strip innate/hidden metadata while preserving Break. |

## Current upgrades and native identity

The [official7.42 patch page](https://www.dota2.com/patches/7.42069666) search
extract corroborates the current Mist Coil Scepter attack/AoE upgrade. Installed
KV/localization confirm Q owns Scepter and W owns Shard. Older automatic healing
coils attached to Borrowed Time are obsolete and must not be reconstructed.
The current native curse applies directly on attacks. Old four-hit silence
guides are not the installed behavior.

All five mechanics remain native. No Lua barrier, damage inversion, reflected
damage, curse or additional modifier manager is planned. Enfos generic Support
Shard heal amplification and generic ultimate Scepter bonuses must be suppressed
only for the owned Abaddon expansion kit. Other heroes stay outside that path.

Withering Mist already applies to enemies through non-item damage. Native target
health scaling and source exclusion are retained. The native normal-level cap
informs the provisional40..69% paid-rank maximum; match-only level50 must not
silently apply extra hero-level growth. Actual native rank refresh remains
owner pending. No persistent growth or extra account state is introduced.

Reference corpus search found native Withering Mist in WORLD OF DOTA's hero KV.
Exact source version/license was not established. No external code or custom
assets were imported; that reference does not prove our native alias behavior.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Verify native ally/enemy Q, self-cost under barriers and Borrowed Time, Q
Scepter multi-target attacks/item potency, W strong dispel/barrier/explosion/
Shard under fog, E curse and allied/self speed, R manual/automatic activation,
Break, D non-item damage exclusion/health-dependent reduction and ranks1/5/10.
Include creeps, Bosses, immunity, death, repeated casts, current item state and
Blessing,49 paid points/free passive, reconnect, all four locales, VFX/SFX,
cold resources and VConsole. Source/mocks do not certify these areas.
