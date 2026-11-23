# Spectre

Seventh planned addition in the owner-requested48-to56 expansion. Native hero67,
Agility, Enfos Carry. Current source roster54. Classification precedes gameplay
changes. Source integration and owner Dota acceptance are pending.

Primary evidence: [build6989 snapshot](../../audit/SPECTRE_NATIVE_SOURCE_2026-11-23.json)
and [native archive](../../audit/sources/spectre_native_hero_6989.txt), read
November23, SourceRevision11264029. Model, sound/voice banks and six icons were
verified. Actual display/audio and native mechanics are separate evidence.

The installed Shadow Step block repeats `AbilityCastPoint 0.3` twice. The parsed
snapshot collapses identical scalar duplicates only and records both values and
path. Differing duplicate values would fail discovery. The archived source is
unchanged except LF normalization; the project's strict authored-KV parser stays
strict. This does not require guessing duplicate-key precedence.

| Slot | Alias / native counterpart | Classification | Decision before implementation |
| --- | --- | --- | --- |
| Q | `enfos_spectre_spectral_dagger` / `spectre_spectral_dagger` | PVE-CONVERT | Add BASIC to native unit targeting while preserving point cast, native magical projectile/path, speed800, range1800, dagger125/path175 radii and phasing. Ten ranks span damage80..200, speed14..20%, cooldown22..16 and mana100..130. Keep12s path/7s unit trail and native grace; no extra Desolate application. |
| W | `enfos_spectre_shadow_step` / `spectre_shadow_step` | PVE-CONVERT | Add BASIC to native HERO target metadata. Preserve single-target uncontrollable illusion, native Reality link and1000 range. Ten ranks span duration3.5..5, outgoing35..50%, cooldown24..15 and mana60..75. Keep incoming175% total, move900 and native movement/effectiveness fields. No Lua illusion manager. |
| E | `enfos_spectre_dispersion` / `spectre_dispersion` | TUNE | Keep native pre-mitigation distance-based damage reduction/reflection, no illusion copy and reflection/lifesteal exclusions. Ten ranks span9..18%, radius350..700. Preserve current Shard+50% base reflected/absorbed amount for5s, cooldown25/mana50 and native dynamic active behavior. |
| R | `enfos_spectre_haunt` / `spectre_haunt` | TUNE | Keep global native enemy-hero nemeses, finite6s duration and Reality destruction. Ten ranks span outgoing35..65% (native stored-65..-35), cooldown160..140 and mana125..225. Incoming stays200% total. Scepter keeps cooldown-20 and first Haunt Reality fear2s/radius400/slow50. No global creature expansion. |
| D | `enfos_spectre_desolate` / `spectre_desolate` | TUNE | Keep native pure isolated-target attacks, including illusions,350 isolation radius and Break. Strip innate/hidden metadata and replace hero-level growth with paid25..68.5 damage over ten ranks. No copied on-hit, target scan or extra illusion damage talent. |

## Native coupling and PvE boundary

Normal waves are creatures and Boss waves use native hero names. Dagger's point
cast already passes through creatures. BASIC additionally exposes unit-target
tracking, and Shadow Step's BASIC target metadata is the focused missing wave
path. Actual C++ target filters and native illusion/Reality linkage remain owner
gates; metadata does not prove those paths work on creatures.

Haunt retains native hero scope for opponent players and native hero Bosses.
It does not create one clone per scheduled creature. Native6s lifetime and
per-hero creation preserve its bounded scope; actual overlapping casts, target
death, illusion rewards and cleanup must be inspected in Dota. Desolate remains
an isolation tool for separated enemies and Bosses, while Dispersion handles
nearby incoming wave pressure. No generic radial damage is substituted.

Register exact native `spectre_reality` in slot6. Preserve its one rank, root
restriction, native level/visibility/link ownership,0.2s travel,1.5s cooldown and
25 mana. W explicitly links to it and R declares it as an extra ability. Do not
reconcile it as an item grant. Current Shard belongs to Dispersion. Reality's
old dagger tooltip survives, but its installed `cast_dagger_on_target` base and
Shard value are both0. Do not restore that removed behavior. Unassigned
`spectre_spectral` does not authorize extra hero-level movement growth.

All seed curves are provisional. Suppress generic Carry Shard speed/proc and
ultimate Scepter bonuses only for the owned kit. No extra Lua summons, thinkers,
movement controllers, damage listeners or persistent progression are introduced.

## Research and provenance

[Valve's Spectre page](https://www.dota2.com/hero/spectre) corroborates native
dagger paths and hero-only Haunt. Installed KV/localization are primary for the
current W/R layout, Reality/Scepter and Shard boundary. Reference search found
WORLD OF DOTA's custom Shadow Step. Exact version/license was not established;
no code/custom assets imported or native alias behavior inferred.

<!-- BEGIN GENERATED INVENTORY -->
<!-- END GENERATED INVENTORY -->

## Owner acceptance pending

Test all ten ranks/free D/49 paid points, Q point/unit creature paths and terrain,
W native creature/Boss illusion and Reality link, R hero-only count/lifetime,
Reality destruction/root/travel/fear once, E native reflection/Shard activation
and D isolation/illusion attacks. Include Break, death, repeat casts, rewards,
item loss/Blessing, reconnect, dense waves, four locales, cold resources,
native VFX/SFX and VConsole. No source test certifies these engine areas.
