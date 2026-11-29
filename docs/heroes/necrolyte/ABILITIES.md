# Necrophos — first expansion hero

Shared acquisition note,2026-11-24: Necrophos is a source pilot for the [A010
Blessing transaction repair](../../audit/ALL_CODE_REVIEW_2026-11-24.md). Physical
and consumed Scepter recognition/Mage routing are mock-checked; native aura or
Scythe upgrade execution is not covered. Existing per-skill classifications and
pending engine, upgrade, VFX/SFX and reconnect gates remain unchanged.

Status: IMPLEMENTED BUT NOT ENGINE-VERIFIED. Necrophos is registered as a Mage with five ten-rank abilities and native Death Seeker as his Shard ability.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_necrolyte`; role: Mage. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_necro_death_pulse` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET | NOT_EXPLICIT | necrolyte_death_pulse |
| 2 | `enfos_necro_ghost_shroud` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_IMMEDIATE | NOT_EXPLICIT | necrolyte_ghost_shroud |
| 3 | `enfos_necro_heartstopper_aura` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE \| DOTA_ABILITY_BEHAVIOR_AURA | NOT_EXPLICIT | necrolyte_heartstopper_aura |
| 4 | `enfos_necro_reapers_scythe` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | necrolyte_reapers_scythe |
| 5 | `enfos_necro_sadist` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | necrolyte_sadist |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_necrolyte.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `b905095b209dcb1cead2ac8480fe66c57920571dc1b91e4e01df0e7fa34fa31b`.
Installed build: ClientVersion=6967; SourceRevision=11168076; Oct 24 2026. Snapshot observation UTC: 2026-10-25.
Archive provenance: [source snapshot](../../audit/NECROPHOS_NATIVE_SOURCE_2026-10-25.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |

### Per-ability review leads

- `enfos_necro_death_pulse`: cast/impact/modifier contract and lifetime.
- `enfos_necro_ghost_shroud`: cast/impact/modifier contract and lifetime.
- `enfos_necro_heartstopper_aura`: intrinsic modifier, Break/illusion behavior, live rank refresh.
- `enfos_necro_reapers_scythe`: target flags, immunity, spell block/reflect if applicable, target loss; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_necro_sadist`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Slot 1: `enfos_necro_death_pulse`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Test damage and healing projectile impacts on grouped creeps and allies. |
| Targeting | PENDING | Test valid targets and immunity against the native cast rules. |
| Ranks | PENDING | Check the first and tenth ranks and the paid point budget in Dota. |
| VFX | PENDING | Observe native effects on cast and impact. |
| SFX | PENDING | Listen for native audio, including repeated casts. |
| Animation | PENDING | Verify native model presentation in Dota. |
| Modifiers | PENDING | Inspect native state and interactions in the Tools arena. |
| Precache | PENDING | Check first use after a clean launch for missing resources. |
| Cleanup | PENDING | Check death and repeated use for lingering effects. |
| Boss | PENDING | Measure the relevant effect against a Boss. |
| Upgrades | PENDING | Check the kit before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect native HUD rendering in each supported locale. |
| Performance | PENDING | Observe performance in a dense wave. |
| Reconnect | PENDING | Check rank, item and modifier state after reconnect. |
| VConsole | PENDING | Review owner runtime logs for errors. |


## Slot 2: `enfos_necro_ghost_shroud`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Test ethereal state, dispel and restoration amplification. |
| Targeting | PENDING | Test valid targets and immunity against the native cast rules. |
| Ranks | PENDING | Check the first and tenth ranks and the paid point budget in Dota. |
| VFX | PENDING | Observe native effects on cast and impact. |
| SFX | PENDING | Listen for native audio, including repeated casts. |
| Animation | PENDING | Verify native model presentation in Dota. |
| Modifiers | PENDING | Inspect native state and interactions in the Tools arena. |
| Precache | PENDING | Check first use after a clean launch for missing resources. |
| Cleanup | PENDING | Check death and repeated use for lingering effects. |
| Boss | PENDING | Measure the relevant effect against a Boss. |
| Upgrades | PENDING | Check the kit before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect native HUD rendering in each supported locale. |
| Performance | PENDING | Observe performance in a dense wave. |
| Reconnect | PENDING | Check rank, item and modifier state after reconnect. |
| VConsole | PENDING | Review owner runtime logs for errors. |


## Slot 3: `enfos_necro_heartstopper_aura`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Measure sustained normal-creep and Boss damage with and without Scepter. |
| Targeting | PENDING | Test valid targets and immunity against the native cast rules. |
| Ranks | PENDING | Check the first and tenth ranks and the paid point budget in Dota. |
| VFX | PENDING | Observe native effects on cast and impact. |
| SFX | PENDING | Listen for native audio, including repeated casts. |
| Animation | PENDING | Verify native model presentation in Dota. |
| Modifiers | PENDING | Inspect native state and interactions in the Tools arena. |
| Precache | PENDING | Check first use after a clean launch for missing resources. |
| Cleanup | PENDING | Check death and repeated use for lingering effects. |
| Boss | PENDING | Measure the relevant effect against a Boss. |
| Upgrades | PENDING | Check the kit before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect native HUD rendering in each supported locale. |
| Performance | PENDING | Observe performance in a dense wave. |
| Reconnect | PENDING | Check rank, item and modifier state after reconnect. |
| VConsole | PENDING | Review owner runtime logs for errors. |


## Slot 4: `enfos_necro_reapers_scythe`

Classification: PVE-CONVERT

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Test normal-creep targeting and delayed Boss damage. |
| Targeting | PENDING | Test valid targets and immunity against the native cast rules. |
| Ranks | PENDING | Check the first and tenth ranks and the paid point budget in Dota. |
| VFX | PENDING | Observe native effects on cast and impact. |
| SFX | PENDING | Listen for native audio, including repeated casts. |
| Animation | PENDING | Verify native model presentation in Dota. |
| Modifiers | PENDING | Inspect native state and interactions in the Tools arena. |
| Precache | PENDING | Check first use after a clean launch for missing resources. |
| Cleanup | PENDING | Check death and repeated use for lingering effects. |
| Boss | PENDING | Measure the relevant effect against a Boss. |
| Upgrades | PENDING | Check the kit before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect native HUD rendering in each supported locale. |
| Performance | PENDING | Observe performance in a dense wave. |
| Reconnect | PENDING | Check rank, item and modifier state after reconnect. |
| VConsole | PENDING | Review owner runtime logs for errors. |


## Slot 5: `enfos_necro_sadist`

Classification: TUNE

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Gameplay | PENDING | Confirm kill stacks, expiration and starting rank without spending a point. |
| Targeting | PENDING | Test valid targets and immunity against the native cast rules. |
| Ranks | PENDING | Check the first and tenth ranks and the paid point budget in Dota. |
| VFX | PENDING | Observe native effects on cast and impact. |
| SFX | PENDING | Listen for native audio, including repeated casts. |
| Animation | PENDING | Verify native model presentation in Dota. |
| Modifiers | PENDING | Inspect native state and interactions in the Tools arena. |
| Precache | PENDING | Check first use after a clean launch for missing resources. |
| Cleanup | PENDING | Check death and repeated use for lingering effects. |
| Boss | PENDING | Measure the relevant effect against a Boss. |
| Upgrades | PENDING | Check the kit before and after Shard, Scepter and Blessing. |
| Localization | PENDING | Inspect native HUD rendering in each supported locale. |
| Performance | PENDING | Observe performance in a dense wave. |
| Reconnect | PENDING | Check rank, item and modifier state after reconnect. |
| VConsole | PENDING | Review owner runtime logs for errors. |


## Verified source and limitations

Installed `scripts/npc/heroes/npc_dota_hero_necrolyte.txt` read via Workshop MCP on 2026-10-25. Local `game/dota/steam.inf`: ClientVersion 6967, SourceRevision 11168076, VersionDate Oct 24 2026. [Structured ability snapshot](../../audit/NECROPHOS_NATIVE_SOURCE_2026-10-25.json), [archived source](../../audit/sources/necrolyte_native_hero_2026-10-25.txt). SHA256 refers to the archived UTF-8/LF text, not the original VPK bytes.

Native slots: Q Death Pulse, W Ghost Shroud, E Heartstopper Aura; native slot4 Death Seeker is Shard-granted, slot5 Sadist is a hidden innate, slot6 Reaper's Scythe is the ultimate. Do not infer R from native slot4.

Native model `models/heroes/necrolyte/necrolyte.vmdl_c` and sound bank `soundevents/game_sounds_heroes/game_sounds_necrolyte.vsndevts_c` exist in installed VPK. Bank contents, particle control points and engine presentation remain unverified. Reading the uncompiled sound-event path failed; this is not evidence that its compiled bank is missing.

## Pre-implementation decisions

| Enfos slot / proposed stable ID | Native counterpart | Classification and rationale | Implementation direction |
| --- | --- | --- | --- |
| Q `enfos_necro_death_pulse` | `necrolyte_death_pulse` | TUNE: native damage/heal projectiles already fit waves; extend to ten ranks. | Preserve native cast, enemy damage, ally healing, travel, animation and audio; retain radius500/speed400 unless explicitly tuned. |
| W `enfos_necro_ghost_shroud` | `necrolyte_ghost_shroud` | TUNE: ethereal survival, healing synergy and nearby slow already fit PvE. | Preserve native defensive tradeoff and slow; ten-rank numerical curve. No extra nuke. |
| E `enfos_necro_heartstopper_aura` | `necrolyte_heartstopper_aura` | TUNE: sustained area pressure and native Scepter regeneration interaction fit PvE. | Native breakable aura; rank curve and Boss percentage-damage review required before enablement. |
| R `enfos_necro_reapers_scythe` | `necrolyte_reapers_scythe` | PVE-CONVERT: installed target type is HERO only, excluding ordinary hostile waves. | First evaluate minimal native HERO+BASIC target override. Preserve delayed missing-health magical damage and stun; do not introduce unconditional creature kills. Native C++ target checks, reward attribution and Boss rules require separate evidence. |
| D `enfos_necro_sadist` | `necrolyte_sadist` | TUNE: kill-driven temporary regeneration supports the identity. | One native regeneration owner, ten learnable ranks, free initial rank. Hidden innate currently uses regen3.8 + hero_levelup0.2, hero_multiplier4, duration8; do not add a second copied regen system. |

Q and W use native BaseClass aliases with authored ranks 5–10. Q keeps radius 500 and projectile speed 400, reaching 550 damage and 238 healing at rank 10. W keeps the native ethereal tradeoff and reaches 5 seconds, 87% restoration amplification and 31% enemy slow at rank 10. Balance is provisional. Startup precaches the installed Necrophos particle folder and sound bank. Q/W tooltips are available in all four locales. The VPK hero source was re-read on November 14 from installed build 6975, revision 11236380. It matches the archived source after newline normalization. Native cast, targeting, SFX and resource load remain pending owner Dota testing.

Native R base damage_per_health0.7/0.8/0.9, stun1.5, cooldown100, hp_per_kill/mana_per_kill1/2/3. Native reward accumulation must not become an unchecked creep-farming multiplier. Normal creeps and Bosses need explicit expected outcomes; no Elite framework will be added.

E keeps the native aura at radius 700 and reaches its native maximum of 2.3% at rank 10, with lower intermediate values. Its Scepter uses the native 50% regeneration coefficient and the generic Enfos ultimate bonuses are suppressed for heroes that own this alias. Boss health loss and Scepter damage with stacked regeneration remain playtest gates.

R uses a native alias with HERO and BASIC as target types. The authored missing-health coefficient reaches the native maximum of 0.9, with two zeroed per-kill regeneration values to prevent indefinite farming. Verify in the engine that the native cast filter accepts BASIC, damage triggers after the stun and Boss controls apply. D uses one exposed native alias with the passive flag and no explicit Innate flag. It has a four-second regeneration duration and 1.0–2.8 regeneration per stack, plus the native hero multiplier. Verify the engine honors the exposed behavior and awards only the Enfos free rank. All three abilities have four locale entries. Curves are provisional.

## Dependencies to resolve before enabling

2026-11-29 A108 pre-implementation classification: Death Seeker remains **KEEP**.
Installed build6997/SourceRevision11278692 still declares one Shard-granted rank
and SubAbilityNames=necrolyte_death_pulse. Repair only acquisition/reconciliation
authority, exact native alias/modifier binding and read-only value routing. Keep
trained Q, the four-rank native provider cap, one bridge, existing numbers and
native cast/target/projectile/ethereal/VFX/audio behavior. Do not infer native
impact damage from a KV/API/mock result; all owner engine acceptance stays pending.

2026-11-29 A108 source repair: the actual managed Shard path now passes its
admission into reconciliation. The helper reserves an actor token before native
queries, checks current living primary/consumed entitlement/Q identity and rank
before each write, and observes exact owned aliases/bridge after native effects.
Unknown/foreign state cannot grant a replacement; accepted partial allocation is
reused. The private provider is hidden/inactive before training, with its native
four-rank cap. Death Seeker is enabled only after the complete provider/bridge
state is observed; loss/untrained Q verifies hidden/inactive retirement. Read-only
override queries verify exact Q/provider/parent/caster and captured rank after
the value getter; damage remains server-only. Bounded server diagnostics and
existing optional readiness tracing remain; no numbers, native cast behavior,
assets, localization, innate, points or paid ranks changed. New88 cases pass in
645 related integrations; exact e2293a9 helper gives14 controls/73 failures/one
metadata skip. This is source/mock evidence, not native impact certification.
See A108 in the central audit for full-check evidence and pending owner gates.

- Death Seeker is KEEP. Installed KV grants the native ability with Shard and points its subability to the exact `necrolyte_death_pulse` name. The native ability occupies slot 6. The existing Aghanim manager reconciles visibility and activation after obtaining or losing Shard and while the selected hero is alive. It requires trained Q, adds a hidden, inactive native Pulse provider when needed, and reuses it and its modifier on subsequent reconciliations. The native provider rank is capped at four. The modifier routes supported Pulse special queries to the current Enfos Q rank.
- Native Death Seeker still owns targeting, travel, ethereal behavior, presentation and cleanup. Build 6975 API documentation lists `GetAbilityDamage` as server-only, so the bridge handles that key on the server. The server requires a consumed Shard modifier before enabling Death Seeker. The mock checks that an inventory item alone leaves it disabled. Exact C++ queries (especially whether Death Seeker reads damage through the override), actual activation and projectile values require Dota testing. In the Tools arena, compare Q rank 1 and 10 for both hostile and friendly targets, check root/death/target loss, and verify only one visible Q and one Shard ability after respawn. Check that normal Necrophos and any native Boss remain isolated.
- E Scepter `heal_regen_to_damage` adds50; native owns this interaction. Generic Mage/ultimate upgrades must not silently stack as a substitute for native Scepter/Shard.
- Sadist innate flags are NOT_LEARNABLE/HIDDEN/FORCE_NO_INNATE_UI. D must expose ten paid/free ranks without receiving a second automatic innate or consuming its free starting point. Native rank and hero-level scaling need an explicit curve.
- Selection whitelist, hero KV, generated server roster and exact roster checks now include Necrophos as the ninth Mage and 41st hero. The other roles each have eight members. The final three additions bring the roster to 44.
- The generated inventory, structural contract, hero name and five skill descriptions now cover the implemented base kit. In-game selection and UI acceptance remain pending.

## Reference review / provenance

Workshop reference corpus searched for `necrolyte_reapers_scythe`; inspected WORLD OF DOTA, Workshop2880603428, `scripts/vscripts/heroes/npc_dota_hero_necrolyte_custom/necrolyte_reapers_scythe_custom.lua`. REFERENCE_ONLY: exact upstream revision and reuse license not established; no code/assets copied. It illustrates delayed target modifier damage, but also unconditional nonhero Kill, string-based Boss exclusion and a malformed particle path. Those patterns are rejected; they do not prove the required Enfos behavior or native CP semantics. The reference was not run in Dota.

Online architectural reference: [ModDota scripting introduction](https://moddota.com/scripting-introduction), identifying hero overrides, ability definitions, native overrides and whitelist responsibilities. Installed files remain the numerical/identifier source.

## Acceptance gates

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Native IDs and KV | FILE_VERIFIED | Build6967 snapshot, seven native definitions; does not prove C++ internals. |
| Implementation / ten ranks / paid points | PENDING | All five definitions authored. Selection and engine rank verification remain. |
| Normal-creep and Boss targeting / damage | PENDING | The Enfos R alias declares HERO and BASIC. Verify that the native cast accepts the creep and measure the stun and damage against Bosses. |
| Shard / Scepter / Blessing | PENDING | Mock validates Shard acquisition/loss, rank-dependent bridge queries and no duplicate provider; native casts and upgrade behavior require gameplay evidence. |
| VFX / SFX / animation / precache | PENDING | Model and bank existence only; actual casting/cold start/audio/CPs untested. |
| Lifecycle / Break / dispel / death | PENDING | Native metadata recorded; no engine pass. |
| Localization EN/TR/RU/zh-CN | PENDING | Hero, five skills and upgrade descriptions are generated in all four languages. HUD rendering requires Dota. |
| Selection / multiplayer / reconnect | PENDING | Must preserve authoritative ownership and avoid duplicate passives/providers. |
| Performance / regression | PENDING | No new production thinkers or scans; implementation still required. |
| Dota / VConsole | PENDING | Owner testing deferred; game not launched or controlled. |

## Owner Dota acceptance

1. Cold start the addon after updating the local source. In a normal match select Necrophos and confirm level 1, zero spendable points, Sadist at rank 1, Q/W/E/R at rank 0 and no selectable talent or extra native Sadist. Verify rank gates and confirm all five spells can reach rank 10 by hero level 50.
2. In `enfos_test`, use the existing **Health** button after changing ranks or upgrades. In the snapshot, `native_ability_state` lists Death Seeker and the native Pulse provider when present, and the `necro_pulse_*` line compares the native damage getter and special lookup with Enfos Q. With no Shard, Death Seeker should be hidden and inactive. With Shard and learned Q it should be visible and active, while the provider stays hidden and inactive. Check rank 1 and 10. The expected Enfos Q inputs are 100/70 and 550/238 damage/heal respectively before modifiers. Record actual Death Seeker impact damage/healing on controlled targets to identify which value the engine uses. An overridden query alone cannot prove an impact used it.
3. With trained Heartstopper Aura, compare `necro_aura_regen_coefficient` at baseline, with Scepter, and after buying Ascended Aghanim’s Blessing through the shop in a normal match. The configured values are 0, 50 and 50. Both existing Blessing purchase paths request the native consumed Scepter modifier. Record observed aura pulses at a fixed health regeneration rate to verify that the upgrade persists when the inventory slot is freed.
4. Cast Scythe on an ordinary wave creep and a Boss at known missing health. Verify target legality, delayed damage, stun, immunity and no permanent regeneration from Scythe kills. Verify Ghost Shroud restoration, incoming magic damage, dispel and Sadist stack expiry. Repeat across death and reconnect. Capture actual particles, sounds, any gameplay mismatch and VConsole warnings with the tested commit and build.

The Health snapshot is read-only and PvE gameplay acceptance remains pending. The local console log inspected predates the Necrophos implementation.

The local Steam addon junction points to this workspace's `game` directory and `game/maps/enfos_test.vpk` is present. The owner can load either map from Workshop Tools VConsole:

```text
dota_launch_custom_game enfos_sametc enfos
dota_launch_custom_game enfos_sametc enfos_test
```

Run the commands in separate sessions. Use normal `enfos` for the level 1 snapshot, pre-upgrade cases, and the Scepter-to-Blessing purchase. `enfos_test` prepares level 10, Scepter and Shard automatically, so use it for post-upgrade comparisons. For the rank 10 and full-budget checks, gain XP normally or use the following local Tools VConsole command after the arena logs `hero_ready`. It targets solo player slot 0 on `enfos_test`, grants the missing XP through the match progression API, and leaves skill points to be spent through the HUD:

```text
script local h=PlayerResource:GetSelectedHeroEntity(0); if IsInToolsMode() and GetMapName()=="enfos_test" and h and not h:IsNull() and h:GetUnitName()=="npc_dota_hero_necrolyte" then local xp=require("heroes/match_levels"):BuildXPThresholds()[50]-h:GetCurrentXP(); if xp>0 then h:AddExperience(xp,DOTA_ModifyXP_Unspecified,false,true) end end
```

Take a Health snapshot with Q still at rank 1 before spending the remaining points, then again at Q rank 10. With all five skills at rank 10 the point counter should reach zero. The arena is single-player. Use a separate normal local lobby for teammate targeting and reconnect checks.

The Boss base modifier gives 60% stacking status resistance and caps reflected damage above 150. It provides no Scythe-specific damage limit. For the Scythe test, record target max HP, HP just before the delayed impact, magic resistance, and HP immediately after impact. The authored raw damage is missing health × the current 0.45–0.90 rank coefficient. Measure the stun separately because native application of status resistance remains pending.
