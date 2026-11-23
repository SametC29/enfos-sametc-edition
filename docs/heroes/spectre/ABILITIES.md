# Spectre

Seventh source addition in the owner-requested48-to56 expansion. Native hero67,
Agility, Enfos Carry. Classification preceded gameplay changes. Source roster
is now55. Actual owner Dota acceptance remains pending.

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
## Current inventory (generated; not certification)

Hero: `npc_dota_hero_spectre`; role: Carry. Progression target: hero level 50 / all five abilities 10 total ranks; the KV rank inventory below and runtime unlock acceptance are tracked separately.

| Slot | Stable ability ID | Current explicit MaxLevel | Behavior | Script | Icon (not native counterpart proof) |
| --- | --- | --- | --- | --- | --- |
| 1 | `enfos_spectre_spectral_dagger` | 10 | DOTA_ABILITY_BEHAVIOR_POINT \| DOTA_ABILITY_BEHAVIOR_UNIT_TARGET | NOT_EXPLICIT | spectre_spectral_dagger |
| 2 | `enfos_spectre_shadow_step` | 10 | DOTA_ABILITY_BEHAVIOR_UNIT_TARGET \| DOTA_ABILITY_BEHAVIOR_AOE | NOT_EXPLICIT | spectre_shadow_step |
| 3 | `enfos_spectre_dispersion` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | spectre_dispersion |
| 4 | `enfos_spectre_haunt` | 10 | DOTA_ABILITY_BEHAVIOR_NO_TARGET | NOT_EXPLICIT | spectre_haunt |
| 5 | `enfos_spectre_desolate` | 10 | DOTA_ABILITY_BEHAVIOR_PASSIVE | NOT_EXPLICIT | spectre_desolate |

Source: [hero KV](../../../game/scripts/npc/npc_heroes_custom.txt), [ability KV](../../../game/scripts/npc/npc_abilities_custom.txt), native mechanics (no Lua ability wrappers), [structural contracts](../../audit/HERO_ABILITY_CONTRACTS.json).

### Installed native source (not a custom-slot mapping)

Source: `scripts/npc/heroes/npc_dota_hero_spectre.txt`; status: FILE_VERIFIED_NOT_ENGINE_VERIFIED; SHA256: `bbb7d643e565ea09dc773e4a6e76ed403d33d2f2815e556efea3d7906857ce80`.
Installed build: ClientVersion=6989; SourceRevision=11264029; Nov 20 2026. Snapshot observation UTC: 2026-11-23.
Archive provenance: [source snapshot](../../audit/SPECTRE_NATIVE_SOURCE_2026-11-23.json). Re-read installed resources after a patch.

| Native field | Observed value |
| --- | --- |
| Model | `models/heroes/spectre/spectre.vmdl` |
| IdleExpression | `scenes/spectre/spectre_exp_idle_01.vcd` |
| SoundSet | `Hero_Spectre` |
| IdleSoundLoop | `Hero_Spectre.IdleLoop` |
| Enabled | `1` |
| HeroUnlockOrder | `2` |
| Role | `Carry,Durable,Escape` |
| Rolelevels | `3,1,1` |
| Complexity | `2` |
| Team | `Bad` |
| HeroID | `67` |
| HeroOrderID | `44` |
| ModelScale | `0.670000` |
| VersusScale | `0.67` |
| SpectatorLoadoutScale | `0.8` |
| LoadoutScale | `0.67` |
| HeroGlowColor | `107 74 53` |
| PickSound | `spectre_spec_spawn_01` |
| BanSound | `spectre_spec_anger_02` |
| CMEnabled | `1` |
| workshop_guide_name | `Spectre` |
| new_player_enable | `1` |
| SimilarHeroes | `12,89,109` |
| LastHitChallengeRival | `npc_dota_hero_bounty_hunter` |
| HeroSelectSoundEffect | `Hero_Spectre.Pick` |
| GibType | `ethereal` |
| GibTintColor | `115 47 94 255` |
| NameAliases | `Mercurial` |
| Ability1 | `spectre_spectral_dagger` |
| Ability2 | `spectre_shadow_step` |
| Ability3 | `spectre_dispersion` |
| Ability4 | `spectre_reality` |
| Ability5 | `spectre_desolate` |
| Ability6 | `spectre_haunt` |
| Ability10 | `special_bonus_unique_spectre` |
| Ability11 | `special_bonus_unique_spectre_2` |
| Ability12 | `special_bonus_unique_spectre_shadow_step_duration` |
| Ability13 | `special_bonus_unique_spectre_6` |
| Ability14 | `special_bonus_hp_300` |
| Ability15 | `special_bonus_unique_spectre_3` |
| Ability16 | `special_bonus_unique_spectre_4` |
| Ability17 | `special_bonus_unique_spectre_5` |
| ArmorPhysical | `0` |
| AttackCapabilities | `DOTA_UNIT_CAP_MELEE_ATTACK` |
| BaseAttackSpeed | `110` |
| AttackDamageMin | `23` |
| AttackDamageMax | `27` |
| AttackRate | `1.800000` |
| AttackAnimationPoint | `0.300000` |
| AttackAcquisitionRange | `600` |
| AttackRange | `150` |
| AttributePrimary | `DOTA_ATTRIBUTE_AGILITY` |
| AttributeBaseStrength | `22` |
| AttributeStrengthGain | `2.3` |
| AttributeBaseAgility | `29` |
| AttributeAgilityGain | `2.3` |
| AttributeBaseIntelligence | `16` |
| AttributeIntelligenceGain | `1.7` |
| StatusHealthRegen | `1.5` |
| MovementSpeed | `295` |
| particle_folder | `particles/units/heroes/hero_spectre` |
| GameSoundsFile | `soundevents/game_sounds_heroes/game_sounds_spectre.vsndevts` |
| VoiceFile | `soundevents/voscripts/game_sounds_vo_spectre.vsndevts` |

### Per-ability review leads

- `enfos_spectre_spectral_dagger`: target flags, immunity, spell block/reflect if applicable, target loss; world position, travel/impact timing and radius alignment.
- `enfos_spectre_shadow_step`: target flags, immunity, spell block/reflect if applicable, target loss.
- `enfos_spectre_dispersion`: intrinsic modifier, Break/illusion behavior, live rank refresh.
- `enfos_spectre_haunt`: ultimate unlock curve, Scepter/Blessing and boss burst.
- `enfos_spectre_desolate`: Enfos passive free starting rank, native innate separation, respawn/point budget; intrinsic modifier, Break/illusion behavior, live rank refresh.

<!-- END GENERATED INVENTORY -->

## Source validation, 2026-11-23

Five native aliases, ten-rank/free-passive gates, hidden talents, selection,
engine-owned Reality slot, current E Shard/R Scepter, native particle/sound
precache and four-language presentation are implemented. Dagger/Shadow Step
add BASIC target metadata. No Lua illusions, movement or damage replicas added.

Three focused tests cover source/hash and identical duplicate normalization,
strict authored-KV rejection, current layout/native finite lifetimes, outgoing
illusion percentage semantics, paid ranks, item state, untouched Reality and
generic Carry/ultimate suppression. The content run passes96 tests. Full
`npm run check` passes with zero failed checks, including wave-pressure and12
native Boss source audits. Its275-slot inventory records176 Lua mocked passes
and99 native slots pending actual owner Dota. All engine ledgers remain PENDING.

## Owner acceptance pending

Test all ten ranks/free D/49 paid points, Q point/unit creature paths and terrain,
W native creature/Boss illusion and Reality link, R hero-only count/lifetime,
Reality destruction/root/travel/fear once, E native reflection/Shard activation
and D isolation/illusion attacks. Include Break, death, repeat casts, rewards,
item loss/Blessing, reconnect, dense waves, four locales, cold resources,
native VFX/SFX and VConsole. No source test certifies these engine areas.

## Slot 1: `enfos_spectre_spectral_dagger`

Native counterpart: `spectre_spectral_dagger`

Classification: PVE-CONVERT

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 2: `enfos_spectre_shadow_step`

Native counterpart: `spectre_shadow_step`

Classification: PVE-CONVERT

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 3: `enfos_spectre_dispersion`

Native counterpart: `spectre_dispersion`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 4: `enfos_spectre_haunt`

Native counterpart: `spectre_haunt`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |

## Slot 5: `enfos_spectre_desolate`

Native counterpart: `spectre_desolate`

Classification: TUNE

Pre-implementation decisions and required owner checks appear above.

| Area | Status | Source/build/test evidence or N/A reason |
| --- | --- | --- |
| Gameplay | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Targeting | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Ranks | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| SFX | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Animation | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Modifiers | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Precache | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Cleanup | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Boss | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Upgrades | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Localization | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Performance | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| Reconnect | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
| VConsole | PENDING | Build6989 native source inspected. Actual owner Dota acceptance remains pending. |
