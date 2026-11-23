# Mars

Third planned source unit of the agent-selected expansion, Enfos Tank. Native
hero129, Strength. The current enabled roster is46. This dossier records the
pre-implementation decisions for the next47th hero. Gameplay integration is
pending. Kunkka/Fighter remains the fourth planned addition.

[Installed build6989 snapshot](../../audit/MARS_NATIVE_SOURCE_2026-11-23.json)
and [LF-normalized native source](../../audit/sources/mars_native_hero_6989.txt)
were read on November23. They preserve source/hash/build, actual native IDs,
behavior/target flags and upgrade fields. Model, sound bank and four distinct
ability icons exist. The native `mars_dauntless` spell icon is absent. The
independent Enfos passive will use the verified `mars_bulwark` shield icon.
The actual `particles/units/heroes/hero_mars` folder has143 entries.

| Slot | Native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q `enfos_mars_spear` | `mars_spear` | TUNE | Preserve native line projectile, impale and surface pin. Ten ranks reach native damage325, stun2.2 and range1200, with cooldown14..11. Keep the native Shard impale/fire trail fields. |
| W `enfos_mars_gods_rebuke` | `mars_gods_rebuke` | TUNE | Preserve the directional physical attack/crit, displacement and slow. Ten ranks reach native crit280%, radius575 and cooldown8, with the installed hero bonus retained for native Bosses. |
| E `enfos_mars_bulwark` | `mars_bulwark` | TUNE | Installed behavior is POINT/IMMEDIATE, so retain it. Ten ranks reach native front70%/side35% physical attack reduction. Preserve direction locking, redirection and move penalty; do not restore obsolete soldier Scepter values. |
| R `enfos_mars_arena_of_blood` | `mars_arena_of_blood` | TUNE | Preserve native ring, soldiers, spear interactions and Scepter arena kill rewards. Ten ranks reach native spear damage260 and cooldown85. Keep duration5.5, radius550 and14 warriors, plus installed item increments. |
| D `enfos_mars_dauntless` | `mars_dauntless` | PVE-CONVERT | Preserve native hero-outnumbering percentage regeneration through a ten-rank alias. Add a hero-local Lua modifier solely for ordinary wave enemies, with local ally/creep queries at0.5seconds, a six-extra-creep ceiling and break/death/ability-loss cleanup. |

## Dauntless evidence and conversion boundary

Installed English localization explicitly says enemy heroes and marks
`health_regen_per_enemy` as a percentage. The native value is50 with radius900.
A flat50 HP/second per creep or a percent-max-health heal would change its
meaning. The proposed source keeps native hero regeneration10..50% across ten
ranks. The additional creep curve is2..12% per extra qualifying wave creep,
limited to six, for a maximum72% additional regeneration amplification. Count
ordinary hostile wave units for the defending team, subtract nearby real allied
heroes (including self), and exclude native hero Bosses from the added path.
The native ability retains the hero/Boss portion.

Use a uniquely named modifier with a replicated count. Its getter reads current
rank values and returns zero under Break, death or invalid ability state.
Restore must be server-only and idempotent. Reuse the existing spawn/innate
integration and Lua registration paths. It creates one bounded modifier per
Mars, with spatial queries and an early count ceiling. No new global scans or
unit manager are required. All numerical seeds remain provisional.

The API corpus verifies `MODIFIER_PROPERTY_HP_REGEN_AMPLIFY_PERCENTAGE=52`
uses `GetModifierHPRegenAmplify_Percentage` on both sides. The distinct
`MODIFIER_PROPERTY_HEALTH_REGEN_PERCENTAGE` is percent-max-health regeneration
and is outside this design.

## Current upgrade evidence

Spear declares Shard and its additional impale target, fire trail and slow.
Arena declares Scepter, cooldown reduction, extra duration and arena kill
benefits. Bulwark's old Scepter tooltip mentions soldiers, but its installed
soldier special objects are empty. Preserve the current native data. Native
aliases, creep/Boss impale, pin surfaces, Arena kill qualification, rank refresh,
item acquisition/loss/Blessing, death, reconnect, VFX/SFX, cold resources and
VConsole require owner Dota testing. Do not infer a completed interaction from
metadata or the older tooltip.

Valve's dynamic hero page yielded no readable ability text. Reference corpus
search found no Dauntless implementation. Use installed Valve behavior and an
original bounded creep extension. No external custom-game code/assets imported.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_mars_spear`

Native counterpart: `mars_spear`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Targeting | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Ranks | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| SFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Animation | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Modifiers | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Precache | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Cleanup | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Boss | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Upgrades | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Localization | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Performance | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Reconnect | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VConsole | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |

Change/test record: Pre-implementation classification on2026-11-23.

## Slot 2: `enfos_mars_gods_rebuke`

Native counterpart: `mars_gods_rebuke`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Targeting | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Ranks | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| SFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Animation | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Modifiers | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Precache | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Cleanup | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Boss | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Upgrades | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Localization | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Performance | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Reconnect | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VConsole | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |

Change/test record: Pre-implementation classification on2026-11-23.

## Slot 3: `enfos_mars_bulwark`

Native counterpart: `mars_bulwark`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Targeting | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Ranks | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| SFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Animation | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Modifiers | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Precache | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Cleanup | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Boss | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Upgrades | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Localization | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Performance | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Reconnect | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VConsole | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |

Change/test record: Pre-implementation classification on2026-11-23.

## Slot 4: `enfos_mars_arena_of_blood`

Native counterpart: `mars_arena_of_blood`

Classification: TUNE

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Targeting | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Ranks | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| SFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Animation | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Modifiers | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Precache | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Cleanup | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Boss | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Upgrades | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Localization | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Performance | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Reconnect | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VConsole | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |

Change/test record: Pre-implementation classification on2026-11-23.

## Slot 5: `enfos_mars_dauntless`

Native counterpart: `mars_dauntless`

Classification: PVE-CONVERT

The pre-implementation behavior and numerical decision is recorded above.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Targeting | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Ranks | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| SFX | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Animation | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Modifiers | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Precache | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Cleanup | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Boss | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Upgrades | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Localization | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Performance | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| Reconnect | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |
| VConsole | PENDING | Installed build6989 inspected. Gameplay implementation and actual Dota acceptance remain pending. |

Change/test record: Pre-implementation classification on2026-11-23.
