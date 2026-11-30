# Whole-code review and completion goal — 2026-11-24

Owner requests a new goal covering all existing code, defect repair and unfinished
approved functionality. Starting HEAD `c01d139`, source roster56. This review
does not authorize another Workshop publication or remote Git push. Owner Dota
control and the pending runtime/real-match balance gates remain in effect.

## Evidence and preservation

The [discovery inventory](ALL_CODE_REVIEW_INVENTORY_2026-11-24.json) records452
preexisting tracked source/content/test/tool files, their system, line counts
and working-tree SHA256. It includes95 hero-ability Lua files,84 Panorama files,
174 tool/test-runner files and24 Lua test files. Multiple abilities live in the
shared kit file, so file counts are not ability coverage. Generated map/compiled
assets are separate dependencies. The inventory is discovery, not a claim that
452 files have received a semantic audit. Root build/dependency configuration is
included. New regression files are listed below.

The original uncommitted Lich contracts/review/dossier/KV/E/test changes and local
debugger configuration are preservation sentinels in that inventory. Contributor
hunks must not be staged, reverted or overwritten by this work. A019 needs three
independent test-fixture hunks in `tests/hero_kit_regressions.lua` (one documented
constant and two return references). Its original Lich additions remain byte-
identical, unstaged and reversible to the inventory hash; the staged candidate
is constructed from HEAD plus only those three audit-owned hunks. All other
six sentinels remain at their original inventory hashes.

Initial `npm run check` passed with exit0 and zero failed checks. Log:
`%TEMP%/enfos-all-code-audit-2026-11-24-baseline.log`. Existing green checks are a
baseline, not proof that integration, engine behavior or all code paths work.

## Coverage and next pass

| System | Current review state | Remaining semantic work |
| --- | --- | --- |
| Server bootstrap, spawn and update loops | A054 isolates optional economy delivery from startup/committed mutations and retains final row retries in the existing update; A055 preserves same-match economy ledgers and economy/Ascended listener registration; A063 reconciles authoritative selected-hero delivery/cache lifetime; A071 retains same-object Wave/Life/Boss state and fences registration/context retry; A072 retains the root object/ledgers, checkpoints completed startup and fences root handlers/update; A101 fences root/shop/stash/spawn terminal dispatch and final data retirement | A102 adds shared current-actor authority to root/shop/stash delivery; A103 fences deferred Ascended recovery; A104 parent upgrade admission OPEN, child-internal terminal checks, failed child Init internals, other spawn/setup eligibility, native selection/reconnect/partial-call identity, pause/post-game, authority, context/handler acceptance and module/map VM lifetime |
| Wave scheduling, batching, hostile tracking and Life | A006 death-registration/reward ordering and A007 interrupted spawn delivery repaired; A024 missing post60 Endless reproduced; A042 adds mandatory overlap-aware team-wave resolution independent of optional reporting; A064 shares valid match membership; A065 isolates native credit failure; A066 preserves same-match reward carry/callback/data lifetime; A067 aligns bounded ownership attribution and isolates lookup failures; A068 isolates two-row wave/Life delivery and independent leak effects; A070 recovers errored active-plan submissions with a finite budget; A071 preserves same-object scheduler/Life/Boss state | Required Endless implementation/tuning, Recovery trigger/restoration, whole-Activate/VM lifetime and required-data readiness, A099 adds native reward Gold attempt observations and shared fencing; A100 fences XP lookup/dispatch end and actor/map context; A101 root/shop/stash terminal dispatch repaired in source; A102 selected-actor dispatch repaired in source; A103 deferred recovery repaired in source; A104 parent upgrade admission OPEN, remaining removal/transition and native defender-count timing; actual fault/recovery performance |
| Native Boss preparation, resource gates and AI | A047 closes post-result controller/late-registration work; A048 repairs deleted/reused Boss registration lifetime in waves and Tools arena; A070 adds callback-authorized bounded resource retry; A075 retains Tools ownership/UI; A076 protects Tools switch submission/outcome/point-marker handling | Remaining native/API/ability/target lifetime review, native switch timing/exception atomicity and other action/cleanup/terminal edges, other service initialization/recovery and actual owner Dota |
| Boon/Pact voting | A001 overlap, A005 cleanup, A034 HUD, A056 delivery isolation/latest-row recovery, A057 actor-ID bounds and A060 same-match state/vote/listener lifetime repaired; A002–A004 selected effects integrated; A035–A040/A045 inventory all27 and implement thirteen missing stat/restoration/conditional wave/Pact effects | Three newly found definition-only effects still open, plus Mastery's earlier decision; Recovery needs its owner clear-trigger choice; Second Wind conflict pending; Greed Pact remains absent; broader tally/transport identity, native timer failures, whole-addon reload and owner runtime |
| Gold/Lumber conversion, transfers and Tomes | A002/A003 effects, A014 lifecycle, A018 Gold reason, A023 disconnected Boss rewards, A033 player-ID boundary, A046 post-result reward/deferred-XP boundary, A054 optional publication interruption/recovery and A055 same-match ledger/registration lifetime repaired; A087 isolates Tome feedback; A088 gates consumable entry; A094 closes fixed-price native Tome purchases; A095 shares UI debit/item-charge/stat observations, exact item/actor eligibility and phase-specific recovery; A096 commits pure Lumber transfers before optional observers and isolates whole snapshot-builder recovery | A097 adds native conversion/Gold-transfer attempt observations, retained ownership and safe unsubmitted recovery; actual native causal attribution, charge/deletion/stack/ownership timing, gate/visibility/filter delivery, other currency settlement/reentrancy, payload/rate-limit boundaries and native/reconnect behavior remain PENDING |
| Normal shop, Ascended catalog, Blessing and sellback | A009/A010 recovery/Blessing, A012/A021/A043 native data, A013/A014 sale/lifecycle and A003 provenance retained; A052 repairs failed native trigger creation/delivery; A078–A080 retain Blessing ownership; A082 settles paid original deletion; A083 verifies cleanup/exact-slot restoration; A084 isolates sale credits; A085 retains/reconciles unknown sale deletion and retryable credits; A086 requires exact-item deletion for Blessing completion; A098 observes captured native sale Gold and fences quote/current ownership | Legacy records, permanently unresolved/lost ownership and frozen terminal sales, other normal-shop/creation/transport failures, native credit/deletion/slot/reentry/late acceptance and all30 engine acceptance; distinct PvE extensions remain open |
| Spellbringer service, diagnostics, summons and manual orders | A004 mana Boons/Pact integrated; A025 terminal gate, A026 reconnect normalization, A027 Boss aura types, A028 registry cleanup, A029 partial/nil spawn handling, A057 early actor-ID/native feedback boundary, A058 optional metadata/state-delivery isolation/retry and A059 same-match state/listener/thinker lifetime repaired | True-unequal aggregate balance, whole-addon reload/native context lifetime, remaining count/ownership decisions, generic native failure recovery,8-effect/native lifetime and owner runtime |
| Setup, teams, difficulty and hero selection | A008 native pick acknowledgement, A049 actor/host authority, A050 native start acknowledgement/UI recovery and A074 retained partial initialization, five independent input lifetimes, context rearm, Activate forwarding and latest-publication identity repaired | Remaining engine clock/native partial-failure boundaries, other action/query/log exceptions, latency/duplicate arbitration, event identity, module/map lifetime and owner reconnect tests |
| Match level50,49 points, free passive and hidden talents | Shared XP/start/free-passive/power/respawn source read; A020 explicitly disables native death Gold loss at startup | Broader initialization/restore/point flow, live rank-up, actual death economy and owner HUD acceptance |
| All56 hero kits and Aghanim integrations | A019 shared ultimate-type API comparison repaired;26 fallback dossier contexts and56 ownership dispatch paths reviewed; A077 repairs shared Aghanim Init/context/parent-rebind lifetime; A078–A080 retain rollback/consumption/payment ownership; A089 fences terminal work; A090 isolates transition diagnostics; A091 reconciles actual generic modifier presence and legacy disagreement with scope/reentry fences; A092 independently recovers the WD auxiliary slot; A093 recognizes WD's reviewed native permanent Shard marker; A107 fences shared upgrade actor/item authority, A108/A109 repair reviewed Necrophos/DK native upgrade components, and A110–A116 repair Jakiro paired clocks, funding, paid-rank/Shard state, bonus, optional impact presentation and bounded ready-root ownership in source | Each ability's native/resource/lifetime review, other unreviewed ownership detectors and actual native consumption/replication, buff/passive value, auxiliary/ward cleanup, broader actor/index/VM boundaries, Tools readiness and owner engine acceptance remain open; this is not full kit coverage |
| Shared helpers, modifiers, particles, sounds and temporary units | A067 shares bounded validated owner resolution between rewards/stats; other helpers have baseline checks only | Global causes first, representative pilots, then each affected hero |
| Map entities, portals, arena separation and direct inventory delivery | A015 map I/O, A016 four NPC IDs and A017 seven direct particle paths repaired in source/local dependencies; all79 direct paths resolve; A081 repairs portal context lifetime/parent rebind and isolates optional audio | Native portal timing/movement/selection/terminal/VM boundaries, NPC/TP/VFX acceptance, transitive shader/material/model dependencies, navigation/arena separation and owner runtime remain open; no map rebuild |
| Panorama, input, HUD and four locales | Active manifest plus wave/scoreboard/economy/report initial source pass; Boon vote partial review; A022 stat-name leakage, A030 passive bindings, A031 economy lifetime and A032 missing custom transfer controls repaired; A068 adds bounded final wave/Life delivery recovery; A040/A041 eight Chinese title keys restored from stale Russian | Remaining panels and full server/client transitions, remaining conversion/Tome localization, visibility/input and actual layout/native acceptance |
| Match report, scoreboard and offline metrics | A006/A044 report death/lifetime/delivery, A051 scoreboard post-result counters/final publication, A061 respawned-unit kill latch, A062 optional report publication recovery, A067 validated shared owner attribution and A073 scoreboard partial-Init/context/root-rebind lifetime repaired | Remaining report/scoreboard participant and statistical interpretation boundaries, other query/logic failures and child lifetimes; actual native ordinary/reincarnation/replication ordering/lifetime and memory/performance |
| Tooling, validators, compatibility and release packaging | A011/A012 native item tools/data and A017 map dependency generation/integrity plus particle package inclusion repaired; A053 connects twelve omitted Node suites and adds a runtime invocation inventory gate; A069 binds complete current release membership, both UI source roots, project identity and local paths, and refreshes the actual stale wave HUD build | Remaining tools, standalone Lua-file reachability, assertion/scenario coverage, roster assumptions, misleading gates and broader release correctness; engine acceptance remains open |
| Documentation vs approved current behavior | Contextual reading | Reconcile superseded roster/courier/progression/mode statements without changing product silently |

## A001 — P2: overlapping Boss kills lose or prematurely resolve Boon votes

**Cause/impact.** `WaveManager:OnEntityKilled` starts a vote for every scheduled
Boss kill. Prior-wave Bosses can remain alive. `BoonManager:StartVote` replaced
`activeVotes[team]` unconditionally, while the old named context callback later
called `ResolveVote(team)` without identifying its original vote. Killing Boss10
while Boss5's vote was open erased the first choice; the old timer could then
resolve the new choice early. Repeated same-wave notifications could grant a
second reward. This violates the approved one2-card vote per Boss kill.

**Before-repair evidence.** Four independent actual-Lua/JS tests failed. The first
reports `second Boss kill must not overwrite the first vote`; UI state also
remained selected for the next reward. Log:
`%TEMP%/enfos-boon-overlap-before-2026-11-24.log`.

**Repair.** Existing BoonManager now serializes earned rewards per team in actual
kill order, with at most12 distinct authored Boss waves per match. Duplicate
requests do not create a second reward. A queued vote generates candidates only
when opened, after prior stacks are applied, and receives its full10 game-time
seconds. Timer callbacks capture the exact vote object and retain its game-time
deadline if invoked early. Old callbacks cannot resolve a later vote. Resolving
the same vote reentrantly is rejected. Opposing teams remain independent.

Choices now include their authoritative vote wave. Stale/missing/expired wave
identities are rejected by the server; the UI rebuilds its selection from the
current vote and sends no choice without an active vote. Existing1/2 card
indices, majority/tie rules, candidate weights, stack limits, Boon magnitudes and
four-language text are preserved. No new visible strings/resources were added.
This is a vote-protocol change: server and mirrored UI source must move together;
an old client without `vote_wave` is deliberately rejected.

**Research.** Installed MCP API confirms `CBaseEntity:SetContextThink` and its
named callback/interval signature. The timer identity defect is reproduced in
the actual project module without assuming undocumented callback cancellation.
Official Valve [SetContextThink](https://developer.valvesoftware.com/wiki/Dota_2_Workshop_Tools/Scripting/API/CBaseEntity.SetContextThink)
and [Custom Game Events](https://developer.valvesoftware.com/wiki/Dota_2_Workshop_Tools/Custom_Game_Events)
pages were attempted2026-11-24 and returned403. Installed reference-library
searches for `vote_queue` and `ResolveVote` found no implementation; no external
code or assets were imported. No unsupported native ability facts were used.

**After-repair evidence.** `tools/tests/boon_vote.test.mjs` passes4 tests:
overlapping/late Boss kills and full deadlines; repeated/stale timer callbacks;
all12 pending rewards with deduplication, kill order and team independence;
stale/missing/expired network votes and fresh UI selection. Log:
`%TEMP%/enfos-boon-overlap-after-2026-11-24.log`. The legacy single-vote behavior
test now supplies its wave identity; the new suite is part of `npm run check`.
Full checks pass with exit0/zero failures after the repair:
`%TEMP%/enfos-all-code-audit-2026-11-24-boon.log`. Only the changed Panorama JS
was compiled:1 compiled,0 failed. The compiler emitted its existing generic
`Leaked KeyValues blocks:164` shutdown diagnostic; log:
`%TEMP%/enfos-boon-ui-compile-2026-11-24.log`.

**Owner runtime pending.** Kill two surviving Bosses within one voting window;
verify both choices receive their full interval and one reward each, pause and
resume, change/reconnect the UI, inspect all four locales and VConsole. Tests
prove source/mock behavior, not engine, rendering, input or gameplay acceptance.

## Open leads, not certified defects or completed work

- Follow every Boon/Pact definition into its advertised gameplay effect. Initial
  search found no consumers for several economy Boon IDs outside the registry;
  prove each path before deciding what is missing and implementing it.
- Audit vote timers and queues at terminal match state; this first unit fixes
  overlapping vote identity, not every global post-game callback.
- Reconcile the historical Endless/mode and courier roadmap text with owner
  decisions and active code before implementing a product change.
- Continue system-by-system semantic review. Do not mark an area complete merely
  because its baseline validators or legacy audit passed.

## A002 — P1: four selected economy Boons had no gameplay integration

Full call-flow search confirmed that `prosperity`, `boss_dividend`,
`tome_knowledge` and `merchants_favor` were registry/history/tooltip values with
no consumer in Rewards, EconomyManager or AscendedShop. This confirms a known
legacy audit lead against current source, rather than counting the old report
as completed work. All four locale descriptions agree on their existing effects.

Five new actual-Lua tests failed before repair: missing15%creature Gold per
stack, missing3Boss Lumber per stack, unchanged10%Tome growth instead of5%,
unchanged90%Ascended refund instead of95%, and missing snapshot effect identity.
Evidence: `%TEMP%/enfos-boon-economy-before-2026-11-24.log`.

The existing service boundaries now consume those selected values:

- Prosperity multiplies the authored kill Gold share before existing fractional
  carry. The20%killer share, team eligibility, XP and duplicate/leak protections
  remain in the same paths; conversion/transfer/sale Gold is not creature bounty.
- Boss Dividend adds3Lumber per current stack to later Boss rewards. It preserves
  the existing connected-member eligibility and does not pay retroactively for
  the Boss whose vote grants the Boon.
- Tome Knowledge reads its authored5%growth rate, preserving500base cost,
  per-type purchase counts and2stats. Acquisition refreshes authoritative team
  price net tables immediately; purchase and reconnect use the same price.
- Merchant's Favor raises the existing Gold and Lumber refund to95%for owned
  Ascended items. Existing ownership/removal checks, one-copy policy and native
  normal-item prices remain outside the Boon; the log now records the actual rate.

`GetBonus` centralizes the current definition×stack read and returns baseline0
before Boon initialization, matching actual boot order. The match snapshot now
includes `boonEconomyVersion=boon-economy-2026-11-24-1`, so the local analyzer
cannot merge pre-integration and post-integration scalar-config cohorts.
This implements existing authored values; it is not measured balance tuning.

The four effects and startup/version regression pass, together with all four
existing vote regressions (9tests):
`%TEMP%/enfos-boon-economy-after-2026-11-24.log`. Cases include0..3stacks,
team isolation, fractional carry, one-time kills, leaked units, no conversion
amplification, connected Boss awards, live Tome prices/counts/stats and rejected
foreign/repeated Ascended sales. The new suite is in the top-level check command.
Full `npm run check` passed with exit0 and zero failed checks after integration,
including existing economy/hero regressions, wave pressure and12 native Boss
source audits: `%TEMP%/enfos-all-code-audit-2026-11-24-boon-economy.log`.

MCP confirms server `CDOTA_PlayerResource:ModifyGold` takes integer Gold and
`CCustomNetTableManager:SetTableValue` is server-owned. The official Valve
ModifyGold page was attempted2026-11-24 and returned403. Reference-only search
for `bonus_gold` found native item/stat identifiers in Pathfinders2208582400
and Boss Survival Adventure1571786267; neither supplied this implementation and
no third-party code/assets were imported. No new native ability or resource API
is required. Four-language descriptions already state the implemented values.

Owner Dota/actual Gold filtering, item refunds, dynamic prices and reconnect
acceptance remain pending. Other Boons/Pacts remain incomplete until each is
traced and implemented; these four source integrations do not certify all27.

### Efficient Exchange: owner decision for the next unit

Simply applying its authored bonus to ordinary Lumber would enable
1000Gold→13Lumber→1170Gold at3stacks (2stacks also profit). The owner explicitly
chose Ascended-only bonus Lumber rather than reducing percentages. Implement
separate authoritative restricted balance, conversion/transfer exclusion,
purchase provenance and equally restricted sale refunds, plus four-language UI.
Until that coherent unit is tested, Efficient Exchange remains unimplemented;
it must not be enabled through the unsafe ordinary-Lumber path.

## A003 — owner-approved Ascended-only bonus Lumber

The owner answered the explicit currency-design question: bonus Lumber is only
for Ascended purchases. That decision is now implemented in source. It supersedes
the prior A002 paragraph's pending-unit status, not the10%/20%/30%authored bonus.

**Accounting.** EconomyManager keeps a match-local restricted subset of its
existing total balance. `GetLumber` remains total purchasing power for Ascended;
`GetBonusLumber` and `GetConvertibleLumber` expose the two components. Gold→Lumber
grants the base amount normally and its bonus separately. Reverse exchange and
teammate transfers validate only ordinary Lumber; ordinary debits preserve the
protected subset. Only successful Ascended purchase paths explicitly consume
bonus first. No new backend, profile, periodic scan or unit collection is added.

**Provenance/refunds.** A purchased item records how much restricted Lumber funded
it on that server item entity. Sellback applies the current90%/95%rate to its
restricted component, keeping that refund restricted even if the item has changed
owners. The remainder is ordinary refund. Thus an entirely bonus-funded purchase
cannot mint ordinary Lumber through sale. Consumed Blessing accepts restricted
funding after its permanent grant succeeds; it supplies no resellable item.
Rejected replacement/grant leaves both balances unspent. The sale marks its
resolution and confirms removal before paying; a rejected removal can retry but
does not pay a refund or resolve twice.

**Authoritative UI.** Economy net tables publish total, bonus and ordinary
balances plus server-calculated conversion quotes. The existing panel identifies
the bonus as Ascended-only, displays exchangeable/transferable Lumber and marks
bonus conversion output. Quotes refresh as soon as Efficient Exchange is selected;
preexisting ordinary Lumber is not retroactively reclassified. EN/TR/RU/zh-CN
tokens and all12 generated localization mirrors describe the restriction,
including sale refunds. HUD recreation reads the same server values. Snapshot
`boonEconomyVersion` advances to `boon-economy-2026-11-24-2`.

**Before/after proof.** Seven initial acceptance tests failed before implementation:
`%TEMP%/enfos-bonus-lumber-before-2026-11-24.log`. Final focused validation passes
19tests across bonus Lumber, four other economy Boons and vote sessions:
`%TEMP%/enfos-bonus-lumber-after-2026-11-24.log`. The new suite covers0..3stacks,
ten repeated1000Gold→Lumber→Gold cycles with no Gold creation, blocked bonus
transfers/conversion, ordinary debit protection, mixed/bonus-first funding,
failed replacement and permanent-grant paths, sale rejection/retry, item owner
changes, duplicate sales, all-bonus refunds, both refund rates, live conversion
quotes, fresh HUD state and matching locale placeholders. An additional426
actual-Lua purchase/sale cases exercise every funding split at55/70/85Lumber
under90%/95%refunds: refunded ordinary Lumber never exceeds ordinary funding,
and restricted+ordinary refund equals the paid total refund.

Full `npm run check` passed with exit0/zero failed checks after the final gameplay
and test changes, including all existing hero, economy, wave-pressure and native
Boss source checks:
`%TEMP%/enfos-all-code-audit-2026-11-24-bonus-lumber.log`. Source2 validates the
changed economy layout/script/style with zero failed resources (the layout
compiled; the subsequent individual JS/CSS checks found current matching
compiled fingerprints). Logs:
`%TEMP%/enfos-bonus-lumber-ui-compile-2026-11-24.log`,
`%TEMP%/enfos-bonus-lumber-js-compile-2026-11-24.log`,
`%TEMP%/enfos-bonus-lumber-css-compile-2026-11-24.log`. The compiler's generic
`Leaked KeyValues blocks:164` shutdown diagnostic remains separate from resource
success. MCP confirms server `CDOTA_BaseNPC:RemoveItem` deletes the item;
provenance is read before deletion and not queried from an invalid item afterward.
Existing matched currency APIs and A002 research apply; no third-party code or
asset was imported.

**Owner runtime pending.** Use a fresh match/full restart for the new server state
and UI fields. Verify quotes, restricted balances, buy/sell/Blessing, dropped or
transferred items, death/reconnect, all languages and VConsole. Lua fixtures and
resource compilation do not certify engine item-field lifetime or rendered input.
The five economy Boons and existing Emergency Seal are now integrated; remaining
combat/utility/Spellbringer/Pact effect paths and vote post-game cleanup remain
open. This unit does not establish completion of all27Boon/Pact effects or the
whole-code review. No Workshop publication or remote Git push was performed.

## A004 — P1: Spellbringer budget Boons/Pact were not applied

Direct reading of the service's registration, normalization, tick, synchronization,
validation, charge/refund and HUD paths confirmed that Mana Spring, Deep
Reservoir, Efficient Invocation and Arcane Pact were not consumed. All four
locales agree with the current registry:1regen/stack,40max mana/stack,10flat cost
reduction/stack, and Pact4regen with50max-mana penalty. Previous normalization
ran only when a state was first registered, so later connection changes could
leave stale ratios. The pre-mutation contract/classification is in the existing
[Spellbringer review](SPELLBRINGER_REVIEW_2026-10-02.md).

The actual-Lua/JS regression suite failed all6cases before implementation:
`%TEMP%/enfos-spellbringer-boons-before-2026-11-24.log`. Source repair now:

- Refreshes selected team mana cap, regen and discount immediately, with future
  registrations deriving the same values. Cap increases do not refill current
  mana; penalties clamp it. Repeat refresh/reconnect does not compound bonuses
  or recreate current mana/cooldowns.
- Adds regen bonuses to the existing base before the existing connected-team
  ratio, updating the ratio in the existing0.5s thinker. This scans the bounded
  player slots, not world units. Pause and terminal-state tick guards remain.
- Uses one server effective-cost query for validation, charge and per-player
  net-table costs. Failed execution refunds the amount actually paid even when
  a new discount is selected during the handler. Cooldown and target rules remain.
- Makes HUD buttons, targeting checks and tooltip cost use the same player cost,
  including zero-cost Reveal at3stacks. Shared definitions/global metadata remain
  unchanged. Arcane Pact's benefit and penalty are integrated together.
- Adds `boonSpellbringerVersion=spellbringer-boons-2026-11-24-1` to the match
  snapshot, keeping new effect cohorts distinct without loading the effect
  service from the pure snapshot module.

The6focused tests pass: all0..3ranks, existing/late/opposing players, immutable
base costs for all8spells, zero-cost Reveal, paid-cost refund across discount
change, both Pact sides combined with Spring/Reservoir, connection changes,
unchanged mana/cooldowns on refresh, pause/post-game tick guards and HUD targeting/
tooltip behavior. Log: `%TEMP%/enfos-spellbringer-boons-after-2026-11-24.log`.
The new suite is part of the top-level checks.

Full `npm run check` passed with exit0/zero failures after final source and test
changes: `%TEMP%/enfos-all-code-audit-2026-11-24-spellbringer-boons.log`.
Only the changed Panorama JS was compiled:1compiled,0failed, with the generic
`Leaked KeyValues blocks:164` shutdown diagnostic recorded separately:
`%TEMP%/enfos-spellbringer-boons-ui-compile-2026-11-24.log`.

Installed Dota is now6993 / SourceRevision11269454 / Nov23, superseding the6989
build used by earlier hero snapshots. `verify_models.mjs` passes against6993 for
all303ability icons and318literal runtime resources:
`%TEMP%/enfos-build6993-resource-audit-2026-11-24.log`. This is existence evidence,
not native behavior revalidation of56heroes. Contextual native/item compatibility
review at the new build remains open.
MCP confirms `IsGamePaused` is a server bool API; the current
[ModDota server API](https://docs.moddota.com/lua_server/) was consulted. Library
`mana_regen` search returned Pathfinders KV identifiers, not a reusable independent
mana service. No external code/assets or new native ability API was imported.

Owner Dota acceptance remains pending: acquire each Boon/Pact and inspect the
separate mana bar, costs/tooltips, failed effects, pause, disconnection/reconnect
and VConsole. All eight original spell effects, native resources and summon
counts are preserved. This unit does not certify the remaining Spellbringer
effects or all27Boon/Pact implementations. Boon terminal cleanup is a separate
open lifecycle defect, not solved by the service's tick guard.

### Reinforcement Mastery count conflict

Current spell and main constraint specify5allies, while the Mastery definition
and all four locale descriptions say+2 (the older design list says+1). The source
still summons5; the owner was asked to choose5baseline/7with Mastery or retain5
and define a different Boon effect. No count change is made without that answer.

## A005 — P2: late Boon callbacks mutate a terminal match

The A001 queue fix preserved earned votes during play, but the existing vote
timer and mutation entry points did not check terminal match state. Advancing
the actual Lua module to POST_GAME and firing its timer still granted a Boon
and could open a queued vote. LifeCore's zero-Life result could precede the
native phase change, so a phase-only test would miss another terminal window.
Six initial tests failed before repair:
`%TEMP%/enfos-boon-lifecycle-before-2026-11-24.log`.

Existing BoonManager now has one idempotent `EndMatch` boundary. LifeCore calls
it on its authoritative terminal result, before the winner transition. The
existing game-state listener calls it for native/external POST_GAME transitions.
Timer callbacks and all Boon mutation entry points independently observe the
native terminal phase, covering callback ordering before that listener runs.
Cleanup clears both active sessions and both queues while preserving earned
stacks/history. Old timer callbacks returnnil and cannot open another vote;
there is no guessed native timer-cancellation API or new polling system.

Both authoritative sessions are closed before optional UI writes. Individual
net-table failures are caught only at this terminal publication boundary, so
they cannot block LifeCore's winner or retain queued gameplay work. A partially
initialized Boon service is safe to end. The wave scheduler's `VICTORY` marker
alone is deliberately not treated as a native terminal result: the earned
wave60vote still resolves while the match remains active.

Eight focused lifecycle tests pass, plus the four vote and six mana tests
(18combined): `%TEMP%/enfos-boon-lifecycle-after-2026-11-24.log`. They cover
POST_GAME callback ordering, all late mutation entry points, immediate zero-Life
termination before native phase change, the real game-state handler, failed UI
transport without winner interruption, preserved prior history, the final Boss
vote and incomplete optional initialization.
Final full `npm run check` passes with exit0/zero failures:
`%TEMP%/enfos-all-code-audit-2026-11-24-boon-lifecycle.log`. MCP confirms
`CDOTAGameRules:State_Get` returns `DOTA_GameState`; existing A001/A004 callback
and state API evidence is reused. No external code/assets or new native API was
introduced. There are no visible strings, modifier or resource changes here.

Owner Dota acceptance remains pending: eliminate a team during a vote with
another vote queued, inspect UI closure, winner and VConsole, and confirm no
late payout after native POST_GAME. This closes the previously recorded Boon
terminal-cleanup source defect, not all match-end/mode decisions or the whole
codebase audit. No Workshop publication or remote Git push was performed.

## A006 — P1: counting dead hostiles discards unresolved kill rewards

**Cause/impact.** `GetActiveCreepCount` previously removed every nonliving handle
from the authoritative registry. `OnEntityKilled` authorizes Gold/XP and Boss
Lumber/votes through that same registry, then calls `OnCreepRemoved`, whose HUD
sync counts both teams. If another registered unit is already dead before its
own death callback, the first callback's HUD update deletes its authorization.
The later callback records a death but skips its rewards. This affects surviving
enemies from earlier waves and opposing teams as well as same-wave enemies.
At wave60, zero living hostiles also let the first callback finalize the report
before the other deaths were recorded, leaving misleading alive/outcome totals.

**Reproduction.** Four actual-module tests failed before repair:
`%TEMP%/enfos-wave-deaths-before-2026-11-24.log`. They explicitly arrange two
dead-but-valid handles before delivering the callbacks. Ordinary kills lose the
second100Gold plus killer bonus and20XP; simultaneous opposing Bosses lose one
team's rewards; the final report closes with a pending death. This is deterministic
source/callback-order evidence, not proof of a particular native AoE event order.
The native ordering and incidence still require owner Dota reproduction.

**Repair.** Counts still include living hostiles only and discard null handles,
but retain valid dead registrations until the existing death/leak removal path
resolves them. No extra thinker, world scan, grace period or alternate reward
service was added. Final report completion also waits for both registration maps
to drain after counts prune invalid handles. Reward formulas, team eligibility,
scheduled deadlines, Life penalties, Boss kits and Boon contents are unchanged.

The new `tools/tests/wave_death_rewards.test.mjs` suite covers HUD counts with
living/dead/null handles, overlapping-wave Gold/XP payouts, both teams' Boss
Lumber/vote callbacks and Boss retirement, repeated death notifications without
duplicate rewards, and final-wave report outcomes. It invokes the production
WaveManager, Rewards and MatchReport; only native boundaries and Boss reward/vote
side effects are mocked. All4new tests and4existing report/control tests pass:
`%TEMP%/enfos-wave-deaths-after-2026-11-24.log`. The suite is in top-level checks.
Final full `npm run check` passes with exit0/zero failures:
`%TEMP%/enfos-all-code-audit-2026-11-24-wave-deaths.log`. No Panorama, localization,
native ability, modifier or asset changes require a new resource compilation.

**Research.** Installed MCP API confirms server `CDOTA_BaseNPC:IsAlive():bool`;
it describes life state, not completion of our event handler. The current
[ModDota server API](https://docs.moddota.com/lua_server/) was consulted2026-11-24.
Valve's built-in engine events page returned403. Reference-library search found
Pathfinders' `entity_killed` subscriptions (addon and unit AI), but did not establish
a native simultaneous-death dispatch guarantee. No external source/assets were
copied and no unsupported engine cancellation/reordering API was introduced.

**Owner runtime pending.** Kill a group with one AoE attack, include an older-wave
survivor and two close Boss deaths, then inspect shared Gold/XP, Boss Lumber,
votes, remaining counts and VConsole. Repeat on wave60 and compare report outcomes
against actual deaths. Fresh installed build6993 acceptance is required. This
source repair does not certify spawn-failure recovery, externally removed/null
entities' telemetry, reincarnation or every remaining wave/Life lifecycle path.

## A007 — P1: failed creation or Boss setup silently consumes scheduled units

**Cause/impact.** `SpawnNextBatch` removed a batch before attempting its units
and ignored `SpawnCreepEntity`'s returned handle. Native creation returningnil/
null, or Boss prepare/register rejecting the entity, consumed that unit's only
delivery attempt. The final batch still emitted `SpawningFinished`, leaving the
authored spawn count short; an absent Boss could become an empty cleared wave.
A transient failure and a permanent invalid native kit were indistinguishable
from successful delivery to the scheduler. The existing deadline could then
discard the remaining scheduled work as well.

Five actual-Lua tests failed before repair, each for the intended source defect:
`%TEMP%/enfos-spawn-recovery-before-2026-11-24.log`. They inject native creation
failure, a partially delivered batch, deadline expiry and the two existing Boss
rejection boundaries. This is controlled source/fault evidence, not a claim that
these faults have been observed at a specific incidence in installed Dota6993.

**Repair.** The existing batch now owns a finite descriptor list and next-spawn
cursor. Only that batch is materialized, with frozen team/player/lane/Boss reward
inputs. A successful handle advances the cursor; failure retains it and the
batch. The existing0.5s thinker retries from the failed position, retaining the
combat deadline until delivery recovers. Pause and native/Life terminal guards
run before retry. Previously created units remain active normally, including
their combat/leaks; there is no population cap, Life charge or forced cleanup.
Failed Boss entities are still killed/removed with respawns disabled before
retry, and do not enter active/reward/report registration. Boss kits themselves
are KEEP; no abilities, modifiers, native training or resources were changed.

The queue does not grow while blocked and successful units are not replayed,
including a Boss already delivered to the other team. `SpawningFinished` is sent
only after the last successful delivery. Recovery state resets at match/wave
initialization. Each interrupted retry also publishes its successfully delivered
units to the existing HUD state; a second failure cannot leave stale counts.
Logging identifies wave/team/lane/unit/failure stage initially,
then reports a persistent block every30game-time seconds and recovery once;
underlying native kit diagnostics retain their own logging. A permanent error
remains blocked until its actual cause is resolved: it is not silently skipped
or converted into an automatic result. This is an exceptional spawn-failure
wait, consistent with the existing resource gate, not a living-enemy clear gate.
`waveSpawnVersion=wave-spawn-delivery-2026-11-24-1` distinguishes new snapshots.

Existing runtime/resource/report fixtures previously returnednil even when
simulating a successful spawn. They now return a truthy handle placeholder;
their original count, resource-gate and report assertions remain. The new
`tools/tests/wave_spawn_recovery.test.mjs` is part of top-level checks. Its8tests
pass: real creation/report/AI entry paths, partial native batches, Boss rejection
cleanup/recovery, opposing-team Boss preservation, pause/post-game, reset,
bounded retained descriptors and logging, frozen lanes/player counts, plus120
late-failure cases across all60waves at1v1/5v5. Final focused log:
`%TEMP%/enfos-spawn-recovery-matrix-2026-11-24.log`. The earlier combined14tests
also pass: `%TEMP%/enfos-spawn-recovery-after-2026-11-24.log`.
Final full checks pass with exit0/zero failures after all runtime and test edits,
including repeated-interruption HUD assertions and the120-case matrix:
`%TEMP%/enfos-all-code-audit-2026-11-24-spawn-recovery-final.log`.
There are no UI/localization/asset changes.

**Research and remaining gates.** Installed MCP confirms server
`CreateUnitByName`'s current arguments and handle result; it cautions about mass
synchronous creation. Existing batches and the one failed position remain
bounded; no global unit scan, new thinker or simultaneous retry job was added.
The current [ModDota API](https://docs.moddota.com/lua_server/) was consulted;
Valve's CreateUnitByName page returned403. Reference-library `spawn retry`
search found no matching implementation; no external code/assets were copied.
Owner Dota fault/recovery and VConsole acceptance remain pending, particularly
native Boss allocation/removal, any death-event side effects of rejected heroes,
pause/reconnect presentation and retry cost under crowded lanes. The source
tests do not certify these engine behaviors or every remaining lifecycle path.

## A008 — P1: hero selection publishes success before native acknowledgement

**Cause/impact.** `OnLockInHero` wrote the permanent player/team pick maps before
checking for a player controller or invoking `SetSelectedHero`. A missing
controller/method still broadcast a confirmed pick; a thrown native call left
the internal lock in place. A void call that did nothing was indistinguishable
from actual native selection. The UI correctly trusted the server snapshot, so
its existing retry path could not recover from that fake acknowledgement.
Native/autopick selections had no observation path into those maps. Two linked
lifetime defects compounded this: automatic setup expiry stopped the existing
thinker before selection, and repeated `Init` reset the listener guard, creating
another set of input listeners.

**Evidence.** Seven of8initial tests failed before source repair (the56-hero
immediate-selection case already passed):
`%TEMP%/enfos-selection-ack-before-2026-11-24.log`. They cover missing/throwing
controllers, delayed native state, stale reservations, reentrant requests,
unobserved native choices, automatic countdown termination and repeated Init.
This is production-module mock evidence, not a native Dota selection POC.

**Repair.** The existing setup service now separates pending requests from
confirmed picks. Only roster names observed through native
`GetSelectedHeroName` become published picks; no hero entity is required during
selection. A request reserves its team/hero before the void setter call, covering
synchronous native events and reentrant competing requests. Missing controllers
or methods and raised calls cannot create a fake lock. Pending reservations
expire after2server-time seconds, matching the existing client retry interval;
team/phase changes also release them. Native acceptance observed before a setter
subsequently raises still wins, because the query is authoritative.

The existing1s setup thinker and one native `dota_player_pick_hero` listener
reconcile observed names, including timeout/native choices, and rebuild team
availability. Event payload identity/names are not trusted as confirmation.
Temporary empty native queries retain previously confirmed picks. Automatic
setup expiry keeps the thinker alive and the next phase receives a final
snapshot before it stops. Listener registration persists across state
reinitialization; new state rebuilds from native names. There is no replacement
hero, extra thinker, profile, level/point/item mutation, new UI text or resource.
Existing roster, host/team guards and the client pending/retry protocol remain.

`tools/tests/hero_selection_ack.test.mjs` adds9tests, including all56names,
delayed native event/query confirmation, missing/throwing calls, accepted-then-
throwing calls, reentrancy, opposing-team availability, expiry/late native state,
autopick/reconnect, automatic phase snapshots and listener deduplication. The
first8new plus8existing UI tests pass (16combined):
`%TEMP%/enfos-selection-ack-after-2026-11-24.log`; the additional accepted-then-
error case is included in top-level checks. Legacy fixtures now simulate an
actual native selected-name mutation instead of a no-op setter. Their team
query also keeps other players' teams stable when testing an opposing pick.
The46Lua behavior and23audit tests pass in their focused logs:
`%TEMP%/enfos-selection-legacy-run-2026-11-24.log` and
`%TEMP%/enfos-selection-legacy-audit-2026-11-24.log`.
Final full `npm run check` passes with exit0/zero failed checks, including all9
new tests: `%TEMP%/enfos-all-code-audit-2026-11-24-selection-ack.log`.
No Panorama/resource compilation is required for these server/test changes.

**Research.** Current MCP API confirms `CDOTAPlayerController:SetSelectedHero`
returnsnil, `CDOTA_PlayerResource:GetSelectedHeroName` returnsstring,
`GetSelectedHeroEntity` may benil, `Time()` returnsserver time, and
`GetStateTransitionTime` reports remaining transition time. Installed build6993
`resource/game.gameevents` contains `dota_player_pick_hero`; the implementation
does not assume its `player` field is a PlayerID. The current
[ModDota API](https://docs.moddota.com/lua_server/) was consulted; the Valve setter
page was inaccessible. Reference-library searches for `SetSelectedHero` and
`dota_player_pick_hero` found no matches. No external code or assets were copied.

**Owner runtime pending.** Verify1–5players per team, host/manual and automatic
start, engine acknowledgement latency, rejected selections, reconnect and native
timeout picks while inspecting VConsole. The2s reservation is a bounded retry
policy, not a proof that native acknowledgement always arrives before expiry.
Late or external native duplicate picks require engine arbitration verification;
this repair preserves guards on custom requests and reports observed native
state rather than silently replacing an already selected hero. Native names
outside the approved roster are not confirmed. These remaining gates prevent
claiming global native selection/duplicate/reconnect acceptance from mocks alone.

## A009 — P1: failed Ascended rollback leaves the base item untracked

**Cause/impact.** Ordinary Ascended upgrades detached the base before adding the
replacement. A refused/throwing replacement ran an unguarded `AddItem(base)`
rollback and returnedfailure without checking ownership. If that rollback also
failed, the source item was no longer in inventory or retained by a recovery
record. A thrown rollback escaped the handler. Existing rollback tests covered
only a base-specific successful re-add; the restricted-Lumber test's broader
`rejectAdd` fixture checked balances and manually restored its base for retry,
so it did not detect the missing item. A refused `TakeItem` also went unchecked.

Five of6initial tests failed before source repair (same-base reentry was already
rejected by the existing missing-base check):
`%TEMP%/enfos-ascended-recovery-before-2026-11-24.log`. This is deterministic
production-module fault injection, not a measured native fault incidence.

**Repair.** The existing shop records the exact base handle, original hero/slot
and staged replacement before native detachment. It verifies that `TakeItem`
actually detached the base. Native detach/add/slot/state-copy failures enter the
same rollback path. That path retires the replacement before re-adding the exact
original; it observes actual ownership even when a native add accepts then
raises. A refused/throwing cleanup or restore retains the record instead of
forgetting an item. No new item is created during recovery, and successful
rollback does not charge ordinary or restricted Lumber.

The existing game-mode player loop invokes recovery, with at most one native
retry per server-time second per pending player, pause/death/post-game guards
and no new thinker/global unit scan. A record reserves that player's upgrade
path while delivery/recovery is active, including another base/upgrade attempting
reentry. It holds at most one original/replacement pair per valid player. A full
inventory waits for capacity; a temporarily occupied original slot is swapped
without deleting its occupant. Restored ownership is verified and the record
clears once. An already externally returned original can be recognized without
waiting another interval. Reinitializing the service preserves pending records.
Recovery cannot inject the item into a different selected hero. Rollback logs
identify the failing stage and native error; unresolved recovery logs retain an
error detail instead of swallowing the caught exception. A persistent block logs
once and a later successful restore logs its actual slot.

Normal successful upgrades still consume the base, copy its current cooldown
and primary/secondary charges, debit bonus Lumber first, and attach A003 refund
provenance. No item stats, native classes, prices, catalog entries, Blessing
modifiers, sellback rules, heroes/skills, resources or visible strings changed.
The existing stash auto-delivery may move the restored item after recovery,
under its normal policy; exact-slot recovery is not a permanent stash lock.

The new `tools/tests/ascended_recovery.test.mjs` suite has11tests: refused and
throwing rollback, accepted-then-throwing add, refused detach, retained state on
Init, original slot/charges/cooldown, repeated ticks, pause/death/post-game,
wrong selected hero, cleanup failure, same/different-base reentry, full inventory
and450cases covering all30ordinary upgrades in all15slots. These tests invoke
actual Shop and, for tick recovery, actual `EnfosSametC:OnThink`; native boundaries
are mocked. Combined with the existing restricted-currency/economy tests,
26tests pass: `%TEMP%/enfos-ascended-recovery-after-2026-11-24.log`.
The restricted-currency fixture now supplies the existing server time/phase
APIs needed by deferred recovery. It continues to assert its original balances,
426funding/refund combinations and no bonus laundering. The new suite is in
top-level checks. Final full `npm run check` passes with exit0/zero failures after
all runtime/test edits, including the full-inventory case, pending POST_GAME
assertion and failure-stage diagnostics:
`%TEMP%/enfos-all-code-audit-2026-11-24-ascended-recovery-final.log`.
No resource compilation is needed for server/test changes.

**Research and remaining gates.** Current MCP confirms `TakeItem` removes and
returns the passed handle, and `AddItem` accepts/returns an item. The existing
native `Time`/pause APIs are reused from A004/A008. Valve's TakeItem page
returned403; the current [ModDota API](https://docs.moddota.com/lua_server/) was
consulted. Reference-library `TakeItem` search found no matches. No external
code/assets or speculative item recreation/world-drop API was imported.

Owner Dota/VConsole acceptance remains pending: rejected insertion/restoration,
native handle lifetime, charged items (Locket/Bearing), cooldown-bearing items,
full inventory/stash, death/reconnect and retry performance. An original handle
destroyed externally or the original hero permanently replaced cannot be safely
recreated here; its unresolved record remains visible in logs and blocks another
upgrade pending diagnosis. Native item recipe/slot/cleanup behavior is not
certified by mocks. Blessing consumption, later commit/transport exceptions and
broader native shop/ownership policy remain separate audit work, not completed
by this ordinary-replacement repair. Contributor Lich files remain untouched.

## A010 — P1: unchecked Blessing consumption retains the item or loses its payment boundary

Pre-change classification: KEEP both existing consumed-modifier effects,
native Scepter/Blessing routing, +10attributes/+175HP/+175mana,40Lumber price,
sounds/particles and every hero skill. Repair only the shared grant/consume
transaction and failed-grant cleanup. Neither current entry point checks
`RemoveItem` ownership after granting permanent state. Shared guidelines/reference
and Sven/Luna/Necrophos dossiers were read contextually; these three are source
pilots for unchanged custom/native/expansion Scepter recognition, not individual
hero rollout or runtime acceptance. No Lich WIP or ability/KV/precache edits.
Installed6993 native item entries confirm Scepter's10/175/175base values;
native Blessing remains passive in the shipped entry. Project consumed flags
and Enfos retained-stat policy are preserved, not inferred from that native KV.
This is a shared acquisition/lifecycle repair, not a new ability classification
or rollout of the three pilot kits. All prior per-skill classifications remain.

**Cause/impact.** The Shop granted both permanent modifiers, called the void
`RemoveItem` without observing its result, then charged40Lumber and reported
success. A refused call retained Scepter and the new permanent state together.
A thrown call before deletion retained effects without payment; a throw after
deletion skipped payment despite consumed Scepter. The item callback separately
granted effects, played feedback/updated upgrades, and removed itself last,
also without verifying consumption. It would destroy another consumable when
permanent state was already present. Existing tests covered rejected modifier
grant, not rejected consumption after a successful grant.

Seven of9initial production-module tests failed before repair (normal three-
pilot recognition and rejected-modifier grant were already passing):
`%TEMP%/enfos-blessing-consumption-before-2026-11-24.log`. These are explicit
native-boundary fault injections and event/reentry arrangements, not evidence
that these native failures have occurred in a real match.

**Repair.** Both paths now call the existing Aghanim service's shared
`ConsumeBlessing`. It accepts only an owned Scepter/Ascended Blessing handle,
rejects already-consumed state, and reserves the hero before installing the
existing flags. Only after a successful grant does it call native removal.
Observed loss of ownership commits the consume, including a native error raised
after removal; retained ownership rolls back only this attempt's fresh flags.
Failure leaves the original item/funding untouched and sends no success feedback.
The Shop debits normal/restricted Lumber only after committed consumption; the
item callback does not add a second Shop charge. Reentry cannot consume/pay twice.

If removal of a newly granted modifier is refused or raises, the hero retains a
bounded rollback record. Other Ascended transactions wait, and the existing
one-second Aghanim thinker retries cleanup before normal upgrade reconciliation.
Its existing loop now observes pause and returnsnil at native POST_GAME. Dead
heroes wait until the existing alive loop resumes. Prior permanent state is
never removed: either known consumed flag rejects a duplicate before any grant.
There is no new timer, global entity scan, recreated item or account state.
Persistent native rollback refusal remains explicitly pending with one error
log, rather than pretending all effects disappeared. Ordinary-replacement A009
recovery and its charge/refund provenance remain separate and preserved.

`tools/tests/blessing_consumption.test.mjs` adds12tests: both consumption routes,
refused/throwing calls before and after removal, duplicate state, reentry,
pending modifier cleanup, other-upgrade reservation, ownership/item-kind checks,
pause/death/post-game, the3source pilots and30refusal/retry cases covering both
routes in all15owned slots. Together with restricted currency and original-item
recovery,33tests pass:
`%TEMP%/enfos-blessing-consumption-after-2026-11-24.log`. The suite is part of
top-level checks. Pilot recognition/role routing is a source proof only; the
fixture does not execute each hero's C++ Scepter effect or certify its skill kit.
Final full `npm run check` passes with exit0/zero failures after final runtime
and test edits: `%TEMP%/enfos-all-code-audit-2026-11-24-blessing-consumption.log`.
Pilot dossier notes preserve all prior classifications and owner/runtime statuses.
No new assets, KV or UI source require resource compilation.

**Research.** MCP confirms `CDOTA_BaseNPC:RemoveItem` returnsnil and documents
removal/deletion, so no boolean return value was invented. The two native item
entries were read from installed6993 / SourceRevision11269454 with MCP's native
entry reader; Scepter reports4200Gold and10/175/175base stats, native Blessing
reports5800Gold and PASSIVE behavior. No normal native item or price is changed.
The existing project consumed-modifier definitions and retained-stat policy are
the authority for Enfos's custom purchase, not a guess from that passive KV.
Valve's RemoveItem page returned403; the current
[ModDota API](https://docs.moddota.com/lua_server/) was consulted. Reference-library
`ultimate_scepter_consumed` search found no matches. No external code/assets were
copied, and existing particles/sounds/links are unchanged.

**Owner Dota pending.** Confirm synchronous native removal/deletion semantics,
grant/rollback modifier lifetime and retained native Scepter state on Sven,
Luna and Necrophos; inspect damaged HP/mana, rejected/late calls, death, pause,
reconnect and VConsole, then continue individual hero acceptance. Native event
side effects and ability/VFX/SFX behavior cannot be established from mocks.
An unresolved native cleanup can retain effects until the API recovers; the
record/log and blocked new transactions explicitly expose this condition.
No runtime acceptance or whole-code completion is claimed.

**Separate tooling lead.** Strict project `parseKV` rejects the current native
`scripts/npc/items.txt` for duplicate `ItemPurchasable`. The Ascended generator
calls that same parser on native data, whereas MCP's native entry reader succeeds.
Keep local-project duplicate validation strict; inspect native-reader compatibility
in the tooling pass rather than silently weakening project validation or changing
all generated items during this transaction repair.

## A011 — P1: strict whole-file native parsing blocks item generation and recipe audit

**Cause/evidence.** Both `generate_ascended_native.mjs` and
`audit_native_recipes.mjs` passed the entire installed `scripts/npc/items.txt`
into the project's strict authored-KV parser. Installed6993 contains repeated
`ItemPurchasable` in an unrelated native definition. That parser correctly
rejects project duplicates but incorrectly served as the native whole-file
reader. The actual installed-file read reproduced:
`installed6993/scripts/npc/items.txt: duplicate key ItemPurchasable`.
Log: `%TEMP%/enfos-native-item-reader-before-2026-11-24.log`.
The initial new-module test import also failed before the reader existed; that
is not counted as6independent reproduced runtime defects. All parser call sites
were searched: existing hero readers already isolate selected native subtrees/
scalars; they were not blanket-rewritten or treated as certified by this review.

**Repair.** New native entry indexing preserves raw ordered fields and balances
the entire supported document. It permits repeated fields in unrelated blocks
without flattening them. Requested complete definitions and selected direct
fields still go through the unchanged strict parser, so ambiguous selected
values fail instead of choosing first/last. Duplicate direct entry IDs,
malformed syntax, multiple roots and unsupported directives/conditionals also
fail explicitly. Native quoted KV1 is the documented scope, not a general
replacement for the Source2 engine loader. Local project KV parsing is unchanged.

Ascended generation strictly reads only its30required base definitions; recipe
audit indexes component IDs and reads only actual recipe result/requirements/
cost fields. Nested lookalikes and irrelevant repeated costs cannot overwrite
the selected direct data. Both tools now have a read-only `--check` path:
exit0 means outputs match, exit1 with a JSON drift report means regeneration is
needed, and errors remain validation failures. Unknown arguments stop before
native input or output mutation.

The generator previously wrote item KV, Shop costs and snapshot before validating
all four native locale names. It now builds all7outputs in memory and validates
everything before any write, so a missing late Chinese name or ambiguous base
definition leaves all outputs unchanged. This is input-validation staging, not
an atomic filesystem commit if a later disk write fails. Default generation is
still an explicit writing operation. Newly generated snapshots use schema2 with
sourceSHA256 and installed steam.inf build; existing consumers use `items` and
retain compatibility. No production item, Shop, snapshot or locale was regenerated
in this unit. Native +20%derivative policy is retained, not retuned here.

**Verification.** Six native-reader and6isolated command-integration tests,
plus2existing strict-parser tests, pass14total:
`%TEMP%/enfos-native-item-tools-after-2026-11-24.log`. They cover scoped repeated
fields, selected ambiguity, malformed/unsupported grammar, BOM/comments/quoted
braces, nested-field isolation, untouched strict validation, both nonwriting
checks, complete30-item/four-locale generation in an owned temporary fixture,
idempotence, source hash/build provenance, late missing-locale/ambiguous-input
failure without partial writes, and invalid arguments. Fixtures use a minimal
VPK adapter, not the user's runtime output tree; cleanup verifies the resolved
temporary target parent/prefix before removing only that fixture. Top-level
checks include the two new suites without requiring proprietary Dota files.
Final full `npm run check` passes with exit0/zero failures:
`%TEMP%/enfos-all-code-audit-2026-11-24-native-item-tools.log`.
These tool-only changes require no resource compilation or new gameplay engine
acceptance; derived-content drift and the preexisting gameplay gates remain open.

Actual installed6993 reads succeed:566indexed native entries,30strictly parsed
Ascended bases,130recipes/89paid, zero unresolved recipe components and zero
locally overridden native recipe/results. Source SHA256:
`d4923ea8d11f55147140eeda13924ec9deed7bbdc675a0c04c3c6dbf20eaa8be`.
Both actual `--check` runs return1 for existing output drift, not a parse error.
Generation reports all7outputs different (including new snapshot provenance);
the recipe report is also out of date. All8production outputs remain byte-identical
before/after those checks:
`%TEMP%/enfos-native-item-tools-installed-2026-11-24.log`.
This is native-file evidence, not native item behavior/price-balance acceptance.

**Research/remaining gates.** Installed data and MCP's native entry reader were
the primary comparison. Valve's KeyValues page returned403. The public
[Valve Source SDK KeyValues implementation](https://github.com/ValveSoftware/source-sdk-2013/blob/master/src/tier1/KeyValues.cpp)
provides background on named child/peer structure, not proof of Source2 Dota
duplicate-resolution semantics; the new reader deliberately does not infer those.
Reference-library `KeyValues` search returned entity spawn callbacks, not a
reusable parser. No external code or assets were copied. Review the detected
native cost/field/tooltip drift before regenerating runtime derivatives, and
retain owner Dota/normal shop/Ascended behavior gates. Remaining tooling and
release-package review is not completed by these two repaired consumers.

## A012 — P2: Ascended derivatives retain obsolete native fields, prices and tooltips

Before mutation, an isolated generation preview compared all30current
derivatives against installed6993/source hash recorded in A011.19definitions
differ and6underlying costs changed. Classification: retain the existing TUNE
policy (native BaseClass/behavior plus20%positive flat stats), with no new custom
mechanics, price estimation or new hero/ability implementation. Native Butterfly,
Crimson Guard and Skadi are representative passive/active/debuff data pilots;
all30definitions receive direct source-field comparison. This is native data
alignment under the documented interim policy, not final balance acceptance.
Distinct Ascended PvE extensions remain the separate open design/implementation
work already recorded in DECISIONS_OPEN_ITEMS.

The preview also reproduced a generator defect: retired tooltip labels and stale
lower-case aliases survived regeneration. One new command-integration test failed
before repair: `%TEMP%/enfos-native-tooltip-stale-before-2026-11-24.log`.
The generator now retains only currently generated owned tooltip keys, preserving
unrelated authoring and the manual Blessing description. It keeps surviving key
positions and remains byte-idempotent. All15reader/tool/parser tests pass:
`%TEMP%/enfos-native-item-tools-refresh-2026-11-24.log`.
Actual four-language mirror generation also succeeds inside the isolated preview.
The runtime source derivatives have now been refreshed; owner Dota gates stay open.

**Cause/impact.** The stored derivatives and refund catalog predated installed
Valve build6993/SourceRevision11269454. For example, Butterfly still supplied
`bonus_attack_speed_pct` where the installed implementation declares flat
`bonus_attack_speed`; Crimson Guard retained old armor/regen, missing aura and
non-stacking values; Skadi lacked the current target flag and structured slow
values. Six catalog costs were stale, affecting Gold sellback. The generator
also appended current localization without removing its retired keys, allowing
old casing aliases/descriptions to survive. These are source/data defects;
the actual native implementation and client tooltip resolution require Dota.

**Repair/scope.** All30 derivatives were compared with the actual installed
native entries.19 changed definitions and6 changed costs are listed field by
field in [the compatibility record](ASCENDED_NATIVE_COMPATIBILITY_2026-11-24.json).
Native BaseClass, active targeting/shared cooldown and structured value metadata
are preserved. The existing selected-positive-flat20% policy is unchanged.
No native item or recipe is overridden. Blessing and all3Tomes are byte-semantic
unchanged as parsed KV. Shop Lua changes only6 catalog Gold values. Four locale sources and
all12 resource mirrors are refreshed. Three Blessing cards now match their
existing manually authored descriptions; those descriptions are unchanged.
No unrelated hero/Boon/UI tokens or seven protected contributor files changed.

**Verification.** The7 generated production outputs and12 localization mirrors
match the isolated reviewed preview. Actual generator `--check` returns0 with
no drift; recipe `--check` returns0,130recipes/89paid, no missing components or
local native overrides. Both reports use the A011 installed-source SHA256.
Focused tests pass52/52 with zero failures, including interrupted purchases,
Blessing rollback, both refund rates, bonus-Lumber provenance, native reader,
staged generation, tooltip pruning/idempotence and an independent shipped
catalog/snapshot/KV cost-consistency regression:
`%TEMP%/enfos-native-refresh-focused-2026-11-24.log`.
Three old hard-coded Gold-refund test expectations failed after the native
price refresh; they now calculate90%/95% of the actual catalog price, retaining
the exact rate, floor, team isolation and replay assertions. This is test-data
maintenance rather than a second transaction-logic repair.
The first full check caught the dependent `wave-economy.csv` affordability report
as stale. It was regenerated from the actual planner and current native costs:
all300rows retain identical scheduled units, rewards, XP, cumulative modeled
Gold/Lumber and conversion needs; only the final2 base-purchase affordability
columns change. No balance constants or wave definitions changed.
The final full `npm run check` passes with exit0/zero failed checks, including
the regenerated300-scenario affordability report, wave pressure and native Boss
kit audit: `%TEMP%/enfos-all-code-audit-2026-11-24-native-refresh-final.log`.

**Owner/runtime gates.** Source pilots Butterfly/Crimson/Skadi have not been
played in Dota. Verify inventory/native modifier stats, active targeting,
purge/non-stacking, slow/effectiveness, shared cooldown, current four-language
tooltips and VFX/SFX/cleanup after a fresh load. Also check Holy Locket/Bearing
charge preservation, all30 derivatives, both Gold/Lumber refund rates and
bonus-only/mixed-funding refund restriction in the actual shop. Normal native
recipes/shop delivery need an actual purchase test. No Dota launch, Workshop
upload, live promotion or remote push was performed. Distinct per-item PvE
mechanics and broader engine/performance acceptance remain OPEN.

## A013 — P2: a pending Ascended replacement can be refunded before original recovery

**Flow/cause.** Panorama `enfos_sell_ascended_item` and native sell orders
intercepted by `EnfosSametC:OrderFilter` both call `AscendedShop:Sellback`.
`PurchaseUpgrade` retains an original/replacement pair in its existing recovery
journal until delivery/cleanup commits. If AddItem succeeds but a subsequent
swap/state step fails and replacement cleanup also fails, the replacement can
remain in inventory between bounded recovery attempts. Sellback checked current
ownership but not that journal. It could credit Gold/Lumber for the unpaid
replacement, after which recovery restores the unchanged original for free.
The original owner's journal also failed to protect the handle if it moved to
another inventory. A reentrant sale during delivery is the same ownership gap.

A second failure boundary in this same sale path marked the item resolved before
an unprotected native `RemoveItem` call. An exception before removal left the
still-owned item permanently unsellable; an exception after accepted removal
could lose the refund. The existing ownership check was skipped by either throw.

**Reproduction/research.** Three actual-project-Lua fault-injection tests failed
before source changes (10pass/3fail): uncommitted delivery sale, visible failed-
rollback replacement sale and removal exception/retry. Log:
`%TEMP%/enfos-ascended-sale-reservation-before-2026-11-24.log`.
Installed MCP API declares `RemoveItem` void and removing/deleting the item,
`TakeItem` retaining/returning the handle, and `GetItemInSlot` returning the
owned handle or nil. `UTIL_Remove` is also void. `IsMarkedForDeletion` was not
found in the queried API; the fix adds no guessed deletion predicate. Valve's
[UTIL_Remove page](https://developer.valvesoftware.com/wiki/Dota_2_Workshop_Tools/Scripting/API/Global.UTIL_Remove)
returned403. Reference-library `:Sellback(` and `IsMarkedForDeletion` searches
found no matches; no external code/assets imported. Injected engine failures
establish the source control-flow defect, not their frequency in real Dota.

**Repair.** Sellback rejects either exact handle reserved by any existing
pending pair, including another player's pair. This bounded per-request scan
uses the existing one-pair-per-player journal; no new service, thinker or global
per-frame scan. Unrelated committed items remain sellable. Native removal now
runs under `pcall`, followed by the existing15-slot ownership observation even
when the call raises. If retained, the sale marker is released and nothing is
credited; if removed, its one refund completes and cannot replay. Native return
values are not treated as a success boolean. Warning logs identify the item,
player slot, retained state and native failure. Rates, costs and bonus-Lumber
provenance remain unchanged; no new user-visible strings/resources.

**Verification.** The focused four suites pass41/41 with zero failures:
`%TEMP%/enfos-ascended-sale-reservation-after-2026-11-24.log`.
The new cases cover delivery/commit followed by legitimate sale, pending rollback
ownership across the original player/teammate/opponent, exact original recovery
without currency creation, and exceptions before/after removal with one restricted
refund. Existing450all-item/all-slot original-recovery cases, Blessing cleanup,
both refund rates and bonus-currency laundering tests still pass.
Full `npm run check` also passes with exit0/zero failed checks, including wave
pressure and native Boss preparation/resource gates (mock engine):
`%TEMP%/enfos-all-code-audit-2026-11-24-sale-reservation.log`.

**Pending owner runtime.** Confirm real native order interception and custom
sell UI, normal committed sale, rejected/deferred cleanup, exact original restore
and no payout for a still-pending replacement; inspect VConsole. A mocked error
after accepted native removal does not certify engine deletion timing. Remaining
commit-time original deletion/payment failure paths, native drop/cast behavior
while cleanup is pending, pause/post-game and broader normal-shop lifecycle are
still audit work. This closes neither the whole shop nor all-code audit.

## A014 — P2: economy and Ascended requests mutate paused or ended matches

**Flow/cause.** Five EconomyManager request services and Ascended upgrade/sale
services validated amounts, ownership or currency but not pause/terminal state.
Their seven custom-event listeners remain registered after match end. The native
Ascended sell-order interceptor also calls the same sale service. Thus late UI
requests can change Gold/Lumber, Tome stats/counts, inventory and economy tables
after the result is finalized, or execute immediately during pause. LifeCore
ends BoonManager before the native game phase advances, so a POST_GAME-only
check would still leave the elimination-to-engine-transition gap.

**Before repair/research.** Five lifecycle tests fail on actual project Lua:
pause, POST_GAME/DISCONNECT, explicit terminal flag while native phase remains
active, pause/resume and native sell-order interception. Log:
`%TEMP%/enfos-economy-lifecycle-before-2026-11-24.log`.
Installed MCP confirms `CDOTAGameRules:IsGamePaused`, `State_Get` and the current
named DOTA_GameState enum. The new test uses current PRE_GAME8/GAME_IN_PROGRESS10/
POST_GAME11/DISCONNECT12 values; runtime uses named engine constants only.
[ModDota server API](https://docs.moddota.com/lua_server/docs) was also read.
Reference-library `IsGamePaused()` search found early-return patterns in
Aghanim's Pathfinders AI; those do not establish shop behavior and were not copied.
No external code/assets were imported. The current architecture already requires
server match-phase validation; this adds no new progression/economy design.

**Repair.** Existing `lib/validation` provides one `CanMutateMatch(finished)`
predicate. All seven player-requested mutation paths use it before changing
state/native inventory. It rejects pause, POST_GAME and later phases, or an
already-ended match using BoonManager's existing terminal lifecycle. Missing
required native phase/pause APIs fail closed. No lower phase/wave gate is added:
Tomes, conversion/transfers and shop remain available in ordinary pregame with
their previous player/item checks, and resume works without reinitialization.
Internal authoritative reward/balance mutations and read-only quotes/catalog
are not blocked by this player-request gate. No new manager, listener, timer,
visible error text, economy number or hero mechanic. Existing internal
`not_available` refusal is used for unavailable upgrades.

**After repair.** Six dedicated tests pass with zero failures, covering all
seven requests directly and through registered real callbacks, pause/resume,
POST_GAME/DISCONNECT, explicit end, actual LifeCore elimination before native
phase change, pregame/active success and native intercepted sale:
`%TEMP%/enfos-economy-lifecycle-final-2026-11-24.log`.
State assertions include all players' balances/restricted subset, native call
counts, economy table writes, Tome count/stat and exact inventory handles.
The earlier focused five suites passed46/46 before adding the separate Life
integration case: `%TEMP%/enfos-economy-lifecycle-after-2026-11-24.log`.
Existing legacy test setup now starts a new Boon lifecycle before its economy
scenarios because its earlier Life tests already ended their match; the isolated
Boon economy fixture supplies explicit live/pause APIs instead of relying on
their absence. The new suite is included in `npm run check`.
Full `npm run check` passes with exit0/zero failed checks, including all6 new
lifecycle cases, existing economy/rollback/restricted-currency regressions,
wave pressure and native Boss preparation/resource checks:
`%TEMP%/enfos-all-code-audit-2026-11-24-economy-lifecycle.log`.

**Pending owner runtime/remaining audit.** Verify paused custom UI and native
sell input, pregame Tome/shop use, unpause and delayed clicks across actual Life
elimination/POST_GAME; inspect VConsole and balances. No Dota control or runtime
acceptance is claimed. Request identity, rate limiting, repeated initialization,
reconnect balance preservation and mid-transaction native failures remain
separate review work. This is not a claim that the whole economy is complete.

## A015 — P2: eight compiled-map portal triggers call a missing script

**Evidence/cause.** The approved `game/maps/enfos.vpk` SHA256 is unchanged:
`b1fa84fd3d14becfd0fc29e6fec16e0ca6115837090bc72bf6bca2f06ba4fa51`.
Its previously decoded5361-entity snapshot was rechecked against its stored
SHA256 `5a30cf2b18348d85f013ecbd82307b88ddf16b7921fc1e1eee71c17b3e2d36c9`.
All11 script-bound entities and14 output connections were inspected: one old
wood area, two courier areas and eight portals. The latter still bind
`teleport.lua` and `tp1`–`tp8`, but that script was absent from the addon, selected
map VPK (291entries/noLua) and installed native VPK. Modern portal behavior is
already provided by `map/portals`' bounded0.15s player thinker, so loading the
map can report missing-script/unresolved-callback errors independently of
whether its modern portals work. [Eight exact bindings and their coordinates](LEGACY_PORTAL_MAP_BINDINGS_2026-11-24.json)
match the current Lua entrances within1unit on each axis.

**Reproduction/research.** Two new real-Lua checks fail before the fix: missing
pre-Activate script and zero retired portal areas (4other cases pass):
`%TEMP%/enfos-legacy-portals-before-2026-11-24.log`.
MCP `vpk_find` confirms no native `scripts/vscripts/teleport.lua`; local map VPK
inspection confirms no embedded Lua. Installed APIs confirm exact-name
`CEntities:FindAllByName`, native shop trigger creation and hero-class
`SetRespawnPosition`. Valve's
[trigger Lua page](https://developer.valvesoftware.com/wiki/Dota_2_Workshop_Tools/Scripting/Simple_Trigger_that_calls_Lua)
returned403; reference-library `CallScriptFunction` search found no matches.
The existing owner-verified retirement adapters provide the project pattern;
no reference gameplay code/assets are imported.

**Repair.** Add one compatibility `teleport.lua` exposing the eight named
callbacks before Activate. Each retires only its exact allowed `trigger_dota`
entity through the existing shared adapter; it never teleports the activator.
Extend that adapter's exact-name startup list with the eight names and their
known `[PR#]` forms (20bounded lookups total). Modern teleport positions, team,
alive/illusion/channel/root/stun checks, cooldown/exit hysteresis and sound remain
unchanged. Native shops, portal visual entities and unrelated triggers remain
untouched. No new recurring scans, extra portal implementation, geometry/nav
build, placement change or map hash change. The historical three-trigger owner
confirmation remains historical; the expanded removal set has no owner runtime
confirmation yet.

**Verification.** Seven focused retirement/binding/fountain cases pass:
`%TEMP%/enfos-legacy-portals-after-2026-11-24.log`.
Coverage includes both name forms/all eight callbacks before Activate, missing
scope, hero/shop/visual/client exclusion, repeat removal/init, exact current
entrance correspondence, approved map hash and existing retirement startup order.
`node tools/check_map.mjs` confirms all10 map/theme dependencies are unchanged.
Full `npm run check` passes with exit0/zero failed checks, including existing
modern portal, hero spawn, native shop, inventory, fountain and hero regressions,
wave pressure and native Boss preparation/resource checks:
`%TEMP%/enfos-all-code-audit-2026-11-24-legacy-portals.log`.

**Broader semantic reading.** `map/portals`, `map/hero_spawns`, `economy/native_shop`,
the main spawn/update/order paths and direct stash/backpack swapping were traced.
Spawn searches are bounded around authored bases; repeat lane spawns retain their
position; shop triggers are reused per player/elevation; direct inventory delivery
uses same-hero native swaps. `lib/inventory_transfer` has only an unused main-file
import and legacy test callers, not a live courier-delivery path; its hypothetical
rollback behavior is not used to claim current shop safety. Existing source tests
cover all eight modern portals/team/bounce, six spawn markers/navigation rejection,
shop reuse/elevation and stash/backpack capacity. No new gameplay defect is claimed
in those reviewed paths merely because native calls can theoretically fail.

**Owner/runtime gates.** Fully reload the new script, check startup and walk all
eight entrances in both directions: no missing `teleport.lua`/`tpN` callbacks,
no duplicate or cross-team teleport, normal bounce suppression and native shops
still work. Expanded retirement count can be11 on this map if no area was already
retired by an earlier callback. Native deletion timing, traversal, clear-space,
elevations and crowded lanes are not certified by source tests.

## Map dependency follow-up — OPEN, not repaired by A015

[The hash-bound source inventory](MAP_ENTITY_SOURCE_REVIEW_2026-11-24.json)
classifies5361 decoded entities. Of79 distinct direct `resource_name` paths,
31resolve in the selected map VPK and41in installed Valve data;7custom particle
paths are absent from those archives and loose addon output/source. It also
records six NPC instances: both authored fountains resolve, while four IDs
(`npc_tree_shop_keeper`, `npc_tree_shop_keeper_dire`, `npc_tp_radiant`,
`npc_tp_dire`) have no authored definition or direct native unit match/includes.
The two `ent_dota_shop` display labels are not NPC-definition IDs and are tracked
separately. These are source dependency gaps requiring a separate focused repair
and owner runtime verification. No original-game particle or unit implementation
is copied as a shortcut. This direct-path scan does not cover recursive
particle/model dependencies, navigation or visual acceptance, and the map audit
remains open. Byte-identical geometry alone does not establish bug-free pathing.

## A016 — P2: four NPC IDs requested by the compiled map have no definition

**Cause/evidence.** The A015 hash-bound map inventory contains six NPC instances:
two fountains resolve, but two merchant fixtures and two hidden team TP anchors
refer to absent custom/native unit IDs. The new map-NPC test reports all four
missing IDs without treating the two native shop display labels as units. Three
tests fail before repair (NPC closure, noncombat contract and localized names):
`%TEMP%/enfos-map-units-before-2026-11-24.log`. This is a real definition gap;
actual startup diagnostics and native TP behavior remain owner runtime gates.

**Research/classification.** [Exact reference source and native verification](../reference-analysis/MAP_COMPATIBILITY_UNITS_2026-11-24.md)
record the original file hash, missing passive dependencies and replacement
rationale. The reference was read only for roles, not copied: its four definitions,
custom passives/numbers and custom assets are not imported. Native item data
confirms friendly-building/invulnerable TP targeting. The three chosen model
paths exist in installed Valve6993. A native `invulnerable` ability lookup failed;
no such guessed ID is added. KEEP map identity/placement; REPLACE absent reference
passives with native noncombat building fixtures, whose current engine semantics
still require owner confirmation.

**Repair/scope.** Four stable IDs now exist in authored NPC KV, using generic
native buildings, verified Valve models and correct neutral/Radiant/Dire teams.
They have no movement/attack, inventory, mana, bounty, vision, script or authored
abilities. Merchant fixtures provide no wood/shop service; hidden base anchors
introduce no scripted teleport. Existing native shop and team portal code stay
unchanged. Names exist in all four languages and12 generated mirrors. No hero
skill, protected contributor file, map/geometry, wave rule or progression change.
All87 preexisting unit definitions and all prior locale tokens are unchanged.

**After repair.** Focused map/retirement/fountain/content suites pass103/103:
`%TEMP%/enfos-map-units-after-2026-11-24.log`.
`tools/verify_models.mjs` passes every unit model plus303ability icons/318existing
literal runtime resources: `%TEMP%/enfos-map-units-models-2026-11-24.log`.
Full `npm run check` passes with exit0/zero failed checks, including the new
map-NPC regression: `%TEMP%/enfos-all-code-audit-2026-11-24-map-units.log`.
The original A015 inventory is retained as before-repair evidence; current
definition closure is checked against the live KV rather than its old false flags.

**Owner runtime pending.** Fully restart after KV changes. Confirm all four map
fixtures spawn at authored positions without missing-unit/model errors, correct
team/native invulnerability, no attack/rewards/wood interaction and unchanged
fountains/native purchases. Test ordinary TP scroll building selection/channel/
arrival for both teams and rejection of neutral merchant scenery. Native TP audio,
visuals, hidden anchor model/collision, targeting and exact building behavior
are not established by KV/mocks. Seven particle-path gaps remain separate work;
the map and whole-code audit remain OPEN. No Workshop/live promotion or remote push.

## A017 — P2: missing map particles and a release filter that silently excludes them

**Cause/flow.** Seven absent direct particle paths at nine static map placements
survive in the approved compiled map. Several reference roots have further custom
children, so copying the roots would not close the graph. The existing theme
builder only produced map/overview/material dependencies; its integrity checker
did not compare current config or require every configured output. Separately,
`prepare_workshop_release.mjs` allowed `.vpcf_c` but omitted `particles/` from its
folder filter, silently dropping any loose compiled effect. Thus local file
creation alone would not repair delivery.

**Research/provenance.** [Role classification, current native choices and rejected incompatible candidates](../reference-analysis/MAP_PARTICLE_COMPATIBILITY_2026-11-24.md)
record the reference-only inspection and native-first repair. The original seven
custom resources were not copied. Current Valve6993 counterparts were decoded
and inspected, including29 reachable native particles and their direct compiled
references. All resolve; explicit CP indices found are0, no sound operator class
found. [Compatibility evidence](MAP_PARTICLE_COMPATIBILITY_2026-11-24.json)
records each native source/hash/size, graph and limitations. Valve's
[Particle Editor page](https://developer.valvesoftware.com/wiki/Dota_2_Workshop_Tools/Particles/Particle_Editor)
returned403. Reference-library lookup found one World of Dota emblem reference
to a different Underlord effect; it was not a map-compatibility implementation
and no third-party custom-game code/assets were imported. The existing project material-alias pipeline
is extended rather than creating a second asset system.

**Before-repair evidence.** Six file/pipeline fixtures fail on the old tools:
generation drops aliases, `--check` rewrites instead of validating, late invalid/
missing aliases are ignored, integrity accepts stale/omitted outputs and package
assembly drops the particle. Log:
`%TEMP%/enfos-map-particle-pipeline-before-2026-11-24.log`.
The actual map-particle closure case also fails before config/build (zero aliases
for seven paths): `%TEMP%/enfos-map-particle-closure-before-2026-11-24.log`.
A separate changed-reference-geometry fixture fails before adding the hash gate:
`%TEMP%/enfos-map-geometry-guard-before-2026-11-24.log`.

**Repair.** Version2 theme config maps the seven legacy paths to role-appropriate
current Valve binaries. The builder stages all source reads, validates alias
types/paths and all output targets/uniqueness, pins the approved geometry SHA256,
then writes individual atomic outputs and manifest. Read-only `--check` reports
stale/missing derivatives without writes; exit1/JSON is drift, source-validation
errors are distinct stderr failures. Integrity now binds config SHA256, exact
configured output membership, approved geometry and every local output hash.
The complete actual dependency check is now part of `npm run check`, alongside
the isolated pipeline fixtures.
The release folder allowlist includes compiled particles. No actual production
release preparation/upload is performed; package coverage uses owned fixtures.

All10 prior map/theme dependencies remain byte-identical. Only7 generated aliases
are added, with six distinct Valve sources; the tracked config/manifest make them
reproducible. Map geometry is not compiled or altered. No map placement, hero,
ability, gameplay radius/heal rate, UI text, recurring thinker or Lua particle
handle is changed. The original A015 dependency snapshot remains historical;
current79direct paths resolve as7loose addon/31map VPK/41Valve VPK. This does not
establish transitive shader/material/model closure or reference-art parity.

**Source verification.** All8 current generation/config/geometry/package/actual
path tests pass: `%TEMP%/enfos-map-particles-guarded-final-2026-11-24.log`.
Actual `build_map_theme --check` returns0 with17outputs/no drift;
`check_map` confirms all17 dependencies/config and approved geometry. A native
byte comparison verifies every alias against its installed source. The earlier
ten-file manifest is compared against live files and all hashes remain unchanged.
Seven protected contributor files are unchanged.
The final full `npm run check` passes with exit0/zero failed checks, including
the actual17-output/config/geometry gate, eight particle pipeline cases, NPC/
portal/fountain/hero regressions, wave pressure and native Boss source/mock
checks: `%TEMP%/enfos-all-code-audit-2026-11-24-map-particles-delivery.log`.

**Owner runtime pending.** Cold-load the addon so new native aliases are read.
Inspect the fountain marker, three missing-side lane portals and five base
component placements: actual shape/colour/height/scale, implicit CP defaults,
alpha/clutter, loops/cleanup, native children, sound and frame time. Require no
missing root/child/material warnings in VConsole. Static file/graph checks are not
rendering or packaging-to-engine proof. Broader map/navigation, NPC/TP and whole-
code acceptance remain OPEN; no live promotion, Workshop upload or remote push.

## A018 — P2: Gold liquidation/refunds pass a nonexistent native reason

**Flow/cause.** Tracing XP/start/respawn and reward/scoreboard connections found
two uses of `DOTA_ModifyGold_SellConsumable`: Lumber-to-Gold conversion and
Ascended sellback. It is not the native sale enum. Undefined Lua globals evaluate
to nil, so the required `EDOTA_ModifyGold_Reason` argument could reach the native
binding as nil after Lumber debit or item removal. Whether that binding rejects
or coerces nil must be confirmed in owner Dota; either way the intended reason
contract is violated. Three existing test fixtures invented that member, hiding
the defect. Item-sale accounting also requires the valid sale reason so returned
value does not count as new earned Gold in the existing scoreboard filter.

**Research/evidence.** MCP documents `CDOTA_PlayerResource:ModifyGold`'s required
reason argument and `DOTA_ModifyGold_SellItem` as the native sale member. The
[ModDota server enum list](https://docs.moddota.com/lua_server_enums/) corroborates
it. [The API evidence record](GOLD_REASON_API_CONTRACT_2026-11-24.json) hashes
installed6993 `server.dll` and records its Gold identifier strings: SellItem is
present, SellConsumable absent. Binary names alone are supporting evidence,
not a live global dump; Midas/SummonKill strings absent from the API snapshot
are explicitly retained without guessing numeric values. Reference-library
`DOTA_ModifyGold_SellItem` search found no matches; no external code imported.

**Reproduction.** Three new actual-module integration cases fail with a strict
documented-native-reason test boundary, not a fabricated constant. They expose
nil in conversion, item sale and the real scoreboard-filter path:
`%TEMP%/enfos-gold-reason-before-2026-11-24.log`. This is a source/API-contract
reproduction, not an observed in-engine exception trace.

**Repair.** Both calls now use the supported native `DOTA_ModifyGold_SellItem`.
Three fixtures and the legacy economy setup use the documented member; affected
Gold fixture values are aligned with the API snapshot. No fallback numeric value,
new economy manager, transaction rate/cost/reward or hero skill change. The
existing scoreboard excludes sale reasons already; no score-filter rewrite.
Restricted-Lumber provenance and one-refund guards remain unchanged.

**After repair.** Fifty focused reason/economy/lifecycle/rollback/Blessing cases
pass: `%TEMP%/enfos-gold-reason-after-2026-11-24.log`. The new cases confirm valid
reason dispatch, exact balances and restricted subset, one sale, no replay, and
kill Gold counted while liquidation/refund returns are excluded from earned Gold.
Full `npm run check` passes with exit0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-24-gold-reason.log`.

**Discovery/remaining work.** [A bounded native-name inventory](NATIVE_ENUM_SOURCE_DISCOVERY_2026-11-24.json)
parsed148production Lua files and163 names in selected enum-prefix families.
One unmatched name occurs twice in the general Aghanim ulti layer:
`DOTA_ABILITY_TYPE_ULTIMATE`; the documented Lua enum is `ABILITY_TYPES` /
`ABILITY_TYPE_ULTIMATE`. That separate shared-hero repair needs contextual
dossier/pilot review. Presence in the binary does not certify the other162 names
as exported Lua API, and this is not a complete function/enum audit. KV enum
strings are a separate namespace and must not be blindly renamed.

**Owner runtime pending.** Convert ordinary Lumber to Gold, reject bonus-only
conversion, sell normal/mixed-bonus Ascended items under both refund rates and
inspect VConsole, balances and the earned-Gold counter. No live binding behavior
or general transaction atomicity is certified by these mocks. Native failure
handling, other income categories and full scoreboard semantics remain audit
work. No Dota control, Workshop/live promotion or remote push performed.

## A019 — P2: shared Scepter ultimate-type API mismatch

**Pre-change classification (2026-11-24).** TUNE the shared upgrade's API-type
comparison only; KEEP each affected hero's existing ultimate implementation,
rank curves, assets and special-upgrade ownership. The authored generic bonuses
remain40% ultimate spell amplification and25% ultimate cooldown reduction.
Shadow Shaman's mega ward replaces generic damage, but explicitly retains the
generic cooldown bonus. This is not a new balance or hero conversion decision.

**Context read.** Shared hero guidelines/reference, hero workspace contract and
the26 fallback heroes' AGENTS/ultimate/upgrade records were reviewed. Pilot
coverage: Lina (burst), Juggernaut (sequence), Omniknight (buff), Shadow Shaman
(unique ward damage with retained generic cooldown). Current Lua uses the KV-like
`DOTA_ABILITY_TYPE_ULTIMATE` global in two callbacks; the documented Lua enum is
`ABILITY_TYPE_ULTIMATE` from `ABILITY_TYPES`, value1. Current installed native
Lina KV uses the latter text too, whereas historical Valve example KV uses the
former. KV parser aliases are a separate engine question; no blanket KV rename.

**Acceptance boundary.** Strict native-enum fixtures will reproduce the Lua
failure before repair and cover all56 roster ownership decisions. Automated
callbacks do not prove actual damage attribution, buff/passive ultimate value,
KV engine classification, cooldown stacking, Scepter/Blessing acquisition,
reconnect, VFX/SFX or runtime performance. Those owner checks remain PENDING.

**Evidence/reproduction.** [The API/native record](SCEPTER_ULTIMATE_API_CONTRACT_2026-11-24.json)
records installed6993/server source11269454, hashed native Lina KV and
`server.dll`: the documented Lua name is present and the erroneous name absent.
MCP `ABILITY_TYPES`/`GetAbilityType` and the
[ModDota server enum declaration](https://docs.moddota.com/lua_server_enums/)
agree. Valve Developer Community fetch returned403; it is not used as fresh
corroboration. Reference search found four KV uses in Aghanim's Pathfinders;
no external implementation or assets imported. Historical Valve example KV
explains the namespace confusion, but does not establish current Lua exports.

All six new strict-native-enum cases fail before repair:
`%TEMP%/enfos-scepter-type-before-2026-11-24.log`. Real numeric ultimate types
missed the nil global, disabling the authored generic bonuses. Conversely, two
legacy hero-kit fixtures returned the same undefined global, making nil==nil
spuriously grant bonuses. Other fixtures invented a numeric global; both patterns
hid the API defect. This is a source/API reproduction, not a live damage trace.

**Repair/verification.** Only the two production comparisons change to the
documented Lua constant. No ownership exclusion, amount, hero/KV implementation,
resource, tooltip or rank gate changes. Fourteen existing test fixtures now use
the real name (including three independent fixture hunks in the shared hero-kit
file); no compatibility alias invented. Six strict cases pass after repair:
`%TEMP%/enfos-scepter-type-after-2026-11-24.log`. They reject non-ultimate and
missing/nil types and exercise actual shared-modifier callbacks plus actual
roster/ownership modules for56 kits:25 damage fallbacks,26 cooldown fallbacks,
30 excluded from both, Shadow Shaman's intentional0/25 asymmetry preserved.
No claim that every fallback ultimate meaningfully benefits from both properties.
Twenty-six affected dossiers record this limited source evidence and pending
acceptance; existing per-ability classifications are not replaced.

Full `npm run check` exits0 with zero failed checks, including303 existing
hero-kit mocks, new API contract, native-kit ownership, wave pressure and Boss
source/mock gates: `%TEMP%/enfos-all-code-audit-2026-11-24-scepter-type.log`.
Original Lich test additions are proven unchanged after reversing only the three
audit hunks; the other six contributor sentinels match their inventory hashes.
The shared test's staged candidate contains only the audit hunks, not those
Lich additions. No Dota control, live promotion, Workshop upload or remote push.

**Owner runtime pending.** On the four pilots, verify `GetAbilityType()` actually
returns1 for R, equip/drop Scepter and consume Blessing, compare actual R damage/
cooldown and ordinary spells, check Shaman's mega ward does not get the generic
damage bonus while R retains cooldown reduction. Then validate remaining fallback
heroes, native/unique exclusions, cooldown stacking, death/reconnect and VConsole.
Buff/passive/summon damage attribution and unique-upgrade design gaps remain
separate open work; this fix does not certify hero balance or all56 kits.

## A020 — P2: approved no-Gold-loss death rule was not configured

**Requirement/flow.** Game design section25 explicitly forbids direct Gold,
XP or Life loss from hero death. The actual `EnfosSametC:InitGameMode` configures
levels/respawn/listeners, native shop and Gold filter but never tells the native
game mode to disable death Gold loss. `heroes/respawn` controls only the timer;
the scoreboard filter allows native negative Gold events. No other production
setter was found. This is a missing explicit native policy; no unobserved default
value or measured pre-repair in-engine deduction is claimed.

**Research.** [Native/API evidence](DEATH_GOLD_POLICY_2026-11-25.json) records MCP
`CDOTABaseGameMode:SetLoseGoldOnDeath(enabled: bool)` and current
[generated server API](https://docs.moddota.com/lua_server/), plus the installed
6996/source11274611 binary hash/method-name presence. Valve page fetch was
inaccessible. Three reference games explicitly disable it during startup; no
external code or assets imported, nor reference runtime certification inferred.

**Before/repair.** Both new full-startup integration cases fail before repair at
the real respawn listener registration because no explicit policy was supplied:
`%TEMP%/enfos-death-gold-before-2026-11-25.log`. The engine default is deliberately
unknown in the fixture; it does not simulate engine Gold deductions. Startup
now calls `gameMode:SetLoseGoldOnDeath(false)` before progression/death handling.
No compensation Gold/refund listener, economy override or new manager is added.
Respawn/reincarnation behavior,49 points/level50, ordinary/test starting levels,
Life and reward rules are unchanged.

**Source verification.** Six focused startup/respawn/native-Gold-reason cases
pass: `%TEMP%/enfos-death-gold-after-2026-11-25.log`. Both maps execute the actual
startup, MatchLevels, Respawn and Scoreboard modules while isolating unrelated
map/shop side effects; explicit false precedes death handling, and existing XP,
death/spawn/state listeners, order/Gold filters and update callbacks remain.
Full `npm run check` exits0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-death-gold.log`. That suite does not
certify current native-derived data freshness; see the new drift below.
Original contributor work remains unchanged; the A019 fixture-only exception
still reverses to its original inventory hash. No Dota control or publication.

**Owner runtime pending.** Test actual ordinary deaths at multiple levels with
both reliable and unreliable Gold, then respawn/reincarnate and reconnect.
Observe unchanged direct Gold/XP/Lumber/Life and absence of VConsole errors;
allow elapsed income and combat leaks to be distinguished. Native prevention
must not be certified from the API-call fixture alone.

**New patch discovery (2026-11-25).** Installed Dota advanced from6993 to6996
while the audit continued; `server.dll` changed and current `items.txt` SHA256 is
`7ee050c97496e801c50d28b18b327c9d079fa910972c1e74e8d3dbcc6ca04499`.
Read-only Ascended generation now exits1 with six stale outputs (item definitions,
snapshot and four locale sources); native recipe audit exits1 with report drift,
130 recipes/89 paid/zero local overrides/unresolved components. These are real
native freshness failures, not undone A020 behavior or a claim of engine failure.
Next coherent unit must inspect the exact native changes before regeneration.
Earlier6993 compatibility records remain historical; do not relabel them6996.

## A021 — P2: Ascended Skadi retained pre-patch native stats

**Cause/reproduction.** A020's fresh installed-build check detected6996/source
11274611. The native20%-flat-stat derivative still used Skadi's previous35
all attributes ->42. Installed Skadi now uses32 ->38.4 under the existing rule.
Read-only generator exits1 with six stale files; recipe report exits1 because
its source hash changed. This is detected data drift, not a guessed balance nerf.

**Research/classification.** Retain existing TUNE (native BaseClass plus20%
selected positive flat stats). [Current-build evidence](ASCENDED_NATIVE_COMPATIBILITY_2026-11-25.json)
records the source/build/hash and recursive diffs. Native `item_skadi` is read
with the already-reviewed scoped KV reader; MCP `base_kv_entry` fails parsing
an unrelated unterminated quote and does not prove item absence. No API, active,
targeting, charge, cooldown or asset behavior is changed; current native files
are the primary source and no external custom-game implementation is imported.

**Repair.** First generate in an isolated TEMP tree and inspect recursive diffs
against production. Exactly one derivative KV value changes: Eye of Deep Winter
`bonus_all_stats`42 ->38.4. All30 IDs/costs and refund catalog,29 other derivative
definitions, Blessing/Tomes and recipe semantics remain identical. Four source
cards and twelve generated mirrors show32 ->38.4. Current snapshot/build/recipe
source hashes are refreshed; the old6993 review stays historical. No normal Dota
item override is introduced.

**Source verification.** Both real native tools now exit0 read-only: Ascended
changed[];130 recipes/89 paid/zero overrides/zero unresolved, report changedfalse.
Full `npm run check` exits0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-native6996.log`. Regeneration matches the
pre-reviewed TEMP candidate byte-for-byte for the eight owned generator outputs;
localization mirrors are synchronized. Contributor work remains preserved.

**Owner runtime pending.** Check actual native inherited stats/fractional display,
Skadi attack slow/healing reduction/target rules, backpack/stash, normal/Ascended
interaction, upgrade and sellback with ordinary/restricted funding. No new native
C++ or6996 hero/particle/model compatibility acceptance follows from this one
item-data comparison. No Dota control, publication or remote push.

**Next discovered source gap.** The live shop's `CardDesc` localizes generated
`enfos_ascended_card_*` tokens. Three cards in all four locales currently show
the internal field `bonus_all_stats`: their generator falls back to raw keys
because `enfos_stat_all_stats` is missing. This is a separate preexisting UI
localization defect, not caused by Skadi's numerical update; repair it with a
missing-label generation guard and localized labels rather than hardcoding UI.

## A022 — P3: internal native stat names appear on Ascended cards

**Flow/cause.** The native generator falls back to raw KV names when an
`enfos_stat_*` label is absent. `enfos_stat_all_stats` is missing in every locale,
so Sacred Reliquary, Astral Sphere and Eye of Deep Winter cards display
`bonus_all_stats`. The active `ascended_shop.js:RenderCatalog` assigns the
generated `enfos_ascended_card_*` token to `CardDesc` through `$.Localize`.
This is player-facing text, not an unused audit label. The current shop CSS uses
a112px scrollable description area; actual locale layout is still unobserved.

**Evidence/reproduction.** The deterministic generator/native-stat source from
A021 and actual current four-locale JSON establish the defect without guessing
native mechanics. MCP Panorama API corroborates `DollarStatic.Localize(token,
parent?): string`; no client formatter/API change or external code is needed.
Three regressions fail before repair: actual shop renderer with real locale
tokens, and generation with first/last locale missing the stat label. A fourth
new success case confirms per-locale labels with unchanged20% numerical values.
Log: `%TEMP%/enfos-ascended-stat-label-before-2026-11-25.log` (14cases,11pass/3fail).

**Repair.** Add one all-attribute label per language: TR `tüm özellikler`, EN
`all attributes`, RU `все атрибуты`, zh-CN `全属性`. Regenerate exactly three cards
per locale and twelve source/game localization mirrors. Remove the raw-key
fallback: every selected boosted field now needs a nonempty translated label;
missing first/last-locale labels reject generation before any output write.
No hardcoded shop strings, extra runtime formatter, panel/script/style change,
native item definition, stat amount, cost, shop availability or refund change.

**Source verification.** Fourteen focused generator/UI cases now pass:
`%TEMP%/enfos-ascended-stat-label-after-2026-11-25.log`. The VM executes the actual
shop renderer and reads authored tokens for all three cards in all four locales;
first/last-locale failure fixtures verify all output hashes stay unchanged.
Native generation and recipe `--check` both exit0 with no drift. Full
`npm run check` exits0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-stat-labels.log`.
Diff review confirms exactly one new stat token and three card text changes per
locale; gameplay KV, Shop source, native snapshot/recipe report remain unchanged.
Contributor contents match the original inventory after reversing only A019's
three independent fixture hunks. No publication, remote push or Dota control.

**Owner runtime pending.** Cold-load each locale, open the three cards and
inspect actual localization loading, Unicode fonts, wrapping/scrolling, tooltip
and button readability. VM-assigned text is not rendered Panorama acceptance.
Broader localization, UI reconnect and the whole-code audit remain OPEN.

## A023 — P2: temporarily disconnected teammates lose Boss Lumber

**Requirement/flow.** Game design sections24/26 grant Boss Lumber to each active
team member and preserve temporary disconnect participation. `WaveManager` and
`waves/rewards:Players` keep a non-abandoned offline/reloading player with a
selected hero in the active budget and Gold/XP shares. `AwardBossLumber` instead
requires CONNECTED, so the same earned kill gives Gold/XP but permanently loses
Lumber for that player; reconnect only syncs the deficient balance. The limited
A002 test deliberately preserved the old eligibility while integrating Dividend;
A023 supersedes that expectation after tracing the broader reconnect contract.

**Research/reproduction.** MCP `DOTAConnectionState_t` and
`CDOTA_PlayerResource:GetConnectionState` distinguish CONNECTED2, DISCONNECTED3,
ABANDONED4 and LOADING5. The
[current server enum declaration](https://docs.moddota.com/lua_server_enums/)
corroborates them; unlike older Panorama phase enums, these are server queries.
Reference-library combined query found no example; no external code/assets or
new native method is imported. Three actual-module regressions fail before
repair for offline Boss kill/reconnect, reloading eligibility and all12 payouts:
`%TEMP%/enfos-boss-reconnect-before-2026-11-25.log`.

**Repair.** Existing EconomyManager now lazily calls the existing
`waves/rewards:Players(team)` query. There is no new manager, participant copy,
timer, offline reward queue or reconnect grant. Connected-without-hero behavior
stays as before; offline without selected hero and abandoned players remain
excluded. The existing per-Boss10..21 amount, Dividend+3/stack,186 run total,
team isolation and death-registration replay guards stay unchanged. Eligibility
is evaluated at the actual Boss death, not retroactively after abandonment.

**Source verification.** Twelve focused reconnect/Boon economy/death-order cases
pass: `%TEMP%/enfos-boss-reconnect-after-2026-11-25.log`. The integration exercises
actual WaveManager death dispatch, shared Gold/XP, EconomyManager and Boss cleanup;
reconnect resyncs the already-earned10L without a second grant. All12 Bosses with
three Dividend stacks grant294L to both connected and temporarily disconnected
eligible teammates, exactly once, and none to the opponent. Loading/abandonment/
absent-offline-hero boundaries are explicit. Full `npm run check` exits0/zero
failed checks: `%TEMP%/enfos-all-code-audit-2026-11-25-boss-reconnect.log`.
No hero skill/rank, asset, UI string, balance magnitude or publication change.

**Owner runtime pending.** Disconnect/reload during a Boss death, reconnect and
compare actual Gold/XP/Lumber/economy UI. Test confirmed abandonment separately;
record native state transitions, selected-hero lifetime and VConsole. Source
fixtures do not establish native reconnect timing or overall reconnect acceptance.

## A024 — P1 OPEN: post60 Endless and mode completion are absent

**Approved requirement.** GDD section2 requires automatic Standard PvEvP Endless
after60 until a Life defeat; Co-op gets Claim/Enter Endless and match-local
checkpoints per section29. Sixty authored waves are the finite content block,
not permission to stop PvEvP scheduling or add account rewards. This required
feature remains incomplete; no source completion claim is appropriate.

**Actual flow evidence.** [Captured source execution](ENDLESS_COMPLETION_GAP_2026-11-25.json)
uses actual `StartWave(60)`, two registered final-Boss deaths, deadline transition
and300 thinker callbacks. Both teams retain100Life, the scheduler stays wave60/
VICTORY, native phase remains GAME_IN_PROGRESS10, winner calls0, pending batches0,
report finished=true and both Boss kills recorded. `GetSpawnPlan(61,1)` fails
Unknown wave. This is source/mock evidence with native resource/entity/Gold
test boundaries, not an owner-observed live stall or a skipped gameplay test.

**Root cause and scope.** `StartWave(61)` returns at the authored limit and marks
VICTORY. `OnThink` has no Endless branch; `FinalizeClearedReport` calls completed
without a continuing mode phase or native winner. WaveDefinitions/native roster
have no61+ provider, normal stats clamp at60, report collection is bounded to60,
and current vote/death/resource paths are built around the authored run.
A production-source/UI search for Endless/claim/enter names finds only the
existing informational scheduler log; localized mode names are not implementation.
Do not patch only the log, state name or report result to hide this missing flow.

**Reviewable plan/decision boundary.** Added the concrete continuation requirements
and pressure candidate to DECISIONS_OPEN_ITEMS: preserve60 authored waves,
procedural61+ through the existing scheduler, Boss-only every5, prior hostiles
retained, no population cap, native kits/resources, level50/no progression,
Co-op choice/checkpoints and bounded Endless telemetry/vote histories. Candidate
HP+5.5%/damage+3.7% per post60 wave derives from the existing early normal-wave
ratios; its60-boundary armor/speed/resistance hold and65/80/100 projections are
explicitly unimplemented, unbalanced proposals. Owner preference requested
asynchronously; silence is not adoption. Boss base/rotation/repeated rewards,
Co-op vote details and checkpoint amounts remain to resolve before wiring.

**Verification/status.** JSON evidence parses, records source hashes and exact
observed states; candidate projections were calculated from the stated equations.
No production change in this discovery unit. A023's full checks still describe
the unchanged source; they do not validate Endless. Owner Dota/multiplayer pacing,
late crowd performance, actual native62+ resources and VConsole remain PENDING.
The complete audit stays active; unrelated source work can progress while the
material tuning choice is pending. No live promotion, Workshop upload or push.

## A025 — P2: Spellbringer ignores the authoritative Life result

**Pre-change classification.** TUNE shared service lifetime only; KEEP all eight
authored ability definitions, costs/cooldowns, targeting, effects, native assets
and modifiers. This is not a hero-kit or numerical balance change. Shared ability
guidelines and GDD section12 were read; no hero skill is changed by this gate.

**Cause/scope.** LifeCore ends BoonManager immediately before native winner/phase
advancement. Spellbringer `CanCast` and `OnThink` check native phase alone, so
they can still accept casts, regenerate mana, tick cooldowns and register new
players after that authoritative result. Reuse `Boons:StopIfFinished`, already
used by economy/Boon lifecycle repairs, instead of inventing another end flag.
Actual native phase-change timing remains owner Dota PENDING; reproduce the
source boundary using the real LifeCore result and delayed native phase.

**Research/reproduction.** MCP confirms `CDOTAGameRules:SetGameWinner(team)`
and `State_Get(): DOTA_GameState`; the
[generated server API](https://docs.moddota.com/lua_server/) corroborates them.
Valve's method page was inaccessible. Reference-library searches find native
POST_GAME guards but do not prove synchronous native winner/phase ordering;
no external code/assets imported. Twelve new source cases exercise real
LifeCore/Boon/Spellbringer modules. Ten fail before repair (all8 casts, late
registered request, thinker), while the two live/native-boundary controls pass:
`%TEMP%/enfos-spellbringer-lifecycle-before-2026-11-25.log`.
The native phase intentionally remains10 after the Life result in this fixture;
that establishes the missing source gate, not a measured live timing interval.

**Repair/verification.** `CanCast` rejects the existing authoritative end flag
with existing INVALID_PHASE feedback; the registered thinker returnsnil before
registration, mode/normalization, regen or cooldown work. No new flag, timer,
resource/state manager or eight-ability rewrite. Existing committed-effect
cleanup is unchanged. Twenty-seven focused Spellbringer/Boon lifecycle/mana/UI
cases pass: `%TEMP%/enfos-spellbringer-lifecycle-after-2026-11-25.log`.

The first full check exposed legacy test contamination: earlier Life defeat
fixtures leave Boons.finished=true, then the Spellbringer group simulates a new
live match without the separate Boon initialization used by production Activate.
The fixture now initializes that new-match dependency; it does not bypass the
gate or restore production state after a real defeat. All46 legacy Lua behavior
cases pass afterward. Final full `npm run check` exits0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-spellbringer-lifecycle-final.log`.
The12 new cases cover zero terminal resource/effect writes, no late player
registration, retained localized error feedback, native end before external
handler, pause/resume and still-live authored-wave60 behavior. Costs, magnitudes,
targets, units, modifiers, VFX/SFX and hero ability/rank data are unchanged.

**Owner runtime pending.** At actual elimination, inspect any queued cast request,
Spellbringer mana/cooldown HUD, summons/thinker cleanup and VConsole; verify no
new cast or regen during native end transition. Existing8 effect acceptance and
native SetGameWinner phase timing are not certified by these callback spies.
No Dota control, Workshop/live publication or remote Git push.

## A026 — P2: temporary disconnect incorrectly rescales Spellbringer mana

**Pre-change classification.** TUNE shared participation only; KEEP all eight
Spellbringer abilities, base/Boon mana values and existing unequal-team formula.
GDD section26 explicitly says not to instantly rescale temporary disconnects.
Wave budgets and shared rewards retain non-abandoned selected-hero participants;
Spellbringer instead counts connected slots while regenerating every stored
player state. In a2v2 temporary disconnect this increases both stored Radiant
players to5mana/s and reduces both Dire players to1.25 rather than preserving
2.5 each. Reuse the existing reward-participant query; do not duplicate managers
or silently retune the separate true-unequal-team compensation formula.

**Evidence/reproduction.** A023's current server connection-state/API research
applies unchanged: CONNECTED2 / DISCONNECTED3 / ABANDONED4 / LOADING5, selected
hero retained across temporary absence. The mismatch is in project predicates,
not a guessed engine reconnect guarantee. Two new cases fail before repair:
actual2v2 WaveManager/reward membership agrees on2 participants while Spellbringer
rescales, and reloading with a selected hero also changes earned-Boon regen.
An absent-offline-hero/spectator control passes. Log:
`%TEMP%/enfos-spellbringer-reconnect-before-2026-11-25.log` (9cases,7pass/2fail).

**Repair/verification.** Replace the private connected-only counter with the
existing `waves/rewards:Players` query for both teams. It is also the query A023
uses for Boss Lumber; no new manager, actor scan, timer or reconnect grant.
All existing mana/cap/Boon values, opponent/own multiplier, initial mode freeze
and cooldown rules remain. The helper scans the bounded player slots, not world
units. Two24-slot queries per normalization replace one; no per-frame scan or
additional polling service is introduced.

Twenty-four focused participation/Boss reconnect/Spellbringer lifecycle cases
pass: `%TEMP%/enfos-spellbringer-reconnect-after-2026-11-25.log`. A live2v2 retains
2.5mana/s each during temporary absence;50mana becomes55 over2seconds, cooldown8
becomes6. Reload with earned Spring retains3.5 without compounding; confirmed
abandonment activates the existing unequal multipliers, and reconnect restores
normal membership without refilling50mana or resetting cooldown8. Offline slots
without selected hero and spectators stay excluded. The older disconnect fixture
has no selected hero; its previous behavior remains and its title now says so.
Full `npm run check` exits0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-spellbringer-reconnect.log`.

**Separate balance question.** Existing true1v2 formula yields5mana/s total for
the1-player side and2.5 total for the2-player side (at base2.5). This is not
aggregate equality; intention is not established. It is recorded in open
decisions, without silently retuning a numerical balance policy in this repair.

**Owner runtime pending.** Observe actual selected-hero and connection states,
regeneration HUD, mana/cooldowns through disconnect/reload/reconnect and confirmed
abandonment. Confirm active-player budget/rewards agree and inspect VConsole.
No claim of live reconnect timing, fairness or all8 native-effect acceptance.
Contributor content remains preserved; no hero/asset/localization change,
publication, remote push or Dota control.

## A027 — P2: offensive support auras omit native hero Bosses

**Pre-change classification.** TUNE War Standard and Thorn Idol's engine target
classification only. Their authored buff amounts, radius/duration, native aura
mechanism and recipient relationship are preserved. No player hero ability or
Boss native kit is changed; shared ability guidelines/reference and GDD section12
plus native Boss identity/setup were reviewed. Existing descriptions say nearby
hostile wave creatures; no Boss exclusion is authored for these auras (unlike
Whole Displacement's explicit exclusion), and Arcane Barrier already includes
registered Bosses through GetActiveHostiles.

**Cause.** Both aura masks return BASIC only. Native Boss preparation explicitly
requires `unit:IsHero()`, and WaveManager spawns the roster hero on neutral team4
with authoritative `isBoss`/`defendingTeam` metadata. The hero type is absent
from BASIC, so the aura engine never reaches the otherwise-valid relationship
filter. Current SDK distinguishes HERO1, CREEP2, BASIC18; use named constants,
not historical fixtures' simplified BASIC2 or guessed numeric masks.

**Research/reproduction.** [Current-build evidence](SPELLBRINGER_BOSS_AURA_TYPES_2026-11-25.json)
records6996/source11274611, native identity/hash for all12 Boss hero files, MCP
target enum and aura callback contract. The
[generated server declaration](https://docs.moddota.com/lua_server/declaration)
corroborates that GetAuraSearchType selects unit classifications. Native hero
lookup does not follow #base includes in the MCP convenience tool; the actual
included files were read directly, not declared missing. Combined reference-
library search found no example; no external code/assets imported.

Eight strict-type source cases reproduce the missing bit: six fail before
repair, two ordinary/relationship controls pass. Log:
`%TEMP%/enfos-spellbringer-boss-auras-before-2026-11-25.log`. The fixture models
only documented type/team filtering plus actual Lua relationship rejection;
it is not a native aura engine simulation. Twelve roster names share that
classification gate; four named NPC fixtures vary defending side and HP to
exercise the unchanged buff callbacks and parent-relative reflect cap, not
native hero skills or combat balance.

**Repair/verification.** Both masks now return named HERO+BASIC (current19),
while existing team/defendingTeam filters, radius800,20s/15s lifetimes, War25%
damage/+40speed and Thorn25% damage/25%-parent-maxHP per-hit cap remain. Native
player heroes and the opposite arena stay excluded; no normal player ability,
Boss kit, NPC definition, localization or resource changes. No blanket enum/mock
rewrite: these tests use verified masks, other historical simplifications remain
a separate test-fidelity review.

Thirty focused aura/Spellbringer lifecycle/Boon/UI cases pass:
`%TEMP%/enfos-spellbringer-boss-auras-after-2026-11-25.log`. Final full
`npm run check` exits0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-spellbringer-boss-auras.log`.
Contributor contents remain preserved; only two production mask returns change.

**Owner runtime pending.** Cold-start a Boss wave, place both offensive sources
in range, verify actual native aura application on Sven/Drow/Lina/Omniknight
Boss pilots and normal creeps, inspect damage/speed/reflect caps and recursion,
other arena/player exclusions, dispel/reapplication, expiry/cleanup and VConsole.
Buffing Bosses changes realized difficulty where the old mask silently omitted
them; the preserved authored numbers are not a new runtime balance certificate.
No Dota control, Workshop/live promotion or remote push performed.

## A028 — P2: temporary Spellbringer registry retains expired history

**Pre-change scope/classification.** TUNE registry lifetime only; authored casts,
spawn counts, native timed-life modifiers, rewards and all live entities stay
unchanged. War Standard/Thorn Idol/Rift Surge add handles to `self.summons`, but
only GetActiveHostiles removes dead/invalid handles. Repeated support/surge casts
without Arcane Barrier/Displacement/Purification queries can retain the whole
expired history; later queries pay for that history. Reuse the existing validity
predicate, prune tracked summons on registration and the existing live thinker,
and keep scheduled hostile/death registrations outside this cleanup.

**Research/reproduction.** Existing GetActiveHostiles already uses IsNull before
IsAlive to discard expired entries; MCP's current CEntityInstance:IsNull and
CBaseEntity/CDOTA_BaseNPC:IsAlive signatures confirm the same validity contract.
The [generated server API](https://docs.moddota.com/lua_server/) corroborates
alive queries. No new native API or external implementation/assets are imported.
Four new cases exercise actual CastSpell/support creation/registration and the
registered thinker. Three fail before repair (growth, idle cleanup, preserving
live/scheduled state while removing expired entries); query/pause control passes:
`%TEMP%/enfos-spellbringer-summon-cleanup-before-2026-11-25.log`.

**Repair.** Extract the existing dead/deleted predicate into `PruneSummons` and
reuse it on registration, GetActiveHostiles and the existing live thinker after
pause/terminal guards. Only the Spellbringer tracked maps are scanned. No new
timer/global unit scan, live-unit deletion, kill call, population cap, effect
expiry change or reward-registration cleanup. Registration bounds retained
history even between thinker calls; the thinker also cleans the final expired
entries when no later spell/area query occurs. A native NPC fixture now supplies
its existing IsAlive method; no production guard is weakened for a mock.

**Source verification.** Thirty-three focused registry/aura/lifecycle/Boon cases
pass: `%TEMP%/enfos-spellbringer-summon-cleanup-after-2026-11-25.log`. After512
actual support-call paths per team with explicit simulated expiry/cooldown
windows and no area queries, at most the most recently expired handle remains
until the next cleanup. Idle thinker removes dead/deleted entries; IsAlive is
never queried on a deleted handle. Living support units remain registered and
authored pending-death reward state is unchanged. No native ForceKill/UTIL_Remove
is called by cleanup. These are source lifecycle boundaries, not actual512-cast
Dota combat or frame-time measurements. Final full `npm run check` exits0/zero
failed checks: `%TEMP%/enfos-all-code-audit-2026-11-25-spellbringer-summon-cleanup.log`.

**Owner runtime pending.** Repeatedly cast War Standard, Thorn Idol and Rift Surge
across their actual cooldowns, let sources die/expire, and inspect registry/native
entity counts, frame time, modifier/particle cleanup and VConsole without using
other area spells. Confirm live summons and scheduled waves remain unchanged.
Native actor lifetime, full8 ability acceptance and broader performance are still
OPEN. Contributor contents remain preserved; no hero/asset/localization change,
live promotion, Workshop upload, remote push or Dota control.

## A029 — P2: partial Spellbringer spawn groups report full success

**Pre-change classification.** TUNE Future Reinforcements/Rift Surge failure
handling only; retain exactly5/2 actors on success, profiles/formation/stats,
native effects/lifetimes, costs/cooldowns and existing failed-cast refund. No
player hero kit or balance magnitude changes. Shared ability guidelines and
GDD section12 were read. The hero-only summon helper clears an existing owner's
group and does not implement Spellbringer partial-batch rollback; it must not
be transplanted or used to delete earlier successful groups.

**Cause/scope.** Both loops skip failed creations and return `created>0`, so a
1..4 ally group or1 Stalker is called successful and charged in full. Handle
nil/deleted creation results as failure, remove only this cast's already-created
units through documented UTIL_Remove, and use CastSpell's existing exact-cost
refund/no-success-event path. This focused unit does not claim general recovery
from arbitrary native setup/removal exceptions or introduce a retry manager.

The same validation pass finds War Standard/Thorn Idol's single-source paths
accept a deleted returned handle as truthy. Their primary classification is
also TUNE creation-result handling only; preserve their authored successful
auras. Two single-source nil controls pass and two deleted-handle cases fail
before those guards are changed. Reveal's thinker creation already checks
IsNull and its expected modifier, so it requires no rewrite here.

**Research/reproduction.** Current MCP documents synchronous CreateUnitByName,
UTIL_Remove and ForceKill; the
[generated server API](https://docs.moddota.com/lua_server/) corroborates them.
The existing spawn code already anticipates nil; the defect is its partial-
success policy. No observed engine failure rate is claimed. The helper in
`heroes/summons` is per-ability/player-hero ownership and clears earlier groups,
so it is not a compatible rollback owner. Combined reference-library query
found no match; no external implementation/assets imported.

Eight new batch cases fail before repair at creation positions1/3/5 for the
five allies,1/2 for the two Stalkers, deleted returned handles and a failed
second group after a paid first group:
`%TEMP%/enfos-spellbringer-spawn-failure-before-2026-11-25.log`.
Four additional single-source cases are checked before their guards: nil
controls pass, deleted-handle cases fail:
`%TEMP%/enfos-spellbringer-single-source-before-2026-11-25.log`.
These inject API-boundary results; they are not actual Dota spawn-failure traces.

**Repair.** War Standard/Thorn Idol reject nil/deleted handles before modifier,
sound or success. Rift Surge/Future Reinforcements stop their loop immediately
on a failed creation, discard only that invocation's valid created handles via
UTIL_Remove and remove only matching temporary-registry references. No ForceKill,
previous-group clear, new retry timer/journal, additional actor or normal wave
cap. Returning false lets the existing CastSpell path refund exactly its saved
discounted cost and clear cooldown. Failure exits precede sound/FX/Tools success
feedback; subsequent full retry creates2/5 actors as before.

**Source verification.** Twenty-five focused creation/60-profile/aura/registry
cases pass: `%TEMP%/enfos-spellbringer-spawn-failure-after-2026-11-25.log`.
Tests execute actual cast helpers, resource/state path, NPC configuration and
Rift route attachment with native boundaries mocked. Actual authored NPC KV
confirms all three hostile source templates have zero Gold/XP bounty; allied
normal-wave actors are explicitly zeroed. Tests verify no rewarded kill call,
no partial success event or diagnostic, correct paid-cost refund, full retry,
zero stale failed-group registrations and retained earlier paid units. Existing
all60 Future profiles keep formation, scaling, control,30s life and exact count.
Two legacy valid-NPC fixtures now expose their native IsNull method; production
guards are not weakened to accommodate them.
Final full `npm run check` exits0/zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-spellbringer-spawn-failure.log`.

**Limits/owner runtime pending.** Verify actual failed-creation cancellation,
native removal/death-event timing, no reward/ability/particle residue, exact
mana/cooldown UI and normal successful5/2 groups. Generic native setup/removal
exceptions remain open; this repair does not assert a universal transaction
guarantee or immediate native deletion from a mock. Costs, successful lifetimes,
profiles/assets and hero ranks are unchanged. Contributor work stays preserved;
no Dota control, live/Workshop promotion or remote push performed.

## A030 — P2: passive HUD uses an obsolete40-hero lookup and retains old icons

**Cause/impact.** The active manifest loads `wave_hud.xml` and its mirrored
`wave_hud.js`. That script duplicates a40-entry hero-to-passive map instead of
using the authoritative generated roster already published by setup. Comparing
it with current NPC KV proves six wrong bindings: Wraith King skeletons instead
of Vampiric Aura, Phantom Assassin Fan of Knives instead of Immaterial, Zeus
Heavenly Jump instead of Static Field, Witch Doctor Voodoo Switcheroo instead of
Gris-Gris, Bristleback Hairball instead of Warpath and Luna Lunar Orbit instead
of Moon Glaives. The other16 roster heroes have no binding at all (Necrophos,
Sand King, Dawnbreaker, Oracle, Gyrocopter, Lifestealer, Mars, Kunkka, Death
Prophet, Abaddon, Magnus, Bloodseeker, Queen of Pain, Disruptor, Spectre, Winter
Wyvern). The updater does nothing when lookup fails, leaving a previously
created icon and mouse handlers active after hero/data changes. An old tooltip
also survives a change between two mapped heroes until another hover.

**Scope/classification.** Presentation binding only; no skill implementation,
KV, localization, rank, free-point, native Innate flag, asset or ability
KEEP/TUNE/PVE-CONVERT/REPLACE classification changes. Existing hero evidence
gates remain pending. The Enfos fifth ability stays distinct from Dota's innate.

**Research/evidence.** Source flow is NPC `Ability1`–`Ability5` → `tools/roster.mjs`
→ `heroes/roster.lua` → setup's five `hero_selection_state/roster_<role>` chunks.
Existing hero selection already decodes numeric-key network arrays. MCP's
current Panorama API documents `Entities.GetAbilityByName(entity,name)` and
`Panel.ClearPanelEvent(event)`; reference-only searches locate name-based
ability lookup in Aghanim's Pathfinders `custom_chat.js:46` and Boss Survival
Adventure `effects.js:214` (missing result `-1`). No code/assets imported. The
official Valve Panorama API page returned403; the internet lookup did not
establish engine acceptance. Installed Dota remains6996/SourceRevision11274611;
this source defect is independent of native ability balance. Do not infer native
Innate ownership or authored passive identity from an arbitrary runtime slot.

**Reproduction/repair.** Eight JS VM cases initially fail across both mirrors:
`%TEMP%/enfos-passive-hud-before-2026-11-25.log`. They execute the actual HUD
tick/icon/tooltip code with API boundaries mocked; no real client reproduction
is claimed. Remove the hard-coded map. Resolve the fifth authored name from the
existing server roster, require a valid local hero and successful name-based
ownership lookup, and reuse the existing half-second refresh. Numeric network
keys and normalized JS arrays both work. Missing metadata/entity/ability retires
the custom icon and handlers, hides the old ability tooltip and clears this
override's native/facet icon visibility. Switching to another valid passive also
hides a previous tooltip. Reuse one custom icon; add no polling loop, remote
request, global entity scan or server state. Work is bounded by the56 roster
entries and five role chunks, without caching stale metadata.

**Source verification.** `tools/tests/passive_hud.test.mjs` covers every current
NPC Ability5 plus icon/tooltip identity in each mirror, metadata arriving after
panel creation, hero replacement, invalid entity, absent owned ability, unknown
hero, tooltip retirement, single-icon reuse and normalized arrays. With existing
HUD release tests,11 cases pass:
`%TEMP%/enfos-passive-hud-after-2026-11-25.log`. The new tests are included in
the normal checks command. Model/resource validation exits0:
`%TEMP%/enfos-model-check-2026-11-25-passive-hud.log` (303ability icons and318
literal runtime resource paths resolve; this is presence, not rendering proof).
Final full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-passive-hud.log`. All seven protected
contributor sentinels match the inventory (with the recorded A019 fixture-only
normalization); contributor hunks remain unstaged.

**Owner runtime pending.** Cold-load and reconnect in actual Dota, normal late
replication and Tools hero replacement; verify the native `InnateDisplay` host,
all affected icons/tooltips, hover changes/cleanup and native icon visibility
when there is no matching Enfos hero. Verify the existing free passive rank and
rank-up HUD independently; VM lookup results do not establish native alias
replication, layout or C++ acceptance. Broader UI/server transition coverage
remains open. No Dota control, publication or remote push is performed.

## A031 — P2: economy transfer roster is one-shot and ignores late local identity

**Cause/impact.** The active `economy.xml` loads `economy.js`, whose only
`UpdateTeammateList` call is a single scheduled callback one second after load.
Opening the dialog only toggles a CSS class. No team/name/member change can
update the list afterward, and no retry occurs if team data was unavailable at
that first callback. Existing transfer rows can therefore be absent or stale.
The separate initial economy snapshot is read once for the then-current local
ID. If a valid player's table arrives while that ID is unavailable, its event
is ignored; later obtaining that ID does not reread the already-delivered
balance. Reproduction injects these timing boundaries rather than assuming an
observed native event order. Server transfer callbacks still reject cross-team
requests; this is a usability/state-recovery defect, not a bypass of that check.

**Research/reproduction.** Trace from manifest/layout → panel button and
one-shot callback → `Game.GetPlayerIDsOnTeam`/name rendering → per-row closures
→ existing `enfos_transfer_gold/lumber` callbacks. The server retains identity,
phase, pause/end, same-team, sender-connection, amount and funds checks; bonus
Lumber remains unavailable for transfer. `GAME_DESIGN_MASTER.md`§20 requires
teammate transfers and architecture§11 requires restoration of authoritative UI.
MCP's current Panorama API confirms `Game.GetPlayerIDsOnTeam(team)` and
`Players.GetTeam(player)`. Installed Valve Overthrow
`content/dota_addons/overthrow/panorama/scripts/custom_game/multiteam_hero_select_overlay.js`
reads the same membership API and updates selection via its own notifications;
that selection-only event contract is not assumed for this HUD. Reference-only
library lookup also locates membership reads in Aghanim's Pathfinders; no code
or assets imported. Internet search for the exact official membership/event
pair returned no results. Installed build6996/SourceRevision11274611 is unchanged.
No engine timing guarantee or native regression is inferred from those sources.

Ten initial VM cases across both JS mirrors fail before repair:
`%TEMP%/enfos-economy-hud-before-2026-11-25.log`. Opening after late team data
leaves zero rows instead of the known teammate; later refresh attempts encounter
the consumed one-shot callback; late local identity leaves the counter absent.
These execute production JS with native UI/network boundaries mocked.

**Repair.** Opening the panel immediately reads the local server snapshot and
current membership. Replace the one-shot callback with one self-scheduled,
one-second refresh: query the current snapshot and roster while open, and reread
the snapshot if local ID changes even when closed. Closed panels skip team
queries. Sort the bounded team IDs and compare local ID/team/recipient IDs/names
before rebuilding rows, preserving unchanged panel identity and avoiding focus
churn from recurring deletion. Unknown local ID and nonplaying teams yield no
transfer recipients. Closing/reopening does not create a second timer. Existing
preset closures, server events, amounts, balances and money validation remain
unchanged; reads do not send server requests or grant/reset currency.

**Source verification.** Twelve final lifecycle cases (both mirrors) plus
existing bonus-Lumber and server economy-lifecycle regressions pass31 tests:
`%TEMP%/enfos-economy-hud-after-2026-11-25.log`. Assert delayed initialization,
membership/name changes, opponent/self exclusion, team/spectator transitions,
64 stable refreshes without rebuilding, order-only changes,16 closed ticks
without membership queries, immediate reopen, exact one-event preset payload,
existing restricted-balance display recovery and no request during refresh.
Normal checks include the new tests. The model/resource check exits0:
`%TEMP%/enfos-model-check-2026-11-25-economy-hud.log`; resource presence does not
prove rendering or native UI behavior.
Final full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-economy-hud.log`. All seven protected
contributor sentinels match the inventory with A019's documented normalization;
contributor hunks remain unstaged.

**Owner runtime pending / remaining UI scope.** Verify actual cold-load and
reconnect delivery, native team membership replication, dialog focus/hover,
panel close/reopen and one successful transfer to the displayed recipient.
Runtime tests must still prove the server balances/restriction and pause/end
rejection. Existing custom-amount inputs are absent despite the design's
presets-plus-custom requirement; remaining hard-coded currency/Tome labels also
need further implementation/localization review. This focused lifecycle repair
does not mark the economy UI or broader whole-code goal complete. Contributor
changes remain protected; no Dota control, remote push or live publication.

## A032 — P2: approved custom-amount transfers have no player input

**Gap/call flow.** `GAME_DESIGN_MASTER.md`§20 requires presets plus custom
amounts for teammate Gold/Lumber transfers. The actual economy dialog creates
only500G/10L buttons. Existing JS helpers and registered server callbacks already
accept an amount; no field or submission control exposes that path. A031
records this independently of its lifetime repair. Complete the approved input
feature using those existing handlers, without another economy service/event
or changing conversion, costs, transfer tax or currency permissions.

**Research/reproduction.** Read layout/CSS/JS, `EconomyManager`'s two transfer
functions/listeners, `lib/validation` and the A003 bonus-ledger source/tests.
Current amount validation already caps at100000000 and rejects nonpositive or
nonfinite values. The UI additionally requires a whole-number string instead
of silently flooring decimals. MCP documents `TextEntry.text`, `SetMaxChars`,
`RaiseChangeEvents` and `SetPanelEvent`. Reference-only search finds dynamic
TextEntry creation and `ontextentrychange` in Boss Survival Adventure
`casv2/js/space_key_handler.js:121–130`; its unrelated key-handler implementation
is not imported. Installed Valve workshop_testbed has a commented TextEntry
example; that is discovery, not working runtime proof. The official Controls
page could not be fetched and internet results did not provide usable additional
evidence. Installed build6996/SourceRevision11274611 is unchanged.
Six new cases fail before implementation, while all12 A031 controls pass:
`%TEMP%/enfos-custom-transfer-before-2026-11-25.log`. The failure is the absent
per-recipient input, not a fabricated native engine behavior.

**Implementation.** Add a header and second row to each existing teammate card:
one empty TextEntry and explicit localized Gold/Lumber buttons. The32-character
entry limit is only a UI bound; digits, positive whole value and the server's
existing100000000 limit are checked before sending. Invalid input raises the
existing localized Dota HUD error event. The client sends only recipient/amount
on the existing event; native transport supplies sender identity. No Enter
submission, typing mutation, optimistic balance edit, automatic repeat, new
server grant or success claim. Inputs remain after a click, since only the
server can accept/reject it. Exact same500G/10L presets remain, with localized
labels replacing their former hard-coded currency suffixes.

Same-owner input drafts survive ordinary name/member refreshes. Draft storage
is pruned to current teammates and reset on local player/team changes. Existing
unchanged rows still retain identity. The team-list region has a240px scroll
limit so additional input rows do not grow without bound. Seven new strings
exist in EN/TR/RU/zh-CN and all12 generated localization mirrors. This does not
finish the broader conversion/Tome label audit.

**Source/integration verification.** `tools/tests/economy_hud_lifecycle.test.mjs`
now has20 cases across both JS mirrors; with existing bonus and server lifecycle
coverage,39 tests pass:
`%TEMP%/enfos-custom-transfer-after-2026-11-25.log`. Tests drive actual generated
buttons/input handlers, not just call a new helper. Reject13 invalid input forms;
accept1, trimmed837, zero-padded17 and100000000. Check exact target/payload,
absence of client PlayerID, no submission on typing/refresh, draft preservation/
ownership reset/pruning and localized controls plus12 generated resources.
Actual UI-produced837G/17L requests feed registered production Lua callbacks:
sender/recipient Gold becomes9163/937, no tax; sender23L including3bonus becomes
6L including the same3bonus, recipient5L becomes22L. A subsequent4L request is
rejected because only3ordinaryL remain. Existing lifecycle regressions retain
pause/end/reconnect policy and the restricted-funding sale/refund checks.
Native API boundaries are mocked; this is not an actual multiplayer transfer.

**Native compilation.** Compile only economy XML/CSS/JS via installed Valve
resourcecompiler after verifying the existing content junction resolves to this
workspace. The XML build lists those dependencies and reports1compiled/0failed;
explicit CSS/JS follow-ups report0compiled/0failed/1skipped each. All three
outputs are newer than their sources. Log:
`%TEMP%/enfos-custom-transfer-compile-2026-11-25.log`.
The compiler's existing shutdown diagnostic is `Leaked KeyValues blocks:164`;
it is not a Lua error or an engine acceptance result. Generated ignored outputs:

| Output under game/panorama | SHA256 |
| --- | --- |
| layout/custom_game/economy.vxml_c | 369fc6270f1d909be926683a7122a5abd707e140fd1218c5f0ca7dcd83070f0f |
| styles/custom_game/economy.vcss_c | 9acda45440495dab8fdc3b2d7cf355d0a5d146758b9cf83d15ea6bcc4f406f7a |
| scripts/custom_game/economy.vjs_c | 44ca66af9fd1840494f3ab620d79e978560780723d535d5f9f348088221c97ff |

The separate model/resource validator exits0:
`%TEMP%/enfos-model-check-2026-11-25-custom-transfer.log`.
Final full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-custom-transfer.log`. Seven contributor
sentinels match their preserved hashes with A019's recorded normalization, and
the approved map SHA256 remains unchanged. Only the seven new translation
entries changed in each generated locale file; contributor hunks stay unstaged.
No map rebuild, Dota launch/control, Workshop package/upload or live promotion.

**Owner runtime pending.** Verify native text input/focus, mouse activation,
maximum/invalid paste handling, localized errors/label fitting, roster scroll
at supported resolutions, native change-event delivery/draft retention and
actual one-click money movement with pause/end/team/funds rejection. Compile
success and VM/Lua execution do not prove any of these runtime gates. Shared
server input hardening and remaining UI gaps remain part of the broad audit;
no claim of whole-code, economy or gameplay acceptance.

## A033 — P2: economy IDs reach native int APIs before shape/ledger validation

**Cause/impact.** Transfers accept a client-supplied `recipient_id` and pass it
directly to `IsValidPlayerID`, which requires an int. Conversion/Tome sender
guards similarly check nil/native validity without checking type, integral value
or the ledger domain. Ascended eligibility checks only numeric type; its sale
callback queries the hero before the service can validate an ID. Numeric strings,
tables, fractions, nonfinite or extreme values can therefore reach native int
boundaries. Native validity alone also does not express the smaller initialized
economy-key domain. This is a source/API-contract defect, not evidence of a
particular native coercion, crash or observed in-game exploitation. Client
recipient input and synthetic malformed sender/direct-call tests are distinct;
the latter do not prove a client can spoof the transport's PlayerID.

**Research.** Trace actual seven registered callbacks, both transfer helpers,
conversion/Tome/Ascended methods and the two native-backed lookups. Economy
initializes IDs0..`DOTA_MAX_TEAM_PLAYERS-1`, falling back to24 slots. MCP's
current `IsValidPlayerID` signature takes int; the
[generated server API](https://docs.moddota.com/lua_server/) corroborates it.
MCP and [server limits](https://docs.moddota.com/lua_server_enums/) define24
non-spectator players versus64 connected players including spectators. These
are declared counts, not proof of a particular lobby's live ID allocation or
native conversion behavior. Installed Dota remains6996/SourceRevision11274611.
The existing setup and Boon predicates check numeric/integral IDs but do not
fully handle infinity/range; Spellbringer has a numeric-type gate. Those other
systems are follow-up scope, not silently certified or rewritten by this unit.
Reference-library lookup for a matching `function IsValidPlayerID` helper found
no reusable implementation. No external code/assets imported.

**Reproduction.** `tools/tests/economy_player_ids.test.mjs` runs real Lua services
and callbacks with native boundaries mocked to their documented int contract.
Four rejection suites fail before repair, with one additional independent
outside-ledger case failing when an engine-valid24/63 fixture is accepted by
Gold conversion and creates an uninitialized ledger key. The normal first/last
slot control passes. Log:
`%TEMP%/enfos-economy-player-ids-before-2026-11-25.log` (5fail/1pass).
The outside-ledger fixture deliberately supplies funds/native validity; it does
not claim real spectators have that balance/team/entity. Strict native int
fixtures demonstrate the unsupported argument path, not the engine's exact
handling of an unsupported value.

**Repair.** Add `Validation.PlayerID`: numeric, nonnegative, integral, below the
same declared limit used to initialize economy ledgers, then native validity.
Type/range comparisons short-circuit NaN, infinities and extreme values before
floor/native calls. Do not coerce numeric strings into a different Lua key.
Use it in both conversions, both transfer endpoints, Tome purchase, Ascended
eligibility and direct sellback. The registered Ascended sell callback checks
before its early hero/slot lookup. Preserve existing phase/pause/end, connection,
same-team, ownership, amount, funds, provenance and item checks. No transport
rewrite, new cooldown/rate policy, account state or currency rebalance.

**Verification.** Six new cases cover14 malformed/outside/native-invalid ID
variants through direct services and seven registered callbacks; rejected calls
perform no Gold/Lumber/bonus/stat/item mutation or malformed native int call.
No orphan ledger keys. Native-invalid occupied-range slots still reject;0/23
retain untaxed837G/17L transfer, both conversions, Tome stats/count and Ascended
eligibility with original bonus balances. Together with economy lifecycle,
custom transfer UI and bonus-ledger regressions,45 tests pass:
`%TEMP%/enfos-economy-player-ids-after-2026-11-25.log`.
The normal check command now includes the new file. Its final full log reports
zero failed checks and both final native Boss mock gates pass:
`%TEMP%/enfos-all-code-audit-2026-11-25-economy-player-ids.log`.
Model/resource validation exits0:
`%TEMP%/enfos-model-check-2026-11-25-economy-player-ids.log`.

**Owner runtime pending / audit limits.** Confirm ordinary native transport IDs,
valid first/last-slot behavior, spectator/nonplaying transitions, rejection of
malformed recipient requests without VConsole errors and no resource changes.
Actual out-of-contract engine coercion need not be relied on after this guard;
it has not been measured. This predicate does not replace active-team/connection
or sender-authentication policy, certify non-table event envelopes, other custom
request handlers or rate limits. Remaining voting/setup/Spellbringer boundaries
stay open for contextual review. No Dota control, remote push or publication.

## A034 — P2: Boon HUD freezes its countdown and mislabels card definitions

**Source defects.** The active Boon layout starts `TimerNumber` at literal10s
and `TimerBar` at100%; JS never updates either, despite receiving a server
`expires_at`. Every card shows a hard-coded stack cap3, including one-time
Unique/Pact cards capped at1. Category labels are static offensive/defensive
placeholders and tags are never populated from definitions. Four actual category
labels are absent from locales. Finally, the initial team snapshot is read only
once: late local identity/team data can leave an existing vote unavailable or
the previous team visible. A034 repairs this coherent presentation unit;
incomplete request-ID hardening from A033 remains separate follow-up scope.

**Trace/research.** Manifest → `boon_vote.xml`/CSS/JS → `boon_state/team_<team>`
→ server `OpenVote`/`SyncNetTable` → unchanged `CastVote`/`ResolveVote`/`ApplyBoon`.
The server already records an absolute deadline from `GameRules:GetGameTime`.
MCP confirms client `Game.GetGameTime`; installed Valve Overthrow's
`multiteam_hero_select_overlay.js:89` subtracts that clock from a native deadline
and refreshes with a0.1s scheduled callback. Reference-only search finds the same
clock in Aghanim's Pathfinders `aghanim_top_bar.js` for displayed timers. No code
or assets imported. Internet search for an official Panorama/pause explanation
returns no result; native pause/cross-clock behavior is explicitly pending.
Installed Dota remains6996/SourceRevision11274611. Existing Boon gameplay
classification/effects are unchanged; this is metadata and UI state, not a hero
ability conversion or a balance change.

**Before-repair proof.** Twelve new Lua/VM/localization cases fail:
`%TEMP%/enfos-boon-hud-before-2026-11-25.log`. Source execution shows no timer
update, false cap/category presentation, absent metadata, missing labels and no
identity recovery. An additional two-mirror test exposes clicking the old
team's card before the next identity refresh:
`%TEMP%/enfos-boon-team-click-before-2026-11-25.log`. These are source/mock
reproductions, not screenshots or actual native timing observations.

**Repair.** Capture `startedAt` on vote creation; publish start/deadline and
each existing card's category/max-stack/Unique fields. Retain existing IDs,
votes, history and all award/expiry rules. A vote created before this field
existed derives its start from its existing deadline and server duration.
Render categories/caps/Pact-or-Unique tags from the snapshot; four missing
category strings are translated into EN/TR/RU/zh-CN and all12 generated mirrors.
Clear the literal10s default and define explicit badge/disabled-button styling.

The client derives remaining seconds/bar proportion from server timestamps and
the game clock. Expiry disables buttons and direct card activation but waits
for the authoritative server result; no local winner or automatic vote. Exactly
one callback chain per panel reads current state:0.1s for live votes,1s when
inactive/expired, with no callback spawned per snapshot. Local identity changes
read the existing new-team snapshot or hide old state without another network
write. Clicks whose identity no longer matches the rendered state are ignored.
Changing/repeated/queued snapshots therefore cannot reset deadlines, accumulate
timer chains or let an old timer act on another reward. No server polling loop,
new population/reward/cooldown policy or changed Boon numerical value.

**Verification.** All12 new checks and existing vote/terminal suites pass24
tests: `%TEMP%/enfos-boon-hud-after-2026-11-25.log`. Actual Lua publication is
checked for every authored definition against its category/cap/Unique fields.
Both production JS mirrors execute deadline/bar/expiry,20s replacement duration,
40 repeated snapshots with one pending callback, frozen supplied clock, real
card labels/tags, team/local-ID snapshot recovery and pre-refresh team-change
click tests. Twelve generated localization mirrors contain all six category
labels and the existing localized seconds suffix. The legacy UI fixture now
exposes the actual clock/deadline/style API rather than requiring production
fallbacks for missing native methods.

Only changed Boon XML/CSS/JS compiled via the verified existing content junction:
`%TEMP%/enfos-boon-hud-compile-2026-11-25.log`. XML reports1compiled/0failed;
explicit style/script follow-ups each report0compiled/0failed/1skipped. The
compiler's existing `Leaked KeyValues blocks:164` shutdown diagnostic remains;
it is not a Lua or real-match result. Model/resource validation exits0:
`%TEMP%/enfos-model-check-2026-11-25-boon-hud.log`.
Final full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-boon-hud.log`. All three compiled Boon
resources are current relative to source. All seven contributor preservation
sentinels match with A019's documented fixture normalization; contributor work
remains unstaged.

**Owner runtime pending / scope limits.** Verify both-team live countdown and
server/client clock alignment through pause/unpause, queued Boss rewards,
disconnect/reconnect, late local identity, expired click behavior, text/badge
fitting and native hidden/disabled styling. Mock clock freezing is not a native
pause test. Raw displayed votes versus connected-at-resolution eligibility
still require separate review; tally/gameplay policy is unchanged here. Existing
request payload/ID/rate limits and remaining Boon effect audits are not closed.
No Dota control, map rebuild, remote Git push, packaging or live publication.

## A035 — P1: many selectable Boons have no effect; Quickening implementation

**Global inventory / remaining scope.** Reviewing all27 definitions against
actual consumers exposes16 previously unrecorded definition-only effects:
war_training, quickening, arcane_knowledge, execution_training, boss_slayers,
battle_rhythm, vitality, reinforced_armor, arcane_protection, recovery,
second_wind, resilience, swift_response, field_medicine, blood_pact, greed_pact.
Definitions, votes/history and four-language promises exist, but no damage,
stat, healing, respawn or Pact consumer reads these values. The initial15-entry
pass omitted Greed Pact; its Gold and hostile-HP fields are also unused, making
the corrected newly found total16. Existing Reinforcement Mastery is separately
known/decision-pending and is not counted in that16. Five economy effects,
four mana effects and Emergency Seal have existing consumers; that is not their
engine certification. See the complete source/evidence inventory:
[BOON_EFFECT_COVERAGE_2026-11-25.json](BOON_EFFECT_COVERAGE_2026-11-25.json).

**Evidence/root cause.** `ApplyBoon` stores stacks/history and only dispatches
Emergency Seal, selected economy and mana refreshes. At baseline `GetBonus` has no consumers
for the16 IDs; no other server reader of `boon_state`/`teamStacks` supplies them.
The existing hero-power modifier uses a separate match snapshot, not Boon values.
Player spawn applies that power/passive/level pipeline but no team Boon modifier.
Thus voting can select a promise whose actual modifier/combat effect is absent.
This is a missing runtime integration, not grounds for changing the approved
percentages or claiming balance from static numbers. All missing effects remain
open until individually implemented and verified; no bulk generic multiplier.

**Focused authorized repair.** Implement Quickening first: its declared25
attack-speed units per stack, ordinary3-stack cap and whole-team hero scope are
unambiguous. Keep all Q/W/E/R/D skills and classifications intact; this is an
external match Boon, not a hero-kit rewrite. Four representative source pilots:
Sven melee/Tank, Lina caster/Mage, Dazzle Support, Sniper ranged/Carry. Their kit
code is unchanged; source pilots and the56-name attachment loop do not replace
individual kit/engine acceptance. Second Wind conflicts with the later fixed
normal-death curve; an owner question is pending and no respawn change is made.

**Research/reproduction.** Native first: MCP documents AddNewModifier, the flat
attack-speed property/callback, SetHasCustomTransmitterData and
SendBuffRefreshToClients. The
[generated server declarations](https://docs.moddota.com/lua_server/declaration)
corroborate that modifier interface. Existing `heroes/modifier_hero_power.lua`
uses the same native property/transmitter pattern. Reference-only query locates
the standard attack-speed callback in Aghanim's Pathfinders creature modifiers;
no source/assets imported. Six new actual-Lua cases fail before repair:
`%TEMP%/enfos-boon-quickening-before-2026-11-25.log`. In particular, actual
Quickening grants succeed/store ranks while the selected pilot hero's modifier
attack-speed contribution remains0 instead of25/50/75. Other absent effects
are established by call-flow/source inventory, not invented combat simulations.

**Implementation/lifetime.** The Boon manager links one match-owned hidden
modifier, refreshes the chosen team's bounded player slots on acquisition and
previously affected teams on reset, and restores a single hero through the existing spawn hook.
Require the actual selected real player hero on a playing team; exclude Bosses,
illusions, clones/doubles and unselected entities. The modifier declares only
the native flat attack-speed property, persists on death, cannot be purged or
duplicated to illusions, and transmits its server-owned value to the client.
Equal refreshes do not add/refresh again. Reset removes only this modifier; no
HP/Mana writes, skill changes, inventory changes, entity scan, summon, thinker,
VFX/SFX or new precache dependency. Choice/history remains the existing localized
presentation. Failed native attachment returns false/logs; a subsequent spawn or
explicit refresh can retry without granting stacks/history again. There is no
new automatic failure-retry service or native timing guarantee. The match
snapshot records `boonHeroVersion` and initialization logs that effect version.

**Verification.** Six new regressions plus existing vote/lifecycle, bonus-Lumber,
economy lifecycle and spawn-failure suites pass49 tests:
`%TEMP%/enfos-boon-quickening-after-2026-11-25.log`. Cover rank cap,
four pilot names, opponent isolation, one modifier,16 repeated actual spawn
events without another award, reset preserving unrelated item modifiers,
ownership/exclusions, failed-add recovery, authoritative client transmission
and56 roster names through the same binding. This is mocked native execution;
it does not measure attack rate, cap interactions or engine replication.
Resource validation exits0:
`%TEMP%/enfos-model-check-2026-11-25-boon-quickening.log`.
The initial full run exposes three failing groups because fresh zero-stack Init
unnecessarily queried generic non-hero economy fixtures. Preserve strict hero
guards and change reset cleanup to visit only previously accepted Quickening
teams; fresh initialization has no owned hero modifier to clean. No fixture
API was weakened or made to impersonate a hero. Initial failure log:
`%TEMP%/enfos-all-code-audit-2026-11-25-boon-quickening-initial.log`.
Final full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-boon-quickening.log`. All seven protected
contributor sentinels match with A019's recorded fixture normalization. No new
Panorama source/assets require compilation in this unit.

**Still open / owner runtime.** After this focused repair,15 of the newly found
16 effects remain definition-only; Reinforcement Mastery is also still pending
separately. Verify actual25/50/75 native AS, item/hero skill coexistence and cap,
no opponent/illusion/Boss benefit, native refresh/death/reconnect and client stat
visibility on the four pilots. Other skills/modifiers/assets are unchanged and
not newly certified. No guessed balancing, native revival override, new owner
decision, Dota control, remote push or publication. This P1 finding stays open
for the remaining effect integrations and all required engine gates.

## A036 — P1 continuation: four more promised passive Boons have no property hook

**Evidence/scope.** A035's27-definition ledger shows Reinforced Armor, Arcane
Protection, Resilience and Swift Response as definition-only. Their unchanged
four-language promises/definitions specify5armor,15%magic resistance,25%status
resistance and30movement speed per stack, each capped at3. `ApplyBoon` currently
refreshes only Quickening's native stat effect, and its modifier declares only
attack speed. Five added tests fail before repair while the six Quickening
controls pass: `%TEMP%/enfos-boon-passive-stats-before-2026-11-25.log`.
The actual grant stores ranks but contributes0 instead of each promised stat.
This unit adds those four explicit adapters; no hero Q/W/E/R/D implementation,
numeric curve, health/regen/heal policy or native cap is changed.

**Native research.** MCP's current modifier enum maps the symbolic native
properties to their exact callbacks: physical armor bonus, magical resistance
bonus, stacking status resistance and flat movement-speed bonus. The installed
6996/SourceRevision11274611 server DLL contains all four symbol strings, SHA256
`7fa59ee021d8da607a8524d2a4eeb861b767663c5beee935dac1feff5caf0534`.
[Generated native enum documentation](https://docs.moddota.com/lua_server_enums/)
corroborates the symbolic property/callback names, but its numeric ordinals
are older than the configured MCP enum. Production references native globals,
never copies those numeric ordinals; tests use the configured SDK fixture.
Existing hero modifiers use the same callbacks. Reference-only lookup finds
status-resistance handling in Aghanim's Pathfinders' NPC extension; its manual
combination algorithm is not imported. Native engine stacking/caps remain
authoritative. Symbol presence/API fixtures do not prove native execution.

**Implementation.** A small pure-data `boons/hero_effects.lua` registry maps only
five supported IDs (including Quickening) to cached fields/native properties.
There are no balance numbers in this adapter registry; the existing definitions
remain the numerical source. Acquisition, refresh, reset and late spawn reuse
the selected-hero ownership path from A035, still one hidden persistent modifier
per hero and no thinker/global entity scan. Reset now detects any previously
active supported stat, so a team with armor/movement alone is cleaned correctly;
fresh zero-stack initialization still performs no actor scan. Identical five-
field refreshes are idempotent. Native declared functions and server/client
custom transmission now carry all five fields. The match snapshot records
effect version `boon-hero-effects-2026-11-25-2` through its existing version key.
No damage/CC-duration arithmetic, movement/attack cap override or separate team
buff manager. Other missing Boons are not approximated by these properties.

**Verification.** Expanded `tools/tests/boon_quickening.test.mjs` has11 cases:
the prior six, independent rank1/2/3 cases for each new effect without another
Boon, and a combined-property/late-hero/client-transmission/reset case. All four
selected pilot names retain their own resource/skill state and the opponent
receives none. Each new effect alone creates one modifier per hero, refreshes
that handle on further ranks, rejects a fourth rank and removes cleanly on
reset without requiring Quickening. Combined properties remain50AS/10armor/
30MR/50SR/60MS at rank2, representing native callback contributions, not final
engine totals. The five native properties are registered and all fields reach
the client fixture. No new data path changes rank points, HP/Mana or kits.
With existing vote/lifecycle/economy/bonus/spawn-failure coverage,54 cases pass:
`%TEMP%/enfos-boon-passive-stats-after-2026-11-25.log`.
Resource validation exits0:
`%TEMP%/enfos-model-check-2026-11-25-boon-passive-stats.log`.
Final full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-boon-passive-stats.log`. Seven protected
contributor sentinels match with A019's documented normalization. No Panorama
or asset source changes require compilation in this unit.

**Remaining scope / owner runtime.** The shared effect ledger now records11
newly found definition-only effects still open, with Mastery separately pending.
Second Wind's pending decision is unchanged. Fully reload before testing the
changed modifier declaration set; hot-refresh success is not assumed. Verify
native armor/MR/SR/MS totals, movement cap, actual damage/disable-duration
behavior, interaction with items/native skills, client stat refresh and death/
reconnect on the four representative pilots. Source mocks do not simulate these
native semantics or certify56 hero kits. No new visible asset/FX/sound or locale
value is needed for these existing passive promises. No Dota control, remote
push, Workshop/live publication or completion claim for the broader P1 gap.

## A037 — P1 continuation: Vitality and Field Medicine have no health properties

**Baseline/reproduction.** The effect inventory marks both definitions as
unconsumed. Existing promises specify250maximum HP and20%healing/HP-regeneration
effectiveness per stack, each capped at3. Before repair, the actual grant stores
ranks but the shared modifier supplies no such native component. Three added
cases fail while the preceding11 stat controls pass:
`%TEMP%/enfos-boon-health-before-2026-11-25.log`. Existing resources and skill
state are retained; there is no invented combat/healing simulation in this proof.

**Scope/native research.** Bind Vitality to the native flat health-bonus property.
Operationalize the team-restoration promise on its buffed hero beneficiaries:
Field Medicine contributes received-heal amplification and HP-regeneration
amplification, without also adding an outgoing caster coefficient. The four-
language description now explicitly says allied heroes' healing received and
regeneration; its20%/three-stack numbers are unchanged. This is a match-owned
passive modifier, not an individual hero ability rewrite. Dazzle's dossier/
instructions and existing received-healing modifier provide contextual reference;
no Dazzle/Mars skill, ability identifier, kit decision or resource is modified.

MCP confirms the exact health/received-heal/regen property names and callbacks;
the installed6996 server DLL contains all three property symbols (same native
binary hash as A036). Existing hero-power and Dazzle/Mars modifiers use those
native interfaces. MCP documents `Heal(amount,inflictor)` and reference-only
lookup locates Oracle Rain of Destiny's received-heal callback in World of Dota.
No implementation/assets imported; the current primary API declarations cited
in A035 remain the interface reference. Symbol/property discovery does not
establish exact native healing, HP-deficit or stacking behavior; those require
owner engine verification. No arbitrary direct HP fill or manual healing formula.

**Implementation.** Add three explicit native-property adapters for two Boons
to the same data-driven registry and persistent selected-hero modifier. All
numeric values/rank caps still come from existing definitions. The established
acquisition/reset/spawn ownership gates, one-modifier lifetime, eight-field
server/client cache and idempotent comparison apply without another manager,
thinker or entity scan. The Field Medicine definition maps to two distinct
native channels; acquisition still invokes one team refresh. Direct `Heal`,
`SetHealth`, `SetMana`, attribute/point or inventory writes are not added.
Native maximum/current-HP adjustment remains the engine's responsibility.
Advance the snapshotted effect version to `boon-hero-effects-2026-11-25-3`.
Generate all12 locale mirrors after clarifying the existing description key.

**Source verification.** The expanded stat suite now has14 cases. New cases
check Vitality's250/500/750 property, no source-level refill across16 identical
refreshes or an unrelated Quickening acquisition, Field Medicine's20/40/60
target-heal/regen coefficients with no additional outgoing property, fourth-rank
rejection, same/opposing-team behavior, reset, a late selected Dazzle handle and
authoritative client fields. They assert no explicit resource/point writes; the
native boundary is mocked and no real max HP/heal result is claimed.
Together with existing lifecycle/vote/economy/bonus/spawn-failure coverage,
57 tests pass: `%TEMP%/enfos-boon-health-after-2026-11-25.log`.
Generated localization is synchronized. Resource validation exits0:
`%TEMP%/enfos-model-check-2026-11-25-boon-health.log`.
Final full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-boon-health.log`. All seven protected
contributor sentinels match with A019's documented normalization. Each of the
four authored locales/twelve generated mirrors changes only the one clarified
Field Medicine description. No Panorama layout/script/style compilation is
needed; modifier declaration changes require owner full reload.

**Owner runtime / remaining scope.** After full reload, verify actual max/current
HP on full-health, wounded and dead heroes; no free refill from repeated spawn
or unrelated Boon refresh; item/hero coexistence; native heal/regen results and
their engine stacking/caps; death/reconnect/client visibility and all exclusions.
Do not equate component coefficients with measured final healing. Individual
custom ability routes that directly set HP versus native healing remain part
of the hero audit; they are not silently reclassified by this modifier.
Nine newly discovered effects remain absent, plus Mastery separately pending;
Second Wind's owner question is unchanged. No new asset, VFX/SFX, hero KV, native
revival change, Dota control, remote push or Workshop/live publication.

## A038 — P1 continuation: War Training and Boss Slayers have no damage consumers

**Baseline/reproduction.** Both definitions grant ranks/history but no outgoing
damage component. Existing localized promises are10% PvE-creature damage/rank
and25% Boss damage/rank, each capped at3; those numbers remain unchanged. Six
new cases fail against the unmodified source while14 earlier stat/restoration
controls pass: `%TEMP%/enfos-boon-pve-damage-before-2026-11-25.log`.

**Scope and research.** Extend the existing selected-real-hero match modifier;
no Q/W/E/R/D, hero KV or kit classification changes. WaveManager creates neutral
enemies with no player owner and tags the actual wave Boss `isBoss=true` even
though its native entity is a hero. Native Boss summons may lack wave metadata.
Spellbringer's `defendingTeam` is also assigned to friendly player reinforcements,
so that tag alone cannot establish an eligible hostile. There is no existing
global damage filter to replace or chain. PvE eligibility uses hostile team,
native creep classification or canonical Boss identity, plus current absence
of player ownership/control. Allies, player heroes/units, illusions, buildings,
couriers and stale targets are excluded. Boss Slayers requires the actual Boss;
a Boss's ordinary summon can benefit only from War Training. Converted creatures
cannot keep PvE eligibility merely because their old wave tags remain.

MCP documents the native outgoing-total-damage callback, `IsCreep`,
`GetPlayerOwnerID` and `IsControllableByAnyPlayer`; the latter alone excludes only
non-bot player control, so owner ID is checked as well. Current primary generated
[API declarations](https://docs.moddota.com/lua_server/declaration) expose that
callback. Valve's method page returns403, not affirmative engine evidence. The
ModDota TypeScriptDeclarations revision `df7722b560d5c616f7b2f6be42480aa5053baec8`,
`packages/dota-lua-types/types/api-types.generated.d.ts`, explicitly declares the event's
native `target` handle (distinct from damage-instance `unit`). The
configured SDK has the symbolic property at46; production uses the symbol, not
that cached ordinal. Installed build6996/SourceRevision11274611, Nov24 17:06:56,
server DLL SHA256 `7fa59ee021d8da607a8524d2a4eeb861b767663c5beee935dac1feff5caf0534`,
contains the property and three target-API symbols. Existing Enfos native-scaling
modifiers use the outgoing-total callback. Reference-only inspection of World
of Dota2880603428, `heroes/npc_dota_hero_chen_custom/chen_creep_innate.lua`,
confirms its `params.target`/team pattern. The corpus has no runtime/version
certification here; no external implementation, balance data or assets imported.

**Implementation.** Register two explicit definition-backed damage fields in
`boons/hero_effects`. The same bounded grant/reset/spawn path owns their values,
client transmission and idempotent refresh. Declare the shared native damage
property once. One server-only callback returns the sum of eligible Boon
percentage contributions (rank1 War Training10 plus Boss Slayers25 gives35
against a Boss). Native engine stacking with other modifiers, damage flags and
mitigation stay native; no recursive `ApplyDamage`, post-hit event, new filter,
global entity scan, timer or target lifetime cache. Skip target evaluation when
neither damage Boon is present. Match snapshot advances the existing
`boonHeroVersion` to `boon-hero-effects-2026-11-25-4`. Existing localized promises
remain accurate, with no new visible string/asset to generate or compile.

**Source validation.** The shared stat/damage suite now has20 cases. New coverage
checks ranks1/2/3 and cap/reset without another Boon, four selected pilot heroes
and no opponent grant, ordinary creeps/native hero Bosses/untagged Boss summons,
one property registration, current conversion ownership, ineligible target
classes, nil/deleted handles, client-side exclusion, attack and magical/pure
spell inputs, no second damage event, health/stat coexistence, late selected
hero restore and authoritative transmitted fields. These are callback component
and lifecycle tests; they do not invent a C++ combat simulation or certify
individual hero kits. Focused and final verification results are recorded below.

The first full check exposes an unrelated shop-only fixture left in
`PlayerResource.heroes` by the preceding sellback test. The now-implemented War
Training correctly enters selected-hero refresh, where that incomplete table
lacks native `IsRealHero`. Isolate the vote/cap test group as pre-selection
(empty selected heroes), retaining every assertion and the dedicated20-case
real-hero-effect fixture. Do not weaken the production ownership guard or claim
the mock was an engine crash. Initial full log exits1 with that one failure:
`%TEMP%/enfos-all-code-audit-2026-11-25-boon-pve-damage.log`. After fixture
isolation all46 Lua behavior tests reach their completion marker:
`%TEMP%/enfos-boon-pve-damage-lua-behavior-2026-11-25.log`. The focused integration
suite passes63 cases:
`%TEMP%/enfos-boon-pve-damage-integration-2026-11-25.log`.

**Final verification.** The repeated full `npm run check` exits0 with zero failed
checks: `%TEMP%/enfos-all-code-audit-2026-11-25-boon-pve-damage-final.log`.
It includes the20-case native stat/damage suite,46 earlier Lua behavior cases,
remaining regression/asset/source gates, wave-growth sanity and12 native Boss
kit/toggle mocks. The seven protected contributor sentinels match with A019's
documented normalization. Diff whitespace checks pass. No Panorama or asset
source changed, so no extra resource compilation is warranted. These passing
source/mock checks do not change any owner-runtime acceptance status.

**Owner runtime / remaining scope.** Fully reload the changed modifier function
declarations. Test actual attack/spell damage at all ranks on normal creeps,
native hero Bosses and their summons; item and native scaling-modifier stacking,
critical/pure/magical/physical routes, reflection/HP-loss/no-amplification flags,
immunity/armor/resistance, current player control and illusions. Verify repeated
spawn/death/reconnect, client presentation, dense-wave performance and VConsole.
Source predicates and coefficient tests do not establish engine classification,
final damage, native flag semantics or live balance. Seven newly discovered
effects remain absent, plus Mastery separately pending; Second Wind/Endless/count
questions remain unchanged. No Dota control, remote push or Workshop publication.

## A039 — P1 continuation: Arcane Knowledge and Execution Training have no damage consumers

**Baseline/reproduction.** At baseline `2ed5353`, both accepted definitions change ranks/history only.
The four authored locales promise12% magical ability damage per rank and30%
damage per rank to normal wave creatures below35% health, each capped at3.
The master design's broader labels do not supersede these explicit existing
magical/normal-wave promises. Eight added cases fail while the earlier20 pass:
`%TEMP%/enfos-boon-ability-execution-before-2026-11-25.log`. No numerical rebalance
or individual hero skill rewrite is authorized or needed for this repair.

**Root cause / scope.** Neither definition has a damage adapter. Execution's
threshold exists only in localized descriptions, not its data definition.
Normal-wave identity must not be inferred from creep class or wave number
alone. All three production wave-number writers were inspected: scheduled
WaveManager units, their SpecialCreeps children, and friendly Future
Reinforcements. Children inherit the wave/team tags but legitimately have no
reward and no explicit `isBoss=false`; the friendly reinforcements and their
children also inherit a wave number. The predicate therefore requires native
PvE eligibility, a positive integer wave number and valid defending-team tag,
rejects actual Bosses, and excludes Spellbringer/allied-reinforcement tags.
No reward flag is repurposed as a combat classification. This covers existing
normal-wave children without treating friendly copies or unrelated neutral camps
as scheduled waves. Current player ownership/control still overrides stale tags.

**Native evidence.** Reuse A038's installed6996/11274611 build/interface evidence;
`steam.inf` is unchanged. MCP documents `CDOTABaseAbility:IsItem/GetCaster`,
`CBaseEntity:GetHealth/GetMaxHealth` and the symbolic magical damage type.
[The versioned ModDota event declarations](https://raw.githubusercontent.com/ModDota/TypeScriptDeclarations/df7722b560d5c616f7b2f6be42480aa5053baec8/packages/dota-lua-types/types/api-types.generated.d.ts)
declare `target`, `damage_type` and optional ability `inflictor`; A038's previously
misnamed `common.d.ts` citation is corrected to this actual generated file.
Reference-only World of Dota2880603428 Track callback
(`heroes/npc_dota_hero_bounty_hunter_custom/bounty_hunter_track_custom.lua`) uses
the same outgoing-total property with typed damage category and native target.
Its source/version/runtime is not certified here. No implementation/data/assets
are imported. Production uses symbolic `DAMAGE_TYPE_MAGICAL`; the configured SDK
fixture's2 is not hardcoded into the game. This establishes interfaces, not C++
damage-pipeline, inflictor or stacking acceptance for every native ability.

**Implementation.** Extend the same selected-player modifier and one native
outgoing-total-damage callback. Arcane Knowledge contributes only when a valid
non-item inflictor belongs to the buffed hero and damage is magical. It does
not share the PvE target restriction: enemy player heroes/units/illusions may
receive this ability component, while allies and missing/deleted targets receive
none. Physical/pure spells, ordinary attacks, items and foreign/deleted
inflictors do not receive this component. Execution queries current HP/maxHP
only for eligible normal-wave targets and compares the unrounded fraction
strictly below the configured threshold. No retained low-health flag or manual
damage is added. The existing35% promise is authored as `healthThresholdPercent`
in its definition. One explicit `fixedField` adapter caches it without rank
multiplication; parameter rows are transmitted/matched but do not declare a
native modifier property. All four damage components deduplicate to the same
native property; the13-field cache uses the existing grant/reset/spawn path.
Advance the snapshotted hero effect version to `boon-hero-effects-2026-11-25-5`.
No separate manager/filter/thinker, actor scan, asset, skill/point mutation,
direct HP/Mana write or new visible string. Existing four-language promises
remain accurate and need no generated changes.

**Source verification.** The expanded28-case stat/damage suite passes:
`%TEMP%/enfos-boon-ability-execution-after-2026-11-25.log`. New cases verify each
new effect alone at ranks1/2/3 and cap/reset on four selected pilot names, no
opponent grant, source/target distinctions, exact34.9/35/35.1% and7/20 boundaries,
current-health changes and zero health/maxHP, inherited child/no-reward metadata,
invalid/missing wave/team tags, unrelated neutrals, Bosses and both types of
reinforcement tags. A nondefault40% definition remains40 at rank2, proving the
configuration path independently of the authored35 value. One property is
declared; late selected heroes, unchanged resources/points, idempotent refresh
and authoritative client fields remain covered. Combined rank1 components are
52 on a low-health normal wave creep's magical ability hit,22 at the threshold,
47 on a native hero Boss and12 on an enemy player hero; these are callback
contributions, not measured final damage. A throwing `ApplyDamage` rejects a
second damage event. With existing vote/lifecycle/economy/bonus/spawn-failure
tests,71 cases pass:
`%TEMP%/enfos-boon-ability-execution-integration-2026-11-25.log`.

**Owner runtime / remaining scope.** Reload the match before verifying the new
cached parameters. On actual selected heroes, verify normal-wave and inherited
children at just below/exactly/above35%, actual Boss/neutral/reinforcement
exclusions, magical ability attacks/ticks/procs and native inflictor attribution;
physical/pure/item routes, enemy-player/illusion scope, coexistence with native
ability and item damage modifiers, immunity/MR/armor, reflection/HP-loss/no-amp
flags and lethal-hit timing. Verify death, hero replacement, reconnect, no free
resource refill, client state, dense-wave performance and VConsole. No source
mock certifies these C++ semantics or56 individual kits. Five newly discovered
effects remain absent (Battle Rhythm, Recovery, Second Wind, Blood Pact, Greed
Pact), plus Mastery separately pending. Existing owner numeric/respawn decisions
remain unanswered. No Dota control, remote push, Workshop/live publication or
claim of complete Boon/whole-code acceptance.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-25-boon-ability-execution.log`. The native
stat/damage suite, original Lua behavior group, remaining source/asset/regression
gates, scheduled-wave sanity and12 native Boss kit/toggle mocks pass. Diff
whitespace and the seven protected contributor sentinels also pass with A019's
documented normalization. No asset or Panorama source changed, so no additional
resource compilation is required. All applicable actual Dota/VConsole gates
above remain PENDING, not inferred from these passing mocks.

## A040 — P1 continuation: Battle Rhythm has no wave window or timed properties (2026-11-26)

**Baseline/reproduction.** At `9b8c9d7`, the Unique card accepts a stack/history
entry but has no damage/movement consumer or wave-start hook. The four authored
descriptions promise35% damage and40movement for the first15seconds of each wave.
The selected-hero/native-stat architecture from A035–A039 is reused; no hero
ability/KV, rank/point or roster change. Eight new hero-window cases and one
actual WaveManager start case fail while36 preceding controls pass:
`%TEMP%/enfos-boon-rhythm-before-2026-11-26.log` (45 cases,9 failures).

**Research / lifecycle.** An accepted `WaveManager:StartWave` already defines the
authoritative start used by wave state/reporting. Boss-warning and rejected
post60 starts are distinct; native resource/creation recovery may hold the
combat deadline after this accepted start. The Boon's15second window is anchored
to that actual existing start event, not to acquisition, spawn, reconnect or
an invented kill event. MCP documents `GameRules:GetGameTime` as pause-aware and
documents `AddNewModifier`, native duration/remaining time and movement property.
Current generated [native API declarations](https://docs.moddota.com/lua_server/declaration)
expose the same interfaces. Installed6996/11274611 remains unchanged. The A038/
A039 symbol/property provenance is reused; cached SDK16 is only a fixture value.
Reference-only Aghanim's Pathfinders2208582400
`abilities/creatures/aghsfort_dragon_knight_elder_dragon_form.lua` supplies a
native constant-movement property from modifier-owned data. Its class/frames/
assets are not imported, and this corpus is not runtime certification here.
Native timed expiry is preferred over a per-hero polling thinker or an unchanged
permanent movement getter whose time-dependent value might not invalidate C++
movement caches at the deadline.

**Implementation.** The existing definition now authors its already-promised
duration15 and movement40 alongside damage35. Each accepted forward wave records
one game-clock origin in the existing Boon manager, even with no current owner,
and refreshes only teams owning this Unique card. Duplicate/older notifications
are ignored. The validated selected-real-hero refresh applies one hidden native
timed window using only the remaining duration. Late acquisition/respawn/hero
restore therefore cannot restart15seconds. The same window refreshes on a new
forward wave and cannot stack multiple copies. Existing attachment failure
handling permits later restore within the original deadline without a new rank,
history grant or resource write.

The new `boons/battle_rhythm_modifier` carries only the native flat movement
property and authoritative server/client values. It is nonpurgable, persists
through death for only its remaining duration, has no illusion duplication,
thinker, particle, sound or separate damage callback. The shared hero modifier
caches the damage field and adds it to the same single outgoing-total percentage
component only while that marker has positive native remaining time. It applies
to hostile-target damage independently of the PvE/magical restrictions on other
Boons. Arcane Knowledge adds to this component rather than overwriting it.
Native expiry invalidates movement; the damage callback rejects even a stale
zero-duration marker. Match end removes windows through bounded selected-player
cleanup protected from interrupting final match resolution; reset clears the
clock/window as well. Existing unrelated native stats/modifiers are retained.
Advance the snapshotted version to `boon-hero-effects-2026-11-26-6`.

**Localization.** The same card's `schinese` title was Russian while its full
description was Chinese. Correct that one authored title
to `战斗节奏` and regenerate mirrors. EN/TR/RU names and all numerical descriptions
stay unchanged. No new localization key, modifier icon or asset is introduced.

**Source verification.** The hero-effect suite now has36 cases. New cases cover
pre-wave acquisition, first15seconds, damage/movement/native-property separation,
opponent exclusion, unchanged resources/points, mid-window/expired acquisition,
exact expiry, frozen game time, repeated/older starts and16 identical restores,
new forward windows, late selected-hero restore, shared combined damage values,
Swift Response coexistence, end/reset ownership, native attachment retry within
the remaining window and client-authoritative movement values. Native expiry is
a mocked interface, not a simulated C++ movement/real-damage acceptance claim.
The actual WaveManager start regression proves the hook without requiring any
Boon owner and rejects duplicate/rejected window renewal. Its inherited runtime
fixture initially lacks the newly exercised native `GetGameTime` method; add
that real interface to the fixture instead of weakening production timing.
This initial9 nested fixture failures are in
`%TEMP%/enfos-boon-rhythm-after-2026-11-26.log`; all36 hero-effect cases already
pass there. With that fixture corrected,88 focused vote/lifecycle/economy/
bonus/Spellbringer spawn/wave-delivery cases pass:
`%TEMP%/enfos-boon-rhythm-integration-2026-11-26.log`. Existing all60 wave delivery,
late-failure, frozen-team/lane and no-duplicate-spawn controls remain intact.

**Owner runtime / remaining scope.** Full reload for the new linked class.
Verify actual15second expiry and movement cache/caps; damage before/after expiry,
normal/Boss/player targets, physical/magical/pure/item routes and native damage
flags/mitigation; coexistence with other Boons/items/hero scalers; pause, resource-
blocked starts, early/late acquisition, death/reconnect/hero replacement and new
forward waves. Check actual client replication, no repeated refill/grant,
VConsole and dense-wave performance. No visual/audio asset was added, so no new
particle/sound acceptance is claimed or required for this hidden passive window.
Four newly discovered effects remain absent: Recovery, Second Wind, Blood Pact
and Greed Pact, plus the earlier Mastery decision. Recovery cannot be completed
merely by attaching to global `OnWaveCleared`: overlapping old waves and late
resolution bypass that transition, while optional telemetry cannot own mandatory
restoration. Its real clear semantics/mandatory tracking remain to implement.
No Dota control, remote push or Workshop/live promotion; whole-code acceptance
and applicable owner runtime remain open.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-boon-rhythm.log`. It includes the36-case
hero-effect suite, actual wave-start/delivery controls, other source/asset/
regression gates, scheduled-wave sanity and12 native Boss kit/toggle mocks.
The88-case focused integration log above also exits0. Diff whitespace checks
and all seven contributor sentinels pass with A019's documented normalization.
Only the one Chinese key differs in the authored locale and each of its three
generated mirrors. No Panorama script/layout/style or asset source changed,
so no extra resource compilation is warranted. These are source/mock and locale
generation results; actual Dota/VConsole acceptance above remains PENDING.

## A041 — P2: seven more Russian titles in the Simplified Chinese source (2026-11-26)

**Baseline/evidence.** After A040's Battle Rhythm correction, baseline `a34a750`
still has seven Cyrillic-valued entries in `localization/schinese.json`: War
Training, Quickening, Arcane Knowledge, Execution Training, Boss Slayers and
both Arcane Barrier tooltip-name aliases. Compare their explicit English names
and neighboring Chinese descriptions; these are stale Russian-language authored
values, not missing keys or a new native API failure. The canonical generator
faithfully mirrors them to all three Chinese runtime copies, so green key/
placeholder checks cannot establish that the correct language was authored.
The existing Boon title lookup and Spellbringer's `$.Localize` tooltip prefix
resolve these exact tokens. No loader or fallback rewrite is justified.

**Correction/verification.** Author Chinese names for precisely those seven
existing keys and regenerate through `tools/localization.mjs`; all descriptions,
numbers, placeholders, IDs, gameplay and the other three locales are retained.
This follows the same language-only correction as A040 and introduces no new
keys, fonts or imported translation/assets. Inspect the authored diff and all
three generated mirrors; each differs in those seven entries plus the expected
generated lowercase tooltip alias (eight entries per mirror). Existing
localization generation/check validates all four locales and the12 mirrors.
The targeted Cyrillic scan now finds none in this authored Chinese file; that
bounded check does not certify every translation or all56 hero text. No new
behavioral test is added for a reversible text correction. A040's full source/
runtime-boundary checks remain the unchanged gameplay baseline; do not rerun
unrelated combat suites merely for these names. Native rendering, font fit,
tooltip layout and language switching remain owner Dota pending. No Panorama
script/layout/style changed and no compilation/publication is performed.

## A042 — P1 prerequisite: mandatory team-wave resolution is absent (2026-11-26)

**Baseline/reproduction.** At `e5a78ec`, Recovery remains definition-only. Its
required clear signal cannot come solely from global `OnWaveCleared`, which
observes the current scheduler/all-hostiles state and misses independently
resolved old waves. The optional, failure-isolated match reporter has resolution
rows but must not become mandatory gameplay authority. Nine existing delivery
controls plus a new all60-wave actual-thinker delivery control pass at baseline;
eight new registration/resolution cases fail:
`%TEMP%/enfos-wave-resolution-before-2026-11-26.log` (18 cases,10 pass/8 fail).
Actual authored timer/batch quantization delivers all units before deadlines in
that model; no speculative deadline/count rebalance is justified.

**Scope/research.** Inspect every active-hostile writer: scheduled spawn,
SpecialCreeps children, death callbacks, physical leaks and HUD null pruning.
Retain A006's valid-dead registrations until each reward callback and A007's
cursor recovery/frozen delivery inputs. Current6996/11274611 is unchanged.
MCP documents the existing `SetContextThink` interval/nil return contract;
pause-aware time evidence from A040 is reused. Valve's thinker page returns403,
not engine evidence. Reference-only Aghanim's Pathfinders2208582400
`ai/ai_catapult.lua` resolves `entindex_killed` and checks native handle identity
before acting. Its source/runtime version is not certified here; no external
code/data/assets are imported. This interface research does not prove actual
C++ callback ordering or index-reuse behavior in the owner's match.

**Implementation.** Extend the existing WaveManager, without a duplicate manager,
with at most120 scalar team-wave records plus per-live-index row references.
Those references contain no extra unit handle. Capture frozen scheduled counts
at wave start; one registration path counts scheduled delivery separately from
normal-wave children and outstanding units. Actual delivery of a team's last
scheduled unit finishes that team's delivery even while opposing creation is
blocked. Duplicate registration cannot double count; replacement/pruning drops
the original index's saved row without querying an invalid handle. Removal checks
exact current-handle identity and releases each counter once after the existing
reward path, before optional reporting/publication. Physical leaks explicitly
carry the existing `leaked` outcome without changing their Life penalty.

The existing half-second thinker resolves finished nonempty team-waves only
when all their registrations are gone, independent of newer living waves and
optional reporter failure. Valid dead handles still awaiting callbacks block
resolution even when the HUD living count is zero. Direct and thinker entry
paths respect pause, terminal phase and Life elimination. A resolved record is
latched before its at-most-once observer; observer failure is recorded/logged
and cannot stop scheduling or cause replay. The default observer emits structured
`team_wave_resolved` counters only. No restoration, Gold/XP, Life adjustment,
actor removal, new timer/scan or population cap. Snapshot the new
`wave-resolution-2026-11-26-1` version. Normal child behavior, duration, routing
and no-reward flags remain unchanged; its unit-only fixture now models the
actual registration method rather than writing the map directly.

**Source verification.** New cases exercise batch gaps, actual child registration,
cross-wave overlap, pending dead/reward ordering, leak versus death outcomes,
invalid/stale/replaced handles and idempotency, disabled reporting, reset,
pause/post-game/Life-end gates and an observer exception. The first integrated
run passes21/22 cases but the new actual leak route exposes missing native
`ScreenShake` in its fixture:
`%TEMP%/enfos-wave-resolution-after-2026-11-26.log`. Add that real boundary and
winner capture to the fixture, not a production bypass. An additional opposing-
Boss-block test first exposes overcoupled team delivery in the initial uncommitted
implementation; its failing log is
`%TEMP%/enfos-wave-resolution-team-before-2026-11-26.log`. Finish each team's
delivery from its actual count, then retain the existing whole-batch completion
hook. All68 focused wave/death/control/Boon lifecycle/hero-effect tests pass:
`%TEMP%/enfos-wave-resolution-integration-2026-11-26.log`. After strengthening
direct pause/terminal entry guards, both focused boundary cases pass again:
`%TEMP%/enfos-wave-resolution-boundaries-2026-11-26.log`. These are source/mock
results, not live corpse/expiry/handle-identity certification.

**Remaining scope / owner decision.** A new owner question asks whether Recovery
restores on its own team's wave finishing or only when both teams finish. Neither
trigger nor any heal is silently adopted. The effect ledger still counts Recovery
among four absent effects, with its prerequisite/decision explicitly recorded.
The mandatory rows retain killed/leaked/removed outcomes for the eventual
integration. Optional reporting can still retain stale alive counts for an
externally deleted handle that bypasses its death callback; this separate report
reconciliation gap is not hidden by the new mandatory counters. Further source
review/repair remains required there. In a fresh owner Dota match, verify actual
queued deaths, native child timed expiry, physical leaks, resource-blocked
opponents, overlap, row/index lifetime, logs and dense-wave cost. No new VFX/SFX,
asset, localization key or Panorama source. No Dota control, remote push or
Workshop/live promotion; Recovery and whole-code acceptance remain open.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-wave-resolution.log`. It covers mandatory
resolution/report/death/spawn interactions, normal child contracts, existing
Boon/hero/lifecycle regressions, other source/asset gates, scheduled-wave sanity
and12 native Boss kit/toggle mocks. All seven contributor sentinels match with
A019's documented normalization and diff whitespace passes. There are no
Panorama/asset/locale changes requiring compilation in this unit. Fresh-match
owner Dota/VConsole, callback/expiry ordering and performance acceptance remain
PENDING. The pending Recovery question is not treated as answered by elapsed time.

## A043 — P2 evidence maintenance: installed Dota updated to6997 (2026-11-26)

**Observed change.** After A042's6996 investigation, `steam.inf` now reports
Client/Server6997, SourceRevision11278692, Nov25 17:52:45. The current server DLL
SHA256 is `3dc8eaaafc4caa554c7fafc14fe7068077c5649a2dde1a4a89b751dd6b5cdfed`.
Current MCP/primary generated declarations still expose `CEntityInstance.entindex`
and `IsNull`. The literal `entindex` is present in the current server DLL;
`IsNull` is present in `vscript.dll`, not the server DLL. Absence from one binary
is not evidence of API removal, and symbol presence is not a runtime-binding
or native-behavior certificate. No Dota was launched or controlled.

**Scoped compatibility check.** Canonical Ascended `--check` exits1 solely because
`ASCENDED_NATIVE_SNAPSHOT.json` records the old build:
`%TEMP%/enfos-native-6997-ascended-check-2026-11-26.log`. The installed items text
hash is unchanged at `7ee050c97496e801c50d28b18b327c9d079fa910972c1e74e8d3dbcc6ca04499`.
All30 generated derivatives, costs, special values and four-language catalogs
already match the new installed data. Run the existing canonical generator and
inspect the diff: only the snapshot's build provenance changes. No normal Dota
item override, numerical retune, locale edit or generated gameplay difference.
Subsequent `--check` exits0, items30/native entries566/changed[]:
`%TEMP%/enfos-native-6997-ascended-after-2026-11-26.log`.

Current model/resource checks exit0,303 ability icons and318 literal paths:
`%TEMP%/enfos-native-6997-models-2026-11-26.log`. All12 installed-data native Boss
kit/training/toggle mocks pass:
`%TEMP%/enfos-native-6997-bosses-2026-11-26.log`. No new behavioral test or unrelated
full rerun is needed for this metadata-only correction. These scoped checks do
not certify all56 native hero mechanics, rendering, audio, C++ behavior or engine
balance after the patch. Earlier source results remain evidence of their stated
scope; actual owner6997 Dota/VConsole/patch compatibility acceptance is PENDING.
No remote push, Workshop upload or live promotion.

## A044 — P2: report retains deleted units and delays a completed team (2026-11-26)

**Baseline/reproduction.** At `28a89ad`, the last scheduled hostile can be
physically deleted and pruned from the mandatory registry while optional
`row.alive` remains1/`resolved_s` stays negative. The reporter depends on Lua
fields on the old unit; null pruning has no usable valid-unit callback. Three
new production-path regressions and an expanded snapshot-lifetime check initially
fail: `%TEMP%/enfos-report-snapshot-before-2026-11-26.log` (4 cases/4 failures).
The direct last-null-hostile reproduction explicitly demonstrates the mismatch
between mandatory active0 and report alive1; missing new API assertions alone
are not used as defect evidence. All three source writers/removal routes and
the existing reporter/analyzer fixtures were traced before repair.

**Native evidence.** Installed6997/11278692 and binary provenance are recorded
in A043. MCP/primary generated [entity declarations](https://docs.moddota.com/lua_server/declaration)
document `entindex` and `IsNull`; the latter means the underlying C++ entity was
deleted. Reuse A042's reference-only native event/handle-identity evidence. This
fix introduces no guessed Dota ability/asset or index-generation API. Capture
the numeric index and original row while the entity is valid; do not infer that
Lua/custom fields or native getters remain safe after C++ deletion. Symbol/API
discovery remains distinct from actual owner6997 ordering/identity acceptance.
No external code, translations or assets are imported.

**Implementation.** The existing optional reporter owns one small live-index
snapshot containing the original row, session, Boss flag and spawn time, not a
unit handle. Unit-local snapshot tokens and a per-session identity allow replay
guards even when a numeric slot has been reused by another wave/team or a fresh
report session. One resolver latches/removes the record before updating counters.
Mandatory unregistration releases its own state first, then passes numeric
captured team/index/wave/outcome through the existing failure-isolated reporting
boundary. Null pruning/replacement therefore reconciles report state without
dereferencing the deleted unit. Team/wave matching prevents an older arena entry
from consuming a newer slot. Valid-unit removal still supports LifeCore's
pre-terminal leak accounting and shares the same resolved token; subsequent
registry removal/publication cannot double count. Boss timing uses captured
spawn time/identity, and later unit-tag mutations cannot move a removal to a
different row. Preserve wire schema2 and snapshot
`report-unit-lifetime-2026-11-26-1` as `reportTrackingVersion`.

Positive frozen report plans now finish per team when their actual scheduled
spawn count arrives, retaining the whole-batch/manual/empty-plan fallback. An
additional actual opposing-Boss-block regression first fails with the old
reporting coupling:
`%TEMP%/enfos-report-team-delivery-before-2026-11-26.log`. Its completed team can
now resolve before the opposing native creation recovers. This changes report
accuracy, not the unanswered Recovery gameplay trigger. Finish/failure clears
live-index metadata; no historical handle/index registry grows as units die.
Optional reporting continues to have no authority over scheduling, Life,
Gold/XP, Boons or healing. No new timer, actor scan, UI payload shape or asset.

**Source verification.** The first post-repair run has42/43 passing cases; the
expanded standalone Lua sequence encounters the previous last test's deliberately
failing transport handler because that fixture had originally ended there.
Restore that handler before the new cases rather than bypassing production
failure isolation: `%TEMP%/enfos-report-snapshot-after-2026-11-26.log`.
The existing unit-only reporter/analyzer fixtures now supply the real native
`IsNull`/`entindex` interface. After the fixture correction, all43 report/parser/
wave/death/Boon-lifecycle cases pass. After strengthening own-team delivery,
the same43 pass again:
`%TEMP%/enfos-report-snapshot-final-focused-2026-11-26.log`.

Expanded Lua lifecycle assertions cover captured-index cleanup with poisoned
native getters, replay, same-index other-wave/team records, frozen attribution,
fresh sessions, finish cleanup and100 sequential reused-slot lifetimes with
metadata bounded by live records. Actual WaveManager regressions cover the
last-null hostile, cross-arena reuse and a report cleanup exception that cannot
retain a mandatory hostile or block its completion. Existing terminal leak,
Boss timing, death rewards, schema2/analyzer output,60-wave history and transport
failure isolation remain covered. These model source contracts; they do not
simulate C++ object destruction/garbage collection or certify native performance.

**Owner runtime / remaining scope.** Start a fresh match for the new report
session/index state. On6997 verify actual native deletion without death callback,
queued deaths and leaks, index reuse/equality, optional failure behavior, own-team
delivery during opposing resource recovery, Boss timing, final/partially ended
reports and reconnect display. Profile live metadata/memory and dense-wave cost;
no additional live unit handle should be retained by the reporter. No Panorama,
locale, model, particle, sound or precache changes require resource compilation.
Toparlanma/Recovery still grants no HP/Mana while its owner trigger choice is
pending; its four-effect/missing-feature ledger is unchanged. No Dota control,
remote push or Workshop/live promotion; full project acceptance remains open.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-report-snapshot.log`. It includes the43
focused cases, expanded standalone Lua lifetime sequence, existing source/asset/
hero/Boon/terminal regressions, scheduled-wave sanity and12 native Boss kit/
toggle mocks. All seven contributor sentinels match with A019's documented
normalization, and diff whitespace checks pass. Installed `steam.inf` still
reports6997 after the run. No extra resource compilation is warranted for these
Lua/state changes. Actual owner Dota/VConsole, native lifetime/identity and
performance gates above remain PENDING; the broad audit goal remains active.

## A045 — P2: Blood Pact grants neither reward nor health cost (2026-11-26)

**Baseline/reproduction.** At `a5feac8` the wave20 Unique Blood Pact card and all
four locale descriptions promise30% PvE damage for20% maximum HP. The accepted
stack/history is recorded, but neither named definition field has a consumer:
GetHeroBonuses reads only generic bonus/fixedField, and no modifier exposes the
Pact's damage or HP percentage. Five new regressions fail before repair while
all36 previous hero-effect cases pass:
`%TEMP%/enfos-blood-pact-before-2026-11-26.log`. Their direct acquired-Pact damage
and missing property observations are source-contract evidence, not measured
native HP/damage. Trace the existing candidate gate, accepted acquisition,
selected-real-hero refresh, actual spawn restoration, damage callback, client
transmitter and reset; no new hero ability or KV is required.

**Research/native evidence.** Reuse the shared hero-effect guideline and native
first approach from A035–A040; this is a match Boon adapter, not an individual
hero-kit rewrite. Current MCP and primary generated [native declarations](https://docs.moddota.com/lua_server/declaration)
expose GetModifierExtraHealthPercentage and symbolic
MODIFIER_PROPERTY_EXTRA_HEALTH_PERCENTAGE. Both symbol names are present in the
installed6997/11278692 server.dll (A043 provenance). The SDK ordinal101 is used
only at the test boundary; production uses the engine symbol. Do not invent a
GetModifierHealthBonusPercentage callback or infer final engine math from symbol
presence. Reference-only World of Dota2880603428,
`scripts/vscripts/heroes/npc_dota_hero_warlock_custom/warlock_self_immolation_custom.lua`,
uses the native extra-health percentage property. Its model transformation and
manual stat calculation are not copied into this existing shared Boon modifier.
No external code/assets or unverified engine formula are imported.

**Implementation.** Two explicit registry rows read existing damageBonus and
hpPenalty fields; the HP adapter supplies negative polarity to the native
percentage callback. The original values, wave20 offer gate, Unique/max1 and
four-language text stay authoritative. GetHeroBonuses supports optional named
fields/signs while preserving generic bonus and unscaled threshold behavior.
Blood damage joins the existing PvE contribution and one deduplicated outgoing
percentage property; player/controlled/illusion/building/courier/allied targets
remain excluded, including native hero Boss classification. Both sides use the
same selected-real-hero modifier/16-field cache, bounded acquisition/reset and
existing spawn/reconnect path. A failed native attachment supplies neither side
and can retry on a later refresh; equal refreshes do not apply another cost.
Negative-only fields remain active and resettable. No direct HP/Mana/point write,
recursive damage event, new scan/thinker, UI/locale/asset or precache change.
Snapshot `boon-hero-effects-2026-11-26-7`.

**Source verification.** All41 hero-effect cases pass after repair:
`%TEMP%/enfos-blood-pact-after-2026-11-26.log`. Five additions cover both authored
fields together on four selected pilots, existing wave19/20 candidate boundary
and Unique cap, normal/child/Boss target and physical/magical/pure classification,
PvE exclusions, changed named fields17/9 and health-cost-only27, reset, combined
native damage/flat HP/timed-window effects, native add failure/retry, late selected
hero restore, repeated/unrelated refresh and authoritative client values. The
fixture forbids manual health/mana writes and recursive damage; it does not
simulate final max HP, healing/clamping, native property order or item formulas.
The ledger now tracks13 of16 newly absent effects with source/mock repairs;
Recovery, Second Wind and Greed Pact remain open, plus Mastery's earlier decision.

**Owner runtime / remaining scope.** Fully reload expanded modifier declarations
before owner6997 Dota/VConsole verification. Check wounded/full/dead acquisition,
actual maximum/current HP and invalidation, Vitality/Strength/item/hero stacking,
repeated refresh without refill, death/respawn/reconnect/reset, native damage
flags/mitigation, Boss/creep identity and actual four-language card presentation.
Source coefficients are not a promise about final engine stacking order or
maximum/current HP. No new VFX/SFX resource exists to compile, but actual existing
presentation and native behavior remain PENDING. No owner Dota control, remote
push, Workshop upload or live promotion; the broad audit remains active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-blood-pact.log`. Existing hero, Boon,
wave/lifetime, locale/resource and native Boss source/mock checks pass alongside
the41 hero-effect cases. All seven contributor sentinels match with A019's
documented normalization; ledger parsing and owned-diff whitespace checks pass.
Installed Dota remains6997/11278692. These results do not close the native
HP/stacking/replication or broader audit acceptance gates above.

## A046 — P2: queued deaths and deferred XP still pay after match result (2026-11-26)

**Baseline / root cause.** At `efab9a7`, the authoritative Life result closes
player trades, Spellbringer casts and Boon voting, but OnEntityKilled still
calls Rewards:OnKill and AwardBossLumber. Direct reward credit and the pending
XP flush used by hero restore also ignore the end flag and native POST_GAME.
The stopped wave thinker does not stop event listeners. Real LifeCore defeat
followed by ordinary/Boss death callbacks reproduces post-result currency/XP
despite report finalization. Two production-event cases and two service-boundary
cases fail before repair while10 controls pass:
`%TEMP%/enfos-terminal-rewards-before-2026-11-26.log` (14 cases/4 failures).
This is a source boundary defect; deliberately holding the native phase live
does not establish how long native SetGameWinner actually takes to transition.

**Research.** Reuse A014/A025's authoritative end model. Current MCP documents
server SetGameWinner and ModifyGold, and native GameState10/11/12 for live/
POST_GAME/disconnect. Primary [generated declarations](https://docs.moddota.com/lua_server/declaration)
corroborate winner/state APIs; Valve's built-in engine event page returns403.
Installed6997/11278692 server.dll contains SetGameWinner, ModifyGold and the
POST_GAME symbol (A043 provenance), not proof of synchronous event ordering.
Reference-only AGHANIM'S PATHFINDERS2208582400,
`scripts/vscripts/addon_game_mode.lua` around1526, stops its update path at native
POST_GAME. It does not establish queued death ordering or replace the existing
Enfos Life-result latch. No external code, assets or gameplay values imported.

**Repair.** Reuse BoonManager:StopIfFinished at the existing death-award block,
Rewards:OnKill/Credit/FlushXP and direct AwardBossLumber entry. It honors both
the Life-result flag and native terminal phase; no new terminal flag/service
or global scan. Death callbacks still unregister mandatory/optional tracking
and retire Boss state. A post-end callback cannot award Gold/XP/Lumber or open
a Boss vote; replay remains harmless. Preserve already credited earnings and
leave pending fractional carry untouched on blocked credit/flush. A later hero
restore cannot turn preexisting deferred XP into post-result progression.
Do not use the player-request mutation predicate: live paused deaths/XP flush
still settle once. Wave60's VICTORY scheduling marker remains nonterminal and
continues to pay its pending death callbacks. Snapshot the reward contract as
`wave-reward-lifecycle-2026-11-26-1` via `waveRewardVersion`.

**Focused evidence.** After repair all53 combined death/economy/Boon lifecycle,
reconnect and wave-recovery cases pass:
`%TEMP%/enfos-terminal-rewards-after-2026-11-26.log`. Strengthen the Life-result
case with an actual earlier paid death, then prove that post-result deaths
neither revoke it nor grant the other team anything. The standalone death
fixture now sets current SDK10/11 after its legacy runtime-fixture import;
POST_GAME/later therefore tests11/12, not legacy7/8 ordinals. Add a live paused
direct-credit/missing-hero/pending-XP control and snapshot assertion. Final
focused run passes all54:
`%TEMP%/enfos-terminal-rewards-final-focused-2026-11-26.log`. These are real Lua
call paths with native boundaries mocked, not native Gold/XP/phase observations.

**Owner runtime / remaining scope.** Owner6997 Dota/VConsole must verify actual
Life elimination and native winner transition, queued normal/Boss deaths, no
post-result Gold/XP/Lumber/vote, preserved prior resources, late hero restore,
live pause and final-wave scheduling behavior, report freeze and native cleanup.
No progression curve, reward magnitudes, membership, normal shop or hero ability
changes. No Panorama/locale/VFX/SFX/precache resources need compilation. Other
post-result systems and full gameplay/performance acceptance remain open.

**Full-check fixture correction.** The first full run ends with one failed
check: the legacy Lua runner's independent reward group inherits Boons.finished
from its preceding real Life defeat fixture, then attempts live pending-XP
credit. Log: `%TEMP%/enfos-all-code-audit-2026-11-26-terminal-rewards.log`.
Initialize the new-match Boon dependency before that group, matching production
Activate; do not weaken the terminal gate or reopen a real ended match. Its46
legacy Lua cases then complete:
`%TEMP%/enfos-terminal-rewards-legacy-fixture-2026-11-26.log`.

**Independent Greed Pact discovery.** Trace both unconsumed fields through the
existing rewards, future wave plans, native Boss preparation, balance scaling,
special children, four locales and match snapshots. Gold35/hostileHP25 are
authored, but activation across overlapping old/new waves is not specified.
The owner has been asked whether both sides start next wave or Gold starts
immediately with HP next wave. Record PENDING, no guessed timing or one-sided
implementation. Reference-only Boss Survival Adventure1571786267,
`scripts/vscripts/guild_events.lua` around233, uses base/max/current-health
setters for newly created units; current API/native symbol evidence is available
but does not resolve this product choice. Greed remains unimplemented and is
not counted among A045's13 source/mock repairs. Continue independent audit work
while awaiting this choice. No Dota control, remote push or Workshop/live release.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-terminal-rewards-final.log`. It includes
all54 focused integration/service cases,46 legacy Lua behaviors, existing
hero/Boon/terminal/source/resource checks, wave pressure sanity and12 installed
native Boss kit/toggle mocks. All seven contributor sentinels match with A019's
documented normalization. Owned diffs pass whitespace review and the updated
effect ledger parses. No required extra resource compilation for these Lua/
state changes. Actual6997 Dota/VConsole, native phase/callback/cleanup and
performance gates remain PENDING; the broad goal remains active.

## A047 — P2: hostile controllers issue new work after the match result (2026-11-26)

**Baseline / diagnosis.** At `e7c89b9`, A046 closes late payouts, but existing
unit callbacks remain independent of the stopped wave thinker. CreepAI checks
only native POST_GAME, after its pause return; BossFramework and NativeBosses
have no terminal check. Actual LifeCore defeat followed by captured ordinary,
runner and Boss callbacks therefore keeps scheduling script decisions. Direct
native spell/item/autocast/arena-attack entry and late attachment/repath/Boss
registration also ignore the result. Trace every order, attachment, native Boss
delegate and cleanup caller before changing the controllers.

The first seven-case source reproduction has five failures because its wave60
live control expects an attack target while its chosen fixture position is
outside the route corridor. Correct only that expectation to the existing
attack-move behavior, before production edits. Confirmed baseline then has
four defect cases failing and three controls passing:
`%TEMP%/enfos-hostile-ai-before-confirmed-2026-11-26.log` (initial fixture log:
`%TEMP%/enfos-hostile-ai-before-2026-11-26.log`). These drive actual Lua order
paths and callback returns, not measured native execution after SetGameWinner.

**Research / classification.** KEEP the12 native Boss kits, item behaviors,
cast/channel handoff, target priority, counters, routes, timers and authored
values. This is an external controller-lifetime correction, not a hero skill,
modifier or KV rewrite; no individual ability behavior is replaced. Reuse the
shared guideline/native-first and A014/A025/A046 Life-result contract. Current
MCP exposes SetContextThink callback float/nil and ExecuteOrderFromTable; current
SDK live/post/disconnect10/11/12, no-target behavior4 and order8 are used in the
new isolated fixture. Production continues to use symbolic native constants.
Installed6997/11278692 server.dll contains both APIs and POST_GAME (A043
provenance), not proof of callback timing. Valve's ThinkerFunctions page returns
403. Reference-only AGHANIM'S PATHFINDERS2208582400,
`scripts/vscripts/addon_game_mode.lua` around1526, returnsnil on POST_GAME; its
native-state guard alone cannot resolve the earlier Enfos Life-result interval.
No external code, assets, translations or numerical tuning imported.

**Repair.** Reuse BoonManager:StopIfFinished at the route tick, direct movement,
route attachment, native Boss tick, Boss callback and registration boundaries.
Its authoritative result plus native terminal state evaluates before pause,
so ended/paused callbacks returnnil rather than stay scheduled. The existing
Boss dead/null branch still precedes the new framework gate, preserving its
cleanup. Late rejected attachments/registrations cannot add a phase modifier,
route state, order or timer. Existing living hostile/Boss registrations are not
falsely marked dead or swept; existing death/removal paths retain ownership.
No new manager/flag, actor scan, force-kill, manual native Stop, particle or
thinker. Already committed native attacks/channels/projectiles/toggles are not
claimed cancelled. Preserve live pause/resume, native resource/cast/target gates
and the nonterminal wave60 VICTORY marker. Snapshot
`hostile-ai-lifecycle-2026-11-26-1` as `hostileAIVersion`.

**Expanded checks / stale fixtures.** Initial focused run passes43/45, including
all seven new lifecycle cases:
`%TEMP%/enfos-hostile-ai-after-2026-11-26.log`. Two previously unregistered old
Boss helpers fail outside the original main check: boss_pressure.lua still
expects pre-October normal HP without the now-authored1.50 regularHP snapshot;
the player-spawn fixture lacks the native illusion/clone/double/selected-hero/
modifier interface required by A035. Correct the HP expectation using the
existing normal-wave seed and supply native-boundary fixture methods; change
neither production balance nor Boon ownership guards. Add the five existing
Boss controller/priority/pressure/resource/pipeline JS suites and the new
lifecycle suite to the one checks command. Existing green checks did not cover
these dormant cases; this is additional scope, not whole-Boss certification.

Final focused run passes all45:
`%TEMP%/enfos-hostile-ai-final-focused-2026-11-26.log`. Seven additions cover
actual Life defeat while native phase stays10, captured ordinary/runner/Boss
callbacks, native11/12 with/without pause, direct native spell/item/autocast/
arena attacks, late attachment/repath/registration, live pause/resume, wave60
and dead/null cleanup. Snapshot version is asserted. Existing checks cover
resource recovery, target priority, cast/channel route handoff, Boss pressure,
all12 native setup/reward identities, neutral/player spawn separation, temporary
control, wave delivery and death rewards. They mock native effects/performance.

**Owner runtime / limits.** In a fresh6997 owner Dota match, verify actual Life
result/native phase transition, no newly issued script orders, callback returnnil
retirement, end while paused, runner navigation, Boss casts/items/autocast/arena
attacks, live pause/resume, final-wave nonterminal behavior and queued death
cleanup. Observe existing committed native channels/toggles/projectiles and
their own engine cleanup separately; stopping this decision loop does not
simulate or cancel them. Profile dense-wave callback cost and native entity
lifetime. Invalid/reused Boss tracker entries and broader AI/skill acceptance
remain open. No KV, hero ability, VFX/SFX, localization or UI-resource change
requires compilation; actual presentation/runtime is still PENDING. No owner
Dota control, remote push, Workshop upload or live promotion. Goal remains active.

**Final verification.** Full expanded `npm run check` exits0 with zero failed
checks: `%TEMP%/enfos-all-code-audit-2026-11-26-hostile-ai.log`. The new linked
lifecycle suite and previously dormant five Boss suites run under the main
command, alongside existing hero/Boon/terminal/wave/source/resource checks,
wave pressure sanity and12 installed-data native Boss kit/toggle mocks. The45
focused cases pass, owned diffs pass whitespace review and all seven contributor
sentinels match with A019's documented normalization. Installed Dota remains
6997/11278692. No engine control or resource compilation was performed; native
lifetime/ordering, VConsole/presentation/performance and the broad audit remain
open. Passing static/mock checks is not an individual56-hero or engine certificate.

## A048 — P2: deleted/stale Boss registrations outlive or remove their owner (2026-11-26)

**Baseline / scope.** At `dad902e`, activeBosses is keyed by numeric entity index.
OnBossKilled and the dead callback remove that number without checking the
current unit. A delayed old callback/kill can therefore remove a fresh Boss in
the same slot. Living old callbacks can order a superseded Boss or borrow a
later same-unit registration state. A framework Init replaces the map without
invalidating captured callbacks. Conversely, null Boss callbacks cannot recover
their old index, and mandatory hostile null pruning releases only wave/report
state. If a deleted entity never runs its own callback, the Boss map retains it.
Trace all registry writers/readers, native setup, event cleanup, mandatory prune,
Tools room creation/clear and existing test adapters before repairing this.

**Pre-change evidence.** Five new Boss callback/kill cases and two actual wave
unregistration cases fail; all29 prior lifecycle/wave controls pass:
`%TEMP%/enfos-boss-lifetime-before-2026-11-26.log` (36 cases/7 failures). The wave
case physically marks the native boundary invalid, poisons its index getter,
never invokes the entity callback and observes that core active0 still leaves a
Boss reference. Cross-arena reuse checks the original and replacement handles,
not index arithmetic alone. These are source reproductions, not C++ deletion or
engine index-reuse observations.

**Native/reference evidence / classification.** KEEP all native kits, AI order
choices, safety modifier, routes and numerical values. This is registration
ownership/cleanup, not an ability/asset rewrite. Current MCP and primary
[entity declarations](https://docs.moddota.com/lua_server/declaration) define
IsNull as underlying C++ deletion and entindex as EntityIndex. Installed6997/
11278692 retains entindex in server.dll and IsNull in game/bin/win64/vscript.dll
(A043 binary provenance); absence from a different binary is not API removal.
Valve's entity method page is inaccessible. Reference-only AGHANIM'S
PATHFINDERS2208582400,
`scripts/vscripts/abilities/creatures/aghanim_staff_beams.lua` around113/142,
guards native thinker access/removal with IsNull. No activeBosses registry
reference was found; the reference does not establish slot/session ownership.
Use Enfos's existing index/handle and authoritative registry state, not a guessed
native generation API or a copied historical index map. No external code/assets
imported. Actual native equality/callback destruction remains owner pending.

**Repair.** Capture the already-valid Boss index, existing registry object and
accepted bossState in its registered closure. A changed registry, different unit
at the slot or newer same-unit state retires the old callback without new AI
work. One UnregisterBossIndex helper removes only an exact current unit match,
without native getters. Both valid death cleanup and captured invalid-callback
cleanup use it. The mandatory hostile resolver passes its saved old handle and
index before optional reporting, so deleted Boss cleanup does not depend on the
deleted entity ever thinking again. Another arena's replacement cannot be
removed by the older arena's release. Existing mandatory counters, report
schema2 and death/Gold/XP/Lumber/vote authorization are preserved; no new timer,
global actor scan, native force-kill or shared manager. Snapshot
`boss-registration-lifetime-2026-11-26-1` via `bossTrackingVersion`.

**Tools arena completion.** The first expanded run passes all60 targeted cases:
`%TEMP%/enfos-boss-lifetime-after-2026-11-26.log`. Further caller review finds the
Tools arena has its own eleven-target list, no mandatory wave registration, and
skips null handles in Clear. Three additional real-framework/arena-spawn cases
fail before its repair (19/22 controls pass):
`%TEMP%/enfos-boss-lifetime-arena-before-2026-11-26.log`. Capture one numeric Boss
index at its existing eleventh target creation. Clear releases using that index
and the already-owned target handle before any native access. The existing
bounded player Tick releases a dead/null Boss even when its selected hero is
absent; it adds no separate timer or full target scan. Clear/reset removes the
numeric field, and a later native getter is never used for deleted targets.
Existing valid OnBossKilled/UTIL_Remove cleanup remains idempotent. The old
arena fixture now supplies native entindex/IsAlive/IsNull and records the helper
boundary; no hero preparation, points, upgrade or target count changes.

**Focused verification.** All63 combined lifecycle, Tools room, wave delivery/
unregistration, native Boss pipeline/resource/target/navigation, death reward
and reconnect cases pass:
`%TEMP%/enfos-boss-lifetime-final-focused-2026-11-26.log`. Ten additions cover
stale kill/dead/living callbacks, same-index replacement, same-unit registration,
new framework session, poisoned invalid getters, deleted-callback absence,
cross-arena ownership, Tools Clear/Tick without selected hero and actual arena
spawn index capture. The snapshot version is asserted. Tests model source
ownership and do not certify native GC, index identity, memory or callback cost.

**Owner runtime / remaining scope.** Use a fresh6997 owner Dota match/Tools arena
for newly captured closures and metadata. Verify actual deletion without callback,
native handle equality/reused indices, death/leak/removal order, old/new Boss AI,
repeated arena reset/selection including missing/dead hero, preserved rewards/
report state and dense-wave live-registry memory/cost. Capturing a registry/state
reference is not proof that the engine has released a callback or collected its
Lua cycle. No hero skill, KV, VFX/SFX, precache, locale or UI resource changed;
no compilation is required by this Lua/state change. Broader native Boss and
56-hero gameplay acceptance remain open. No owner Dota control, remote Git push,
Workshop upload or live promotion; the broad audit remains active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-boss-lifetime.log`. All63 focused cases
pass; the main command includes their existing lifecycle/wave/arena groups plus
native Boss pipeline/controller checks, prior hero/Boon/terminal/resource gates,
wave pressure sanity and12 installed-data native Boss kit/toggle mocks. All
seven contributor sentinels match with A019's documented normalization, and
owned diffs pass whitespace review. Installed Dota remains6997/11278692; no
resource compilation or engine control was performed. Actual lifetime/identity,
GC, VConsole/presentation/performance and full project acceptance remain PENDING.

## A049 — P2: setup accepts invalid native IDs and unavailable host authority (2026-11-26)

**Baseline / diagnosis.** At `d2cc461`, setup ValidPlayer checks numeric/integral
shape but lacks the shared nonnegative24-slot bound. Negative/native-valid
non-team slots reach native lookups; infinity passes floor equality and can
cross the documented integer API. Hero-request logging calls this predicate
before the handler's later rejection, so it also needs the shared boundary.
CanConfigure conditionally checks privilege only if both APIs exist, otherwise
returns true. It checks a missing controller but not a deleted one before native
host privileges. These paths contradict the existing host-only configuration
intent, not a request for a new host policy. Read the full setup/selection source,
four registered callbacks, existing validation service, native team limits,
client request payloads, startup and acknowledgement/legacy tests first.

**Reproduction.** Eight new real-Lua setup cases initially pass four live
controls and fail four defect cases:
`%TEMP%/enfos-setup-authority-before-2026-11-26.log`. The native int boundary
rejects nonfinite/out-of-int inputs; native-valid24/63 slots are represented
separately from the match's0..23 slots. Missing privilege/GetPlayer APIs allow a
guest to change difficulty/start, and a deleted host controller reaches the
native privilege shim. These are service/event-handler source reproductions,
not proof a remote client can forge engine-provided identity or that installed
Dota is currently missing an API.

**Research/reference.** Current MCP identifies server IsValidPlayerID(int),
GetPlayer returning a current connection controller or nil when disconnected,
and PlayerHasCustomGameHostPrivileges taking that controller and returning bool.
Primary [generated declarations](https://docs.moddota.com/lua_server/declaration)
corroborate these APIs. Installed6997/11278692 server.dll contains all three
symbols (A043 provenance); presence alone is not live authority/timing acceptance.
Valve's host method page is inaccessible. Reference-only Watcher of Samsara
3164617180, `panorama/scripts/custom_game/team_select.js`, separates personal
team choice from host presentation/controls. Its client host flag is not a
replacement for server permission. No matching server privilege implementation
was found in the reference library; use the verified native server API, not the
client flag or a guessed host ID. No external code/assets imported.

**Repair.** Setup ValidPlayer delegates to existing Validation.PlayerID, retaining
native validity while rejecting bad shape/range before native int getters.
Do not coerce string IDs or admit all64 connected slots. Manual configuration/
start requires both available authority APIs, a present/non-null controller and
native host approval. Missing authority rejects with a structured server log;
it does not silently authorize a guest. Personal team choice still does not need
host privileges; unassigned slot23 can join a playing team within capacity.
Preserve five-player teams, five authored difficulties, phases, completion latch,
automatic timeout, native hero request/acknowledgement, same-team duplicates and
listener idempotency. No new service, timer, client payload, UI string or role/
hero/progression change. Log and snapshot `setup-authority-2026-11-26-1` as
`setupAuthorityVersion`; the snapshot references the manager's one version.

**Focused evidence.** All35 setup/selection/Tools-arena/startup cases pass:
`%TEMP%/enfos-setup-authority-after-2026-11-26.log`. The new eight include all four
direct/registered actions, nil/string/boolean/table/negative/fractional/NaN/
infinite/huge/24/63/64 IDs, zero unauthorized mutation/publication, the hero-log
integer boundary, missing APIs/controllers, deleted controller short-circuit,
confirmed host actions, five difficulty values, once-only start, guest team
choice despite no host API, last valid slot/five-player cap, actual native pick
acknowledgement/duplicate policy, setup/post-setup/live/post-game and repeated
Init/listener counts. The new suite is part of the main selection check group.
Existing source acknowledgement tests cover all56 roster names, not56 kits.

**Owner runtime / remaining audit.** Verify actual6997 host/controller lifecycle,
temporary disconnect/reconnect, native actor identity, unassigned/spectator slots,
team change/capacity, manual/automatic start and native selected-name/UI state.
No engine access was taken. GetStateTransitionTime was also researched: server
API prose describes remaining time while the reference's separate Panorama API
subtracts game time. This is not enough to equate the two clocks or prove a
server countdown bug; no speculative clock edit is made. Countdown delay, actual
selection timing, transport/finalization failures and engine arbitration remain
open technical gates. No modified UI/KV/asset requires compilation. No owner
Dota control, remote Git push, Workshop upload or live promotion; full audit
and gameplay acceptance remain active/PENDING.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-setup-authority.log`. All35 focused cases
pass; the main command includes the new authority suite, existing native pick/
setup/Tools tests, legacy host/team regressions, hero/Boon/terminal/resource
checks, wave pressure sanity and12 native Boss kit/toggle mocks. All seven
contributor sentinels match with A019's documented normalization; owned diffs
pass whitespace review. Installed Dota remains6997/11278692. No resource build,
engine control, remote push or live publication; native authority/event/timing
and broad project acceptance remain PENDING.

## A050 — P2: setup start and selection updates stop on delivery/native failure (2026-11-26)

**Baseline / reproduction.** At `0d8e655`, both manual and timeout completion
latch isSetupComplete before publishing and before calling native finish. A
thrown setup publication therefore prevents the native call and blocks retry.
Other setup/roster/selection publications can also abort initialization or the
only selection thinker; explicit false SetTableValue is ignored. Missing native
finish locks an unstarted game, a thrown native/configuration call kills the
timeout callback, and a void native return is treated as completed without
observing phase. Nine new real setup cases fail while all eight A049 controls
pass: `%TEMP%/enfos-setup-finalization-before-2026-11-26.log` (17 cases/9 failures).
Trace initialization, all seven authored net-table channels, host/timeout call
paths, phase/authority gates, native pick reconciliation, existing thinker,
client visibility and the WaveManager configuration contract first.

**Native/reference evidence.** Current MCP and primary
[generated API](https://docs.moddota.com/lua_server/declaration) define
FinishCustomGameSetup as void and SetTableValue as boolean. Installed6997/
11278692 server.dll contains both symbols (A043 provenance); symbol presence
does not establish native acknowledgement or delivery timing. Valve's custom
net-table page returns403. Reference-only AGHANIM'S PATHFINDERS2208582400,
`scripts/vscripts/addon_game_mode.lua` around336/342, publishes game-global UI
snapshots with SetTableValue; it does not supply delivery/native-start recovery.
No matching FinishCustomGameSetup reference is found. Reuse Enfos's A008 native
observation and existing one-second setup thinker; do not import external code,
assets, a new state service, forced-transition API or guessed native timeout.

**Repair / start authority.** Manual and automatic paths share FinishSetup.
Reserve finishRequested before mandatory configuration/native code, preventing
reentrant/manual edits. A void return with phase still in setup leaves one
pending request and no replay; the existing thinker observes phase exit before
publishing isSetupComplete. Missing API, configuration exception or native
exception before observed transition releases the reservation. The host may
retry; an expired countdown retries in the existing callback. An observed phase
exit remains authoritative when native code raised afterward. Repeated native
failure logs once until success. All A049 actor/host/phase gates remain; a
successful but never-acknowledged native request remains pending, without an
invented watchdog or forced transition. Unknown native side effects are not
claimed rolled back.

**Repair / optional delivery.** One manager-local publisher handles exceptions,
missing net-table API and explicit false returns. Keep at most the latest value
for seven fixed setup/role-roster/selection channels. One warning per failed
channel avoids per-tick outage logs; a later success releases its pending entry.
Existing nil-returning legacy native test adapters remain accepted; current
documented false is explicitly rejected. The existing thinker retries pending
snapshots without delaying native start or rebuilding a request/history queue.
Latest confirmed picks and zero final timer are recomputed; after selection the
callback stays until the final snapshot and pending channels publish, then
returnsnil. Startup/ordinary countdown/selection native logic no longer depends
on optional transport. No new timer, unbounded channel, actor scan, backend,
client payload/UI change, hero/point/ability mutation or asset. Snapshot
`setup-finalization-2026-11-26-1` via `setupFinalizationVersion`.

**Focused / extended evidence.** After initial repair all44 setup/selection/
Tools-arena/startup cases pass:
`%TEMP%/enfos-setup-finalization-after-2026-11-26.log`. The first full run has one
legacy test failure:
`%TEMP%/enfos-all-code-audit-2026-11-26-setup-finalization.log`. Its finish stub
returns without phase change yet expects completed=true. Make that stub observe
the intended native phase transition; do not restore the false completion gate.

WaveManager:SetDifficulty also explicitly returnsfalse when its configuration
is already snapshotted. A stronger mandatory-rejection case first fails against
the intermediate repair:
`%TEMP%/enfos-setup-finalization-config-before-2026-11-26.log`. Reject that result
as well as exceptions before native finish; preserve nil successful legacy
configuration returns. No production difficulty multiplier changes. Final
focused run passes all45:
`%TEMP%/enfos-setup-finalization-final-focused-2026-11-26.log`.

Ten additions cover setup UI failure before native start, all-channel outage
through Init/countdown/final phase, latest difficulty/picks and all five role
rosters after recovery, explicit false delivery, one warning per failed channel,
once-only native request/listeners, failed final snapshot callback retention,
missing native API, manual/timeout native failure/retry, delayed void response,
reentry, observed accepted-then-raised transition and configuration exception/
explicit rejection. These are native-boundary models, not measured engine faults.

**Owner runtime / remaining scope.** Use a fresh6997 owner match. Verify actual
manual/automatic start, host disconnect/reconnect, native phase acknowledgement,
delayed/failed net-table responses, recovered role rosters/latest selection and
final snapshot, and bounded outage/retry cost. A native call that returns but
never advances cannot be safely diagnosed from this source fixture; it remains
pending for engine evidence. Existing GetStateTransitionTime clock ambiguity,
arbitrary native partial effects and all live presentation/latency gates remain
open. No Panorama/KV/locale/VFX/SFX/precache file requires compilation. No owner
Dota control, remote Git push, Workshop upload or live promotion; broad goal
and real gameplay acceptance remain active/PENDING.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-setup-finalization-final.log`. All45 focused
cases pass alongside the46 corrected legacy Lua behaviors, existing authority/
native-pick/Tools/hero/Boon/terminal/resource checks, wave pressure sanity and12
installed-data native Boss kit/toggle mocks. All seven contributor sentinels
match with A019's documented normalization; owned diffs pass whitespace review.
Installed Dota remains6997/11278692. No resource compilation, engine control,
remote Git push or live publication. Native acknowledgement/partial-effects,
delivery/clock/presentation/performance and broad project gates remain PENDING.

## A051 — P2: scoreboard keeps awarding counters after the result and loses final delivery (2026-11-26)

**Baseline / diagnosis.** At `f9433b9`, LifeCore/A046 close match rewards, but
independent scoreboard hurt/death/Gold observers continue changing match counters.
OnThink never retires. A thrown player_stats publication can interrupt Init or
the death listener and stop periodic/final UI delivery; explicit false is ignored.
Trace native listener/filter installation, all stat writers/readers, Life result,
reward/report gates, SyncPlayer/SyncAll, scoreboard and quick-HUD consumers first.
No production gameplay consumer uses GetDamageDealt/GetKills; this is an observer
and UI consistency correction, not a new reward or hero-stat mechanic.

**Before evidence.** Seven new cases initially all fail because the live control
also asserts the not-yet-added version field. Remove that metadata assertion
before production edits and rerun: six defect cases fail, one live pause/wave60
control passes:
`%TEMP%/enfos-scoreboard-lifecycle-before-confirmed-2026-11-26.log` (initial:
`%TEMP%/enfos-scoreboard-lifecycle-before-2026-11-26.log`). Actual LifeCore defeat
is followed by registered hurt/death events and the real Gold filter while native
phase deliberately remains10; counters still grow. These are Lua source-boundary
reproductions, not observed native event timing after SetGameWinner.

**Native/reference evidence.** Current MCP and primary
[generated server API](https://docs.moddota.com/lua_server/declaration) define
SetModifyGoldFilter's true/false contract and boolean SetTableValue. Preserve
true and leave the native Gold event untouched; a statistics freeze must not
cancel native income, sale/refund or purchase. Installed6997/11278692 server.dll
contains both symbols (A043 provenance); Valve's filter page is inaccessible.
Reuse A047's reference-only AGHANIM'S PATHFINDERS2208582400,
`scripts/vscripts/addon_game_mode.lua` around1526, for the native POST_GAME
termination pattern, not proof of native ordering or Enfos final delivery.
No external code/assets imported and no ordinary Dota item behavior forked.

**Repair.** All three observers reuse BoonManager:StopIfFinished. Ended hurt/
death events return before native entity lookup or victim tagging; ended Gold
events still returntrue with all fields unchanged. Preserve previously credited
counters, live pause and the nonterminal wave60 VICTORY marker. SyncPlayer catches
thrown/explicit-false publication; warning flags are bounded by the existing24
stat rows and reset per successful row. SyncAll reports aggregate delivery. The
existing0.5second callback retries publication, then returnsnil after a successful
post-result valid-player pass. No new timer, cached history, actor scan, payload
shape or balance mutation. Counter values remain frozen during retry. Native
level/Lumber remain reads from their existing sources; the client still has its
existing native fallbacks, so this does not certify every field as frozen.
Snapshot `scoreboard-lifecycle-2026-11-26-1` as `scoreboardVersion` and run the
new suite in the main scoreboard group.

**Focused verification.** First combined run passes26/28; two warning-count
assertions also count the real Life leak warning. Narrow only the fixture counter
to scoreboard's log scope, preserving production logging/failure detection:
`%TEMP%/enfos-scoreboard-lifecycle-after-2026-11-26.log`. All28 then pass:
`%TEMP%/enfos-scoreboard-lifecycle-final-focused-2026-11-26.log`. Seven new cases
cover actual Life end before phase advance, native11/12 and pause, zero ended
entity queries/tags, untouched native Gold payload/result/balance, live pause/
wave60, initial thrown/false transport, kill progress despite outage, warning
deduplication, missing/partial/final delivery, latest row recovery and callback
retirement. Restore the snapshot assertion after implementing the version.
Existing Gold reason/provenance, economy, death reward and reconnect controls
pass. Mocks do not establish actual native Gold/damage ordering or performance.

**Independent inventory/source coverage.** Read the universal/personal native
shop, active stash/backpack SwapItems loops, main thinker, legacy inventory
transfer helper and their callers. lib/inventory_transfer.lua is required at
startup but its Move/Range methods are only exercised by legacy courier tests;
they do not drive the current same-hero auto-transfer path. Existing native shop
tests cover helper shape/elevation/trigger reuse, not real purchase/recipe/
cooldown behavior. Do not claim active inventory acceptance from those legacy
tests or delete the helper as a gratuitous rewrite. Current inventory/selected
hero/transport source and engine review remain open; no proven item-loss fix is
bundled into this scoreboard unit.

**Owner runtime / remaining scope.** Verify owner6997 native hurt/death/Gold
ordering at Life defeat and POST_GAME, preserved earned counters, normal native
balance/refunds, scoreboard/quick-HUD replication, last sync, reconnect/participant
changes and persistent-outage/dense-event cost. Native level/Lumber/client
fallback presentation remains a separate acceptance gate. No UI/locale/KV/
VFX/SFX/precache resources changed or require compilation. No owner Dota control,
remote Git push, Workshop upload or live promotion; full goal remains active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-scoreboard-lifecycle.log`. All28 focused
cases pass; the main command includes the existing standalone scoreboard suite
and new lifecycle suite, prior hero/Boon/terminal/economy/resource gates, wave
pressure sanity and12 installed-data native Boss kit/toggle mocks. All seven
contributor sentinels match with A019's documented normalization, and owned diffs
pass whitespace review. Installed Dota remains6997/11278692. Use a fresh match
for the initialized failure flags/callbacks; no engine control, resource build,
remote push or live publication. Actual event/filter/delivery/lifetime, VConsole,
presentation/performance and broad acceptance remain PENDING.

## A052 — P2: native shop creation failure interrupts active inventory updates (2026-11-26)

**Baseline / diagnosis.** At `79f8d34`, native Shop:Init already declares a missing
factory failure, but FollowHero unconditionally calls that factory. The main
thinker calls FollowHero before direct inventory delivery, so the declared
failure path stops the update instead of allowing independent inventory work.
World and personal creation also accept a non-nil deleted native trigger and
call setters on it. Trace the full native shop, startup, actual main thinker,
same-hero SwapItems delivery, legacy courier helper and tests before repair.
Three new actual-loop/initialization cases fail while eight capacity/identity/
native-cache/terminal controls pass:
`%TEMP%/enfos-native-delivery-before-2026-11-26.log` (11 cases/3 failures).
These are injected source failure paths, not evidence the installed helper is
absent or current owner shop access is broken.

**Native/reference evidence.** Current MCP verifies server
SpawnDOTAShopTriggerRadiusApproximate returning CDOTA_ShopTrigger, its inherited
null lifetime and SetShopType, plus SwapItems(int,int) exchanging slot contents.
Current inventory enum verifies primary0–5, backpack6–8, stash9–14, TP15 and
neutral active16/passive17. Production retains its existing supported delivery
ranges; no guessed item identifier or recipe API is added. Installed6997/
11278692 server.dll contains the factory, SwapItems and SetShopType (A043
provenance), not a guarantee of geometry or engine acceptance. Valve's SwapItems
method page returns403. Reference-only World of Dota2880603428,
`scripts/vscripts/heroes/npc_dota_hero_monkey_king_custom/monkey_king_wukongs_command_custom.lua`
around364, checks a valid item before swapping it. Its soldier item copies and
charge logic are not imported or treated as same-hero delivery evidence. No
external code/assets or hero skill changes.

**Repair.** Release invalid cached coverage, reject nil/null world and personal
trigger results before native setters, and check factory availability only when
personal creation is needed. Valid cached personal coverage can still follow a
hero when the factory later disappears. Startup emits a structured warning if
world coverage is not ready. Preserve native universal HOME/18000 world coverage,
256 personal radius/elevation/reuse, ordinary Dota recipes/items and the actual
existing direct-transfer algorithm. Known failure returns cannot abort the real
main update's recovery, XP, health report and subsequent same-hero delivery.
No new trigger manager, timer, force recreation of items, refund or charge copy.
Snapshot `native-shop-delivery-2026-11-26-1` via `nativeShopVersion`.

**Active-path coverage / correction in scope.** A051 established that legacy
lib/inventory_transfer.Move/Range is not the active delivery path. Further exact
call-site review also locates three existing basic active-method tests in
tests/run.lua (stash→main, fallback backpack and backpack promotion). Retain those;
do not imply there was no active-method coverage. The new suite expands to the
real method and actual main update, rather than inferring their behavior from
courier tests. Twelve cases now cover all six main/three backpack capacity,
source stash-first ordering, no extra swaps on repeats, identical item handles
and opaque charges/secondary charges/cooldown/provenance, full stash retention,
special-slot isolation, missing/deleted/dead actor, fresh reads after a swap's
modeled item disappearance, missing/nil/null factory paths, deleted-cache release,
elevation recovery and valid-cache reuse during factory outage. It forbids
CreateItem/TakeItem/AddItem in active delivery. Disappearance is a model boundary,
not a native recipe/charge-combination simulation.

All31 combined direct delivery/Ascended recovery/startup/map cases pass:
`%TEMP%/enfos-native-delivery-after-2026-11-26.log`. The new suite joins the main
player-feedback check. The snapshot version is asserted. Existing paid-item
recovery/restricted provenance and map trigger retirement behavior remain covered.
No modified hero dossier, UI/locale/asset or compiled map is needed for these
Lua paths.

**Durable design reconciliation.** The master document's leading September27
owner revision already says no courier, but section19 still instructs a flying
courier. Reconcile that section to the existing approved direct/native delivery,
six combat slots/native backpack, full-capacity retention and engine acceptance
boundary. This is not a new inventory/courier product decision. The architecture
and QA source/engine split are updated; no courier feature is restored.

**Owner runtime / remaining scope.** Verify current6997 real normal purchase/
recipes, combining/consumption, charges/cooldowns, backpack/special-slot behavior,
both elevations, full capacity, respawn/reconnect and native trigger lifetime in
owner Dota. A rejected/missing helper now leaves independent updates working but
does not prove universal shop access. Unknown native exceptions/partial creation,
actual geometry/restrictions and all30 Ascended acceptance stay open. No resource
compilation, owner Dota control, remote Git push or Workshop/live promotion;
full project/gameplay acceptance remains active/PENDING.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-native-delivery.log`. All31 focused cases
pass; the main command includes the new twelve-case actual delivery suite,
three preexisting basic active-method cases and existing source/native-shop/
hero/Boon/terminal/economy/resource checks, wave pressure sanity and12 native
Boss kit/toggle mocks. All seven contributor sentinels match with A019's
documented normalization; owned diffs pass whitespace review. Installed Dota
remains6997/11278692. No native engine/geometry/combination or full-project
acceptance is inferred from these models; those owner gates remain PENDING.

## A053 — P2: the single checks command silently omits existing suites (2026-11-26)

**Diagnosis / reproduced evidence.** At `e6b0788`, discover148 Node test files and
trace the actual package command, all19 Node-test launches, local imports and
referenced Lua/generator entrypoints. There are135 distinct direct suite entries;
fountain_map is also executed through content_contracts. Twelve other suites are
not invoked, although several have partially overlapping existing coverage:
elite_retirement, hero_respawn, native_hud_controls, reveal_defensive_team,
spellbringer_diagnostics, spellbringer_effects, spellbringer_future, talent_removal,
wave_content, wave_curve_roster, wave_rework and wave_special_audit. The manual
test lists drifted from the folder inventory without a guard. A green main
command therefore did not run these16 additional cases. Running all twelve
directly gives15 passes and one failure:
`%TEMP%/enfos-unwired-suites-before-2026-11-26.log`.

The failing case is stale test metadata, not a demonstrated game defect: it
expects44 special-wave kits, whereas the generator and checked-in contracts
correctly report43 with wave37 Rally quarantined. Read the October4 owner crash
evidence and locked decision before changing the assertion. Do not restore the
crashing native passive to satisfy the old test. Existing curve/stats/rewards,
wave identities and native ability definitions remain unchanged.

**Research / repair.** Use the installed Node26.7.0 and its
[primary test-runner documentation](https://nodejs.org/download/release/v26.7.0/docs/api/test.html)
for explicit file execution, default process isolation and the concurrency flag.
This is an offline tool defect; no Dota API/assets or external custom-game code
is needed or imported. Add a small shared runner around the existing19 launches;
preserve each caller's exit-status check, output policy and separate Lua/data
checks. The wrapper accepts explicit known suite paths, fixes cwd to the repo,
bounds execution to three files at once and records only invocations whose
process returned an integer status without a launch error. Nonzero statuses are
returned unchanged so their owning checks still fail. A final gate recursively
discovers current `.test.mjs` files and rejects missing invocations, including
new nested files; it does not infer execution from string mentions or imports.

Connect the twelve omitted suites. Move fountain_map from its content-contract
import to an explicit direct entry, so it runs once and is represented honestly.
Correct the stale43/quarantine assertion. Newly wired Lua wrappers also require
empty stderr alongside exit status and their final success marker; a Fengari
zero status alone is insufficient. All149 current suites, including the new
runner suite, now have direct entries. No dependency, UI/locale, native script,
hero skill or asset changes.

**Focused verification.** Six runner cases exercise missing/new nested files,
explicit argument boundaries and cwd/options, failed-test status preservation,
failed/interrupted launch, invalid/non-test arguments and real passing/failing
isolated child assertions. The real-child fixture clears the outer node:test
private reporting context for that nested launch; its first version had an
empty human-readable report, corrected in the fixture without changing the
production runner. All23 cases in the14-file added group pass:
`%TEMP%/enfos-suite-coverage-after-2026-11-26.log`. The previous16-case run provides
the stale assertion's before evidence; source/control cases already passed.

**Acceptance boundary / next scope.** This gate proves file invocation by
completed check processes, not line/branch coverage, every declared case's
execution, skipped/filtered tests, semantic correctness or all standalone Lua
entrypoints. It does not turn previous mock checks into Dota evidence. Continue
reviewing Lua reachability, tooling/data provenance, native compatibility,
gameplay/lifetime and owner runtime/VConsole/performance gates. No owner engine
control, resource compilation, remote Git push or Workshop/live publication.
The full audit goal remains active; broad acceptance stays PENDING.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-suite-coverage.log`. The final invocation
gate reports149 files and the added group reports23 passes, zero failures/skips.
Existing Lua/source/localization/native-item/map/Boon/economy/setup/hero checks,
wave pressure and12 native Boss kit/toggle mocks remain passing. A follow-up
root Lua reachability pass locates23 literal test references in the main/Node
suites and the24th, test_all_200_abilities.lua, via the injected dofile in
tools/test_real_abilities.mjs. No current root Lua script is orphaned in that
graph; this is not a new assertion-quality or engine guarantee. All seven
contributor preservation sentinels still match with A019 normalization; owned
diffs pass whitespace review. Keep the complete project goal and its owner
runtime/VConsole/gameplay/performance requirements open.

## A054 — P2: optional economy publication interrupts committed transactions (2026-11-26)

**Root cause / impact.** At `d44d4a8`, trace Activate→Economy:Init→SyncAll and
the exact ModifyLumber callers: transfer sender/recipient, Gold exchange plus
restricted bonus, Boss participant loop, Tome state and Ascended commit/refund.
SyncNetTable calls native SetTableValue without catching exceptions or checking
its boolean result. A throw after changing a balance exits the enclosing
transaction: the sender can lose Lumber before recipient credit; a base
conversion can lose its approved bonus; the first Boss recipient can stop the
remaining awards. An Ascended upgrade can install its item and debit protected
funds but exit before recording their provenance/clearing its reservation;
sellback can lose the protected refund. Startup failure also exits Init before
subsequent services in Activate can initialize. False/unavailable transport
silently leaves stale/missing HUD state with no automatic retry.

**Reproduction.** Add actual-Lua fault injection before changing production.
Eight of nine cases fail and the ordinary successful-delivery control passes:
`%TEMP%/enfos-economy-publication-before-2026-11-26.log`. Distinguish this injected
delivery-failure evidence from an observed owner outage/exploit; no claim is
made that normal6997 publication currently fails. Existing A003 provenance,
A023 participant and A014 lifecycle rules remain the intended behavior.

**Research.** Current MCP CCustomNetTableManager:SetTableValue and the
[current generated API declaration](https://docs.moddota.com/lua_server/declaration)
report a server boolean result. Valve's Custom Nettables page returns403.
Installed build stays6997/11278692. Existing project setup A050 and scoreboard
A051 establish focused delivery isolation and bounded retry boundaries; inspect
them rather than add a second transport/transaction manager. Reference-only
Aghanim's Pathfinders2208582400, scripts/vscripts/addon_game_mode.lua around336,
uses SetTableValue for UI blessings alongside its existing half-second global
thinker. That plain write is not evidence of failure recovery. Corpus search
finds no matching pcall transport implementation; minified Watcher/common.lua
hits place an unrelated pcall and direct publication on the same line and are
rejected as recovery evidence. No external code/assets, new identifiers or
hero/ability changes are imported.

**Repair / authority.** Catch only the optional native delivery call; explicit
false or missing API also queue the row. Legacy nil-returning local adapters
remain accepted, consistent with A050/A051, without claiming native nil semantics.
Limit keys to native integer slots0–23, retain one pending marker per slot and
warn once until that row recovers. Continue Init across all24 authored rows and
return aggregate delivery status. The existing main quarter-second thinker
retries only pending rows, rebuilt from current ledgers/bonus/prices; it never
replays an exchange, transfer, grant, purchase or refund. Retry remains valid
during pause/disconnect and after native POST_GAME, where only final delivery
keeps the callback alive. Once clear, it returns nil without vision/hero/shop
work. No new timer/listener/manager, native item replacement or financial
compensation. Version economy-publication-2026-11-26-1 is included in the match
snapshot as economyPublicationVersion.

**Focused verification.** Ten cases now cover the original eight failures,
successful no-retry traffic and an accepted-then-thrown row through the actual
registered transfer listener. Assert two-sided balances, one Gold payment,
restricted bonus3 at rank3, exact latest Tome count/cost/stat, disconnected
Boss recipient, all-bonus Ascended commit and49 protected sellback Lumber,
no reverse exchange/transfer laundering, replayed-sale rejection, bounded24
missing-API rows, malformed keys, once-per-outage warning, nil-adapter control,
pause, native11/12, final-only callback lifetime and snapshot version. The
combined nine-file run passes all75 cases, including existing lifecycle/ID/
reconnect/restricted-resource/Ascended/Blessing/inventory/startup regressions:
`%TEMP%/enfos-economy-publication-focused-2026-11-26.log`.
The new suite is wired into the main economy group and invocation inventory.

**Acceptance / remaining risk.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner
current6997 Dota must verify real conversion/transfer/Tome/Ascended/bonus values,
native SetTableValue result meaning and delivery timing, initial/reconnect HUD,
final snapshot, actual item/provenance lifetime, VConsole and persistent-outage
cost. Use a fresh match for new pending state/version; no compiled resource or
map change is involved. This catches delivery failure, not arbitrary errors
building a snapshot or native SpendGold/ModifyGold/item/attribute partial
exceptions; broader transaction and service reinitialization work remains open.
No owner engine control, remote push, Workshop upload or live promotion. The
whole-project goal and its unresolved product/runtime gates stay active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-economy-publication.log`. The invocation
inventory confirms150 Node files; all75 focused cases pass and existing native
source/KV/localization/map/hero/Boon/setup/lifecycle checks, wave pressure and12
native Boss kit/toggle mocks remain passing. All seven protected contributor
sentinels match with A019's documented normalization; owned diffs pass whitespace
review. Actual native transport/currency/item/connection timing, presentation,
VConsole and performance acceptance remain PENDING, not inferred from mocks.

## A055 — P2: same-match economy initialization erases funds and duplicates input handlers (2026-11-26)

**Diagnosis / reproduction.** At `272c9ba`, inspect Activate's economy/Ascended
initialization, every registered input, existing original-item recovery and the
test fixtures. Economy:Init replaces Lumber, bonus, Tome and publication tables
with empty tables. Ascended:Init deliberately preserves pending original-item
recovery, so rebinding both services loses its matching funding. Both services
register custom callbacks again on every Init/RegisterEventHandlers call. Use
an append-only listener fixture rather than a name→callback dictionary that
hides duplicate registration. After repeated Init, a single conversion event
charges multiple times; earned/bonus funds and Tome escalation disappear.
Six of seven initial cases fail, while fresh-module zero state passes:
`%TEMP%/enfos-economy-initialization-before-2026-11-26.log`.

Production currently invokes these from Activate, not a dedicated reconnect
listener. This is a reproduced same-object reinitialization defect, not evidence
that reconnect alone invokes Init or that ordinary first startup double-charges.
It conflicts with retained match state and existing Ascended recovery semantics.

**Research.** Current MCP RegisterListener returns a native listener ID with an
explicit unregister API; the current generated server declaration likewise
describes registration rather than replacement by event name. Valve's Custom
Game Events page returns403. The append fixture models that contract, not native
network timing. Inspect the existing setup listener guard/A008 and native
reference-only Aghanim's Pathfinders2208582400 addon_game_mode.lua around302,
whose initialization binds selection/ping/upgrade listeners. That one-shot code
is not reinitialization proof or an imported implementation. Corpus searches
find no specific listener-guard/unregister example there. Installed6997/
11278692 remains the compatibility baseline; no external code/assets are used.

**Repair.** Keep existing match ledgers, protected subset, paid Tome counts and
pending latest-row markers; initialize only missing slot state. Init still
rebinds its supplied service reference and republishes authoritative snapshots.
A fresh server Lua module starts with zero funds/counts. No profile/backend or
public financial reset operation is added. Each service retains accepted native
listener IDs by its own authored event name (five economy plus two Ascended).
Skip accepted bindings and retry only missing events after a pre-registration
throw/rejection. A missing event manager/method does not latch completion.
Legacy nil-returning test adapters remain accepted; explicit false is rejected.
Keep original recovery handles and their funded balances together. Snapshot
economy-initialization-2026-11-26-1 as economyInitializationVersion; no new timer,
manager, request deduplication protocol, item minting or balance-value change.

**Regression and fixture evidence.** Eight source cases cover fund/bonus/Tome
preservation, all five actual input paths, Ascended callback count with real
upgrade/sale/protected provenance, original-item rollback→rebind→recover→purchase,
missing registration API/method, partial throw/false registration and retry,
once-per-outage publication warning/latest data, native snapshot version and
fresh-module zero state. Seven named callbacks remain one each after repeated
calls; accepted IDs are retained. All83 combined source economy/reconnect/
item/startup cases pass:
`%TEMP%/enfos-economy-initialization-focused-2026-11-26.log`.
The final extended missing-API control also passes in the eight-case direct run.

The first compatibility run exposed two bonus-Lumber scenarios and the legacy
suite using Init as a fresh-test currency reset; it did not justify reverting
same-match preservation. Give independent scenarios explicit test-only empty
ledgers (three bonus fixture call sites and nine legacy calls), retaining all
original numeric assertions and native call behavior. No production reset API
or protected contributor test is modified. All46 legacy cases then pass with
empty stderr and the completion marker:
`%TEMP%/enfos-economy-initialization-legacy-after-2026-11-26.log`. The failed
compatibility and legacy-before logs retain that diagnosis.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner
6997 Dota must verify native listener identity/lifetime, one received event→one
handler after supported service rebinding, current funds/Tome prices/protected
provenance, native original-item recovery and reconnect/fresh-server behavior.
Use a fresh match for the new native registration ledger; previously duplicated
unknown listener IDs are not silently removed. Whole-addon Activate/script_reload,
map-restart VM lifetime and callbacks accepted before an exception without a
returned ID remain unproven, as do other managers' reinitialization semantics.
No native UI/asset changes or compilation, owner engine control, remote Git
push or Workshop/live publication. The full audit and runtime gates stay active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-economy-initialization.log`. The invocation
inventory confirms151 Node test files; all83 focused and46 legacy cases pass,
alongside existing source/native-data/KV/localization/map/hero/Boon/setup/
publication/lifecycle checks, wave pressure and12 native Boss kit/toggle mocks.
All seven contributor sentinels match with A019 normalization; owned diffs pass
whitespace review. Native callbacks, fresh-match/reload/reconnect, currency/item
behavior, presentation, VConsole and performance still require owner evidence.

## A056 — P2: optional Boon delivery prevents vote timers and stalls earned rewards (2026-11-26)

**Root cause / reproduced effect.** At `5cf4354`, trace Boss reward→StartVote→
OpenVote, registered choice input, ResolveVote→queued promotion, EndMatch and
the actual boon_vote.js consumer. OpenVote publishes before installing its
automatic resolution timer. A thrown SetTableValue leaves the active session
without that timer. CastVote records the choice but escapes before returning;
ResolveVote commits its winning stack/history and clears the active session,
then escapes at publication before opening an already-earned queued reward.
Later rewards can consequently overtake the stranded backlog. Init can stop
at its first team row. False/missing delivery silently loses UI updates with
no retry. EndMatch's existing outer pcall protects Life's result, but its final
closed UI can remain missing. These are injected delivery-failure paths, not a
claim that the owner's current network is failing.

Seven of eight initial actual-Lua cases fail; healthy no-retry traffic passes:
`%TEMP%/enfos-boon-publication-before-2026-11-26.log`. Preserve the existing A001
kill-order queue, ten-second server window, stale-session guard and once-only
reward semantics. The test transport deep-copies data so server mutations cannot
silently update a mocked previously delivered snapshot by table aliasing.

**Research.** Current MCP confirms server SetTableValue returns boolean and
SetContextThink installs a named callback returning a float interval or nil.
The [generated server API declaration](https://docs.moddota.com/lua_server/declaration)
corroborates both methods; source call order explains the missing timer without
guessing engine exception behavior. Compare the existing setup A050, scoreboard
A051 and economy A054 isolation, retaining separate service authority. Reference-
only Aghanim's Pathfinders2208582400 addon_game_mode.lua around336 publishes UI
blessings beside its existing global thinker. It supplies no matching recovery
proof; a Boon-vote corpus query returns no implementation. No external code,
assets, hero skill, balance value, tally policy or licensed import is changed.

**Repair.** Catch only optional boon_state transport; explicit false and missing
API also retain the latest team marker. Reject non-team keys, cap pending state
at teams2/3 and warn once per team/outage until recovery. Nil-returning legacy
adapters remain accepted without claiming native nil semantics. Init, timer
installation, accepted choices, stack/history commit and queued promotion can
now continue through those failure modes. Reuse the main quarter-second update
to rebuild only pending snapshots from authoritative state; never replay the
input, timer or award, or extend its original deadline. Observe StopIfFinished
before retry so native POST_GAME closes sessions even if the state-change event
has not run. Final pending economy/Boon data alone keeps that main callback
alive, without restarting vision/hero/shop work. No extra timer/manager or
snapshot/history queue. Record boon-publication-2026-11-26-1 in the match snapshot
as boonPublicationVersion.

**Verification.** Nine source cases now cover Init/opponent isolation, opening
timer/original deadline, resolution/earned backlog, actual registered choice
messages and stale waves, false/missing API, bounded channels and warning recovery,
live pause, native11/12 final-only delivery, accepted-then-thrown publication,
no repeat awards/closed-session resurrection, healthy traffic and delayed native
state-change cleanup. The control asserts final closure is once-only; it does
not suppress the intended final closed-state publication. All79 combined Boon
vote/HUD/lifecycle/economy/Spellbringer/scoreboard/inventory cases pass:
`%TEMP%/enfos-boon-publication-focused-2026-11-26.log`. The new suite joins the
main vote group. No resource compilation is needed for these Lua paths.

**Acceptance / unfinished scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner
6997/11278692 Dota must verify actual timer/network ordering and API return
meaning, current-game-time deadline, pause/reconnect/HUD recovery, queued Boss
rewards, final closure, VConsole and persistent-outage cost. This isolates native
delivery, not arbitrary snapshot-building/hero-effect exceptions or failure to
install a native timer. Boon/Spellbringer same-object Init still resets their
own state and registers duplicate callbacks; those are separate reviewed-open
paths, not repaired by this transport unit. Boon vote actor bounds/tally review
also remains open. No owner engine control, remote push or Workshop/live
publication; the complete audit and owner runtime requirements remain active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-boon-publication.log`. The invocation gate
reports152 Node test files; all79 focused cases and existing source/native-data/
KV/localization/map/hero/Boon/setup/transaction/lifecycle checks, wave pressure
and12 native Boss kit/toggle mocks pass. Keep native callbacks, presentation,
VConsole, performance and full-project acceptance PENDING.
All seven protected contributor sentinels match with A019 normalization and
owned diffs pass whitespace review; installed Dota remains6997/11278692.

## A057 — P2: Boon/Spellbringer actor IDs bypass shared native-int and match-slot bounds (2026-11-26)

**Diagnosis.** At `c995ece`, trace both registered request callbacks, direct
Boon CastVote and Spellbringer CanCast/CastSpell, target construction, early
GetPlayer feedback and state creation. Boon rejects fractions but passes
infinity/huge IDs into native IsValidPlayerID and has no match-slot bound.
Spellbringer CanCast checks only number type before that native int API, while
OnCastRequest checks only type before ground queries and its missing-target
GetPlayer call. Native validity alone is broader than the initialized match
slot space. Both callbacks can index a non-table envelope. Existing economy
A033 and setup A049 already use the correct shared predicate; do not add a
competing ID service or coerce numeric strings into ledger keys.

**Before evidence.** A strict native-int fixture exercises14 invalid identities
through direct/registered vote requests and all eight spell names. Five cases
fail, while valid first/last slots and team/phase/feedback controls pass:
`%TEMP%/enfos-request-player-ids-before-2026-11-26.log`. The initial fixture
mistakenly assumed the authored starting mana was200; correct it to explicitly
seed full test mana before this authoritative before run, without changing the
production100 start. Preserve its initial log separately.

An additional read-only historical preload uses the exact two `c995ece` source
modules in an isolated Fengari process, leaving the current worktree untouched.
With native-valid24/63 fixtures, both services accept the actor and Spellbringer
creates those extra ledger rows:
`%TEMP%/enfos-request-player-ids-historical-boundary-2026-11-26.log`. This proves
the missing project boundary in those source paths, not real spectator team
assignment, native coercion or an exploitable network identity override.

**Research.** Current MCP verifies IsValidPlayerID(int), GetPlayer(PlayerID)
returning the current controller or nil, and DOTALimits_t:24 non-spectator slots
versus64 connected clients. The [primary generated enum reference](https://docs.moddota.com/lua_server_enums/)
and [server declarations](https://docs.moddota.com/lua_server/declaration)
corroborate those contracts. The scalar constant is inside DOTALimits_t, not a
standalone API entry; do not mistake the first lookup miss for its removal.
Reference-only Aghanim's Pathfinders2208582400 addon_game_mode.lua around656
iterates a bounded authored player range before native validity/team checks.
That is not evidence for malformed external inputs. Reuse the already-authored
Enfos helper; no external code/assets, hero skill or new dependency is imported.

**Repair.** Boon CastVote and Spellbringer CanCast use Validation.PlayerID.
OnCastRequest also uses it before target construction or feedback lookup. Both
registered boundaries reject non-table envelopes. Existing valid-team, phase,
target, cost/cooldown, card/wave/expiry and tally policy remain unchanged.
The predicate's existing implementation is unchanged; record its version as
match-player-ids-2026-11-26-1 in requestPlayerVersion at match snapshot creation.
Rejecting invalid requests neither publishes nor creates a new player state,
spends mana, sets a cooldown, dispatches an effect or records a choice.

**Verification / scope.** Seven cases pass across nil/string/bool/table,
fraction/NaN/±infinity/negative/huge,24/63/64 and native-invalid22; complete and
missing-target requests; non-table envelopes; first/last match slots and both
teams; all eight successful paid spell dispatches; wrong team, stale card/wave,
pause/pregame and preserved localized feedback. Effect adapters are stubbed to
isolate request dispatch; they do not certify spell gameplay or VFX/SFX.
All77 combined request/economy/setup/selection/vote/Spellbringer cases pass:
`%TEMP%/enfos-request-player-ids-focused-2026-11-26.log`. The suite is wired into
the main vote/Spellbringer group and invocation inventory.

IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997 Dota must verify actual native
sender identity, unavailable/reconnected controllers, ordinary input/feedback,
casts/votes and VConsole in a fresh match. No new identity authentication is
inferred from the callback's first entity-index argument; it is not a PlayerID.
Transport sender binding, broader tally policy, internal server-only accessors,
same-match service reset/registration and Spellbringer publication remain
separate review items. No resource compilation, engine control, remote Git push
or Workshop/live publication; the full goal and native acceptance remain open.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-request-player-ids.log`. The invocation
inventory reports153 Node test files; all77 focused and existing source/native-
data/KV/localization/map/hero/Boon/setup/transaction/lifecycle checks, wave
pressure and12 native Boss kit/toggle mocks pass. All seven protected contributor
sentinels match with A019 normalization; owned diffs pass whitespace review.
Installed Dota remains6997/11278692; actual native/gameplay/presentation/
VConsole/performance acceptance stays PENDING.

## A058 — P2: Spellbringer UI delivery aborts paid casts, refunds and service startup (2026-11-26)

**Diagnosis / before evidence.** At `dfe6f8a`, trace Init→PublishMetadata→
listener/thinker installation, EnsurePlayer/normalization, CastSpell debit→
SyncNetTable→effect→known-failure refund and every row in OnThink. Metadata
publication can throw before input/thinker setup. A state write can throw after
mana/cooldown commit but before effect dispatch; it also interrupts known-failure
refund completion or the remaining player's regen/cooldown update. False/missing
delivery has no recovery. The existing terminal return drops pending final data.
Read both actual client table consumers; no UI layout change is required.
Eight of nine initial source cases fail and healthy traffic passes:
`%TEMP%/enfos-spellbringer-publication-before-2026-11-26.log`.
These are controlled source-failure paths, not an observed owner network outage.

**Research.** Current MCP and the
[primary generated server API](https://docs.moddota.com/lua_server/declaration)
verify SetTableValue's boolean result and SetContextThink callback lifetime.
Reuse the existing setup/scoreboard/economy/Boon isolation patterns without a
new manager. Reference search for SetTableValue/mana returns mostly minified
manager-name false positives. Locally extracted Epic Boss Fight Reborn1844502841,
scripts/vscripts/round_manager.lua around86, publishes a countdown inside its
round update; inspect that direct write but reject it as resource/failure-retry
evidence. No external code/assets are imported, and no spell identifier, target,
cost, cooldown, normalization value or gameplay/FX implementation changes.

**Repair.** One private service publisher handles static metadata and existing
player rows. Catch only optional native delivery; false or missing API also
retains a marker, warning once per channel/outage. Bound channels to metadata
plus24 integral match slots; the publisher uses row shape/range rather than
requiring a current controller, preserving disconnected match data. Legacy
nil-returning adapters remain accepted without asserting native nil semantics.
Init can install its listener/thinker after failed metadata. Paid dispatch and
known-failure refunds can finish despite failed state delivery. The existing
half-second thinker retries latest metadata/costs/mana/cooldowns, also during
pregame/pause/final delivery, without replaying a request or resource operation.
After the authoritative end/native11–12 only pending publication retains this
callback; no player registration, regen, cooldown decay or summon work resumes.
No new timer, ledger, request queue or forced item/actor cleanup.

**Snapshot boundary correction.** The initial new version lookup required the
whole Spellbringer module from a data-only match snapshot, which unnecessarily
loads engine modifier classes. A minimal class-less Fengari Snapshot call
reproduces that agent-introduced failure:
`%TEMP%/enfos-spellbringer-data-snapshot-before-2026-11-26.log`.
The pressure proxy passed but does not call Snapshot, so it could not prove this
boundary. Keep the single version constant in data-only balance_config and have
the runtime service read that constant. A new class-less regression verifies
Snapshot succeeds without loading the service. Record
spellbringer-publication-2026-11-26-1 as spellbringerPublicationVersion.

**Verification.** Ten new cases cover first metadata failure/setup, all eight
paid dispatches on both teams, reduced-cost refund/cleared cooldown, two-player
periodic updates,25 bounded channels and once-per-outage warning, missing APIs/
nil-adapter recovery, latest Boon costs during pregame/pause/disconnect, final-only
retry/retirement, accepted-then-thrown registered dispatch, healthy traffic and
the data-only version boundary. All65 combined publication/lifecycle/Boon/
request/spawn/future/preview/diagnostic/summon/aura cases pass:
`%TEMP%/enfos-spellbringer-publication-focused-2026-11-26.log`.
Effects are stubbed in the new dispatch tests; existing effect-specific suites
remain separate and none certifies native gameplay/VFX/SFX. The new suite is
wired into the main Spellbringer group and invocation inventory.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner
6997 Dota must verify native API return meaning, actual effect/cost/refund and
cooldown behavior, initial/reconnect/latest HUD, final transport, native callback
ordering, VConsole and persistent-outage cost. Use a fresh match for pending
state/version initialization. This catches delivery, not arbitrary snapshot,
native effect, success-feedback or timer-installation exceptions. Current Init
still resets its player/summon state and registers duplicate input callbacks;
this unit follows that existing reset boundary for pending state and does not
claim same-match reinitialization safety. No resource compilation, owner engine
control, remote Git push or Workshop/live publication. The full audit and all
unproved runtime/product requirements remain active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-spellbringer-publication.log`. The invocation
gate reports154 Node test files; all65 focused and existing source/native-data/
KV/localization/map/hero/Boon/setup/transaction/lifecycle checks, wave pressure
and12 native Boss kit/toggle mocks pass. All seven protected contributor
sentinels match with A019 normalization; owned diffs pass whitespace review.
Installed Dota remains6997/11278692; native/gameplay/presentation/VConsole/
performance acceptance remains PENDING.

## A059 — P2: same-match Spellbringer Init resets resources and loses live summon ownership (2026-11-26)

**Root cause / before evidence.** At `3865f67`, trace Activate→Spellbringer:Init,
mode capture, player/pending/summon tables, cast binding and its named thinker.
Each call replaces mana/cooldown and live summon registries, discards pending
rows, resets the locked mode and can erase the wave dependency. It also appends
another input callback and reschedules the active context. A single received
request then invokes several handlers, producing duplicate cooldown-error
feedback after one accepted cast. Existing support units still live natively
but disappear from the service's hostile/counter registry. This is same-object
rebinding evidence, not proof that reconnect by itself calls Init.

Eight of nine initial cases fail and the fresh-module100-mana control passes:
`%TEMP%/enfos-spellbringer-initialization-before-2026-11-26.log`.
The real support-cast case uses the actual War Standard/Thorn Idol/registration/
hostile-query/prune paths with mocked native entities, not a fabricated separate
registry algorithm. Actual native effects/expiry remain an owner gate.

**Research.** Current MCP verifies RegisterListener returns an unregisterable
listener ID and SetContextThink accepts a named callback returning interval/nil;
its setter itself returns void, not success acknowledgement. The
[generated server API](https://docs.moddota.com/lua_server/declaration)
corroborates those contracts. Inspect existing economy A055 registration and
Boss A048 callback-ownership patterns. Reference-only Aghanim's Pathfinders
2208582400 scripts/vscripts/ai/ai_assault_captain.lua around20 installs one named
half-second callback. It is not repeated-initialization/native-error proof.
No external timer library/code/assets, hero ability change or balance value is
imported. Keep the existing service and context instead of adding a scheduler.

**Repair.** Preserve existing mana/cooldowns, cached Boon tuning, mode flags,
pending latest rows and both summon maps; fill only missing state. An explicitly
supplied wave dependency rebinds; absent arguments preserve the existing one.
Republish metadata and authoritative player rows without resource operations.
Store one cast listener, accepting native ID0 and legacy nil adapters; rejected/
unavailable registration can retry. Leave a running context in place. One
session token owns each context; old/retired/failed-install callbacks cannot
execute after replacement. Release the scheduling latch on nil retirement or
error, rethrow errors visibly and allow explicit Init to rearm. Protect a newer
token even if an older tick fails after replacement. Failed native installation,
including accepted-then-thrown injection, invalidates only that attempted token.
Final UI delivery can be rearmed after end without reopening casts or gameplay.
No extra timer, actor creation/deletion, resource reset API or backend is added.
Keep spellbringer-initialization-2026-11-26-1 in data-only config and snapshot it
as spellbringerInitializationVersion.

**Verification / fixture distinction.** Eleven cases cover retained resources/
mode/dependencies/Boon cap, append-only input callbacks and exact request/error
counts, actual support-cast handle retention and expiry pruning, active scheduling,
retired/stale token isolation, final metadata rearm, missing/null setup, pending
row/warning recovery, before/after native scheduling failure, explicit listener
rejection/native ID0, visible exceptional ticks/retry, replacement ownership and
fresh-module100/200 state. The initial compatibility run passes45/46 but exposes
one rank-loop test using Init to reset fresh-match mana. Give independent test
scenarios explicit test-only fresh state/token setup: five Boon/participation
call sites and five legacy scenarios. Keep all numeric assertions and native
effect calls. The legacy suite already passed before this fixture clarification;
do not present its log as a reproduced legacy failure.

All76 combined initialization/publication/lifecycle/Boon/request/spawn/future/
preview/diagnostic/summon/aura cases and46 legacy cases pass:
`%TEMP%/enfos-spellbringer-initialization-focused-2026-11-26.log` and
`%TEMP%/enfos-spellbringer-initialization-legacy-after-2026-11-26.log`.
The new suite is registered in the main Spellbringer group. This supersedes the
Spellbringer Init/reset/listener open item in A056/A058; Boon Init remains open.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner
6997 Dota must verify actual listener/context identity, callback timing/retirement,
supported same-object rebinding, real mana/cooldowns/summon expiry/counters,
pause/reconnect/final UI, VConsole and cost. Use a fresh match for the new token/
listener ledger; old untracked duplicate IDs are not silently unregistered.
Do not infer a native timer acknowledgement from a void return. Whole-addon
Activate/script_reload, native context replacement without a callback, map-restart
VM lifetime and event registration accepted before an exception with no returned
ID remain unproven. No resource compilation, owner engine control, remote Git
push or Workshop/live publication. Full project/runtime/product gates stay active.

**Final verification.** Full `npm run check` exits0 with zero failed checks:
`%TEMP%/enfos-all-code-audit-2026-11-26-spellbringer-initialization.log`. The
invocation gate reports155 Node test files; all76 focused/46 legacy cases and
existing source/native-data/KV/localization/map/hero/Boon/setup/transaction/
lifecycle checks, wave pressure and12 native Boss kit/toggle mocks pass. All
seven protected contributor sentinels match with A019 normalization and owned
diffs pass whitespace review. Installed Dota remains6997/11278692; native/
gameplay/presentation/VConsole/performance acceptance stays PENDING.


## A060 — P2: Boon Init discards earned rewards and closes live vote objects while reopening finished matches (2026-11-26)

**Root cause / before evidence.** At80ce48f, trace Activate at
addon_game_mode.lua:377 to BoonManager:Init and its stack/history/recent-candidate,
active vote, pending reward, wave-dedup and rhythm fields. Every call resets them,
sets finished=false, removes previously owned stat/window effects and appends
another native vote callback. The old native timer still captures the discarded
vote object, so its identity guard no longer resolves that earned reward. Direct
same-object rebinding reproduces the issue; ordinary reconnect does not itself
call Init. Seven of eight initial regressions fail; the fresh-server empty-state
control passes in %TEMP%/enfos-boon-initialization-before-2026-11-26.log.
This is a source/mock reproduction, not an observed player match.

**Research.** Installed Dota6997/SourceRevision11278692 remains current locally.
MCP CCustomGameEventManager:RegisterListener and the
[generated server API](https://docs.moddota.com/lua_server/declaration)
identify a callback registration returning an unregisterable listener ID. Keep
native zero as a valid accepted ID, distinct from explicit false rejection.
Reference-only Workshop2208582400 Aghanim's Pathfinders addon_game_mode.lua
around302 binds selection/ping and reward-choice callbacks during setup; it is
not repeated-init or failure-recovery proof. Review existing economy A055 and
Spellbringer A059 listener ownership rather than adding another input manager.
No external code/assets, timer library, hero ability/KV change or balance tuning.

**Repair / impact.** Preserve existing match tables and fill only missing teams/
authored keys. Retain the exact open vote object, votes, original deadline,
queued Boss reward order, wave ledger, history, Unique/ordinary caps, candidate
weights, finished flag and original rhythm wave/time. Supplied non-nil dependencies
rebind; omitted references stay attached. Init republishes state only: it neither
schedules a timer nor adds/refreshes/removes a hero modifier, changes resources,
extends a timed window or issues a reward. Fresh modules still initialize empty.
One accepted listener survives repeated calls; missing API/method and rejected or
pre-acceptance-thrown registration can retry. Legacy nil-returning test adapters
remain compatible without asserting native nil acknowledgement. Snapshot
boon-initialization-2026-11-26-1 as boonInitializationVersion.

**Verification / fixture distinction.** Eleven initialization cases check retained
stack caps/Unique history and weights, actual timer callbacks/deadlines, queue
order and stale-callback isolation, terminal closure, one event/one CastVote with
append-only registrations/native ID0, dependency rebinding, missing state/API,
false/throw registration retry, legacy adapters, pending UI/warn retention,
rhythm clock, empty fresh module and version snapshot. A four-pilot native-modifier
mock additionally verifies exact modifier handles, no add/refresh/remove call,
HP77/mana44/points4 unchanged and ten seconds remaining after five seconds of the
original fifteen-second window. Actual native health/clamp/FX remains unverified.

Several older scenarios intentionally used Init to create independent fresh
matches. Give those scenarios tests/lib/boon_fixture.lua, which clears only the
test match fields and removes former owned modifiers through the existing refresh
path. Keep the callback ledger for the same fake native manager. This helper is
not runtime code or a production reset feature. Preserve existing numeric/cap/
cleanup assertions and actual production effect calls. Leave publication rebind
cases as real Init calls. Eight combined suites pass112 cases, plus all46 legacy
Lua cases: %TEMP%/enfos-boon-initialization-focused-2026-11-26.log and
%TEMP%/enfos-boon-initialization-legacy-after-2026-11-26.log. Register the new suite
in the existing main Boon group. The first full check exposes one additional
wave_spawn_recovery fixture inheriting the prior runtime-regression wave clock.
Give its independent-match scenario the same explicit test-only boundary; all24
spawn-recovery cases pass in
%TEMP%/enfos-boon-initialization-wave-fixture-2026-11-26.log. Keep the original
wave-start/duplicate/deadline assertions; do not reset production state to satisfy
that fixture. Preserve the first check log as
%TEMP%/enfos-all-code-audit-2026-11-26-boon-initialization-first-check.log.
This supersedes the Boon same-object Init open
item in A056/A059; the broader bootstrap audit is still open.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify actual listener/timer identity, supported same-object rebinding,
retained native modifiers/stats and timed windows, vote/HUD/reconnect/end behavior,
VConsole and cost. Start a fresh match for the listener ledger; no old untracked
IDs are silently unregistered. Native timer-installation failure, disappearing
native contexts, whole-addon Activate/reload, map-restart VM lifetime and
registration accepted before an exception with no returned ID remain unproven.
No new timer, reset API, backend, progression, asset compilation, owner engine
control, remote Git push or Workshop/live publication. Full-project/runtime and
pending product-decision gates remain active.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-26-boon-initialization.log. The invocation gate
reports156 Node test files. Focused112, spawn-recovery24 and legacy46 cases pass,
as do existing source/native-data/KV/localization/map/hero/Boon/setup/transaction/
lifecycle checks, wave pressure and12 native Boss kit/toggle mocks. All seven
protected contributor sentinels match with A019 normalization; owned diffs pass
whitespace review. Installed Dota remains6997/11278692. Actual gameplay/native
presentation/VConsole/performance acceptance remains PENDING.


## A061 — P2: entity-lifetime kill deduplication loses later deaths after respawn (2026-11-26)

**Root cause / impact.** At5005807, ScoreboardManager:OnEntityKilled marks
victim.enfosStatsKilled=true to suppress duplicate death delivery. No production
path clears it. The same opposing hero can die again after native respawn but
its later death is ignored for the remainder of the match. The same defect
applies to any respawnable non-hero retaining its unit object. Trace the two
scoreboard event subscriptions, ResolvePlayerID's existing summon-owner fallback,
EnfosSametC's single shared npc_spawned listener/handler, the native respawn timer
adapter and player_stats→custom_scoreboard/quick HUD. This is an accounting fix:
it does not change which enemies qualify, awards, respawn time or combat rules.

**Before reproduction.** Drive the actual shared OnNPCSpawned and registered
scoreboard death callback with a retained unit object. The second death leaves
kills at1 instead of2. Both hero/non-hero lifetime cases fail while six independent
duplicate/exclusion/end/reused-index controls pass:
%TEMP%/enfos-scoreboard-respawn-before-2026-11-26.log. The existing standalone
scoreboard regression only kills one enemy and manually clears its flag for a
leak case; it never models respawn. Do not mistake that pass for per-life coverage.
No owner Dota reproduction was performed; native control remains owner-only.

**Research / native contract.** Installed Dota6997/SourceRevision11278692 remains
current locally. Its resource/game.gameevents defines npc_spawned with entindex
(long) and is_respawn (short), plus the existing entity_hurt damage/indices.
MCP CDOTA_BaseNPC:IsAlive reports a server boolean. Valve's current Hero Demo
[events.lua mirrored in GameTracking](https://github.com/SteamTracking/GameTracking-Dota2/blob/master/game/dota_addons/hero_demo/scripts/vscripts/events.lua)
uses the same spawn event/entity lookup and distinguishes initial creation with
is_respawn==0. It does not prove every native reincarnation sequence or late
cross-life event order. Reference-only Aghanim's Pathfinders Workshop2208582400,
scripts/vscripts/events.lua around584, routes the shared spawn event to player
hero/enemy-creature handlers. This supports using the existing event path, not
copying a foreign stats/reset algorithm. No external code/assets are imported.

**Repair.** The existing shared spawn handler notifies ScoreboardManager's small
OnUnitSpawned observer. In a live match, clear only this prior duplicate-death
latch for a valid living unit. Dead/null notifications cannot reopen a corpse's
credit; authoritative/native end returns before changing the latch. Fresh units
need no state. Preserve unrelated reward/death/leak fields and all existing
killer/owner attribution and exclusions. No extra native subscription, scan,
thinker, entity registry, reward write, hero ability or progression change.
Snapshot scoreboardKillLifetimeVersion as scoreboard-kill-lifetime-2026-11-26-1;
keep the A051 lifecycle version and five-field player_stats wire payload intact.

**Automated verification.** Nine new cases run the real shared spawn/registered
death flow. Both teams count four same-object opposing-hero deaths once each;
32 non-hero lives retain summon-owner attribution. Check duplicate spawn/death,
dead/deleted handles, unchanged HP77/mana44/points4 and damage/Gold counters,
leak/no-reward/friendly exclusions, unrelated flags, authoritative end/native11/12,
new handles reusing an entity index, version snapshot and exact wire fields.
All69 focused scoreboard/lifecycle/death-policy/Boss-spawn/Boon/Gold/HUD cases
pass, along with tests/scoreboard_regressions.lua:
%TEMP%/enfos-scoreboard-respawn-focused-2026-11-26.log. Existing event-count checks
still require one npc_spawned and two entity_killed subscriptions; no duplicate
listener is added. Register the new suite in the existing scoreboard group.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must confirm two or more real deaths of the same hero, ordinary/reincarnation
spawn/death ordering, exact killer attribution, duplicate delivery, live pause,
reconnect/current scoreboard/HUD and VConsole. The engine event does not carry a
new immutable life ID here: cross-life delayed death delivery remains unproven.
Do not claim reincarnation runtime acceptance from simulated alive/dead state.
Remaining statistical interpretation/participants, partial scoreboard startup,
whole-addon lifetime and actual native delivery/performance are still open.
No asset/layout compilation, owner engine control, remote push or publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-26-scoreboard-respawn.log. The invocation gate
reports157 Node test files. Existing source/native-data/KV/localization/map/hero/
Boon/setup/transaction/lifecycle checks, wave pressure and12 native Boss kit/toggle
mocks pass. All seven protected contributor sentinels match with A019 normalization;
owned diffs pass whitespace review. Installed Dota remains6997/11278692. Native
respawn/reincarnation/event-order/HUD/VConsole/performance acceptance is PENDING.


## A062 — P2: optional report transport failure permanently loses collection or the final summary (2026-11-26)

**Root cause / trace.** Ate12278f, Init and Finish call CustomNetTables directly
inside the reporter's generic fail-stop wrapper. One thrown initial snapshot
sets failed=true after initialized=true, so every later wave/death/Life/purchase
observation is discarded. One thrown final row stops the remaining rows,
summaries and final metric emission after finished=true, preventing recovery.
Explicit false is ignored: status ready=1 can advertise a complete report while
one required wave row is absent. Trace Activate→Report:Init, wave registry/
mandatory resolution hooks, Life:CheckGameOver's report-before-native-winner
ordering, both Ascended commit hooks, main update/native state handling,
match_report.js's ready/status and reconnect rendering, and offline schema2 logs.
Gameplay is failure-isolated already; this repair preserves the lost evidence/UI
without making gameplay depend on optional reporting.

**Before evidence.** Nine initial source/mock cases produce eight failures and
one healthy/legacy control pass in
%TEMP%/enfos-match-report-publication-before-2026-11-26.log. The first six failures
reproduce transport/init/partial-marker problems; the additional two define the
new bounded-publisher and retry-logic isolation contracts, which did not exist.
Throw/false/accepted-then-thrown cases execute actual Life elimination, not a
separate result algorithm. Current native6997/SourceRevision11278692 remains
installed. Actual owner Dota/network reproduction is PENDING.

**Research.** Current MCP CCustomNetTableManager:SetTableValue reports a server
bool return, corroborated by the
[generated server API](https://docs.moddota.com/lua_server/declaration).
This does not prove native acknowledgement/replication semantics. Reference-only
Aghanim's Pathfinders Workshop2208582400 addon_game_mode.lua around336 publishes
small blessings/tournament tables; it is not retry/failure-recovery proof.
Reuse the existing economy/Boon publication patterns and the main quarter-second
update. No external code/assets, independent transport manager or timer imported.

**Repair.** Isolate only optional UI transport. Preserve collection and emit
wave/team/match metrics once despite thrown/false/unavailable delivery. Retain one
latest payload/warn latch per canonical authored key:120 wave rows, two team
summaries and status, bounded123 records. Reject unknown/aliased keys before
allocation; no historical snapshot queue or unit handle is retained. The final
ready=1 marker waits for pending rows; retry non-status rows first and the latest
status last. Initial pending ready=0 cannot overwrite its newer final ready=1.
Warn once per key/outage; clear each record only on accepted delivery. Legacy
nil-returning adapters remain compatible without claiming native nil semantics.

The existing main update performs these retries before gameplay work. Native
POST_GAME retains only pending economy/Boon/report delivery, then retires. Retry
frozen final payloads, never Life changes, entity resolution, purchases, awards
or metric emission. Non-transport logic errors still fail-stop only the optional
reporter, clear live/pending references and return delivery-complete to the main
loop; a broken optional retry cannot abort gameplay or spin forever. Preserve
schema2 and current dialog/analyzer payloads. Snapshot
matchReportPublicationVersion=match-report-publication-2026-11-26-1.

**Late native phase finding.** After the initial source repair and passing full
check, source review reveals a separate finalization gap: the main callback can
retire at native11/12 before the state-change event calls Finish. Two focused
late-event regressions fail in
%TEMP%/enfos-match-report-late-phase-before-2026-11-26.log. Finalize once before
retry with the same ended/winner0 fallback already used by the state handler.
An earlier specific Life result remains untouched; Life finalizes its result
before SetGameWinner. Later state events remain idempotent. This closes a proven
remaining connection; rerunning the full command after that new source change
is justified. Preserve the initial passing command separately as
%TEMP%/enfos-all-code-audit-2026-11-26-match-report-publication-first-check.log.

**Automated verification / prior test correction.** Fourteen new cases cover
initial/final throw/false/missing/method-missing/accepted-then-thrown snapshots,
actual Life result, continued collection and exact final metrics, delayed native
phase11/12 including pause, latest status, selective row or ready-marker failure,
123-record bounds/canonical IDs, warning deduplication, main-loop retirement,
healthy/legacy traffic, non-transport collection/retry failure isolation and
schema/version. The compatibility pass67/68 exposes an older test explicitly
expecting Report.failed from transport. Strengthen it to require preserved data,
the final wave60 row, eventual complete delivery, unchanged winner and no metric replay;
keep its resolution/bounded-history assertions. All73 combined report/analyzer/
Life/wave/death/economy/Boon publication cases pass:
%TEMP%/enfos-match-report-publication-focused-2026-11-26.log. Register the new suite
in the existing report group; the source/mock evidence does not certify Dota.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify actual SetTableValue result semantics, reconnect/current dialog,
native end/event ordering, authoritative final result, row/status replication,
VConsole and worst-case120-row delivery cost. Server call ordering is not proof
of cross-row client atomicity or native callback liveness. Genuine report-logic/
logger failures remain fail-stop; statistical interpretation/participants,
whole-addon lifetime and full runtime/performance gates remain open. No hero/
ability, reward/balance/progression, map/asset/layout compilation, owner engine
control, remote Git push or Workshop/live publication.


**Final verification.** Full npm run check exits0 with zero failed checks after
the late-state regression/repair:
%TEMP%/enfos-all-code-audit-2026-11-26-match-report-publication.log. The invocation
gate reports158 Node test files. All73 focused cases and existing source/native-
data/KV/localization/map/hero/Boon/setup/transaction/lifecycle checks, wave pressure
and12 native Boss kit/toggle mocks pass. All seven protected contributor sentinels
match with A019 normalization; owned diffs pass whitespace review. Installed Dota
remains6997/11278692. Native delivery/end/replication/reconnect/UI/VConsole and
performance acceptance remains PENDING.


## A063 — P2: spawn-only hero cache can deliver inventory to a stale unit or miss later authoritative selection (2026-11-26)

**Root cause / scope.** Atb05ecde, OnNPCSpawned records the last real hero claiming
an allied player ID. OnThink trusts playerHeroes without comparing the native
selected entity. A valid old hero retained after replacement still receives
stash/backpack swaps and personal shop follow; a new selected hero missing from
the cache never reaches periodic pending-XP/diagnostic/item delivery. A clone,
double or obsolete same-owner spawn can overwrite that delivery pointer.
Inspect all cache reads/writes (only this game mode), native-shop follow,
Ascended pending recovery's stricter original-hero/selected-hero gate, pending XP,
health diagnostics, shared spawn hooks and existing inventory transfer. This is
cache/delivery ownership, not permission to replace heroes or rewrite abilities.

**Before evidence.** Eight source/mock cases give seven failures and the terminal
control passes in %TEMP%/enfos-selected-hero-tracking-before-2026-11-26.log.
Actual stash swaps mutate the old hero and leave the selected hero's item in
stash; actual pending XP remains undelivered when no cached spawn exists.
Additional cases expose non-primary cache overwrite, stale/null retention,
invalid cached slot queries and absent-native-selection fallback. No actual
owner Dota reproduction or roster clone-kit runtime acceptance is claimed.

**Research.** Installed Dota remains6997/SourceRevision11278692. Current MCP
GetSelectedHeroEntity returns CDOTA_BaseNPC_Hero or nil; IsClone and IsTempestDouble
are separate server booleans. The
[generated server API](https://docs.moddota.com/lua_server/declaration) and Valve's
[Hero Demo spawn handler mirrored in GameTracking](https://github.com/SteamTracking/GameTracking-Dota2/blob/master/game/dota_addons/hero_demo/scripts/vscripts/events.lua)
corroborate primary/clone/double distinctions. The reference does not certify
this addon's selection acknowledgement, reconnect or replacement timing.
Reference-only Aghanim's Pathfinders2208582400 addon_game_mode.lua resolves a
player's selected entity before a player operation. Its points/profile systems
are outside scope and are not adopted. Reuse existing Validation.PlayerID and
native selection rather than adding a player manager. No foreign code/assets.

**Repair.** GetSelectedPlayerHero validates the request before native integer
queries, then accepts only a valid real primary, not an illusion/clone/double/Boss,
whose native owner ID and playing team match the requested slot. Missing selection
APIs or objects lacking primary-hero capabilities fail closed. The existing
quarter-second main update rebuilds its delivery cache across24 bounded
non-spectator slots before its existing pipeline. Drop obsolete references and
invalid cached keys; retain a current selected dead hero, with delivery still
requiring alive. Native selection can become ready later or replace a handle
without another cache-writing spawn event. Spawn can cache only the same current
primary; it cannot overwrite that cache with a same-owner nonselected unit.

Keep original item handles/provenance, pending XP and existing recovery rules.
Do not transfer a pending Ascended restoration to a different hero: its existing
original-hero gate is preserved. Reconciliation never reruns spawn/ability/free-
rank/point setup, heals, issues new rewards or adds another timer/listener/world
scan. Native POST_GAME returns before any discovery or gameplay work. Version
selected-hero-tracking-2026-11-26-1 lives in data-only balance config and is
snapshotted as selectedHeroTrackingVersion, without importing the mode class.

**Verification / fixture clarification.** Ten new cases use the real main update,
inventory swaps, native-shop follow and pending-XP delivery, with unrelated hero
spawn/ability setup stubbed explicitly. Cover replacement with untouched former
items, delayed selection without spawn, original opaque item state, once-only
XP/fractional carry, non-primary spawn poisoning, absent/null/dead and later-ready
selection, both playing teams, owner/team/spectator exclusions, IDs0/23 and invalid
cached IDs24/63, native discovery bounds, missing API, malformed IDs before native
queries, terminal early return and version snapshot. The query case expects24
validity probes for reconciliation plus the existing shop's one live-owner probe,
not an inaccurate claim of24 total native calls.

The first compatibility pass86/90 exposes four incomplete old fixtures lacking
native selection/team/primary methods. Supply those native capabilities in three
existing recovery/inventory/Boss-spawn fixture files; retain all item/counter/
charge/timing assertions and actual production operations. All92 focused tracking,
native inventory, Ascended recovery, Boss-spawn, Boon, stats and health cases pass:
%TEMP%/enfos-selected-hero-tracking-focused-2026-11-26.log. Register the suite in
the existing spawn/native-controller group. The source test changing GetTeam
semantics is a fixture repair, not a relaxation of production ownership.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify actual selection acknowledgement, replacement and temporary
reconnect, primary/clone/double classification, unchanged item state/shop access,
pending original-item recovery, once-only XP and bounded24-slot query cost/VConsole.
A lookup snapshot does not certify atomic identity across later native callbacks.
Other spawn-handler setup eligibility remains unchanged; this is not full missing-
event hero initialization, clone-kit/ability acceptance or whole-addon reload
repair. Damage/kill attribution, disconnected membership and broader bootstrap/
progression gates remain separately open. No reward/balance/progression/hero
ability change, asset/layout compilation, engine control, remote push or publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-26-selected-hero-tracking.log. The invocation
gate reports159 Node test files. All92 focused cases and existing source/native-
data/KV/localization/map/hero/Boon/setup/transaction/lifecycle checks, wave pressure
and12 native Boss kit/toggle mocks pass. All seven protected contributor sentinels
match with A019 normalization; owned diffs pass whitespace review. Installed Dota
remains6997/11278692. Actual selected-entity/item/reconnect/VConsole/performance
acceptance remains PENDING.


## A064 — P2: duplicated match-membership queries accept deleted offline hero handles (2026-11-27)

**Root cause / trace.** At3087519, WaveManager:GetActivePlayerCount and
waves/rewards:Players independently use selectedHero~=nil for non-abandoned
offline/loading slots. A truthy native handle with IsNull()==true counts as a
defender and reward participant. Its shared Gold/XP denominator is wrong and
Boss Lumber can be paid to that absent hero slot; the same rewards query feeds
Spellbringer's unequal-team normalization. The optional total-count API also
counts spectator teams, while the reward query accepts an explicitly requested
nonplaying team. Production wave callers currently pass2/3; the total/invalid-
team issue is an API-boundary defect, not an observed spectator-spawn incident.
Trace match-config snapshot and frozen wave plans, actual tracked Boss death
through shared Gold/XP and Lumber, delayed XP delivery, Spellbringer state and
reconnect snapshots. Do not confuse alive/dead with native entity validity.

**Research.** Installed Dota remains6997/SourceRevision11278692. Current MCP
CEntityInstance:IsNull explicitly describes deletion of the underlying C++ object.
DOTAConnectionState_t confirms connected2/disconnected3/abandoned4/loading5 and
unknown0/not-yet-connected1/failed6, corroborated by the
[generated server enums](https://docs.moddota.com/lua_server_enums/).
GetSelectedHeroEntity can return a hero or nil; these declarations do not prove
when its pointer becomes nil vs a deleted handle in a real session. Reference-only
Aghanim's Pathfinders2208582400 scripts/vscripts/libraries/utils.lua around104
wraps connection state with a fake-client override. That project-specific policy
is not adopted. No foreign code/assets or new participant/player manager.

**Before evidence.** Eight initial regressions yield six failures and two healthy
controls in %TEMP%/enfos-match-participation-before-2026-11-27.log. The authoritative
before run preloads the exact Rewards/WaveManager sources from3087519 in isolated
Fengari VMs, with the corrected test-only readiness/HUD fixtures. This rechecks
the same failure after removing unrelated mock missing-precache noise; it is not
native hot-reload evidence. Initial/wrong HUD expectation1.25 is corrected to the
existing serialized one-decimal truncation1.2; the actual regen formula remains
unchanged. Two controls retain genuine disconnect rewards and connected-without-
hero XP carry. Failures include null-handle reward/normalization, the connection
matrix, spectator boundaries, future membership queries and the new no-unnecessary-
selected-query contract. Native owner reproduction remains PENDING.

**Repair.** Make WaveManager count the existing Rewards:Players result. This
removes the duplicate policy rather than adding a third helper/service. It accepts
only playing teams2/3; optional nil returns their combined ordered participants.
Connected slots remain eligible even before hero selection. Exclude abandonment
without resolving a hero. Other existing non-abandoned connection states retain
participation only with a selected non-null native handle. Do not require IsAlive:
a dead/respawning hero still belongs to the match. Skip selected-entity queries
when connection state already decides membership. Query the same bounded24slots
in ascending order and retain IDs0/23; no persistent/cached offline ledger.

Wave budgets/locked config remain frozen at their existing snapshot points;
later membership queries observe current native state. Shared reward magnitudes,
Gold/XP fractional carry and delayed XP, Boss formula/Dividend, eligible temporary
disconnect behavior and the existing Spellbringer opponent/own multiplier are
unchanged. Correcting the eligible set restores their existing denominator policy;
no new reward coefficient, offline payout replay or balance retuning. Snapshot
matchParticipationVersion=match-participation-2026-11-27-1 separately from the
unchanged waveRewardVersion. No hero ability/KV/UI/asset change.

**Automated verification.** Ten cases use actual wave count/plan, tracked Boss
death→Gold/XP/Lumber, Spellbringer normalization and pending-XP paths. Cover all
seven native connection states with absent/deleted/present selected handles,
retained dead heroes, correct sole-survivor shares/no ghost carry, actual duplicate
Boss-death/reconnect reward guards, connected preselection XP delivered once,
unchanged mana/cooldowns and HUD rounding, spectator/invalid-team/total bounds,
frozen current-wave count/plan identity, reduced native queries, ordered IDs0/23
and the version snapshot. IsAlive deliberately throws on the hero fixtures so
membership cannot silently become a living-only policy. Resource readiness and
unrelated hero power setup are explicit mocks, not native precache/stat acceptance.
All66 focused participation/reconnect/Boon/economy/wave/Spellbringer cases pass:
%TEMP%/enfos-match-participation-focused-2026-11-27.log. Existing assertions need
no relaxation or fixture migration. Register the new suite in the existing
membership/economy/reconnect group.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify selected-handle deletion/nil and connection transitions, valid
dead/reloading/reconnected heroes, first-wave solo/co-op snapshots, retained wave
plans, correct Gold/XP/Lumber and Spellbringer membership, VConsole and query cost.
This source/mock reproduction does not establish actual API pointer timing or
fairness of the unchanged unequal-team formula. Boss level sampling/targeting and
other distinct connection-state consumers are not blanket-rewritten. Broader
bootstrap/progression, native delivery/reentrancy and owner runtime gates remain
open. No permanent progression, new timer/world scan, engine control, remote Git
push or Workshop/live publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-match-participation.log. The invocation gate
reports160 Node test files. All66 focused cases and existing source/native-data/
KV/localization/map/hero/Boon/setup/transaction/lifecycle checks, wave pressure
and12 native Boss kit/toggle mocks pass. All seven protected contributor sentinels
match with A019 normalization; owned diffs pass whitespace review. Installed Dota
remains6997/11278692. Native membership/handle/connection/reconnect/snapshot,
VConsole and performance acceptance remains PENDING.


## A065 — P2: one native reward failure aborts teammates and leaves Boss/death tracking unresolved (2026-11-27)

**Root cause / trace.** Atf897f9e, Rewards:Credit reserves Gold/XP carry then
calls native ModifyGold and FlushXP without isolation. FlushXP consumes its
pending integer before AddExperience. A throw from the first recipient aborts
OnKill, so the next teammate, Boss Lumber/vote and WaveManager's mandatory death/
Boss cleanup never run. The unit is already marked reward-resolved but can remain
in the hostile registry. A delayed-XP throw also interrupts the main update before
remaining hero/shop/inventory work. Replay cannot safely repair an attempted native
mutation because the call may have applied before throwing. Trace all Credit/
FlushXP callers, Boss death ordering, native Gold observation, pending XP and the
existing main update. Source/mock failure is reproduced; actual owner native
failure/receipt timing remains PENDING.

**Research.** Installed Dota remains6997/SourceRevision11278692. Current MCP
ModifyGold returns int; AddExperience returns bool and documents cloneCount as
an additional argument. The
[primary generated declarations](https://github.com/TypeScriptToLua/Dota2Declarations/blob/master/dota-api.d.ts)
corroborate return types without establishing durable acknowledgement semantics.
Valve's current
[compatibility wrapper mirrored in GameTracking](https://github.com/SteamTracking/GameTracking-Dota2/blob/master/game/dota/scripts/vscripts/game/gameinit.lua)
defaults a missing cloneCount to0; preserve this addon's existing reason/flags and
call shape. The installed VPK did not expose that Lua path, so the mirror is not
claimed as a byte-verified local wrapper. Reference-only Aghanim's Pathfinders
2208582400 scripts/vscripts/pathfinder/item_bag_of_gold.lua around23 directly
splits/distributes Gold; it supplies no failure receipt or safe-retry proof.
No foreign code/assets, new timer, backend or independent economy manager.

**Before evidence.** Twelve initial cases produce eleven failures and one healthy
integer/fractional-return control. The authoritative before log preloads the exact
Rewards/game-mode sources fromf897f9e in fresh Fengari VMs, after completing the
unrelated mock FOW adapter:
%TEMP%/enfos-reward-delivery-before-2026-11-27.log. The four before/after-mutation
Gold/XP cases execute actual tracked Boss death and demonstrate the early abort;
other cases define missing-API recovery, reentry and bounded diagnostics contracts.
This is not evidence of eleven separate native engine incidents.

**Repair.** Book both currencies, then flush them independently in the existing
Rewards service. Reserve only an integer actually about to be attempted, before
calling native code. Protect Gold and XP mutation separately and release their
per-player in-flight latches on handled failure, so remaining recipients and
mandatory death/Boss cleanup proceed. Gold failure no longer prevents that
recipient's independent XP. Calls which throw after an attempt are not restored
to carry: they may already have applied. Aggregate their intended amounts/counts
in match-local creditFailures diagnostics, never as payable debt. Bound IDs to
24slots and diagnostic resources to Gold/XP/XP-lookup; cap error text and log the
first failure per player/channel. Read failures have attempted0/deferred status.
The aggregate amounts are uncertain attempts, not confirmed lost or unpaid funds.

A missing native mutation API, absent selected hero or failed lookup has not
attempted that currency. Preserve its whole/fractional carry. The existing main
update flushes known-unattempted Gold before hero discovery, including slots with
no selected hero; the existing selected-live-hero path flushes XP. No repeat of an
uncertain native write, no new payout timer or persistent progression. Repeated
service Init still resets carry/diagnostics as before and remains a separate
lifetime review, not a certified same-object restore feature.

**Reentry correction.** Gold/XP callbacks can book new earnings during delivery.
Per-resource latches prevent recursive mutation of the currently reserved sum.
An additional controlled selected-lookup callback exposes stale XP consumption:
%TEMP%/enfos-reward-lookup-reentry-before-2026-11-27.log. Hold the XP latch across
lookup, validate/read safely, then recompute latest carry before reserving. New
XP during lookup is consumed once; XP booked during the actual XP mutation stays
pending for the next flush. Source reentry injection is not a claim that the
native getter routinely emits such callbacks.

**Verification / compatibility.** Fifteen new cases cover actual Boss Gold/XP
errors before/after mock mutation, remaining team shares, independent currencies,
Lumber/vote/registry cleanup, duplicate death and no ambiguous replay, missing
APIs/hero/read recovery, fractional carry, Gold/XP/lookup reentry, bounded
aggregate diagnostics/logging, malformed slots/channels, terminal freeze and
snapshot metadata. Compatibility mocks intentionally return0/false after their
mock effects: this preserves existing bookkeeping and does not infer native
return-value meaning. Two old partial reward-service mocks expose the new flush
hook without changing item or timing assertions. All76 focused reward/wave/Boss/
Boon/membership/inventory/recovery cases pass:
%TEMP%/enfos-reward-delivery-focused-2026-11-27.log. Register the suite in the
existing economy/reconnect group. Snapshot
waveRewardDeliveryVersion=wave-reward-delivery-2026-11-27-1 separately from existing
lifecycle/membership versions. Amounts, kill-share bonus/Prosperity, native Gold/XP
reasons, level curve and ordinary API return handling remain unchanged.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify native mutation/filters/level-up callbacks and error timing,
actual receipts, cap50/49-point behavior, pending delivery/reconnect, full Boss
cleanup, pause/end ordering, VConsole and cost. This fixes failure propagation
and safe unattempted recovery, not reconciliation of uncertain native outcomes.
Never auto-repay diagnostic totals without evidence: doing so can duplicate
already-applied resources. Other native accessors, full initialization/reload
and generic transaction guarantees remain open. No hero ability/KV, balance,
asset/layout compilation, owner engine control, remote push or live publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-reward-delivery.log. The invocation gate
reports161 Node test files. All76 focused cases and existing source/native-data/
KV/localization/map/hero/Boon/setup/transaction/lifecycle checks, wave pressure
and12 native Boss kit/toggle mocks pass. All seven protected contributor sentinels
match with A019 normalization; owned diffs pass whitespace review. Installed Dota
remains6997/11278692. Actual native credit/reentry/receipt/end/reconnect and
VConsole/performance acceptance remains PENDING.


## A066 — P2: Rewards Init erases earned carry, active credit latches and uncertainty diagnostics (2026-11-27)

**Root cause / trace.** At8363c74, Rewards:Init reloads unit KV and replaces all
Gold/XP carry, in-flight maps and failure summaries. Same-object rebinding loses
known-unattempted/fractional earnings and uncertainty evidence. During a native
Gold/XP callback it also releases the active resource latch, allowing new rewards
to recurse and losing prior fractional/new carry. Trace the sole production
entry WaveManager:Init→Rewards:Init, standalone/direct reward entry points,
Configure/Estimate, native credit callbacks, pending main-loop flushes and snapshot
versions. Source evidence is same-object invocation, not a claim that ordinary
reconnect itself invokes Init or that whole WaveManager reload is safe.

**Before evidence.** Ten original regressions give nine failures and one fresh-
module empty-state control pass:
%TEMP%/enfos-reward-initialization-before-2026-11-27.log. They exercise actual
Credit/FlushGold/FlushXP, native callback hooks and configured/estimated bounty
paths. Native calls and file reads are explicit mocks; owner engine evidence is
still PENDING. A separate regression catches an initial empty-cache retry hole in
the first repair:
%TEMP%/enfos-reward-initialization-empty-before-2026-11-27.log.

**Research.** Installed Dota remains6997/SourceRevision11278692. Current MCP
LoadKeyValues and the
[generated primary API](https://docs.moddota.com/lua_server/declaration)
define a table created from the supplied KV path; they do not certify failure/
readiness timing. The project already caches match configuration and uses
same-object state-preserving economy/Boon/Spellbringer initialization. Reference-
only Aghanim's Pathfinders2208582400
scripts/vscripts/modifiers/modifier_minor_ability_upgrades.lua around251 loads
an item table at module scope before its modifier getters. This illustrates
retained authored data, not reward-reset/failure recovery or permission to copy
its modifier/item code. No external code/assets or new state manager imported.

**Repair.** Fill missing reward maps rather than replacing existing ones. Preserve
Gold/XP carry, native Gold/XP in-flight maps and creditFailures by identity,
including during callbacks. Initialization neither pays resources nor replays
uncertain amounts, installs listeners or schedules a thinker. Keep a nonempty
loaded unit reward table stable for the match so another initialization cannot
silently switch future bounty data. Fill helper maps before a first read: a thrown
read leaves earlier carry intact and remains visibly failed/retryable. Nil/empty
initial data is not latched as permanently ready and can be read on a later
explicit Init. Configure uses the previous default/zero fallback without nil
indexing while data is missing; Estimate retains its existing fallback. This
preserves fallback compatibility, not proof of mandatory-data readiness or a
new wave-start barrier/automatic file-reload mechanism.

A genuinely fresh server module still begins with empty ledgers. No production
reset API or account/profile/cross-match storage. Snapshot
waveRewardInitializationVersion=wave-reward-initialization-2026-11-27-1 separately
from delivery, membership and lifecycle versions. This supersedes only the
Rewards same-object reset concern in A065; the full scheduler/Activate/VM lifetime
and missing-data initialization policy remain open.

**Verification.** Twelve cases check whole unattempted and accepted fractional
Gold/XP, stable table references, once-only deferred delivery, protected Gold/XP
callbacks with new rewards, preserved uncertainty aggregates and once-per-channel
logs, stable cached data/configuration/estimates/native bounty suppression,
nil/empty/thrown first-read retry, missing-map fill, empty fresh modules and
separate version metadata. No fixture migration or weaker numeric assertion is
required: all76 focused initialization/delivery/Boon/wave/membership cases pass,
plus46 existing legacy Lua behaviors:
%TEMP%/enfos-reward-initialization-focused-2026-11-27.log and
%TEMP%/enfos-reward-initialization-legacy-2026-11-27.log. Register the new suite in
the existing reward/economy group. The initial legacy run passed before the extra
empty-read case; the final full command checks that case and the complete runner.
These tests do not establish native mutation acknowledgement or atomic receipts.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify supported same-object rebinding, real pending/fractional rewards,
uncertainty logs, native callback ordering, KV load/cache behavior, reconnect/end,
VConsole and cost. Native uncertain-outcome reconciliation stays open; preserved
diagnostics are not automatically payable debt. WaveManager still has separate
state/listener/scheduler reset behavior: do not infer a safe whole-addon reload
from this Rewards fix. Map-restart VM lifetime, complete missing-data/start gates,
per-hero runtime/level-point and broad project acceptance remain pending. No hero
ability/KV balance change, asset/layout compilation, owner engine control, remote
Git push or Workshop/live publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-reward-initialization.log. The invocation
gate reports162 Node test files. All76 focused/46 legacy cases and existing
source/native-data/KV/localization/map/hero/Boon/setup/transaction/lifecycle
checks, wave pressure and12 native Boss kit/toggle mocks pass. All seven
protected contributor sentinels match with A019 normalization; owned diffs pass
whitespace review. Installed Dota remains6997/11278692. Actual native reward/
KV/rebind/callback/VM/end/reconnect/VConsole/performance acceptance is PENDING.


## A067 — P2: inconsistent ownership drops authored last-hit bonuses and can interrupt Boss death cleanup (2026-11-27)

**Root cause / trace.** At cf2afbb, ScoreboardManager walks up to eight owner
entities, accepting direct owner/player IDs, while Rewards:OnKill unconditionally
calls the attacker NPC-only GetPlayerOwnerID. An indirect owner can receive stats
credit yet lose the authored20% bonus on its equal Gold share. An attacking
base entity without that method throws before remaining awards, Boss Lumber,
Boon vote and mandatory wave/Boss retirement. Both old lookups also accept bad
owner-ID shapes or expose throwing getters. Trace real entity_hurt/entity_killed
stats consumers, WaveManager:OnEntityKilled, Rewards:Players/Credit, native XP,
Boss Lumber/votes and registry cleanup; retain all existing terminal/duplicate/
cohort exclusions. The design's equal-share plus20% killer-own-share rule is the
source requirement, not a newly chosen balance change.

**Before evidence.** Nine original tests yield five failures and four controls
against the pre-repair sources:
%TEMP%/enfos-player-owner-before-2026-11-27.log. Tests invoke actual methods with
explicit native adapters, not native event dispatch. A subsequent injected native
getter error reproduces a remaining interruption after the first repair:
%TEMP%/enfos-player-owner-throw-before-2026-11-27.log (11 pass,1 fail). Owner Tools/
VConsole reproduction remains PENDING; no claim that all current native summoned
units themselves omit the getter or that native methods actually throw in a
specific live match. The base-entity class contract and inconsistent project
attribution paths establish the source defect.

**Research.** Installed Dota6997/SourceRevision11278692 remains the reference.
Current MCP and [generated primary API](https://docs.moddota.com/lua_server/declaration)
place GetPlayerOwnerID on CDOTA_BaseNPC, GetPlayerID on CDOTA_BaseNPC_Hero and
GetOwner on CBaseEntity; a generic entity is not guaranteed the NPC-only method.
The inherited IsNull check and existing Validation.PlayerID provide validity
boundaries, not proof of callback/handle timing. Reference-only Aghanim's
Pathfinders2208582400 scripts/vscripts/pathfinder/modifier_hero_select.lua around
78 directly resolves the known hero parent's GetPlayerOwnerID for positioning
and later uses GetPlayerID for hero preload. Its known-class assumption does not
establish a safe universal attack-entity resolver. Full4792-character source read;
no code/assets copied, no external dependency or license assumption introduced.

**Repair.** Extract the project's bounded ownership traversal into one read-only
lib/player_owner helper shared by stats and rewards. Preserve valid direct-owner
priority, then valid player-ID, then parent fallback, eight entities maximum.
Validate finite integer slot shape0..23 before existing native validity; invalid
candidates can fall through to a valid owner. Read current ownership each time;
no player/handle cache, new service/listener/thinker or IsAlive requirement. A
private bound cannot be increased by changing exported metadata. The reward loop
still grants the existing bonus only to a resolved ID actually in its defending
cohort; unresolved attacks still earn shared rewards, without guessed bonus/stats.

Protect only the owner lookup. Unexpected getter/native-validation exceptions
return unknown and retain one scalar failure count, with one protected warning
per module lifetime and512-character error detail. A diagnostic/logger failure
cannot interrupt settlement. No payout replay, invented compensation or persistent
profile state. Other native methods outside this helper retain their own existing
boundaries; this is not blanket entity-exception safety. Snapshot
playerOwnerVersion=player-owner-resolution-2026-11-27-1 separately; stats/reward
lifecycle strings, bounty/XP formula, native credit reasons and hero abilities/KV
are unchanged.

**Verification.** Thirteen new cases plus existing scoreboard lifecycle/respawn,
Boon economy, reward delivery and wave death regressions give59 passes:
%TEMP%/enfos-player-owner-focused-final-2026-11-27.log. Standalone scoreboard Lua
also passed before the exception extension and is included in the final full
command. Cases cover real stats/reward methods and Boss settlement, indirect and
controller-only actors, direct priority, malformed/native-invalid IDs, nil/deleted/
self/cyclic/depth bounds, fresh owner changes, dead owners/slot23, opponent cohort
exclusion, duplicate rewards, independent version metadata, throwing four owner
methods and failing diagnostics. The first post-repair ID-query test needed its
observation array cleared after Stats:Init native validity calls; numeric/range
assertions were not weakened and no existing fixtures needed migration. Register
the suite in the existing scoreboard group.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify actual summoned/controlled/base-entity inheritance, native
selected ownership after reconnect/replacement, damage/kill/Gold/XP outcomes,
normal/Boss duplicate/overlap order, handle invalidation, VConsole and hot-path
cost of protected lookup/native validity. The helper does not infer ownership
from damage inflictors or change class-specific native owner semantics. Native
credit uncertainty, complete service initialization, all hero kits and broader
audit coverage remain open. No asset compilation, engine control, remote Git push
or Workshop/live publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-player-owner-final.log. The invocation gate
reports163 Node test files. All59 focused cases, standalone scoreboard Lua and
existing source/native-data/KV/localization/map/hero/Boon/setup/transaction/
lifecycle checks, wave pressure and12 native Boss kit/toggle mocks pass. All
seven protected contributor sentinels match with A019 normalization; owned diffs
pass whitespace review. Actual native ownership/event/VConsole/performance
acceptance remains PENDING.


## A068 — P1: optional wave/Life presentation can strand leaked actors and skip elimination (2026-11-27)

**Root cause / trace.** At8c9b4ef, LifeCore:SetLife commits Life then publishes
before CheckGameOver. ApplyDamage similarly commits damage/reporting, then calls
sound/shake and publishes before elimination. Any thrown optional call skips the
winner even with Life already zero. ProcessLeak has already latched enfosLeaked,
so it cannot simply retry the same unit. Even after fixing only Life delivery,
WaveManager:OnCreepRemoved publishes its status before returning to ForceKill/
UTIL_Remove; a shared UI outage can still strand an already-unregistered living
actor. WaveManager initialization/transitions also depend on that raw setter.
Trace both wave_info keys, wave HUD/scoreboard consumers, Init/Sync/OnThink,
actual Core→ProcessLeak→damage/report→winner→retirement/removal and the existing
main postgame update. This is a source control-flow defect under injected boundary
failure, not evidence of a specific live native outage.

**Before evidence.** After correcting the observation fixture to count only UI-
failure diagnostics (ordinary LEAK warnings are intended), ten initial cases
produce nine failures and one healthy native-argument/payload control pass:
%TEMP%/enfos-wave-life-publication-before-final-2026-11-27.log. Tests call actual
LifeCore/WaveManager/Report/Boon methods with explicit native adapters. Ordinary
and Boss leak examples reproduce Life commitment followed by aborted cleanup or
winner. Owner engine reproduction remains PENDING; no Dota/VConsole control used.

**Research.** Installed steam.inf remains6997/SourceRevision11278692,
Nov25 17:52:45. Current MCP exposes SetTableValue(table,key,handle):bool,
EmitGlobalSound(string):nil and ScreenShake(Vector,float,float,float,float,0|1,bool):nil.
[Generated primary API](https://docs.moddota.com/lua_server/declaration) supplies
the same boundaries. Void effects are not acknowledgement receipts. Valve's
Custom Nettables page returned403; this is recorded rather than treated as read.
The original reporter's [Valve issue31393](https://github.com/ValveSoftware/Dota2-Gameplay/issues/31393)
described a7.41 Vector/ScreenShake regression and confirmed its fix on2026-03-25;
the issue is closed. It is historical evidence that this boundary can change,
NOT proof6997 still has that issue, and no guessed Vector conversion is added.

Reference-only Enfo's Survival3591082091
scripts/vscripts/triggerhpradiant.lua (full5486-character read) latches a portal
score, updates team health, plays portal presentation and finally declares a
winner; optional leaderboard submission is protected with pcall. That known
optional/mandatory distinction is useful, but its unprotected presentation order
is not a correctness model. Its20-Life Boss penalty,50-round assumptions, global
unit scan and leaderboard dependency are rejected for Enfos SametC. No code or
assets imported and no permission/license inferred from Workshop visibility.

**Repair.** Keep each existing manager responsible for its fixed wire key and
one latest pending snapshot. Missing/throwing/explicit-false setters return pending
without escaping into gameplay; ordinary nil adapters remain compatible. Protected
warning once per channel/outage,512-character detail. Obsolete failed records
cannot duplicate the warning already owned by a newer pending row. Successful writes clear
only their own record, preserving a newer pending row created during reentry.
No historical queue or new state service. Main's existing quarter-second update
retries stored rows before native POST_GAME retirement and keeps only that final
publication work alive until all existing channels are clear. Retry never rebuilds
payloads, scans/prunes units, processes a leak, changes Life, awards resources,
spawns or replays transient effects. Wire keys/fields and all numeric rules remain.

Protect leak sound and shake separately with two bounded consecutive-failure
counters, one protected warning per effect/outage and reset on successful use.
A missing/failed effect does not suppress the other attempt or mandatory Life/
winner/removal work. No delayed sound/shake replay. Existing sound names, Core
positions and shake arguments remain unchanged; asset rendering/audibility are
still owner acceptance, not certified from mocks. Snapshot
wavePublicationVersion=wave-life-publication-2026-11-27-1 in data-only config,
without importing engine-bound managers just to inspect metadata.

**Verification.** Thirteen new cases plus existing wave death/spawn recovery,
Boon lifecycle, economy publication, selected-hero tracking, match-report delivery
and native credit regressions give101 passes:
%TEMP%/enfos-wave-life-publication-focused-final-2026-11-27.log. New cases cover actual
normal/Boss leak accounting/report freeze/vote closure/winner/removal, startup,
Life setter/restoration/cap, shared/missing/rejected/accepted-then-thrown delivery,
latest-only and independent recovery, postgame main retirement without gameplay,
native effect arguments, nil adapter compatibility, bounded UI/effect warnings,
failed diagnostics, absent sound/failing shake, metadata and transport reentry.
Register the suite in the existing wave/portal group. The before fixture correction
changes only which warnings are observed; no Life, cleanup or winner assertion is
weakened. Existing fixtures required no migration in the focused run.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify real Core/actor/death callback order, current zero-Life/report/
Boon/native winner behavior, actual two-row HUD/scoreboard replication/reconnect,
sound/shake and error recovery, VConsole and dense-wave/final update cost. A
successful setter still does not prove the client rendered a row; final retries
end with the server VM. Genuine payload-construction/mandatory native kill/remove/
winner failures and whole-LifeCore/WaveManager initialization remain open rather
than silently swallowed. Match limits, hero skills/KV, balance, map/assets and
localization unchanged. No new listener/timer, engine control, remote Git push or
Workshop/live publication.


**Initial full verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-wave-life-publication.log. A later addition
to the reentry case exposes duplicate diagnostics from obsolete failed records
(12 pass,1 fail):
%TEMP%/enfos-wave-life-publication-reentry-warning-before-2026-11-27.log. Warning ownership was restricted to the current pending record before repeating
focused/full checks. The initial invocation gate reports164 Node test files. All101 focused cases and existing source/
native-data/KV/localization/map/hero/Boon/setup/transaction/lifecycle checks,
wave pressure and12 native Boss kit/toggle mocks pass. Existing fixtures require
no migration. All seven protected contributor sentinels match with A019
normalization; owned diffs pass whitespace review. Installed Dota remains6997/
11278692. Native leak/winner/replication/effect/VConsole/performance acceptance
remains PENDING.


**Final verification after the diagnostic repair.** Full npm run check exits0
with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-wave-life-publication-final.log. The runner
invokes all164 Node test files. All101 focused cases pass with the strengthened
reentry assertion, and the complete source/native-data/KV/localization/map/hero/
Boon/setup/transaction/lifecycle checks, wave pressure and12 native Boss kit/toggle
mocks pass. All seven protected contributor sentinels still match with A019
normalization; owned diffs pass whitespace review. Native acceptance remains
PENDING. No contributor changes staged or remote publication performed.


## A069 — P1: release verification can approve packages missing new code/assets or using stale UI sources and wrong local identity (2026-11-27)

**Root cause / trace.** At11c0851 the verifier trusts the prepared manifest's own
file list and compares only those named files. Adding a new required Lua module
or compiled particle after preparation leaves all named files unchanged and can
still return success. A duplicate manifest row can replace an omitted row while
preserving its length. Panorama compilation checks run only during preparation,
visit only direct game/custom_game children, and bind no raw source hash; source
edits/new nested or canonical content-only files can pass the old archive gate.
The verifier does not bind release.json, VDF or archive identity/local paths or
rerun the existing map-configuration gate. Moved VDF paths remain unchanged by the
builder, so SteamCMD could target an unverified folder. Trace preparation→VPK/
manifest/publish_data/VDF→verification→workshop_upload.ps1 -Apply/SteamCMD docs.
The upload script already requires verification; no upload API change is needed.

**Before evidence.** Run final19 CLI cases using exact git-show11c0851 preparation
and verification scripts copied to temporary fixture roots, without swapping the
working sources:14 failures,5 controls:
%TEMP%/enfos-workshop-release-before-final-2026-11-27.log. Original12-case run gave
9 failures/3 controls. A later two-case source-origin audit also exposes a hole in
the first repair: canonical content-only or divergent mirror edits were ignored
when only game sources were scanned:
%TEMP%/enfos-workshop-content-source-before-2026-11-27.log. The final collector
covers both roots. Negative cases change one relevant input; unchanged packages,
existing-byte corruption/rename rejection and intentionally excluded Tools maps/
debugger files remain controls. This is real local CLI/VPK byte evidence, not
native game rendering or actual Steam delivery.

**Research.** Installed Dota remains6997/SourceRevision11278692. The
[official ISteamUGC contract](https://partner.steamgames.com/doc/api/ISteamUGC#SetItemContent)
sets the local content folder for a submitted item; semantic completeness against
our authored source is a local responsibility (inference from that boundary).
Valve's VPK-format page returned403; do not claim it was read. Current installed
MCP build dry-run confirms resourcecompiler input under content/dota_addons and
output under game/dota_addons with the Dota game root. Its wildcard recursive
command is NOT executed: only one stale JS is compiled explicitly below.
Reference-only Workshop3591082091 addoninfo.txt (362 characters) declares its own
entrypoints/team configuration. It provides no source-vs-package freshness gate,
and its3v3/6-player fields are not copied. The existing project's map inventory
and strict quoted KV parser are reused. No external code/assets are copied.

**Repair.** Extract the existing allowed-root/extension walk and addoninfo Tools-
arena transformation into one read-only workshop_payload helper shared by both
CLIs. Preserve package VPK v1 encoding, CRC logic and production filtering. Enforce
complete unique current payload membership and byte hashes before archive reads.
Recursively inspect .xml/.css/.js under both game and canonical content Panorama
custom_game trees; require compiled game siblings and reject divergent copies
modulo CRLF. Canonical content-only sources remain supported when compiled.
Record raw source sizes/hashes, so restoring an old mtime cannot hide a later edit.
Timestamp freshness remains conservative and is not compilation provenance proof.

Release manifest schema2 records payloadPolicyVersion=workshop-payload-2026-11-27-1,
releaseConfigSha256 and panoramaSources. Old schema or changed raw config requires
explicit re-preparation. Bind config/VDF app/item/title and archive filename/item,
plus exact current local content/preview paths. Strict parse rejects duplicate
VDF fields. Builder preflights existing identity/required fields and refreshes
local paths after relocation while retaining saved identity/visibility. Both
CLIs run the existing read-only map-integrity subprocess. Verification never
compiles, rebuilds, uploads or changes visibility. This is not publication
permission or a new game-state/hero feature. The old archive reader remains
independent and configurable with its existing ENFOS_VPK_READER setting.

**Actual local compile gap.** Read-only collection of the real working tree finds
wave_hud.js newer than its ignored .vjs_c (source2026-11-25 versus output2026-10-04).
Verify both existing Steam addon junctions resolve exactly to this workspace and
compare content/game source text, then run installed resourcecompiler for only
that JS, no wildcard/-r/map command. It confirms input dependency CRC mismatch:
disk E7F4D4AB versus previous384C63E1, then exits0:1 compiled,0 failed,0 skipped.
Log:%TEMP%/enfos-wave-hud-refresh-2026-11-27.log. The existing shutdown diagnostic
Leaked KeyValues blocks:164 remains a compiler diagnostic, not a Lua/runtime pass.
Old compiled SHA2569d34f8be77e7fd32feb85dd129e2010ebe153e4aab2573f59f67d1e8deb2711f;
new656beaca5ef64b356f178d26c10193e1323ee6a5d8a440fce13f8c4b86361cb9.
No authored wave HUD source is changed here. Recollection now reads229 allowed
files/25786249 bytes and76 source records/38 pairs. This includes protected WIP;
it is discovery, not an approved committed release candidate or a rebuilt archive.
Structured evidence:[WORKSHOP_PAYLOAD_REVIEW_2026-11-27.json](WORKSHOP_PAYLOAD_REVIEW_2026-11-27.json).

**Verification.** Nineteen new CLI cases plus eight existing map/particle cases
pass27/27:
%TEMP%/enfos-workshop-release-focused-final-2026-11-27.log. Repeat all19 with the
installed independent MCP Vpk reader instead of the portable test adapter:19/19
pass:%TEMP%/enfos-workshop-release-mcp-reader-final-2026-11-27.log. The portable
reader is self-authored test-only support for embedded VPK v1, not a production
replacement or native general-format claim. Cases cover new Lua/particle, rename,
changed bytes, corrupt archive, unexpected upload files, duplicate membership,
nested/canonical source, mirror drift, old mtimes/stale compilation, config/VDF/
archive identity/local path drift, relocation and rejected map gate. Healthy
archive reads prove addoninfo Tools stripping. Existing map fixture gains only
the two new CLI module dependencies; no map/particle assertion is weakened.
Register the suite in the compiled-map/pipeline group. Actual map integrity also
passes all17 configured outputs. Five existing release artifact fingerprints
are preserved for the final read-only comparison; real preparation/upload is not
run. No game Lua/KV/hero skill or release config change.

**Acceptance / remaining scope.** IMPLEMENTED; LOCAL COMPILE AND ARCHIVE FIXTURES
VERIFIED; NATIVE GAME/WORKSHOP ACCEPTANCE PENDING. All-source package comparison is
point-in-time and bounded by the existing supported roots/extensions, not proof
of every transitive asset. Material/sound/particle compilation provenance, full
PNG validation, auxiliary metadata consistency/hashes, path-case portability,
crash-atomic multi-file writes and concurrent edit/upload locking remain open.
Keep the existing actual package untouched; a later explicit owner publication
request requires a new prepared/verified candidate, gameplay gates and independent
download validation. No native Dota launch/control, map rebuild, remote Git push,
Steam account operation or Workshop/live publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-workshop-payload.log. All165 Node test files
are invoked. The27 focused and19 installed-reader cases pass; existing source/
native-data/KV/localization/map/hero/Boon/setup/transaction/lifecycle, wave pressure
and12 native Boss kit/toggle mocks pass. Seven contributor sentinels match with
A019 normalization. Five actual existing release artifacts (manifest, VDF, PNG,
publish_data and VPK) retain exact bytes. The17-output approved map gate passes;
owned diffs pass whitespace review. Actual UI rendering/input/cache/reconnect,
engine gameplay/performance and Workshop publication/download remain PENDING.

The separate read-only model/resource validator exits0 as well: 303 ability
icons and318 literal runtime paths resolve in installed/native or local data.
Log:%TEMP%/enfos-model-check-2026-11-27-workshop-payload.log. File presence is not
rendering, sound playback, transitive dependency or gameplay acceptance.


## A070 — P2: one failed asynchronous resource submission permanently blocks its unit and waiting consumers (2026-11-27)

**Root cause / trace.** At98ba305, Gate:RequestPlan inserts a not-ready unit state
before PrecacheUnitByNameAsync. A raised call sets failed=true, but every later
request skips an existing state. No callback is available after a failed-before-
acceptance submission, so readiness can never recover. WaveManager warmup, Boss
warning/start and active readiness wait, direct SpawnNextBatch, Future
Reinforcements and the Tools arena share that helper. The automatic wave/Tools
waits only read IsPlanReady; they never resubmit known-error work. This is distinct
from a healthy long asynchronous load, which must remain pending without timeout
replay. Whole WaveManager/Life/Boss Init also resets authoritative state and
registrations on repeat; that separate existing open issue is not repaired here.

**Before evidence.** Thirteen final cases preload exact git-show98ba305 Gate,
WaveManager, Tools room and balance config sources into isolated Fengari VMs:
10 failures/3 controls:
%TEMP%/enfos-resource-recovery-before-final-2026-11-27.log. The original ten cases
gave7 failures/3 controls. Reproduce actual normal/Boss gate waits and Tools
resource-to-hero discovery, plus delayed callbacks and callback/error ordering.
All native functions, clocks and entities are explicit adapters, not an observed
owner Dota failure or proof of native cache semantics.

**Research.** Installed steam.inf remains6997/SourceRevision11278692. Current MCP
and [generated primary API](https://docs.moddota.com/lua_server/declaration)
declare PrecacheUnitByNameAsync(string,callback,optional playerID):nil and document
completion through the callback. Native SetContextThink also returns void; no
new thinker is installed. Valve's
[gameinit source mirror](https://raw.githubusercontent.com/SteamTracking/GameTracking-Dota2/master/game/dota/scripts/vscripts/game/gameinit.lua)
keeps an omitted player ID as default-1; existing two-argument submission remains.
The mirror is supporting source, not byte verification of the installed VPK.
Reference-only Workshop1236515820 scripts/vscripts/pregame.lua around760 sets its
cached-hero flag and spawns only inside completion. The inspected returned excerpt
is truncated from a167697-character file; no full-file/native-working claim.
It illustrates callback gating, not retry/exhaustion policy. No source/assets copied.

The reporter of [GameNetworkingSockets issue394](https://github.com/ValveSoftware/GameNetworkingSockets/issues/394)
links long-match precache use to reconnect message-size failures. It was closed
2026-04-29 as outside that repository's responsibility; closure is NOT evidence
of a Dota fix or proof this build reproduces it. This supports bounding uncertain
retry submissions and retaining actual long-match/reconnect/memory gates. Do not
assume a raised native call had no side effects or duplicate resource handles are
free/idempotent.

**Repair.** Keep one state per gate/name and retry only a failed submission after
5 game seconds, at most3 total attempts per state. Reserve attempt/inFlight before
native invocation; pending accepted calls and ready names do not repeat. Protect
request/completion/error diagnostics so logging cannot poison actual completion.
Warn through existing error telemetry on first/final errored attempt, not every
poll. Preserve state identity for old/new completion callbacks; any completion
marks the same name ready, including after exhaustion. A callback that runs before
a raised return remains authoritative. Ordinary void/nil and other nonthrowing
returns are not interpreted as readiness receipts. IsPlanReady remains read-only.

An error can still follow native acceptance: at most three uncertain submissions
per gate/name may coexist. This is a finite resource-submission budget, not an
exactly-once handle promise, population cap or financial mutation retry. No timeout
turns an accepted pending request into another attempt. Permanent failure or a
missing callback remains visibly blocked without creating missing-resource units,
dropping batches, advancing completion or inventing cleanup/unload IDs.

Poll failed active plans from the existing wave wait/direct batch path and Tools
wait; recheck after submission for immediate callbacks. Preserve pending batch,
plan/gate/table identity and combat deadline until readiness. Existing Future
Reinforcements RequestPlan/check path inherits this policy when invoked; no queued
or automatic cast/resource award is added. Snapshot
bossResourceVersion=resource-submission-recovery-2026-11-27-1 independently from
spawn delivery. Helper-only submission protocol: no unit/ability resource IDs,
hero skills/KV/precache content lists, coefficients, map, UI or four locales change.

**Verification.** Thirteen new cases plus existing resource gate, hero test room,
wave spawn recovery, native Boss pipeline and Future-effect cases give49 passes:
%TEMP%/enfos-resource-recovery-focused-final-2026-11-27.log. Cover backoff, finite
per-name budget, delayed requests without replay, late callbacks after budget,
completed/accepted-before-error paths, native reentry, duplicate plans, cached
peers, protected diagnostics, actual wave/manual/Tools wait continuation, batch/
deadline/gate identity, pause/native end and independent version metadata. The
Future-effect suite remains existing coverage, not new end-to-end resource-fault/
paid-cast certification. No fixture migration or weakened assertion. Wire the
new suite into the existing native Boss/resource group.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner6997
Dota must verify supported native error/callback/handle ordering, normal and12
Boss resource preparation, exact native casts/models/FX/SFX, Future mana/refund/
single five-unit group, Tools preparation, pause/reconnect/end, VConsole and
long-match cache/memory/network cost. A delay alone is never failure proof; no
callback/exhaustion remains pending. Same-object WaveManager/Life/Boss and full
Activate/listener/thinker lifetime, map VM/clock reset and required-data gates stay
open. No new timer/actor/global scan, authored skill/balance change, native game
launch/control, compiled asset/map rebuild, remote Git push or Workshop/live
publication.


**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-resource-recovery.log. The invocation gate
reports166 Node test files. All49 focused cases and existing source/native-data/
KV/localization/map/hero/Boon/setup/transaction/lifecycle, wave pressure and12 native
Boss kit/toggle mocks pass. After that command, only the misleading normal-wave
resource-wait comment is corrected; Lua5.1 AST equality with comments disabled
proves executable source unchanged. Separate read-only model/resource validation
also exits0:303 ability icons and318 literal paths resolve, rendering pending.
Log:%TEMP%/enfos-model-check-2026-11-27-resource-recovery.log. Seven contributor
sentinels match with A019 normalization and five existing real release artifacts
retain exact bytes. Owned diffs pass whitespace review. No asset compilation is
required here; native resource/error/callback/cache/reconnect/VConsole/performance
acceptance remains PENDING.

## A071 — P1: repeated Wave/Life/Boss Init resets the match and duplicates or poisons callback ownership (2026-11-27)

**Root cause / trace.** Atf020bc9 every WaveManager:Init clears wave/config/
difficulty, pending batches, hostile/resolution maps, recovery state, resource
gate/plan and special counters. LifeCore:Init restores100 Life and reopens ended
state; BossFramework:Init discards live registrations. Native actors remain while
their reward/cleanup/AI authorization disappears. Pending resource callbacks
target the abandoned gate. Each Init also registers input handlers and a context
again, without explicit retry/reentry/session ownership. Trace the production
Activate→InitGameMode→WaveManager:Init entry, helper calls, resource completion,
death payout/retirement, Boss controllers, publication and timer lifetime. This
does not prove that ordinary reconnect itself invokes Init or full Activate is safe.

**Before evidence.** Fifteen final cases preload exact git-showf020bc9 Wave/Life/
Boss/config sources:14 failures/1 fresh-start control:
%TEMP%/enfos-wave-initialization-before-final-2026-11-27.log. The first12 cases
failed12/12; their unbounded reentry adapter reached the30-second child timeout.
The final reproduction stops at its third recursive entry to fail promptly.
Working sources are never swapped. Native APIs/clocks/actors are explicit mocks;
owner Dota/VConsole reproduction remains pending.

**Research.** Current MCP and [generated primary API](https://docs.moddota.com/lua_server/declaration)
define native listener IDs, custom callback EntityIndex/event arguments and the
void context setter. The [official thinker documentation mirror](https://www.dota2.com.cn/wiki/Dota_2_Workshop_Tools/Scripting/ThinkerFunctions.htm)
supports named callbacks and interval/nil retirement, not proof of native slot
replacement/acceptance or map VM lifetime. Installed Dota remains6997/11278692.
Reference-only Workshop3591082091 scripts/vscripts/libraries/custom_indicator.lua
(full1339 characters) guards Init to retain its listener table and avoid repeated
subscription. It does not solve partial failure. Reuse the project's existing
state-preserving economy/Boon/Spellbringer/reward and session/latch patterns.
No external code/assets or new manager service imported.

**Repair.** Fill only missing Wave state/team rows; retain existing scalar values,
table identities, config/difficulty, batch/cursor/waits, registrations and resource
gate/plan. Reset specials and request authored warmup once per new manager state.
LifeCore retains zero/current Life and terminal state, filling only absent rows;
nil dependency input retains its prior manager. BossFramework retains active
registry and unit state. Protect Init diagnostics; log actual retained Life.
Rewards keeps A066 behavior. There is no production reset/profile/VM epoch API.

Bind both required inputs before scheduling gameplay. Keep healthy handles0 and
legacy nil adapters once. Missing/false/thrown mandatory setup is visible and
retryable. Per-attempt tokens retire unknown accepted-then-raised callbacks before
retry. Physical native subscriptions without a returned handle cannot be certified
or unregistered through that logical fence. One session owns the existing0.5s
context; errors/nil retirement release its latch for explicit rearm. Stale sessions
cannot act or clear replacement Lua ownership. Reentrant Init returns false and
its outer guard releases on success/error. Ended rebinding republishes data without
resource warmup or another gameplay context. A void setter is not an acceptance
receipt or proof of recovery from a silently vanished native context. Snapshot
waveInitializationVersion=wave-initialization-2026-11-27-1 independently.

**Fixture/coverage repair.** Old scenarios used Init to create fresh matches. Add
tests/lib/wave_fixture for explicit fresh Wave/Life/Boss domain state, retaining
the same fake event bus and retiring timer/resource ownership. It does not reset
unrelated services or prove native VM reset. Migrate runtime/resource/native-Boss/
wave delivery/death/report and legacy Life/Boss fixtures with numeric/behavior
assertions intact. A previous Boss fresh-registry test could pass merely because
its subsequent registration replaced state: make the fresh scope explicit and
add the complementary actual live-callback-through-Init regression.

**Verification.** Fifteen new Init cases plus actual Boss callback continuity
and existing wave/resource/Tools/report/lifecycle cases give94 passes:
%TEMP%/enfos-wave-initialization-focused-verified-2026-11-27.log. All46 legacy Lua
behaviors pass:%TEMP%/enfos-wave-initialization-legacy-2026-11-27.log. Cover retained
identities/values, once-only earned death credit, late resource completion, ended/
native-post behavior, KV/API retry, ID0, ambiguous callbacks, context setup/error/
retirement/replacement, reentry, fresh defaults, missing rows/diagnostics and
metadata. First full run finds one report fixture retaining terminal Life:
%TEMP%/enfos-all-code-audit-2026-11-27-wave-initialization.log. Correct its fresh
Life scope; next full run passes. The stronger Boss coverage prompts the final
full run below. No payout/count/deadline/report expectation is weakened.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Supersedes
the same-object Wave/Life/Boss source-reset concern in A066/A068/A070. Full
InitGameMode/Activate/module hot reload and map VM lifetime remain open. Owner
full-server reload6997 must verify cold start and same-object binding during
normal/Boss/pending/live/dead/ended states, handlers/contexts, Life/reward/AI
continuity, reconnect, VConsole and performance. Unknown physical subscriptions,
native context disappearance/slot acknowledgement, cross-map clock/VM reset,
nil/empty required-data start gates and other-service lifetime remain pending.
No actor reset/destruction, skill/KV/balance/locale change, asset/map compilation,
native game control, remote Git push or Workshop/live publication.

**Final verification.** Full npm run check exits0 with zero failed checks:
%TEMP%/enfos-all-code-audit-2026-11-27-wave-initialization-verified.log. All167 Node
test files are invoked. All94 focused and46 legacy behaviors pass, alongside
existing source/native-data/KV/localization/map/hero/Boon/setup/transaction/lifecycle
checks, wave pressure and12 native Boss kit/toggle mocks. Separate read-only
model validation exits0:303 icons/318 literal paths resolve; rendering pending.
Log:%TEMP%/enfos-model-check-2026-11-27-wave-initialization.log. Seven contributor
sentinels match with A019 normalization, five real release artifacts retain exact
bytes, and owned diffs pass whitespace review. Native startup/rebind/handler/
context/VM/reconnect/VConsole/performance acceptance remains PENDING.

## A072 — P1: root initialization replaces match ledgers and repeats completed startup work (2026-11-27)

**Cause / scope.** At a88eeb0, Activate always constructs a new EnfosSametC.
Its InitGameMode also replaces playerHeroes and initializedHeroAbilityPoints,
resets native setup timing/policies, creates another ambient particle, subscribes
both root events again and sets the named update without retry/session ownership.
Activate then invokes every dependent Init again: Tools and setup reset their
match/pick state even though Wave/Economy/Boon/Spellbringer now preserve theirs.
A later startup exception leaves earlier work installed; another Activate repeats
it. Trace root events, selected-hero reconciliation, match_levels point guard,
Tools replacement, map starts/shop, filters, stats, publication retries, all ten
dependent services and their order. Losing the point ledger erases its once-only
guard; do not infer extra level50 points from that alone. No evidence establishes
that ordinary reconnect calls Activate or that this occurs in every native match.

**Reproduction.** Exact git-show a88eeb0 root/addon sources are preloaded by the
test-only ENFOS_BOOT_TEST_REVISION option; working files are not swapped. Final
pre-repair20 cases:17 failures,3 controls (cold start and invalid particle index
recovery). Log:%TEMP%/enfos-game-mode-initialization-before-verified-2026-11-27.log.
The first fixture incorrectly overrode instance handlers while its old
Dynamic_Wrap adapter binds class methods; correct that adapter's handler setup
before using the cold-start control as evidence. All native contexts, events,
services and particles in this fixture are explicit mocks. Owner reproduction
inside Dota remains pending.

**Research.** Installed steam.inf remains Client/Server6997, Source11278692,
Nov25 2026 17:52:45. MCP documents CBaseEntity:SetThink as void, accepting a
function and named slot; ListenToGameEvent returns EventListenerID with one
event-table callback and nil context. The [primary generated API](https://docs.moddota.com/lua_server/declaration)
and [official thinker mirror](https://www.dota2.com.cn/wiki/Dota_2_Workshop_Tools/Scripting/ThinkerFunctions.htm)
support function callbacks and number/nil retirement, not native scheduling
acknowledgement or hot-reload/VM guarantees. The existing ambient path resolves
to particles/rain_fx/coloseum_terrain_motes.vpcf_c in the current Valve VPK.
Reference-only Workshop3591082091 scripts/vscripts/addon_game_mode.lua, full648
characters, constructs a new GameMode on Activate as well. Reject that pattern
for repeated same-match initialization; it supplies no partial-failure proof.
No external code or assets imported. No ability/precache/content change.

**Repair.** Retain the existing GameRules.EnfosSametC object, both root match
tables and the native event handles including0. Checkpoint successfully completed
root setup/filter/ambient/stats steps and dependent service calls in their existing
order; setup controls still precede optional services. A thrown step is visible
and remains retryable, and an explicit false dependent Init stops later work.
Successful peers are not invoked again, preserving their actual state even when
their own Init is destructive. Reentry returns false; success/error both release
the outer guards. A failed child's internal partial state is still that child's
responsibility; checkpointing does not certify its own failure recovery.

Install both required root inputs before the quarter-second update. Fence each
registration attempt so unknown accepted-then-thrown callbacks cannot act after
retry. One session owns GlobalThink; setup failure, callback error or nil
retirement releases only its own latch for explicit rearm. Stale callbacks cannot
act or clear newer Lua ownership. Native physical orphan subscriptions cannot be
unregistered without a returned handle. Preserve the ambient index immediately
after successful allocation, including0; a later control failure retries that
same index. Invalid nil/false allocation stays retryable. No extra timer, world
scan, actor reset, profile or new manager. Snapshot data-only
gameInitializationVersion=game-initialization-2026-11-27-1.

**Verification status.** The first repaired19-case root/Activate suite and
existing death policy, Wave, Spellbringer, Boon, Economy, selected-hero tracking,
wave/Life and report-publication suites give103 passes:
%TEMP%/enfos-game-mode-initialization-focused-final-2026-11-27.log. Full check and
final review evidence follows below. Additional review preserves the bounded
map-marker/native-shop repair calls rather than checkpointing an incomplete or
subsequently deleted native object. Both services already retain valid handles
and retry absent/deleted objects. Forward those repair requests on each explicit
root Init; leave completed native timing/filter/other startup work alone. A
complementary20th case verifies forwarding and once-only peers. Final focused
run:104/104 pass:%TEMP%/enfos-game-mode-initialization-focused-verified-2026-11-27.log.
The first full check exits0 with zero failed checks/168 invoked Node files:
%TEMP%/enfos-all-code-audit-2026-11-27-game-initialization.log. That predates the
repair-forwarding refinement; the final full run is pending at this entry.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Supersedes
the root object/reset and completed-child-repeat source concerns in A055/A059/
A060/A066/A068/A070/A071, not their native acceptance gates. Full server reload
is required for owner testing of cold and repeated/partial Activate: live/dead/
selected/replaced heroes, point guards, Tools picks, difficulty/setup deadlines,
both filters, event payloads, report retries after POST_GAME, ambient appearance,
VConsole, reconnect and performance. Failed child Init internals (including
stats' early initialized guard), native void-setter uncertainty, silent context
loss, physical orphan handlers, mid-rule-stage partial setters, ambient end-of-map
index cleanup, module replacement and cross-map clock/VM lifetime remain open.
This is not a generic reload/reset API or proof that all addon systems are safe.
No Dota control, map/UI compilation, remote Git push or Workshop/live publication.

**Final evidence.** The final npm run check exits0 with zero failed checks and
all168 current Node test files invoked:
%TEMP%/enfos-all-code-audit-2026-11-27-game-initialization-verified.log. All104
focused cases pass, along with existing Lua/source/native-data/KV/localization/
map/hero/setup/transaction/lifecycle checks, wave pressure and12 native Boss kit/
toggle mocks. Read-only model/resource validation exits0:303 ability icons and
318 literal paths resolve; native rendering remains pending:
%TEMP%/enfos-model-check-2026-11-27-game-initialization.log. Seven contributor
sentinels match with A019 normalization; five real release artifacts retain exact
bytes. Owned source/test/docs diffs pass whitespace review. Owner native cold/
partial/repeated startup, VConsole, VM/reconnect, ambient and performance gates
remain PENDING; the whole-code goal is not complete.

## A073 — P1: an interrupted scoreboard Init permanently suppresses its missing handlers/update (2026-11-27)

**Root cause / flow.** At ab1ba25, ScoreboardManager:Init sets initialized=true
before allocating rows, binding hurt/death events, scheduling its context,
initial publication or logging. A listener/context/readback/log exception leaves
that flag set; retry immediately returns. Missing mode silently skips the context
and still claims initialization. Retired/errored update callbacks cannot rearm.
The A072 root stats checkpoint also hides later explicit recovery after a fully
successful startup. Trace Activate→root Init→stats Init→Gold filter, both combat
events, spawn kill-latch restoration, bounded owner resolution, SyncPlayer/All,
half-second update, terminal freeze and Panorama player_stats consumption. The
module has no external reader requiring initialized to suppress recovery.

**Before evidence.** New production-Lua fixture preloads exact git-showab1ba25
scoreboard source via test-only ENFOS_STATS_TEST_REVISION, with no working-file
swap. Final21 cases:20 failures/1 healthy cold/repeat control (the failure count
includes the new version metadata contract). Log:
%TEMP%/enfos-scoreboard-initialization-before-final-2026-11-27.log. Missing/rejected/
accepted-then-raised inputs, missing/errored context, initial readback failure,
later retirement/error, reentry, diagnostics and preexisting state are explicit
adapters. They do not establish real native reproduction or exploitability.

**Research / reference.** Current6997/11278692 steam.inf and MCP identify the
native context setter as void, interval/nil callback, and event subscription as
EventListenerID with one event-table callback/nil context. Compare the
[primary generated API](https://docs.moddota.com/lua_server/declaration) and
[official thinker mirror](https://www.dota2.com.cn/wiki/Dota_2_Workshop_Tools/Scripting/ThinkerFunctions.htm).
These do not prove native slot acknowledgement/replacement or VM lifetime.
Reference-only Workshop3591082091 scripts/vscripts/libraries/custom_indicator.lua,
full1339 characters, also sets an early initialized guard before subscription.
Its healthy-repeat pattern is not a valid partial-failure model; reject that
part rather than copy it. Reuse existing Enfos session/retained-state patterns.
No third-party code/assets, hero/ability/KV/precache content or new manager.

**Repair.** Retain stats/player-row/publication-failure identities; create only
absent player rows. Bind hurt/death once with independent attempt sessions and
stored native handles including0/legacy void adapters. Missing/false/thrown
mandatory setup remains visible and retryable, with unknown accepted-then-raised
callbacks logically invalidated. One session owns the existing0.5s context;
setup failure, callback error or nil retirement releases only its own latch for
explicit rearm. Stale callbacks cannot act or clear replacement ownership.
Guard synchronous reentry and clear its guard on success/error. Move initialized
assignment after required setup/initial readback; do not use it to skip rebinding.

SyncAll false remains optional UI delivery, retried by the existing context.
Protect initialization diagnostics. Reserve row warning state before protected
logging, so a warning exception/reentry cannot abort initialization or a committed
kill. Successful delivery still clears that row's outage latch. Unexpected native
readback/logic exceptions stay visible; explicit rebinding can recover the context
without resetting counters. No automatic retry loop, second update or world scan.

Forward stats Init on each explicit root rebinding instead of the A072 checkpoint.
It now owns its own healthy input/context lifetime. Propagate an incomplete false
result through root Init and Activate before starting later root work. Retain all
other healthy root filters/listeners/context and ledgers. Two complementary root
tests cover false-stop/retry and real stats context failure/recovery through the
production entry. The normal Gold observer/counter semantics, owner resolver,
per-life kill guard, post-result freeze and player_stats schema are unchanged.
Snapshot scoreboardInitializationVersion=scoreboard-initialization-2026-11-27-1
separately from A051/A061 metadata.

**Verification / fixture correction.** All80 focused cases pass:21 new service,
two added root and existing cold/death-policy/root/scoreboard lifecycle/respawn/
owner/Gold/HUD cases. Log:
%TEMP%/enfos-scoreboard-initialization-focused-verified-2026-11-27.log. Legacy
tests/scoreboard_regressions.lua also passes. Lifecycle/respawn fake buses now
dispatch one native event table, correctly adapting both explicit bound-context
and nil-context subscriptions; no numeric, payout, duplicate, terminal or respawn
expectation is weakened. Full check/final review evidence follows below.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Closes
the stats early-initialized source concern in A072 and its completed-stats root
checkpoint; native parent/other-child lifetime remains open. Owner full-server
reload6997 must verify actual entity_hurt/entity_killed payloads, both filters,
normal/respawn/reincarnation/disconnect/selected ownership, cold/partial/repeated
startup, final replication/reconnect view, VConsole and dense-event performance.
No logical session test proves physical unsubscription without a returned handle,
native void acceptance, silent context disappearance/replacement, hot module
replacement or map VM reset. Other query/logic failures and statistical meanings
remain separate audit work. No native Dota control, compilation, map/asset change,
remote Git push or Workshop/live publication; overall goal remains active.

**Final verification.** npm run check exits0 with zero failed checks and169
invoked Node test files:
%TEMP%/enfos-all-code-audit-2026-11-27-scoreboard-initialization.log. All80 focused
cases and the standalone scoreboard Lua regressions pass, alongside existing
source/native-data/KV/localization/map/hero/setup/transaction/lifecycle checks,
wave pressure and12 native Boss kit/toggle mocks. Read-only model validation
exits0:303 ability icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-27-scoreboard-initialization.log. Seven contributor
sentinels match with A019 normalization, five real release artifacts retain exact
bytes, and owned diffs pass whitespace review. No gameplay/content/UI compile,
native control or publication. Overall code coverage and owner native acceptance
remain incomplete; do not mark the goal complete.

## A074 — P1: setup rebinding erases match choices and partial registration permanently disables input (2026-11-27)

**Cause / flow.** At dc64524, Setup:Init always resets difficulty, both clocks,
completion/native-finish flags, confirmed/pending picks and pending publications.
RegisterListeners sets one guard before its first of five native/custom calls;
a partial failure or unavailable API leaves later controls absent on every retry.
Init schedules the context again with no Lua ownership/rearm guard. A072 protects
completed Activate steps, but a failed setup call has not completed and its retry
still resets state; it also hides repair after a later setup callback error.
Trace Activate order, all host/team/pick actions, native selection acknowledgement,
pending reservations, native finish, setup/roster/selection publication, the1s
context, Panorama consumers and test callers. Separately Publish stores after
transport and clears unconditionally: an older completion can erase a newer
failed snapshot or restore stale data after a newer success. Unprotected optional
startup/publication diagnostics can interrupt these same paths.

**Reproduction.** Test-only ENFOS_SETUP_TEST_REVISION preloads exact git-show
dc64524 setup source without replacing working files. Final32 cases:31 failures,
one unchanged cold-start/roster/countdown control (the failures include the new
version metadata contract). Log:
%TEMP%/enfos-setup-initialization-before-final-2026-11-27.log. Exercise all five
inputs independently with false/throw/accepted-then-thrown outcomes, retained
choices and pending native finish, context/API faults, reentry, diagnostics and
three older/newer publication outcomes. These are explicit native/service mocks,
not evidence that native registration raises after accepting in ordinary Dota.

**Research.** Installed6997/11278692 remains Nov25 2026 17:52:45. MCP defines
native ListenToGameEvent with event-table/nil-context and EventListenerID;
custom RegisterListener receives EntityIndex plus event data and returns its own
listener ID. Keep existing PlayerID/native validity/host checks; do not mistake
EntityIndex for actor identity. SetContextThink is void; number/nil callback
semantics are supported by the [primary generated API](https://docs.moddota.com/lua_server/declaration)
and [official thinker mirror](https://www.dota2.com.cn/wiki/Dota_2_Workshop_Tools/Scripting/ThinkerFunctions.htm).
No source establishes context acknowledgement or native relative/absolute
GetStateTransitionTime acceptance. Reference-only Workshop3591082091
scripts/vscripts/libraries/custom_indicator.lua, full1339 characters, retains a
healthy-repeat listener guard but sets it early as well; reject it as evidence
of partial-failure recovery. No external code/assets are imported.

**Repair.** Fill only absent setup state; preserve non-nil zero/false/true clocks
and flags, selected difficulty, pending publication/player/request table identities
and an omitted dependency. Rebind a supplied wave manager. Native reconciliation
still expires wrong-phase/team/deadline requests, preserves confirmed picks across
empty native queries and rebuilds derived teamPicks; this is not a bypass of
acknowledgement or duplicate rules. There is no production reset/profile API.

Store each of the five handles independently, including0/legacy void adapters.
Missing/rejected/thrown mandatory input fails visibly before starting the context.
Retry only missing bindings and fence unknown accepted-then-raised callbacks.
Physical unsubscription cannot be asserted when no handle was returned. One
session owns EnfosSetupState; setup/callback failure or nil retirement releases
only its own latch for explicit rearm. Stale callbacks cannot mutate clocks or
clear newer ownership. Init rejects synchronous reentry and releases its guard
on success/error. Extract the original countdown/native-finish body into OnThink;
compare the extracted body exactly against dc64524 after removing one indentation
level. Timing,45/90 defaults, native phase/finish and request-expiry rules remain
unchanged; the native clock interpretation is still unverified.

Reserve the latest pending entry before native publication and verify identity
before handling completion. Old success/failure cannot erase a newer failure or
restore a superseded row after success. Carry one warned flag through an outage;
reserve it before protected logging. Protect Init diagnostics. Retain the seven
authored channels, existing1s retry/terminal retirement and current wire schemas;
no history queue, second timer, global unit scan, UI/locale or balance change.
Snapshot setupInitializationVersion=setup-initialization-2026-11-27-1 separately.

Activate now forwards this verified state-preserving setup rebind, in the same
position after Tools and before optional services; other completed children stay
checkpointed. Keep false-stop/error propagation. Adjust the two existing root
forwarding-count assertions to the explicit new setup contract and add an actual
Setup-through-Activate callback failure/recovery case retaining difficulty,
clock/selection map, other services and root update/input counts.

**Fixtures / validation.** All113 focused cases pass:
%TEMP%/enfos-setup-initialization-focused-verified-2026-11-27.log. This includes32
new setup cases, one actual setup/Activate case, prior startup/stats/init suites,
all56 native-name acknowledgements and authority/selection UI cases. Use the
test-only tests/lib/setup_fixture for explicit fresh selection domains in the
56-hero loop and a fresh setup domain in the separate legacy case. It retains
the same fake bus/handles; callers own clocks/players. No assertion is weakened
to erase an actual current native pick.

The first legacy46-case run reaches setup but lacks ListenToGameEvent; Fengari
exits0 despite a Lua traceback, so it is not a pass:
%TEMP%/enfos-setup-initialization-legacy-2026-11-27.log. Provide the mandatory
native/custom APIs in that direct-action fixture and require its completion
marker. Corrected46 cases pass:
%TEMP%/enfos-setup-initialization-legacy-verified-2026-11-27.log. All23 separate
audit regressions also pass:
%TEMP%/enfos-setup-initialization-audit-regressions-2026-11-27.log.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Closes
the setup state/reset/registration source concerns in A008/A050/A072, not their
native gates or other child services. Owner full-server reload6997 must verify
cold/partial/repeated Activate, real host/controller identity, native registration/
context ordering, pending finish/pick acknowledgement, native time basis, final
roster/selection replication, reconnect, VConsole and dense-event cost. Unknown
physical subscriptions, void setter/silent context loss, hot module replacement,
cross-map clock/VM lifetime and other action/query/log failure boundaries remain
open. No hero/ability/KV/precache/map/asset change, compilation, Dota control,
remote Git push or Workshop/live publication. Full-check evidence follows below;
the overall all-code goal remains incomplete.

**Final evidence.** npm run check exits0 with zero failed checks/170 invoked
Node test files:%TEMP%/enfos-all-code-audit-2026-11-27-setup-initialization.log.
All113 focused,46 legacy Lua and23 audit-regression cases pass, alongside
existing source/native-data/KV/localization/map/hero/setup/transaction/lifecycle
checks, wave pressure and12 native Boss kit/toggle mocks. Read-only model/resource
validation exits0:303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-27-setup-initialization.log. Seven contributor
sentinels match with A019 normalization; five actual release artifacts remain
byte-identical. Owned diffs pass whitespace review. Real native event/phase/
clock/selection/VM/reconnect/VConsole/performance acceptance remains PENDING;
the whole-code goal is not complete.

## A075 — P1: Tools Init/Enable abandons arena/switch ownership and optional UI can abort main setup (2026-11-27)

**Cause / flow.** At28eefbb, Room:Init clears enabled/rooms/lastAction/selection
and binds both custom handlers every time. Room:Enable replaces its resource
gate/plan. Actors and delayed callbacks still exist but ownership/selection or
readiness points at discarded tables. Both metadata and selection writes invoke
native net tables directly; an optional error during Activate→Tools Init aborts
before Setup and later gameplay services, or prevents a pending Pick submission.
False delivery is ignored and no final retry exists. Room:Hero also accepts
out-of-slot/nonfinite integer-shaped IDs before the native int API. Trace root
ordering, shared spawn/Tools tick, both input actions, resource callbacks, owned
Boss cleanup, selection callbacks, UI consumers and root final publication gate.

**Reproduction / research.** Test-only ENFOS_ROOM_TEST_REVISION preloads exact
git-show28eefbb Room/root sources without swapping working files. New19-case
suite:18 failures/1 ordinary-match control:
%TEMP%/enfos-room-initialization-before-2026-11-27.log. API/error/resource/hero/
transport adapters are explicit mocks, not native failure incidence. Installed
steam.inf remains6997/11278692, Nov25 2026 17:52:45. MCP/current
[primary generated declarations](https://docs.moddota.com/lua_server/declaration)
define SetTableValue as bool and custom listener callbacks as EntityIndex plus
data returning a listener ID. Preserve the existing event.PlayerID/native-validity
policy; EntityIndex is not actor identity. Defensive false/missing/error handling
and legacy nil adapters are not replication receipts. Reference-only
Workshop3591082091 scripts/vscripts/libraries/custom_indicator.lua, full1339
characters, retains healthy listener state but its early guard cannot certify
partial failures. Reuse Enfos' existing retained-state/latest-row/session patterns;
no external code or assets are imported.

**Repair.** Fill absent Room state; retain live rooms/units/Boss indices, pending
selection objects, action deadlines and resource gate/plan. Bind both inputs once
with retained handles including0/legacy void adapters and per-attempt sessions.
Missing/false/thrown registration is visible/retryable; unknown accepted-then-raised
callbacks lose logical authorization. Physical unsubscription without a returned
handle remains unproved. Reject synchronous Init reentry and release its guard
on success/error. Direct Enable shares the same bindings, plan and resource gate;
repeated RequestPlan uses A070 cache/readiness/retry budgets rather than another
native plan. Ordinary maps/Tools-off remain disabled without resource warmup.

Isolate optional metadata and per-player selection writes. Reserve one latest
record per authored channel before transport, fence completion identity and carry
one protected warning per outage. Existing root0.25s update retries only those
records, including POST_GAME, and its final gate includes Tools delivery. No actor
action/replacement/target preparation/native lookup is replayed by retry. Existing
PlayerID validator bounds Hero and PublishSelection before native int calls;
at most one metadata plus24 player rows are retained. No extra timer/history
queue/global unit scan or backend. Preserve both wire schemas and existing UI.

Activate forwards this verified state-preserving Tools rebind before Setup, while
other child checkpoints/order remain. Refine the existing root invocation-count
contract for Tools as already done for Setup, and narrowly provide Tools retry
in the selected-hero fixture. Snapshot toolsRoomInitializationVersion separately.
Native preparation/level6→10/nine points/passive/ranks/upgrades/11 targets, Boss
registration, resource identifiers and normal gameplay are unchanged.

**Verification.** All154 focused cases pass:
%TEMP%/enfos-room-initialization-focused-verified-2026-11-27.log. Include19 new
cases, actual prepared arena through Init (11 actors, unchanged XP/points/items/
Boss registration, no removals), actual A070 pending callback through Init/Enable,
and real Tools+Setup through Activate during Tools-only metadata outage. Normal
setup/later services still initialize and repeated Activate retains both service
states. Existing selected-hero/root, resource, setup and economy/Boon/report/
wave/Life publication cases remain green. Full-check evidence follows below.

**Known next defect, explicitly not closed.** Additional read-only diagnostics
using the existing production-Lua Tools fixture reproduce two unchanged Pick
paths. A synchronous PrecacheUnitByNameAsync exception leaves selection.pending
true; a ReplaceHeroWith exception also leaves it true after erasing the existing
starting-point marker. Expected exception probes are caught and require their
completion markers; log:%TEMP%/enfos-tools-pick-failure-open-2026-11-27.log.
Those are positive evidence of remaining defects, not passing behavior or native
certification. Next work must handle native submission/replacement uncertainty,
callback ownership and exact point-marker restoration; do not claim the entire
Tools switch flow is repaired by A075.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Closes
the Tools reset/resource-identity/registration/optional-publication source concerns
in A048/A070/A072/A074. Owner full-server reload6997 must verify ordinary/Tools-map
isolation, native input/context/handle identity, existing target/Boss/resource
continuity, point/rank/upgrades, actual metadata/selection UI, reconnect, VConsole
and performance. Unknown native subscriptions, module/map VM lifetime, the two
known Pick defects, ambiguous/duplicate native switch callbacks and other action/
cleanup/terminal boundaries remain open. No hero/ability/KV/precache-content/map/
asset/UI change, native Dota control, compilation, remote Git push or Workshop/live
publication. The overall all-code goal remains incomplete.

**Final evidence.** npm run check exits0 with zero failed checks and171 invoked
Node test files:%TEMP%/enfos-all-code-audit-2026-11-27-room-initialization.log.
All154 focused cases pass, alongside existing source/native-data/KV/localization/
map/hero/setup/transaction/lifecycle checks, wave pressure and12 native Boss kit/
toggle mocks. Read-only model/resource validation exits0:303 icons/318 literal
paths resolve; rendering remains pending:
%TEMP%/enfos-model-check-2026-11-27-room-initialization.log. Seven contributor
sentinels match with A019 normalization; five real release artifacts retain exact
bytes, and owned diffs pass whitespace review. The two separately reproduced
Pick defects remain open despite these green checks. Native arena/UI/VM/reconnect/
VConsole/performance acceptance and the overall code audit remain incomplete.

## A076 — P1: failed Tools switch submission/replacement strands selection and corrupts its point guard (2026-11-27)

**Root cause / scope.** At243c1a8, Pick marks pending before an unprotected
PrecacheUnitByNameAsync. Submission errors strand it. Its callback clears the
player's starting-point guard before an unprotected ReplaceHeroWith; errors
strand selection with an erased guard, while nil/null restores true regardless
of the actual previous value. Callback identity is only room/selection/old hero:
if selected-entity readback lags after a valid return, repeated callbacks can
replace again. Native acceptance followed by an exception is not reconciled.
Trace both registered requests, return-to-selection, resource completion, native
replacement, root npc_spawned/match-level initialization, existing Tools tick,
selection UI and A075's publication retry. No hero kit or ability is changed.

**Before evidence.** The two diagnostics in A075 reproduce submission/replacement
exceptions. New test-only ENFOS_SWITCH_TEST_REVISION preloads exact git-show
243c1a8 Room source with no working-file replacement. Final31 cases:29 failures,
two controls (healthy delayed flow and selection-identity retirement):
%TEMP%/enfos-room-switch-before-verified-2026-11-27.log. Strengthen the reentry adapter
to run before native selected-entity assignment; the earlier adapter changed
selection first, so its rejection alone did not prove pending-request ownership.
All native error/handle/timing cases remain explicit mocks, not engine incidence.

**Research.** Current MCP/generated [primary server API](https://docs.moddota.com/lua_server/)
defines precache as void with completion callback/playerId, ReplaceHeroWith as
returning a hero, and selected-entity lookup as hero-or-nil. The
[Valve Reborn notes](https://www.dota2.com/reborn/updates/?l=schinese) describe the
optional player ID precaching that player's cosmetics. Keep it; do not treat
precache's void return as resource readiness. Installed6997/11278692 remains
Nov25 2026 17:52:45. The attempted current base-VPK
scripts/vscripts/game/gameinit.lua lookup returns not-found through this reader;
that does not prove the native wrapper is absent or establish its lifetime.

Reference-only Workshop1092484716 scripts/vscripts/ui.lua, full31693 characters
read with the relevant OnPlayerReselectHero excerpt inspected, precaches with
player ID before replacement but uses early flags and a repeating timer while
waiting for connection. It supplies no atomicity proof; reject unbounded polling/
timer and stale actor assumptions. Workshop1236515820
scripts/vscripts/items/item_ascention_scroll.lua, inspected first2500 of4760
characters, directly changes ability points after replacement: reject for Enfos'
existing progression policy. No reference code/assets imported. API signatures
do not establish native exception atomicity or late selection/spawn timing.

**Repair.** Reserve one owned request on selection before submission and one
callback-entry guard before any reentrant/native work. Protect submission;
unsubmitted/accepted-then-thrown requests without callback entry are retired and
reopened without touching points. Late callbacks cannot act after a new request
owns selection. A completed synchronous switch wins over a later submission
exception. Duplicate callbacks cannot replace twice while lookup still returns
the old hero. Retire stale room/selection/hero/mode before mutation; deny native
POST_GAME picks/callback mutation and return-to-selection while pending. Check
pending before native hero lookup, so an unavailable readback cannot break that
request rejection.

Immediately before replacement, capture exact root owner/table/old marker and
clear its slot for the actual synchronous spawn path. Missing replacement API
does not clear it. Protect mutation; accept a valid different returned hero with
matching player/name/team. If return is nil/null/old/errored, inspect the actual
primary: requested new hero wins, original hero permits explicit retry and exact
restoration only into the same owner's unchanged nil slot. Preserve newer
markers, table owners and synchronous new spawn initialization. Another primary
supersedes the request without forcing another replacement.

Missing/errored primary readback retains one pending outcome. Reconcile from the
existing Tools tick without repeating mutation or precache, adding a timer or
inventing a timeout. Protect reentrant readback and diagnostics; release captured
actor/owner/table refs on completion. Settlement uses the already validated
request slot to publish authoritative flags even if native validity disappeared.
This introduces no new actor authorization and retains public PlayerID checks.
Keep the existing roster, zero native Gold/XP arguments, level/point/rank/item
rules and wire schema. Snapshot toolsRoomSwitchVersion separately.

**Verification.** All120 focused cases pass:
%TEMP%/enfos-room-switch-focused-final-2026-11-27.log. New31 plus existing
Tools/init/actual arena/root/resource/AI lifecycle/selection UI cases cover
submission/mutation failure and native readback outcomes, nil/false/object marker
identity, old/new request/table ownership, stale/reentrant/duplicate completion,
post-game, unknown outcome reconciliation and readonly settlement delivery.
One actual root npc_spawned + real MatchLevels integration observes the cleared
guard before granting Tools level6/five points; the marker remains true after
accepted-then-thrown replacement. Existing native-leveling arena cases still
assert level10/nine points, unchanged upgrades and11 targets. First focused run
finds the pending check occurred after a potentially failing lookup; move that
check before lookup, retaining the failure assertion. No existing numeric/ability/
point expectation is weakened. The first full check passes172 invoked files:
%TEMP%/enfos-all-code-audit-2026-11-27-room-switch.log. Further review finds two
error-object conversions outside protected diagnostics. Their31-case probe has
29passes/2failures before the refinement:
%TEMP%/enfos-room-switch-diagnostic-conversion-before-2026-11-27.log. Protect message
construction inside the warning call boundary too, for both request errors and
optional Tools publication. The final120 focused cases pass after this repair;
the final full check is running. Evidence follows below.

**Acceptance / limits.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Closes A075's two
known source defects and logical per-request callback replay, not native global
exactly-once or physical cancellation. A selected-hero readback is an observation,
not proof that an errored C++ operation can never commit later. Manual retry after
observed old-hero failure remains explicit; no automatic mutation replay exists.
Owner full restart6997 must verify native return/selection/spawn order, acceptance
before exception, late spawn after old-hero readback/restoration, actual points/
rank/HUD/items/targets, cosmetics/cache/memory growth, reconnect and VConsole.
Unavailable outcomes remain pending rather than guessed. Other Tools action/
cleanup/terminal edges, cross-map/module lifetime and all broader hero acceptance
remain open. No skill/KV/precache identifier/map/asset/UI change or compilation,
Dota control, remote Git push or Workshop/live publication; goal remains active.

**Final verification.** Final npm run check exits0 with zero failed checks and
172 invoked Node test files:
%TEMP%/enfos-all-code-audit-2026-11-27-room-switch-verified.log. Final120 focused
cases pass, alongside existing source/native-data/KV/localization/map/hero/setup/
transaction/lifecycle checks, wave pressure and12 native Boss kit/toggle mocks.
Read-only model/resource validation exits0:303 icons/318 literal paths resolve,
rendering pending:%TEMP%/enfos-model-check-2026-11-27-room-switch.log. No resource
path changes follow that check. Seven contributor sentinels match with A019
normalization, five real release artifacts retain exact bytes, and owned diffs
pass whitespace review. Native mutation/readback/spawn atomicity, real progression/
UI/reconnect/cache/cleanup/performance and broader audit gates remain PENDING.
This is source repair of A075's demonstrated switch defects, not engine or
whole-code completion.

## A077 — P1: early Aghanim initialization guard permanently loses its update and Blessing recovery after failure (2026-11-27)

**Cause / scope.** At97b74c1, AghanimManager:Init clears both tracking maps,
sets initialized=true, logs, then attempts context setup. A log/setter exception
or missing mode leaves initialization poisoned; retry returns immediately. State
observed earlier through Tools/item callbacks during partial bootstrap is erased.
Retired/errored contexts have no rearm ownership, and A072's completed-service
checkpoint hides later repair through Activate. The same1s callback drives
pending Blessing rollback and existing hero upgrade reconciliation. Trace root
ordering, Init/periodic body, transaction/item/shop callers, role/upgrade hooks,
Tools preparation and snapshot metadata. Read the hero guideline; this unit is
shared service lifetime, not an ability/kit/KV/modifier-content repair or a new
hero rollout. Existing ability classifications/acceptance remain unchanged.

**Before evidence.** ENFOS_AGHANIM_TEST_REVISION preloads exact git-show97b74c1
manager source without swapping working files. Final12 cases:10 failures/two
controls (cold healthy cadence/guards and current data-only version snapshot):
%TEMP%/enfos-aghanim-initialization-before-final-2026-11-27.log. The initial11-case
run has10 failures/one control. Native entity/context/failure/clock/upgrade fields
are explicit adapters. An actual pending ConsumeBlessing rollback survives the
failed manager setup and later resumes through its repaired context; this is
source behavior, not actual native modifier/item acceptance.

**Research / reference.** MCP and [current primary API](https://docs.moddota.com/lua_server/declaration)
identify SetContextThink as void with interval/nil callback behavior; compare the
[official thinker mirror](https://www.dota2.com.cn/wiki/Dota_2_Workshop_Tools/Scripting/ThinkerFunctions.htm).
Neither establishes physical acceptance, slot replacement/disappearance or VM
lifetime. Reference-only Workshop3591082091
scripts/vscripts/ui/enfos_hero_selection.lua (full18041 characters) fences its
named timeout with heroSelectionTimerGeneration and returns nil for old callbacks.
That is a useful lifecycle comparison, not proof of partial setup failure safety.
Implement with the project's existing session/latch patterns; no code/assets
imported. Current6997/11278692 native data and existing Blessing tests remain the
upgrade baseline. No ability ID, resource path or engine behavior is guessed.

**Repair.** Retain existing tracking tables and fill only missing ones. Remove
the early return on initialized; reserve one context session before setup, and
clear only that ownership on setup error, callback error or nil retirement.
Missing entity/setter now fails visibly instead of claiming a working service.
Unknown accepted-then-thrown contexts and retired/errored callbacks cannot act or
clear a newer latch. Init rejects reentry and releases its outer guard on success/
error. Set initialized after mandatory setup; protect its info log. No production
reset or new service/timer is introduced.

Extract the existing periodic body unchanged into OnThink, with an exact source
comparison against97b74c1 after removing two indentation levels. Keep POST_GAME,
pause, alive-only,24-slot selected lookup, rollback-before-upgrade order and role
dispatch exactly. Upgrade acquisition/loss/ownership/modifiers, Blessing mutation/
rollback semantics, item/Lumber costs, abilities/ranks, VFX/SFX and all balance
values are untouched. Activate forwards this verified rebind in the same last
position; other service checkpoint behavior/order remains. Update the explicit
root count contract and prove real manager failure/rearm through Activate while
tracking/healthy wave/economy/root callbacks remain intact.

Snapshot aghanimInitializationVersion from a data-only config constant. Do not
import the runtime manager's class/modifier registration to read metadata; an
offline snapshot test removes class and the loaded manager and still succeeds.
This preserves source boundaries without claiming native gameplay certification.

**Verification status.** All100 focused cases pass:
%TEMP%/enfos-aghanim-initialization-focused-verified-2026-11-27.log. New12 service
cases plus actual root integration and existing interrupted Ascended/Blessing/
Tools/switch/root cases retain all cost, ownership, slot, rank/point, target and
terminal expectations. Exact periodic-body comparison passes. Full-check/final
evidence follows below; automated checks alone do not establish DONE.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Closes
the Aghanim early-Init/context/parent checkpoint source concerns in A010/A072,
not every upgrade or transaction path. Owner full-server restart6997 must verify
actual init/rebind/void scheduling, live/dead/paused/terminal callbacks, preexisting
Scepter/Shard state, pending native Blessing rollback, reconnect, VConsole and
performance. Silent context disappearance, physical unknown callbacks, module/map
VM lifetime, entity-index reuse/stale tracking, selected-primary eligibility,
transition/modifier acknowledgement and other transaction/query/log failure
boundaries remain open. No hero skill/KV/precache-content/asset/map/UI/locale
change, compilation, native control, remote Git push or Workshop/live publication.
The overall code/hero audit remains incomplete.

**Final evidence (reviewed2026-11-28).** npm run check exits0 with zero failed
checks and173 invoked Node files:
%TEMP%/enfos-all-code-audit-2026-11-27-aghanim-initialization.log. All100 focused
cases pass, alongside existing source/native-data/KV/localization/map/hero/setup/
transaction/lifecycle checks, wave pressure and12 native Boss kit/toggle mocks.
Read-only model/resource validation exits0:303 icons/318 literal paths, rendering
pending:%TEMP%/enfos-model-check-2026-11-27-aghanim-initialization.log. Current
worktree matches that validated source; seven contributor sentinels match with
A019 normalization and five real release artifacts retain exact bytes. Owned
diffs pass whitespace review. Actual native callback/upgrade/rollback/VM/reconnect/
VConsole/performance and broader hero/code acceptance remain PENDING.

## A078 — P1: Blessing rollback query/log failures strand reservations or clear newer ownership (2026-11-28)

**Cause / scope.** At d851f5b, RecoverBlessingTransaction sets busy before raw
HasModifier calls. A query error leaves busy permanently true; an optional log or
unprintable error can abort recovery/caller. Cleanup clears the hero reservation
without checking that native callbacks retained the same transaction/phase.
The periodic loop then reconciles provisional grant flags as committed upgrades
and can stop healthy peer updates on a second query failure. Trace manager grant,
consumption/rollback, Shop and item entry points, funding/provenance, periodic
recovery and root rebind. This is shared transaction safety, not a kit/ability/
modifier-body/KV/asset/value change; existing hero classifications remain intact.

**Research / reference.** Current installed6997/11278692 (Nov25 17:52:45) and
the MCP/current [primary server API](https://docs.moddota.com/lua_server/declaration)
declare HasModifier Boolean and RemoveModifierByName void. A void call is not a
deletion receipt; only explicit observed absence closes cleanup. Reference-only
Workshop3591082091 scripts/vscripts/rune/rune_armor_modifier.lua, full2788 chars,
checks server/parent then directly removes a helper modifier in OnDestroy. That
comparison supplies no transaction or acknowledgement guarantee. No reference
code/assets imported; use existing project recovery ownership patterns.

**Reproduction.** The existing Blessing fixture now supports exact historical
manager preload via ENFOS_BLESSING_TEST_REVISION, without working-file swaps.
Final d851f5b baseline gives12 original passes/13 new failures:
%TEMP%/enfos-blessing-rollback-before-final-2026-11-28.log. Initial11 scenarios
give12 passes/11 failures; two additional non-Boolean observation cases then fail
against the first repair (23 passes/two failures). Native failure adapters are
explicit mocks, not evidence that C++ currently raises these errors in a match.

**Repair.** Protect each observation/removal, require Boolean presence/absence,
and always release busy. Unknown presence authorizes no removal, while an
independently confirmed peer modifier can clean up. Unknown post-removal state
retains the reservation until a later observed absence; do not replay a confirmed
removal. Fence transaction identity/phase after each native callback; an old
cleanup cannot clear a newer transaction or continue mutating after losing its
rollback authority. Safely bound error conversion to512 characters and protect
optional warning/error delivery, including rejected grant/consumption paths.
Defer upgrade reconciliation for that hero while any transaction remains;
healthy peers continue in the existing1s loop. Snapshot blessingRollbackVersion
from data-only config. No new timer, global scan, item recreation, price/debit,
restricted-Lumber rule, modifier content, skill, KV, VFX/SFX or balance change.

**Final source evidence.** All95 focused cases pass, including the expanded25
Blessing cases, Aghanim lifetime, Ascended recovery, restricted-Lumber, Tools and
root integrations:
%TEMP%/enfos-blessing-rollback-focused-verified-2026-11-28.log. The original12
controls retain both purchase/use routes, all15 slots,40 Lumber/20 restricted,
supported item IDs, refused grant/removal, duplicate/reentrant attempts and role
routing. Full npm run check reports zero failures/173 invoked Node files:
%TEMP%/enfos-all-code-audit-2026-11-28-blessing-rollback.log. Read-only resource
validation resolves303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-blessing-rollback.log.

**Separate reproduced open defect.** A positive diagnostic with the actual
fixture makes RemoveItem consume the Scepter, then makes GetItemInSlot throw.
Purchase aborts; after restoring reads and running the thinker, the transaction
still remains consuming, both consumed flags persist and40 Lumber remains unpaid.
Marker CONFIRMED_UNSETTLED_CONSUMPTION_AFTER_OWNERSHIP_QUERY_FAILURE is recorded in
%TEMP%/enfos-blessing-consumption-query-open-2026-11-28.log. A078 does not close
this unknown-consumption/parent-payment defect. Follow-up must reconcile observed
inventory and exact caller settlement together, without blind mutation replay,
speculative free conversion, guessed debit or recreation of a possibly consumed
item. Actual native occurrence/atomicity is unverified. Further grant, caller
commit/feedback, selection/ownership and acquisition/loss boundaries remain open.

**Acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner full restart6997 must
verify both routes, native modifier query/removal/reentry, refused/pending cleanup,
slots/funding/provenance, final hero effects, pause/death/post/reconnect, VConsole
and dense-event cost. No Dota control, compile, map/package rebuild, remote push
or Workshop/live publication. All-code/hero acceptance and the goal remain open.

## A079 — P1: unknown Blessing consumption strands its item/payment outcome (2026-11-28)

**Cause / impact.** The A078 positive diagnostic proves bb28328 consumes the
Scepter, then an ownership-query exception escapes PurchaseUpgrade before its
40-Lumber debit. The retained consuming record lacks exact item/caller payment
identity and the recovery service handles only rollback. Restored observations
therefore cannot settle it. Blind rollback would risk losing a consumed Scepter;
replaying RemoveItem risks a second mutation. Deferring the debit without reserving
funding also allows the player to spend the quote elsewhere while waiting. Trace
both Shop/item routes, eligibility/reentry, actual item removal and periodic
recovery, ordinary/restricted ledgers, UI retry and success/report dispatch. This
unit changes transaction ownership only, not a hero skill/modifier body, native
identity, price, balance or asset. Existing hero dossier classifications remain.

**Research / reference.** Installed6997/11278692 remains the current local build.
MCP and the [primary API](https://docs.moddota.com/lua_server/declaration) document
RemoveItem as void, removing and deleting the exact passed item; GetItemInSlot
returns an item or nil. Those declarations do not prove atomicity after exceptions
or acceptance timing. Reference-only Workshop3591082091
scripts/vscripts/items/books.lua (full4601 chars) finds an exact handle in0..11,
applies modifier stacks first, then schedules a delayed inventory check/removal
or RemoveSelf. It has no payment reservation/readback acknowledgement protocol;
do not transplant it. Existing Enfos15-slot policy and recovery ownership are the
implementation basis. No reference code/assets imported, new resource identifiers
guessed, Dota process launched or controlled.

**Before evidence.** ENFOS_BLESSING_SETTLEMENT_TEST_REVISION preloads the four
exact bb28328 production modules (manager, economy, Shop and item), without
working-file swaps. Final40 cases give25 prior passes/15 new failures:
%TEMP%/enfos-blessing-settlement-before-final-2026-11-28.log. New contracts include
the payment receipt API and protected legacy-record diagnostic; the count is not
15 independent native bugs. The earlier A078 positive marker remains the direct
observed source reproduction. Injected native errors/ordering are explicit test
adapters, not evidence that the engine currently throws those failures in a match.

**Repair.** Extend the existing per-hero reservation with exact item identity,
caller settlement/success callbacks and consuming/settling phases. Busy covers
native grant/removal so reentrant recovery cannot settle before submission ends.
Submit RemoveItem once. A protected ownership read either observes retention,
observes absence, or retains unknown consuming state. Retry only observation in
the existing1s live/unpaused/pre-post-game loop; never replay native deletion,
recreate an item or infer success from an exception/void return. Check transaction
identity/phase after callbacks; old work cannot clear newer ownership or announce
its success. Existing rollback handles only newly granted flags on rejection.

For Shop conversion, reserve the existing quote before native grant callbacks.
After validation, the two EconomyManager receipt operations have no external
callbacks between ownership/state and ledger mutation. Capture bonus-first
provenance; unavailable funds cannot be spent elsewhere. Observed absence commits
the receipt without another debit. Observed retention/rejected grant refunds the
exact ordinary/bonus split relative to current balances, preserving intervening
earnings, then rolls back modifiers. Same-direction settlement is idempotent;
opposite-direction settlement is refused. Error/failed acknowledgement retains
settling for a receipt-only retry, including an error after a committed debit or
refund. The pre-acquired item-cast path never incurs this Shop Lumber charge.

Capture the originating economy/player/receipt in the caller closures. Reserve
the existing bounded UI retry row before optional publication; errors cannot
interrupt core settlement. Protect payment/provenance diagnostics and independently
attempt existing sound, particle and report after confirmed consumption/settlement.
Success feedback is attempted once, not replayed by recovery. Immediate callers
keep their existing upgrade update; late success uses periodic reconciliation.
Snapshot blessingConsumptionVersion from data-only balance config. No additional
service/ledger manager, timer, global scan, price/stat/rank/role/KV/asset/map/UI
source/localization change or permanent progression.

**Verification.** All119 focused cases pass across seven suites:
%TEMP%/enfos-blessing-settlement-focused-verified-2026-11-28.log. The expanded40
Blessing cases retain every earlier slot/funding/role/rollback expectation and add
both unknown-outcome routes, another30 all-slot route cases, pending payment,
intervening earnings/provenance, spend/reentry prevention, failed commit/refund
acknowledgement, service rebind, pause/death/post-game, stale quote, protected
optional feedback and newer-owner fences. Read-only resource validation exits0:
303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-blessing-settlement.log. Full checks running;
final evidence follows after completion.

**Remaining / acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. This repairs
the reproduced unknown-query path for newly authored transactions. Legacy consuming
records contain no item/payment identity: retain and diagnose once, without
inventing a receipt, charge, refund, reset or native deletion. Their owner recovery
requires investigation/full restart. Replaced/lost transaction owners, changes of
selected hero, pre-reservation native queries, provisional state through other
callers, acquisition/loss and other normal Ascended commit/sale/transport errors
remain audit work. An observed retained item is not proof that a failed native
operation could never commit later; real acceptance/atomicity remains PENDING.

Owner full restart6997 must verify native deletion/query/timing/reentry, both
routes,40-Lumber/bonus conservation, inventory slots, permanent hero effects,
VFX/SFX, late completion/report, pause/death/post/reconnect, VConsole and event
cost. No engine acceptance, full-code completion, real release rebuild, remote
Git push or Workshop/live publication is claimed. The audit goal remains active.

**Final evidence.** npm run check exits0 with zero failures and173 invoked Node
test files:%TEMP%/enfos-all-code-audit-2026-11-28-blessing-settlement.log. Includes
the119 focused cases and existing source/KV/native-data/localization/map/hero/
economy/lifetime checks, wave pressure and12 native Boss kit/toggle mocks. Model
validation exits0 as recorded above; no resource path changes follow it. Seven
contributor sentinels match with A019 normalization, five real release artifacts
retain exact bytes, and owned diffs pass whitespace review. Source repair of the
newly reproduced consuming/payment defect is validated; native/legacy/remaining
all-code acceptance stays explicitly PENDING.

## A080 — P2: direct Aghanim update bypasses pending Blessing ownership (2026-11-28)

**Cause / scope.** A078 guards only the periodic dispatch. The shared
UpdateHeroAghanimState at7b35e13 still reads provisional consumed flags and writes
active tracking/invokes upgrade hooks when called directly. Room:Prepare is an
actual nonperiodic caller; Shop/item completion also uses this shared entry.
Thus a transaction whose ownership/payment is still unknown can be treated as
committed through another path. Existing tracking can also be removed if a direct
call observes temporary ownership loss. Trace all three direct callers plus the
periodic path, Consume/recovery phases and native/role dispatch. No modifier body,
hero skill/classification, KV, asset or balance behavior is redesigned.

**Evidence / research.** MCP's current HasScepter Boolean and the
[primary API](https://docs.moddota.com/lua_server/declaration) describe native
ownership observation; neither certifies project payment completion. The local
6997/11278692 baseline remains. Reference-only3591082091 books.lua, read fully
for A079, applies its modifier before a deferred exact-item removal and has no
payment reservation. Its timing illustrates why granted state is not a settlement
receipt; no code/assets imported. Existing Enfos transaction ownership is the
authority. Use the actual UpdateHeroAghanimState captured before the fixture's
periodic-update stub. Exact git-show7b35e13 gives40 prior passes/three new failures:
%TEMP%/enfos-aghanim-pending-before-2026-11-28.log.

**Repair / validation.** Add the same pending-transaction guard at the shared
entry, before ownership reads/integration hooks/tracking. Keep the periodic guard
too, so its role lookup and dispatched overrides also respect pending state.
No mutation/retry/timer/reset is added. Advance the existing data-only
blessingRollbackVersion to revision2. Three source cases cover granting/consuming/
settling/rollback, preservation of preexisting tracking without native queries,
and actual unknown Shop consumption through a direct caller. Released state still
acquires or loses tracking normally, once. All127 focused cases pass:
%TEMP%/enfos-aghanim-pending-focused-2026-11-28.log. Existing43 Blessing, Aghanim
initialization, Tools/init/switch and restricted-Lumber contracts are retained.
Read-only models/resources exit0,303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-aghanim-pending.log. Full checks running.

**Acceptance / limits.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. The fixture proves
shared entry behavior, not all56 native kits or an actual Tools session. Tools
Prepare readiness may still rely on provisional HasScepter/HasShard reads even
though upgrade reconciliation is now deferred. Reentry starting a transaction
inside an already-running reconciliation, tracking acknowledgement/lifetime and
native ownership timing remain separate work. Owner full restart6997 must verify
direct Tools/pending conversion, release, final modifiers/skills/FX/audio, pause/
reconnect, VConsole and event cost. No skill/KV/value/asset/UI/map change, compile,
engine control, remote push or Workshop/live publication; overall goal stays open.

**Final evidence.** npm run check exits0, zero failures/173 invoked Node files:
%TEMP%/enfos-all-code-audit-2026-11-28-aghanim-pending.log. Existing source/native-
data/KV/localization/map/hero/economy/lifetime checks, wave pressure and12 native
Boss kit/toggle mocks pass. All127 focused cases pass; the read-only model check
exits0 as recorded above. Seven contributor sentinels match with A019 normalization,
five real release artifacts retain their bytes, and owned diffs pass whitespace
review. No resource paths changed. This validates the shared entry repair only;
native ownership/hooks/Tools readiness and full-code acceptance remain PENDING.

## A081 — P1: portal context has no failure/retirement ownership or parent repair; optional audio aborts peers (2026-11-28)

**Cause / scope.** At696765a, Portals:Init submits a fresh named context on every
call. It has no logical session/latch, no retirement/error release, and old accepted
callbacks remain authorized after a failed setter/retry. Activate checkpoints
the first successful setup, so later explicit Activate cannot rearm a context
that failed/retired. An unprotected EmitSoundOn follows native movement and can
abort the loop before another player's portal is processed. Trace the only
production implementation, root service order/checkpoints, retired trigger
adapters and map bindings, eight point pairs, native Stop/movement/audio and
per-hero cooldown/exit fields. Existing runtime_regressions.lua covers all eight
TryTeleport destinations/team/bounce rules, but does not exercise Init/context
recovery. Do not describe that as zero portal coverage. Respawn source was read
alongside this scope; its remaining lifecycle/terminal review is not closed here.

**Research / reference.** Current6997/11278692 and the MCP
SetContextThink declaration identify a void setter with numeric/nil callbacks.
The [official thinker mirror](https://www.dota2.com.cn/wiki/Dota_2_Workshop_Tools/Scripting/ThinkerFunctions.htm)
states that nil retires a thinker; neither establishes physical acceptance,
replacement/cancellation or exception atomicity. Reference-only3591082091
scripts/vscripts/ui/enfos_hero_selection.lua (full18041 chars previously read for
A077, generation section rechecked) fences its timeout with a captured generation.
This supplies a useful stale-callback comparison, not proof of failed setup
handling. Use existing project session/latch patterns independently; no source
or assets imported. No new Dota resource/identifier or native behavior is guessed.

**Before evidence.** New portal_initialization.test.mjs preloads exact696765a
portal source through ENFOS_PORTAL_TEST_REVISION, without working-file swaps.
Final13 cases give three controls/ten failures:
%TEMP%/enfos-portal-initialization-before-final-2026-11-28.log. The metadata control
uses current data-only config; source controls retain scan guards/cadence and all
eight point rules. Separately preload exact old root modules with current portal
internals:24 passes/two failures, identifying the missing parent forwarding:
%TEMP%/enfos-portal-parent-before-2026-11-28.log. Native setters, selection, movement
and audio faults are explicit adapters, not observed engine failures in a match.

**Repair.** Reserve a context session/latch before native scheduling. Release
only that owner after setter error, callback error or nil retirement. Old accepted
callbacks return nil before scanning or touching replacement ownership. Healthy
Init keeps one logical live context; reject synchronous Init reentry and release
its guard on success/error. Missing mode/setter remains visible and retryable.
Tools enfos_test explicitly succeeds without scheduling portals. Activate forwards
this verified rebind at the original service position; other checkpoints remain.

Extract the original scan body exactly into OnThink, comparing against696765a
after indentation normalization. Keep post-game/pause/selected-slot behavior and
0.15s cadence. The eight coordinates, teams, radius/height checks, eligibility,
3s cooldown, exit hysteresis, Stop and native movement are unchanged. Protect
optional audio and one bounded warning independently; an audio/diagnostic failure
cannot stop peer teleports. Native selection/movement errors remain visible and
release the context for explicit rearm; retain existing cooldown/exit state and
never replay/compensate a possibly accepted movement. Snapshot
portalInitializationVersion from data-only balance config, without importing the
Vector-dependent map module. No new timer, geometry, map/asset/hero/KV/UI change.

**Validation.** All80 focused cases pass across portal/root/wave/respawn/native
inventory/publication suites:
%TEMP%/enfos-portal-initialization-focused-verified-2026-11-28.log. New13 cases
cover missing APIs, before/after setter errors, stale/retired/failed callbacks,
reentry, retained hero cooldowns, Tools skip, healthy cadence/guards, all eight
point rules, optional audio/diagnostics and data-only snapshot. An accepted-then-
throwing movement adapter preserves per-hero state across rearm without another
movement for that hero. Actual portal-through-Activate recovery verifies the
rearmed production scan and retained healthy wave/economy/root work; no fake
detached cooldown object substitutes for native path coverage. Register the new
suite in the existing wave/portal check group. Read-only resources exit0:
303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-portal-initialization.log. Full checks running.

**Acceptance / remaining work.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. One live
logical session is not proof of physical callback cancellation or setter receipt.
Silent context loss, module/map VM lifetime, pre-POST_GAME authoritative result
timing, selection/clone eligibility, native movement rejection/late acceptance,
height/navigation/portal presentation, sound and actual event cost remain open.
Owner full restart6997 must verify all eight routes, pause/death/terminal behavior,
rebind/reconnect, native API ordering and VConsole. No map/package rebuild,
engine control, remote Git push or Workshop/live publication. Whole-code goal
and native acceptance remain active/PENDING.

**Final evidence.** npm run check exits0, zero failures/174 invoked Node files:
%TEMP%/enfos-all-code-audit-2026-11-28-portal-initialization.log. All80 focused cases
and existing source/native-data/KV/localization/map/hero/economy/lifetime checks,
wave pressure and12 native Boss kit/toggle mocks pass. Read-only model validation
exits0 as above, with no resource-path edits afterward. Exact original scan-body
comparison passes. Seven contributor sentinels match with A019 normalization and
five real release artifacts retain exact bytes; owned diffs pass whitespace review.
This closes the demonstrated portal source/parent/audio boundaries only; physical
native behavior and the remaining whole-code/hero scope remain PENDING.

## A082 — P1: normal Ascended finalization loses deletion/payment outcome after delivery (2026-11-28)

**Cause / impact.** At e02b800, normal PurchaseUpgrade protects detachment,
replacement delivery and native charge/cooldown transfer, then calls UTIL_Remove
on the original outside the protected boundary. An exception after actual deletion
leaves the delivered replacement unpaid and pending.phase=upgrading, which no
recovery path handles. A void no-op removal can instead commit despite a still-
live detached original. Later ModifyLumber/log exceptions can split payment,
restricted refund provenance and pending ownership. A quote can also lose funding
inside native delivery before the original is deleted. Trace all30 normal entries,
the special Blessing path, Shop event/OrderFilter/sale exclusions, exact handles,
economy receipt/bonus ledger, root recovery and optional UI/FX/report delivery.
No hero skill/modifier body, native item identity/stat, price or asset is changed.

**Research / reference.** Current installed6997/11278692 remains the local
baseline. MCP/current [primary API](https://docs.moddota.com/lua_server/declaration)
declare TakeItem as detachment returning the item, AddItem as inventory delivery,
UTIL_Remove void, and CEntityInstance:IsNull Boolean indicating underlying C++
deletion. Detachment/void return is not a deletion receipt. Those declarations do
not establish synchronous deletion or exception atomicity. Reference-only Roshan
Defense Reborn2468947502 scripts/vscripts/shared_inventory.lua (full8600 chars)
stores item metadata, calls RemoveItem then UTIL_Remove, and separately creates/
adds or drops requested items. It lacks Enfos payment/provenance/readback recovery
and cannot establish these guarantees. No code/assets imported. Reuse the existing
A079 economy receipt and A009 exact-handle pending record, not another manager.

**Before evidence.** New ascended_commit.test.mjs uses the actual EconomyManager
ledgers/receipt and Shop, with explicit native deletion/delivery/error adapters.
ENFOS_ASCENDED_COMMIT_TEST_REVISION preloads exact git-show e02b800 Shop source
without swapping working files. Final17 cases:two controls/15 failures:
%TEMP%/enfos-ascended-commit-before-final-2026-11-28.log. Healthy source behavior
and current data-only snapshot are controls. The first12 cases give one pass/
11 failures. These are source reproductions, not evidence that current native
C++ raises those failures during an owner match.

**Repair.** After confirmed replacement delivery/state transfer, reserve the
captured price through the existing economy receipt. If delivery consumed funds
elsewhere, reject the stale quote and restore the exact base before deletion.
Store both handles, originating economy/receipt, quote/IDs and committing/settling
phase in pendingRestorations. Submit original UTIL_Remove once while busy.
Require exact Boolean IsNull=true to advance: thrown/read/non-Boolean/retained
outcomes remain pending with funds reserved. A deletion observed after an error
still commits. Never recreate/delete the original again or guess a refund.

Extend the existing selected-hero recovery dispatch to these phases, preserving
alive/pause/post-game gates and at-most1s observation retries. This is the existing
root callback, no new timer/global scan. Write exact restricted-Lumber provenance
to the replacement and idempotently commit the receipt. If acknowledgement fails,
retain settling and retry only that receipt, including an after-commit exception.
Retain existing pending-handle sale exclusion across inventories. Fence record/
phase ownership before later mutation/clearing; an older caller cannot settle or
clear a newer record. Keep busy through optional payment publication, so its
callback cannot complete the transaction before the original caller resumes.

Share the existing bounded economy-publication helper with the special Blessing
route, preserving its behavior. Publish the latest row separately after receipt
ownership; protect optional sound, particle, success log and report independently
after core completion. Each is attempted once, not replayed on recovery. Use the
receipt's original economy even after Shop rebind. Snapshot ascendedCommitVersion
from data-only balance config. No product price/refund/value/cooldown/charges/
resource/locale change, profile storage, new transaction service or deletion retry.

**Verification / test quality.** All102 focused cases pass across six suites:
%TEMP%/enfos-ascended-commit-focused-verified-2026-11-28.log. New17 cases cover
healthy commit, before/after/unknown deletion, null-query errors/non-Boolean values,
one mutation, native/publication reentry, stale quote, receipt acknowledgement,
newer-owner fencing, original-economy rebind, pause/death/post-game, actual root
OnThink completion, optional UI/FX/audio/log/report and data-only snapshot.
An internal450-case loop covers every normal entry/all15 slots after accepted-
then-thrown deletion. Existing450 rejected delivery/rollback cases and exhaustive
funding/refund splits remain intact. Numeric, identity, slot and provenance
assertions are not reduced.

The old recovery fixture now uses production EconomyManager receipts, counting
committed cost rather than emulating settlement. The old tests/run.lua base adapter
now reports deletion when its formerly no-op UTIL_Remove is called; all46 legacy
assertions remain. Register the new suite in the existing Ascended check group.
A callback-local assertion in the initial publication reentry test could be
swallowed by pcall. Move observations/assertions outside that boundary: the
strengthened test fails against the first repair (13 passes/one failure), exposing
premature completion and prompting the busy-through-publication fix. Do not call
the earlier false-positive test a valid regression result.

Read-only model/resource validation exits0,303 icons/318 literal paths, rendering
pending:%TEMP%/enfos-model-check-2026-11-28-ascended-commit.log. Full check running;
already-observed46 legacy,14 runtime,6 spawn,9 power,303 hero-kit and23 audit mocks
pass. Final evidence follows after authoritative process completion.

**Acceptance / remaining work.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Confirming
IsNull is not proof of future native atomicity or that every deletion completes
within a bound. An unresolved outcome retains funds/handles rather than charging
again, refunding or retrying native deletion. Legacy interrupted upgrading records
lack a receipt and are not silently migrated. Lost/replaced transaction/selected
owners, missing/destroyed replacement handles, creation/rollback/sale failures,
other native queries/reentry and all30 PvE-extension/effect acceptance remain
separate work. Owner full restart6997 must verify deferred deletion timing, exact
price/bonus conservation, native item state, pending sale block, late completion,
UI/FX/audio/report/reconnect, VConsole and event cost. No native/gameplay/full-code
certification, Dota control, compilation, real release rebuild, remote push or
Workshop/live publication. The comprehensive audit goal remains active.

**Final evidence.** npm run check exits0, zero failed checks/175 invoked Node
files:%TEMP%/enfos-all-code-audit-2026-11-28-ascended-commit.log. All102 focused,
46 legacy and other source/native-data/KV/localization/map/hero/lifetime checks
pass, along with wave pressure and12 native Boss kit/toggle mocks. Read-only
resource validation exits0 as above; no resource paths changed afterward. Seven
contributor sentinels match with A019 normalization, five real release artifacts
retain their exact bytes, and owned diffs pass whitespace review. The source
commit/payment repair is validated; actual native deletion, item effects and the
remaining audit/engine acceptance stay explicitly PENDING.

## A083 — P1: Ascended rollback equates inventory absence with deletion and clears unverified restoration/ownership (2026-11-28)

**Cause / impact.** At5c6aa37, RecoverPendingItem treats a replacement missing
from the original hero's inventory as cleaned after void UTIL_Remove. A live
detached/transferred replacement can survive while the base is returned and its
reservation/sale exclusion disappears. The same function accepts any owned base
slot after an unconfirmed SwapItems, clears newer records after native reentry,
and performs raw retry-gate/diagnostic work outside protection. A query/log error
can abort root XP/inventory delivery even when core recovery is coherent. Trace
every Purchase/CanUpgrade/root recovery call, both normal commit/rollback phases,
pending-handle sale exclusion, exact item/slot/state, native deletion/positioning,
ordinary/restricted funds and shared optional diagnostics. No hero skill/KV/item
identity, modifier body, price/refund/value or resource change is intended.

**Research / reference.** Local6997/11278692 remains current. MCP and the
[primary server API](https://docs.moddota.com/lua_server/declaration) declare
UTIL_Remove and SwapItems void. Current MCP supplies CEntityInstance:IsNull's
Boolean deletion declaration; the online dump omits inherited IsNull, which is
not removal evidence. Installed game/bin/win64/vscript.dll contains IsNull
(SHA256 d9f92ec9faac84643f33abbbcabfb2cbf01a5220bcdad7f34491feb0e19495b4);
the exact catalog help sentence is not present. Symbol/declaration presence is
not engine acceptance. Neither a void return nor absence from one inventory proves
global deletion or placement. Reference-only ANIME OVERTHROW1331857008
scripts/vscripts/items/item_anime_zenitsu.lua (full1701 chars) captures exact items/
slots, detaches them, replaces a hero, then adds/swaps them back. It performs no
post-swap acknowledgement or rollback/Enfos payment protocol. Useful exact-handle/
slot comparison, not a safety guarantee; no code/assets imported. The3591082091
SwapItems search has no matches. Reuse the existing project recovery service.

**Before evidence.** Extend ascended_recovery.test.mjs, retaining all original
11 cases and their numeric/identity/provenance assertions. Optional
ENFOS_ASCENDED_RECOVERY_TEST_REVISION preloads exact historical Shop source without
working-file swaps. Final29 cases against5c6aa37 give12 passes/17 failures:
%TEMP%/enfos-ascended-restoration-before-final-2026-11-28.log. Current data-only
snapshot metadata is one control. Initial21 cases give11 prior passes/ten new
failures. These are source/native-adapter reproductions, not observed C++ failures
in an owner match or17 independent native bugs.

**Repair.** Inspect replacement liveness as a Boolean before cleanup; unknown
state authorizes no deletion or restoration. After a cleanup attempt, require
explicit deletion and local inventory absence before dropping the replacement
handle or returning the base. Observe deletion even after an errored removal;
known deletion needs no repeat native removal. Retain the existing at-most1s
retry policy for a known-live replacement, distinct from A082's single original
deletion submission during paid commit. Do not claim native exactly-once cleanup.

Move the early retry-gate scan under the busy/protected restoration boundary.
Deferred/failed early observations do not extend the original retry deadline.
Release busy on all protected outcomes. Complete only on the captured exact base
in its original slot; unconfirmed positioning stays pending and retries SwapItems
without AddItem once the base is owned. Fence record identity/restoring phase
after native observations/mutations and before clearing: old work cannot continue
cleanup, swap, restore or clear newer ownership after losing authority. Protect
pending/success diagnostics and bounded error conversion, and remove the optional
extra inventory query from the success log. Existing price/funds/bonus provenance,
charges/cooldown, admission, pause/death/post-game and rebind rules remain.
Snapshot ascendedRestorationVersion from data-only balance config. No new manager,
timer, global scan, item recreation, guessed refund or asset/map/UI/locale change.

**Additional review correction.** The first repair's shortcut for an already
restored slot skipped original liveness. Two added cases fail against that repair
(27 passes/two failures): stale deleted handle in the slot and throwing original
validity query:%TEMP%/enfos-ascended-restoration-early-ack-before-2026-11-28.log.
Require Boolean live acknowledgement too, retaining ownership/deadline on failure.
The old source can also fail these cases by postponing the deadline; do not infer
that all failures have the same mechanism. The earlier full green run validates
only its earlier source, not this final correction. Final full run follows.

**Focused verification.** All120 cases pass across the six related suites:
%TEMP%/enfos-ascended-restoration-focused-verified-2026-11-28.log. The29 restoration
cases include refused/deferred/non-Boolean/throwing deletion, after-acceptance
cleanup error, exact-slot refusal, unchanged charge/cooldown, changed record/phase,
protected logs/unprintable errors, early query/deadline and original validity.
Actual root OnThink continues XP/delivery through recovery query/log failures,
then restores the same original. An additional450-case loop covers all30 normal
entries/all15 slots with an occupying item and refused positioning: no displaced
handle loss or repeated AddItem for an owned base. Existing450 rejected rollback
and A082's450 commit cases, exhaustive refund/protected funding and all other
expectations remain. The old audit Lua fixture now explicitly models IsNull and
deletion instead of CreateItem returning an empty table/no-op removal; all its
assertions remain. No contributor Lich fixture/assertion is changed.

Read-only models/resources exit0,303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-ascended-restoration-verified.log. The corrected
full check is running:%TEMP%/enfos-all-code-audit-2026-11-28-ascended-restoration-verified.log.
Evidence follows only after its authoritative completion.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Native
deletion/slot observation timing, repeated cleanup safety, movement/combination
side effects, silent lost handles/selected owners, pre-admission query failures,
other creation/sale/transport and legacy record boundaries remain open. The exact
restored slot is an acknowledgement point; normal stash auto-delivery may later
move that same handle. Owner full restart6997 must verify cleanup/restore/slot/
reentry, native charges/cooldown/provenance, full inventory, pause/death/post-game/
reconnect, FX/audio/UI, VConsole and event cost. No native/all30/full-code completion,
Dota control, compilation, real package rebuild, remote push or Workshop/live
publication. The comprehensive audit goal stays active.

**Final evidence.** Corrected npm run check exits0, zero failures/175 invoked
Node files:%TEMP%/enfos-all-code-audit-2026-11-28-ascended-restoration-verified.log.
All120 focused cases,46 legacy and23 audit Lua cases, other source/native-data/
KV/localization/map/hero/lifetime checks, wave pressure and12 native Boss kit/
toggle mocks pass. Read-only resource validation exits0 as recorded above; no
resource paths changed afterward. Seven contributor sentinels match with A019
normalization, five real release artifacts retain exact bytes, and owned diffs
pass whitespace review. This validates the final source acknowledgement/ownership/
diagnostic repair only; native restoration and whole-code acceptance remain PENDING.

## A084 — P1: native Gold or optional delivery failure interrupts the known Ascended Lumber refund (2026-11-28)

**Cause / impact.** At55e67b5, after observed sale consumption, Sellback calls
ModifyGold first, then ordinary ModifyLumber and restricted GrantBonusLumber.
A native Gold exception skips both Lumber components; a later ordinary-credit
log/publication exception can skip the restricted component. The sold item is
already flagged, so another sale cannot recover the omitted credit. Optional
post-removal warnings can also abort refunds. No required economy readiness or
original-economy receipt exists before native deletion. Trace Shop/event/native
OrderFilter routes, ownership/sale flags, pending-upgrade sale exclusions, both
refund rates/provenance, native Gold reason/filter, economy ledgers/UI and Init
rebind. This unit covers post-observation credits, not all sale journal recovery.

**Research / reference.** Current6997/11278692 remains the local installed
baseline. MCP/[primary API](https://docs.moddota.com/lua_server/) describe native
ModifyGold with reliable/reason arguments and integer result; its result meaning
and atomicity after exception are not a payment receipt. RemoveItem is void and
deletes the passed item. The supported SellItem reason remains6 in current API/
existing installed-data contracts, and real scoreboard source/tests exclude it
from earned Gold. Reuse the A065 requested-versus-uncertain native-credit pattern;
never retry a possibly accepted native Gold call. Reference-only3591082091
scripts/vscripts/ui/boss_rewards.lua: read the AddGoldTotal helper in the returned
18k prefix (full file50470 chars, truncated). It uses optional VanillaGoldOverflow
or direct ModifyGold, without Enfos payment/provenance/uncertainty handling.
Do not claim a full-file review or import its permanent-reward system. No code/
assets imported; keep the owner's match-only/no-profile constraints.

**Before evidence.** New ascended_sale_credit.test.mjs runs actual Shop/economy
ledgers. ENFOS_ASCENDED_SALE_CREDIT_TEST_REVISION preloads exact55e67b5 versions of
both modules without working-file swaps. Final18 cases give five controls/13
failures:%TEMP%/enfos-ascended-sale-credit-before-final-2026-11-28.log. Current
data-only snapshot metadata is one control. Native errors/callbacks are explicit
adapters, not observed C++ failures during an owner match. Healthy normal refunds,
same-item reentry protection and retained-item retry expectations stay intact.

**Repair.** EconomyManager prepares a refund receipt before native item deletion,
validating required ledger readiness, bounded native slot shape and finite whole
total/restricted quote. Capture the originating economy/player/item/price split;
a removal callback cannot redirect payment through a rebound Shop. Credit both
Lumber ledger components with no intervening native/UI/log callbacks, then mark
that receipt credited. Repeated acknowledgement is idempotent. A post-core
acknowledgement error cannot lose/replay the acknowledged split. Reject invalid/
foreign receipts; do not manufacture ordinary funds from restricted provenance.

Submit native Gold independently after the complete Lumber split exists. Reserve
the attempt before calling native code. A thrown call is unconfirmed whether it
raised before or after acceptance; a missing API is known-unsubmitted. Retain
bounded per-player/resource requested sums/counts/outcome and512-char latest
error in saleCreditFailures, preserving it across Init; first failure only is
diagnosed through protected logging. This is aggregate match-local evidence,
not a payout/retry queue or permanent account progression. Keep reliable reason6
and the existing earned-Gold exclusion. Do not infer payment from a concurrent
balance read, integer return or automatic compensation.

Protect post-removal warning, success/credit diagnostics and final latest-row
economy publication separately. A retained item clears the attempted receipt/
resolved flag and credits nothing. Healthy return values remain; an incomplete
sale returns false plus a status and the unchanged quoted Gold/Lumber amounts,
not a claim that uncertain Gold was delivered. Existing client handlers do not
present these internal status strings. Snapshot ascendedSaleCreditVersion from
data-only config. No manager/timer/global scan, price/refund-rate/value/KV/asset/
UI/locale change, native replay, item recreation or backend/profile storage.

**Verification.** All141 focused cases pass across eight related suites:
%TEMP%/enfos-ascended-sale-credit-focused-2026-11-28.log. New18 cases cover native
before/after/unprintable Gold errors, exact normal/restricted credits before
native callbacks, repeat acknowledgement, missing/unready services before deletion,
original-economy capture, reentry, bounded diagnostics, optional log/publication,
post-removal warning, retained-item retry and data-only snapshot. A4762-case matrix
covers every integer funding split across all31 entries and both90%/95% rates
during native Gold failure. The existing refund loops, purchase/rollback/commit
and real scoreboard reason-filter tests retain all earlier numeric assertions.
Register the suite in the existing Ascended check group. Models/resources exit0:
303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-ascended-sale-credit.log. Full check running.

**Separate reproduced open defect.** A positive diagnostic makes RemoveItem
consume the item, then makes GetItemInSlot throw. Restored queries and another
sale attempt do not settle either credit: item gone/resolved flag true, original
10000 Gold and18 Lumber/7 restricted unchanged, no native Gold call. Marker
CONFIRMED_UNSETTLED_SALE_AFTER_OWNERSHIP_QUERY_FAILURE is recorded in
%TEMP%/enfos-ascended-sale-observation-open-2026-11-28.log. This proves the remaining
pre-credit ownership/journal gap, not correct behavior. A084's captured receipt
alone is not an authoritative recovery journal. Follow-up must retain/observe
the exact item and settle authorized credits together, without deletion replay,
double Gold or guessed refunds. It is not hidden by green post-credit tests.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Actual
Gold result/filter/clamping/exception semantics, unknown item-consumption recovery,
unsubmitted/missing-service recovery, other ownership/lifecycle/partial-credit
boundaries and all item/hero effects remain open. Source does not certify that
an unconfirmed Gold request was paid. Owner full restart6997 must verify both
rates/funding types, real native sale/credits, exact HUD/provenance, dead/pause/
terminal/reconnect behavior, VConsole and cost. No engine/full-code completion,
Dota control, compilation, real package rebuild, remote Git push or Workshop/live
publication. The comprehensive audit goal remains active.

**Final evidence (A084).** npm run check exits0, zero failures/176 invoked Node
files:%TEMP%/enfos-all-code-audit-2026-11-28-ascended-sale-credit.log. All141
focused cases, existing46 legacy/23 audit Lua cases and other source/native-data/
KV/localization/map/hero/lifetime checks, wave pressure and12 native Boss kit/
toggle mocks pass. Read-only resource validation exits0 as above, with no later
resource-path edits. Seven contributor sentinels match with A019 normalization,
five real release artifacts retain exact bytes, and owned diffs pass whitespace
review. The post-observation credit repair is validated; the reproduced earlier
sale-query/journal gap and owner native/all-code acceptance remain PENDING.

## A085 — P1: consumed Ascended sale has no authoritative observation/credit recovery journal (2026-11-28)

**Cause / scope.** The A084 positive diagnostic at6eb96e0 removes an item, then
fails its raw ownership query: both refunds remain absent and the resolved flag
blocks retry. An item-only receipt cannot resume through root updates. Absence
from one hero also does not prove a detached/transferred item was globally
deleted. Missing native Gold or a known-uncredited Lumber receipt similarly has
no retained retry owner. Trace both sale entry points, exact item/hero/actor,
credit receipts/diagnostics, pending-upgrade exclusion, Init/rebind, root update,
selected/dead actors, pause/authoritative/native end and UI delivery. No item/
hero mechanics, costs, refund ratios or resources are redesigned.

**Research / reference.** Installed6997/11278692 remains current. MCP supplies
CEntityInstance:IsNull Boolean deletion semantics and RemoveItem's void deletion
API; the [primary server API](https://docs.moddota.com/lua_server/) documents
RemoveItem/GetItemInSlot, while inherited IsNull's online omission/native symbol
evidence is recorded in A083. A void return/inventory absence is not global
deletion proof or exception atomicity. Reference-only Roshan Defense Reborn
2468947502 scripts/vscripts/shared_inventory.lua (full8600-char response;
OnPutItem section rechecked) stores metadata before RemoveItem/UTIL_Remove and
publishes without a transaction/readback journal. Useful sequencing comparison,
not a guarantee; no code/assets imported. Reuse A079/A082/A084 receipt, ownership,
bounded polling and uncertain-native-credit rules within the existing Shop.

**Before evidence.** Expand the existing sale suite to37 cases. Historical
preload now includes exact6eb96e0 Shop/economy/root modules without working-file
swaps. Final baseline gives19 controls/18 failures:
%TEMP%/enfos-ascended-sale-journal-before-final-2026-11-28.log. Existing18 credit
cases and current data-only recovery snapshot are controls. Initial32 cases give
18 passes/14 failures. These injected native errors/ordering are explicit adapters,
not current engine occurrence or18 independent native bugs.

**Repair.** Retain at most one pendingSales record per native slot before item
removal, capturing item, original hero, player, economy and immutable refund
quote/receipt. Retain across Init. Another sale cannot overwrite that actor's
record or resell a reserved item elsewhere. Busy covers native submission and
recovery. Submit RemoveItem once; retry only observations and eligible credit.
Explicit IsNull=true records deletion evidence separately from phase and allows
credits without the failing inventory query. Live item still in the original
hero rejects the attempt and clears only its own flags/receipt; another removal
requires explicit player action. Detached/live/unknown/non-Boolean observations
retain the journal without refund, recreation or blind deletion replay.

Fence record identity and expected phase after callbacks. A phase change alone
cannot authorize credits without recorded deletion evidence. Protect finalization
so required retry-clock errors remain visible after releasing busy; the receipt
can recover when the clock is repaired/rearmed. Existing root0.25s update invokes
the bounded retry before selected-hero delivery, after its POST_GAME gate. Pending
observations/credits are paced at1s; dead or replaced selected heroes do not
redirect/prevent the captured sale. Pause and authoritative/native match end freeze
background work permanently, preserving existing terminal policy. No post-result
credit, timeout compensation or automatic match revival is introduced.

Use the same idempotent Lumber receipt; retry it only while unacknowledged. A
known-unsubmitted Gold call can run once when its API returns. Reserve the native
attempt before calling and never replay it after success or uncertain failure,
even while waiting for Lumber. Once no retryable work remains, release ownership
as committed or uncertain; uncertainty remains in receipts/historical aggregates,
not falsely declared paid. Per-receipt/resource diagnostic dedupe prevents a missing
API-to-uncertain transition from doubling requested sums/counts. Restrict outcomes
before creating aggregate fields; log each allowed outcome edge at most once per
slot/resource. These are historical failures, not current debt or payout queues.
Optional publication/logging stays protected and cannot resubmit money. Snapshot
ascendedSaleRecoveryVersion from data-only config. No new manager/timer/global
entity scan, product values, KV, assets, locales, UI source, profile or backend.

**Review corrections / fixture quality.** Two tests expose gaps in the first
repair (33 passes/two failures): phase bypass without deletion proof and arbitrary
diagnostic keys:%TEMP%/enfos-ascended-sale-journal-phase-before-2026-11-28.log.
A later retry-clock case gives36 passes/one failure before finalization releases
busy:%TEMP%/enfos-ascended-sale-journal-clock-before-2026-11-28.log. The initial
combined pause/death/end case incorrectly resumed a match after Boons latched its
end. Split into valid pre-end dead recovery and permanent terminal freeze; do not
weaken the product rule. Two root adapters explicitly add the new retry API.
Bonus-Lumber/legacy sale adapters now mark native deletion, not just detachment.
The first full run has one failed group: Merchant Favor's adapter likewise leaves
an always-live item and omits Time. Correct that adapter's clock/deletion contract,
preserving every90%/95%/ownership/refund assertion; rerun full checks afterward.

**Focused evidence.** All153 cases pass across eleven related suites:
%TEMP%/enfos-ascended-sale-journal-focused-verified-2026-11-28.log. Cover unknown
observation/quote/receipt retention, global deletion versus detached live items,
late rejection, API-return versus unknown-Gold non-replay, delayed Lumber, reentry,
phase/owner changes, missing readiness/clock, rebind, changed/dead actor, pause/
terminal freeze and actual root integration. Add465 delayed-deletion cases across
all31 catalog entries/all15 slots; keep A084's4762 funding-split matrix and all
earlier purchase/rollback/commit/refund assertions. Re-run the original positive
probe against final source: item gone, exactly one removal/Gold call,2115 quoted
Gold/49 Lumber refunded, final Gold12115 and67 Lumber/34 restricted. Marker
MOCK_FIXED_SALE_AFTER_POST_CONSUMPTION_OWNERSHIP_QUERY_FAILURE is recorded in
%TEMP%/enfos-ascended-sale-observation-fixed-2026-11-28.log. This closes A084's
demonstrated source gap; the marker is still mock evidence, not Dota acceptance.

Models/resources exit0,303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-ascended-sale-journal.log. No resource paths
change afterward. Corrected full check exits0 with zero failed checks; all176
registered Node test files are invoked (not line or engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-ascended-sale-journal-verified.log.
Final diff whitespace check passes. All7 protected contributor-work hashes and
all5 real-release artifact hashes match their retained sentinels. No source or
test changes follow this successful full run; the final edit records evidence.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Recorded
deletion/retention is an observation, not proof an errored native call can never
commit later. Legacy item-only flags without this journal, lost native handles/
record owners, irreconcilable outcomes and terminal-frozen sales require diagnosis;
do not synthesize payments, resets or compensating items. Native Gold return/
filter/clamp, mid-call end/reload/VM lifetime and all30 item/hero effects remain
owner gates. Owner full restart6997 must verify both rates/funding types, native
deletion/credit ordering/reentry, no duplicate native money, death/reconnect,
terminal behavior, HUD/VConsole and event cost. No engine/full-code completion,
Dota control, compilation, real package rebuild, remote push or Workshop/live
publication. The comprehensive audit goal remains active.

## A086 — P2: Blessing commits consumption from absence in one hero's inventory

**Cause / impact.** Follow both actual entry paths: Shop PurchaseUpgrade →
ConsumeBlessing, and item_ascended_aghanims_blessing:OnSpellStart → ConsumeBlessing.
A079 preserves the input/payment identity across query failure, but its consuming
read still sets consumed=not owns_blessing_item. A live item detached, dropped or
transferred elsewhere therefore commits the permanent state and Shop40-Lumber
receipt although exact-item deletion is unconfirmed. An unavailable inventory
query also delays settlement unnecessarily when the exact item is already known
deleted. This is a source failure-path reproduction, not a claim the current
native RemoveItem normally detaches items instead of deleting them.

**Research / scope.** Current installed Steam metadata remains6997/11278692,
Nov25 2026. Recheck MCP CEntityInstance:IsNull():bool (underlying C++ deletion)
and CDOTA_BaseNPC:RemoveItem(item):nil (inventory removal plus deletion), plus
the current primary [server API dump](https://docs.moddota.com/lua_server/).
The online dump confirms RemoveItem but omits inherited IsNull; A083's installed
vscript.dll symbol evidence is retained, not relabeled runtime acceptance.
Re-read reference-only Roshan Defense Reborn2468947502,
scripts/vscripts/shared_inventory.lua (8600 characters, untruncated): OnPutItem
stores metadata, calls RemoveItem/UTIL_Remove and publishes. It supplies no
deletion acknowledgement/payment journal proof; do not copy that assumption or
its code/assets. Read the architecture/design/QA, reference/runtime and hero
guidelines contextually. This repair changes shared transaction observation only;
no skill, native upgrade dispatch, modifier body, kit classification, KV, assets,
precache, visible/localized string or stat changes. Individual56-hero acceptance
is outside this unit and remains pending.

**Before evidence.** Preload exact1f9b6d7 Aghanim/economy/Shop/item modules through
the existing historical loader without replacing working files. Previous43 cases
pass; all seven added behavioral cases fail:
%TEMP%/enfos-blessing-deletion-before-2026-11-28.log. They reproduce live-item
false completion, unknown evidence causing commit/refund, unnecessarily delayed
confirmed deletion and missing observation callback fences. Metadata control is
added afterward and uses the current data-only config.

**Repair.** Within the retained consuming busy region, inspect the captured
item's IsNull first. Only Boolean true approves consumption; Boolean false plus
exact ownership in the original hero's15 slots approves rejection/refund.
Live absence or unknown/non-Boolean/error/missing deletion observation holds the
same reservation and funds for later observation. Confirmed deletion needs no
inventory read. Fence exact transaction identity and consuming phase after
native reads, release busy on every protected outcome, and retain the existing
one-time bounded diagnostic. No removal replay, automatic item recreation,
guessed compensation, new timer or manager. Both caller routes retain their
existing settlement/feedback paths; Shop quote40 and bonus-first receipt are
unchanged. Data-only snapshot blessingConsumptionVersion advances to revision2.

**Regression quality / evidence.** Existing ownership-failure cases now make
both inventory and deletion observations unavailable, then explicitly restore
both; all original funding/provenance/lifecycle/non-replay assertions remain.
Their earlier single-query injection would correctly complete with confirmed
global deletion under the new behavior. A separate new case verifies that path.
Legacy tests/run.lua Scepter adapter marks deletion and exposes it through IsNull;
previously it only detached an always-live handle. No protected Lich test changes.
Final Blessing suite51 cases; six related suites159 passes:
%TEMP%/enfos-blessing-deletion-related-2026-11-28.log. New live-detachment matrix
covers both routes/all15 slots (30 cases), retains the original30 query-recovery
cases and adds transferred-item return/refund, unknown reads, phase/owner changes
and reentry. Read-only models/resources exit0 with303 icons/318 literal paths:
%TEMP%/enfos-model-check-2026-11-28-blessing-deletion.log. Rendering pending.
Full check exits0 with zero failed checks and all176 registered Node files
invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-blessing-deletion.log.
Final diff whitespace check passes; all7 protected contributor-work hashes and
all5 real-release artifact hashes remain identical. No source/test edits follow
the successful full run; final documentation only records its evidence.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner
must verify real6997 deletion/retention timing, both routes, exact40-Lumber and
restricted provenance, modifier rollback/consumed effects, pause/death/reconnect,
VFX/SFX and VConsole/event cost after full restart. Provisional modifiers remain
installed while consumption is unknown; this change does not prove native
effects are hidden or physically atomic. Late native acceptance after observed
retention, lost selected heroes/handles/owners, legacy identity-free records and
terminal retirement remain gates; never silently reset or compensate them.
No Dota control, compilation, release rebuild, remote Git push or Workshop/live
publication. The comprehensive audit goal remains active.

## A087 — P2: optional Tome feedback interrupts charge consumption or final price delivery

**Cause / scope.** Read all three item KV entries, items/tomes.lua, the custom
UI economy JS/XML → enfos_buy_tome → PurchaseTome listener/service, count/price
snapshot and existing delivery retry path. Inventory item callbacks grant +2
base stat, then call unprotected sound/CreateParticle/ReleaseParticleIndex before
SpendCharge. An optional error leaves the single charged item live after the stat
grant; repeated eligible casts can grant more stats without spending it. Custom
UI purchases already pay/grant/increment count before feedback, but an error in
any of those effects or Info logging skips final row publication and handler
completion. A054's protected transport is never reached. No claim that the
current installed sound routinely errors or that a live exploit was observed.

**Research.** Installed6997/11278692 remains current locally (Nov25 2026).
Native item_tome_of_knowledge KV is obsolete/nonpurchasable, XP-based and not a
replacement for authored match-only attribute Tomes. MCP confirms native
ModifyStrength adds base stat then CalculateStatBonus, GetCurrentCharges returns
int and SpendCharge returns nil. MCP catalog exposes SpendCharge(delayRemove),
while the current primary [server API dump](https://docs.moddota.com/lua_server/)
lists no argument. Preserve the existing call; do not infer deletion timing or
atomicity from either signature. Reference-only AGHANIM'S PATHFINDERS2208582400,
scripts/vscripts/items/item_tome_of_greater_knowledge.lua (1783 characters,
untruncated) uses the same levelup particle/sound and SpendCharge(FrameTime()).
It performs unprotected effects, so is not proof of failure safety. No code or
assets imported. Native soundevents/game_sounds_items.vsndevts_c exists; raw
vpk_read is compiled/truncated binary, not event-resolution/playback evidence.
No sound/particle identifier changes. Hero skill bodies, classes, KV and precache
remain untouched; hero rollout/56-kit runtime acceptance is not claimed.

**Before evidence.** Historical loader preloads exact88b51eb item/economy modules
without changing working files. One healthy stacked-charge control passes;
25 added fault/ordering assertions fail:
%TEMP%/enfos-tome-feedback-before-final-2026-11-28.log. The repeated-attempt case
allows another cast only while the exact item remains live with positive charge,
exposing repeat stats after the old sound failure rather than calling a deleted
item. Earlier25-case run has one control/24 failures; the final case extends it.

**Repair.** Inventory Tomes complete their unchanged required stat → SpendCharge
→ empty-item removal path before optional feedback. If native SpendCharge has
already invalidated the item, skip the later charge read/removal. Independently
protect sound and particle delivery in both routes; protect custom purchase Info
logging so authoritative Tome counts/prices reach SyncNetTable and its existing
latest-row retry channel. Keep required native errors visible rather than hiding
them in an all-purpose pcall. No auto-replay, guessed payment/attribute rollback,
new ledger/timer/manager, balance/price/growth/point/profile change or new assets.

**After evidence.** New26-case suite covers3 stats ×2 routes ×3 effect failures,
missing optional APIs, stacked charges, automatic item deletion, required-error
visibility, feedback ordering, optional logs, registered listener and repeat-cast
attempts. Fengari assertions require empty stderr and completion marker, not just
exit0. Seven related suites pass67 cases:
%TEMP%/enfos-tome-feedback-related-2026-11-28.log. Full check exits0/zero failed
checks and invokes all177 registered Node test files (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-tome-feedback.log. Read-only model/resource
validation exits0 with303 icons/318 literal paths; rendering pending:
%TEMP%/enfos-model-check-2026-11-28-tome-feedback.log.

**Acceptance / remaining work.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner Dota
6997 verifies all three attribute paths, single/stacked item charges and actual
deletion, UI count/escalating next price, FX/audio, reconnect and VConsole. Native
Gold/stat/charge/removal uncertain outcomes and reentrancy, inventory-item pause/
end/actor eligibility, native fixed-price item route versus escalating UI prices,
and particle creation/release unknown outcomes remain separate audit/runtime
gates. This unit closes optional interruption, not atomic native transactions.
Final owned diff whitespace check passes. All7 protected contributor-work hashes
and all5 actual release artifact hashes match their sentinels. No source/test
changes follow successful full checks; final documentation records the evidence.
No Dota control, map/package build, remote push or Workshop/live publication.
The comprehensive all-code audit goal remains active.

## A088 — P2: native custom consumable entry bypasses the economy pause/end policy

**Flow / cause.** A014 guards the custom UI purchase/conversion/transfer/Ascended
services but not the three items/tomes.lua OnSpellStart paths or shared
AghanimManager:ConsumeBlessing. Native custom-item callbacks therefore still
grant stats or permanent upgrade state and consume inventory while paused, after
POST_GAME or during Life elimination before the native phase advances. Shop
conversion checks its caller's lifecycle, but direct/item-cast entry lacks it.
Enumerate game/scripts/vscripts/items: these are the four authored custom
consumable classes. Preserve upstream normal-item behavior and all item/KV paths.
This is actual-Lua callback evidence, not proof Dota normally delivers a paused
item order immediately or that an owner match was exploited.

**Research.** Recheck installed6997/11278692 metadata and MCP IsGamePaused():bool
and State_Get():DOTA_GameState, plus the current primary
[server API](https://docs.moddota.com/lua_server/). Existing CanMutateMatch and
BoonManager:StopIfFinished already implement the approved fail-closed request
policy and terminal latch; actual LifeCore:SetLife → CheckGameOver → EndMatch
establishes the pre-native-transition boundary. Reference-only AGHANIM'S
PATHFINDERS2208582400 scripts/vscripts/traps/fire_trap_triggered.lua (1306
characters, untruncated) delays a thinker while paused; it does not establish
consumable/terminal policy. No code/assets imported, guessed native constants or
additional product decisions. Hero kit/modifier bodies and progression unchanged.

**Before evidence.** Exacta2ff27a historical item/economy/Aghanim/Shop/Blessing
modules give78 passes/15 failures across93 cases:
%TEMP%/enfos-consumable-lifecycle-before-final-2026-11-28.log. The earlier91-case
run gives78 passes/13 failures; add two actual Life elimination integration
cases before production edits. Baseline prior77 cases plus pending-record
preservation pass. Pause/end, missing readiness, pregame→unpause ordering and
authoritative Life-result gap fail without relying on a synthetic ended boolean
alone. Each independent native terminal scenario uses a fresh fixture; no test
revives a match by resetting its authoritative finished flag.

**Repair.** Reuse Validation.CanMutateMatch(Boons:StopIfFinished()) at the start
of shared Tome consumption and shared Blessing consumption, before stat grants,
modifier changes, payment reservation or item removal. Existing Shop validation
is retained. Reject paused/ended/unready entry, preserve normal pregame/active
use and resume without reinitialization. Rejection never clears/refunds a pending
record. No new manager, independent lifecycle flag, timer, native item override,
price/stat/charge/provenance change, asset/localization change or hero rollout.
The two newly imported modules have no cyclic load through their top-level
dependencies; the retained terminal authority is shared with existing services.

**After evidence.** Six related suites pass134 cases:
%TEMP%/enfos-consumable-lifecycle-related-2026-11-28.log. Final Tome suite34 and
Blessing suite59 include both actual Life elimination paths, all3 attributes,
both Blessing entry routes, missing APIs/terminal enum, terminal latch,
pause/pregame/unpause and pending-owner preservation. Diff review confirms no
paid-point/progression source changes; those are not new test-coverage claims.
All earlier feedback, deletion-proof, refund/provenance and initialization cases
remain. Read-only resource checks exit0,303 icons/318 literal paths; rendering
pending:%TEMP%/enfos-model-check-2026-11-28-consumable-lifecycle.log.
Full check exits0 with zero failed checks; all177 registered Node files are
invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-consumable-lifecycle.log.
Final owned diff whitespace check passes. All7 contributor and all5 actual-release
hash sentinels match. No source/test edits follow the successful full check;
final documentation only records its evidence.

**Acceptance / remaining scope.** IMPLEMENTED BUT NOT ENGINE-VERIFIED. Owner
6997 Dota must test queued/native item orders, all4 consumables, actual pregame/
pause/unpause/result timing, stats/charges/modifiers/funding, HUD/reconnect and
VConsole after full restart. The entry guard does not interrupt an already
authorized native call, settle unknown native outcomes, or alter pending
Blessing recovery and upgrade-reconciliation loops; audit those lifetimes
separately. Actor/charge eligibility, direct native Tome price escalation and
Gold/stat/charge atomicity remain open. No native control, compilation, package
rebuild, remote Git push or Workshop/live publication. Whole-code goal stays active.

## A089 — P2: Aghanim background and direct upgrade work ignores authoritative terminal state

**Cause / impact.** Follow Init → retained1s context → OnThink → selected-hero
Blessing recovery and UpdateHeroAghanimState, plus direct Shop/item/Tools
reconciliation. The periodic loop only compares native POST_GAME and pause.
LifeCore ends the match through Boons before native state advances, leaving a
window where pending observation/payment/rollback and new upgrade transitions
still run. Direct UpdateHeroAghanimState and default recovery have no terminal
boundary. Periodic work also proceeds with missing required phase/pause/enum
readiness; nil GameRules throws. Rebinding after native terminal retirement can
restart work if a later phase read is lower. This is source/mock evidence, not
an assertion of real native state rollback or an observed owner match failure.

**Research / scope.** Current local build remains6997/11278692, Nov25 2026.
Recheck MCP SetContextThink, State_Get and current primary
[server API](https://docs.moddota.com/lua_server/) context/pause declarations.
Existing Boons:StopIfFinished and Validation.CanMutateMatch own the approved
terminal/request policy; do not introduce a second finished flag. Reference-only
AGHANIM'S PATHFINDERS2208582400 addon_game_mode.lua: full102352-character read
locates the actual OnThink native POST_GAME → nil branch around line1526.
Its libraries/timers.lua match is commented out, not a working shutdown rule.
The reference does not prove Enfos Life-result timing, so implement from the
actual project call chain. No external code/assets imported. Read common hero
guidelines; no individual skill/upgrade effect, modifier body, kit classification,
KV, resource, price, progression, visible text or precache changes.

**Before evidence.** Exacta7dc6b5 manager/economy/Shop/item modules loaded through
the existing historical adapters give71 passes/11 failures across82 cases:
%TEMP%/enfos-aghanim-lifecycle-before-2026-11-28.log. Reproduce actual LifeCore
elimination while native phase remains active, direct acquisition/loss after
end, native terminal/rebind/lower-read, missing readiness and default deferred
payment during pause/end. The original71 cases still pass. A final inline-pause
control is added afterward; no authoritative finished flag is reset to resume
an ended fixture.

**Repair.** OnThink retires on shared authoritative/native end before hero
queries, or defers1s on pause/unready match without losing context/tracking.
Direct UpdateHeroAghanimState refuses terminal transitions before registry/hook
writes; preserve its existing nonterminal inline behavior rather than converting
it into a player-request admission API. Default recovery rejects paused/ended/
unready work before observation/payment/cleanup. Only the existing three inline
ConsumeBlessing continuation sites pass immediate=true: preserve completion of
an already-authorized captured operation if its native callback pauses/ends the
match. They do not grant authorization to a new request or replay native removal.
No new timer/manager, cleared ledgers, synthetic refund/reset or balance changes.
Terminal-frozen transactions retain their receipt, exact item, modifiers and
tracking; existing context ownership/rearm/error behavior is preserved.

**After evidence.** Final eight related suites pass210 cases:
%TEMP%/enfos-aghanim-lifecycle-related-verified-2026-11-28.log. The earlier seven
suites pass184:%TEMP%/enfos-aghanim-lifecycle-related-2026-11-28.log. Initialization suite21,
Blessing suite62; earlier five-suite run112 passes precedes the final pause
control. Cover both authoritative result and actual Life integration, no actor
queries during retirement/unready readiness, selected tracking preservation,
direct acquisition and loss, all deferred phases, pause/resume, source receipt
freezing and inline payment completion. Regress DK/Gyro/Lich, sale and Tome
paths; no fixture/hero-kit changes are needed for the direct terminal guard.
Read-only model/resources exit0,303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-aghanim-lifecycle.log.
The first full run exits1 with one failed group: the actual-through-Activate
Aghanim test still provides an Init-only Boon stub without StopIfFinished.
Add that mandatory method and explicit pause readiness to this parent adapter;
preserve every context/rebind/tracking assertion. Do not weaken the production
dependency. Initial failure log:
%TEMP%/enfos-all-code-audit-2026-11-28-aghanim-lifecycle.log.
Corrected full check exits0 with zero failed checks and all177 registered Node
files invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-aghanim-lifecycle-verified.log.
Final owned diff whitespace check passes. All7 protected contributor-work and
all5 actual-release artifact hashes match the retained sentinels. No source/test
edits follow the successful full run; final documentation records its evidence.

**Follow-up source finding at A089; optional-log interruption repaired by A090.** A separate read-only positive probe
uses actual UpdateHeroAghanimState and native-style generic Scepter/Shard
ownership. Inject an optional acquisition Info log error: the registry is marked
owned before the hook throws, no upgrade modifier is applied, and restoring the
log then reconciling does not repair it. Both markers
CONFIRMED_TRACKED_BUT_UNAPPLIED_SCEPTER and
CONFIRMED_TRACKED_BUT_UNAPPLIED_SHARD occur with empty stderr in
%TEMP%/enfos-aghanim-transition-open-2026-11-28.log. This distinct transition/
acknowledgement defect is not fixed by terminal fencing or green lifecycle tests;
A090 addresses optional logging below; A091 separately records rejected native
modifier acknowledgement. Neither supplies56-hero runtime acceptance.

**Acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED for the lifecycle boundary.
Owner full restart6997 must verify actual context/queued order timing, pause/
result/reconnect, exact payment/provenance, actual modifier/upgrade effects,
VFX/SFX and VConsole/event cost. Mid-call native atomicity, live actor changes,
index reuse, acquisition/removal acknowledgement and all56 kit acceptance remain
open. No Dota control, resource compilation, real package rebuild, remote Git
push or Workshop/live publication. The full-code review goal remains active.

## A090 — P2: optional acquisition/loss logs strand tracked upgrades or retained effects

**Cause / impact.** UpdateHeroAghanimState changes activeScepters/activeShards
before calling each acquisition/loss hook. Each of four hooks calls raw Info
logging before native modifier/hero work. A thrown/unavailable logger leaves new
ownership tracked without its modifier, or clears old tracking without removing
the modifier. Later healthy polling skips the missing transition. The same error
retires the existing periodic context. A089's positive probe demonstrates the
acquisition case; new tests include loss and actual lib/log.lua formatting.

**Research / scope.** Current installed6997/11278692 remains unchanged. Recheck
MCP AddNewModifier → CDOTA_Buff, HasModifier → bool, RemoveModifierByName → nil
and the primary [server API dump](https://docs.moddota.com/lua_server/).
Those signatures do not acknowledge physical completion or exact-once effects.
Reference-only CUSTOM HERO CLASH2141071809,
scripts/vscripts/game/hero_builder/scepter.lua, full9551-character read:
OnScepterReceived registers ownership then applies effects; OnScepterLost removes
ownership before cleanup; ProcessScepterOwners polls ownership. Its logging and
native calls are not failure-protected acknowledgement proof. No copied code or
assets. Read existing logger, caller/registry/context flow and shared guidelines.
No per-hero ability, modifier body, native ownership rule, KV, stats, ID, visible
string, resource or precache change; no individual-kit certification.

**Before evidence.** Exacted5e0c5 source preloaded without swapping working files:
22 passes/five failures across27 cases, including one new healthy five-role
control:%TEMP%/enfos-aghanim-transition-logging-before-2026-11-28.log. Tests use
actual UpdateHeroAghanimState/direct hook bodies, not the fixture's update stub.
Bad GameRules:GetGameTime formatting in actual lib/log.lua reproduces an error
independently of the injected Info stub; native engine clock normally returning
bad data is not asserted.

**Repair.** Protect only each optional log call and argument formatting in its
own pcall, independently of subsequent required work. Preserve existing modifier
application/removal, Lich/Witch Doctor hooks, order, parameters and callback
failure behavior. No whole-transaction swallowing, new state/timer/manager,
automatic native replay, retroactive flag reset or compensation. This prevents
new logging interruptions; it cannot heal already-stale tracking by itself.

**After evidence.** Six related suites pass145 cases:
%TEMP%/enfos-aghanim-transition-logging-related-2026-11-28.log. Cover all four
transitions, direct/periodic paths, throwing/missing sinks, real logger formatting,
context lifetime, stable polling, five-role healthy behavior and DK/Gyro/Lich/
Blessing/Activate regressions. Re-run the original positive log probe against
fixed source; both Scepter and Shard complete grant/loss without duplicate effects:
MOCK_FIXED_LOGGING_TRANSITIONS_SCEPTER/SHARD in
%TEMP%/enfos-aghanim-transition-fixed-2026-11-28.log (empty stderr plus markers).
Read-only models/resources exit0 with303 icons/318 literal paths, rendering
pending:%TEMP%/enfos-model-check-2026-11-28-aghanim-transition-logging.log.
Full check exits0 with zero failed checks and all177 registered Node files
invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-aghanim-transition-logging.log.
Final owned diff whitespace check passes. All7 protected contributor-work and
all5 real-release artifact hashes match their sentinels. No source/test edits
follow successful full checks; final documentation records the result.

**Acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED for optional diagnostics.
Owner full restart6997 must verify actual acquisition/loss/native extra slots,
no duplicate modifiers/abilities, result/reconnect, effects and VConsole/cost.
Old stale tracking, rejected/unknown native modifiers, index/actor/reentry and
all56-hero acceptance remain open; A091 is not fixed by these green tests.
No Dota control, compilation, real package rebuild, remote push or Workshop/live
publication. Comprehensive review remains active.

## A091 — P2: rejected native generic upgrade modifiers disagree permanently with tracking

**Evidence / impact.** After A090, inject AddNewModifier returning nil without
applying the modifier. Actual UpdateHeroAghanimState marks both upgrade owners
active; after restoring the native adapter, a later update still does not apply
either effect. Conversely inject refused RemoveModifierByName: tracking clears,
both modifiers remain, and restoring removal does not make later polling clean
them. Positive source probe (empty stderr and both markers):
CONFIRMED_UNAPPLIED_AFTER_REJECTED_NATIVE_MODIFIER and
CONFIRMED_RETAINED_AFTER_REJECTED_NATIVE_MODIFIER_REMOVAL in
%TEMP%/enfos-aghanim-transition-ackOpen-2026-11-28.log.

**Cause / required repair (discovery).** Transition flags precede native effects; acquisition
swallows AddNewModifier errors without checking actual presence, while loss
clears tracking before unacknowledged void removal. Reconcile observed outcomes
and retain retry ownership without duplicate effects or stale native identity;
inspect reentry, actor/index lifetime and existing hero-specific cleanup before
editing. Preserve native-first kits/values and existing pause/end boundaries.
Do not infer a native error means no effect or silently reset all tracking.
The source repair and regressions follow; actual6997 engine reproduction and
acceptance remain pending. These are source fault probes, not claims that normal
native calls fail in an owner match or that the comprehensive goal is complete.

**Context / research.** Re-read shared guidelines, hero index/common contract,
Lich and Witch Doctor AGENTS/ABILITIES and technical modifier/rank/cleanup
reference. Preserve contributor Lich evidence byte-for-byte; this section supplies
the shared pilot evidence, not a rewritten dossier. WD Switcheroo PVE-CONVERT
and Lich Spire TUNE remain unchanged. Current local6997/11278692 metadata and
MCP AddNewModifier/HasModifier/RemoveModifierByName are rechecked; current primary
[server API](https://docs.moddota.com/lua_server/) confirms the presence/add
interfaces. A return/error alone is not an effect receipt. A090's full9551-character
reference-only CUSTOM HERO CLASH2141071809 scepter.lua inspection remains a
contrast: owner registration precedes effects and loss unregisters before cleanup.
No source/assets imported, guessed modifier IDs, new balance/product decisions,
hero kit/stat/modifier-body, KV, locale or resource changes.

**Repair.** Reconcile each generic effect independently from Boolean presence,
before and after native work, while refreshing native upgrade ownership. Flags
acknowledge actual generic modifier presence, not native item ownership or a
successful function return. Unknown/missing/non-Boolean observation holds state
without speculative mutation. Known absence/presence drives the existing1s retry;
accepted-then-thrown or lost post-read work recovers without replaying a native
effect already observed at target. Heal both legacy disagreement directions.
Hooks skip adding an existing generic modifier or removing an absent one.

Update owns one ephemeral in-flight record per entity key. Reject nested/same-key
updates before further queries, fence actor/null/index, unchanged map identities,
Blessing ownership and terminal state after callbacks, and always release only
the same record. An old callback cannot overwrite replacement tracking. No new
manager/timer or wholesale tracking reset. Two fixed per-hero diagnostic reasons
are limited512 characters and warn once until recovery; diagnostics cannot strand
the update. Preserve unexpected required ownership/native-integration errors
after releasing the latch. Callback/resource selection uses explicit branches;
missing methods cannot select another resource or the opposite transition.
Snapshot aghanimReconciliationVersion. Native-specific integration order remains.
WD acquisition/Lich loss setters become conditional; WD removes an extra ability
only when it is actually present, avoiding repeated presentation/rank/removal
commands while generic work remains pending. This is idempotency during retries,
not certification of auxiliary creation/removal or physical Spire retirement.

**Before / review evidence.** New29-case suite against exacte130ada yields two
passes/27 failures, including a current-config metadata control:
%TEMP%/enfos-aghanim-reconciliation-before-verified-2026-11-28.log. Earlier18 and24
case runs give one pass/17 and23 failures. First related run158 passes/five
failures exposes incomplete normal-effect adapters: preexisting tracking was
seeded without its effect, or mocked hooks counted but did not apply/remove the
generic marker. Correct only those adapter states, plus Boolean API returns and
native-Shard-only loss instead of deleting every modifier. Preserve all original
numeric, rank, native-ID, scope, point and idempotency assertions; no protected
Lich fixture edits. Inspect and similarly model existing Kunkka/Magnus/Disruptor,
Lion and Vengeful native adapters. The first repair later fails three of four
absent-callback cases because Lua and/or falls through when a callback is nil:
%TEMP%/enfos-aghanim-reconciliation-dispatch-before-2026-11-28.log. Fix explicit
dispatch and required selector/table readiness before final checks. Initial
full run passes before these final review cases; it is not final acceptance.

**After evidence.** All209 cases across22 related suites pass:
%TEMP%/enfos-aghanim-reconciliation-all-related-verified-2026-11-28.log. New suite29
includes pre/post read failure, native API/callback absence, accepted/refused
outcomes, old corrupt flags, independent peer effects, reentry, same-index actor,
index/map changes, terminal/Blessing fences, busy release, bounded diagnostics,
Init reentry and metadata. WD/Lich pilots ensure one auxiliary creation and no
repeated slot resets/removal during generic retries. Other integration assertions
are regressions, not generic modifier or56-kit runtime certification. Re-run the
original positive native-refusal probe against fixed source:
MOCK_FIXED_NATIVE_MODIFIER_RECONCILIATION in
%TEMP%/enfos-aghanim-reconciliation-fixed-2026-11-28.log (empty stderr plus marker).
Read-only resource checks exit0,303 icons/318 literal paths, rendering pending:
%TEMP%/enfos-model-check-2026-11-28-aghanim-reconciliation-verified.log.
Final full check exits0 with zero failed checks; all178 registered Node files
are invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-aghanim-reconciliation-verified.log.
Final owned diff whitespace check passes. All7 protected contributor-work and
all5 actual-release artifact hashes match their retained sentinels. No source or
test edits follow the final full run; the final documentation records evidence.

| Shared/pilot evidence | Source/automatic | Actual Dota |
| --- | --- | --- |
| Generic Scepter/Shard presence, both refusal directions and legacy recovery |29 focused cases plus prior five-role control | PENDING |
| WD auxiliary setter/removal idempotency during generic retry; classification unchanged | Pilot case and original regressions retained | PENDING; failed auxiliary creation is A092 |
| Lich slot idempotency, existing Spire/rank/cleanup contract; classification TUNE unchanged | Pilot plus existing Spire regressions, no protected dossier/test edits | PENDING; physical ward cleanup not certified |

**Acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED for generic modifier
observation/recovery. Presence does not prove actual buff strength or successful
OnCreated internals. Owner full restart6997 must verify actual modifier values,
auxiliary/native slots, native late acceptance/refresh/removal, death/reconnect,
callback/VM lifetime, VFX/SFX and VConsole/performance. No native exactly-once,
atomicity or complete-upgrade claim. A092/physical auxiliary cleanup remain open.
No Dota control, compilation, real release rebuild, remote push or Workshop/live
publication. Overall comprehensive goal stays active.

## A092 — P2: rejected auxiliary Shard ability creation is not retried independently

**Evidence / impact.** With native WD Shard owned, actual generic modifier
creation succeeds but AddAbility returns nil. Generic tracking correctly records
the applied marker; restoring ability creation and reconciling five times never
creates Switcheroo because OnShardAcquired is only called on generic transition.
Positive probe with empty stderr and marker
CONFIRMED_MISSING_AUXILIARY_SHARD_AFTER_REFUSED_ABILITY_CREATION:
%TEMP%/enfos-aghanim-reconciliation-auxOpen-2026-11-28.log. Native call rejection
in a real owner match is not asserted. A091's conditional setters prevent repeats
when generic retries occur; they do not supply this missing auxiliary retry.

**Required follow-up.** Inspect all auxiliary acquisition/presentation/cleanup
paths separately from generic buff presence, including Lich, actual ability
identity, reentry/actor changes and native refusal/unknown outcomes. Reuse the
existing loop; no duplicate ability, free points, new manager or native kit
replacement. Add failure-before/failure-after/late-read regressions and preserve
physical Spire ownership/retirement. The source repair below is WD-specific;
actual6997 runtime acceptance is pending and the all-code goal is not complete.

**Research / boundaries.** Installed steam.inf remains6997/11278692, Nov25
2026 17:52:45. Fresh MCP vpk_read of
scripts/npc/heroes/npc_dota_hero_witch_doctor.txt returns the complete23118-character
hero source: witch_doctor_voodoo_switcheroo explicitly has IsGrantedByShard1,
MaxLevel1 and native cast activity3. Preserve the existing project PVE-CONVERT
classification, two-second adaptation and stable authored ID; do not silently
adopt native2.5-second duration/45 attack-speed reduction during readiness repair.
Current MCP AddAbility returns CDOTABaseAbility; FindAbilityByName returns that
handle or nil; RemoveAbility is void; GetCaster/GetAbilityName identify ownership.
The [Valve AddAbility page](https://developer.valvesoftware.com/wiki/Dota_2_Workshop_Tools/Scripting/API/CDOTA_BaseNPC.AddAbility)
returns403 on2026-11-28; fresh [ModDota server API](https://docs.moddota.com/lua_server/)
agrees with the add/find/remove signatures but does not prove native refusal or
exception atomicity. Reference-only CUSTOM HERO CLASH2141071809,
scripts/vscripts/heroes/innates/lotus.lua, complete3679-character read, uses a
stored spell list to choose FindAbilityByName vs AddAbility and then sets
presentation/rank. This is a reuse/identity lead, not recovery or actual6997
certification. Permission for reuse is unestablished; import no code/assets.

Trace production and direct-test callers, WD KV/hero slots/pve_kits modifier,
projectile/precache/localization and Lich Spire acquisition/retirement/controller.
Only manager transition code calls OnShardAcquired/Lost in production; preserve
the preexisting direct-hook Lua regression. Lich already retries acquisition/
presentation while owned; physical Spire retirement has its own owner/controller
lifetime and remains unchanged. The WD repair does not certify other auxiliary
cleanup, native Shard detection or56 kits. Protect contributor Lich sources,
contracts/dossier and shared regression additions byte-for-byte.

**Repair.** Pass the existing synchronous scope through generic callbacks.
Scoped WD hooks defer auxiliary work to one independent pass after the generic
observation attempt, even if the generic modifier is already acknowledged or its
presence query fails. Existing direct-hook compatibility remains. Read the exact
authored slot, live handle/name/caster and selected identity. Only a confirmed nil
lookup authorizes AddAbility; failed/foreign/deleted/unknown observations defer.
Ignore void/error/native return values as outcome evidence: reread after add/
removal and each needed setter. A later setter may disturb an earlier property,
so re-observe the whole rank1/visible/active preparation before clearing pending
diagnostics. Stable state issues no setter/creation/removal commands. Native
ownership, actor/index/map, terminal, pending Blessing and in-flight reentry are
fenced by the existing scope; one additional bounded wd_shard reason per hero,
cleared on recovery, never retires the periodic loop. No new timer, manager,
tracking queue, paid point or gameplay/resource change. Data-only config records
wdShardRecoveryVersion=wd-shard-recovery-2026-11-28-1.

**Before / review evidence.** New47-case suite preloads exactac33a66 manager
without swapping working source: four passes/43 failures, including a current
data-only-config control. Log:
%TEMP%/enfos-wd-shard-recovery-before-final-2026-11-28.log. Earlier36 cases give
three/33 and44 cases four/40. The first repair passes65 tests (initial36 plus29
generic cases), then197 across ten related suites after expansion. Three further
review cases fail that repair: identity getters can replace the selected handle
before removal, and a final presentation setter can disturb rank while readiness
is incorrectly acknowledged. Evidence:
%TEMP%/enfos-wd-shard-recovery-review-before-2026-11-28.log. Re-read exact selected
identity after native identity getters and the full prepared property set.
The existing A091 WD adapter adds GetAbilityName/GetCaster to model native
identity; retain its original count/rank/idempotency assertions and every
protected contributor hunk.

**After evidence.** Final23 related suites pass256 tests:
%TEMP%/enfos-wd-shard-recovery-all-related-2026-11-28.log. New47 cover add/remove
refusal and accepted-then-thrown/nil outcomes; missing APIs; unknown queries and
invalid handles; partial setters/identity replacement; drift/lost slot; independent
generic state; reentry, actor/index/map/terminal/Blessing/ownership fences; bounded
optional diagnostics and snapshot. Historical and fixed positive probes both
require empty stderr and their explicit markers:
%TEMP%/enfos-wd-shard-recovery-positive-before-2026-11-28.log
(CONFIRMED_MISSING_AUXILIARY_SHARD_AFTER_REFUSED_ABILITY_CREATION),
%TEMP%/enfos-wd-shard-recovery-positive-fixed-2026-11-28.log
(MOCK_FIXED_AUXILIARY_SHARD_AFTER_REFUSED_ABILITY_CREATION).
Read-only resource check exits0:303 icons/318 literal paths, actual rendering
pending; %TEMP%/enfos-model-check-2026-11-28-wd-shard-recovery.log.
Final full check exits0 with zero failed checks and all179 Node test files
invoked (not engine/line coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-wd-shard-recovery.log. Owned diff whitespace
check passes. All7 protected contributor-work and all5 actual-release hashes
match their retained sentinels. No source/test changes follow the final full run.

**Acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED for the WD auxiliary slot
recovery path. Owner full restart6997: acquire/lose/reacquire Shard, reconnect/
respawn with generic modifier already present and a missing/hidden extra slot;
check exact slot/icon and no duplicated/free paid points, rank1 only, cooldown/
mana preservation, loss during the active transformation, actual projectile/
model/sound cleanup and VConsole/performance. Direct-hook compatibility does not
certify native outcome semantics; whole WD kit/native ownership/unique Scepter,
Lich physical ward cleanup and all56 hero runtime gates remain open. No Dota
control, build/release rebuild, remote push or Workshop/live publication.

## A093 — P2: WD native permanent Shard marker is excluded from ownership detection

**Source reproduction / limit.** In the normal-map fixture, set only
modifier_item_aghanims_shard_permanent_buff on WD, with no inventory Shard or
legacy alias. HasModifier confirms it; AghanimManager:HasShard returns false and
the existing update leaves the auxiliary absent. Empty stderr plus marker
CONFIRMED_WD_NATIVE_PERMANENT_SHARD_MARKER_NOT_RECOGNIZED in
%TEMP%/enfos-wd-native-shard-marker-open-2026-11-28.log. The shared manager accepts
that marker for individually reviewed kits/Tools, but WD is absent from those
guards. This demonstrates the conditional source gap, not a claim that the owner
has observed this exact acquisition event in6997. A092 correctly recovers known
entitlement; it does not change the underlying native entitlement predicate.

Fresh read of installed6997 resource/localization/abilities_english.txt confirms
the exact permanent marker token at line17591;1898199 bytes, SHA256
eb0f8e8951f9ca9ec1c18d854e64504c00ab6e276a3c7c2b7e0d81a4e00023b6.
Resource evidence: %TEMP%/enfos-native-shard-marker-resource-2026-11-28.json.
Prior Lich/Lion ledgers already document reviewed-only introduction; the existing
Lion regression explicitly preserves unreviewed exclusions. Identifier presence
does not certify actual native consumption/replication or authorize guessing a
native HasShard API.

**Required follow-up.** Trace current native acquisition and every manager/
per-hero detector, preserve intentionally distinct consumed-vs-held policies,
and distinguish global plumbing from hero-specific effects. Read relevant hero
contracts/classification, reproduce representative normal-map pilots, repair
only evidence-backed detection and retain aliases/invalid-owner/Tools behavior.
Record actual owner Dota modifier/ability evidence separately. The WD-specific
source repair follows; other unreviewed heroes and engine acceptance remain
pending. No blanket kit rewrite or full Shard acceptance follows from green tests.

**Research / scope.** Reuse the current6997 native hero/ability metadata and
fresh localization hash above, A091/A092's verified HasModifier/add/find/remove
API evidence and online research; the installed build has not changed. Read WD's
hero instructions/dossier and retain PVE-CONVERT classification and existing
two-second adaptation. Trace the manager, WD cast/modifier/KV/precache/tooltips,
delegating Lich/Lion helpers, kit-specific integration dispatch and separate Sven
helper in pve_kits.lua. Only WD's reviewed gate is in this unit; no guessed native
HasShard, imported implementation or generalization to unreviewed heroes.
Fresh reference-only CUSTOM HERO CLASH2141071809,
scripts/vscripts/heroes/innates/aghanims_blessing.lua, complete6943-character read,
explicitly adds a different modifier_item_aghanims_shard marker in its custom
grant. It does not establish Enfos/native6997 consumption and is not copied;
unclear licensing remains reference only. Preserve distinct native-kit consumed-
only and older held/legacy policies rather than following that project's names.

**Repair.** Add npc_dota_hero_witch_doctor only to the existing reviewed native-
permanent-buff condition. Reuse HasShard and A092's independent idempotent
reconciliation; no additional callback, manager, timer, ability or generic
modifier implementation. Preserve invalid owners, legacy aliases, held Shard,
Tools and other reviewed/unreviewed policies. Snapshot
shardDetectionVersion=shard-detection-2026-11-28-1 using data-only configuration.
No Q/W/E/R/D rank, paid point, tooltip/resource or balance change.

**Before / after evidence.** Six additional cases in
tools/tests/witch_doctor_shard_recovery.test.mjs (53 total). The five focused
behavioral cases all fail exact4586035; whole53-case historical run gives48
passes/five failures, including previous47 controls plus new config metadata:
%TEMP%/enfos-wd-native-shard-detection-before-2026-11-28.log and
%TEMP%/enfos-wd-native-shard-detection-before-verified-2026-11-28.log.
Final23 related suites pass262 cases:
%TEMP%/enfos-wd-native-shard-detection-related-2026-11-28.log. New WD normal-map
pilot verifies consumed-marker grant/loss/reacquisition, stable slots/setters,
inventory/alias loss while permanent marker remains, native/legacy/held and
invalid-owner forms, reviewed-only exclusions, Tools compatibility, refused
auxiliary creation recovering through the existing periodic loop and snapshot.
Existing Lich/Lion pilots and other native integrations pass unchanged. Positive
source probes require both empty stderr and their markers:
%TEMP%/enfos-wd-native-shard-detection-positive-before-2026-11-28.log
(CONFIRMED_WD_NATIVE_PERMANENT_SHARD_MARKER_NOT_RECOGNIZED),
%TEMP%/enfos-wd-native-shard-detection-positive-fixed-2026-11-28.log
(MOCK_FIXED_WD_NATIVE_PERMANENT_SHARD_MARKER_RECOGNIZED).
Reuse A092's303-icon/318-literal-path resource evidence: this patch changes no
resource identifiers/assets/KV and the installed build is unchanged. Actual
rendering is still pending. Final full check exits0 with zero failed checks and
all179 registered Node files invoked (not engine/line coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-wd-shard-detection.log. Owned diff whitespace
check passes. All7 contributor-work and all5 actual-release artifact hashes match
their retained sentinels after the full run. No source/test changes follow it.

**Acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED for WD native-marker source
recognition. Owner6997 must observe a real purchased/consumed Shard, actual
modifier and replicated auxiliary, inventory transitions, death/reconnect,
loss/reacquisition and active Switcheroo cleanup/cooldown/mana/points, VFX/SFX/
VConsole/performance. No runtime consumption or full hero acceptance is inferred
from localization or fixtures. Other unreviewed marker policies, native-kit
upgrades/unique Scepter and Lich physical cleanup remain separate. Preserve all7
contributor WIP and actual release artifacts; no Dota control, remote push or
Workshop/live publication. The comprehensive goal remains active.

## A094 — P2: fixed-price inventory Tomes bypass the escalating purchase authority

**Cause / approved behavior.** Master design section22 requires immediate
match-only stat purchase, same-type escalation and match-start availability.
Economy UI/listener → PurchaseTome quotes500/550/600, grants2stat and increments
a per-player/type count; Tome Knowledge reduces growth. Physical Tome KV instead
sets ItemPurchasable1/ItemCost500. Cast scripts grant2stat and consume a charge
without paid counts. The root filter has no Tome restriction. A synthetic native
purchase/cast source path grants4stats for two500purchases while the authoritative
count remains0 and next UI quote500. Actual6997 exploit/visibility is not asserted.

Trace all3 KV/cast scripts, pricing/count/snapshot/listener, both Panorama economy
roots/buttons, four locale sources/generated aliases, native HOME shop/root
order filter/Gold observer and Ascended generator. That generator reads existing
custom KV and replaces only Ascended derivatives; it preserves the Tome entries.
No dynamic native-price service exists. Use the existing Economy authority to
meet the approved immediate/per-type rules, not a native surcharge or new loot/
share/progression policy. Physical definitions remain for Tools/legacy content.

**Research.** Installed6997/11278692 remains current. Native
item_tome_of_knowledge is ItemPurchasable0/ItemCost75/IsObsolete1 and XP-based,
not an authored stat-Tome replacement. Use the existing native KV index: the
simple custom-KV parser rejects upstream duplicate fields across items.txt.
MCP confirms SetExecuteOrderFilter's false result cancels an order; fresh
[server API](https://docs.moddota.com/lua_server/) agrees. MCP has no SetCost or
GetAbilityNameByID entry; do not invent an API or item-definition IDs.
[Item KV](https://moddota.com/abilities/item-keyvalues) documents purchase/charge
fields. [Valve issue34007](https://github.com/ValveSoftware/Dota2-Gameplay/issues/34007),
opened Jul31 2026, reports dedicated-server override/shop display discrepancies;
it is not proof of the same behavior in our custom definitions/current build.
KV hiding alone is not a server authorization guarantee.

Reference-only DAWN OF WAR1733136384,
scripts/vscripts/addon_game_mode.lua, first100000characters of327529 read,
checks params.shop_item_name in its DOTA_UNIT_ORDER_PURCHASE_ITEM branch.
Installed server.dll contains the exact shop_item_name token. These are source/
identifier leads, not proof every native6997 variant supplies that field.
Owner full-restart/quickbuy/courier/dedicated verification remains pending.
Import no reference code/assets or unclear-license implementation.

**Repair.** ItemPurchasable0 on exactly three physical Tome definitions. Existing
NativeShop owns a bounded three-name purchase-order gate; the existing root
filter rejects recognized native Tome purchases before optional diagnostics,
player readiness and group forwarding. Rejection writes no Gold/stat/item/count.
Malformed/unknown names, other orders and ordinary Dota items retain handling.
No new manager, filter registration, listener, timer, broad shop block or guessed
IDs. Canonical UI remains available from pregame with per-type price/Knowledge/
count and row retry. Four locales explain Economy-panel instant match-only
stats and increasing displayed same-type price, avoiding unconditional10% wording
when Knowledge changes growth. Regenerate all three mirror roots/aliases. Record
data-only tomePurchaseRouteVersion=tome-purchase-route-2026-11-28-1.

**Before / after evidence.** New14-case suite preloads exact4259891 root/native-
shop/KV without swapping production files. Final historical run seven passes/
seven failures: %TEMP%/enfos-tome-purchase-route-before-final-2026-11-28.log.
Initial new adapters selected DOTAAbilities instead of DOTAItems, used nonexistent/
uninitialized Boon state and forbade an existing Snapshot native-shop VERSION
import. Correct those adapters/overbroad assertions; their failures are not
production-defect evidence. Eight corrected related suites pass112; final ten
including native inventory/tool regressions pass135:
%TEMP%/enfos-tome-purchase-route-related-final-2026-11-28.log. Cover all3 KV/native
guards, actual root cancellation before optional errors/player readiness,
normal/group/sell/malformed order preservation, independent pregame types/price/
count/rows/Knowledge and snapshot. KV/source gates are not native certification.

Source-positive probes require empty stderr and explicit markers:
%TEMP%/enfos-tome-purchase-route-positive-before-2026-11-28.log
(CONFIRMED_FIXED_PRICE_TOME_ROUTE_SKIPS_PURCHASE_ESCALATION),
%TEMP%/enfos-tome-purchase-route-positive-fixed-2026-11-28.log
(MOCK_FIXED_CANONICAL_TOME_PURCHASE_ROUTE). The synthetic native factory debits
the known fixed cost only when the actual filter permits it; it is not an engine
purchase test. Fixed probe: no mutation on canceled orders;4stats/1050Gold/two
counted UI purchases, next quote600. Read-only resources exit0:303icons/318literal
paths, rendering pending: %TEMP%/enfos-model-check-2026-11-28-tome-purchase-route.log.
Final full check exits0 with zero failed checks and all180 registered Node test
files invoked (not engine/line coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-tome-purchase-route.log. Owned whitespace
check passes. All7 contributor-work and all5 actual-release artifact hashes match
their retained sentinels after the full run. Locale-source diff contains only9
Tome description aliases per language; all generated mirrors are synchronized.
No source/test changes follow the final full run.

**Acceptance.** IMPLEMENTED BUT NOT ENGINE-VERIFIED for source authority/gate.
Owner full restart6997/dedicated: inspect native visibility/search/quickbuy/
courier and real filter fields, all3 Tome rejection without debit/item creation,
ordinary Dota shop/recipes, pregame Economy buttons,500/550/600 independent-type
growth/Knowledge, two-client locale/row/reconnect and sound/VFX/VConsole. Native
Gold/stat/charge settlement is separate A095; physical Tools/legacy eligibility
is not certified. No Dota control, compiled map/release rebuild, remote push or
Workshop/live publication. Overall audit remains active.

## A095 — P2: required Tome charge/Gold outcomes are not settled before stat grants

**Source-positive evidence at A094/ab0f40c.** Refuse inventory
SpendCharge silently and cast twice:4STR granted, original one charge remains.
Separately refuse PlayerResource:SpendGold on the UI route: PurchaseTome returns
success, grants2STR and advances count while Gold remains10000. Empty stderr
plus two markers in %TEMP%/enfos-tome-required-outcomes-open-2026-11-28.log:
CONFIRMED_REPEATED_STATS_AFTER_REFUSED_TOME_CHARGE and
CONFIRMED_UNPAID_TOME_STATS_AFTER_REFUSED_GOLD_SPEND. These controlled native
fault adapters do not show valid native calls routinely rejecting in6997. A087
kept required errors visible without receipt recovery; A094 repairs a different
purchase-route gap.

**Required follow-up.** Trace native stat/charge/Gold observations, same-item/
player/type reentry, ownership/stack/selected actor/terminal lifetime and partial
acceptance. Preserve captured quote/actor/type, paid counts,49ordinary points and
normal/Knowledge growth. Never replay uncertain native debit/stat work from a
void/error result, infer success from return alone, grant again from an unspent
charge or compensate a different owner's funds. Reuse existing match-local
recovery/lifecycle where justified; hold uncertain outcomes with bounded pending
diagnostics. Add failure-before/after, unknown-read/reentry regressions and owner
native6997 gates. UI and physical inventory components below are implemented in
source; actual native transaction/ownership/stack acceptance remains pending.

### UI purchase component — source repair2026-11-28; inventory follow-up below

**Research / scope.** Re-read Economy UI/listener/PurchaseTome/count/init,
inventory callbacks, root0.25s update/publication/POST_GAME ordering, ordinary
Gold observer, stat mutation sites and existing recovery services. Only other
direct base-stat mutation outside these Tome paths is the existing hero ability
site; do not treat a late unrelated stat change as a Tome receipt. Current MCP
confirms SpendGold is void, GetBaseStrength/GetBaseAgility/GetBaseIntellect return
float, ModifyStrength adds base stat then recalculates bonuses; MCP identifies
Panel.enabled as Boolean for the pending UI controls. Fresh
[server API](https://docs.moddota.com/lua_server/) agrees. ModifyGold's numeric
return is not documented as a purchase receipt; do not switch currency semantics
or invent an engine transaction API. Installed6997/11278692 remains current.

Reference-only AGHANIM'S PATHFINDERS2208582400,
scripts/vscripts/items/item_tome_of_greater_knowledge.lua, complete1783characters:
it grants XP/presentation then SpendCharge(FrameTime()), with no captured
financial/stat acknowledgement. This does not solve our partial failures and is
not imported. No assets, hero skill bodies/KV/ranks, account storage or new
transaction manager introduced. Existing physical Tome consumption stays a
separate source repair, not certified by healthy UI purchases.

**Repair.** Retain one pendingTomePurchases record per validated native player
slot, across same-match Init. Reserve before quote/native reads; capture actor,
player service, counter-map/row identity, type, amount, count and exact cost.
Read a finite base stat before payment to establish readiness. Submit SpendGold
once; only an exact immediate balance decrement in that synchronous attempt
advances to stat_ready, even when the call throws after its effect. Missing or
mismatched observations remain debit_unknown; later value coincidences do not
promote them, and neither direct requests nor recovery resubmit the debit.

A known paid stat_ready record may retry only an unsubmitted additive stat step
when the exact original selected hero/readiness returns, during authorized play.
Capture fresh base stat, submit one Modify call and observe its immediate increase
with a small bounded native-float tolerance. Missing/incorrect outcomes become
stat_unknown, never replayed or acknowledged from later changes. A deleted
actor is not queried for a post-stat result. Only the observed grant advances
the captured paid count. Complete required local bookkeeping after the observed
grant even if its callback changed selection/life/end state; do not issue another
native grant. Keep receipt ownership through optional feedback and final row
delivery, release only the same record, and deduplicate a bounded512-character
diagnostic per phase. No speculative refund/reset or profile state.

Existing root tick retries bounded ready records after its POST_GAME guard.
RetryPublications remains data-only. Pause/end/death, selected-hero replacement,
different player service or count-map/row cannot redirect native work. Publish
tome_pending, disable new Tome requests and display localized pending text in
both UI roots; known healthy immediate completion publishes pending0. Four
locale sources and all generated mirrors include the new text. Snapshot
tomeSettlementVersion=tome-settlement-2026-11-28-1 from config data.

**Evidence / fixture review.** New36-case suite preloads exactab0f40c Economy
module only, without working-file swaps. One current config-metadata control
passes/35 fail: %TEMP%/enfos-tome-purchase-settlement-before-verified-2026-11-28.log.
Healthy cases additionally require the new pending0 field; their old-source
failure does not mean old healthy purchases failed. First25-case repair passes20;
one quote reentry case times out because the receipt was released before final
price publication. Keep ownership through delivery, including rejected prepare
and committed states; their published pending field is0. Four new boundary
fixtures also lacked whitespace before Lua end; fix those syntax adapters, not
production behavior. First corrected25 pass, then34 pass. Later additions verify
actual parent root recovery/POST_GAME handling and two client pending-state tests.

Final13 related suites pass213 cases:
%TEMP%/enfos-tome-purchase-settlement-related-final-2026-11-28.log. Cover all3
types/normal prices/49point preservation, native refusal/before/after exceptions,
unknown/bad reads, one-shot debit/stat submissions, unsubmitted-step recovery,
quote/debit/stat/sound/publication reentry, actor/count-map/player-service/Init
lifetime, pause/terminal/death, bounded retries, captured quote/amount and float
rounding. Old normal fixtures gain native base-stat getters, root stubs gain the
new recovery hook and the independent Lua fresh-economy fixture clears its new
pending map. Preserve existing numeric/price/transfer/lifecycle assertions and
all protected contributor hunks. No source-level inventory charge fix is implied.

Positive before/fixed source probes require empty stderr plus explicit markers:
%TEMP%/enfos-tome-purchase-settlement-positive-before-2026-11-28.log
(CONFIRMED_UNPAID_TOME_STATS_AFTER_REFUSED_GOLD_SPEND),
%TEMP%/enfos-tome-purchase-settlement-positive-fixed-2026-11-28.log
(MOCK_FIXED_UNCONFIRMED_TOME_DEBIT_NO_STAT_OR_REPLAY). The fixed probe retains
one unknown debit, no stat/count grant and no native resubmission after repeated
new requests/recovery. Read-only resources exit0,303icons/318literal paths;
rendering pending: %TEMP%/enfos-model-check-2026-11-28-tome-purchase-settlement.log.
Final full check exits0 with zero failed checks and all181 registered Node test
files invoked (not engine/line coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-tome-purchase-settlement.log. All7 contributor
WIP and all5 actual-release artifact hashes match their retained sentinels after
the full run. Owned whitespace check passes; source/test files are unchanged
after final checks. No release or compiled map artifacts are rebuilt.

**Limits / acceptance.** UI SOURCE_IMPLEMENTED / ENGINE_PENDING, not complete
A095 closure. Immediate value observations are not causal native receipts:
unrelated synchronous Gold/base-stat changes can make them inconclusive or
ambiguous. Exact synchronous native timing, callbacks and concurrent sources
must be established by owner6997 tests; no native atomicity/exactly-once claim.
Unknown outcomes remain held and visible rather than guessed/refunded/replayed.
Owner verifies500/550/600 and Knowledge prices, exact debit/base-stat timing,
partial/readiness/reconnect/death/end transitions, final count, pending label in
four languages/two clients, sounds/VFX/VConsole and dense-wave recovery cost.
No live debit/charge exploit is asserted from controlled fault adapters.
The subsequent component repairs physical charge/ownership source handling;
native acceptance and other currency operations remain OPEN. No Dota control,
release/map rebuild, remote push or Workshop publication;
the complete all-code goal remains active.

### Physical inventory component — source repair2026-11-28; ENGINE_PENDING

**Research / root cause.** All3 physical Tome callbacks still grant before
SpendCharge and do not require a positive charge, exact owned item, live selected
actor or a non-illusion. The A095 source-positive charge-refusal probe remains
reproducible independently of the now-repaired UI route. Read KV/classes,
Economy's shared receipt/stat/feedback path, player/item identity APIs, original
actor/charge tests, native shop route restriction and root recovery. Retain
existing+2 match-only stats, stack behavior and zero paid-price-count effect for
physical Tools/legacy items; no new paid purchase, loot or sharing channel.

Installed6997/11278692 remains current. Fresh MCP confirms zero-based
GetItemInSlot returns item/nil, GetPlayerOwnerID returns the unit's owner ID,
SpendCharge is void and RemoveItem deletes the exact passed inventory item.
Fresh [item KV](https://moddota.com/abilities/item-keyvalues) and
[server API](https://docs.moddota.com/lua_server/) confirm nonpermanent charged
item/identity conventions, not exception/deletion timing. Existing reference-only
PATHFINDERS2208582400 greater-knowledge Tome (1783characters, re-read for the shared
UI component) spends a charge after XP/effects with FrameTime delay; it does not
provide failure-safe stat/charge settlement. Preserve the existing no-argument
SpendCharge call; MCP's optional delay signature and online dump differ. No
guessed new ABI, external code/assets or hero skill/classification changes.

**Repair.** Thin item callbacks delegate to the existing Economy receipt.
Validate the exact expected live item name/type in main inventory0..5, real/
non-illusion/live selected player hero, bounded native owner ID, finite positive
bonus/base stat and positive integral charges. Reserve both the existing player
slot and an exact-item index before native consumption. One ephemeral synchronous
token protects item preparation before actor lookup and always releases. Keep
both maps across same-match Init; there is at most one indexed item per retained
player record, not an unbounded summon/item scan or new manager/timer.

Submit SpendCharge once. A live exact item with one observed charge decrement,
or observed deletion of a previously single-charge item, admits the captured
actor's shared stat_ready step. Unknown outcomes remain charge_unknown, never
resubmitted/promoted from later matching values. Unexpected multi-charge-stack
deletion is not proof one charge was consumed. An item detached after a known
decrement retains the original actor's redeemed charge; this does not authorize
deleting it from another holder. Existing stat uncertainty/reentry/actor/end
rules apply. Physical grants do not advance paid price counts or spend Gold.

After the known stat grant, cleanup_ready can only finish the original empty
shell: retire an observed deleted handle, preserve a positive/newly replenished
stack, or remove that exact live zero-charge item if still owned/in main slots
by the captured valid actor during authorized play. The root's existing bounded
recovery retries this idempotent cleanup, never the consumed charge, stat or
feedback. Unknown/moved ownership blocks deletion. Clear only matching player/
item records; a shared finalization helper preserves receipt ownership through
publication for both routes. Reuse the pending UI/localized message. Snapshot
tomeItemSettlementVersion=tome-item-settlement-2026-11-28-1.

**Before / review evidence.** New42-case suite preloads exacta3ab175 item/Economy
modules without working-file swaps. Five controls/37 failures:
%TEMP%/enfos-tome-inventory-settlement-before-final-2026-11-28.log. Controls are
three healthy stacks, existing non-hero rejection and current config metadata.
Earlier35-case historical run four/31;41-case run five/36. Initial repair plus
UI suite passes71; expanded14 related suites pass255. A further review case
demonstrates over-restriction of a consumed item detached before deletion:
%TEMP%/enfos-tome-inventory-detached-review-before-2026-11-28.log. Honor the known
decrement for its original captured actor; require current ownership only before
empty-shell deletion. The new detached-item regression then passes.

Final14 related suites pass256 cases:
%TEMP%/enfos-tome-inventory-settlement-related-final-2026-11-28.log. New42 cover
all3 stacks and prices/49point preservation; invalid charge/type/main-slot/actor;
native refusal/exception/unknown/auto-deletion; no stale deleted-handle reads;
stat uncertainty; empty cleanup/retry/moved owner/new charges; player/item locks,
query/charge reentry, Init, selection/end and detached-before-delete handling.
Feedback's healthy adapter gains native identity/inventory APIs. Replace its
old unsafe stat-before-failed-charge expectation with two explicit consumed-
resource/stat-unknown and unconsumed-resource/no-stat/no-replay tests. This is a
contract correction, not a removed numeric/price/lifecycle assertion.

Positive before/fixed probes require empty stderr plus their markers:
%TEMP%/enfos-tome-inventory-settlement-positive-before-2026-11-28.log
(CONFIRMED_REPEATED_STATS_AFTER_REFUSED_TOME_CHARGE),
%TEMP%/enfos-tome-inventory-settlement-positive-fixed-2026-11-28.log
(MOCK_FIXED_TOME_CHARGE_NO_STAT_OR_REPLAY). The fixed probe observes one refused
charge submission, zero stat calls/grants, held ownership and no repeat after
recovery/new casts. Read-only resources exit0:303icons/318literal paths; rendering
pending: %TEMP%/enfos-model-check-2026-11-28-tome-inventory-settlement.log.
Final full check exits0 with zero failed checks and all182 registered Node test
files invoked (not engine/line coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-tome-inventory-settlement.log. Owned whitespace
check passes. All7 contributor WIP and all5 actual-release artifact hashes match
their retained sentinels after final checks. No source/test changes follow the
full run; no real release/map artifacts are rebuilt.

**Acceptance.** SOURCE_IMPLEMENTED / ENGINE_PENDING for both A095 components.
Actual6997 causality/charge/deletion/caster/stack timing, native delayed removal,
multiple clients, real main-slot/drop/transfer/illusion/clone rules, reconnect/
death/terminal callbacks, base-stat/price/points, pending UI, VFX/SFX/VConsole and
dense-wave recovery cost still require owner evidence. These observations are
not native atomicity/exactly-once proof or a live-exploit report. Unknown states
remain held. Other currency/native item integrations and the full audit remain
open. No Dota control, map/release rebuild, remote push or Workshop publication.

## A096 — P2: optional observers can split a pure Lumber transfer

**Scope / cause.** Follow the real registered enfos_transfer_lumber event through
Validation, Economy.TransferLumber, ModifyLumber, logging, snapshot construction,
NetTable delivery and the root's existing RetryPublications. The old sender
ModifyLumber commits first, then logs/builds its row before recipient credit.
A thrown Info or exchange-price builder therefore strands the sender debit.
A054 protects transport only; A095's whole-builder wrapper protects only Tomes.
Warning failures can additionally escape before a failed row is marked pending,
and one broken builder can abort the recovery loop before its peers. Reentry
while publishing exposes a half-completed pair. This is isolated source/mock
evidence, not proof of an observed exploit or native engine exception.

**Research / provenance.** Read current economy, validation, Boon price refresh,
registered events, mirrored economy UI and architecture/QA/design/reference
rules. MCP confirms GetConnectionState(PlayerID):DOTAConnectionState_t and the
native Gold signatures listed in A097 below. Re-opened current
[ModDota server API](https://docs.moddota.com/lua_server/) on2026-11-28. Local
CUSTOM HERO CLASH2141071809 search for transfer_gold finds no match; bounded
ModifyGold results point at ai_core.lua126 and modifier_auto_attack.lua665,
whose snippets spend native Gold around item/upgrade behavior rather than
provide a two-player custom-Lumber ledger protocol. They supply no native
settlement guarantee. REFERENCE_ONLY; no external code/data/assets imported.
No hero skill, modifier, resource, precache, KV or class changes are needed.

**Repair.** Keep the existing Economy service and amounts. Reserve both bounded
participant slots before external permission queries. Require current match
permission, valid native IDs, same team and connected sender; preserve offline
recipient eligibility. Capture service/ledger/guard identities and recheck them
after queries. Read both latest totals/protected subsets immediately before the
pure assignment, validate finite nonnegative integral balances/provenance and
exactly representable deltas, and assign debit/credit together without callbacks
between them. Protected bonus subsets stay with their owners. No tax, speculative
refund, normal-item change or persistent lock. Same-match Init retains the guard;
all exits release the matching slots; unrelated pairs can proceed. This guards
synchronous reentry only, not duplicate completed network requests.

Only after both totals commit, publish both rows and attempt the aggregate
transfer log under protection. Lift the existing whole Tome publication wrapper
into the shared helper and reuse it for ModifyLumber, SyncAllNetTables and bounded
RetryPublications. Catch query/build failures as well as transport, mark pending
before optional diagnostics, isolate peer retries and never replay a financial
request. Protect ModifyLumber Info logging. Tome calls keep the same wrapper
contract. No new manager/timer/backend or client-visible string; existing EN/TR/
RU/zh-CN and the approved Ascended-only bonus rule remain unchanged. Snapshot
lumberTransferVersion=lumber-transfer-settlement-2026-11-28-1.

**Reproduction / verification.** New50-case
tools/tests/lumber_transfer_settlement.test.mjs preloads exact860dccc Economy
in memory, never swaps working source. Final historical run yields nine healthy
controls,40 failures and one explicitly skipped new-version metadata check:
%TEMP%/enfos-lumber-transfer-before-final-2026-11-28.log. An initial32-case run
gave six/26; a test that moved a terminal game back to active was corrected to
separate irreversible closure from temporary pause, not used as defect evidence.
Expand malformed ledger/provenance and precision cases, fund the third-party
reentry sender so that assertion is meaningful, and add Init/unrelated-pair and
metadata controls. No failing expectation is weakened into an unsafe success.

Final13 related suites pass243 cases, including all50 new tests:
%TEMP%/enfos-lumber-transfer-related-final-2026-11-28.log. Cases cover observer
ordering, optional faults, peer recovery, direct/event paths, synchronous
reentry, permission failure/context/lifecycle, current-ledger arithmetic,
protected provenance and eligibility. Read-only resource verification exits0:
303icons/318literal paths, actual rendering pending:
%TEMP%/enfos-model-check-2026-11-28-lumber-transfer-settlement.log.

Final full check exits0, zero failed checks and all183 registered Node test files
invoked (invocation coverage, not engine/line coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-lumber-transfer-settlement.log. Owned
whitespace checks pass; all7 contributor WIP and all5 actual-release artifact
hashes match their retained sentinels. No source/test changes follow this full
run, and no real release/map artifact is rebuilt.

**Acceptance.** SOURCE_IMPLEMENTED / ENGINE_PENDING. Actual6997 two-client transfers,
disconnected recipient/reconnect row convergence, logging/VConsole behavior,
real callback timing and dense-wave update cost require owner evidence. This
unit does not settle native Gold outcomes, other external SyncNetTable callers,
network payload/rate limits or the comprehensive audit. No Dota control, map or
release rebuild, remote push or publication.

## A097 — P2: native currency outcomes are assumed before paired settlement

**Source-positive reproduction.** Atf803a7f the actual Economy returns
success and grants10 Lumber after a synthetic SpendGold call leaves1000 Gold
unchanged. A same-team Gold transfer likewise credits recipient100 while the
sender's refused debit changes nothing. In the reverse conversion, a synthetic
ModifyGold that makes no change still consumes10 ordinary Lumber and reports
success. Probe requires empty stderr, exit0 and all three markers in
%TEMP%/enfos-native-currency-unsettled-probe-2026-11-28.log:
SOURCE_PROBE_UNPAID_GOLD_TO_LUMBER, SOURCE_PROBE_UNPAID_GOLD_TRANSFER,
SOURCE_PROBE_UNCREDITED_LUMBER_TO_GOLD. No engine refusal or live exploit has
been established. These fault adapters expose missing source acknowledgement;
they do not prove undocumented native refusal behavior.

**Original cause.** ConvertGoldToLumber, ConvertLumberToGold and TransferGold
chain native calls with no captured receipt, immediate observation or
phase-specific ownership. Optional logging/query callbacks can also interfere.
MCP freshly confirms SpendGold(PlayerID,int,reason):nil,
ModifyGold(PlayerID,int,bool,reason):int, GetGold(PlayerID):int. Neither a nil
SpendGold return nor ModifyGold's unspecified integer is a documented causal
transaction acknowledgement. Scoreboard's GoldFilter is an observer, not a
settlement authority. Preserve named reasons,100/90 rates, captured Boon bonus,
Ascended-only provenance and connected-sender/offline-recipient policy.

**Repair / ownership.** Keep the existing Economy service and root thinker.
Retain one bounded pendingCurrencyOperations record per initiating match slot
across same-match Init; capture request/rounded cost, credit/protected bonus,
team, player service, ledger-map identities and named native reasons. Reserve
currencyInFlight for payer/optional gift recipient before any permission/price/
balance callbacks. Prevent relevant currency/Tome/Lumber reentry through final
publication/logging, release matching synchronous slots on every exit, and do
not persist a gift recipient's guard. An idle unknown recipient receipt may
receive a gift; its busy native observer cannot. The connected-sender policy
applies until initial debit; finishing a paid captured gift does not require
that sender to reconnect. Original team context must be valid before credit.

**Submission / recovery.** Submit SpendGold once, immediately observe its exact
balance decrement and then permit the paired step. Submit additive ModifyGold
once, immediately observe the exact increment, and ignore its undocumented
integer as an acknowledgement. Refusal, exception or a partial/missing/mismatched
observation stays debit_unknown/credit_unknown. No retry of submitted uncertain
native effects, later balance-coincidence inference, fabricated success or
speculative refund. These observations are not causal engine receipts.

Gold-to-Lumber reuses the existing idempotent pure Lumber receipt to credit both
ordinary and restricted subsets together at the captured bonus, including when
current Boons change. Reverse conversion reserves only ordinary Lumber before
credit. Known paid lumber_ready/credit_ready records resume only the safe
unsubmitted step in the existing root0.25s update, after POST_GAME retirement
and under pause/end/ID/context checks. Recheck native function readiness after
final balance queries, before marking an attempt unknown. Validate native signed-
int arguments, Gold/headroom and both Lua ledger components before payment;
no change to100/90 rates, request-funds rounding, bonus policy or normal shop.
Snapshot currencySettlementVersion=currency-settlement-2026-11-28-1.

**HUD / integration.** Publish currency_pending to both mirrored economy HUDs.
Disable conversion, preset/custom Gold transfer and Tome requests while pending
currency/Tome state applies; add the currency-specific explanation in EN/TR/RU/
zh-CN and all12 generated mirrors. Rebuilt teammate rows inherit pending state
without losing custom drafts; latest state enables controls again. Ordinary
Lumber transfers remain available after an uncertain native attempt (not during
its synchronous observer). Inventory Tools/legacy Tome consumption also respects
currency ownership. No new asset, hero ability, modifier, precache, progression,
manager, timer, backend, manual reset or completed-network-request deduplication.

**Research.** Fresh MCP SpendGold and ModifyGold signatures agree with the
[ModDota server API](https://docs.moddota.com/lua_server/) re-opened2026-11-28.
Re-read local CHC2141071809 ai_core.lua (bounded2400 of5494 characters); the
fragment is AI/event/bot initialization, not a payment acknowledgement protocol.
Its earlier bounded payment snippets provide no failure-safe native receipt.
REFERENCE_ONLY, no external code/data/assets imported. Only existing native
payment/query APIs and installed enum symbols are used.

**Before / after.** New97-case tools/tests/currency_settlement.test.mjs preloads
exactf803a7f Economy in memory with no working-file swap. Final historical run:
13 controls/83 failed assertions/one intentionally skipped new metadata test:
%TEMP%/enfos-currency-settlement-before-final-2026-11-28.log. First57-case run:
eight/48/one skipped. Healthy old-source controls deliberately retain their old
return/balance contract rather than fail solely on a new pending0 field.
Four extra review cases fail against the first repair (0/4):
%TEMP%/enfos-currency-settlement-review-before-2026-11-28.log. They reveal method
loss in the final read, sender disconnect during preflight and ownership loss
in the final lifecycle query. Recheck method/connection at submission and pure
ownership after validation; do not turn known-unsubmitted work into permanent
unknown state. Root-test class/Vector adapters supply native fixture globals.
Existing initialization and shared Lua fixtures gain missing AbilityCost7 and
SharedGold18 constants; no amount/count/price assertion is removed or weakened.
The four normal root stubs gain the bounded recovery hook. Independent fresh
Lua fixtures reset their test receipt maps; production Init never resets them.

Final16 related suites pass394 cases, including97 new currency and two new
mirrored HUD tests: %TEMP%/enfos-currency-settlement-related-final-2026-11-28.log.
This covers normal rates/protected subsets, refused/after-error/partial/unknown
outcomes, one-shot attempts, safe recovery, current/retained contexts, currency/
Tome/Lumber fences, idle recipient freedom, lifecycle, typed native boundaries,
actual root recovery/retirement and UI request/roster/pending/localization.

**Offline native UI compilation.** MCP dry-run's recursive wildcard command is
not executed. Verify both existing Steam addon junctions resolve exactly to the
workspace content/game, then invoke installed resourcecompiler only for changed
economy.js/economy.xml. Each exits0:1compiled/0failed/0skipped. Logs:
%TEMP%/enfos-currency-panorama-scripts-custom_game-economy-js-2026-11-28.log,
%TEMP%/enfos-currency-panorama-layout-custom_game-economy-xml-2026-11-28.log.
Compiler shutdown still reports Leaked KeyValues blocks164, as previously
recorded; it is not a gameplay/VConsole acceptance result. No map/package build.
Compiled JS SHA256 ebee7fa6cffcbc3acffc8b9769d957317ab77fd643f4a565c65d27b521aaf03b;
compiled layout SHA2565bb85f994caed270e078e6be6677526092bfcdb69022b2050cac84ca946c27ba.
Read-only resources exit0:303icons/318literal runtime paths:
%TEMP%/enfos-model-check-2026-11-28-currency-settlement.log; rendering pending.

The first full run invokes all184 Node files but fails the separate shared
audit Lua scenario: tests/audit_regressions.lua did not define documented
PurchaseConsumable3, and the new production validation correctly refuses a nil
native reason. Supply the fixture constant; preserve its reliable50/unreliable950
payment and10-Lumber assertion. The isolated suite then passes23 cases with empty
stderr and its explicit audit marker:
%TEMP%/enfos-currency-settlement-shared-audit-2026-11-28.log. An initial wrapper
looked for an incorrectly capitalized marker despite the23 passes; correct the
wrapper and verify again, not the production assertion. First full log:
%TEMP%/enfos-all-code-audit-2026-11-28-currency-settlement.log. A final full run is
required after this fixture correction.

The final full run exits0, zero failed checks and all184 registered Node test
files invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-currency-settlement-final.log. Owned diff/
whitespace review passes. All7 contributor WIP and all5 actual-release artifact
hashes match their retained sentinels after verification. No source/test edits
follow the final full run; only this evidence record is finalized.

**Acceptance.** SOURCE_IMPLEMENTED / ENGINE_PENDING. Owner6997 native cap/synchronous causality/filters,
multiple clients/dedicated server, actual pending UI/focus/reconnect, terminal
callbacks, VConsole and dense-wave recovery cost remain PENDING. Unknown native
records deliberately stay held; no exactly-once or atomic native transaction
claim. Other native item/reward integrations, direct publication callers, payload/
rate-limit boundaries and whole-addon VM lifetime still need review. No Dota
control, real release/map rebuild, remote push or Workshop publication.

## A098 — P2: Ascended sale Gold completion trusts API return and unguarded preparation

**Cause / trace.** Follow both custom sale routes into Sellback, its quote/receipt,
one native removal, RecoverPendingSale, Economy's pure Lumber refund and native
Gold request, diagnostics, root recovery and scoreboard reason filtering. At
cc0762a, a native ModifyGold adapter that makes no change but returns the requested
integer is marked goldCallReturned=true: sale completes as paid, with item gone
and Gold absent. A partial credit similarly reports full success. Conversely,
an accepted-then-thrown credit is always called uncertain even when its exact
immediate balance is observable. A085's journal prevents replay/removal loss but
its API-return bit is not a payment acknowledgement. Current Rewards has a
related unresolved boundary, separately documented in A099 below.

Preparation also has no reservation until after identity/price/refund queries.
Those callbacks can reenter a sale before its receipt exists. A quote can change
the owned item or service after its early ownership check and before native
removal. A098 therefore treats preparation/context and Gold observation as one
sale acceptance boundary; no catalog or hero mechanic redesign is involved.

**Research.** Installed steam.inf freshly reports Client/Server6997,
SourceRevision11278692. Fresh MCP confirms ModifyGold(PlayerID,int,bool,reason):int
and GetGold(PlayerID):int. Current
[primary server API](https://docs.moddota.com/lua_server/) rechecked2026-11-28
lists the same native payment/query boundary, not a causal transaction receipt.
Reference-only Roshan Defense Reborn2468947502 bounded ModifyGold search finds
Puck talent21/rune_bounty20 wrappers using ModifyGoldFiltered. These payment
snippets supply no exact-item sale journal or native outcome acknowledgement.
No external code/assets/data imported, no guessed new native API. Read current
architecture, QA, lifecycle/research/reference policy, sale/currency/reward code,
real entrypoints and existing regressions before changes. No ability/KV/VFX/SFX/
precache change or hero classification/dossier modification is required.

**Repair / preparation.** The existing Shop reserves a preparingSales slot and
exact item before any native validation/identity/quote callback. Validate bounded
native ID shape first. Capture original player service/economy, named native
reason and preparation/journal map identity. Recheck selected hero, live exact
item name and current owned slot after the captured quote; recheck permission
and context before removal. Missing reason or preparation failure rejects before
consumption and releases the token. Same-match Init cannot erase it. Preserve
required post-submission errors after cleanup, including A085's retry-clock
visibility. Existing pendingSales still owns deletion/recovery; it is not replaced.

**Repair / credits.** Capture players/goldReason in the sale receipt. Retain the
existing idempotent total/restricted Lumber refund and90%/Merchant95% quotes.
Use Economy.AcquireGoldObservation to reserve the same bounded currencyInFlight
slot used by currency/Tome/Lumber fences, before pre-credit Gold reads. This is
a small shared service API over the existing fence, not a new manager/financial
ledger/timer. Validate native integer balance/headroom, lifecycle/ID/captured
player/receipt/guard context and native function after the read. Unready known-
unsubmitted Gold stays eligible for the existing paced sale recovery; another
active observer defers Gold without losing/doubling the independent Lumber refund.
Unknown outgoing currency or an idle unknown Tome does not permanently block
an incoming sale refund.

Reserve goldAttempted immediately before one ModifyGold call. Only this attempt's
exact immediate observed Gold increase sets goldConfirmed. A throwing call may
be confirmed by that immediate observation; API success/return integer alone
never confirms a refused, partial, malformed or unreadable result. Never replay
submitted uncertainty or infer confirmation from a later matching balance.
goldCallReturned remains literal diagnostic metadata. Preserve the prior policy
of retiring the journal once Gold was attempted and Lumber credited, as committed
or uncertain; historical bounded failures/receipt flags retain uncertainty, not
a blind payout queue or permanent seller freeze. Legacy receipts with missing
captured player context remain unsubmitted, not silently migrated to paid.

Release only matching captured observation map/token on every exit, even a
required clock failure. Permission is rechecked before immediate post-deletion
credits and before Gold submission: pause/end during removal freezes outstanding
work; pause may resume, authoritative end cannot. Successful observed native
effects may finish bookkeeping without a second mutation. Preserve original
return amounts, stable IDs, shop catalog31/launch30, bonus provenance, ordinary
shop,56 heroes, levels/points and all product constants. Snapshot
ascendedGoldSettlementVersion=ascended-gold-settlement-2026-11-28-1. No visible
string, UI, asset, profile/backend or map/release change.

**Before / review.** New42-case tools/tests/ascended_gold_settlement.test.mjs
preloads exactcc0762a Shop/Economy in memory, never swaps working files. Final
baseline: three controls/38 failures/one intentionally skipped metadata case:
%TEMP%/enfos-ascended-gold-before-final-2026-11-28.log. Initial36-case baseline:
three/32/one skipped. Controls are the existing before-effect exception, idle
unknown-outgoing and terminal-recovery behavior. The new healthy test also
asserts goldConfirmed; its old-source failure does not mean normal sales
previously failed. The review moving-item case
fails against the first repair, before the final current-ownership check:
%TEMP%/enfos-ascended-gold-ownership-review-before-2026-11-28.log.

The initial combined73-case run passes70, with three old expectations assuming
every throwing Gold call is unobservable. Keep37 sale-suite cases: split its
known accepted-then-thrown effect into immediate-confirmation assertions; the
two actual uncertainty cases explicitly make the post-credit balance unreadable.
Preserve their amounts/provenance/non-replay/aggregate assertions. Keep all4762
funding-split/rate combinations and465 item/slot/deferred-deletion combinations.
One new pause fixture initially concatenates true/end without whitespace; fix
the fixture syntax, not production, and exclude that failed parse as defect proof.

Final17 related suites pass469 cases, including all42 new tests:
%TEMP%/enfos-ascended-gold-related-final-2026-11-28.log. Cover direct/event paths,
ordinary/protected/refund arithmetic, partial/refused/throwing/unknown credit,
readiness/typed/headroom/service identity, no late promotion or replay, shared
observer fences, independent recovery, prepare/query reentry/Init/context/item
ownership, required clock cleanup, optional delivery/logging and lifecycle.
Read-only resource validation exits0,303icons/318literal paths:
%TEMP%/enfos-model-check-2026-11-28-ascended-gold-settlement.log; rendering pending.

Final full check exits0, zero failed checks and all185 registered Node test files
invoked (invocation inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-ascended-gold-settlement.log. Owned diff/
whitespace review passes. All7 contributor WIP and all5 actual-release artifact
hashes match their retained sentinels after final verification. No source/test
edits follow the full run; no generated map/UI or real release artifact changes.

**Acceptance.** SOURCE_IMPLEMENTED / ENGINE_PENDING. Actual6997 native payment caps/filter/timing/
causality, deletion/owner transitions, dedicated/two-client/reconnect behavior,
live status/Gold HUD/VConsole and recovery cost remain owner PENDING. Exact
immediate balance observations are not causal native receipts or exactly-once
proof against unrelated native changes. Reward credits, legacy records and other
item/PvE acceptance stay open. No Dota control, compilation, real map/package
rebuild, remote push or Workshop publication.

## A099 — P2: reward Gold consumes carry and reports success without acknowledgement

**Source-positive evidence.** Actual waves/rewards FlushGold with17.25 carry
invokes a synthetic native ModifyGold that returns17 without changing1000 Gold.
It returns true, reduces carry to0.25 and records no failure/uncertainty. A second
flush returns true with no remaining whole payout or receipt. Require empty
stderr, exit0 and both markers in
%TEMP%/enfos-reward-gold-observation-open-2026-11-28.log:
SOURCE_PROBE_UNOBSERVED_REWARD_GOLD_MARKED_SUCCESS,
SOURCE_PROBE_NO_RETAINED_REWARD_CREDIT_OR_UNCERTAINTY. This proves the source
acknowledgement gap under explicit fault injection, not an observed native
refusal/exploit. A065/A066 repair exceptions/lifetime, not this outcome boundary.

**Original required work.** Preserve fractional carry, current participant/killer/
Prosperity policy, independent XP/Gold and all-recipient Boss/death cleanup. Keep
known-unsubmitted Gold eligible for bounded existing recovery; reserve submitted
attempts and never replay partial/unknown effects or infer success from a later
balance. Inspect existing shared observer fence, GoldFilter/native reason/cap
semantics, reentrant carry updates and Init/service/map context before repair.
Record truthful attempted/observed/unknown outcomes without inventing debt or
backend/progression. XP acknowledgement/cap semantics need a separate evidence-
led review, not an assumed exact-XP delta at level50. The repair/evidence below
addresses Gold; XP and whole-code acceptance remain separate.

**Research / trace.** Fresh steam.inf still reports6997/11278692. MCP freshly
confirms GetGold(PlayerID):int, ModifyGold(PlayerID,int,bool,reason):int and
EDOTA_ModifyGold_Reason CreepKill13. Re-opened the
[primary server API](https://docs.moddota.com/lua_server/)2026-11-28; its integer
return is not specified as a causal receipt. Reference-only Roshan Defense
Reborn2468947502 bounded ModifyGoldFiltered search again identifies Puck talent21
and rune_bounty20 calls, not a guarded award/acknowledgement protocol. No external
code/data/assets imported. Trace actual Wave OnEntityKilled/OnKill, cohort/killer
membership, carry/Init, Economy observer fences, scoreboard observer filter,
root recovery and all relevant tests. GoldFilter observes native events and
does not prove a requested balance was committed. No hero/KV/modifier/precache/
VFX/SFX change or guessed new native API is needed.

**Repair.** Reserve the existing Gold latch before external lifecycle/readiness
queries. Capture player service and carry/latch maps; acquire the existing shared
Economy Gold observer token/map. Validate native ID, required query/mutation/
reason readiness and finite signed-int balance/headroom. After the balance/
authoritative-end/context queries, read the latest fractional carry under both
fences, so new query-callback earnings are included once instead of overwritten.
Reserve the whole amount immediately before one ModifyGold attempt. Only its
exact immediate observed increase confirms that attempt, including an accepted-
then-thrown call. A partial/refused/unknown/malformed outcome is recorded as
unconfirmed, never replayed/refunded or inferred from a later matching balance.

Unsubmitted whole carry remains eligible for the existing root retry without a
selected hero. Subsequent new earnings remain separate from uncertain amounts;
independent XP, all teammates and mandatory Boss vote/Lumber/death cleanup still
proceed. Preserve old fractional epsilon, including its tiny negative residue,
authored shares, killer20%, Prosperity, native reasons/XP arguments and live-
paused reward policy. Direct player trades have different pause gates.

Retain at most one latest goldOutcomes row per bounded match slot, across Init,
with amount/outcome/call-return/at-most512-character reason. Historical aggregate
creditFailures remains separate and is not debt or a payout queue. A true idle
flush means no currently unsubmitted whole carry; it does not declare historical
unknown attempts paid. Isolate the optional latest-row write from required
aggregate uncertainty recording. Move diagnostic string conversion inside its
protected log call, covering shared Gold/XP diagnostics without changing XP
settlement. Release matching original latch/observer map slots on every exit.
Bound root whole-Gold retries to0..23 rather than arbitrary carry keys. No new
manager/timer/connection hook, UI/string, backend/profile or progression reward.
Snapshot waveRewardGoldSettlementVersion=wave-reward-gold-settlement-2026-11-28-1;
Gold failure logs use that version, while XP retains its existing delivery version.

**Source before / review.** New53-case tools/tests/reward_gold_settlement.test.mjs
loads exactf21a9f5 Rewards in memory, without swapping working source. Final
historical run: six controls/46 failures/one skipped new-version metadata case:
%TEMP%/enfos-reward-gold-before-final-2026-11-28.log. Initial49-case baseline:
six/42/one skipped. The healthy case also requires the new outcome field; its
historical failure alone does not imply normal Gold previously failed. The
review optional-evidence failure exposes the first repair grouping its new
row write and aggregate recording under one protection; the latter must survive
the former's exception. Failing review log:
%TEMP%/enfos-reward-gold-optional-evidence-review-before-2026-11-28.log.

First related285-case run gives261 passes/24 failures: old Boss/reconnect/
ownership/death/Init fixtures omitted the now-required native Gold readback.
Provide GetGold from their actual tracked balances, preserving every original
Gold/XP amount, membership, counter, fractional carry, reentry and cleanup
assertion. Gold's accepted-then-thrown Boss case is confirmed only by its exact
immediate observation and records no false uncertainty; XP's exception handling
remains unchanged. The persistent unknown Gold Init fixture now explicitly fails
its post-credit balance read. Shared Lua's reward spy gains matching Gold readback
and the documented CreepKill13 instead of the old test-only1. No production
fallback accepts missing APIs or fabricates a balance. Corrected related12 suites
pass289 cases, including all53 new checks:
%TEMP%/enfos-reward-gold-related-final-2026-11-28.log.

Cover native refusal/partial/before/after/unprintable/read errors; no late
promotion or replay; typed/headroom/preflight readiness; observer contention;
new earnings/XP during query/effect; fresh/mid-call Init and map/player/context
changes; authoritative end during prepare/effect; preserved pause/rounding policy;
optional evidence failure, diagnostic failure, latest evidence bounded after1000
fractional awards, and actual root retry without a hero. Existing integration
tests retain Boss vote/Lumber/death cleanup, selected/deleted/offline membership
and20% attribution. Read-only resources exit0:303icons/318literal paths:
%TEMP%/enfos-model-check-2026-11-28-reward-gold-settlement.log; rendering pending.

**Full / acceptance.** SOURCE_IMPLEMENTED / ENGINE_PENDING. First full run also
finds missing healthy GetGold adapters in wave_initialization and player_owner;
it invokes all186 Node files and exits with two failed groups:
%TEMP%/enfos-all-code-audit-2026-11-28-reward-gold-settlement.log. Add matching
balance getters to those fixtures, then the missing CreepKill13 native reason
in wave_initialization. Their numeric/registration/ownership assertions remain
intact. Final14 focused suites pass317 cases:
%TEMP%/enfos-reward-gold-related-final-verified-2026-11-28.log. Final full
run exits0, zero failed checks and all186 registered Node test files invoked:
%TEMP%/enfos-all-code-audit-2026-11-28-reward-gold-settlement-final.log. This is
invocation inventory, not line/engine coverage. Owned diff/whitespace review
passes; all7 contributor WIP and all5 actual-release artifact hashes match their
sentinels after final verification. No source/test edits follow the final full
run; only evidence records are finalized. Owner6997 actual cap/filter/
synchronous causality, dedicated/multiple-client/reconnect behavior, telemetry/
Gold HUD/VConsole and dense-wave cost remain PENDING. Immediate values are not
causal native receipts or exactly-once proof against unrelated native changes.
XP/world-context/whole-addon lifetime and other systems remain separate review
work. No Dota control, UI compile, real map/release rebuild, remote push or upload.

## A100 — P2: XP lookup can cross the authoritative result boundary

**Source-positive evidence.** Actual FlushXP starts with17.25 pending XP while
the native phase remains10. A synthetic selected-hero lookup calls EndMatch,
then returns the original non-null hero. FlushXP still invokes AddExperience17
after Boons.finished=true, reduces carry to0.25 and returns true. Require empty
stderr, exit0 and SOURCE_PROBE_XP_LOOKUP_END_BYPASSES_TERMINAL_GATE in
%TEMP%/enfos-reward-xp-terminal-lookup-open-2026-11-28.log. This is an injected
lookup ordering proof, not an observed live engine sequence or a claim about
XP acknowledgement at level50.

**Required continuation.** Inspect actual AddExperience/selected-hero/current-XP
contracts, call graph, actor/data/Init/reentry and authoritative/native end
ordering. Capture/fence the required owner context and revalidate after lookup
before reserving/submitting XP. Preserve pending amounts if not submitted;
never blindly replay an uncertain native mutation. Keep healthy fractional/new
carry, independent Gold, selected/dead/offline policy, XP arguments and match-
only level50/49ordinary points. Do not infer an exact native XP delta at the
maximum level or redesign progression. The source repair below addresses this
admission boundary; A099 alone does not certify XP.

**Initial API discovery for the follow-up.** Fresh MCP lists
AddExperience(xp:float,reason,applyBotDifficultyScaling:bool,incrementTotal:bool,
cloneCount:int):bool and GetCurrentXP():int. The project currently calls the
established four explicit arguments after self. Inspect current base/examples/
primary docs and default-argument compatibility before changing that call;
do not guess a cloneCount literal or treat a Boolean return as XP settlement
proof. This discovery does not establish a runtime ABI failure or authorize a
progression change.

**Research / compatibility.** Fresh steam.inf remains6997/11278692. MCP freshly
lists AddExperience(float,reason,bool,bool,cloneCount:int):bool,
GetSelectedHeroEntity(PlayerID):hero|nil and EDOTA_ModifyXP_Reason:
HeroKill1/CreepKill2. The current
[primary server API](https://docs.moddota.com/lua_server/) line2272 lists the
four explicit XP arguments used throughout the project and a Boolean return.
Reference-only Roshan Defense Reborn2468947502 bounded AddExperience search
finds four-argument calls at override/cdota_playerresource.lua280,
libraries/utility.lua313 and libraries/quests.lua732. No external code/data/
assets imported. Base VPK search hero_demo.lua finds no match, not a native ABI
proof. Preserve the established call without inventing cloneCount/defaults;
neither a bool nor GetCurrentXP at the maximum level certifies payment. Actual
native ABI/default/clone/cap behavior remains owner PENDING.

Trace actual Rewards Credit/FlushXP, selected/dead/offline membership, shared
Gold independence, reentry/Init, root delayed recovery and native reasons. Inspect
match_levels and Tools Prepare consumers: no XP curve/starting level/skill point
code is changed. Read research/architecture/QA/reference policies contextually;
no hero skill, modifier, precache, KV, VFX/SFX or dossier change is involved.

**Repair.** Capture player service and XP carry/latch maps, taking the existing
per-slot latch before external lifecycle/readiness queries. Require native player
validity, a selected live native handle with explicit IsNull=false and callable
AddExperience, and a valid captured named XP reason. Reconfirm authoritative
selection after hero validity queries; recheck player validity and authoritative/
native end/context before the callback-free carry reservation. Late end, actor/
service/map replacement, deletion or lost method leaves whole XP unsubmitted.
Fresh eligible selection may receive that player's still-pending carry; no debt
or permanent old-hero lock is introduced.

Read latest carry after callbacks under the same latch. Reuse the unchanged
finite/epsilon helper for Gold and XP (rename to wholeRewardAmount), retaining
small negative rounding residuals and new lookup-callback earnings. Validate the
native XP float range separately from Gold's signed-int range. Capture the native
method and submit once with the same four explicit arguments: captured amount,
native CreepKill reason,false,true. Preserve normal call-return handling and
uncertain-exception non-replay; this unit does not pretend a false bool proves
failure at level50 or introduce XP delta settlement. Protect lookup/native
diagnostics and release only matching original latches on all paths. No new
manager/timer, resource scan, UI/string, backend/profile/progression, curve or
normal level1/Tools6→10/level50/49ordinary-point change. Snapshot
waveRewardXPDispatchVersion=wave-reward-xp-dispatch-2026-11-28-1.

**Before / review / fixtures.** New42-case reward_xp_dispatch suite preloads
exactc38dd83 Rewards in memory with no working-source swap. Final historical
result:17 healthy/compatibility controls,24 failures and one intentionally
skipped new-metadata check:
%TEMP%/enfos-reward-xp-dispatch-before-final-2026-11-28.log. The first40-case
baseline includes three generated native-end parse errors from missing whitespace
before end; fix those fixtures, not production, and do not count their parse
failures as bug evidence. The final-selection adapter must return the current
authoritative actor after its change, not an obsolete sample; its no-mutation/
carry-preservation assertion stays unchanged. Native atomicity is not inferred
from adversarial getter adapters.

First combined120 cases pass117; the three failures are the same fixture parse
errors. The first wider related run fails eight cases whose selected-hero
fixtures construct a different table on every query. Cache one actor per native
slot, preserving original shared Gold/XP/20% killer bonus/Boss/death/ownership
assertions. The wave-death adapter also lacked an XP reason. Fresh primary enum
discovery corrects test CreepKill XP1→2, native assertions and the shared Lua
fixture; opening XP's unused Gold reason is likewise corrected to Gold13. No
production symbolic reason or authored award changes. A later invalid-player-
after-lookup case fails against the first repair:
%TEMP%/enfos-reward-xp-validity-review-before-2026-11-28.log. Revalidate native
player eligibility at final dispatch. Keep pending values and all latches safe.

Final13 related suites pass193 cases, including all42 new dispatch tests:
%TEMP%/enfos-reward-xp-dispatch-related-final-2026-11-28.log. Cover entry/query/
validity/final-selection end gates, invalid/deleted/missing actors, replaced
player/ledger/latch context, method/reason loss, malformed/non-finite/out-of-float
carry, latest reentrant XP, Init, native before/after exception non-replay, normal
false-return compatibility, independent Gold, paused/dead/point/cap/rounding,
actor absence and actual root delayed dispatch/retirement. Read-only resources
exit0,303icons/318literal paths:
%TEMP%/enfos-model-check-2026-11-28-reward-xp-dispatch.log; rendering pending.

**Acceptance.** SOURCE_IMPLEMENTED / ENGINE_PENDING. Full-check/preservation
results follow when complete. The first full run invokes all187 Node test files
but fails the shared Lua test's earliest deferred-XP case: that fixture defines
the required XP reason only in its following test. Move documented CreepKill2
to the reward group's setup, preserving the6-XP/once-only assertion. The isolated
46-case shared Lua suite passes with empty stderr and its explicit marker:
%TEMP%/enfos-reward-xp-dispatch-shared-lua-2026-11-28.log. First full log:
%TEMP%/enfos-all-code-audit-2026-11-28-reward-xp-dispatch.log; rerun full checks
after this fixture correction. Final full run exits0, zero failed checks and
all187 registered Node test files invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-reward-xp-dispatch-final.log. Owned diff/
whitespace review passes; all7 contributor WIP and all5 actual-release artifact
hashes match their retained sentinels after final verification. No source/test
edit follows the final full run; only evidence records are finalized. Owner6997 actual actor/default-argument/cap/
clone/selection/end timing, native XP return/delta behavior, dedicated/multiple-
client/reconnect, VConsole and dense-wave overhead remain PENDING. No claim of
native atomicity, XP settlement, actual rank-up/49point acceptance or whole-code
completion. Root lifecycle issue A101 is repaired in source below; A102 selected-
actor continuity remains open. No Dota control,
UI compile, real map/release rebuild, remote push or Workshop upload.

## A101 — P2: root world updates ignore authoritative end before native POST_GAME (source repaired; owner runtime pending)

**Source-positive evidence.** Call actual EnfosSametC.OnThink after Boons.EndMatch
while native State_Get still returns10. Its only root retirement gate checks
native POST_GAME. Actual RefreshPlayerHeroes/native_shop.FollowHero and
TransferStashToInventory still execute: two vision calls, one HOME shop-trigger
spawn and one native stash→inventory swap. Child reward/economy gates do not
protect these unrelated root paths. Positive probe uses the real root, native
shop service and inventory routine; only read-only hero diagnostics is stubbed.
Require empty stderr, exit0 and
SOURCE_PROBE_AUTHORITATIVE_END_ROOT_MUTATES_SHOP_AND_STASH in
%TEMP%/enfos-root-authoritative-end-open-2026-11-28.log. Native calls are explicit
adapters, not owner Dota timing/visual evidence.

**Original repair scope (addressed below).** Trace root/publication retirement, authoritative/native
end, child recovery/lookup callbacks, direct shop/stash/spawn entrypoints and
healthy paused behavior. Stop new world/Gold/XP/item/shop mutations after the
authoritative result, including late closure inside an update, while allowing
bounded final data-only publication/retry. Preserve reconnect hero authority,
normal Dota shop/recipe/backpack behavior, existing transient retry ownership and
match-local progression. Research native callbacks/APIs and reproduce relevant
direct/integrated paths before repair. A100's XP gate is not a root-wide
terminal barrier or comprehensive completion proof.

**Research/root cause.** Installed steam.inf remains6997 / SourceRevision11278692
(2026-11-28 read). Fresh MCP confirms State_Get returns DOTA_GameState,
SwapItems(int,int) returnsnil and SpawnDOTAShopTriggerRadiusApproximate(Vector,
float) returns CDOTA_ShopTrigger. The project used a template-style native phase
retirement without sharing LifeCore's earlier authoritative result. Review Valve
addon-template source mirrored by SteamTracking:
https://github.com/SteamTracking/GameTracking-Dota2/blob/master/game/dota_addons/addon_template/scripts/vscripts/addon_game_mode.lua
Its simple POST_GAME stop establishes neither custom result ordering nor final
UI-queue ownership. Valve Thinking page retrieval was unavailable; no claim of
fresh access to that page. Reference-only local Roshan Defense Reborn2468947502
scripts/vscripts/libraries/timers.lua103 comments out the native POST_GAME stop;
it supplies no Enfos authoritative-end solution. No foreign code/assets imported,
API deprecation or native atomicity claim. Reuse Boons.StopIfFinished instead of
inventing another manager or imposing player-request pause policy on root work.

**Repair.** OnThink checks the shared terminal state before world work and between
recovery, vision, reward, selection and per-hero dispatch calls. Direct stash
delivery checks before every swap in both passes. Native world/personal shop
paths recheck after native lookup/factory/setter calls, retaining already created
valid handles without another setter/cleanup after end. Fence a cached world
trigger validity read before success or universal-shop setup. Root spawn handling
stops before/between existing setup, point initialization and courier removal
calls. No authored skill, modifier, points, progression, roster or item/recipe
identity changes; these are root lifecycle dispatch checks. Wrappers do not make
every child-internal native call atomic or establish its runtime acceptance.

The existing root callback retries the same six data channels. Inspect current
pending maps/single-row markers after all publication callbacks: a later publisher
may queue an earlier channel after its successful return. A result arriving
during this tick gets at most one additional bounded data-only pass, avoiding
retirement from stale initial booleans. Failed final rows retain0.25s retry;
drained delivery returnsnil. Retain financial records/carries without replay or
deletion. Refresh avoids publishing a partial hero cache after end; spawn checks
its final selected-hero lookup before cache assignment. Active/paused world work
and independent child pause gates remain unchanged. Add match snapshot field
rootTerminalVersion=root-terminal-boundary-2026-11-28-1; retain A052's separate
nativeShopVersion. No new timer/service, speculative native rollback, blanket
hero rewrite, visible strings or resource/UI compilation.

**Reproduction/regression.** New70-case root_terminal_boundary.test.mjs runs
actual root/native-shop/stash code with explicit native adapters, actual Boons
end semantics, bounded child-call spies and publication-queue adapters. Require
empty stderr and ROOT_TERMINAL_PASS for each Lua invocation. Historical exact
174ca47 root/native-shop gives10 controls/59 failures/1 new-version metadata skip:
%TEMP%/enfos-root-terminal-historical-final-2026-11-28.log. The original55-case pre-repair
run gives5 controls/50 failures, then all55 pass after the initial repair. A warm-
cache review first gives62/64, failing both cached-trigger-validity cases:
%TEMP%/enfos-root-terminal-review-before-2026-11-28.log; fix the production gate,
not the assertions. First11 related suites give304/305; the Tools publication-
only Boon fixture lacks StopIfFinished. Supply its phase predicate, preserving
pending-row/no-scan/no-replay assertions; production already provides the method.
Before the later readiness review,12 related suites including the then66 new cases give371 passes:
%TEMP%/enfos-root-terminal-related-final-2026-11-28.log. Checks invokes the new
file via the existing inventory. Cover authoritative/native end, late callbacks,
six final queues, stale prior success, failed final single row, factory/setter/
cache/origin boundaries, stash/backpack, spawn/courier/selection dispatch,
retained receipts/carries, multiple heroes, metadata, healthy pause, same handles
and HOME reuse. These source/mock regressions do not simulate every child/native
event or provide actual visual/performance evidence.

**Broader fixture review.** The first full run invokes188 Node files and fails
two check groups/three cases:
%TEMP%/enfos-all-code-audit-2026-11-28-root-terminal-final.log. A Tools native-
replacement integration fixture also supplied a Boon stub with only RefreshHero;
add the same native terminal predicate without altering level6/five-point/cleared-
guard assertions. Two root Ascended tests attempted POST_GAME then returned the
same match to active, contradicting the authoritative irreversible end contract.
Keep live restore/commit/retry/sound/report/receipt assertions before ending;
add two separate fresh-fixture pending-terminal cases, retaining the exact pending
commit/rollback record and zero new Gold/XP/vision/delivery. Regressing a native
phase adapter afterwards must not resume that ended match. No clearing Boons'
authoritative flag to pass tests. These three fixtures plus Tools initialization
and all66 new cases pass164 cases in five suites:
%TEMP%/enfos-root-terminal-fixture-final-2026-11-28.log. Production source remains
unchanged through the second full run; only these fixture corrections/new cases.

**Readiness-cache review.** The second full run passes all checks/188 invoked
Node files (final-2 log). An additional actual Shop probe then shows the initial
repair caches a newly created trigger before SetShopType returns. If that setter
throws, the next Init/FollowHero advertises cached readiness and bypasses the
failed setup. This is a new first-repair error, not a preexisting production
defect or an engine observation. Positive marker
SOURCE_PROBE_PREMATURE_SHOP_CACHE_HIDES_SETTER_FAILURE, empty stderr/exit0:
%TEMP%/enfos-root-terminal-cache-review-before-2026-11-28.log. Four added world/
personal and before/after-effect exception cases first fail with66/70 passes:
%TEMP%/enfos-root-terminal-setter-review-before-2026-11-28.log. Preserve original
live cache ordering: cache after normal SetShopType return; retain a factory
result before setup only when its return/validity callback already ended the
match. Keep native exception propagation, without catching/replaying the write
or claiming a void return proves engine readiness. Fresh MCP confirms
CDOTA_ShopTrigger.SetShopType(DOTA_SHOP_TYPE):nil. Existing unknown native
exception/orphan-handle behavior remains owner pending, not silently certified.
Final root/native delivery suites pass82 cases (70 new plus12 existing):
%TEMP%/enfos-root-terminal-shop-final-2026-11-28.log. This source correction
justifies a third full run; no source/test edit follows that run's start.

**Final validation.** Final full checks exit0, zero failed checks, all188 Node
test files invoked (invocation, not semantic or engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-28-root-terminal-final-3.log. Read-only resources
pass303 icons/318 literal paths:
%TEMP%/enfos-model-check-2026-11-28-root-terminal.log. All7 protected contributor
sentinels (A019-only fixture normalization) and5 release hashes match again after
the final run, before commit. The map integrity gate confirms all17 recorded
files. Only evidence documents are finalized after the last full run starts;
no further source/test changes. Owner6997 native end/callback/spawn/selection
timing, normal shop/recipe/backpack, multiple-client/reconnect/VConsole and dense-
wave overhead remain PENDING. No Dota control, map/release rebuild, remote Git
push or Workshop upload. Overall goal stays active; A102 and other mandatory
semantic/runtime gates remain open.

## A102 — P2: root delivery retains the prior selected hero after a live callback replaces it (source repaired; owner runtime pending)

**Source-positive evidence.** A101 preserves A063's bounded selected-hero refresh,
but RefreshPlayerHeroes takes a cache at the start of live delivery. If
RecoverPendingItem changes the authoritative selected hero for that slot before
returning, root continues XP/shop/stash dispatch with the cached old actor. The
actual root/native-shop/stash paths move both original old-hero stash items to
its inventory and position the personal shop on that actor, while the newly
selected real hero retains its stash item. No end flag is set; A101 correctly
does not treat it as terminal. The adapter probe asserts selected[0]==replacement,
oldHero.slots[0]==original, replacement.slots[9]==fresh and shop position equal
to the old hero's position, then prints
SOURCE_PROBE_ROOT_DELIVERS_TO_PREVIOUS_SELECTED_HERO with empty stderr/exit0:
%TEMP%/enfos-root-selected-actor-open-2026-11-28.log. Temporary harness extraction
normalizes CRLF; its initial extraction error is not production failure evidence.
Native actor replacement is modeled, not observed owner Dota timing.

Fresh MCP lookup confirms CDOTA_PlayerResource.GetSelectedHeroEntity(PlayerID)
returns CDOTA_BaseNPC_Hero|nil. Current root GetSelectedPlayerHero additionally
checks match-slot validity, real-hero/illusion/clone/Tempest/boss status, player
identity and both team authorities; keep these exclusions when sharing a guard.
Direct FollowHero currently checks only real/illusion and native player validity;
direct stash delivery checks only live/alive. Inspect existing shared selection/
participation helpers before adding duplicate services or introducing a root/shop
require cycle. At discovery no implementation or owner-native acceptance existed;
the source repair is recorded below.

**Original repair scope (addressed below).** Trace selected-actor lifetime across actual recovery/
reward/native callbacks and direct shop/stash entrypoints. Reproduce stale or
removed outgoing actors; preserve current-hero ownership, clone/illusion
exclusions, native receipts/handle identity and healthy delayed selection. Repair
with bounded current-authority checks, without blanket hero rewrites, callback
replay or relying only on npc_spawned cache writes. Verify required native API
facts and owner-runtime cases. A101 alone does not certify live actor continuity
within child calls.


**Research/root cause.** No existing shared selected-hero guard beyond the root's
A063 helper; lib/player_owner resolves kill/summon attribution and Rewards.Players
resolves participation, neither establishes this stricter primary-actor contract.
Installed6997/SourceRevision11278692 rechecked. Fresh MCP confirms
GetSelectedHeroEntity(PlayerID):CDOTA_BaseNPC_Hero|nil and hero GetPlayerID():PlayerID.
Primary ModDota https://docs.moddota.com/lua_server/ lists native selected-hero/
player/team APIs (GetSelectedHeroEntity at3086); these are queries, not atomic
ownership receipts. Reference-only Roshan Defense Reborn2468947502
scripts/vscripts/ui/legendary_book.lua18 resolves current selection before item
use; it neither validates this project's full class/team contract nor protects
its subsequent callback lifetime. No imported code/assets. Shared Enfos helper
is independently adapted from this project's existing A063 checks.

**Repair.** Add read-only Validation.SelectedHero(id,expected,players,alive).
Capture the player service; validate the native match-slot shape before integer
queries, then current expected actor, callable native methods, live handle,
real/non-illusion/non-clone/non-Tempest/non-Boss, matching owner and both allowed
team authorities. Recheck current selection/validity/live handle after native
classification. Optional alive eligibility preserves dead discovery, while
periodic/stash delivery requires alive. Missing/throwing native selection rejects
only this actor; scalar lookup-failure count and one protected512-character
warning, including failing tostring/log adapters, do not abort peer progress.
No cache fallback, player-ID coercion, inferred owner or new manager/timer.

Delegate root discovery to that helper. Root per-hero dispatch captures cache-map
and player-service identities, rechecks before/between recovery, XP, diagnostic,
shop and inventory calls, and retires older work if its actor/cache changed. The
replacement begins on a later refresh, without redirecting the outgoing actor's
operation or clearing existing financial/reward state. Direct stash checks before
native slot reads/swaps in both passes; retain unsubmitted original handles and
opaque item state. Personal shop checks authority around native origin reads and
before movement. A valid factory result already created while live completes
actor-independent HOME setup and is retained for a later current actor; do not
move it onto the outgoing actor or recreate another trigger on handoff. A101's
terminal factory/setter barriers and native error/cache ordering remain intact.
This wrapper does not certify every child-internal native write or create native
atomicity. Add selectedHeroAuthorityVersion=selected-hero-authority-2026-11-28-1;
keep prior tracking/root/native-delivery versions and all authored hero/progression/
item/resource/locale rules unchanged. Hoist the fixed native-method list instead
of allocating it at every guard. No hero skill/modifier/precache change.

**Regression/fixture evidence.** New53 cases run actual root/native shop/validation
with explicit native adapters and bounded child spies. Empty stderr and
HERO_AUTHORITY_PASS required for every Lua invocation. Historical exactdacc8ec
three modules give11 controls/41 failures/one metadata skip:
%TEMP%/enfos-hero-authority-historical-final-2026-11-28.log. Original49-case source run
has8 controls/41 failures, including the not-yet-present version. An initial edit
script fails on Windows' default cp1254 decoding before changing the root/shop;
use explicit UTF8 and reapply. Its partial run is not repair verification or an
engine failure. All49 then pass; add malformed-ID, failed-diagnostic and death/
respawn cases for52. First seven related suites pass219/224:
%TEMP%/enfos-hero-authority-related-2026-11-28.log. Two direct native-shop fixtures
lack native selected assignment; select their intended primary. The XP-only root
fixture lacks native class/owner/team methods; supply those on that integration
actor, preserving17XP/fractional carry/once-only/four-argument assertions. Replace
old exact25-validity/3-selection count with a documented256-of-each budget for
24 slots/one live actor, preserving malformed-native-query/cache/dead eligibility
assertions. A101's valid-ID terminal case allows two shared-helper reads while
preserving zero late writes. Shared Lua inventory tests use explicit selected
primary actors; feedback native-shop fixture gets matching class/team/selection
methods. No contributor hero-kit changes or gameplay assertions removed.

Seven related suites before the last diagnostic integration case pass227 cases:
%TEMP%/enfos-hero-authority-related-final-2026-11-28.log. Cover current-actor handoff/
removal at recovery/XP/health/shop callbacks, cache replacement, direct identity/
class/team/service rejection, stash/backpack boundaries, factory/origin/cached
trigger handoff and HOME reuse, malformed IDs, failed query/diagnostic peer
isolation, dead discovery/respawn, opaque handles, healthy pause and metadata.
Mock native replacement/deletion is not actual Dota timing evidence.

**Full-run diagnostic review.** First full run invokes189 Node files and fails
one group/one case:
%TEMP%/enfos-all-code-audit-2026-11-28-hero-authority-final.log. hero_health.test.mjs
requires the health call literally inside the old self.playerHeroes loop. Keep
its free-passive/starting-point spawn-order assertions. Replace the brittle
loop-layout regex with an actual root + real Health integration case in the new
suite: absent selection emits nothing; late authoritative selection emits one
snapshot; repeated ticks do not duplicate it or change level6/five points. This
is stronger call-path evidence than a lexical helper-body assertion. No Health
production/hero skill code changes. Final five focused suites pass150 cases:
%TEMP%/enfos-hero-authority-health-final-2026-11-28.log. Source remains unchanged
after the first full run; only this test replacement/addition. New suite total53.

**Final validation (completed locally2026-11-29).** Final full check exits0,
zero failed checks, all189 Node files invoked (invocation, not engine/semantic
coverage), plus existing wave-pressure/native-Boss source/mock gates:
%TEMP%/enfos-all-code-audit-2026-11-28-hero-authority-final-2.log. Read-only resources
pass303 icons/318 paths:
%TEMP%/enfos-model-check-2026-11-28-hero-authority.log. All7 protected contributor
sentinels (A019-only normalization) and5 release hashes match again after the
last run; all17 map records match. Installed6997/SourceRevision11278692 is also
unchanged on the local Nov29 reread. Work-start date remains in the version/log
names. No source/test changes follow the last full run's start; only evidence
records are finalized before commit. Owner6997 actual replacement/deletion/query timing,
clone/Tempest behavior, HOME/recipe/backpack, multiplayer/reconnect/VConsole and
dense-wave repeated-check cost remain PENDING. No engine acceptance, all-code
completion, Dota control, map/release rebuild, remote Git push or Workshop upload.
A103 and other required semantic/runtime gates remain open; goal stays active.

## A103 — P2: deferred Ascended recovery can restore an item after an inner authoritative result (source repaired; owner runtime pending)

**Source-positive evidence.** Actual root + shared current-actor helper + real
AscendedShop/Economy/Boons, with only unrelated reward/health/native-engine calls
adapted: prepare an existing failed-upgrade restoration, allow its original item
to be returned, and finish Boons inside the native selection query after the root
has entered RecoverPendingItem. That child checks native phase/pause/alive but
not the authoritative end again. Native phase stays below POST_GAME; original
AddItem still runs once, restores the exact base handle to slot12 and clears its
pending record. Root then correctly retires; its outer A101/A102 checks cannot
undo child-internal writes. Positive marker, empty stderr/exit0:
SOURCE_PROBE_ROOT_ASCENDED_RECOVERY_WRITES_AFTER_AUTHORITATIVE_END in
%TEMP%/enfos-ascended-recovery-inner-end-open-2026-11-28.log. The root/shop/economy
and original-item recovery code are real; the query-triggered result and native
AddItem effects are explicit adapters, not owner engine occurrence evidence.

**Original repair scope (addressed below).** Trace all RecoverPendingItem callers (root, upgrade
preflight and immediate rollback), FinishPendingUpgrade and receipt ownership.
Separate later deferred item work from already submitted transaction observation/
settlement and immediate compensating rollback under existing project policy.
Reproduce authoritative/native end, pause, selection/deletion, slots and native
exceptions at child boundaries. Preserve exact handles/protected Lumber/financial
receipts, avoid replay/speculative refunds/recreation, and repair the shared
child guard without silently changing immediate rollback intent. Confirm current
native API semantics and keep owner-runtime acceptance separate. Root
wrappers do not establish child-internal completion or atomicity.

**Research/root cause.** Installed6997/SourceRevision11278692 rechecked on Nov29.
Current MCP documents AddItem(CDOTA_Item):CDOTA_Item, GetItemInSlot(int):item|nil,
SwapItems(int,int):nil and UTIL_Remove(entity):nil. Primary ModDota
https://docs.moddota.com/lua_server/ agrees on inventory read/mutation APIs; a
normal/void return is not exact-handle/slot or deletion acknowledgement. Reference-
only Roshan Defense Reborn2468947502 override/cdota_basenpc.lua around1938 scans
special slots17..23, creates a new enhancement and repositions it. REJECT that
creation/slot convention for Enfos restoration, which requires the same captured
original in normal slots0..14. No imported code/assets; license/asset rights are
not inferred from Workshop visibility. Existing Enfos A082/A083 supply the
transaction/observation policy. Native-write ordering lacked repeated lifecycle/
current-actor admission; busy began after native eligibility/retry queries.

**Repair.** RecoverPendingItem acquires the retained record's busy/token before
native permission/selection/clock queries. Capture record map, hero, original/
replacement, slot, native player service, economy and payment identities. Reuse
A102 current-primary checks, then live/unpaused/alive authoritative/native
admission before every later deferred cleanup/AddItem/SwapItems. Record/map/phase/
actor changes retire stale work. Validate native match-slot and captured inventory
slot shapes before integer calls. Unknown/throwing selection defers without losing
the deadline. Observe inventory with bounded0..14 reads/live-handle checks; do not
redirect to another hero or let diagnostic errors escape.

Preserve explicit immediate=true compensating rollback's pause/death/end allowance
and A083 cleanup policy; it is not new parent-upgrade authorization. Accepted
AddItem interrupted before positioning retains the same owned original for later
slot-only recovery; do not re-add it. An already submitted final SwapItems can be
acknowledged from exact live handle/slot after result without another native
step. Replacement cleanup keeps Boolean deletion plus absence observations,
known-live retry pacing and both identities for unknown outcomes. No fabricated
item/refund or native exactly-once claim. Unsubmitted blocked/deferred work keeps
its deadline; attempted failed work keeps the existing1s pacing.

The existing commit body is private behind common admission (the old public
FinishPendingUpgrade had one internal caller). Observation of already submitted
original deletion may complete captured provenance/payment data even if its
observation raises the result. Never delete/pay again. Gate native sound and
particle independently on current actor/end state; settled balance publication,
logs and purchase reporting remain optional data observers. Keep busy ownership
through observation/settlement/finalization and release only the matching token.
Required missing/non-finite/throwing clock errors propagate after release,
including failure after accepted insertion. Native read/diagnostic failures retain
recoverable state. No new timer/service, catalog/price/resource/locale/hero/ability/
progression change. Snapshot ascendedRecoveryLifecycleVersion independently as
ascended-recovery-lifecycle-2026-11-29-1; retain prior commit/restoration versions.

**Reproduction/regression.** New68 cases use real Shop/Economy/Boons and explicit
native item/selection adapters; actual root integration stubs only unrelated
reward/health/vision. Require empty stderr and RECOVERY_LIFECYCLE_PASS. Exact
5976808 Shop gives24 controls/43 failures/one skipped new-version metadata case:
%TEMP%/enfos-recovery-lifecycle-historical-final-2026-11-29.log. Initial generated
callbacks lacked whitespace before end; discard parse failures as production
evidence and rerun corrected tests against the old source. First corrected five
item suites give185/189: three cleanup-slot assertions required a later inventory
read to prevent an earlier deletion. Assert instead that this later read/result
stops the next unsubmitted insertion, retaining prior deletion/handle evidence.
The fourth case attempted POST_GAME then resumed the same match; keep live
rebind/death/pause/pacing/commit assertions before terminal, and add a fresh
pending-terminal receipt case proving no resumption from a regressed phase.
Add clock and post-commit publication/sound/result/selection-reentry reviews.
Final five item suites pass195 cases:
%TEMP%/enfos-recovery-lifecycle-reviewed-final-2026-11-29.log.

**Broader fixture review.** First full check invokes190 Node files, fails four
groups/eleven cases:
%TEMP%/enfos-all-code-audit-2026-11-29-recovery-lifecycle-final.log. Shared Lua
purchase/audit actors and four Node fixtures (bonus_lumber, economy_initialization,
economy_lifecycle, economy_publication) omit primary class/player/team methods.
Complete their intended real actors instead of weakening admission or financial/
identity assertions. All46 shared Lua and23 audit cases then pass with original
55-Lumber, charged-handle, slot, listener/refund/bonus/once-only assertions:
%TEMP%/enfos-recovery-lifecycle-shared-lua-final-2026-11-29.log and
%TEMP%/enfos-recovery-lifecycle-audit-lua-final-2026-11-29.log. Node fixture review
then gives223/232: now-primary publication actors reach an unrelated Health hook
without native IsServer/GetUnitName. Isolate that diagnostic with a no-op spy;
retain actual root/economy/shop/receipt/inventory work. Real Health/root remains
A102. Final nine related Node suites pass232 cases:
%TEMP%/enfos-recovery-lifecycle-related-final-2-2026-11-29.log. No source changes
after the first full run starts; only fixture contract corrections.

**Final validation.** Final full check exits0, zero failed checks, all190 Node
files invoked (invocation, not semantic/engine coverage),46 shared Lua/23 audit
cases and existing wave-pressure/native-Boss source/mock gates:
%TEMP%/enfos-all-code-audit-2026-11-29-recovery-lifecycle-final-2.log. Read-only
resources pass303 icons/318 paths:
%TEMP%/enfos-model-check-2026-11-29-recovery-lifecycle.log. All7 protected contributor
sentinels (A019-only normalization) and5 release hashes match again after the
final run; all17 map records match. No source/test edits follow the last full
run's start; only evidence documents are finalized before commit. Native6997
deletion/slot/combination/reentry timing, compensating cleanup, reconnect/
multiplayer/VConsole/VFX/audio and dense-wave cost remain owner PENDING. These
source/mock results do not establish native atomicity, thirty-item runtime
acceptance or whole-goal completion. No Dota control, real map/release rebuild,
remote Git push or Workshop upload. Goal remains active; A104 and other required
semantic/runtime gates remain open.

## A104 — P2 source repaired, owner runtime PENDING: parent Ascended upgrade admission and paired funding

**Source-positive evidence.** Actual normal PurchaseUpgrade + real Shop/Economy/
Boons: start with one item_blade_mail and55 Lumber (25 ordinary/30 protected),
finish Boons inside the native CreateItem adapter, then return the allocated
replacement normally. Native phase remains below POST_GAME. The parent still
detaches/delivers, reserves55, deletes the original and completes the purchase.
Its explicit immediate recovery legitimately settles that already consumed
receipt, but cannot authorize the parent's earlier post-result native steps.
Assert replacement in slot12, original deleted, both Lumber ledgers0, one
replacement AddItem/one original removal and no pending record. Require
SOURCE_PROBE_ASCENDED_UPGRADE_CONTINUES_AFTER_ALLOCATION_END, empty stderr/exit0:
%TEMP%/enfos-ascended-upgrade-allocation-end-open-2026-11-29.log. Engine allocation/
result timing is modeled, not owner Dota evidence.

**Original continuation, repaired below.** Trace normal eligibility/current actor/base,
allocation, detachment, delivery, slot/state transfer, price reservation and
original-deletion admission, plus Aghanim-special routing. Fence parent identity/
phase/lifecycle at native callback boundaries, not only deferred recovery. Retain
allocated/partially delivered handles and captured payment obligations; compensate
from proven observations without duplicate deletion/payment/refund or recreation.
Preserve A103's immediate-compensation/known-consumption settlement policy.
Reproduce actual entry/child integrations and exceptions, verify current native
APIs and keep owner-native/FX/audio acceptance separate. A103 alone is not parent
transaction completion evidence.

**Additional funding evidence.** Before this repair, actual EconomyManager with
55 total/30 protected Lumber and an unavailable protected ledger first debits
the total, then throws in ReserveAscendedLumber. Conversely, reserve normally,
remove the protected ledger, then refund: the old implementation marks refunded
and credits total before throwing. Restoring the old ledger and retrying reports
success without restoring the30 protected component. This can lose the owner's
Ascended-only restriction. Require empty stderr and explicit source-probe markers:
%TEMP%/enfos-ascended-reserve-atomicity-open-2026-11-29.log and
%TEMP%/enfos-ascended-refund-atomicity-open-2026-11-29.log. These model missing
required data; they are not evidence of a reachable client exploit.

**Current native research.** Re-read installed build6997/SourceRevision11278692.
MCP API gives TakeItem(item):CDOTA_Item, AddItem/SwapItems/GetItemInSlot and
UTIL_Remove contracts; CreateItem takes three arguments and can return nil.
Generated owner typing says CDOTAPlayerController|nil while ModDota's current
server docs list handle/CDOTAPlayer forms. Preserve the established explicit
CreateItem(id,hero,hero) invocation; typing disagreement is not permission to
invent another ABI. Primary reference: https://docs.moddota.com/lua_server/ .
Reference-only Roshan Defense2468947502 uses the same hero/hero shape in
override/cdota_playerresource.lua:310, modifiers/modifier_elite_creep.lua:380 and
libraries/quests.lua:748. No code/assets imported and no rights inferred. Shared
hero guidelines read; no hero ability, modifier ID, KV, precache or native kit
conversion in this repair. Existing dossier/runtime limitations remain.

**Root repair.** Preserve a per-player preparation token before eligibility
queries; capture selected primary actor, original/slot, quote/catalog and native
providers. Read state before detachment. Install allocating journal before
CreateItem, retain returned identity, verify distinct/live/correct replacement.
Nil can retire an untouched attempt; thrown, alias or unidentifiable allocation
stays allocation_unknown with a bounded protected diagnostic, no blind retry or
unsafe cleanup. Journal/phase/actor/live admission gates guard detachment,
delivery, positioning, state transfer, final reservation and original deletion.
Changed journal phases cannot be revived/overwritten by an old continuation,
including a change in the final actor read. Keep busy through external calls.

An allocation never submitted to TakeItem uses cleanup-only recovery; do not
move/reinsert the untouched original, even if its old hero disappears. Submitted
detachment uses A103's exact-handle immediate compensation policy. Reserve once
with fresh parent approval. Refund after observed original restoration, retaining
payment/journal through missing/thrown acknowledgement; later settlement-only
retry cannot repeat AddItem. Publish only latest balances while holding ownership.
Submit original deletion once; A082/A103 observe and complete its captured receipt.
Optional state queries/role reconciliation cannot reject an already committed
purchase. Success sound/particle independently need current actor/lifecycle;
balance publication/log/reporting are optional data observers.

Validate both raw ledgers and fresh values before callback-free paired reserve
or refund writes. Optional parent approval precedes these reads. Missing data
cannot partially debit, credit or mark a refund complete. Validate bounded whole
values and refund headroom; preserve provenance and idempotent receipt phases.
No new default lifecycle gate on pure primitive callers. Blessing passes parent
authorization through actual grant/consume/reserve; shared grant admission stops
new modifier/consumption work after lifecycle/transaction loss and leaves owned
cleanup to the retained journal. Delayed cues are independent of the expired
preparation token. Snapshot three independent versions:
ascendedUpgradeLifecycleVersion=ascended-upgrade-lifecycle-2026-11-29-1,
ascendedReservationVersion=ascended-reservation-2026-11-29-1 and
blessingAdmissionVersion=blessing-admission-2026-11-29-1. Prior versions preserved.
No new timer/manager, price, resource/locale, hero kit or progression change.

**Regression and repair review.** New92 cases use actual Shop/Economy/Boons,
actual Aghanim consumption and explicit native adapters. Empty stderr/exit0 and
UPGRADE_LIFECYCLE_PASS required. Final fixture against exact b4afaf2's three
modules yields13 controls/78 failures/one new-version skip:
%TEMP%/enfos-upgrade-lifecycle-historical-final-2026-11-29.log. Controls verify
healthy exact-slot/state/price/protected provenance and existing refused/unknown
outcomes; failures include lifecycle/actor admission and split-ledger evidence.
Initial81 cases pass after first repair. Review then produces81/86: returned
alias/wrong ID, optional post-commit state/role query errors and result during
returned-identity query. Repair all five. Next86/91 exposes four changed phases
and delayed Blessing feedback tied to the expired preparation token. A final
single-case probe exposes a phase change during the last actor read. Logs:
%TEMP%/enfos-upgrade-lifecycle-first-2026-11-29.log,
%TEMP%/enfos-upgrade-lifecycle-review-before-2026-11-29.log,
%TEMP%/enfos-upgrade-phase-review-before-2026-11-29.log and
%TEMP%/enfos-upgrade-last-phase-review-before-2026-11-29.log.

**Fixture fidelity.** Native UTIL_Remove/RemoveItem adapters remove slot refs
directly; invoking scripted TakeItem inside them falsely counted cleanup as
parent detachment. The final historical rerun uses corrected adapters. Initial
six-suite run gives234/277; after primary metadata correction and two liveness
injection timing corrections,270/277. Two older recovery cases now inject
unknown liveness only after TakeItem so they still exercise rollback, rather
than being rejected by the new early identity validation. Complete the existing
Blessing hero's IsIllusion/IsClone/IsTempestDouble/GetPlayerID/GetTeamNumber
methods. Preserve exact funding/rollback/once-only assertions. Five remaining
failures expose delayed feedback blocked by a stale parent token, fixed in source;
two known-consumption end/pause cases retain successful data settlement and now
require zero native cues. Final six suites pass283 cases:
%TEMP%/enfos-upgrade-lifecycle-related-final-2026-11-29.log.

**Broader validation review.** First full check invokes all191 Node files but
fails two groups: the final shared Lua Blessing actor and economy_player_ids'
first/final-slot control lack primary class/player/team metadata. Complete those
intended real actors; preserve all original40-Lumber, slot-freeing, native/custom
modifier, duplicate, native-int, last-slot and funding assertions. Shared Lua then
passes46 cases with empty stderr and its explicit finish marker; player-ID suite
passes6. Logs: %TEMP%/enfos-all-code-audit-2026-11-29-upgrade-lifecycle-final.log,
%TEMP%/enfos-upgrade-lifecycle-shared-lua-final-2026-11-29.log and
%TEMP%/enfos-upgrade-lifecycle-player-ids-final-2026-11-29.log. Production source
remains unchanged after the first full run; only fixture-contract corrections.

**Final validation.** Full npm run check exits0, zero failed checks; all191 Node
files are invoked (not semantic/engine coverage), all46 shared Lua cases and
existing wave-pressure/native-Boss source/mock gates pass:
%TEMP%/enfos-all-code-audit-2026-11-29-upgrade-lifecycle-final-2.log. Read-only
resources pass303 icons/318 literal paths:
%TEMP%/enfos-model-check-2026-11-29-upgrade-lifecycle.log. All7 protected contributor
sentinels (A019-only normalization),5 unchanged release hashes and all17 map
records match after validation. No source/test edits follow the final run's
start; only evidence documents are finalized before the atomic local commit.
No engine atomicity, all30 Ascended effects,
direct consumable preparation/current-actor continuity or whole-goal completion
is certified. Owner-native6997 allocation/slot/combination/deletion/reentry,
compensation, multiplayer/reconnect/VConsole/VFX/audio and dense-wave cost remain
PENDING. No Dota control, real map/release rebuild, remote Git push or Workshop
upload. Whole-code goal remains active.

## A105 — P2 source repaired, owner runtime PENDING: direct Blessing preparation, actor and modifier provenance

**Source-positive evidence.** Actual item_ascended_aghanims_blessing:OnSpellStart
calls actual AghanimManager:ConsumeBlessing with its own optional cues, outside
the Shop parent's preparation/actor approval. In the existing completed primary
hero fixture, start direct consumption with the owned Blessing, then make native
GetSelectedHeroEntity return nil in the first AddNewModifier callback. The shared
A104 lifecycle/transaction gate remains true; the direct route installs both
modifiers, deletes the input and emits success sound on the no-longer-selected
actor. Actual result: one removal, both modifiers present, feedback1; original
40 total/20 protected funding unchanged, as required for the direct item route.
Require empty stderr/exit0 and
SOURCE_PROBE_DIRECT_BLESSING_CONTINUES_AFTER_ACTOR_LOSS:
%TEMP%/enfos-direct-blessing-actor-loss-open-2026-11-29.log. Native callback timing
is an explicit adapter, not an observed engine exploit or owner acceptance.

Two additional actual-entry probes confirm distinct direct-route gaps. Return a
captured false HasModifier result while recursively invoking the same direct
item at the last pre-journal native modifier query: the nested call consumes it,
then the original call installs a new journal and submits RemoveItem again.
Observe two submissions for the same input. Separately, end Boons inside the
one native removal; known-consumption data settles, but direct onConsumed still
emits native sound and post-return role reconciliation. Require empty stderr,
exit0 and explicit SOURCE_PROBE_DIRECT_BLESSING_REPLAYS_CONSUMPTION_DURING_PREPARATION
or SOURCE_PROBE_DIRECT_BLESSING_NATIVE_FEEDBACK_AFTER_END respectively:
%TEMP%/enfos-direct-blessing-reentry-open-2026-11-29.log and
%TEMP%/enfos-direct-blessing-terminal-feedback-open-2026-11-29.log. These verify
source behavior under modeled callback/reentry, not native exactly-once or an
owner-observed engine exploit. Preserve the legitimate already-consumed receipt
completion while preventing a second unsubmitted consumption/native cue.

**Original continuation, repaired below.** Trace initial direct caster/item inspection and
preparation reentry, shared per-hero journal ownership, current primary/alive
actor and exact input ownership around modifier/consumption boundaries, then
direct post-consumption cues/role reconciliation. Do not merely add another
Shop-only guard. Preserve the direct route's no-second-charge rule, original
modifier provenance, retained consumption/refund journal, observed-consumption
data settlement and safe cleanup. Reproduce native/query exceptions and changed
transaction ownership without deleting another owner's state or replaying
unknown native effects. Read shared hero guidance/current native API before
implementation; keep engine, multiplayer/VFX/audio acceptance pending. A104's
parent tests do not certify this distinct entry point.

**Research and scope.** Re-read shared hero guidelines, architecture/QA and
research/reference rules; trace both production ConsumeBlessing callers, actual
item class, ApplyBlessing, the existing thinker and rollback/settlement journal,
plus direct/Shop/initialization fixtures. Current installed steam.inf still gives
client/server6997. Fresh MCP API confirms GetCaster returns the owning NPC,
RemoveItem is void and deletes the exact input, HasModifier is Boolean, and
AddNewModifier returns a buff. Valve's RemoveItem page returns403; current primary
ModDota server API corroborates deletion semantics:
https://docs.moddota.com/lua_server/#CDOTA_BaseNPC . The installed/reference-only
native-item patterns already recorded in A104 remain context, not imported code.
No external code/assets imported or rights inferred. No hero skill, upgrade
mechanic, modifier ID, KV, particle or sound is replaced; no individual kit is
certified by this item transaction repair.

**Root repair.** Item cast token precedes IsNull/GetCaster; shared per-hero busy
preparing record precedes all native actor/item/modifier queries. Capture player
service, actor/input/options and attempted-modifier list. Validate the current
living primary hero and exact owned live input around preparation, reservation,
grant and one consumption submission. Check phase/identity after callbacks;
recursive direct/shared calls cannot overwrite preparation, and older callers
cannot clear newer ownership. Unknown native admission fails closed and releases
the matching preparation for independent retry. Shared admission covers the Shop
route too, preserving A104's paid receipt and no-duplicate-debit policy.

Track newly attempted modifiers before their native grant. Unknown/preexisting
presence and effects introduced before our first grant cause rejection without
removing them. An accepted-then-thrown grant remains recoverable from our own
attempt list. Side-effect-free preparation can retire data-only; funded or
partially granted work goes through the existing compensation/receipt journal.
Retain exact-input deletion observation and unknown-consumption reservations.
Direct native cues independently recheck current actor/live admission; delayed
completion does not depend on the expired cast token. Known consumption may
settle data after an inline result, but cannot emit new cues or reconcile roles
after losing admission. Optional query/observer/diagnostic errors cannot escape
or reopen a consumed item. Snapshot blessingEntryAuthorityVersion independently
as blessing-entry-authority-2026-11-29-1; all earlier versions unchanged. No new
manager/timer, price/cost, ability/modifier ID, resource/locale or progression.

**Reproduction/regression.** New71 cases use actual item, Aghanim manager,
Economy/Boons and explicit native adapters, requiring empty stderr/exit0 and
BLESSING_ENTRY_PASS. Initial67 cases against unmodified source give31 controls/
36 failures: %TEMP%/enfos-blessing-entry-before-2026-11-29.log. Add native grant
after-effect, unknown initial presence, externally introduced modifier and
deferred consumed-old-actor cases. Final fixture against exact a859800 item/
manager yields32 controls/38 failures/one new-version skip:
%TEMP%/enfos-blessing-entry-historical-final-2026-11-29.log. Preserve direct-route
40 total/20 protected funding in healthy, rejected and pending paths; it must
never charge/refund the already paid item again.

First four related suites give246/248:
%TEMP%/enfos-blessing-entry-first-2026-11-29.log. One older initialization fixture
lacks full primary actor/player-service methods. Complete its intended real hero;
preserve original timer/once-only grant/rollback assertions. The other failure's
explicit synthetic ApplyBlessing override adds a custom modifier then throws
without participating in the new ownership list. Have it record that deliberate
native-attempt substitute before injecting its unprintable error; preserve the
same no-lost-funding/owned-cleanup expectations. No production fallback guesses
ownership of preexisting effects to satisfy a thin mock. Final eight related
suites pass397 cases:
%TEMP%/enfos-blessing-entry-reviewed-2026-11-29.log.

**Final validation.** Full npm run check exits0 with zero failed checks; all192
Node files invoked (not semantic/engine coverage),46 shared Lua/23 audit cases
and existing wave-pressure/native-Boss source/mock gates pass:
%TEMP%/enfos-all-code-audit-2026-11-29-blessing-entry-final.log. Read-only resources
pass303 icons/318 literal paths:
%TEMP%/enfos-model-check-2026-11-29-blessing-entry.log. All7 protected contributor
sentinels (A019-only normalization),5 release artifact hashes and all17 map
records match after the final run. No source/test edits after that run starts;
only evidence documents are finalized for the atomic local commit.
Native6997 wrapper-field lifetime after
deletion, grant/removal/reentry timing, compensation, multiplayer/reconnect,
VConsole/VFX/audio and dense-wave cost remain owner PENDING. Deferred recovery
mutation boundaries still require separate review. No Dota control, real map/
release rebuild, remote Git push or Workshop upload. Whole-code goal stays active;
automated checks do not close all30 items, all56 kits or remaining system gates.

## A106 — P2 source repaired, owner runtime PENDING: deferred Blessing cleanup lifecycle and recovery ownership

**Source-positive evidence.** Use actual direct item/manager/Economy/Boons with
explicit native adapters. Refuse input consumption and modifier cleanup to
obtain an actual rollback journal containing this attempt's two fresh modifiers;
release its busy latch normally. Permit cleanup, then end Boons inside the first
HasModifier read of a later RecoverBlessingTransaction(hero) call. The function
checked lifecycle only before this read, so it still submits both native
RemoveModifierByName calls and clears the pending journal after the result.
Observe two additional cleanup submissions, both fresh modifiers absent and
original40 total/20 protected Lumber unchanged. Require empty stderr/exit0 and
SOURCE_PROBE_DEFERRED_BLESSING_CLEANUP_CONTINUES_AFTER_END:
%TEMP%/enfos-blessing-recovery-lifecycle-open-2026-11-29.log. Native callback timing
is modeled, not owner engine evidence. A105 entry admission does not guard this
separate deferred continuation.

**Original continuation, repaired below.** Trace recovery admission before native actor queries,
busy/record/item/options/modifier-list ownership, consumption observations,
receipt-only settlement and each rollback read/removal. Prevent a new deferred
native mutation after end/pause/actor loss, including native query and cleanup
reentry; preserve captured identities/context, existing pacing and newer ownership. Keep the
already-authorized immediate compensating path and observed-consumption data
settlement distinct. Never guess deletion, refund or repeat original consumption
to recover uncertain results. Reproduce actual thinker/parent integrations and
failures; retain owner-native6997 cleanup/reconnect/VFX/audio/performance gates.

**Research and scope.** Re-read actual item/Shop parents, manager entry, all
recovery phases, periodic caller and primary-selector contract; shared hero and
research/reference guidance applies. Current installed steam.inf still gives
client/server6997. Fresh MCP HasModifier is Boolean; RemoveModifierByName is void.
Current primary server API corroborates both:
https://docs.moddota.com/lua_server/#CDOTA_BaseNPC . Reference-only local Roshan
Defense2468947502 VPK SHA256
2030f46297d8d25c93fe1cf48b77a382d73aeaa1d2166c05771c81722cf42e2c:
ui/debug_panel.lua:382 toggles the native consumed-Scepter modifier using native
item creation/removal. It does not prove transactional rollback or reentry safety.
The earlier modifier_elite_creep/player-resource files have no modifier-removal
pattern applicable to this issue. No reference code/assets imported or rights
inferred. No hero skill, modifier ID, KV, precache, effect or sound changed.

**Root repair.** Acquire retained busy/token before native queries. Capture the
phase, exact input/options, settlement/success callbacks, consumed flag, player
service and attempted-modifier list identity/values. Bound recognized cleanup
names to the two existing grant IDs; invalid or injected names cannot authorize
arbitrary removal. Capture callback identity too: replacing the options object
or its callable fields during admission retires the old continuation. Matching
token release cannot clear newer ownership. Native/query errors retain recoverable
context without escaping through optional diagnostics.

Require live/unpaused/current living primary actor before each deferred native
cleanup. End/pause/death/actor/provider loss in a presence read blocks removal;
loss in a submitted removal permits observation but blocks the next mutation.
Unknown custom inspection still allows an independently admitted healthy peer
cleanup. Boolean global deletion/absence, observed-after-error removal and existing
one-second pacing remain; no native exactly-once cleanup claim. Immediate=true
retains the old exact-actor compensating allowances. A missing/unknown modifier
cannot be cleared merely because the native void call returned.

Preserve the distinction between native cleanup and data-only exact-input/
receipt observation: initial end/pause/death still defers, but an old living
actor can finish captured consuming/settling data in an active unpaused match.
Admitted deletion observation that itself raises the result can finish known
consumption without new native cues. A retained-input refund preserves exact
ordinary/protected funding and idempotence; no grant/input-consumption/payment
replay. Real OnThink rechecks lifecycle/provider after recovery and current actor
before/after role lookup; it cannot dispatch role/later-player writes after an
inner result. Snapshot blessingRecoveryLifecycleVersion independently as
blessing-recovery-lifecycle-2026-11-29-1; prior versions unchanged. No new timer/
manager, upgrade ID, asset/locale, price or progression rule.

**Reproduction/review.** New68 cases use actual direct/paid Shop/manager/Economy/
Boons and explicit native adapters. Require empty stderr/exit0 and
BLESSING_RECOVERY_PASS. Final fixture with exact b9f77de manager yields20 controls/
47 failures/one new-version skip:
%TEMP%/enfos-blessing-recovery-historical-final-2026-11-29.log. Initial generated
record assertions lacked whitespace before and; a forward-local funding helper
also resolved to a nonexistent global. Discard those fixture failures as source
evidence; move the helper after its local declaration and rerun the final exact
prior revision. The selected-player adapter also returns the primary only for
slot0, so actual periodic tests do not fabricate24 copies of the same hero.

First four related suites give179/224, including the fixture-local failures,
five prior native-query-count expectations and one real first-repair regression:
data-only old-living-actor completion was incorrectly gated as a new native
cleanup. Restore the established completion path, retaining strict current actor
admission for native rollback. Periodic healthy cases now observe24 slot visits
plus two actor-continuity checks; cold dead next tick adds24, a second healthy
tick adds26. Preserve same-context/grant/removal/once-only assertions and paused/
dead/end policy. Corrected four suites pass224:
%TEMP%/enfos-blessing-recovery-reviewed-2026-11-29.log. Two additional callback-
substitution probes fail before their source fix:
%TEMP%/enfos-blessing-recovery-callback-review-before-2026-11-29.log. Add actual
paid Shop known-consumption end and protected-refund pause integrations. Final
nine related suites pass465:
%TEMP%/enfos-blessing-recovery-related-final-2026-11-29.log.

**Final validation.** Full npm run check exits0, zero failed checks, all193 Node
files invoked (not semantic/engine coverage),46 shared Lua/23 audit cases and
existing wave-pressure/native-Boss source/mock gates pass:
%TEMP%/enfos-all-code-audit-2026-11-29-blessing-recovery-final.log. Read-only
resources pass303 icons/318 literal paths:
%TEMP%/enfos-model-check-2026-11-29-blessing-recovery.log. All7 protected contributor
sentinels (A019-only normalization),5 release artifact hashes and all17 map records
match after the final run. No source/test edits follow that run's start; only
evidence documents are finalized before the atomic local commit.
Owner6997 native deletion/removal/query/callback timing,
wrapper-field lifetime, multiplayer/reconnect/VConsole/VFX/audio and dense-wave
cost remain PENDING. Generic upgrade reconciliation retains separate gates.
No Dota control, real map/release rebuild, remote Git push or Workshop upload;
whole-code goal remains active, not certified by these source/mock cases.

## A107 — P2 generic controller source repaired, owner runtime PENDING: Aghanim actor/lifecycle and entitlement admission

**Source-positive evidence.** Actual UpdateHeroAghanimState, generic acquire hooks,
tracking maps and explicit native hero adapters from the existing reconciliation
suite. Hero initially owns Scepter and Shard; during HasScepter return its captured
true result while pausing, or make GetSelectedHeroEntity return nil. The existing
scope checks entity identity, tracking maps, pending Blessing and authoritative
end, but neither pause nor current primary actor. Both native AddNewModifier
submissions still occur, both generic modifiers become present and both tracking
rows become true for that actor. Require empty stderr/exit0 and
SOURCE_PROBE_GENERIC_AGHANIM_GRANTS_AFTER_INNER_PAUSE or
SOURCE_PROBE_GENERIC_AGHANIM_GRANTS_AFTER_ACTOR_LOSS respectively:
%TEMP%/enfos-aghanim-generic-pause-open-2026-11-29.log and
%TEMP%/enfos-aghanim-generic-actor-loss-open-2026-11-29.log. Native getter/reentry
timing is modeled, not an owner-observed engine exploit. A106's outer periodic
checks cannot authorize native writes inside this later shared reconciliation.

**Original continuation, repaired below.** Trace all production direct/spawn/periodic/item callers,
shared upgrade admission and ownership observations, generic grant/loss hooks,
role dispatch/native kit exceptions and bounded auxiliary reconciliation. Repair
shared actor/lifecycle authority at actual native mutation boundaries, preserving
acknowledged modifier ownership, pending Blessing isolation and same-object Init.
Do not merely rely on the periodic wrapper, erase newer ownership or blanket
rewrite hero kits. Read affected pilot dossiers and shared guidance if a skill/
upgrade behavior is changed; preserve current IDs and all56 kit distinctions.
Use source-positive probes, representative pilots and required owner-native/
VConsole/VFX/audio/reconnect/performance evidence before acceptance.

**Research/scope.** Trace the actual managed callers: periodic reconciliation,
Shop/consumable Blessing completion and Tools arena preparation. Respawn restores
through the periodic path; no new root-spawn manager is added. Read shared hero
guidance/reference, pilot instructions/dossiers for Sven, Witch Doctor, Oracle,
Necrophos and the current contributor Lich context. Preserve all existing skill
classifications and IDs; this is controller admission, not a kit conversion.
Installed build6997/SourceRevision11278692 (Nov25) remains current. Fresh MCP
HasScepter is Boolean, AddNewModifier returns a buff and SetActivated is void;
current primary API corroborates the existing calls:
https://docs.moddota.com/lua_server/ . Reference-only native item/modifier patterns
and exact Roshan Defense VPK hash are recorded in A106. No external code/assets
imported or rights inferred. Native engine callback/field behavior is not proven
by these signatures or by the archived hero dossiers.

**Root repair.** Reserve per-actor preparation before native queries/entity-key
lookup. Capture player service, selected living primary hero/ID, entity key and
in-flight/tracking maps; recheck lifecycle, all identities and pending Blessing
around the managed continuation. Nested entry before the old key latch cannot
start a second update. Preserve same-object Init and newer ownership on release.
Managed gain/loss hooks re-read the specific native upgrade entitlement before
their exact modifier addition/removal, including changes inside presence reads.
Retain actual observed modifier acknowledgement, separate Scepter/Shard retries,
after-effect errors, role/native-kit exceptions and no duplicate setters/grants.

Local native-slot presentation uses current actor and entitlement admission
before every existing rank/hidden/activation setter. Existing Witch Doctor
auxiliary reconciliation inherits the strengthened scope. Shared Lich creation,
presentation and retirement dispatch receive it too; each subsequent shared
setter is gated. Preserve one-rank slots/IDs and contributor hero files. Delegate
entry is guarded for Necrophos/DK/Jakiro/Vengeful, but their internal native steps
are not certified by this outer check; A108 proves a separate continuation gap.
Unscoped low-level hooks retain their preexisting trusted local Tools/test
contract; production event paths enter through the managed controller. No new
timer/service, upgrade numbers, level/point/rank curve, KV/asset/locale or profile
change. Snapshot aghanimAuthorityVersion independently as
aghanim-authority-2026-11-29-1. No blanket hero rewrite or new gameplay decision.

**Regression/review.** New65 cases require empty stderr/exit0 and
AGHANIM_AUTHORITY_PASS. Final fixture against exact ee955d3 manager gives13
controls/51 failures/one metadata skip:
%TEMP%/enfos-aghanim-authority-historical-reviewed-2026-11-29.log. First59 cases
gave13 controls/45 failures/one skip in the earlier historical-final log. Four initial
generated ownership assertions lacked whitespace before then; discard those
parse failures as production evidence and use the corrected historical rerun.
Add Oracle getter/setter lifecycle/actor cases and shared Lich presentation
boundaries. Core ownership, class, reentry and generic mutation cases preserve
the existing numeric effect and once-only assertions.

First three related suites give76/105:28 older reconciliation cases omit primary
class/player-service methods; one actual periodic case assumes the previous total
number of native selection queries. Complete intended real actors, select the
same-index second actor before its later eligible update, and assert actual24-
slot visitation with exact once-only effects for the real periodic controller.
Keep exact cold/stubbed paused/dead timing controls. Four suites then give114/158:
44 Witch Doctor auxiliary cases need the same primary metadata. With it and new
pilot cases,168/168 pass:
%TEMP%/enfos-aghanim-authority-pilots-2026-11-29.log.

Broader managed-caller integration initially gives539/551, twelve standalone
native-kit cases lacking complete match/primary context:
%TEMP%/enfos-aghanim-authority-integrations-2026-11-29.log. Use a shared test-only
primaryHeroFixture for Disruptor, DK, Gyrocopter, Kunkka, Lich, three Lion cases,
Magnus, Necrophos, Oracle and Vengeful Spirit. It fills only missing native
methods/context; preserve existing class/death/item/ownership behavior and every
numeric/slot/once-only assertion. DK's server case replaces its synthetic
client-only IsAlive trap with the real server API; separate client tests keep
their traps. The shared Lua selected Sven fixture receives complete metadata
too. Final integration batch passes551:
%TEMP%/enfos-aghanim-authority-integrations-2-2026-11-29.log. All46 shared Lua cases
pass with explicit marker/empty stderr:
%TEMP%/enfos-aghanim-authority-shared-lua-2026-11-29.log.

**Final native-property review.** The first full run passes, but review exposes
six Oracle/Lich unknown-property cases in the shared presentation loops. A nil
level/hidden/activation observation could still authorize setters. All six fail
before the typed observation repair:
%TEMP%/enfos-aghanim-authority-property-review-before-2026-11-29.log. Current MCP
GetLevel returns int and IsHidden returns server-side bool. Require finite
nonnegative integer levels and Boolean presentation state before writes; required
failures stay visible after releasing matching preparation/in-flight ownership.
Keep acknowledged prior writes, never turn an unknown value into a requested
state. All six pass; final managed-caller integration now passes557:
%TEMP%/enfos-aghanim-authority-integrations-final-2026-11-29.log. The earlier full
run is not final-source evidence; rerun all checks after this source change.

**Final validation.** Final full npm run check exits0, zero failed checks, all194
Node files invoked (not semantic/engine coverage),46 shared Lua/23 audit cases
and existing wave-pressure/native-Boss source/mock gates pass:
%TEMP%/enfos-all-code-audit-2026-11-29-aghanim-authority-final-2.log. Read-only
resources pass303 icons/318 literal paths:
%TEMP%/enfos-model-check-2026-11-29-aghanim-authority-final.log. All7 protected
contributor sentinels (A019-only normalization),5 release artifact hashes and
all17 map records match after this final run. No source/test edits follow the
second full run's start; only evidence documents are finalized for local commit.
Four representative source pilots do not establish owner6997 native timing,
upgrade behavior, wrapper lifetime, VConsole/VFX/audio/reconnect or dense-wave
performance acceptance. Delegated helper continuations remain open, including
A108. No Dota control, map/release rebuild, remote Git push or Workshop upload;
whole-code goal stays active.

## A108 — P2 source repaired, owner runtime PENDING: Necrophos Shard acquisition and exact bridge binding

**Source-positive evidence.** Actual managed UpdateHeroAghanimState with A107
entry admission delegates to actual necrolyte/shard.Reconcile. Start a current
primary Necrophos with consumed Shard, trained Q rank1 and no native Pulse
provider/bridge. End Boons inside Q:GetLevel while returning its captured1, or
pause there. The delegated helper has no fresh lifecycle/actor check: it creates
the native Pulse provider, trains/hides/deactivates it, adds the provider bridge
and exposes/trains Death Seeker after the inner result. Observe three total
AddAbility calls (two original aliases plus this new provider), one bridge,
provider rank1/hidden/inactive and seeker rank1/visible/active. The outer managed
scope later retires without generic tracking, but cannot authorize those earlier
internal writes. Require empty stderr/exit0 and
SOURCE_PROBE_NECRO_SHARD_PROVIDER_CREATED_AFTER_INNER_END or
SOURCE_PROBE_NECRO_SHARD_PROVIDER_CREATED_AFTER_INNER_PAUSE respectively:
%TEMP%/enfos-necro-shard-provider-end-open-2026-11-29.log and
%TEMP%/enfos-necro-shard-provider-pause-open-2026-11-29.log. An initial generated
pause callback missed whitespace before end; correct it and rerun both probes.
Do not count that parse failure as native/source evidence.

**Original continuation, repaired below.** Read the Necrophos dossier/current native source and
bridge/query contracts. Trace all direct and managed helper callers, preparation,
exact ability/caster identity, current actor/consumed entitlement and each native
creation/modifier/setter boundary. Preserve KEEP Death Seeker/native presentation,
trained-Q requirement, capped native provider rank, one bridge and current Q
special routing; no duplicate innate/provider, damage/regen rebalance or guessed
C++ behavior. Review the analogous DK/Jakiro/Vengeful/Lich delegate internals
contextually, not by blanket rewrite. Prove representative source regressions and
retain owner-native6997/VConsole/impact/VFX/audio/reconnect/performance gates.

**Research/classification.** Read the Necrophos instructions/dossier, shared
hero contract/reference and research protocol before implementation. Record KEEP
before code: native Death Seeker owns casts, targeting, projectile, ethereal,
VFX/audio and cleanup. Re-read installed scripts/npc/heroes/npc_dota_hero_necrolyte.txt
through MCP on build6997/SourceRevision11278692. It still declares MaxLevel1,
IsGrantedByShard1 and SubAbilityNames=necrolyte_death_pulse; native Pulse retains
four damage/heal ranks, radius500 and projectile speed400. No KV, numerical or
asset change. Fresh MCP AddAbility returns a handle, FindAbilityByName returns
handle|nil on both realms, Buff:GetCaster/GetAbility are nullable on both realms
and GetAbilityDamage is server-only. Current primary API corroborates the calls:
https://docs.moddota.com/lua_server/ . Reference-only WORLD OF DOTA2880603428,
heroes/npc_dota_hero_necrolyte_custom/necrolyte_death_seeker_custom.lua changes
talent-driven costs/targeting and implements a custom active. It is not proof of
the native bridge; no code/assets imported and permission/revision is not inferred.

**Root repair.** The existing helper takes a synchronous per-hero token before
native queries. Independently validate server execution, current living primary
actor/player service, exact hero kit, Boolean consumed flags matching the supplied
snapshot, current Q/owned-alias/caster identity and Q-rank snapshot. The managed
caller passes its own admission too. Check again before every native allocation,
bridge grant or setter; old/new helper ownership and nested entry cannot race or
clear one another. Native result/phase regression never resumes an ended match.

Unknown/deleted/nonboolean/foreign alias observations cannot authorize creation
or writes. Known absence permits one allocation; ignore the factory return for
acknowledgement and inspect its actual owned slot. Accepted-then-thrown/nil-return
slots or bridge effects are reused; late failed lookup holds observed work until
fresh evidence, without blind duplicate allocation. Require exact bridge parent,
caster and current Enfos Q; do not refresh/delete a foreign or uncertain bridge.
Preserve one provider/bridge, trained Q and capped native rank4. Hide/deactivate
the private provider before training; verify typed postconditions and complete
readiness before enabling the seeker. Untrained Q/lost Shard disables it while
keeping aliases; later retry skips accepted setters. Validate complete retirement
state too, since a later native setter can disturb an earlier presentation field.

Read-only override context captures exact current Q/provider/parent/caster,
input key and rank; recheck after the value getter. Unknown/stale/foreign or
nonfinite observations return0, never an invented value. Preserve current Q1/Q10
inputs (100/550 damage,70/238 heal in these fixtures), four allowed keys and
server-only damage access; client heal queries still work. No new primary/server
gameplay lookup is introduced into client property queries. Genuine server errors
are bounded per outage and protected against failed/unprintable diagnostics;
normal foreign queries cannot reset the warning latch, a verified healthy value
can. Client failures never call server diagnostics. Retain existing readiness
tracing as an optional post-confirmation observer. No new service/timer, cast
implementation, regen/damage/rank/point balance, talent/profile, KV/resource or
localization change. Config snapshots the independent data-only
necroShardReconciliationVersion=necro-shard-reconciliation-2026-11-29-1.

**Regression/review.** New88 cases require empty stderr/exit0 and
NECRO_SHARD_LIFECYCLE_PASS. Final fixture against exact e2293a9 helper gives14
controls/73 failures/one metadata skip:
%TEMP%/enfos-necro-shard-lifecycle-historical-final-2026-11-29.log. An initial
detached-provider case used a top-level return before the finish marker; discard
that parse failure, fix the target handle and use the corrected final historical
rerun. Before source edits, corrected74 cases give14 controls/60 failures:
%TEMP%/enfos-necro-shard-lifecycle-before-corrected-2026-11-29.log.

First four related suites give168/169, with all74 new cases passing:
%TEMP%/enfos-necro-shard-lifecycle-first-2026-11-29.log. The legacy fixture omitted
native Buff:GetCaster and produced nil instead of Boolean absent HasModifier.
Complete those APIs using the actual captured caster and explicit Boolean state;
preserve every numeric/slot/provider/bridge/client assertion. Initial broader
batch gives640/641 before the Boolean correction. Five review cases expose old
truthy liveness acceptance of nil IsNull, including read-only routing:
%TEMP%/enfos-necro-shard-liveness-review-before-2026-11-29.log. Require Boolean
false for a live handle. Server-query error reporting also fails its before-fix
probe: %TEMP%/enfos-necro-shard-query-review-before-2026-11-29.log. Add bounded
server-only outage reporting, preserving safe client/foreign-query behavior and
optional existing trace calls. A final native-loss setter probe fails before
complete retirement-state observation:
%TEMP%/enfos-necro-shard-loss-review-before-2026-11-29.log. Final managed/native
integration passes645:
%TEMP%/enfos-necro-shard-lifecycle-related-reviewed-final-2026-11-29.log.

**Final validation.** npm run check exits0 with zero failed checks and all195
Node test files invoked (invocation inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-29-necro-shard-final.log. The shared Lua/audit,
wave-pressure and installed-data native Boss preparation/toggle regressions also
pass. Read-only model/resource check passes303 ability icons/318 literal paths:
%TEMP%/enfos-model-check-2026-11-29-necro-shard.log. After the full run, all7
protected contributor hashes match (the prior committed A019 constant-normalizing
comparison is retained for hero_kit_regressions.lua), all5 real release artifact
hashes match and node tools/check_map.mjs confirms all17 recorded files unchanged.
No source/test edit occurred after the final full run started; subsequent edits
only record evidence.

**Validation boundary.** Owner6997 native provider/bridge constructor and partial
state behavior, actual C++ query/impact damage and healing, root/death/target loss,
cold VFX/audio, selection/reconnect and dense-wave profiling remain PENDING.
Source/mocks do not establish impact damage or engine atomicity. No Dota control,
real map/release rebuild, remote Git push or Workshop upload. Other delegated
helpers still need contextual review; whole-code goal stays active.

## A109 — P2 source repaired, owner runtime PENDING: DK Fireball inner authority and stored Shard

**Source-positive evidence.** Actual UpdateHeroAghanimState delegates to actual
DK ReconcileFireball for a current living primary with owned Enfos R/consumed
Shard and no Fireball. The native AddAbility adapter installs the exact slot,
then ends Boons or pauses. Old inner code continues through all three setters:
rank1, visible, active. Outer tracking retires but cannot stop those writes.
Empty stderr/exit0 plus SOURCE_PROBE_DK_FIREBALL_TRAINED_AFTER_INNER_END/PAUSE:
%TEMP%/enfos-dk-fireball-end-open-2026-11-29.log and
%TEMP%/enfos-dk-fireball-pause-open-2026-11-29.log. Separately, actual HasShard
falls through to stored inventory for owned DK despite the native consumed-grant
contract. The added inventory-only regression fails before the detection repair:
%TEMP%/enfos-dk-fireball-inventory-review-before-2026-11-29.log.

**Research/classification.** Read shared/DK instructions, complete dossier and
relevant hero reference/research/licensed-reference rules. Record Shard Fireball
KEEP before implementation. Fresh installed scripts/npc/heroes/npc_dota_hero_dragon_knight.txt
on build6997/revision11278692 declares native rank1, IsGrantedByShard1, hidden
point/AoE, magical/nonpiercing, cooldown20/mana80/range600, radius275/damage85,
duration6/interval0.5/linger2 and cast animation5. Do not change these values or
cast/native presentation. Fresh AddAbility API is server-only and returns an
ability; current primary API https://docs.moddota.com/lua_server/ corroborates it.
WORLD OF DOTA2880603428, modifiers/talents/npc_dota_hero_dragon_knight/modifier_dragon_knight_4.lua
is REFERENCE_ONLY: grants/levels via talents, swaps Wyrm's Wrath, refreshes beyond
one native rank. Reject that mechanism here; it does not prove Enfos authority or
current engine acceptance. Exact revision/license unavailable; no code/assets
copied and no reference game run.

**Focused repair.** The existing helper reserves its actor token before native
queries. Actual managed caller propagates captured Shard admission. Independently
require current living primary/service/live-unpaused phase and exact paid R,
native slot/name/caster identities before writes. Direct Tools-only calls retain
the explicit Boolean grant contract but also require current-actor/lifecycle
admission; every production helper call is managed. Unknown/foreign/deleted slots
cannot authorize replacement. Inspect the held slot after allocation, including
throw/nil after effect; reuse known partial effects. Typed finite integer ranks
and Boolean presentation are observed after each setter and as a complete group;
refused/unknown work remains pending. Retry only missing state, never reset native
cooldown/paid R or allocate again over an existing slot. Shard loss hides and
deactivates without removal/retraining. Owned DK detection requires consumed
Shard instead of inventory storage. Keep optional existing readiness tracing and
bounded failure diagnostics; a healthy completion clears the warning latch.

No Restore/RefreshDragonBlood/RefreshWyrmsWrath/FormProvider, native scaling,
cast/impact/resource/KV/localization/point/balance change. The data-only snapshot
adds dkFireballReconciliationVersion=dk-fireball-reconciliation-2026-11-29-1.
Other delegate internals and other DK restoration/cast boundaries remain separate
open review work; this unit does not certify them.

**Regression/review.** New fixture executes actual helper and actual manager,
requires empty stderr/exit0 plus DK_FIREBALL_LIFECYCLE_PASS. Initial47 cases
needed two fixture corrections: snapshot must pass difficulty/team counts, and
later-property interruption compares writes after its callback rather than
rejecting earlier completed writes. Corrected before-fix47 gives5 controls/42
failures: %TEMP%/enfos-dk-fireball-lifecycle-before-corrected-2026-11-29.log.
Initial four-suite integration gives162/164 with all47 new cases passing:
%TEMP%/enfos-dk-fireball-lifecycle-first-2026-11-29.log. Two old standalone DK
fixtures have a strict modifier-link adapter that only accepts DK names; actual
Boon lifecycle now links its two existing classes. Complete those exact accepted
name/path pairs, native hidden/active getters and missing primary-hero APIs,
retaining original DK link/numerical/provider/cast/cooldown assertions. Add the
separately failing stored-Shard regression before its source fix. The broad related batch passes885:
%TEMP%/enfos-dk-fireball-lifecycle-related-2026-11-29.log. Five final review cases
cover client entry, replaced token, unknown lookup after allocation, disturbed
loss presentation and protected bounded diagnostics. Final53/53 pass:
%TEMP%/enfos-dk-fireball-lifecycle-reviewed-2026-11-29.log. Final fixture loading
both helper and manager from exact86c3b36 gives6 controls/46 failures/one metadata
skip: %TEMP%/enfos-dk-fireball-lifecycle-historical-final-2026-11-29.log. No source
change followed the related batch; final tests add coverage.

**Final validation.** npm run check exits0, zero failed checks, all196 Node test
files invoked (inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-29-dk-fireball-final.log. Shared46 Lua behavior,
audit,48 normal-wave pressure and all12 installed-data native Boss preparation/
toggle fixtures pass. No source/test edit followed the final full run's start;
subsequent edits only record evidence. Post-run all7 contributor sentinels match
(retain the prior A019 constant-normalized hero_kit_regressions.lua comparison),
all5 real release artifact hashes match, and node tools/check_map.mjs confirms
all17 recorded files unchanged. No resource/precache/asset changes; reuse A108's
same-build read-only303-icon/318-literal-path evidence, not a new rendering pass.

**Acceptance boundary.** Source callbacks are modeled interruptions, not native
C++ timing evidence. Actual Fireball grant/loss/mid-form and client/HUD behavior,
engine allocation/partial-state observation, casts/damage/AoE, cold VFX/audio,
reconnect and dense-wave profiling remain OWNER_RUNTIME PENDING. No Dota control,
map/release rebuild, remote Git push or Workshop upload. Whole-code goal active.

## A110 — P2 source repaired, owner runtime PENDING: Jakiro paired Frost and direct cooldown authority

**Source-positive evidence.** Actual managed UpdateHeroAghanimState delegates to
actual jakiro/e_pair.Reconcile. A current living primary has trained Liquid Fire
rank1, no Frost, no Shard, Fire cooldown3s/Frost0s. AddAbility installs Frost,
then ends Boons or pauses. The helper still sets rank1/visible/active, and actual
MirrorCooldown starts Frost's cooldown3s. Thus three native presentation/rank
writes and one cooldown write occur after the inner result, although the outer
managed scope later retires. Require empty stderr/exit0 and
SOURCE_PROBE_JAKIRO_FROST_AND_COOLDOWN_WRITTEN_AFTER_INNER_END/PAUSE:
%TEMP%/enfos-jakiro-pair-end-open-2026-11-29.log and
%TEMP%/enfos-jakiro-pair-pause-open-2026-11-29.log. These are source interruption
models, not native timing certification.

**Initial next focused work (implemented below).** Jakiro shared/hero instructions and complete dossier read;
fresh build6997 hero source read through MCP. Trace both managed reconciliation
and E OnUpgrade/direct MirrorCooldown call sites, exact Fire/Frost caster/slot and
paid-rank ownership, complete grant/readiness and ordinary/shared versus Shard
cooldown transitions. Research native LinkedAbility/current resource rules and
reference implementations before code. Preserve TUNE paired baseline Frost,
E0–10 rank derivation,49 ordinary points, native-inspired orb/record/resource/
visual ownership and existing cooldown policy; classify before implementation.
Do not silently recast it as a Shard-granted ability or rewrite Q/W/R/D. Check
reentry, partial factory/setter effects, unknown observations, lost selected
actor/phase and actual source-positive regressions. Reopen only the affected
source boundary; owner's historical basic Jakiro gameplay smoke does not certify
these new interruption cases. Gameplay/VFX/audio/cooldown/reconnect/performance
acceptance remains owner PENDING. No Jakiro source edit in A109.

Read-only continuation research: build6997 native Fire/Frost definitions declare
reciprocal LinkedAbility, AbilityManaCost20 and shares_cooldown1, both overridden
to0 by special_bonus_shard. Fresh SDK reports StartCooldown(float):nil and
GetCooldownTimeRemaining():float as server-only; this does not prove elapsed-time
acknowledgement semantics. Reference-only WORLD OF DOTA2880603428,
heroes/npc_dota_hero_jakiro_custom/jakiro_liquid_fire_custom.lua explicitly spends
its peer's cooldown unless a talent marker is present. It contains duplicate
OnOrbFire definitions and even routes failed orbs to impact; do not import those
policies. Exact source revision/license unavailable, no code/assets copied or
reference game run. Current e.lua calls Reconcile from OnUpgrade and MirrorCooldown
from SyncLinkedCooldown; direct orb callers also need contextual tracing before
a focused repair. Retain the owner-controlled engine acceptance boundary.

**A110 implementation/classification.** Re-read current Git/source and relevant
shared/hero/research contracts; prior turn is progress (two validated local commits
plus A110 source-positive evidence), not a blocked or completed audit. Record TUNE
paired E before implementation. Fresh native hero source still has reciprocal
LinkedAbility, ordinary mana20/shares_cooldown1 and Shard overrides0. Fresh SDK
confirms server-only cooldown APIs and pause-aware GetGameTime; fresh primary API
https://docs.moddota.com/lua_server/ corroborates method availability. GameTime is
not used for a retained duration journal or guessed timing repair. Preserve all
native-inspired effects/orb records/resources/numbers and existing49-point budget.

The existing e_pair module shares private actor/slot observation for reconciliation
and direct synchronization. Reserve synchronous hero ownership before actor reads;
reserve the source ability before a direct caster query, then serialize both
cooldown directions on the captured hero. Require current living primary, exact
services/live-unpaused phase, Fire/Frost name/caster/held slots, captured paid rank
and parent admission before every write and before final acknowledgement. Actual
managed caller passes scope.owns; actual E OnUpgrade uses the same direct repair.
No blanket rewrite or extra service/timer/scan.

Unknown, deleted or foreign aliases cannot authorize replacement. Observe the
actual Frost slot after allocation even if the native return is nil or throws
after effect; reuse accepted partial effects. Frost's stable identity is bound
before preparation; bind its desired derived rank only after observed training.
Typed finite integer ranks/Boolean presentation and final group reads prevent
false acknowledgement, while retry skips accepted setters. Untrained E hides/
deactivates baseline Frost without removing it or changing paid points.

Direct cooldowns require a currently held, trained Fire/Frost and fresh physical
Shard policy. Ordinary synchronization only raises the shorter current clock to
the longer one, with finite nonnegative native arguments and observed postcondition.
Nil native return is not failure evidence; throw after effect can still be
acknowledged from actual clocks. Refused/unknown or disturbed group state remains
pending, with no saved duration replay on later attempts. Shard keeps independent
clocks; losing it shares the longer current clock on a fresh attempt. Optional
existing readiness trace and bounded diagnostics cannot reject healthy state or
strand tokens. Snapshot the independent data-only
jakiroPairReconciliationVersion=jakiro-pair-reconciliation-2026-11-29-1.
No cast/funding/impact/resource/KV/localization/asset/damage or progression change.

**Regression/review.** Initial57 new cases against old source give6 controls/51
failures: %TEMP%/enfos-jakiro-pair-lifecycle-before-2026-11-29.log. Actual helper/
manager fixtures require empty stderr/exit0 and JAKIRO_PAIR_LIFECYCLE_PASS.
First four suites give152/153, all57 new cases pass:
%TEMP%/enfos-jakiro-pair-lifecycle-first-2026-11-29.log. The old paired-Frost fixture
returns nil for live hero/ability IsNull and omits native primary/match APIs.
Complete exact Boolean liveness and missing primary APIs using the existing
fixture helper; preserve all ranks/resource/funded-record/per-instance damage/
client/cooldown assertions and strengthen stderr checking. No numeric expectation
is weakened. The broader batch with eight review cases passes774:
%TEMP%/enfos-jakiro-pair-lifecycle-reviewed-2026-11-29.log.

A final review reproduces false independent-clock acknowledgement when Shard is
lost inside its native entitlement query:
%TEMP%/enfos-jakiro-pair-shard-loss-review-before-2026-11-29.log. Recheck the true
branch too; changed policy retires without native writes and a fresh attempt
shares current clocks. Four related suites pass162 after that repair:
%TEMP%/enfos-jakiro-pair-lifecycle-related-final-2026-11-29.log.

**Bounded source cost review.** The first uncommitted guard draft repeats full
primary/parent checks inside nested read helpers. Instrument the same fixed
fixture's native adapters, excluding initial preparation: direct synchronization
3615 calls and unchanged reconciliation9276 calls:
%TEMP%/enfos-jakiro-pair-query-cost-before-2026-11-29.log. Replace recursively
composed rank checks with bounded captured bindings. Field reads use local
identity/rank/lifecycle observation; every mutation and final acknowledgement
still executes complete current-primary/parent authority. Intermediate draft is
2194/5346, then740/1288; final identity binding below is740/1406:
%TEMP%/enfos-jakiro-pair-query-cost-final-2026-11-29.log. These are modeled call
counts versus the first unpublished repair draft, not a speed/FPS claim against
the old unguarded game. Real dense-wave/per-attack engine cost remains PENDING.
Four-suite interruption coverage passes162 after query reduction:
%TEMP%/enfos-jakiro-pair-lifecycle-query-reviewed-final-2026-11-29.log.

A final slot-binding review initially replaces Frost in the first actor query,
before capture; that can legitimately prepare the newly observed slot. Do not
count the original fixture failure as a stale-setter reproduction:
%TEMP%/enfos-jakiro-pair-slot-binding-review-before-2026-11-29.log. The first broad
run with that case gives775/776, solely this fixture failure:
%TEMP%/enfos-jakiro-pair-lifecycle-reviewed-final-2026-11-29.log. Correct the trigger:
arm replacement from the captured Frost hidden getter, then replace during the
following write admission. A source-positive preload of the uncommitted draft
with only Frost binding removed requires empty stderr/exit0 and
SOURCE_PROBE_STALE_FROST_SETTER_AFTER_REPLACEMENT:
%TEMP%/enfos-jakiro-pair-slot-binding-review-corrected-before-2026-11-29.log.
An initial preload failed to remove the CRLF text; normalize before the exact
replacement, require the expected source line and rerun. Discard the unsuccessful
preload as evidence. Bind exact Frost identity before preparation and its rank
after observed training, retaining full write admission. Corrected focused test
passes: %TEMP%/enfos-jakiro-pair-slot-binding-reviewed-2026-11-29.log. Final67 new
cases pass in163 related integrations:
%TEMP%/enfos-jakiro-pair-lifecycle-confirmed-final-2026-11-29.log. Final fixture loading helper and manager from exact948acdb gives6 controls/60
failures/one new-version skip:
%TEMP%/enfos-jakiro-pair-lifecycle-historical-confirmed-2026-11-29.log.

**Final validation.** npm run check exits0 with zero failed checks; all197 Node
test files are invoked (inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-29-jakiro-pair-final.log. Shared46 Lua behavior,
audit,48 normal-wave pressure and all12 installed-data native Boss preparation/
toggle fixtures pass. No source/test edit followed the final full run's start;
subsequent changes only record evidence. Post-run all7 contributor sentinels
match (retain prior A019 constant normalization for hero_kit_regressions.lua),
all5 actual release artifact hashes match, and node tools/check_map.mjs confirms
all17 recorded files unchanged. No resource/precache/asset changes; reuse A108's
same-build read-only303-icon/318-literal-path evidence, not a new rendering pass.
Re-run both A111 probes against this final source after the full run: the paired
helper submits no late cooldown, but unchanged manual OnSpellStart still attacks.

Source-positive tests do not prove native clock precision, C++ atomicity,
engine orb/cast/funding order, VFX/audio, client HUD, reconnect or dense-wave
acceptance. Owner's older basic gameplay smoke stays recorded; new acceptance
remains PENDING. No Dota control, release/map rebuild, remote push or Workshop
upload. Whole-code goal remains active.

## A111 — P2 source repaired, owner runtime PENDING: Jakiro new manual/autocast orb admission

Actual current E OnSpellStart calls SyncLinkedCooldown but ignores its result,
then checks only live handles/teams before PerformAttack. With actual repaired
A110 MirrorCooldown, pause or EndMatch inside Fire's native remaining-cooldown
read. The helper submits no cooldown write, but actual OnSpellStart still invokes
one PerformAttack afterwards. The test's exact target remains alive/hostile and
manual_target is cleared afterwards; require empty stderr/exit0 plus
SOURCE_PROBE_JAKIRO_MANUAL_ATTACK_AFTER_LINKED_END/PAUSE:
%TEMP%/enfos-jakiro-manual-end-open-2026-11-29.log and
%TEMP%/enfos-jakiro-manual-pause-open-2026-11-29.log. These are source interruption
models, not owner engine evidence. A110 does not change e.lua or e_frost.lua.

Next trace complete manual/autocast entry, actual engine funding/record ownership,
UseResources/PerformAttack callbacks, existing projectile/landed/dead-caster rules,
source/target/rank/selected-primary authority and bounded manual token cleanup.
Research native attack/resource APIs and meaningful representative source
regressions before a focused repair. Preserve paid E/Frost rank derivation,
ordinary/shared versus Shard cooldown policy, one native resource owner and
funded flight snapshots; do not silently refund unknown engine payment, duplicate
charges/attacks, discard valid already-fired records or replace orb identity.
Keep manual/automatic admissions distinct from already-launched impact/burn
lifetime. No source fix or new engine/whole-Jakiro certification is claimed here.

A111 read-only continuation research: fresh SDK confirms PerformAttack's target
plus seven Boolean arguments (orb/procs/skip cooldown/ignore invis/projectile/fake/
never miss) and four-Boolean UseResources, both server-only and returning nil.
Current E SyncLinkedCooldown itself discards MirrorCooldown's new Boolean result;
therefore merely branching on the old wrapper's return would reject healthy
casts. Existing manual regression requires one engine-funded ordinary projectile
attack, no second UseResources, no impact on miss/missing event/deleted ability or
target, and a cleared one-use token. Existing record regression requires saved
launch values, one resource spend, exact target/record, miss/terminal cleanup,
no duplicate impact and valid caster death preserving an already-funded flight.
These are required invariants for the next repair, not engine acceptance or a
new policy to discard already-launched attacks. No A111 source edit yet.

**A111 implementation,2026-11-29/30.** Prior goal turn is progress: fa81e8c
records A110 plus source-positive A111. Reinspect Git/current source and actual
manual/Frost/modifier/visual/funding/record callers. Read shared/Jakiro/technical
reference/research contracts and preserve contributor work. Record TUNE before
code. Fresh installed Jakiro hero file remains build6997/revision11278692; current
SDK confirms PerformAttack target/seven Booleans and four-Boolean UseResources,
both server-only/nil-return. Fresh https://docs.moddota.com/lua_server/ corroborates
API shape. Reference-only Boss Survival Adventure1571786267,
heroes/generic/modifier_generic_orb_effect_lua.lua inserts records after resource
submission and comments out its server guard. It illustrates terminal record
ownership but does not establish safe Enfos admission/payment/ordering. Exact
revision/license unavailable; no code/assets imported and no reference game run.

**Root repair.** Common manual admission reserves before getters, captures exact
services/actor/source/target/rank and rechecks current living primary, exact held
Fire/Frost, hostile live target, known silence/disarm and live-unpaused phase
before linked synchronization and native attack. Return the linkage result.
A synchronous dispatch receipt, not a loose visual pointer, owns one free manual
record claim. Keep existing seven native attack flags and ordinary projectile/
proc/cooldown behavior. Native already paid manual casts; do not call UseResources,
automatically retry or guess a refund. Owned receipt cleanup survives native
before/after-effect errors and cannot clear a replacement owner's receipt.

Frost's wrapper had an earlier cursor query before common reservation. A new
focused case fails before removing that query:
%TEMP%/enfos-jakiro-frost-manual-reentry-review-before-2026-11-29.log. Delegate
straight to common admission, which still rejects Frost buildings.

Automatic entry reserves modifier ownership before parent/ability/snapshot reads,
captures services, exact event fields and record-table identity, and rechecks
eligibility before a new native payment. Reserve the record before snapshot
callbacks, preventing nested second spends. A known successful synchronous
UseResources call marks funded; thrown calls hold an uncertain record until native
terminal cleanup, with no impact/replay/refund. A landing during submission is
queued until funding succeeds. Keep one normal automatic debit, saved launch
values, valid caster death preserving known funded flights, and existing miss/
record-destroy/modifier teardown cleanup. Optional trace errors cannot roll back
accepted work; genuine required failures are bounded and release owned locks.

Three observation review cases fail before requiring known-false silence/disarm
and finite numeric snapshot fields/positive durations and tick:
%TEMP%/enfos-jakiro-orb-observation-review-before-2026-11-29.log. Native getters
with unknown/nonfinite data cannot authorize a charge. Two further review cases
replace a fully valid player/rules service in the first modifier query:
%TEMP%/enfos-jakiro-orb-service-capture-review-before-2026-11-30.log. Capture both
services before that query and include them in entry ownership, rather than
adopting a new context after an old event has begun.

No cast replacement, asset/precache/animation/SFX/damage/rank/point or
localization change, new service/timer/scan/profile/talent, manual second spend or
new automatic recovery path. Snapshot independent data-only
jakiroOrbAdmissionVersion=jakiro-orb-admission-2026-11-29-1. No Dota control,
actual map/release rebuild, remote push or Workshop upload.

**Regression/fixture review.** Initial49 cases against old source give8 controls/
41 failures: %TEMP%/enfos-jakiro-orb-admission-before-2026-11-29.log. First seven
suites give118/123, all49 new cases pass:
%TEMP%/enfos-jakiro-orb-admission-first-2026-11-29.log. Five old standalone
fixtures omit native selected-hero/class/slot methods, use an arbitrary 'jakiro'
unit ID, return nil for live target/building state or isolate manual funding
without a successful linked component. Complete missing APIs using existing
primaryHeroFixture, canonical IDs and explicit dependency stubs in isolated
manual/resource units; actual linkage stays covered by real integration. Keep all
resource/attack-flag/rank/damage/flight/miss/client assertions. Finite schema
review replaces two irrelevant empty snapshot placeholders with explicit valid
fields, preserving cost assertions. Do not weaken production admission to fit
incomplete mocks. Add the separately failing Frost reentry and observation/service
cases before their source repairs. Broad Jakiro batch first passes140, then143;
final actual shared/hero integration passes831:
%TEMP%/enfos-jakiro-orb-admission-final-related-2026-11-30.log. Final55 new cases
loading both old E/Frost files from exactfa81e8c give8 controls/46 failures/one
new-version skip:
%TEMP%/enfos-jakiro-orb-admission-historical-final-2026-11-30.log.

The first full run invokes198 Node files but exits1 for the all-roster smoke's
old manual/autocast block:
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-orb-final.log. That block reuses the
preceding Medusa hero for Jakiro's Fire, creates a fresh ability on every name
lookup, omits current-player/rules APIs and has no native IsNull on the fresh
ability. Do not loosen production authority or its burn/resource assertions.
Use a scoped selected Jakiro, stable exact Fire/Frost slots and native actor/
phase/liveness APIs, restoring global fixtures afterwards. Preserve all attack
flags, cooldown, mana, no-instant-hit, burn slices, slow and later Medusa/Chrono
assertions. Initial fixture completion still omits Fire:IsNull and fails; complete
that native method too. Corrected tools/test_real_abilities.mjs passes all ten
rank invocations,177 Lua abilities/103 native owner-pending entries and179 modifier
mocks (inventory, not engine acceptance):
%TEMP%/enfos-jakiro-orb-all-roster-fixture-final-2026-11-30.log. No production
change after the initial full run; the final repeat includes this fixture repair.
**Final validation.** Confirmed npm run check exits0, zero failed checks and
all198 Node test files invoked (inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-orb-confirmed-final.log. Shared46 Lua
behavior, audit,48 normal-wave pressure and all12 installed-data native Boss
preparation/toggle fixtures pass. No source/test edit followed the confirmed
run's start; subsequent changes only record evidence. Post-run all7 contributor
hashes match (retain prior A019 constant normalization for hero_kit_regressions.lua),
all5 real release artifact hashes match, and node tools/check_map.mjs confirms
all17 recorded files unchanged. No resource/precache/asset change; reuse A108's
same-build read-only303-icon/318-literal-path evidence, not a rendering pass.
Automatic success is source/mock
acceptance only; nil native return does not independently prove engine charge,
constructor/record event order or rendering.

**Acceptance boundary.** Actual current-build manual engine debit, automatic
resource acknowledgement, synchronous/late/secondary attack/record and projectile
property order, interrupted/native exception cases, Cold VFX/audio, client HUD,
multiplayer/reconnect and dense-wave profiling remain owner PENDING. Preserve the
older basic gameplay smoke without upgrading it to these new gates. A112 below
records separate policy/derived-rank source gaps. Whole-code goal stays active.

## A112 — P2 source implemented; owner runtime PENDING: Jakiro Shard and paid Frost authority

Current actual GetManaCost/HasShard plus direct MirrorCooldown treat a stored,
unconsumed inventory Shard as an upgrade. With no consumed permanent marker,
stored item makes both Fire/Frost Lua mana queries0 (native base fixture20) and
keeps Fire3/Frost0 clocks independent. Require empty stderr/exit0 and
SOURCE_PROBE_STORED_JAKIRO_SHARD_WAIVES_MANA_AND_UNLINKS_CLOCKS:
%TEMP%/enfos-jakiro-stored_shard-open-2026-11-30.log.

A second source-positive path starts with paid Fire rank0 but retained auxiliary
Frost rank1, genuine Shard, current living primary and valid target. Actual Frost
manual entry dispatches one native attack and its free manual record impacts,
although the paid E is untrained. Shard synchronization skips the peer, while
current direct launch checks only Frost's own rank. Require empty stderr/exit0
and SOURCE_PROBE_UNTRAINED_PAID_E_STILL_LAUNCHES_FROST_WITH_SHARD:
%TEMP%/enfos-jakiro-unpaid_frost-open-2026-11-30.log. Periodic reconciliation
normally restores derivation; that does not prove direct admission is safe while
auxiliary state is stale. These are modeled source states, not native timing proof.

Next read current native consumed-grant/LinkedAbility rules and existing
compatibility decisions/tests. Repair only Jakiro's consumed entitlement and
paid-E/Frost authority contextually, without migrating other heroes or silently
changing cost/CD/rank curves. Preserve baseline Frost, genuine Shard's0mana/
independent clocks, legacy consumed aliases,49 paid points and actual funding/
flight cleanup. Existing standalone mana fixture intentionally expects stored
item compatibility; reconcile that old expectation from native source evidence,
not by disabling its native/other-hero/client/cost assertions. Keep engine/HUD/
purchase/reconnect/transition/performance gates owner PENDING; no A112 source fix
or whole-hero/whole-code acceptance is claimed in A111.


**2026-11-30 implementation and research.** Follow-up to the two source-positive
probes above, with Fire/Frost classified TUNE before edits in the hero dossier.
Re-read installed scripts/npc/heroes/npc_dota_hero_jakiro.txt: reciprocal
LinkedAbility Fire/ice; both live mana20 with special_bonus_shard=0 and
shares_cooldown1 with special_bonus_shard=0. Fresh item_aghanims_shard KV is
passive/nonpermanent; use installed timing, not historical announcement timing.
[Valve's consumable announcement](https://www.dota2.com/mistwoods?l=english)
supports permanent upgrade on consumption. SDK FindAbilityByName/GetLevel exist;
HasShard method entry is absent, so do not invent an engine predicate. Read-only
WORLD OF DOTA2880603428 heroes/npc_dota_hero_jakiro_custom/jakiro_liquid_fire_custom.lua
is a reference comparison: its talent14 cost/clock exception and duplicate fire
callback are not native entitlement or this project's paid-rank contract. Unknown
license/revision: no source or assets imported.

Jakiro-only HasShard now accepts Boolean-true consumed/permanent markers and
both supported consumed aliases; stored inventory alone no longer grants free
mana or independent clocks. Other heroes keep their existing compatibility.
Existing pair helper exposes a bounded read-only paid Fire identity/rank query;
new Frost manual/automatic preparation captures that exact handle and rank and
checks derived min(paidRank,10) before dispatch/charge. Same-rank replacement
cannot be adopted mid-preparation. Direct Frost cooldown acknowledgement also
binds paid Fire before its genuine-Shard fast path. Frost ready/projectile
presentation follows the same paid-rank dependency; loss retires its existing
ready root, restoration can recreate one. Query exceptions fail closed with a
bounded existing log path. Do not apply the new gate to already-funded impact
records or change Fire's independent Shard launch policy.

No KV/damage/rank/points/CP/asset/SFX/precache/localization change, native attack
flag/funding rewrite, new manager/timer/global scan, profile or talent. Snapshot
jakiroUpgradeOwnershipVersion=jakiro-upgrade-ownership-2026-11-30-1 separately.

**Regression review.** Extract the unchanged A111 native-adapter fixture into
lib/jakiro_orb_fixture.mjs to reuse actual manager/E/Frost/pair/visual integration;
retain all55 A111 assertions and strict exit0/empty-stderr/success-marker gates.
Update the old inventory-mana expectation from native consumption evidence,
keeping all native base-cost/ten-rank/client/consumed-alias/other-hero assertions.
The standalone ready-effect fixture supplies exact owned paid Fire/Frost APIs
and Boolean IsNull without loosening effects/mouth/index0/cleanup/client checks.
First82-case run passes81 but its new mana assertion mistakenly names A instead
of existing manager; fix that test identifier before further validation. All170
Jakiro cases then pass in %TEMP%/enfos-jakiro-upgrade-related-2026-11-30.log.
Expanded28 new cases pass:
%TEMP%/enfos-jakiro-upgrade-expanded-2026-11-30.log. Same new suite with all five
relevant modules loaded from exact9f8ee3e gives7 controls/20 failures/one new
snapshot skip: %TEMP%/enfos-jakiro-upgrade-historical-2026-11-30.log. The native
error/presentation and same-rank-replacement cases are included, not only rank0.
The first full run exits1 with one documentation-format check failure despite
all invoked Node suites passing (199 files). Rewriting the Jakiro dossier on
Windows introduced CRLF in its generated inventory, whose validator compares LF
literally. Normalize only that owned dossier to LF; do not regenerate any hero
or touch protected Lich work. Direct hero_reference_docs.mjs --check then passes
56 hero instructions/280 evidence ledgers. No production/test change follows
the first full start. Final full rerun is pending; append confirmed result below.
First full log: %TEMP%/enfos-all-code-audit-2026-11-30-jakiro-upgrade-final.log.

Actual engine consumption timing, manual engine debit/automatic funding,
transition/event/projectile-property order, rank-up HUD/49 points, VFX/audio,
multiplayer/reconnect and dense-wave profiling remain owner PENDING. Earlier
basic owner gameplay smoke is preserved, not promoted to acceptance of this
change. No Dota control, real release rebuild, remote push or publication.
Detailed source results: JAKIRO_UPGRADE_OWNERSHIP_2026-11-30.json. Whole-code goal
remains active; this unit is not whole-kit/whole-code runtime certification.


**Confirmed A112 full validation.** Final npm run check exits0 with zero failed
checks and all199 Node files invoked (not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-upgrade-confirmed-final.log.
Shared46 Lua behavior, ten-rank all-roster smoke, reference/audit,48 normal-wave
pressure and all12 installed-data native Boss preparation/toggle mocks pass.
No production/test edits followed the final full start; later changes only
record evidence. Direct comparison with9f8ee3e confirms extracted A111 fixture
body and every prior test case body unchanged. Post-run all7 contributor hashes
match (prior A019 constant normalization only for hero_kit_regressions.lua), all5
real release artifacts match, and read-only map integrity confirms all17 files.
No assets changed; this is not a render or native acceptance pass. Engine/HUD/
VFX/SFX/reconnect/performance remain owner PENDING. A113 is a separately proven
open source boundary and has no repair in this unit. Whole-code goal stays active.


## A113 — P2 source implemented; owner runtime PENDING: Frost attack entry reservation

Read actual e_frost.lua modifier_enfos_jakiro_liquid_frost_orb:OnAttack: it reads
params.target and calls target:IsNull/IsBuilding before delegating to the A111
common admission. The common routine already reserves before target queries and
owns the same Frost building exclusion. The extra wrapper therefore bypasses
that common reservation/error containment for its first native target read.

Four source/control probes reuse actual current E/Frost/manager/pair and A111
native adapters without editing source/tests during the A112 full check.
A target:IsBuilding callback invokes automatic('frost',2) once while the
original record1 is entering. Actual wrapper funds record2, leaving record1
unfunded; invoking the common handler directly with the same Frost modifier and
record1 instead funds record1 and rejects nested record2. Both spend exactly
once: this is record ownership/admission evidence, not a claim of double spend.
Separately, a target:IsBuilding exception escapes actual Frost OnAttack's caller;
the direct common-handler control contains it with no resource charge. Each
probe requires strict zero process status, empty Lua stderr and success marker;
all four complete with FROST_WRAPPER_OPEN_PROBES_PASS in
%TEMP%/enfos-jakiro-frost-entry-wrapper-open-2026-11-30.log. These inject native
callback/query failures into actual Lua; no actual Dota timing claim is made.

Next review the native event/callback and existing Frost building/flight tests,
classify this narrowly before any edit, and route new Frost entry through the
existing reservation/error containment. Preserve building exclusion, flags,
manual funding receipts, no second resource debit and funded-flight cleanup.
Add durable entry/exception regressions before repair. A112 changes stay frozen
through their full checks; no A113 source change is included in that unit.
Owner native order/VConsole/VFX/SFX/reconnect/profiling remain PENDING. Whole-code
goal remains active, and independent source work remains available.

A113 contextual read-only follow-up: current SDK CDOTA_BaseNPC:IsBuilding is a
Boolean query on both realms. MODIFIER_EVENT_ON_ATTACK is the modifierfunction
enum member mapped to OnAttack (direct lookup of the standalone member is not
an API method; resolve through the enum). This establishes the interface, not
native callback/reentry timing. Re-read reference-only WORLD OF DOTA2880603428
scripts/vscripts/modifiers/modifier_generic_orb_effect_lua_jakiro.lua (5986 chars,
not truncated): attacker and no_attack_cooldown checks precede ShouldLaunch;
its order/cast flags and proc-feedback protocol are different and do not supply
this project's paid-rank/funding/reentry proof. Unknown license/revision; no
code/assets copied. Project search finds only Fire's common OnAttack and this
Frost override, so no blanket hero rewrite is justified.


**2026-11-30 A113 implementation.** Fire/Frost classified TUNE before edits in
the hero dossier. Fresh installed Jakiro hero KV retains reciprocal native
Fire/ice linkage; current SDK IsBuilding remains a Boolean query on both realms.
Retain the preceding enum/reference comparison. A narrowly scoped Valve-domain
web search returned no indexed callback page; do not invent callback timing from
that absence. The C++ implementation/event order remains owner runtime pending.

Remove only Frost's redundant OnAttack override. The existing modifier setup
already assigns Fire's common handler, so new Frost entry now reserves before
any native target getter and inherits its error containment, event/actor/paid-rank
checks and building exclusion. No second wrapper/manager/service/timer, new
funding/refund/retry path, native flag, damage/rank/point/KV/asset/precache/CP/SFX/
localization change or other hero migration. Snapshot independent
jakiroFrostEntryVersion=jakiro-frost-entry-2026-11-30-1.

New durable18-case suite reuses the unchanged strict native-adapter fixture and
loads all five relevant baseline modules from exact57cf621 when requested.
Before repair:5 controls/12 failures/one new-metadata skip, no fixture/API setup
change: %TEMP%/enfos-jakiro-frost-entry-before-2026-11-30.log. Manual/automatic
IsNull and IsBuilding reentry preserve the original record and consume the
manual dispatch receipt only once. Native target-query failures are contained,
entry ownership released, diagnostics bounded and a later fresh attack recovers.
Closed/proccing/client/foreign/missing-record/malformed entry avoids target reads;
ordinary manual/automatic, Fire reservation, building exclusion and terminal
cleanup controls remain. Related all-Jakiro191 tests pass:
%TEMP%/enfos-jakiro-frost-entry-related-2026-11-30.log. Final full evidence follows below.

This repairs modeled source failure/reentry behavior; it does not prove that
Valve currently reenters those native getters. Actual Dota cast/resource/event/
projectile order, VConsole, rank-up/points, VFX/SFX, multiplayer/reconnect and
dense-wave profiling remain owner PENDING. Preserve prior basic gameplay smoke
without upgrading it to these gates. No Dota control, release rebuild, remote
Git push or publication. Whole-code goal remains active.


**A113 confirmed full validation.** npm run check exits0, zero failed checks,
all200 Node test files invoked (inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-frost-entry-final.log. Shared46 Lua
behavior, ten-rank all-roster smoke, reference/audit,48 normal-wave pressure and
all12 installed-data native Boss preparation/toggle mocks pass. The four changed
production/test inputs match their hashes captured at final-run start; no code
or test edit occurred during that run. Post-run all7 contributor hashes match
(prior A019 constant normalization only for hero_kit_regressions.lua), all5 real
release hashes match, and read-only map integrity confirms all17 files unchanged.
Later changes only record evidence. No native resources changed, and this is not
render/audio/native acceptance. A114 separately proves a remaining bonus-latch
source gap; its repair is not included. Owner runtime gates and whole-code goal
remain open. No Dota control, actual release rebuild, push or publication.


## A114 — P2 source implemented; owner runtime PENDING: Frost bonus proc lifetime

Actual modifier_enfos_jakiro_liquid_frost_debuff:OnTakeDamage sets
self.proccing=true before H.damage and resets it only after normal return.
Actual shared pve_helpers.damage directly invokes ApplyDamage; it does not
contain native exceptions. With a native exception before or after the modeled
damage effect, the caller sees an exception and this modifier retains
proccing=true. Later distinct positive caster damage events silently return;
OnRefresh updates bonus/slow but does not release that latch, so continued
refresh can retain the disabled bonus for the modifier's remaining lifetime.
A new modifier instance works normally. This is not a claim that every native
ApplyDamage currently throws or that the owner observed it in Dota.

Two actual-source probes use current E/Frost/shared H.damage and strict A111
native adapters; only the native ApplyDamage endpoint injects a one-time error.
Before-effect case: first call accepts0, next incoming event and refresh still
leave native calls at1; a fresh modifier then accepts8 and reaches calls2.
After-effect case: first call accepts8 then throws, later incoming event/refresh
still leave calls1; a fresh modifier accepts another8 and reaches calls2.
All require empty stderr/exit0 and strict fixture success; host markers
SOURCE_PROBE_FROST_BONUS_LATCH_SURVIVES_REFRESH_BEFORE_PASS and
SOURCE_PROBE_FROST_BONUS_LATCH_SURVIVES_REFRESH_AFTER_PASS are recorded in
%TEMP%/enfos-jakiro-frost-bonus-latch-open-2026-11-30.log. No source/test edits
were made while the A113 full check was running.

Next review native ApplyDamage/current event and callback interfaces, the
existing per-instance/exclusion/immunity/refresh/flight tests and shared damage
callers. Classify this narrowly before editing. Contain failures and retire only
this bonus operation's entry ownership; do not replay an uncertain native damage
call, invent an engine damage-event ID, reset a newer operation or add paid-E
launch gates to an already-applied debuff. Preserve ordinary per-instance bonus,
self-inflictor/reflection/foreign/zero-damage exclusions, native status rules and
expiry/refresh cleanup. Do not blanket-swallow all shared H.damage exceptions
across unreviewed heroes. The exact proccing=true/false search currently finds
Jakiro's common funded-attack protocol and this local bonus path; differently
named guards and other shared callers still need contextual review. No A114
repair is included in A113. Runtime/VConsole/FX/audio/reconnect/performance
remain owner PENDING; whole-code goal remains active.

A114 contextual read-only research: current SDK ApplyDamage(options) returns a
float and is server-only; modifierfunction maps MODIFIER_EVENT_ON_TAKEDAMAGE
to OnTakeDamage. These interface records do not promise error-free or atomic
native application, nor establish an event identity. Locate reference-only
WORLD OF DOTA2880603428 via actual workshop_grep jakiro_liquid_ice and read
scripts/vscripts/heroes/npc_dota_hero_jakiro_custom/jakiro_liquid_ice_custom.lua
(4832 chars, not truncated). Its OnTakeDamage checks server/recipient/caster/
self-inflictor, then calls ApplyDamage; talent modifier_jakiro_11 changes its
bonus. It has no proc-latch recovery or native failure acknowledgement and is
not evidence for replaying a failed call or deleting this project's guard.
License/revision remain unverified; no source/assets copied. Existing project
per-instance tests cover recursion/self-inflictor, foreign/zero/reflection,
Boss parity, immunity, refresh, removed source and client/teardown, but not the
confirmed before/after native-error latch. Continue this as a separate unit.


**2026-11-30 A114 implementation/review.** Fire/Frost classified TUNE before
editing. Reuse the unchanged current-day native KV observation: Frost magical
impact/instance bonus8,16,24,32, movement15,20,25,30 and duration5. Current SDK
ApplyDamage is server-only and returns float; the existing shared helper's
victim/attacker/ability/damage/type/flags tuple supplies the established call
shape. Direct Valve-domain search returned no indexed result and the official
Global.ApplyDamage page returned403; neither establishes callback behavior.
Reuse the preceding complete reference-only Frost comparison, without importing
its talent system or unverified code/assets.

Reserve a private modifier-local operation before native getters. Capture event,
bonus and exact modifier handles; check finite positive incoming/bonus values,
integer flags, current owner/event/bonus agreement and existing native eligibility
before one ApplyDamage submission with the same damage tuple. Use captured
caster directly here so shared H.damage cannot re-query/adopt another provider;
H.damage and all unreviewed callers stay unchanged. The whole operation is
protected, diagnostics bounded/optional and only the owning operation clears its
entry/latch. Before/after native errors are contained, not automatically replayed;
fresh later incoming damage events may work again, including after refresh.
Native/query reentry cannot pay twice; stale refresh/rebound/event mutation or
closure before submission cancels the old preparation. Optional trace failures
do not escape an already accepted native call. No new native damage-event ID,
retry/refund/timer/manager/global scan or new-launch primary/paid-rank gate for an
already-applied debuff. Keep ordinary exclusions, dead caster/paid-E loss
snapshot lifetime, curves/points, assets/CP/SFX/precache/KV/localization unchanged.
Snapshot jakiroFrostBonusVersion=jakiro-frost-bonus-2026-11-30-1 independently.

New actual-source suite uses the unchanged strict orb fixture and native damage
endpoint (status0/empty stderr/marker required); six exact baseline modules can
be preloaded. Initial36 cases on61eed7f yield15 controls/20 failures/one metadata
skip: %TEMP%/enfos-jakiro-frost-bonus-before-2026-11-30.log. They also expose
pre-getter reentry paying twice and optional trace/query exceptions escaping,
not only the original latch. First all-Jakiro227 cases pass. Add exact modifier
caster/ability/recipient rebind, foreign ability provider and native nested-call
controls; final41 cases on exact61eed7f yield16 controls/24 failures/one metadata
skip: %TEMP%/enfos-jakiro-frost-bonus-historical-final-2026-11-30.log. All232
related Jakiro cases pass after repair:
%TEMP%/enfos-jakiro-frost-bonus-final-related-2026-11-30.log. No old fixture or
assertion is loosened. Confirmed full results follow below.

Native failure/callback occurrence and frequency, engine acknowledgement/order,
VConsole, FX/audio/HUD, multiplayer/reconnect and dense-wave profiling remain
owner PENDING. Preserve earlier basic gameplay smoke without extending it to
these new gates. No Dota control, actual release rebuild, remote Git push or
publication. Whole-code goal stays active; this is not full-kit certification.


**A114 confirmed full validation.** npm run check exits0, zero failed checks,
all201 Node files invoked (inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-frost-bonus-final.log. Shared46 Lua
behavior, ten-rank all-roster smoke, reference/audit,48 normal-wave pressure and
all12 installed-data native Boss preparation/toggle fixtures pass. Four changed
production/test inputs match final-run frozen hashes; no source/test edit
occurred during that run. Post-run all7 contributor hashes match (prior A019
constant normalization only for hero_kit_regressions.lua), all5 real release
hashes match and read-only map integrity confirms all17 files unchanged. Later
changes only record evidence; no assets changed. This is not an engine/render/
audio/performance acceptance pass. A115 separately proves a presentation-first
funded-impact gap and is not repaired in this unit. Owner gates and whole-code
goal remain open. No Dota control, release rebuild, remote push or publication.


## A115 — P2 source implemented; owner runtime PENDING: Fire/Frost impact presentation

Actual common OnAttackLanded consumes a known funded record before FireAt, which
is necessary to prevent repeated gameplay. Actual Frost FireAt then creates and
controls its finite particle and emits sound before H.damage/AddNewModifier.
A native presentation exception therefore escapes the landing callback, leaves
the paid record consumed and prevents both impact damage and the debuff. Repeat
landing cannot restore it. A control-write failure after a known allocation also
skips ReleaseParticleIndex, even for valid particle index0. Do not undo the
record-consumption rule or replay a possibly applied damage call to fix this.

Four strict actual-source probes reuse the current orb/manager/pair and restore
Frost's actual class FireAt instead of its test flight endpoint. They provide the
existing native target/particle/sound/damage/modifier interfaces and inject only
presentation failure. Actual automatic funding spends once and records1; landing
consumes it. Create/control/sound failures leave damage calls0/debuffs0 and
escape; the normal control yields one impact8/debuff bonus8 and one release.
Control failure with known index0 leaves release calls0; sound failure happens
after a successful release. Repeated landing creates no extra particle or hit.
Empty stderr/exit0 and strict fixture success are required; host markers
SOURCE_PROBE_FUNDED_FROST_PRESENTATION_CREATE_PASS,
SOURCE_PROBE_FUNDED_FROST_PRESENTATION_CONTROL_PASS,
SOURCE_PROBE_FUNDED_FROST_PRESENTATION_SOUND_PASS and
SOURCE_PROBE_FUNDED_FROST_PRESENTATION_NONE_PASS appear in
%TEMP%/enfos-jakiro-frost-impact-presentation-open-2026-11-30.log. This proves
modeled actual-Lua continuation/known-handle cleanup, not native failure frequency
or an engine rendering pass. No source/test edits occurred during A114 full run.

Inspect Fire's analogous literal impact calls and existing ready/projectile
visual owner before adding a helper. Current lib inventory has no safe-particle
service; shared H.effect is a simple followed one-shot without control callbacks,
and economy/portal audio guards are contextual examples, not an impact owner.
Keep finite one-shot and persistent ready-root lifecycles distinct. Assess the
shared presentation cause and repair only reviewed components with exact native
asset/CP/sound evidence, independent cleanup attempts for known handles and
optional diagnostics. Never replay an ambiguous native allocation/release/sound
or gameplay call; do not invent a native acknowledgement or particle discovery
API. Preserve native path/CP/position/radius, cold resources, ordinary hit and
applied-debuff rules, funding, snapshots and terminal cleanup. Add durable
failure/control regressions before implementation and classify contextually.
No A115 repair is included in A114; owner FX/audio/VConsole/event order/reconnect/
profiling and whole-code acceptance remain PENDING.

A115 current SDK follow-up: CreateParticle returns ParticleID on both realms;
SetParticleControl takes ParticleID/int/Vector and returns nil; ReleaseParticleIndex
also returns nil. EmitSound belongs to CBaseEntity, is server-only and returns
nil. Normal nil from these void APIs is not a Boolean rejection/acknowledgement.
No native particle discovery, release-readback, allocation atomicity or failed-call
occurrence has been established. Reuse the current exact asset/CP/sound evidence
and existing local e_visuals owner where appropriate; its persistent ready-root
cleanup remains a separate ownership contract from finite impact release.


**A115 shared-cause reproduction and implementation,2026-11-30.** Actual Fire
has the same failure boundary: four funded Fire source/control probes with
sound/create/control/normal endpoints show0 burns on failure versus one burn24/s
for5s in the normal single-recipient control. Known particle index0 is unreleased
on control failure. Strict host markers SOURCE_PROBE_FUNDED_FIRE_PRESENTATION_*
are recorded in %TEMP%/enfos-jakiro-fire-impact-presentation-open-2026-11-30.log.
An additional actual Fire probe supplies two valid recipients then fails only
optional impact Trace.Log: the first burn applies but the second is skipped and
the consumed record cannot replay. Strict marker
SOURCE_PROBE_FIRE_OPTIONAL_TRACE_SKIPS_LATER_BURN_PASS:
%TEMP%/enfos-jakiro-impact-trace-open-2026-11-30.log. These are actual-Lua/native-
adapter failures, not evidence of native failure frequency.

Fire/Frost classified TUNE before edits. Extend existing hero-local e_visuals
with protected sound and finite-impact requests; no parallel visual manager or
persistent cleanup rewrite. Keep native paths, saved impact origin, Fire CP1
radius vector, Frost CP0/1/3 origin, sound and native request order. Capture the
original particle manager; accept an observed finite integer ID including0,
without inventing a negative sentinel or engine lookup. After setup/cancellation/
recoverable error, a known returned index gets one independent release attempt
on that same manager. Unknown/no-return allocations cannot be discovered/released;
ambiguous native allocation/control/release/sound calls are never replayed. Nil
is a normal native void return, not a Boolean rejection. Guard before subsequent
control requests so source loss/manager replacement cannot adopt another owner.
Keep existing caller gameplay eligibility; optional presentation failure cannot
cancel valid gameplay. Protect optional impact trace so Fire's later recipients
are not truncated. Bounded diagnostics are isolated and recover on later successful
requests. No native gameplay retry/refund, damage formula/rank/point/KV/localization,
asset/CP/SFX/precache, paid-flight/ordinary-target or other-hero change. Existing
persistent ready-root cleanup is explicitly outside this source unit. Snapshot
jakiroImpactPresentationVersion=jakiro-impact-presentation-2026-11-30-1.

New actual-source suite restores real FireAt methods behind actual funded attack
records, preserving strict status0/empty stderr/marker checks and six optional
exact baseline modules. Initial57 cases on exactba1b46e give19 controls/
37 failures/one metadata skip:
%TEMP%/enfos-jakiro-impact-presentation-before-2026-11-30.log. All289 related
Jakiro cases then pass. Add manual failed-presentation funding and simultaneous
sound/control-failure cases. Final61 on exactba1b46e give19 controls/41 failures/
one new-version skip:
%TEMP%/enfos-jakiro-impact-presentation-historical-final-2026-11-30.log.
All293 related Jakiro cases pass:
%TEMP%/enfos-jakiro-impact-presentation-final-related-2026-11-30.log.
Native path/CP/order/index0/ordinary void returns, before/after presentation
failure, original-manager ownership, invalidation, duplicate landing, no replay,
warning/trace failure, outage recovery, corpse-origin Fire/building ratio, Frost
exclusions, caster death/paid-rank loss and client gates are covered. No old
fixture or assertion was loosened. Confirmed full results follow below.

Reuse unchanged native resource/CP/sound evidence from the individual hero ledger
and current-day native source; no fresh renderer or audio pass is claimed.
Current SDK signatures establish interfaces, not atomicity/delivery/rendering.
Recoverable Lua-bound failures are modeled; pcall is not proof of recovery from
fatal Source2 assertions/crashes. Actual engine occurrence/order, ambiguous
allocation/release outcome, cold VFX/audio, HUD, VConsole, multiplayer/reconnect
and profiling remain owner PENDING. No Dota control, real release rebuild,
remote Git push or publication. Whole-code goal remains active.


**A115 inventory-verifier integration.** First full npm run check exits1 with
one failed check after all202 Node files were invoked:
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-impact-presentation-final.log.
The only computed structural difference is Jakiro paid Fire hasSound true→false:
%TEMP%/enfos-jakiro-impact-inventory-before-2026-11-30.json. The sound still has
one real native request; the verifier sees only inline EmitSound/StopSound and
misses the literal imported Visuals.Sound member. Do not rewrite the protected
contributor inventory or declare sound absent to make it pass.

Add a conservative file-scoped exported-member reader for presentation hints:
follow literal top-level imports and the actually called named exports, recurse
with file/method deduplication, and leave shadowed/rebound aliases, dynamic
returns/calls and overwritten methods unresolved. Do not globally join unrelated
namespaces or broaden special-value analysis. This is still a static hint, not a
Lua interpreter or runtime certificate. Add read-only --print, which takes
precedence over --write and emits only JSON for inspection. The actual generated
report now matches every field of the unchanged contributor inventory; no
protected bytes are modified. All13 new tooling cases pass, including unused
exports, same-named namespaces in different files, both literal require forms,
shadow/rebind, dynamic/non-executed references, cyclic imports and CLI byte
preservation. All306 combined Jakiro/tooling cases pass:
%TEMP%/enfos-jakiro-impact-and-inventory-final-related-2026-11-30.log.
Direct audit check and56-hero/280-ledger reference check pass. Game source stayed
unchanged after first full start; tool/new-tool-test changes occurred only after
that run terminated. Final full rerun completes as recorded below, with all final inputs frozen.


**A115 confirmed full validation.** Final npm run check exits0, zero failed
checks, all203 Node files invoked (inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-impact-presentation-confirmed-final.log.
Shared46 Lua behavior, ten-rank all-roster smoke, reference/audit,48 normal-wave
pressure and all12 installed-data native Boss preparation/toggle fixtures pass.
All nine changed production/tool/test inputs retain final-run frozen hashes;
no source/tool/test edit occurred during that run. Post-run all7 contributor
hashes match (prior A019 constant normalization only for hero_kit_regressions.lua),
all5 real release hashes match and read-only map integrity confirms all17 files.
Later changes only record evidence. Structural report matches every field of the
protected inventory without rewriting it. No assets changed; no engine/render/
audio/performance acceptance is inferred. E's six affected acceptance rows now
record current source evidence while remaining PENDING. A116 independently
records the still-open persistent-ready cleanup gap. Whole-code source scope and
owner gates remain open. No Dota control, real release rebuild, push or upload.


## A116 — P2 source implemented; owner runtime PENDING: persistent ready ownership

Actual unchanged Visuals.Clear detaches m.ready_particle before native
DestroyParticle then ReleaseParticleIndex. Detaching before callbacks prevents
duplicate normal cleanup, but an exception aborts the remaining work and loses
its known handle. Actual Update can then allocate another persistent root at the
next eligible state; interval polling remains configured0.1s. Source permits
linear allocations across subsequent invoked readiness cycles without retaining
uncertain cleanup state. Do not infer that the real native scheduler always
continues after an exception or that such failures occur in the owner build.

Five strict source/control probes configure one fresh actual Fire intrinsic with
verified ready attachment and ParticleManager interfaces (index0 first, later
unique IDs). Two loss/restoration cycles each invoke actual OnIntervalThink.
Destroy-before failure yields3 active roots/3 unreleased references from3 creates,
2 destroy attempts and0 release attempts. Destroy-after yields1 active root but
3 unreleased references with0 release attempts. Release-before yields1 active
root/3 unreleased references with2 release attempts. Release-after is a boundary
control: cleanup effects occurred,1 active/root reference remains but callbacks
still throw. Normal control has the same1 active/reference and successful exits.
All have strict status0/empty stderr/fixture marker; host markers
SOURCE_PROBE_READY_CLEANUP_OSCILLATION_DESTROY_BEFORE_PASS,
SOURCE_PROBE_READY_CLEANUP_OSCILLATION_DESTROY_AFTER_PASS,
SOURCE_PROBE_READY_CLEANUP_OSCILLATION_RELEASE_BEFORE_PASS,
SOURCE_PROBE_READY_CLEANUP_OSCILLATION_RELEASE_AFTER_PASS and
SOURCE_PROBE_READY_CLEANUP_OSCILLATION_NONE_PASS appear in
%TEMP%/enfos-jakiro-ready-cleanup-open-2026-11-30.log. No source/test edits were
made during A115 full checks. Direct comparison with exactba1b46e confirms all
functions from ProjectileTarget through Clear/Update/Start/Stop unchanged in A115.

Current SDK DestroyParticle(ParticleID,immediate:bool) returns nil on both realms;
false preserves native end-cap behavior. Release is a separate void operation.
No native state/readback or allocation/destruction/release atomicity is proved.
Next inspect complete persistent creation/binding/cleanup and poll/teardown
callbacks, current Native asset and existing 100-query/reentry/index0/source-loss
controls; classify before edits. Keep the persistent root separate from finite
impact expiry and preserve paired mouths/native controls, local cadence, zero
resource/gameplay writes and known actor lifetime. Independent known-handle
cleanup attempts and bounded uncertain-allocation/cleanup ownership are required;
do not clear uncertainty merely to allocate again, replay ambiguous native calls,
use another manager's index, invent discovery/acknowledgement or create a new
service/timer/global scan. Uncertain native rendering/cleanup and scheduler/error
behavior need owner evidence. No A116 repair is included in A115; whole-code
source scope and runtime/performance acceptance remain open.


**A116 research/implementation,2026-11-30.** Fire/Frost classified TUNE before
edits. Re-read SDK DestroyParticle and the full17-method CScriptParticleManager
index: separate destroy/release void requests exist; no state/readback/discovery
method is exposed there. SDK CDOTA_Buff.StartIntervalThink uses float and-1 to
stop. Direct official DestroyParticle page fetch returns403; do not infer native
failure/scheduler/atomicity from it. Reuse unchanged native mouth/root/CP evidence
and earlier reference-only orb comparisons; they do not supply ready-lease
recovery, and no foreign source/assets are imported.

Existing local visual owner now reserves before queries/allocation and retains
one modifier-local persistent lease with original manager, actor/ability/path/
mouth, known returned index and lifecycle phase. No new manager/timer/global
scan or gameplay/resource/record write. Teardown during native creation/binding
marks cancellation and waits for that call to return; known index0 then receives
independent destroy(false) and release attempts on its original manager. Normal
void returns permit retirement/restoration; ambiguous allocation/destruction/
release stays bounded and blocks replacement for that modifier lifetime, without
replaying a possibly accepted request. This intentionally degrades optional art
rather than certifying unknown cleanup. Native unknown outcome may still leave
one root/reference; no native leak-free/render claim is made. Missing allocator
before submission is retryable; query/binding failure with known successful
cleanup may recover on later existing polling. Optional query/trace/warning/
interval errors are isolated; stop failure cannot skip known-root cleanup and
interval start is not automatically replayed. Keep0.1s cadence, exact paired
mouths/native CP0/internal offsets, Break/autocast/readiness rules, client guards,
finite-impact path, assets/precache, curves/points/KV/localization unchanged.
Snapshot jakiroReadyLifecycleVersion=jakiro-ready-lifecycle-2026-11-30-1.

**Regression/review.** New actual Fire/Frost intrinsic suite uses strict
status0/empty stderr/fixture markers and five optional exact baseline modules.
Initial53 cases againstcd01d54 give8 controls/44 failures/one metadata skip:
%TEMP%/enfos-jakiro-ready-lifecycle-before-2026-11-30.log. First54 including the
unchanged old ready test pass. Review retains the original native error reason
instead of a later Boolean cancellation result; add reason/allocator recovery/
combined binding-cleanup cases. All364 related cases pass. The new lease could
ignore a legacy ready_particle field lacking owner metadata; two newly added
actual-state controls fail against that intermediate source:
%TEMP%/enfos-jakiro-ready-legacy-review-before-2026-11-30.log. Quarantine that
unowned legacy handle without guessing its manager or allocating a duplicate.
This does not certify cleanup of preexisting unowned native art.

Final60 cases on exactcd01d54 give10 controls/49 failures/one new-version skip:
%TEMP%/enfos-jakiro-ready-lifecycle-historical-final-2026-11-30.log.
All366 combined Jakiro/module-reader cases pass:
%TEMP%/enfos-jakiro-ready-lifecycle-confirmed-related-2026-11-30.log. Cover both
mouths,100 ready polls, repeated uncertainty cycles, before/after native errors,
creation/binding/cleanup reentry, deferred teardown, original-manager release,
query/binding recovery, stop/start failure, legacy data, diagnostic failures,
index0 and client gates. Existing tests/assertions are unchanged. Direct inventory
and56-hero/280-ledger reference checks pass. Confirmed full results follow below.

Actual native errors/scheduler behavior, atomicity/delivery, old/unowned or
ambiguous cleanup, cosmetics/cold rendering, VConsole/HUD/audio/reconnect and
profiling remain owner PENDING. Pcall is not a promise of recovery from fatal
Source2 failures. Preserve basic prior gameplay smoke without promoting it to
these new gates. No Dota control, release rebuild, push or publication. Whole-code
goal remains active; this unit does not certify the full kit or engine resources.


**A116 independent gameplay control.** After unknown ready-root destruction,
actual Fire and Frost intrinsic OnAttack/OnAttackLanded still fund/consume one
record and dispatch one saved hit; creates/destroy/release stay at1 each and no
replacement ready root is allocated. Strict status0/empty stderr/fixture markers
and SOURCE_CONTROL_QUARANTINED_READY_FIRE_PRESERVES_FUNDED_ORB_PASS /
SOURCE_CONTROL_QUARANTINED_READY_FROST_PRESERVES_FUNDED_ORB_PASS:
%TEMP%/enfos-jakiro-ready-quarantine-gameplay-2026-11-30.log. This confirms source
separation of optional readiness art from gameplay; it is not a native engine
acceptance pass. No code/test edits occurred during the full run.


**A116 confirmed full validation.** npm run check exits0, zero failed checks,
all204 Node files invoked (inventory, not line/engine coverage):
%TEMP%/enfos-all-code-audit-2026-11-30-jakiro-ready-lifecycle-final.log. Shared46
Lua behavior, ten-rank all-roster smoke, reference/audit,48 normal-wave pressure
and all12 installed-data native Boss preparation/toggle fixtures pass. Four
changed production/test inputs match frozen final-run hashes; no source/test
edit occurred during that run. Post-run all7 contributor hashes match (prior
A019 constant normalization only for hero_kit_regressions.lua), all5 real release
hashes match and read-only map integrity confirms all17 files. Later changes
only record evidence. E cleanup remains PENDING for native delivery/expiry and
unknown/unowned resources; no native leak-free/render/performance guarantee is
inferred. A117 separately proves a remaining independent-recipient gap and is
not repaired here. Whole-code goal and owner gates stay open. No Dota control,
real release rebuild, push or publication.

## A117 — P2 OPEN: one Fire recipient failure skips later independent recipients

Actual funded Fire landing consumes its record, then FireAt iterates native
FindUnitsInRadius recipients. Each AddNewModifier is unprotected. A recoverable
native application exception on the first recipient aborts the entire loop,
including valid later recipients; repeating landing cannot restore them and
must not replay the first possibly applied effect. Optional impact trace was
isolated in A115, but required per-recipient application remains a separate gap.

Three actual-source probes use two valid hostile living basic recipients, saved
Fire snapshot120 total/5s (24dps), real funding/landing and the current optional
presentation owner. Only the first native AddNewModifier endpoint injects a
before/after-effect error. Both cases show first attempts1, second attempts0,
consumed record and no replay; before-effect accepts0 and after-effect accepts1
first modifier. Normal control applies once to each recipient and returns
normally. Require strict status0/empty stderr/fixture marker and host markers
SOURCE_PROBE_FIRE_RECIPIENT_FAILURE_BEFORE_PASS,
SOURCE_PROBE_FIRE_RECIPIENT_FAILURE_AFTER_PASS and
SOURCE_PROBE_FIRE_RECIPIENT_FAILURE_NONE_PASS in
%TEMP%/enfos-jakiro-fire-recipient-open-2026-11-30.log. These model actual-Lua
propagated errors, not observed native constructor/failure frequency or proof
that all native modifier initialization errors propagate to callers.

Next inspect the actual recipient/application/damage/filter call paths and
shared target-loop helpers before editing; compare SDK/native/reference rules
and classify contextually. Isolate independent recipients without replaying an
uncertain recipient, adopting a new source, applying after actor invalidation or
silently calling successful delivery an engine effect. Bound diagnostics across
an impact/outage rather than warning for every failed unit. Preserve spatial
query/normal target rules, saved burn/slow/building formulas, purge/immunity,
record/funding and source lifetime. Do not blanket-rewrite all AoE heroes or
invent retry/dedup event IDs. Add meaningful before/after/source-invalidation/
independent-recipient controls before repair. No A117 fix is included in A116;
actual native modifier delivery, VConsole/status/FX/audio/reconnect/performance
and the full whole-code objective remain PENDING.

A117 read-only follow-up: current SDK AddNewModifier is server-only and returns
CDOTA_Buff, with nullable caster/ability inputs and a modifier parameter table.
That signature alone does not establish error atomicity or successful native
initialization. Reuse complete reference-only WORLD OF DOTA2880603428
scripts/vscripts/heroes/npc_dota_hero_jakiro_custom/jakiro_liquid_fire_custom.lua:
OnOrbImpact also loops unprotected AddNewModifier before particle/sound. Its
OnOrbFail impact, resource/talent logic and explicit status-resistance scaling
are not this project's acceptance contract or current native engine proof; do
not copy them. Unknown license/revision; no source/assets imported. Current
pve_helpers.enemies only queries recipients and does not own per-recipient
application/error isolation. Related Jakiro W/R loops need contextual review,
not automatic migration under an E repair.
