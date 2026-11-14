# Necrophos — first expansion hero

Status: PARTIAL SOURCE IMPLEMENTATION. All five ten-rank definitions are present. The Shard provider and roster integration remain open. Proposed Enfos role: Mage, with sustained magic damage, self-sustain and a missing-health finisher.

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

- Q/Shard Death Seeker links to exact `necrolyte_death_pulse`; native name lookup under aliases must use the existing reviewed provider pattern if required. Do not assume icon or BaseClass aliases satisfy exact-name links.
- E Scepter `heal_regen_to_damage` adds50; native owns this interaction. Generic Mage/ultimate upgrades must not silently stack as a substitute for native Scepter/Shard.
- Sadist innate flags are NOT_LEARNABLE/HIDDEN/FORCE_NO_INNATE_UI. D must expose ten paid/free ranks without receiving a second automatic innate or consuming its free starting point. Native rank and hero-level scaling need an explicit curve.
- Selection whitelist, custom hero KV, generated server roster, UI and count/role gates currently describe40 heroes. Necrophos integration requires41 (Mage9, other roles8) as the first incremental roster, then44 after three selections. Preserve exact validation rather than disable it.
- Dossier inventory/source snapshot/contracts and four-language names/tooltips must be extended with the actual implementation. This discovery dossier deliberately has no generated production inventory.

## Reference review / provenance

Workshop reference corpus searched for `necrolyte_reapers_scythe`; inspected WORLD OF DOTA, Workshop2880603428, `scripts/vscripts/heroes/npc_dota_hero_necrolyte_custom/necrolyte_reapers_scythe_custom.lua`. REFERENCE_ONLY: exact upstream revision and reuse license not established; no code/assets copied. It illustrates delayed target modifier damage, but also unconditional nonhero Kill, string-based Boss exclusion and a malformed particle path. Those patterns are rejected; they do not prove the required Enfos behavior or native CP semantics. The reference was not run in Dota.

Online architectural reference: [ModDota scripting introduction](https://moddota.com/scripting-introduction), identifying hero overrides, ability definitions, native overrides and whitelist responsibilities. Installed files remain the numerical/identifier source.

## Acceptance gates

| Area | Status | Evidence / next proof |
| --- | --- | --- |
| Native IDs and KV | FILE_VERIFIED | Build6967 snapshot, seven native definitions; does not prove C++ internals. |
| Implementation / ten ranks / paid points | PENDING | All five definitions authored. Selection and engine rank verification remain. |
| Normal-creep and Boss targeting / damage | PENDING | Native R excludes BASIC; minimal conversion and bounded Boss interactions need verification. |
| Shard / Scepter / Blessing | PENDING | Native definitions located; exact-name dependencies unresolved. |
| VFX / SFX / animation / precache | PENDING | Model and bank existence only; actual casting/cold start/audio/CPs untested. |
| Lifecycle / Break / dispel / death | PENDING | Native metadata recorded; no engine pass. |
| Localization EN/TR/RU/zh-CN | PENDING | Five skill names and descriptions generated in all four locales. Hero and Shard integration remain. |
| Selection / multiplayer / reconnect | PENDING | Must preserve authoritative ownership and avoid duplicate passives/providers. |
| Performance / regression | PENDING | No new production thinkers or scans; implementation still required. |
| Dota / VConsole | PENDING | Owner testing deferred; game not launched or controlled. |
