# Witch Doctor: ability evidence dossier

Shared controller note,2026-11-29: existing generic acquisition and bounded
Switcheroo reconciliation are source pilots for [A107](../../audit/ALL_CODE_REVIEW_2026-11-24.md).
Complete primary-actor fixtures preserve the existing creation/setter/refusal/
ownership/once-only regressions under stronger controller admission. Skill
classifications, numeric curves and owner engine/VFX/SFX/reconnect gates remain
unchanged; this is not native upgrade acceptance.

This dossier starts UNASSESSED/PENDING. It is a work reference, not proof that the kit works. The existing [structural inventory](../../audit/HERO_ABILITY_CONTRACTS.json) remains the source for static audit candidates.

<!-- BEGIN GENERATED INVENTORY -->
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_witch_doctor`; role: Support. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_wd_paralyzing_cask` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | abilities/pve_kits | witch_doctor_paralyzing_cask |
| 2 | `enfos_wd_voodoo_restoration` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET \| DOTA_ABILITY_BEHAVIOR_TOGGLE \| DOTA_ABILITY_BEHAVIOR_IGNORE_CHANNEL | abilities/pve_kits | witch_doctor_voodoo_restoration |
| 3 | `enfos_wd_maledict` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_AOE | abilities/pve_kits | witch_doctor_maledict |
| 4 | `enfos_wd_death_ward` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_CHANNELLED | abilities/pve_kits | witch_doctor_death_ward |
| 5 | `enfos_wd_gris_gris` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | abilities/pve_kits | witch_doctor_voodoo_restoration |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), [Lua](../../../game/scripts/vscripts/abilities/pve_kits.lua), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_witch_doctor.txt`; status: FILE_VERIFIED; SHA256: `9bf79ef6a42ed2f24f5b26e558799eb54a5ef048e82a5fda063ed99f3561f213`.
Installed build: ClientVersion=6941; SourceRevision=11041083; Sep 25 2026. Snapshot observation UTC: 2026-09-29T20:43:45.203Z.
Archive provenance: [source snapshot](../../audit/HERO_REFERENCE_SOURCE_SNAPSHOT.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/witchdoctor/witchdoctor.vmdl` |
| SoundSet | `Hero_WitchDoctor` |
| Ability1 | `witch_doctor_paralyzing_cask` |
| Ability2 | `witch_doctor_voodoo_restoration` |
| Ability3 | `witch_doctor_maledict` |
| Ability4 | `witch_doctor_voodoo_switcheroo` |
| Ability5 | `witch_doctor_gris_gris` |
| Ability6 | `witch_doctor_death_ward` |
| Ability10 | `special_bonus_unique_witch_doctor_4` |
| Ability11 | `special_bonus_hp_200` |
| Ability12 | `special_bonus_unique_witch_doctor_6` |
| Ability13 | `special_bonus_unique_witch_doctor_7` |
| Ability14 | `special_bonus_unique_witch_doctor_maledict_spread` |
| Ability15 | `special_bonus_unique_witch_doctor_2` |
| Ability16 | `special_bonus_unique_witch_doctor_3` |
| Ability17 | `special_bonus_unique_witch_doctor_5` |
| AttributeStrengthGain | `2.100000` |
| AttributeAgilityGain | `1.400000` |
| AttributeIntelligenceGain | `3.100000` |

### Per-ability review leads

- `enfos_wd_paralyzing_cask`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_wd_voodoo_restoration`: toggle state, mana drain, death/respawn cleanup.
- `enfos_wd_maledict`: world position, travel/impact timing and radius alignment.
- `enfos_wd_death_ward`: channel tick, interrupt, looping audio and thinker expiry; world position, travel/impact timing and radius alignment; ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_wd_gris_gris`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Human decisions and runtime evidence (preserve on refresh)

2026-09-30 implementation record: all five core Enfos abilities now have KV `MaxLevel 10`; Gris-Gris has no Dota `Innate` flag. Rank values for Cask, Restoration, Maledict, Death Ward, and Gris-Gris are explicit in KV. Fixed Maledict to read its configured duration, burst interval, normal/boss percentages, and measure health loss per burst window. Cask boss stun cap is data-driven. Restoration's VPK-verified aura particle is precached and destroyed with its toggle modifier. Mock coverage passes for Cask and Maledict; 102 hero-kit mock regressions pass. Four selected Witch Doctor particle files exist in installed Dota VPK. These checks do not prove in-engine VFX/audio/channel behavior; Dota/VConsole cold-start and live playtest remain PENDING.

2026-09-30 static special-value migration: moved every Lua-read value for all five abilities from legacy numbered `AbilitySpecial` rows into named `AbilityValues`, preserving the existing 10-rank arrays and scalars. This is based on the Sven live finding in this project: Lua callbacks loaded while `GetSpecialValueFor` read zero from that legacy layout, and returned configured values after migration on ClientVersion 6941. The Witch Doctor conversion passes current KeyValues, inventory, and mock ability checks; it is not a Witch Doctor engine test. VFX/SFX/channel/targeting and progression behavior remain pending actual Dota verification.

2026-09-30 Death Ward static repair: the Lua channel previously dealt its periodic damage without creating the iconic ward entity. It now creates the installed native `npc_dota_witch_doctor_death_ward` at the cast point, disables its autonomous acquisition, applies an invulnerable/noninteractive visual modifier, emits the VPK-verified `particles/units/heroes/hero_witchdoctor/witchdoctor_ward_summon.vpcf`, and removes the ward when the channel modifier ends. The installed unit definition uses `models/heroes/witchdoctor/witchdoctor_ward.vmdl` and `Hero_WitchDoctor_Ward`; those native resources are source evidence, not confirmation that the custom cast looks or sounds correct in game. The summon particle and unit are precached and checked by a behavior mock plus static content contract. Gris-Gris' tooltip now uses its live `gold_per_interval`/`interval` KV values in all four locales, so rank 1–4, 5–8, and 9–10 descriptions can match their configured gold. Dota/VConsole tests for summon visibility, attack animation, channel interruption, looping audio, sounds, particles, boss interactions and localization display remain PENDING for the owner.

Follow-up static audit (2026-09-30): Death Ward's KV declares that attacks can
hit spell-immune enemies, but its Lua radius search omitted the corresponding
target flag; it now includes that flag and has a query regression. Gris-Gris
could grant gold through Break and to player-owned illusions; payouts now stop
for both, with a regression. Maledict's EN/RU/zh-CN descriptions used fixed
duration, interval and burst percentages while the Lua reads them from KV; those
tooltips now use the actual configured placeholders. In-game target immunity,
economy, VFX/SFX, channel and boss behavior remain pending owner testing.

2026-09-30 follow-up: Gris-Gris now declares KV `IsBreakable 1`, matching its
Lua `PassivesDisabled()` check so Break can suppress its gold payout. Content
contract coverage asserts this metadata; engine Break behavior remains pending.

## Slot 1: `enfos_wd_paralyzing_cask`

Classification: PVE-CONVERT
Native counterpart: `witch_doctor_paralyzing_cask` (installed Ability1).
Decision and PvE identity rationale: preserve the signature bouncing stun while using a bounded server-side PvE chain; values and boss stun cap are rank/KV driven.
Expected cast/travel/impact/ongoing/cleanup behavior: PENDING.
Normal creep / elite / boss, immunity / dispel / resistance rules: PENDING.
Current versus target rank curve: Paralyzing Cask Q ranks 1–10 are KV-gated at levels 1–10; engine point/UI behavior remains PENDING.
Shard / Scepter / Blessing / Evolution / Ascended interactions: PENDING.

### Resource and implementation evidence

- Native ability data source + build + hash/revision: PENDING.
- Cast/travel/impact/persistent particle paths + type + CP meanings + attachments: PENDING.
- Sound events + declaring banks + emission target + loop termination: PENDING.
- Model/animation/gesture/icon evidence: PENDING.
- Modifier links, ownership, refresh, stacks, death/purge/Break rules: PENDING.
- Precache owner and cold-start test: PENDING.
- One-shot/persistent cleanup owner and repeated-use test: PENDING.
- Localization keys and generated mirrors: PENDING.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Not evaluated in this dossier setup. |
| Targeting | PENDING | Not evaluated in this dossier setup. |
| Ranks | PENDING | Q gate levels 1–10 declared; HUD/point behavior remains PENDING engine verification. |
| VFX | PENDING | Not evaluated in this dossier setup. |
| SFX | PENDING | Not evaluated in this dossier setup. |
| Animation | PENDING | Not evaluated in this dossier setup. |
| Modifiers | PENDING | Not evaluated in this dossier setup. |
| Precache | PENDING | Not evaluated in this dossier setup. |
| Cleanup | PENDING | Not evaluated in this dossier setup. |
| Boss | PENDING | Not evaluated in this dossier setup. |
| Upgrades | PENDING | Not evaluated in this dossier setup. |
| Localization | PENDING | Not evaluated in this dossier setup. |
| Performance | PENDING | Not evaluated in this dossier setup. |
| Reconnect | PENDING | Not evaluated in this dossier setup. |
| VConsole | PENDING | Not evaluated in this dossier setup. |

Change/test record: PENDING. Record exact build, date, reproduction steps, result and evidence paths. A mock pass is not ENGINE_PASS.

## Slot 2: `enfos_wd_voodoo_restoration`

Classification: PVE-CONVERT
Native counterpart: `witch_doctor_voodoo_restoration` (installed Ability2).
Decision and PvE identity rationale: keep the toggle healing aura identity; rank-scaled healing/mana and persistent native aura particle now have explicit cleanup and precache.
Expected cast/travel/impact/ongoing/cleanup behavior: PENDING.
Normal creep / elite / boss, immunity / dispel / resistance rules: PENDING.
Current versus target rank curve: Voodoo Restoration W ranks 1–10 are KV-gated at levels 1–10; engine point/UI behavior remains PENDING.
Shard / Scepter / Blessing / Evolution / Ascended interactions: PENDING.

### Resource and implementation evidence

- Native ability data source + build + hash/revision: PENDING.
- Cast/travel/impact/persistent particle paths + type + CP meanings + attachments: PENDING.
- Sound events + declaring banks + emission target + loop termination: PENDING.
- Model/animation/gesture/icon evidence: PENDING.
- Modifier links, ownership, refresh, stacks, death/purge/Break rules: PENDING.
- Precache owner and cold-start test: PENDING.
- One-shot/persistent cleanup owner and repeated-use test: PENDING.
- Localization keys and generated mirrors: PENDING.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Not evaluated in this dossier setup. |
| Targeting | PENDING | Not evaluated in this dossier setup. |
| Ranks | PENDING | W gate levels 1–10 declared; HUD/point behavior remains PENDING engine verification. |
| VFX | PENDING | Not evaluated in this dossier setup. |
| SFX | PENDING | Not evaluated in this dossier setup. |
| Animation | PENDING | Not evaluated in this dossier setup. |
| Modifiers | PENDING | Not evaluated in this dossier setup. |
| Precache | PENDING | Not evaluated in this dossier setup. |
| Cleanup | PENDING | Not evaluated in this dossier setup. |
| Boss | PENDING | Not evaluated in this dossier setup. |
| Upgrades | PENDING | Not evaluated in this dossier setup. |
| Localization | PENDING | Not evaluated in this dossier setup. |
| Performance | PENDING | Not evaluated in this dossier setup. |
| Reconnect | PENDING | Not evaluated in this dossier setup. |
| VConsole | PENDING | Not evaluated in this dossier setup. |

Change/test record: PENDING. Record exact build, date, reproduction steps, result and evidence paths. A mock pass is not ENGINE_PASS.

## Slot 3: `enfos_wd_maledict`

Classification: PVE-CONVERT
Native counterpart: `witch_doctor_maledict` (installed Ability3).
Decision and PvE identity rationale: retain damage-over-time and health-loss burst; bursts use the health loss since the preceding burst and separate boss percentage, all from KV.
Expected cast/travel/impact/ongoing/cleanup behavior: PENDING.
Normal creep / elite / boss, immunity / dispel / resistance rules: PENDING.
Current versus target rank curve: Maledict E ranks 1–10 are KV-gated at levels 1–10; engine point/UI behavior remains PENDING.
Shard / Scepter / Blessing / Evolution / Ascended interactions: PENDING.

### Resource and implementation evidence

- Native ability data source + build + hash/revision: PENDING.
- Cast/travel/impact/persistent particle paths + type + CP meanings + attachments: PENDING.
- Sound events + declaring banks + emission target + loop termination: PENDING.
- Model/animation/gesture/icon evidence: PENDING.
- Modifier links, ownership, refresh, stacks, death/purge/Break rules: PENDING.
- Precache owner and cold-start test: PENDING.
- One-shot/persistent cleanup owner and repeated-use test: PENDING.
- Localization keys and generated mirrors: PENDING.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Not evaluated in this dossier setup. |
| Targeting | PENDING | Not evaluated in this dossier setup. |
| Ranks | PENDING | E gate levels 1–10 declared; HUD/point behavior remains PENDING engine verification. |
| VFX | PENDING | Not evaluated in this dossier setup. |
| SFX | PENDING | Not evaluated in this dossier setup. |
| Animation | PENDING | Not evaluated in this dossier setup. |
| Modifiers | PENDING | Not evaluated in this dossier setup. |
| Precache | PENDING | Not evaluated in this dossier setup. |
| Cleanup | PENDING | Not evaluated in this dossier setup. |
| Boss | PENDING | Not evaluated in this dossier setup. |
| Upgrades | PENDING | Not evaluated in this dossier setup. |
| Localization | PENDING | Not evaluated in this dossier setup. |
| Performance | PENDING | Not evaluated in this dossier setup. |
| Reconnect | PENDING | Not evaluated in this dossier setup. |
| VConsole | PENDING | Not evaluated in this dossier setup. |

Change/test record: PENDING. Record exact build, date, reproduction steps, result and evidence paths. A mock pass is not ENGINE_PASS.

## Slot 4: `enfos_wd_death_ward`

Classification: PVE-CONVERT
Native counterpart: `witch_doctor_death_ward` (installed Ability6).
Decision and PvE identity rationale: retain a stationary channeling ward identity with bounded random target attacks; channel duration and damage are data driven.
Expected cast/travel/impact/ongoing/cleanup behavior: channels at the selected point; a stationary native ward should be visible during the channel; the channel modifier owns its periodic damage and removes the spawned ward when channeling ends or is interrupted. Runtime confirmation is PENDING.
Normal creep / elite / boss, immunity / dispel / resistance rules: PENDING.
Current versus target rank curve: Death Ward R ranks 1–10 are KV-gated at levels 5, 10, …, 50; ultimate UI and point behavior remain PENDING.
Shard / Scepter / Blessing / Evolution / Ascended interactions: PENDING.

### Resource and implementation evidence

- Native ability data source + build + hash/revision: PENDING.
- Cast/travel/impact/persistent particle paths + type + CP meanings + attachments: summon `particles/units/heroes/hero_witchdoctor/witchdoctor_ward_summon.vpcf` at ward entity; attack `particles/units/heroes/hero_witchdoctor/witchdoctor_ward_attack.vpcf` on selected target. Paths present in installed VPK; in-engine appearance and control-point behavior PENDING.
- Sound events + declaring banks + emission target + loop termination: `Hero_WitchDoctor.Death_Ward` on caster and native ward unit `Hero_WitchDoctor_Ward`; bank/playback/loop verification PENDING.
- Model/animation/gesture/icon evidence: installed `npc_dota_witch_doctor_death_ward` uses `models/heroes/witchdoctor/witchdoctor_ward.vmdl`; attack animation and icon fidelity PENDING.
- Modifier links, ownership, refresh, stacks, death/purge/Break rules: PENDING.
- Precache owner and cold-start test: `addon_game_mode.lua` precaches the native unit and summon particle; cold-start engine test PENDING.
- One-shot/persistent cleanup owner and repeated-use test: channel modifier removes ward in `OnDestroy`; mock regression passes; interrupt/recast engine test PENDING.
- Localization keys and generated mirrors: PENDING.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Not evaluated in this dossier setup. |
| Targeting | PENDING | Not evaluated in this dossier setup. |
| Ranks | PENDING | R gate levels 5–50 in five-level steps declared; ultimate HUD/point behavior remains PENDING. |
| VFX | PENDING | Not evaluated in this dossier setup. |
| SFX | PENDING | Not evaluated in this dossier setup. |
| Animation | PENDING | Not evaluated in this dossier setup. |
| Modifiers | PENDING | Not evaluated in this dossier setup. |
| Precache | PASS | Native unit/particle precache calls and content contract checked; cold-start Dota test PENDING. |
| Cleanup | PASS | Channel teardown removal covered by mock; interrupt/recast engine test PENDING. |
| Boss | PENDING | Not evaluated in this dossier setup. |
| Upgrades | PENDING | Not evaluated in this dossier setup. |
| Localization | PENDING | Not evaluated in this dossier setup. |
| Performance | PENDING | Not evaluated in this dossier setup. |
| Reconnect | PENDING | Not evaluated in this dossier setup. |
| VConsole | PENDING | Not evaluated in this dossier setup. |

Change/test record: PENDING. Record exact build, date, reproduction steps, result and evidence paths. A mock pass is not ENGINE_PASS.

## Slot 5: `enfos_wd_gris_gris`

Classification: PVE-CONVERT
The installed Witch Doctor source names native Ability5 `witch_doctor_gris_gris`; it is a passive identity and suits Enfos' separately granted fifth slot. Enfos' rank curve grants 1 reliable gold every 3 seconds at ranks 1–4, 2 at ranks 5–8 and 3 at ranks 9–10. The localized description now reads the configured values. The exact current native item accumulation and activation behavior is not claimed as reproduced; this is a bounded Enfos adaptation.
Native counterpart: `witch_doctor_gris_gris` (installed source record above).
Decision and PvE identity rationale: retain Witch Doctor's gold-charm identity as a low-impact passive economy trickle; native Dota innate and Enfos slot granting remain separate systems.
Expected cast/travel/impact/ongoing/cleanup behavior: no cast; server-side 3-second interval modifier persists through death and pays only to a valid player owner.
Normal creep / elite / boss, immunity / dispel / resistance rules: no combat interaction.
Current versus target rank curve; free rank / point cost: ten ranks are defined; the Enfos passive rank 1 grant is separate from Dota innate metadata, ranks 2–10 are gated at levels 2–10; in-game points remain pending.
Shard / Scepter / Blessing / Evolution / Ascended interactions: generic Support Shard heal amplification remains; Switcheroo is granted as a separate Shard active.

### Resource and implementation evidence

- Native ability data source + build + hash/revision: PENDING.
- Cast/travel/impact/persistent particle paths + type + CP meanings + attachments: PENDING.
- Sound events + declaring banks + emission target + loop termination: PENDING.
- Model/animation/gesture/icon evidence: PENDING.
- Modifier links, ownership, refresh, stacks, death/purge/Break rules: PENDING.
- Precache owner and cold-start test: PENDING.
- One-shot/persistent cleanup owner and repeated-use test: PENDING.
- Localization keys and generated mirrors: four locale templates resolve configured gold and interval values; generated engine resource mirrors checked. In-engine display PENDING.

### Acceptance ledger

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Not evaluated in this dossier setup. |
| Targeting | PENDING | Not evaluated in this dossier setup. |
| Ranks | PENDING | Separate passive rank 1 grant retained; ranks 2–10 gates declared; in-game HUD/point behavior remains PENDING. |
| VFX | PENDING | Not evaluated in this dossier setup. |
| SFX | PENDING | Not evaluated in this dossier setup. |
| Animation | PENDING | Not evaluated in this dossier setup. |
| Modifiers | PENDING | Not evaluated in this dossier setup. |
| Precache | PENDING | Not evaluated in this dossier setup. |
| Cleanup | PENDING | Not evaluated in this dossier setup. |
| Boss | PENDING | Not evaluated in this dossier setup. |
| Upgrades | PENDING | Not evaluated in this dossier setup. |
| Localization | PASS | `localization.mjs` generates rank-aware text in all four locales; live tooltip display PENDING. |
| Performance | PENDING | Not evaluated in this dossier setup. |
| Reconnect | PENDING | Not evaluated in this dossier setup. |
| VConsole | PENDING | Not evaluated in this dossier setup. |

Change/test record: 2026-09-29 fifth slot moved from Switcheroo to Gris-Gris; Shard acquisition now grants Switcheroo and loss removes it. 2026-09-30 tooltip templates updated to reflect rank-based gold values. Dota/VConsole verification, gold pacing, visual/icon and audio acceptance remain PENDING. A mock pass is not ENGINE_PASS.

## Shard active: `enfos_wd_voodoo_switcheroo`

Classification: PVE-CONVERT
Valve's Mistwoods Shard note identifies Voodoo Switcheroo as Witch Doctor's Shard ability; use that as identity/provenance reference ([Valve Mistwoods](https://www.dota2.com/mistwoods)). This project grants the custom active only while Shard is owned; its Enfos behavior is 2 seconds of invulnerability/disarm with bounded random ward attacks. The active modifier now supplies the verified native ward model through MODEL_CHANGE (2026-10-02). Actual model restoration/cosmetics, native transition particles, hidden state and attack-speed penalty remain runtime/design gaps.
Implementation: the existing Aghanim selected-hero update independently reconciles the exact auxiliary ability to rank1/visible/active while Shard is owned, and removes it after ownership loss (A092). Scoped acquisition/loss hooks defer to that single auxiliary pass; legacy direct-hook behavior remains compatible. Custom effect remains bounded to a 2-second modifier.
Engine verification: PENDING; verify ability slot placement, reconnect, icon, transformation model/particle/audio and interruption in Dota/VConsole.

### Presentation and toggle lifecycle repair — 2026-10-01

Classification remains **PVE-CONVERT** for Restoration, Maledict, Death Ward
and Switcheroo. This focused change restores native presentation metadata and
audio lifecycle without replacing the healing, damage or rank values.

Current installed source: ClientVersion **6942**, SourceRevision **11055158**,
Sep 29 2026. `scripts/npc/heroes/npc_dota_hero_witch_doctor.txt` is read from
the installed VPK; its SHA256 and the explicitly mapped custom/native fields
are in `../../audit/HERO_NATIVE_PRESENTATION_2026-10-01.json`. The earlier
6941 inventory records remain historical evidence, not this repair's build.

The installed native bank `soundevents/game_sounds_heroes/game_sounds_witchdoctor.vsndevts_c`
was decoded with Source2Viewer CLI 19.2 without launching Dota. It defines
`Hero_WitchDoctor.Voodoo_Restoration`, `.Loop`, `.Off`, and
`Hero_WitchDoctor.Death_WardBuild`. It does **not** define the previously used
`Hero_WitchDoctor.Death_Ward`. Decoded bank hashes and literal call sites are
in `../../audit/HERO_SOUND_EVENTS_2026-10-01.json`.

- W now starts its on/loop sounds on the caster exactly when its server aura
  is created. Aura destruction stops the loop, plays Off and destroys/releases
  its particle; repeated heal ticks do not restart sound. Toggle changes are
  server-only and the aura cannot be purged out from under an enabled toggle.
- W uses native `ACT_DOTA_CAST_ABILITY_2` and `IGNORE_CHANNEL`, preserving
  native ability to change Restoration state while channeling Death Ward.
- E uses native `ACT_DOTA_CAST_ABILITY_5` (not an inferred third-slot gesture).
- R uses native cast/channel activities 4 and the verified `Death_WardBuild`
  event. Modifier teardown stops it on expiry/death as well as channel finish.
- Switcheroo uses native cast activity 3; its two-second modifier stops the
  otherwise eight-second WardBuild audio when it ends. Its documented model
  transformation, ward attack-animation and visual gaps remain unresolved.
- W/R/Shard declare the verified native sound bank in their ability precache
  blocks. W also declares its existing aura particle there. Existing addon
  unit/particle precache stays in place; no all-hero synchronous loading added.

**MOCK_PASS**: Restoration on/off, non-purgability, mana/heal preservation,
no per-tick audio restart, mana exhaustion, predicted-client exclusion, particle
handle cleanup, R modifier teardown and Shard audio expiry. Full Dota visual,
audio, channel-animation and cold-start client acceptance remain **PENDING**.
No native ward attack behavior or travel projectile was certified by this work.

Follow-up asset decode proves `witchdoctor_ward_attack.vpcf` is a projectile
parent: `C_OP_AttractToControlPoint` reads destination CP1, child trail/launch
effects are present, and decay/explosion use the end-cap lifecycle. Calling the
generic `effect(path, target)` helper neither supplied CP1 nor ended that parent.
R/Shard now launch engine-owned tracking projectiles with this verified native
resource and speed **1000**, matching installed
`npc_dota_witch_doctor_death_ward` (MCP `base_kv_entry`, units, 6942).
The existing 0.22-second R cadence matches its native AttackRate; Shard retains
its existing 0.25-second cadence. Ranked physical damage/Intelligence scaling
is preserved, but damage now occurs on impact rather than before the visual.
Projectiles deliberately retain the old adaptation's guaranteed-hit policy
(`bDodgeable=false`); exact native evasion/attack-proc rules are not reproduced.
Lost/dead/allied targets cause no hit. Native ward attack/impact sounds play
at their respective source/target. Travel appearance, ward attack gesture,
engine termination after source removal, immunity and second-client precache
remain owner runtime checks. Mock launch/impact tests pass for R and Shard.

2026-09-30 level-cap integration: all five Witch Doctor hero slots now declare KV rank gates. Q/W/E and the Enfos passive use one rank per level; passive rank 1 remains a separate Enfos grant. Death Ward ranks 1–10 unlock on levels 5, 10, …, 50. Static KV contract passes; actual rank buttons, level-up points, ultimate badge and match-start level 6 remain PENDING for owner testing.

## Individual review continuation — 2026-10-02

Whole-kit status remains IN PROGRESS / ENGINE PENDING; see ../../audit/WITCH_DOCTOR_INDIVIDUAL_REVIEW_2026-10-02.md. Q Paralyzing Cask's consecutive lethal-deletion regression reproduced a stale post-damage stun call. The focused repair captures each victim's position and Boss stun before damage, applies stun only to living valid recipients and retains valid unvisited hostile chain targets. Full checks: 261 hero behavioral regressions and all 200 ability sweeps pass, zero failed checks. This does not certify native projectile presentation or actual Dota/VConsole behavior. W/E/R, Shard, passive and all acceptance areas continue in the same individual review.

2026-10-02 R/Shard impact continuation: the shared projectile callback now rejects a deleted ability and emits the verified native ProjectileImpact sound before damage can delete its recipient. No physical damage, travel or caster-death policy change. Two focused regressions cover both constructors; full checks pass (263 hero behavior tests, 200/200 ability sweep). Actual playback/engine acceptance remains PENDING; full individual review is still IN PROGRESS.

2026-10-02 Maledict continuation: invalid/dead parent and removed ability/caster end the tick; post-DPS validity checks prevent health/burst evaluation after lethal deletion. Existing normal health-loss windows remain unchanged. Lethal-boundary and removed-ability regressions pass with the full suite (265 behavioral tests, 200/200 ability sweep). Native resource ownership, refresh/purge and actual engine behavior remain PENDING; the whole-hero review is IN PROGRESS.

2026-10-02 Maledict persistent presentation repair: build 6943 native particle root and _b contain continuous emitters; the old generic release-only effect had no teardown owner. Creation now belongs to the server debuff, model CP0 binds to its recipient and restart CP1 takes the burst interval. OnDestroy destroys/releases once; the cast path no longer emits a duplicate persistent copy. Ownership regression and full checks pass (266 hero behavior tests, 200/200 ability sweep). Exact visual timing/model fallback and actual Dota expiry/death cleanup remain PENDING. No health-loss balance or refresh policy was changed.

2026-10-02 Restoration continuation: invalid/dead source or deleted ability ends the aura tick before mana/healing. Source/ability is rechecked after mana expenditure and before each heal, and deleted/dead/nonallied recipients are excluded. Existing rank healing, mana cost, radius, cadence and exhaustion toggle policy remain unchanged. Three lifetime regressions plus the existing audio/mana test pass; full suite 269 hero behavioral tests, 200/200 ability sweep. Actual engine healing/death/toggle behavior remains PENDING.

2026-10-02 Q cast metadata: current native build 6943 AbilityDefinitions and decoded Witch Doctor model agree on ACT_DOTA_CAST_ABILITY_1; custom Q now declares it, plus the verified Cask sound bank/particle precache. Cast point/range/ranks remain unchanged. All checks pass (269 behavioral tests, 200/200 ability sweep). The native Cask particle is a travel system with destination/velocity/end-cap controls, so the existing target-bound release-only use remains an unresolved presentation fault. See the individual review for CP evidence; no complete Q or engine acceptance is claimed.

2026-10-02 Q travel continuation: the previous unresolved projectile ownership misuse is repaired at source level with engine-owned tracking projectiles (speed 1200 from current native KV) and impact-time damage/stun. Unique-target chains use independent serial/hop/visited state, at most four overlapping casts and one expiring watchdog; stale callbacks cannot repeat damage. Prior Boss and lethal-deletion tests now resolve actual mocked impact callbacks. Full checks: 272 behavioral tests, all 200 ability sweeps pass. Native end-cap appearance, source-location/CP handling and both-client playback remain PENDING owner testing; no ENGINE_PASS is claimed. Flat damage, radius 500 and total-hit cap persist; native bounce delay/escalation remain documented adaptation differences.

2026-10-02 R/Shard loop continuation: periodic attacks terminate for dead/deleted source or removed ability; Death Ward also terminates when its owned unit disappears. OnDestroy clears the saved ward index before removal, preventing repeated teardown from removing the same unit twice. OnChannelFinish ignores a deleted caster. Six invalid-loop cases and ward lifecycle regressions pass with full checks (274 behavioral tests, 200/200 ability sweep). Cadence, radius, damage and existing in-flight projectile policy are unchanged. Engine interruption/death/teardown behavior remains PENDING; full individual review is IN PROGRESS.

2026-10-02 Switcheroo model continuation: installed 6943 ward mesh/attachments verified; MODEL_CHANGE/GetModifierModelChange supplies the temporary ward presentation on both clients/server with explicit Shard model precache. No permanent SetModel mutation, extra combat unit, invented ward attack gesture or damage-duration change. Focused property/state regression and full checks pass (275 behavioral tests, 200/200 ability sweep). Real renderer/model restoration and cosmetics remain PENDING owner testing; transition particle work remains open.

2026-10-02 Switcheroo transitions: native finite cast root contains its own delayed two-second return children; it is emitted once, model-bound at CP0 and released for finite termination. Shard declares transition precache; the existing addon Ward projectile precache remains. The buff is explicitly nonpurgable with native icon, matching current native dispel metadata. All four tooltip languages describe model transformation and damage at projectile impact. Focused regression/full checks pass (276 behavioral tests, 200/200 ability sweep). Actual visual/audio/early-loss tail and cosmetic restoration remain PENDING.

## 2026-10-02 Gris-Gris focused lifecycle/tooltip repair

Classification PVE-CONVERT remains. Deleted parent/ability now ends the recurring gold modifier. Death persistence, reliable income, current-rank lookup and Break/illusion exclusion are preserved and covered by regression. The already-configured Restoration icon was verified directly as panorama/images/spellicons/witch_doctor_voodoo_restoration_png.vtex_c in build 6943; it is a deliberate fallback, not a native Gris-Gris icon claim. Modifier TOOLTIP/TOOLTIP2 expose current gold/interval from client-visible ability values, with EN/TR/RU/zh-CN descriptions and generated mirrors. Full automated checks pass (277 behavior regressions); actual HUD substitution, death/reconnect income and teardown are owner-engine PENDING. Detailed before/after evidence remains in the individual review ledger.

## 2026-10-02 Death Ward summon placement/failure repair

Classification PVE-CONVERT unchanged. OnSpellStart rejects removed/dead sources; failed native ward creation stops WardBuild and creates no channel modifier. Successful casts bind the finite summon particle's CP0 to attach_attack1, matching decoded [-24,-8,-140] particle offsets and the model attachment near [24,8,150]. This is a resource-based placement inference, not certification of native C++ attachment/orientation. Root and b/c children use instantaneous emitters/decay; released finite particle remains engine-owned. Existing ward ownership, physical projectile damage and channel teardown remain unchanged. Full checks pass (278 behavior regressions); actual height/orientation, audio/channel interruption and cold start remain owner-runtime PENDING. Current Scepter still generic ultimate amplification/cooldown; unique Death Ward bounce/lifesteal remains unresolved, explicitly not completed by this repair.

## 2026-10-02 Restoration area root/tooltip repair

PVE-CONVERT remains. The previous restoration_aura resource was a150-radius healsign, not the area effect. Build6943 decoded native restoration root consumes CP1 radius/thickness/speed and recursive staff flame consumes CP2. Code now owns one native area root: CP0 follows caster, CP1 uses [radius,0,radius] (authored thickness/speed, not native C++ parity), CP2 follows verified model attach_staff. Ability/addon precache uses this root; old generic healsign removed. Existing teardown destroys/releases the continuous root. Removed/dead sources cannot create toggle/audio; removed ability cannot create aura. Native icon and four-locale modifier tooltip expose current pre-amplification heal and radius from client KV/INT. Full automated checks pass (279 regressions); actual movement/radius/staff orientation/cosmetics, numeric HUD, amplification and sound/cold-start remain owner-runtime PENDING.

## 2026-10-02 visible effects and dispel contract

PVE-CONVERT remains. Build6943 native Q YES_STRONG/E NO plus verified MCP purge callbacks underpin explicit Q basic-purge false/strong true/stun identity and E basic/strong false. R's owned channel is nonpurgable. Q/W/E/R/Shard SpellDispellableType metadata now agrees with Lua. Native icon resources were found directly in panorama/images/spellicons; Q/E/R/Shard modifier names/descriptions are EN/TR/RU/zh-CN and E/R/Shard expose current pre-amplification damage/interval through tooltip properties. No client-side Boss flag is assumed; ability text still provides configured normal/Boss burst percentages. Full checks pass (280 behavior regressions), but actual engine purge/status resistance, HUD substitutions and channel behavior remain owner-runtime PENDING.

## 2026-10-02 Death Ward live origin/configuration

PVE-CONVERT unchanged. Radius search now uses the actual owned native ward's origin rather than cursor snapshot, so clear-space relocation cannot separate acquisition center from projectile source. Existing authored700radius/0.22attack interval extracted into R AbilityValues with unchanged fallbacks. Four-locale ability text uses these values and names ward as center. Displacement regression failed before and passes after; full checks281behavior regressions,zero failures. Native clear-space placement, targeting and channel presentation remain owner-runtime PENDING.

## Current review disposition (2026-10-02, supersedes initial PENDING setup)

SOURCE REVIEW COMPLETE / ENGINE PENDING for all five stable abilities, Switcheroo, shared Aghanim bindings, progression and resources. Detailed consolidated contracts,281-mock-test evidence and owner evening test route: [individual review](../../audit/WITCH_DOCTOR_INDIVIDUAL_REVIEW_2026-10-02.md). This is not ENGINE_PASS and does not complete the unique Scepter request; that follow-up remains OPEN in DECISIONS_OPEN_ITEMS.md. Historical setup tables/older build references above remain evidence history; the current review reread installed6943/native file hash and code3e80acc. No talent/profile progression restored, no Workshop publication performed.

2026-11-24 shared Scepter API audit A019 (shared TUNE; underlying kit KEEP):
uses documented Lua `ABILITY_TYPE_ULTIMATE` instead of the invalid DOTA-prefixed
global in the shared modifier. Retains the authored40% ultimate spell-amplification/25% ultimate cooldown fallback.
Strict API fixture covers this roster entry; four pilots cover Lina/Juggernaut/
Omniknight/Shadow Shaman. This records callback dispatch, not actual ability
damage/buff/passive value or hero-wide acceptance. KV type strings, rank curves,
assets, tooltips and special-upgrade exclusions are unchanged. Actual engine
classification, damage attribution, cooldown stacking, Scepter/Blessing lifecycle,
VFX/SFX and VConsole remain owner PENDING. See
[API evidence](../../audit/SCEPTER_ULTIMATE_API_CONTRACT_2026-11-24.json).

## Shared upgrade reconciliation follow-up — 2026-11-28

Switcheroo classification PVE-CONVERT and its gameplay/resources remain unchanged.
A091 reconciles actual generic modifier presence after native refusal and makes
the existing auxiliary setters/removal conditional during those retries. The WD
pilot verifies no duplicate extra ability or repeated rank/presentation resets;
this is source/mock evidence only. The earlier SOURCE REVIEW COMPLETE statement
does not cover a newly reproduced shared acquisition gap: AddAbility returning
nil leaves Switcheroo missing even after readiness returns because generic
tracking is already active. A092 subsequently repairs this source defect below.
See [whole-code findings A091/A092](../../audit/ALL_CODE_REVIEW_2026-11-24.md).
Generic presence does not certify the upgrade or physical cleanup. Actual6997
creation/loss/reconnect, VFX/SFX and VConsole acceptance remain owner PENDING.

### Auxiliary slot recovery — A092,2026-11-28

Classification remains PVE-CONVERT. Native installed6997/11278692 hero file
scripts/npc/heroes/npc_dota_hero_witch_doctor.txt explicitly identifies
witch_doctor_voodoo_switcheroo as Shard-granted with MaxLevel1. This repair
preserves the authored two-second conversion, project ID, all Q/W/E/R/D ranks,
resources and tooltip claims; it changes shared acquisition/readiness only.

Source/mock evidence:47 new cases, historicalac33a66 four controls/43 failures;
23 related suites256 passes. Refused creation, property setters and removal retry
through the existing loop; observed accepted outcomes avoid duplicate actions.
Unknown/foreign/deleted handles defer work, selected identity and all preparation
properties are observed before acknowledgement, and reentry/terminal/actor/
ownership boundaries stop stale mutations. Existing direct-hook regression is
preserved. Details, research and logs: [A092](../../audit/ALL_CODE_REVIEW_2026-11-24.md).
Actual engine behavior, native Shard detection (A093 source follow-up below), slot placement/cooldown/mana and
point preservation, death/reconnect, active transformation loss, visuals/audio,
cleanup and VConsole/performance remain PENDING. This is not ENGINE_PASS or a
unique Scepter implementation.

### Native consumed Shard entitlement — A093,2026-11-28

PVE-CONVERT classification and the authored Switcheroo behavior remain unchanged.
Shared acquisition now includes WD in the reviewed native-permanent-marker
guard, using modifier_item_aghanims_shard_permanent_buff from installed6997
English localization (line17591, full byte hash in the central A093 record).
No native HasShard API is guessed. Preserve legacy aliases/held-item behavior,
all five ordinary slots/points and other heroes' reviewed/unreviewed policies.

Source/mock evidence: six additional cases,53 total in the auxiliary suite;
exact4586035 manager48 controls/five failures, final23 related suites262 passes.
The normal-map pilot grants one generic effect and one rank1 auxiliary, retains
them after inventory/legacy-alias loss while the native marker remains, cleans
up on loss and reacquires without repeated setters or creation. Existing Lich/
Lion pilots pass unchanged. Actual6997 purchase/consumption, two-client slot
replication, death/reconnect, active loss, cooldown/mana/point preservation,
visual/audio/VConsole and performance remain owner PENDING. This source repair
does not certify the whole kit, unique Scepter or other heroes' Shard policies.
