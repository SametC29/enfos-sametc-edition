## 2026-11-24 owner starts whole-code audit and completion goal

Review all existing code and integrations, not only prior agent changes. Repair
reproduced defects and complete approved gaps, preserving current gameplay
constraints, contributor work and owner-controlled Dota testing. This request
does not authorize another Workshop publication or remote Git push.
[Scope, coverage and findings](audit/ALL_CODE_REVIEW_2026-11-24.md).

### Owner choice — Efficient Exchange bonus Lumber

The owner selected: bonus Lumber may be spent only on Ascended purchases.
The authored10%per-stack Gold-to-Lumber bonus must not become convertible Gold
or ordinary transferable Lumber. Preserve the restriction when a funded item is
sold; bonus-only purchase/sell/refund cycles must not launder it into unrestricted
currency. Keep all balances match-local and expose the restriction in all four
languages. This decision resolves the demonstrated1000G→13L→1170G loop without
silently reducing the approved bonus percentages. A003 now implements this in
source, including item-refund provenance, restricted conversion/transfer and
four-language presentation. Automated checks pass; owner Dota acceptance remains
pending. The four other economy Boon integrations are recorded in A002.

### Implementation reconciliation — Tome purchase authority (A094,2026-11-28)

GAME_DESIGN_MASTER section22 already requires immediate stat purchase and
same-type escalating price. Preserve the existing Economy panel as that
authority; disable the uncounted fixed-price physical-item purchase route in KV
and the existing server order filter. Tomes remain available from match start.
This is a defect repair to those approved rules, not a new price/loot/share
decision or a reduction of ordinary Dota shop stock. Physical definitions remain
for Tools/legacy content; no new drops are introduced. Native visibility/filter
delivery and real purchase/reconnect acceptance remain owner PENDING. Required
Gold/stat/charge outcome failures remain independently open as A095; do not
infer complete transaction safety from A094's checks.

A095 UI follow-up: known paid, unsubmitted stat work may resume for the captured
actor; already-submitted uncertain Gold/stat calls are held and never replayed
or automatically refunded. Show the pending state in all four languages. This
is match-local technical recovery, not a new progression/price decision. Native
timing/causal attribution remains owner acceptance work. The subsequent physical
component uses the same receipt with charge-before-stat observation, exact item/
actor eligibility and empty-shell cleanup. Physical Tools/legacy grants retain
zero Gold cost/no paid-count increase; this creates no loot/share system or new
purchase channel. Native charge/deletion/stack behavior remains ENGINE_PENDING.

### Pending owner choice — Reinforcement Mastery count

The actual Future Reinforcements service and main constraint specify5allies.
Mastery's current definition and four locale descriptions say+2; the historical
design list says+1. The owner has been asked to choose5baseline/7with Mastery or
retain5and choose another Boon effect. Keep the existing5until a reply resolves
this material difference. This does not block other Spellbringer/Boon repairs.
A004 records the implemented mana Boons/Pact; A005 records terminal cleanup.

### Pending owner choice — Second Wind versus fixed normal-death curve

Whole-code audit A035 confirms Second Wind's4s-per-stack promise has no runtime
consumer. The later owner decision below fixes the normal30–50s curve and
preserves native revival. The owner has been asked whether Second Wind may
subtract4s per stack from that base curve, or the curve must remain unchanged
and the Boon be redesigned. No answer yet: retain the current death calculation
and do not silently grant an exception or replace the Boon. Other missing Boon
effects and Quickening work proceed independently. See
[effect coverage](audit/BOON_EFFECT_COVERAGE_2026-11-25.json).

### Pending owner choice — Recovery trigger (2026-11-26)

Recovery still promises15% maximum HP/Mana per stack after clearing a wave, but
has no restoration consumer. Scheduled waves can overlap, so the global
`OnWaveCleared` transition does not represent every team-wave finishing. The
owner has been asked whether restoration occurs when the owning team finishes
its own wave or only when both teams finish that wave. No answer yet: do not
choose the trigger or grant speculative healing. A042 adds mandatory per-team
resolution bookkeeping independently of optional reporting, supporting either
choice. It does not complete Recovery; its restoration and owner engine gates
remain open. Continue unrelated approved audit/repair work while awaiting input.

### Pending owner choice — Greed Pact activation (2026-11-26)

The existing card/definition promises35% more earned Gold and25% more HP for
incoming wave creatures, Unique/max1/minWave20. Neither field has a consumer.
Older living waves overlap the choice and new batches may still be delivered;
the owner has been asked whether both sides start on the next wave (only the
enhanced enemies grant the bonus), or Gold starts immediately while hostile HP
starts next wave. No answer yet: do not implement one side alone or silently
choose which overlapping enemies earn bonus Gold. Keep the existing authored
values and continue other repairs. A045's completed Blood Pact is independent;
Greed Pact remains definition-only and all runtime acceptance remains pending.

## 2026-11-23 owner extends roster48 to56 and defers playtests

Owner confirms the48-hero version has not been tested and explicitly requests
eight more source additions, total56. Continue sequential hero work while owner
runtime acceptance and real-match numerical tuning remain open. The agent's
working selection is Death Prophet/Mage, Abaddon/Support, Magnus/Tank,
Bloodseeker/Fighter, Queen of Pain/Mage, Disruptor/Support, Spectre/Carry and
Winter Wyvern/Support. Names remain reversible defaults. Native file existence
and absence from the48 roster are verified. [Scope and acceptance](audit/EIGHT_MORE_HEROES_GOAL_2026-11-23.md).
Death Prophet is source-integrated as hero49. Its current native Witchcraft
attack spirit replaces stale CDR assumptions, with paid-rank tuning and no copied
spirit manager. Full automated checks pass; actual owner Dota acceptance is pending.
Abaddon is source-integrated as hero50, balancing the source roster to10 per
role. Its native Q Scepter and W Shard replace obsolete upgrade assumptions.
Focused and final full checks pass. Actual engine acceptance stays pending.
Magnus is source-integrated as hero51. Horn Toss follows native Scepter/Blessing,
Shard stays on Skewer and Solid Core has paid-rank scaling. Native BASIC Skewer
filtering remains an explicit owner test gate. Focused/full source checks pass.
Bloodseeker is source-integrated as hero52. Sanguivore supplies native creature-
kill healing, Thirst remains hero-only, Rupture already accepts BASIC and current
Scepter stays on Rupture. Focused/full checks pass; owner runtime remains pending.
Queen of Pain is source-integrated as hero53. Current Succubus and Scream cost
remain native, with Q Scepter/W Shard. Succubus lacks a dedicated spell icon in
build6989, so the paid D uses verified native lifesteal icon fallback. Focused/
full checks pass; native aliases, actual lifesteal/reflection and icons stay pending.
Disruptor is source-integrated as hero54. Current Shard belongs to Kinetic Field/
Fence, not the stale Thunder Strike tooltip. Native Glimpse history on BASIC
targets and Field/Fence/D alias linkage remain owner gates. Focused/full checks pass.
Spectre is source-integrated as hero55 with current W Shadow Step/R Haunt layout,
native Reality, E Shard/R Scepter and ten-rank Desolate. Haunt remains hero-only;
Dagger/Shadow Step BASIC targeting and native illusion links remain owner gates.
Focused/full source checks pass. The roster now has11 heroes per role.
Winter Wyvern is source-integrated as hero56. QWER stay native. Native Edda
grants an extra maximum ability rank, so the agent replaces only D with original
match-local2..25% base-intellect knowledge, no item/extra ranks/account state.
Server-only base-stat reads use replicated cached modifier data. Focused/final
full checks pass; owner runtime remains deferred. Final roles:11 Tank/Fighter/
Carry/Mage and12 Support. All eight source additions are implemented.
Follow-up reporting audit reproduced whole-wave console-line loss passing as
complete evidence. Schema2 now declares each team's exact wave-row manifest;
the analyzer rejects missing/inconsistent histories and schema1 captures.
Fresh schema2 real matches and owner engine acceptance remain required; no
numerical balance adjustment can yet be supported by observed match data.

## 2026-11-23 match summary, measured balance, then four more heroes

Owner selected the numbered match-summary and data-driven balance proposals,
followed by four additional heroes (44 to 48). Implement these in that order.
Match-only summary and schema-versioned local console metrics are implemented
in source. Actual Dota/UI acceptance and fresh match evidence for numerical
tuning remain pending. The optional hero preference received no reply, so the
working selection is Gyrocopter/Carry, Lifestealer/Carry, Mars/Tank and
Kunkka/Fighter. These are agent-selected defaults subject to owner steering.
Gyrocopter is the first source unit, expanding44 to45 with nine heroes per role.
Its five native-first ten-rank slots and upgrade reconciliation are implemented
with actual Dota acceptance pending. Lifestealer is the second source unit,
expanding45 to46 with ten Carries. Its native host/Consume identity and five
ten-rank slots are preserved. A focused shared repair yields route orders and
Life leaks during player control. Mars is the third source unit, expanding46
to47 with ten Tanks. Its native hero-regeneration path remains intact, with a
separate capped wave-creep regeneration-amplification modifier and the verified
shield icon. The [dossier](heroes/mars/ABILITIES.md) records source and mocked
lifecycle evidence. Full-source checks pass. All three heroes' actual native
alias/upgrade behavior still needs owner Dota testing. Numerical seeds remain
provisional. Kunkka is the fourth source unit, expanding47 to48 and ten Fighters.
It keeps native Return/Tidal Wave, Scepter fleet/cannons and Rum, with BASIC X
target metadata. Rum's automatic native trigger still excludes ordinary creeps;
Ghostship remains its PvE buff path. All four source units and localized UI are
implemented. Native C++ aliases/filter/ranks and actual VFX/SFX remain owner
Dota acceptance gates. New match captures are still required for measured tuning.
[Implementation and acceptance](audit/MATCH_SUMMARY_BALANCE_2026-11-23.md).

## 2026-10-25 owner starts four-hero expansion

The active owner goal preserves the existing40 heroes and adds four, starting
with Necrophos (`npc_dota_hero_necrolyte`). This supersedes the earlier41 total
for this local expansion; Necrophos is one of the four, not an additional fifth.
The owner approved the remaining three additions in order: Sand King/Tank,
Dawnbreaker/Fighter and Oracle/Support.
[Goal and current source progress](audit/FOUR_NEW_HEROES_GOAL_2026-10-25.md).
Owner-controlled engine testing and no-publication/no-remote-push boundaries
remain in effect. Source records do not certify playable integration.

## 2026-09-30 owner decision — remove talent tree and persistent progression (supersedes earlier decisions below)
- Remove native/custom talent trees and all custom bonus talent slots for every hero. Keep Ability10–Ability17, Ability19 and Ability25 hidden. Do not award talent-gate ability points. The match level 2–50 budget of 49 points funds 49 paid Enfos skill ranks; the fifth passive first rank remains free.
- Remove account profiles, account XP, Legacy, Hero Mastery, permanent passive trees, unlocks, persistent rewards, profile storage and their HUD/localization. Keep match-local hero levels, kills/XP, Gold/Lumber, Boons, difficulty selection and match rewards that do not persist.
- This supersedes prior “keep progression” and talent-tree decisions in this historical file.

# DECISIONS AND OPEN ITEMS

## 2026-10-04 wave 37 crash quarantine
- Two matching owner desktop-crash dumps identify `CDOTA_Modifier_HillTroll_Rally` in the installed client. Remove wave 37's added native `hill_troll_rally` passive for hostile units and Future Reinforcements; preserve the skeleton wave and its existing base statistics/rewards. Do not restore Rally without a new engine safety reproduction. Source/regressions pass; two-client waves 35–40 acceptance remains pending. [Evidence](audit/WAVE_37_RALLY_CRASH_2026-10-04.md).

## 2026-10-02 hero upgrade source findings — follow-up remains open
- Witch Doctor source review confirms Support Shard healing25% plus unique Switcheroo, but Scepter still supplies generic ultimate40%amplification/25%cooldown. Native build6943 Death Ward bounce radius575/lifesteal10 are absent. Unique Scepter/PvE mechanics remain OPEN; Support pulse_heal200 is configuration without a handler, not a completed ability. Individual source closure and passing mocks do not resolve this requested implementation.
- Zeus's current Mage Shard provides15%spell amplification. The shared Mage configuration also lists5%mana restoration but has no runtime mana handler. Zeus's four-language tooltip now describes implemented behavior; no mana mechanic was removed. The earlier unique hero Shard/Scepter request is not satisfied by these generic role/ultimate bonuses. Keep that design/implementation follow-up open while individual hero audits continue; do not count corrected text or generic acquisition checks as completing it.

## 2026-10-01 balance update — first eight Desktop items
- Every 5th wave Boss grants a Boon vote; the match snapshot cadence is 5 waves.
- Increase Boss Lumber rewards and keep the Gold→Lumber exchange in the four
  Ascended by wave 60 affordability target. Current implementation is a candidate;
  local Dota playtest still owns balance acceptance.
- Boss phases/signature attacks are removed in the native-hero Boss candidate.
  The server selects a distinct roster hero, reads Valve-native QWER and bot
  build data, scales level from defenders, and grants the final six-item
  milestone. These paths are implemented but not engine-verified; native cast
  usability, AI, item behavior and live late-wave pressure remain open.

## Owner clarification — 2026-10-01, Desktop item 7

Bosses retain their original native Q/W/E/R kit, including its passive abilities.
The owner chose this explicitly over restricting Boss selection to heroes with
four active spells. Do not invent active replacements for native passives.
Ability Draft metadata is not guaranteed contiguous or complete: resolve native
slots and bot-trained omissions from the installed hero record. Engine acceptance
of Boss casts, passives and native items remains pending owner playtest.

This file exists so Codex does not "helpfully" redesign locked decisions.

## 2026-09-27 live-test follow-up (provisional / blocked)
- Latest 40-wave test supersedes the earlier general-easier request: keep progression
  systems, reduce bonus magnitude/frequency; bosses must survive bursts and use their mapped native hero abilities without custom health phases.
  Exact ordinary count is 20 + 2*(wave-1) per hero; timed overlapping normal waves,
  on-kill payouts, lane-head spawns and no courier. See
  [local candidate and unresolved content](audit/PLAYTEST_40_WAVES_2026-09-27.md).
- Latest clarification: strengthen nearly all hero kits and lower general
  difficulty across solo/co-op/PvEvP, not just solo. Carry/Fighter/Mage emphasize
  wave clearing and synergies; Tank/Support partially preserve utility/defense.
  [Antigravity handoff](ANTIGRAVITY_KAHRAMAN_YENILEME_PROMPTU.md) records scope and
  acceptance. The user performs live tests; agent work is code/offline validation.
- User-directed balance change: strengthen heroes and skill uptime instead of
  weakening enemies for solo. [Hero power seed](audit/HERO_POWER_2026-09-27.md)
  supersedes the prior solo enemy reductions. Values are provisional; individual
  kit synergies and live solo viability remain unproven. Wave 1 still has 20 enemies.
- All 30 native-derived Ascended upgrades are currently exposed, but distinct PvE
  mechanics remain incomplete. Availability is not completion. Launch target stays 30.
- Legacy compiled Survival map currently loads, but future compatibility is open.
  Retired flat VMAPs are not the correct rebuild source and must remain archived.

## 2026-09-28 hero tree candidate (superseded)
- 40 per-hero Evolution profiles replace shared global stat choices. Six distinct
  focuses per hero recur across six two-choice tiers; 480 offered choices total.
  Balance is provisional pending local gameplay; Shard/Scepter and distinct Ascended
  mechanics remain open. See [tree audit](audit/HERO_TREES_2026-09-28.md).

## 2026-09-30 Native Enfos talent tree (superseded by removal decision above)
- Historical decision: use the engine-owned talent panel with four paired tiers at levels 10/15/20/25.
  Each hero offers eight options and the player chooses one from each pair, for
  four picks total. This replaces the provisional six custom milestones.
- Keep all six authored ability-focus effects per hero represented across the
  four pairs using profile indices `[0,1]`, `[2,3]`, `[4,5]`, `[3,4]`. The last
  pair repeats two effects so no distinct focus is lost. This yields 320 native
  talent abilities across the 40-hero roster.
- Bind each pair into native hero slots `Ability10`–`Ability17`; hide Dota's
  attribute ability in `Ability25` (`generic_hidden`) because attribute Tomes
  are sold in the Enfos shop. Keep legacy `Ability19` hidden as well. The
  Evolution modifier remains
  server-authoritative and applies the selected option when Dota reports the
  learned talent ability. The custom Panorama drawer is not loaded.
- Native talents spend ordinary ability points. The level-2-through-50 budget is
  49; reaching rank 10 in all five skills uses 49 paid ranks because the fifth
  Enfos passive's first rank is free. Grant one additional point at each native
  talent gate, for 53 total points: 49 skill ranks plus four talent picks. Level
  6 still starts with five spendable points. No points remain after the complete
  build; players may spend in any order.
- Automated KV, generator, localization, mock Lua and content-compile checks do
  not establish engine behavior. The native talent UI, `Ability25` suppression,
  point award timing, and four selected effects remain PENDING owner Dota testing.
  Do not launch or restart Dota for this work.
- Owner screenshots from the V1.0.3 live test show extra talent icons on the
  regular ability bar, blank options in the native tree, and the `+2 all
  attributes` control. Root cause confirmed for the extra icons: talent KV used
  visible `PASSIVE`; generator now emits `PASSIVE | HIDDEN` and `MaxLevel 1` for
  all 320 talent abilities. The `+2` control is Dota's newer `Ability25`
  attribute ability (introduced in 7.29); the prior generator hid only legacy
  `Ability19`, so it now sets both slots to `generic_hidden`. Offline tests and
  content compilation pass. Installed VPK localization uses lowercase
  `DOTA_Tooltip_ability_`; tests now assert all 320 title/description pairs in
  all four resource and Panorama locales. Blank tree labels and attribute
  suppression remain PENDING runtime retest; do not claim fixed until the owner
  tests a fresh map using the local candidate.

## LOCKED

### Core
- Dota 2 Custom Game.
- Original modern Enfo-inspired PvEvP survival.
- 60 authored waves.
- Normal run target ~30 minutes.
- Standard PvEvP equal team sizes.
- Co-op 1–5.
- Unequal PvEvP only custom/experimental.

### Map
- 2 normal lanes per team.
- 1 shorter central Boss lane.
- free rotation inside own arena.
- no physical crossing into opponent arena.
- opponent arena observable.
- Life starts 100.
- Core is not a normal attackable tower.

### Waves
- Boss every 5 waves.
- Boss wave = Boss only.
- Elites were removed from scheduling, NPC definitions, runtime framework, and Boons; the eight former Elite slots are normal waves (owner-directed 2026-10-01).
- 2026-09-28: scheduled hostiles are uncapped; population never directly costs Life.
- Timed batches and temporary summon bounds remain; crowding requires engine performance testing.
- Wave 1 starts immediately when the match enters `GAME_IN_PROGRESS`; later wave preparation remains.
- Boss not suppressed by ordinary cap.
- ability summons cannot cause free cap-based Life damage.

### Spellbringer
- core system remains.
- separate mana persists across waves.
- 8 launch abilities, 4 offensive / 4 defensive.
- offensive affects opponent PvE, not enemy heroes directly.
- Co-op offensive disabled.
- Future Reinforcements = 5 allied units around wave+4 power.

### Shop/economy
- full normal Dota shop remains.
- separate Ascended Shop.
- 30 launch Ascended items.
- normal item + Lumber upgrade.
- Tomes available from match start.
- six hero combat slots.
- direct inventory delivery; no courier (latest user instruction).
- Gold and Lumber transferable.
- normal creep bounty shared; killer gets +20% of own equal share.
- Aghanim Shard/Scepter per hero.
- Aghanim Blessing frees slot.

### Boons
- Every second Boss kill (waves divisible by 10) gives a two-card team vote.
- Pacts remain.
- Boons last rest of match.
- normal Boon generally max 3 stacks; Unique once.

### Heroes
- roles: Tank/Fighter/Carry/Mage/Support.
- release 40 = 8 each.
- long-term 100 = 20 each.
- first 40 open.
- no ban phase.
- same-team duplicate forbidden; opposing duplicate allowed.
- every hero requires solo PvE build.
- prefer Dota native selection if technically viable.

### Progression
- Removed by the owner decision at the top of this file. Difficulty is per-match;
  match XP, Gold and rewards do not persist after the match.

### Localization/live
- English, Turkish, Russian, Simplified Chinese mandatory.
- opening panel includes bug/development suggestion email.
- telemetry-based balancing.
- DEV/BETA and LIVE separation.
- architecture must scale to 100 heroes.

### References
- The owner removed the blanket custom-game code prohibition on 2026-09-29.
- Verified licensed code reuse follows REFERENCE_ANALYSIS_POLICY.md; custom asset rights are separate.
- Unclear permission means concept reference and independent implementation.
- All hero skills may be replaced if justified; preserve identity, classify changes and validate pilots/hero rollout. No import or skill rewrite was performed by this policy update.

## PROVISIONAL BALANCE SEEDS

### Post60 Endless implementation gap — source proof2026-11-25

The GDD section2/29 already requires automatic Standard PvEvP Endless and a
Co-op claim/Endless choice. This is not implemented: actual final-Boss death
dispatch followed by the deadline and300 scheduler callbacks stays at wave60/
VICTORY, both Life100, native GAME_IN_PROGRESS, no winner, report completed;
wave61 planning fails Unknown wave. See
[captured source flow](audit/ENDLESS_COMPLETION_GAP_2026-11-25.json) and whole-code
audit A024. Do not treat the VICTORY name or completed report as feature delivery.

Required implementation: snapshot mode/Endless rule version once; preserve
all60 authored waves; add a procedural61+ provider and resource plan through the
existing scheduler; normal lanes left/right and Boss-only every fifth wave;
retain prior hostiles/no population cap; finish PvEvP only at Life defeat;
Co-op gets an authoritative choice and match-local checkpoint flow. Report
authored completion as a milestone, continue bounded/aggregated Endless
telemetry and avoid infinite per-wave/vote history growth. No persistent rewards,
talents, extra paid ranks or guessed native skill behavior.

Concrete pressure candidate for owner review, NOT implemented or balanced:
continue existing early normal-wave ratios after60, HP multiplier
`1.055^(wave-60)` and damage `1.037^(wave-60)` relative to the60 boundary;
retain60-boundary armor/movement/magic resistance. These rates exist in
`waves/difficulty_curve.lua`; their post60 application is a new tuning choice,
not already-approved Endless balance. Normal scheduled counts can continue the
existing `20+2*(wave-1)` per-player formula; Boss count stays one/team.

| Wave | Proposed HP factor | Proposed damage factor | Status |
| --- | --- | --- | --- |
| 61 | 1.055 | 1.037 | Mathematical projection only |
| 65 | 1.307 | 1.199 | Mathematical projection only |
| 80 | 2.918 | 2.068 | Mathematical projection only |
| 100 | 8.513 | 4.277 | Mathematical projection only |

Before production wiring, resolve/record pressure choice, native Boss rotation/
base scaling, repeated Boss Lumber/Gold/XP and post60 Boon exhaustion behavior,
Co-op voting timeout/ties/disconnects and checkpoint amounts. No concrete values
for those remaining rules are locked here. First source tests must cover61/65
transitions, no missing NPC/resources, saved active hostiles, one reward per
Boss and pause/reconnect/terminal behavior; owner Dota must then establish actual
native compatibility, pacing and crowded-lane performance. This gap does not
block unrelated whole-code source audits and is not a new publish authorization.

May change without reopening core design (legacy persistent XP formulas are retired):
- leak normal -1 / Boss -5,
- cap 30×player,
- Boss HP formula 1+0.75*(players-1),
- 1000G→10L and 10L→900G,
- Ascended ~55/70/85 Lumber tiers,
- Tome same-type price growth ~10%,
- difficulty stat multipliers,
- XP formulas/amounts,
- Boon numbers,
- Spellbringer costs,
- creep threat costs.

## Spellbringer unequal-team aggregate policy — open2026-11-25

A026 repairs temporary-disconnect membership only; it preserves the existing
`baseRegen * opponentCount / ownCount` formula for truly unequal active teams.
That formula does not equalize total team regeneration: with base2.5, a1-player
team against2 gets5 total mana/s, while the2-player team gets1.25 each /2.5 total.
Thus the smaller team receives twice the larger team's aggregate regen, before
individual Boons. This may be deliberate compensation for other unequal-team
disadvantages; no existing evidence locks aggregate equality as the goal.
Record the intended policy before changing coefficients or applying a guessed
balance fix. Owner gameplay and burst/starting-pool/cooldown comparisons remain
needed; source membership correctness does not certify competitive balance.

## Owner respawn and publication decision — 2026-10-01
Owner decision (2026-10-01, start level revised 2026-10-04): player hero normal death respawn stays at 30 seconds
through level 6, then rises linearly with level (rounded to nearest second),
and caps at 50 seconds at level 50. Native Aegis/Reincarnation are preserved;
neutral Bosses never receive player respawn timers. Supersedes the old 5–20s seed.
Live/Workshop publication now requires a new explicit owner instruction.

## BLOCKED PENDING WATCHER ZIP
Do not finalize remaining reference-led hero/Shard/Scepter work. Talent trees and
persistent Hero Passive Trees were removed by the owner and are not open items.

Analysis is clean-room concept extraction only.

## BLOCKED PENDING ENFO MAP
Do not finalize:
1. exact terrain/path distances,
2. final merge/split geometry,
3. spawn/waypoint spacing,
4. additional Enfo-inspired wave/Spellbringer ideas.

## OPEN TECHNICAL POCs
Prove early:
1. can current Dota custom-game tooling reliably provide desired native hero-selection experience for 40–100 custom heroes?
2. best integration of normal Dota Shop + six-slot/no-backpack intent + flying courier/minimal delivery buffer.
3. current Workshop APIs assumed by UI/shop/selection.

## 2026-09-27 player feedback audit — provisional implementation

- Fifth authored ability is the innate for each hero, starting with one free rank;
  native legacy talent/extra ability slots 7–17 are suppressed. Final eight-rank
  curves and level-30 point allocation were unresolved at that milestone. The
  2026-09-29 target below supersedes that provisional design; do not label migration complete.
- Shared Evolution has functioning modifiers as an interim repair. It does not
  fulfill the locked hero-specific choice requirement or establish Watcher parity.
- Ascended interim implementation uses current native base item classes and +20%
  selected flat bonuses, starred native names/icons and current base costs. Snapshot:
  audit/ASCENDED_NATIVE_SNAPSHOT.json. This does not replace the target unique PvE
  mechanics in GAME_DESIGN_MASTER §23. Engine acceptance of all 30 derivatives is open.
  The2026-11-24 compatibility refresh retains that interim policy against installed
  build6993/SourceRevision11269454:19definitions and6base costs changed, retired
  generated tooltip keys removed. See audit/ASCENDED_NATIVE_COMPATIBILITY_2026-11-24.json.
  Source/mock checks do not close the engine gate or the unique-PvE-mechanics work.
- Existing role-based Shard and generic ultimate Scepter bonuses are now exposed in
  tooltips, not represented as completed hero-specific evolutions. Passive/buff-only
  ultimate coverage still needs individual design work.
- Recipe fix hypothesis: overlapping HOME/SECRET triggers and insufficient height.
  A universal HOME volume replaces them; user's actual purchase result is required.
- See audit/PLAYER_FEEDBACK_2026-09-27.md for evidence and remaining release gates.

## 2026-09-27 all-hero follow-up

- Authored KV values now take precedence over fixed values in 74 repaired ability
  sections. This changes some rank curves; engine/balance acceptance remains open.
- Ground-effect thinkers are limited to three live entities per ability, oldest
  replaced first, with explicit expiry cleanup. Summoned illusions have a four-unit
  cap to permit Chaos Knight's authored maximum. These are local candidate rules.
- All hero entrypoints were inventoried and mocked across ranks; semantic review
  of 63 remaining unreferenced-special candidates is still required. See
  audit/HERO_REVIEW_2026-09-27.md. Hero-specific trees, Shard/Scepter and distinct
  Ascended extensions remain unresolved implementation work, not completed content.

## 2026-09-29 hero progression and reference infrastructure

- LOCKED user-directed target: in-match max hero level50; Q/W/E/R and the fifth
  Enfos passive each reach10 total ranks. No automatic additional talent milestones.
  This supersedes the provisional level30/attribute7/innate8 allocation.
- DESIGN DECISION: keep the fifth Enfos passive at rank1 for free at hero level1.
  Levels2–50 grant exactly49 spendable points, for exactly50 total ranks across
  five abilities. On the first real-hero spawn only, clear any native level-1
  ability point after granting the free passive. Preserve unspent points on later
  respawns/reconnects; never reset the budget on every `npc_spawned` event.
- DESIGN DECISION: retain the authored per-creep `BountyXP` kill reward and team
  sharing. The game design explicitly removed any separate wave-completion XP
  award; the `xp_bounty` fields in `wave_definitions.lua` are currently unused and
  must not be repurposed without a product decision. Exact static replay of all
  60 spawn plans using current NPC `BountyXP`, including current single-Boss
  counts and per-team sharing, estimates full-clear XP per player at about115,116
  (solo),109,170 (2 players),107,248 (3),106,240 (4) and105,617 (5). These are
  content estimates, not telemetry; leaks, disconnects and match outcomes lower
  or shift them.
- DESIGN DECISION: use an increasing XP cost of `900 + 45*(L-1)` to move from
  hero level L to L+1, for L=1..49. The sum is97,020 XP to reach level50. Encode
  the Dota table as cumulative XP thresholds: table[1]=0 for level1, then add each
  transition cost to create table[2]..table[50]. This leaves roughly8% headroom
  beneath the current five-player full-clear estimate, so some missed kills do
  not automatically prevent reaching the cap, while early finishes remain below
  it. Revisit this candidate after match telemetry; do not add a wave award.
- DESIGN DECISION: regular ranks become available at hero levels1–10. The Enfos
  passive's free rank1 is granted at hero level1; its remaining ranks are
  learnable from levels2–10. Ultimate ranks unlock at levels5,10,15,20,25,30,35,
  40,45,50. This deliberately moves the first ultimate rank one level earlier
  than native Dota's standard level6 so a uniform five-level KV interval can make
  all ten ranks reachable by the level50 cap; starting heroes are level6, so the
  first rank is already available when a match begins. The earlier 6,11,...,51
  schedule was internally inconsistent with max level50 and is superseded.
  Rank availability is separate from ability-specific rank values.
- IMPLEMENTATION / ENGINE POC REQUIRED: confirm max-level50, custom XP threshold
  indexing, actual skill-point award at level1, ten-rank KV/UI behavior, custom
  `RequiredLevel`, initial free-passive sequencing, talent suppression and
  reconnect persistence in the current Dota build. Do not ship the proposed
  curve or gates until this POC passes. Preserve kill-based XP and ensure
  preview/UI estimates continue to use per-unit `BountyXP` rather than the unused
  wave-level field.
- ENGINE ATTEMPT 2026-09-29: the tools-mode launch was blocked before map load by
  a hidden Dota startup dialog reporting NVIDIA `NVAPI_ACCESS_DENIED`. The dialog
  was safely dismissed; Dota then exited. No level-cap or skill-point engine
  result was obtained. Retry after the local graphics-driver startup issue is
  resolved; retain ENGINE PENDING status until then.
- API evidence: current VScript catalog exposes server methods
  `CDOTABaseGameMode:SetCustomXPRequiredToReachNextLevel(table)` and
  `SetUseCustomHeroLevels(bool)` (define the table before enabling custom levels),
  plus `CDOTA_BaseNPC_Hero:SetAbilityPoints(int)`. API availability does not
  prove this addon's level-50 cap, table indexing or skill UI behavior; verify in
  the current engine before rollout.
- IMPLEMENTATION IN PROGRESS: `heroes/match_levels.lua` defines the level-50
  cumulative XP curve and starts each normal-match player at level 1 with zero
  paid points once per player after granting the free Enfos passive. The
  separate Tools-only test arena keeps its level-6 preload and level-10 room setup.
  `enfos_sametc.lua` installs it at game-mode startup and hero spawn. All 40
  roster heroes now have KV gates for Q/W/E/Enfos passive (level 1, interval 1)
  and R (level 5, interval 5); each has a focused contract test confirming rank
  10 by level 50 and that slot 5 is not native innate metadata. Static content
  checks pass. Runtime point behavior, free-passive point accounting, and the
  10-rank HUD remain PENDING owner playtest.
- SLOT 5 CONTRACT AUDIT: current KV inventory identifies three non-passive
  fifth-slot kits: Wraith King Skeleton Army (passive charge + active summon),
  Bristleback Hairball (active point cast) and Luna Lunar Orbit (active self-buff).
  Keep these flagged while auditing; they do not yet satisfy the Enfos passive
  slot contract, even though the separate start-rank grant is wired.
  Wraith King's rank-10 count mismatch (KV 12 versus helper cap 8) is repaired;
  the helper keeps its default cap for other summon callers and supports a
  per-ability bound of at most 20. The passive-slot design question remains open.
- REFERENCE READY / ENGINE ACCEPTANCE PENDING: docs/heroes contains 40 work
  instructions and 200 separate evidence ledgers. Native slots/models/SoundSet
  were extracted from installed Dota build 6941; per-skill classifications and
  mapping evidence are recorded to varying depth and continue to be reviewed.
  Static callbacks, modifiers, resources and PvE behavior are not uniformly
  certified. File presence and mocks are not runtime pass.
- All 40 heroes now have the level-50 KV rank gates and focused contract tests.
  Continue the hero-by-hero static kit audit; keep every Dota gameplay, VFX, SFX,
  HUD and VConsole acceptance item pending until owner live testing.
- See audit/HERO_ABILITY_RESEARCH_2026-09-29.md and HERO_ABILITY_REFERENCE.md.


## Lion Mana Drain recipient economy decision — owner answer pending, 2026-10-03

The current authored E damages every eligible hostile recipient and produces equal mana, even when that recipient has mana. Native Mana Drain is a mana-transfer ability. Owner preference was requested: use actual target mana drain on mana-bearing enemies with a defined conversion fallback on mana-less PvE creeps, or explicitly retain the authored damage/mana conversion for all recipients. No dependent mana-economy implementation is authorized by an unanswered preference; source/cleanup/Shard work can continue independently. Also review native allied mana-transfer targeting, empty-mana effects and final partial/channel-expiry timing before closing E. Lion remains OPEN; no mock or source check constitutes owner engine acceptance.


## Lion E economy implementation default, 2026-10-03

The earlier unanswered question requested a preference, not permission. No owner answer is claimed. Proceeding under the existing native-first hero mandate with a stated implementation default: mana-bearing hostile recipients lose actual mana, and Lion receives only the observed amount lost; zero-maximum-mana PvE recipients retain the authored damage/mana conversion. A mana-bearing recipient at zero current mana is not a mana-less recipient and cannot generate fallback mana. Primary and Shard recipients use one policy with ordinary targeting/resistance rules and source/revision guards. This supersedes the prior inferred requirement to wait for permission before any economy work. Balance, ally transfer and exact engine timing remain separately recorded; no runtime acceptance from mocks.


## Owner native-first rollout extension, 2026-10-04

After Shadow Fiend, continue the eighteen heroes in the exact order recorded
in [the rollout goal](audit/NATIVE_FIRST_HERO_ROLLOUT_GOAL_2026-10-04.md),
using Luna lessons and separate owner engine acceptance. This supersedes the
previous stop-after-SF instruction. The additional hero is confirmed as Dota2
Necrophos (npc_dota_hero_necrolyte). Preserve the existing40 and expand to41
when implementing the addition; update count/role checks rather than disabling
them. This owner request supersedes the prior40-only roster constraint for
local development, without authorizing remote publication. No new hero is
implemented or runtime-certified by this plan.

## Shadow Fiend native Scepter cooldown floor — provisional, 2026-10-04

Installed native Requiem Scepter subtracts30 seconds, while authored ENFOS
ranks8–10 have29/26/23-second cooldowns. The pilot clamps the paid cast to a
minimum1 second rather than allowing a negative cooldown. This is a reversible
source default, not owner balance acceptance. Owner rank10/Scepter testing must
review this potentially strong interaction before marking SF complete. Native
returning lines/heal replace the previous generic40% damage/25% cooldown bonus.

## Owner defers live hero testing, 2026-10-04

Owner requests overnight completion of the already ordered hero source rollout
and Necrophos addition while postponing live validation. This supersedes the
SF engine-acceptance-before-next-source-unit gate. Continue source units
sequentially with full native-first research and tests; record all remaining
engine/VFX/SFX/damage/lifecycle acceptance pending. No Dota control or publishing
authorization is added. SF Q remains its verified native directional no-target
cast. Selected-hero diagnostics now run automatically once on initial real hero
spawn, after point initialization, without gameplay modification.

## Owner cancels automatic external collection, 2026-10-04

Owner decides local/remote collection is unnecessary and will save console logs
and provide them manually. The optional loopback receiver and HTTP sender were
removed by reverting the agent-only collector unit. Keep automatic selected-hero
Health console reports and the offline analyzer for voluntarily supplied logs.
No collector, upload, public endpoint or HTTP diagnostic transmission remains.
Nine automatic-health/SF integration checks pass after removal. Do not restore
collection services without a new owner request. Overnight hero source rollout
and deferred owner engine validation remain unchanged.

## Owner replaces scheduled continuation with sequential goal work, 2026-10-04

The scheduled Enfos hero heartbeat is deleted at owner's request. Continue the
owner-listed native-first hero source work in this chat, starting Bristleback,
without waiting for live tests; keep pending runtime fields separate. The latest
rollout goal contract supersedes the old SF-only stop gate. Automatic selected
hero Health remains; owner shares logs manually. No collector/publication is
restored. Goal API objective editing is unavailable; do not fabricate completion
of the old SF goal to create a replacement.

## Bristleback native-first upgrade integration, 2026-10-04 — provisional

Source implementation moves Scepter from the generic Hairball amp/CD upgrade
to native Bristleback E's active cone sprays. Hairball remains the existing paid
ten-rank R, so its hidden native provider explicitly cannot be granted by Shard.
Retain the existing Tank Shard (+350 health, 15% reflection) as an Enfos extension
instead of charging for a redundant native Hairball unlock. No new Shard mechanic
is invented. Native Quill max_damage=500 replaces the custom ten-stack cap while
authored Strength scaling remains. These source decisions implement the owner's
native-first identity preference; balance, Scepter/Blessing, Shard visibility and
native read paths remain pending owner Dota testing. Revisit this provisional
integration if runtime evidence contradicts it; never label mocks as acceptance.

## Slark native Shadow Dance healing, 2026-10-04 — provisional

Installed build6943 English localization labels bonus_regen as health gained
per second; its native values are60/90/120. Native-first R migration uses
60–120 flat health per second interpolated over ten ranks instead of the old
custom8–18% max-health regen. This is an explicit balance change, not a numeric
equivalence claim. Authored movement speed, duration, cooldown and mana remain.
Existing full-map vision can affect native passive activation; do not change
global vision or certify actual healing from a source mock. Owner engine testing
and balance evaluation remain pending. Generic R Scepter cooldown reduction
stays provisional until Slark W/upgrade integration.

## Slark Essence Shift native hero path and creep extension, 2026-10-04

Use native rank1 hidden Essence Shift, tuned by paid E1–10, with native
stat_loss1/steal_radius300 and authored1–4 AGI/30-second temporary duration.
Hero level-duration scaling is replaced by authored duration. Native hero
kill-radius permanent steal is match-local only; no account persistence.
Creeps retain capped30–75 self-AGI stacks and whole-buff refresh; no hero
double-gain or permanent creep steal. Break stops new temporary gains while
existing bonuses persist, correcting the old behavior against installed Note4.
Runtime native special reads, actual creep/boss classification, cold-start
feedback, upgrades, life-cycle and balance remain provisional pending owner tests.

## Slark Pounce native movement role and upgrades, 2026-10-04 — provisional balance

Full-kit review reclassifies W from provisional PVE-CONVERT to TUNE: native
directional movement remains valuable for wave positioning without another
wave nuke. Retain native hero-only latch and zero direct damage, explicitly
removing the old physical100–550+0.8AGI endpoint blast, fixed80% slow and
boss-specific short leash. Native radius120/speed933.33/distance700 replace
the custom dash; authored leash2.5–4.3/CD12–6/mana75–140 remain. Native Scepter
is2 charges/12s restore/distance900, replacing generic R25% cooldown reduction.
No guessed native leash constructor, creep root or new wave damage is added.
Balance, C++ rank/scaling, targeting, HUD, upgrades and actual movement remain
pending owner engine tests; reopen on contradictory gameplay evidence.

## Slark fifth Enfos passive and Shard, 2026-10-04

Classify D as REPLACE: native Saltwater Shiv and Fish Bait/Depth Shroud are
active casts; direct alias or numeric tuning cannot implement the mandatory
free-rank passive. Retain the existing capped cleave/armor Enfos passive in an
isolated module, without claiming native Shiv mechanics. Correct zero/missing
hit damage, killing-hit cleave, caster-specific armor stacks and invalid handles.
Keep Fighter Shard35AS/3-second attack slow as explicit Enfos extension; do not
add native active Depth Shroud or a second passive/resource transaction.
Source/rank/stack/client/trace checks are separate from owner engine acceptance.

## Tidehunter Q native-first tuning, 2026-10-04

Classify Q TUNE: native Gush targets waves already; retire the custom projectile
and debuff replicas. Preserve authored ten-rank damage/STR/armor/slow/CD/mana and
ordinary range750 as tuning. Copy native Scepter range2200/radius260/speed1500
and base cooldown7; this deliberately removes the old min(7,rank cooldown) rule
at ranks9/10. No blanket wave nuke or boss-only exception is added. Stable ID,
shared level/point/passive restore and generic Tidehunter upgrade suppression
stay compatible. Actual native special consumption, Scepter/Blessing, HUD,
VFX/SFX and lifecycle remain owner-test pending. W/E/R/D migration was not complete
at this Q decision; W's subsequent source unit is recorded below.

## Tidehunter W and reactive Shard, 2026-10-04

Native Kraken Shell now owns active/block/cleanse. Retain authored20–80 +0.05STR
block and5–20 regen; restore native50% creep block penalty,200% active4s/40%
movement penalty,45 mana/30s cooldown and450 cleanse/reset7. No duplicated Lua
purge or automatic Blubber addition. C++ actual cleanse/neutral eligibility is
owner pending. Shard's half-Anchor utility becomes an explicit independent450
received-damage/reset7s trigger, capped once per5s and marked reflected damage
per installed Anchor Note1. Wording no longer promises a native-purge callback.
Generic Tank suppression stays; no talent/facet/native Shard active is granted.
E migration must preserve half/reflected semantics or record a new evidence-backed
decision, never dispatch a full attack as half damage.

## Tidehunter E reactive dispatch dependency, 2026-10-04

E remains TUNE/native-first. Installed native performs real attacks; the current
Shard half-smash is reflected flat physical damage. Public OnSpellStart has no
documented scaling/reflection arguments. Do not silently upgrade Shard to a full
attack, halve only bonus damage, add an unscoped outgoing modifier, or stack custom
and native attack-reduction debuffs. Resolve native internal dispatcher/modifier
reuse evidence or explicitly isolate the reflected extension with non-stacking
reduction before E mutation. This is an implementation dependency, not a request
to abandon native E or certify current custom E. Research continues; owner engine
cases remain deferred. See the native-first Tidehunter review and source snapshot.

Tidehunter E dependency resolution (source): installed server binary verifies
modifier_tidehunter_anchor_smash identity; use it for both native manual E and
the isolated reflected Shard helper instead of retaining a cloned recipient.
Shard remains half average attack plus tuned bonus, with no attack-item effects
or lifesteal, no native full cast and no outgoing/filter hooks. Native E restores
cast point0.4, attack-range-plus225 and non-piercing immunity; ten-rank costs/bonus
and STR0.75 are retained. Actual constructor/read path/refresh/non-stacking remain
owner pending. Identifier existence and mocks do not establish engine acceptance.

## Tidehunter R native damage bridge, 2026-10-04

R uses native wave/hit/stun and authored200..450 header damage, radius1000 and
2.4..3.2 duration, native0.3 cast and725 speed. Boss-only skill cap is removed;
shared boss systems are unchanged. STR2.0 is an owned-R total-outgoing ratio
against server GetAbilityDamage, not a claimed top-level special override or
second hit. Live STR at native impact replaces old cast-time STR snapshot.
Ordinary callback pipeline/stacking, actual native damage and launched-wave
lifetime remain owner pending; query math is not engine proof. The localization
generator renders header AbilityDamage directly without another source curve.

## Tidehunter D paid Catch/wave conversion, 2026-10-04

PVE-CONVERT: exact native hidden rank1 Catch at hero Ability7, with native
hero-kill/even-level fish, native health/range/conditional block and lifecycle.
Paid D10 ranks/free D1 remain separate. Wave last hits add capped25 match loads,
full-load authored health50..200 plus2 range/load; no wave fish, native grants,
second block getter or creep hero-kill duplication. Break suspends wave bonuses
without deleting loads; death/rank/reconnect use current values. Old flat armor
and enemy aura are retired. Initial native free fish/points/UI and stats/cleanup
are owner pending. Native assets are file-verified only; no engine acceptance.

## Ursa native-first R tuning, 2026-10-04

Native Enrage preserves authored ten-rank mitigation60..90/status resistance
20..60/duration4.5..8/ordinaryCD50..30. Scepter native disabled casting and
30..18 seconds interpolated overtenranks replace the generic ultimateamp/CDR
only for owned EnfosUrsa. This is explicit tuning, not ten-rank C++ acceptance.
Q physical->native magical hop, E native stack/Break/Shard links, W native
charges/heal extension and Maul+D separation remain documented decisions
with source implementation pending. No shared Boss/wave changes.

## Ursa E native identity decision, 2026-10-04

TUNE: native Fury Swipes already works against creeps. Exact rank1 native
provider plus paid10rank/AGI tuning replaces all custom stack/damage listeners.
No native cleave/cap fields; retire custom radial cleave and distinct Boss
stack cap instead of a guessed secondary damage event. Native focused attack
identity, per-caster target state, reset and Break retaining existing damage
are the target. This resolves the earlier conditional cleave lead; actual
AGI/native cache/refresh/Shard interaction stays owner pending.

## Ursa Q native hop/damage and linked identity, 2026-10-04

TUNE: restore native magical facing hop instead of stationary physical AoE,
retain authored damage/cost/CD/slow/duration curves, remove Boss-only slowcap.
NativeShard3Fury stacks/defaultemptyEnrage duration; exactFury provider ready.
AbilityDraft note requiresEnrage whileShard text referencesFury; exact native
R rank1 hiddeninactive identity with rawpaidR fields (0untrained) is a scoped
compatibility decision, not proof thecurrent C++ still requiresR. No manual
Enrage cast/purge or new points. NativeQ STR1.5 outgoingfactor/servergetter
readpath and actuallinkedShard/mitigation/strongdispelliveness remainownerpending.

2026-10-04 Anti-Mage native-first pre-mutation decisions: preserve authored Q flat40..150 +AGI.4..9 as a real-hero PvE attack bonus alongside restored native mana burn; retire custom radial cleave. Native mana-derived damage is additional where mana exists, an explicit numerical change rather than claimed parity. E restores targeted block/reflect and retires copied active60..100 resistance, retaining passive20..50/duration/cost curves. R retires per-Boss cap/no-stun logic; native mechanics plus authored PvE flat/AGI component are preferred, but extension sequencing must preserve block/reflect before implementation. This remaining issue is technical evidence, not a new owner approval requirement. Keep Q/W Scepter and E Shard current; no deprecated facets or unassigned legacy buttons. [Evidence and matrix](audit/ANTIMAGE_NATIVE_FIRST_REVIEW_2026-10-04.md). No production ability changed in this discovery unit.

Anti-Mage R technical gate (2026-10-04): installed native exposes only
missing-mana coefficient/control/radius, no verified flat damage input.
The existing authored flat100..650+AGI.4..1.5 applies at zero missing/maxmana;
the owner has not explicitly required retaining it. A composition retaining it
must preserve one native block/reflection flow; reject guessed AbilityDamage,
division by zero and duplicate absorb/native casts. Source corrections
remove Boss cap/exemption and restore primary-only control/immunity/AoE;
R full native migration remains unresolved pending construction evidence.
D source work is implemented. Owner preference between full native R (zero
damage at zero missing mana) and retaining the existing custom flat/AGI
component is pending; do not interpret silence as approval. Continue independent
Storm discovery under the owner's instruction to defer live acceptance.

2026-10-04 Storm Spirit pre-mutation discovery: [five-slot matrix and evidence](audit/STORM_SPIRIT_NATIVE_FIRST_REVIEW_2026-10-04.md).
Native W pull replaces copied AoE stun; native R flight/path damage replaces
instant teleport/arrival-only damage and retires the skill-specific Boss cap.
Native W owns Scepter and E owns Shard; unassigned Electric Rave is not an
automatic extra button. Q point targeting versus header NO_TARGET, linked
Overload identity, R damage units/mana arithmetic and Galvanized creep credit
remain verification gates. Preserve paid D stats separately from rank1 native
innate. Source implementation and all engine acceptance remain pending.

2026-10-04 Monkey King native-first discovery: [pre-mutation matrix](audit/MONKEY_KING_NATIVE_FIRST_REVIEW_2026-10-04.md). Restore Q attack-based strike, W native Tree Dance/channelled Spring rather than teleport, R native soldiers rather than radial damage; retain separate authored D stats plus native active Mischief innate. E Jingu and R soldiers are explicitly HERO-only in installed native localization: creep compatibility is an unresolved technical gate. Do not assume BASIC KV changes C++ filters or claim PvE restoration from native presence. Prefer minimal native acquisition/target extension; scoped fallback needs evidence, not a wholesale rewrite. All paid five-slot/gate/point contracts remain; auxiliary native swap/HUD/caps/costs need inspection. Discovery only, production unchanged and owner runtime pending.

## Opening balance revision — 2026-10-04

Owner feedback supersedes the old first-five transition costs: 150 / 300 / 450 / 650 / 850 XP, then the existing later-level costs resume. Level 50 cumulative threshold becomes 94,470. Normal creep HP gains a snapshotted 50% increase; damage and Boss pressure stay unchanged. Provisional values require multiplayer runtime testing. See audit/OPENING_BALANCE_2026-10-04.md.
