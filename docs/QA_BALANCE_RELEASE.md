# QA, BALANCE, PERFORMANCE AND RELEASE

## 1. One checks command
Maintain a top-level command/script that runs applicable:
- Lua/static validation,
- Panorama JS/TS lint,
- KV/data parsing,
- duplicate stable IDs,
- cross references,
- localization coverage/placeholders,
- wave schedule validation,
- Ascended parent validation,
- regression check that no account/hero progression service or talent tree is loaded,
- economy simulation,
- deterministic logic tests.

The Node suite invocation gate (A053) compares every current
`tools/tests/**/*.test.mjs` file with explicit arguments submitted to completed
Node test processes by `tools/checks.mjs`. All173 current files are registered;
new or omitted files must be wired into a group or the command fails. Groups
retain default process isolation and run at most three test files concurrently.
An interrupted/unstarted process cannot satisfy this inventory; a nonzero test
exit still fails its original check. This is invocation coverage, not line,
branch, scenario, standalone Lua-file or engine coverage. Skips/filters and the
quality of assertions still require semantic review.

Root initialization regressions (A072) execute both production InitGameMode and
Activate against explicit native/service adapters: retained root/hero/point state,
once-only completed stages, missing/rejected/ambiguous listeners, ID0, context
failure/error/retirement/rearm, stale ownership, reentry, partial child failure,
explicit false stop, existing argument order, ambient allocation/control failure
and bounded map-start/shop repair forwarding. Keep cold-start/no-Gold-loss checks
for both maps. The optional test-only ENFOS_BOOT_TEST_REVISION preloads exact
historical root/addon sources without changing working files. These20 new cases
and related lifetime/publication tests give104 focused passes; actual owner
startup, event/filter/particle/VM/reconnect acceptance remains pending. A073 adds
two root cases for an incomplete stats result and real stats callback recovery.

Scoreboard initialization regressions (A073) exercise production binding, real
damage/kill/Gold observers, partial listener/context/readback failure, preserved
counter identities, missing APIs/entity, ID0, ambiguous accepted calls, stale
callbacks, explicit rearm after retirement/error, terminal event freeze, reentry,
missing rows, protected/reentrant diagnostics and data-only version metadata.
The test-only ENFOS_STATS_TEST_REVISION preloads an exact historical stats source
without changing working files. The21 new cases plus the two root additions and
existing lifecycle/respawn/owner/Gold/HUD/startup suites give80 focused passes.
Fixture callback dispatch now models native event-table/nil-context and older
bound-context forms; all numerical and terminal assertions remain. Verify actual
native subscription/context/VM/filter/reconnect/replication/performance in owner
Dota. No automatic test constitutes that acceptance.

Setup initialization regressions (A074) add32 cases: retained match/pick/request/
clock/flag state, all five input failures independently, missing APIs, ID0,
ambiguous native registration, stale callbacks, context failure/retirement/rearm,
explicit dependency replacement, native pending finish, phase/expiry release,
reentry, protected diagnostics and latest-publication identity under reentry.
An actual Setup→Activate recovery case extends the root suite; healthy Activate
now forwards this verified rebind while other services stay checkpointed. Related
setup/selection/UI/root/death-policy/stats tests give113 focused passes. Optional
ENFOS_SETUP_TEST_REVISION preloads exact historical setup source without swapping
working files. The existing countdown body is compared unchanged after extraction.
All56 native-name cases use explicit test-only fresh selection state, retaining
all duplicate/acknowledgement assertions. Legacy fixtures provide mandatory input
APIs and explicit fresh setup scope; tests/lib/setup_fixture is not a production
reset API. Verify actual6997 clocks, events, native finish/selection latency,
pending/final replication, partial/repeated Activate, reconnect, VConsole and
performance in owner Dota. The overall native acceptance gate remains pending.

Tools arena initialization/publication regressions (A075) add19 cases for retained
room/selection/action/resource identities, actual delayed switch through Init,
both partial input failures, missing API, reentry, gate error/retry, optional
metadata/selection delivery, bounded25 rows, invalid IDs before native int APIs,
latest-row reentry and root final retry without actor work. Complement with the
actual prepared11-target arena through Init, a real pending resource callback
through rebind and real Tools/setup through Activate during metadata outage.
Related lifecycle/selection/owner/publication cases give154 focused passes.
Optional ENFOS_ROOM_TEST_REVISION preloads exact historical Room/root sources;
working files are never swapped. No XP/rank/upgrades/Boss-count assertion is
weakened. Existing selected-hero discovery mocks provide only the new Tools retry
capability. Owner6997 must verify native Tools/map isolation, event identity,
target/controller/resource continuity, UI recovery/reconnect, VConsole and cost.
Precache/replacement exception/point-marker diagnostics still expose separate
open source defects; passing this suite does not certify the entire switch path.

Tools switch regressions (A076) add31 cases covering healthy delayed submission,
missing/throwing/accepted-then-thrown precache, synchronous completed-before-error,
duplicate callbacks with old selected-entity readback, nil/null/old/errored native
replacement, exact nil/false/object marker restoration, newer marker/table owners,
observed acceptance after native error, unknown outcome retention/read-only tick
reconciliation, reentry, stale contexts, POST_GAME, protected diagnostics and UI
settlement after native player disappearance. Actual root npc_spawned plus real
match-level initialization prove the cleared guard precedes level6/five-point
setup; existing actual arena cases still assert level10/nine points/upgrades.
The optional ENFOS_SWITCH_TEST_REVISION preloads exact historical Room source.
All120 focused switch/Tools/root/resource/lifecycle/selection cases pass. Protect
diagnostic conversion as well as the log call: two extra error-object cases must
not strand submission or prevent optional publication/native settlement. These
repair A075's two known source paths but do not certify C++ exception atomicity,
late spawn after readback/restoration, callback/cache GC, native cosmetics/items,
post-game cleanup, reconnect, UI or performance. Owner full restart6997 remains
required; no native exactly-once/cancellation claim follows from the mocks.

Aghanim initialization regressions (A077) add12 cases for healthy pause/dead/post
behavior, retained preexisting tracking, missing mode/setter, before/after native
setup error, protected diagnostics, reentry, retired/failed/stale callbacks,
actual pending Blessing rollback continuity and data-only snapshot metadata.
An actual Aghanim-through-Activate setup/callback failure case proves parent
recovery preserves healthy peers. Related recovery/Blessing/root/Tools/switch
cases give100 focused passes. The optional ENFOS_AGHANIM_TEST_REVISION preloads
exact historical manager source without swapping working files. Compare the
extracted original periodic body exactly after indentation normalization. No
generic/hero upgrade value, native ownership rule, transition or modifier body
changes. Verify real6997 startup, callbacks/void acceptance, native hero/upgrade/
rollback state, reconnect, VM/context loss and dense-event cost in owner Dota.

Aghanim lifecycle regressions (A089) add nine cases to initialization/recovery
and three to Blessing consumption:21 and62 cases respectively. The initial82
historical-source cases against exacta7dc6b5 give71 passes/11 failures; the final
inline-pause control is added afterward. Final eight related suites pass210
cases, including actual-through-Activate recovery. The first full run exposes
one stale parent adapter missing StopIfFinished; explicitly supply that required
method and pause API in its fixture, preserving all rebind/tracking assertions.
Cover authoritative end/actual Life elimination before native phase change,
periodic retirement/rebind/lower-read latch, missing readiness without queries,
direct acquisition/loss suppression, default recovery pause/end/readiness and
exact-record preservation in all three phases. Real Shop unknown-consumption
receipt remains frozen at terminal; already-authorized inline removal may finish
its captured payment once if native callbacks pause/end the match. No automatic
native replay or synthetic compensation. Existing DK/Gyro/Lich integrations are
regressions, not56-hero runtime acceptance. Owner6997 checks real callbacks,
upgrade effects, receipts, pause/result/reconnect and VConsole/performance.

Aghanim diagnostic regressions (A090) extend initialization/transition checks
to27 cases. Exacted5e0c5 gives22 passes/five failures; six related final suites
give145 passes. Use actual UpdateHeroAghanimState and actual modifier add/remove
paths, direct calls and the real periodic wrapper. Test acquisition/loss against
throwing/unavailable logs, actual lib/log.lua with bad clock formatting, no
context retirement or duplicate grants/removals, and healthy transitions in all
five roles. Positive probes verify the earlier log-failure case now completes.
Separate positive probes still reproduce rejected native modifier add/removal
with registry disagreement (A091); these are pending fixes, not passing acceptance
tests. Owner6997 checks effects, callback timing, existing stale tracking,
reconnect and VConsole; generic mocks do not certify56 hero kits or native APIs.

Aghanim modifier reconciliation (A091,tools/tests/aghanim_reconciliation.test.mjs)
adds29 cases. Exacte130ada source gives two controls/27 failures. Final22 related
suites pass209 cases. Cover refused/missing and accepted-then-thrown native add/
removal, pre/post observation outages and non-Boolean reads, legacy state repair,
independent resources, scope/reentry/actor/index/map/terminal/Blessing fences,
bounded optional diagnostics, explicit absent-callback dispatch and data-only
snapshot. Lich and WD pilot cases verify conditional auxiliary setters during
generic retries without changing skill classification. The first related run
exposes five old adapter failures: tracking-only seeds and hook counters did not
model actual effects. Correct only normal native bool/presence/deletion fixtures,
preserving all original numeric/native-ID/transition assertions. Review catches
three wrong-dispatch cases in the first repair's Lua and/or callback selection;
explicit branches fix them before final full checks. Positive probes close A090's
native modifier-refusal finding; a distinct missing WD auxiliary-ability probe
is tracked separately as A092 below. Owner6997 must verify actual stats, modifiers, slots/wards,
native late acceptance, reconnect and VConsole/performance. Presence is not full
ability/VFX/SFX/56-hero acceptance.

Witch Doctor auxiliary Shard recovery (A092,
tools/tests/witch_doctor_shard_recovery.test.mjs) adds47 cases. Exactac33a66 gives
four controls/43 failures; final23 related suites pass256 cases. Cover native
creation/removal refusal and accepted-then-thrown or nil returns, independent
generic acknowledgement, slot loss/presentation drift, individual setter refusal,
unknown/foreign/deleted handle and state queries, missing native APIs, identity
replacement, partial preparation, callback reentry and actor/index/map/terminal/
Blessing/ownership fences. First source repair fails three added review cases:
identity getters may replace the selected handle, and a final setter can disturb
an earlier property. Re-read selected identity and whole preparation before
acknowledgement. Both historical/current positive probes require empty stderr
and their completion marker. Retain direct-hook regression compatibility; the
existing A091 WD fixture gains native identity getters without changing its
numeric/idempotency assertions. Resource and final full checks are recorded in
the central ledger. Actual6997 slot replication, reconnect/death/loss during
Switcheroo, cooldown/mana/paid-point preservation, VFX/SFX/VConsole and performance
remain owner PENDING; Lich physical cleanup and all56 kits are not accepted here.
A separate normal-map native-permanent-marker detection gap for WD is reproduced
as A093 below; A092's recovery cases do not close entitlement detection.

WD native entitlement (A093) adds six cases to the existing47-case auxiliary
suite:53 total. Exact4586035 manager gives48 controls/five failures; the five
focused new behavioral cases each fail before repair. Final23 related suites
pass262 cases, including Lich/Lion normal-map pilots, previous reviewed kits,
native/legacy/held entitlement and invalid-owner rejection, unreviewed exclusions,
Tools compatibility, idempotent grant/loss/reacquisition, late auxiliary readiness
and data-only snapshot. The patch changes only WD's reviewed-marker gate and
snapshot metadata; it does not globally change native-upgrade policies. Positive
before/fixed probes require empty stderr and completion markers. Actual purchase/
consumed marker, client replication, reconnect/death and slot/resource behavior
remain owner6997 PENDING; current installed token presence alone is not runtime
proof. Full-check/preservation evidence is in the central ledger.

Blessing rollback boundaries (A078) add13 cases to the existing12-case suite:
pre/post-removal query errors, non-Boolean observations, independent peer cleanup,
busy release, transaction/phase replacement during native callbacks, protected
warning/error logs and unprintable grant/removal errors. Pending ownership defers
only that hero's upgrade update; a healthy peer still updates. Exact d851f5b
manager source gives12 passes/13 failures; the final related six suites give95
passes. Full checks report zero failures and173 invoked Node files. Read-only
resource validation resolves303 icons/318 literal paths. Actual modifier/item
deletion, payment, pause/death/reconnect, VFX/SFX and native upgrade acceptance
remain owner Dota tests. A separate positive diagnostic reproduces a still-open
post-consumption ownership-query exception: the item disappears but the consuming
reservation and unpaid Shop conversion remain. A079 addresses that source defect;
green rollback tests alone did not close it or broader transaction boundaries.

Blessing consumption/settlement regressions (A079) expand that suite to40 cases.
Preload all four exact bb28328 production modules without swapping working files:
25 prior controls pass/15 new cases fail (including receipt and legacy diagnostic
contracts). Final related seven suites give119 passes. Cover both routes, all15
slots each, unknown ownership, single removal submission, pending payment/bonus
provenance, rejected grant/retained-item refund, intervening gains, reentry and
lost transaction ownership, service rebinding, pause/death/post-game, failures
after commit/refund acknowledgement, optional economy/feedback failures and stale
quotes. Legacy records missing identity stay pending visibly. The two receipt
methods perform no native/UI/log calls during the ledger transaction; repeat
same-outcome settlement is harmless and opposite-outcome settlement is rejected.
Do not confuse these source adapters with actual deletion/settlement atomicity.
Owner must verify real6997 inventory timing, both native failure outcomes, exact
40-Lumber/restricted balance, native consumed effects and FX/audio, reconnect and
dense-event/VConsole behavior after a full restart. No automatic native removal
retry or full-code/native acceptance claim follows.

Shared Aghanim pending-entry regressions (A080) add three cases using the actual
production UpdateHeroAghanimState, rather than the periodic fixture's update stub.
All four transaction phases defer acquisition; preexisting tracking survives
without reading provisional ownership; an actual unknown-consuming Shop record
cannot acquire an upgrade through a direct caller before settlement. After
release, normal acquisition/loss occurs once. Exact7b35e13 gives40 passes/three
new failures. Final related six suites give127 passes. Direct Tools readiness,
native hook reentry, real upgrade effects and owner Dota acceptance remain open.

Blessing deletion-evidence regressions (A086) add seven behavioral cases and one
snapshot control to the previous43-case suite. Exact1f9b6d7 production modules
give43 passes/seven failures before the metadata control is added. Final six
related suites give159 passes; the Blessing suite has51 cases. Cover both Shop
and item-cast routes, all15 slots (30 delayed-deletion cases), detached/transferred
live inputs, Boolean/unknown/error/missing deletion reads, exact retained-item
refund, newer transaction/phase and recursive read callbacks, plus immediate
completion after confirmed deletion despite inventory-query failure. Previous
pending-ownership adapters explicitly fail both deletion and inventory reads,
then restore both; retain all funding, lifecycle and non-replay assertions.
Legacy Scepter adapter now marks real deletion instead of mere detachment.
Read-only resources resolve303 icons/318 literal paths. Native deletion timing,
40-Lumber provenance, rollback, actual upgrade effects/FX/audio and VConsole
remain owner Dota acceptance; mock passes do not close those gates.

Portal lifetime regressions (A081) add13 cases and an actual-through-Activate
integration case. Exact696765a portal source gives three controls/ten failures;
the data-only metadata control uses current config. Old root modules give24
passes/two failures with current portal internals, identifying the parent checkpoint
boundary separately. Final related six suites give80 passes. Confirm original
scan-body equality after indentation normalization, all eight destinations/teams/
bounce suppression, retained cooldowns, one live logical context, skipped Tools
arena, missing APIs, before/after setter errors, retired/failed/stale callbacks,
Init reentry and independent optional audio/diagnostics. A native-movement
accept-then-throw adapter retains cooldown/exit state and does not replay movement
after explicit rearm. These are mock/source guarantees, not physical cancellation,
actual movement acknowledgement or owner native sound/navigation acceptance.

Normal Ascended commit regressions (A082) add17 cases using the actual economy
ledgers/receipts and Shop. Exact e02b800 Shop source gives two controls/15 failures;
the snapshot metadata control uses current data-only config. Cover healthy
commit, before/after deletion errors, retained/non-Boolean/throwing deletion
observations, single mutation submission, payment/bonus conservation, receipt
acknowledgement failure, stale quote, newer-owner fences, publication/native
reentry, optional feedback failures, rebind, pause/death/post-game and actual root
OnThink integration. All30 normal entries in all15 slots also commit after an
accepted-then-thrown deletion (450 internal cases); existing450 rejected rollback
cases and every old refund/funding assertion remain. Final related six suites give
102 passes. The legacy recovery fixture now uses real EconomyManager receipts to
count committed cost; it does not emulate new settlement. The old monolithic Lua
fixture's no-op deletion is changed to mark its base handle deleted, matching the
explicit native adapter contract while keeping all numerical assertions.

An initial reentry assertion inside a protected publication callback could be
swallowed. Move observations/assertions outside that boundary; the strengthened
test fails against the first repair and prompts the busy-through-publication fix.
Do not infer validity from a passing callback-local assert. Owner6997 must verify
real deferred deletion/IsNull timing, exact funds/provenance, all30 native items,
slot/cooldown/charges, pending sale blocking, final UI/FX/audio/report/reconnect
and VConsole/performance. Mock/source success is not native receipt/atomicity.

Ascended restoration regressions (A083) extend the existing suite with refused/
deferred/unknown replacement deletion outside the original inventory, Boolean
observation contracts, after-deletion errors, exact slot placement, changed
record/phase ownership, protected diagnostics/unprintable errors and the early
retry-gate read. An actual root OnThink case verifies continued XP/inventory
delivery during query/log outages. Another450-case loop covers all30 normal
entries/all15 slots with refused positioning, preserving the occupying item and
avoiding another AddItem after the original is owned. The earlier450 rejected
rollback cases and A082's450 commit cases remain. The audit Lua fixture now
models IsNull/deletion explicitly instead of a no-op native adapter, preserving
its existing assertions. Real native deletion/slot/auto-combination/reconnect,
UI/VFX/audio and performance acceptance remain owner tests.

The final29-case restoration suite gives12 controls/17 failures against exact
5c6aa37 Shop source; final related six suites give120 passes. Additional review
catches two unsafe early-acknowledgement cases in the first repair (27 passes/
two failures): a deleted original still referenced by a slot and a failed
original-validity read. Require live original acknowledgement as well as exact
slot; failed/deferred observations retain the deadline. Full checks are rerun
after this correction; the earlier green run does not validate the final source.

Ascended recovery lifecycle (A103,tools/tests/ascended_recovery_lifecycle.test.mjs)
adds68 cases. Exact5976808 Shop gives24 controls/43 failures/one new-version skip.
Cover authoritative/native end, pause, death, actor/service/record-map loss during
eligibility/clock/liveness/inventory/cleanup/insertion/positioning; admitted-read
reentry and Init; preserved immediate rollback allowances; accepted-then-thrown
insertion and later positioning without re-adding; known consumption receipt-only
completion; separate sound/particle/result boundaries; and actual root dispatch.
Required clock failure propagates only after releasing the matching latch; test
both before native work and after accepted insertion. Final five initial item
suites pass195 cases; broader fixture corrections and full-run outcomes are in A103.

Fix missing whitespace before end in generated test callbacks, then rerun against
the old source: those initial Lua parse failures are not production evidence.
Three initial cleanup-slot cases incorrectly required a later inventory query to
prevent an earlier deletion. Move those assertions to the next unsubmitted
insertion, retaining the already submitted deletion/handle evidence. The first
related run gives185/189; its fourth failure attempted POST_GAME then resumed the
same match. Keep live rebind/pause/death/pacing/commit assertions before terminal
state; a separate fresh pending-commit case preserves the receipt and proves a
regressed native phase cannot resume the ended match. Never clear the end flag.

First full run invokes190 Node files and fails four groups/eleven cases. Two Lua
fixtures and four Node fixtures supplied thin inventory actors without primary
class/player/team methods. Complete those intended real heroes, preserving every
55-Lumber, charged-handle/slot, bonus split,90/95% refund, listener and once-only
assertion. The publication fixture's now-primary actors reach the existing health
hook; isolate that unrelated diagnostic with a no-op spy while retaining actual
root, economy, shop/receipt and inventory paths. Actual Health integration is
covered in A102. No hero-kit/contributor assertions are changed.

Final nine related suites pass232 cases; shared46 Lua/23 audit cases pass too.
Final full check exits0, zero failed checks, all190 Node files invoked, plus
existing wave-pressure/native-Boss source/mock gates. Read-only resources pass303
icons/318 paths; all17 map records and7 contributor/5 release sentinels match after
the final run. Source remains unchanged after the first full run; only the
documented fixture corrections follow it. Logs and exact scope are in A103.

Immediate compensation and completion of already submitted consumption remain
distinct from a new parent upgrade. A104 below repairs its stale post-allocation
admission. Native exact-slot/deletion/combination timing, cleanup exceptions,
multiplayer/reconnect/VConsole/VFX/audio and performance remain owner PENDING.
No source/mock test establishes native atomicity or whole-code acceptance.

Ascended parent admission (A104,tools/tests/ascended_upgrade_lifecycle.test.mjs)
adds92 cases using real Shop/Economy/Boons and actual Blessing consumption, with
explicit native item/actor adapters. Exact b4afaf2 modules produce13 controls,
78 failures and one new-version skip. Cover authoritative/native end, pause,
death/selection changes before detachment and after submitted inventory/state
steps; nested purchase and Init; quote changes; refusal/nil/throw/wrong-ID/alias
allocation; allocation-only cleanup on actor removal; superseding journal phases;
final actor-read phase changes; atomic paired reserve/refund and after-effect
refund acknowledgements; generic Blessing admission; and independent delayed
success cues/reporting. Require empty stderr and UPGRADE_LIFECYCLE_PASS.

Review found five initial repair failures (wrong/alias allocation, post-commit
state/role query errors and returned-identity end), then five more (four changed
phases and delayed Blessing feedback), plus a final phase change during the last
actor read. Repair each against the reproducer. Native deletion adapters must
remove inventory references directly, rather than invoke scripted TakeItem and
falsely count cleanup as a parent detachment. Two older cleanup tests now inject
unknown liveness after TakeItem, so they still reach and verify their intended
restoration path under earlier allocation identity validation. Complete the old
Blessing fixture's intended primary hero metadata without weakening payment,
once-only consumption or rollback assertions. Two known-consumption end/pause
tests keep successful data settlement but now require zero new native cues.

Final six related suites pass283 cases. Logs, full-check/resource/sentinel
results and owner-native pending gates are tracked in A104 of the central audit.
Do not infer native atomicity, combat balance, all30 item acceptance or complete
all-code coverage from these adapters. Direct consumable preparation and current
actor continuity are separate follow-up review, not certified by parent tests.

Blessing entry authority (A105,tools/tests/blessing_entry_authority.test.mjs)
adds71 actual item/manager/economy/Boons cases with explicit native adapters.
Exact a859800 item/manager yields32 controls/38 failures/one new-version skip.
Cover caster/item/slot/modifier/grant boundaries with authoritative/native end,
pause, death, actor/service/input loss; nonprimary classes; same-input and shared
manager reentry before the old journal point; throwing admission/optional
observers; newer journal ownership; preexisting/unknown/externally introduced
modifier provenance; accepted-then-thrown native grants; and delayed exact-input
observation with independent current-actor cues. Every direct-route case keeps
its original40 total/20 restricted Lumber: no second purchase charge or refund.
Require empty stderr and BLESSING_ENTRY_PASS, not Fengari exit status alone.

First four related suites give246/248. Complete the old initialization fixture's
intended primary actor/player-service metadata. Its original context/timer/grant/
rollback assertions remain. The explicit synthetic ApplyBlessing override must
register its deliberately injected fresh modifier in the supplied attempted list
before throwing; retain the existing unprintable-error/funding/cleanup assertions.
Final eight related suites pass397 cases. Full/resource/protected-work results
are recorded in A105 of the central audit. These are source/mock results; they
cannot prove native callback timing, wrapper-field behavior after deletion,
reconnect, visual/audio acceptance, all30 Ascended effects or whole-code coverage.
Deferred recovery mutation boundaries remain a separate review gate.

Blessing recovery lifecycle (A106,tools/tests/blessing_recovery_lifecycle.test.mjs)
adds68 cases with actual direct/Shop/manager/economy/Boons and explicit native
adapters. Exact b9f77de manager yields20 controls/47 failures/one metadata skip.
Cover native actor/selection/modifier/cleanup boundaries with authoritative/native
end, pause, death, actor/provider loss; partial cleanup/resume without repeating
observed absence; preparation/observation/settlement reentry; replaced record,
phase, item, options/callbacks and modifier list/content; immediate compensation
allowances; unknown/throwing queries and independent peer cleanup; known-consumed
data completion; actual paid/refunded Shop provenance; and periodic caller end/
actor continuity. Require empty stderr and BLESSING_RECOVERY_PASS.

Discard initial generated whitespace and forward-local fixture errors as source
evidence; fix them and rerun the exact prior source. The first repair also blocked
the established data-only old-living-actor settlement case; restore that behavior
without granting native cleanup admission. Two final callback-substitution cases
fail before repair, then pass with captured callback identity. Periodic fixtures
now count24 slot visits plus two current-actor checks per healthy eligible hero;
dead/paused/terminal behavior and exact once-only update/grant assertions remain.
Final nine related suites pass465 cases. Full/resource/sentinel logs and native
pending boundaries are in A106 of the central audit. These checks cannot certify
engine atomicity, native deletion/cleanup reentry, all30 items/all56 kits or whole-
code completion; retain owner Dota/VConsole/reconnect/VFX/audio/performance gates.

Generic Aghanim authority (A107,tools/tests/aghanim_authority.test.mjs) adds65
cases. Exact ee955d3 manager gives13 controls/51 failures/one metadata skip.
Cover pre-query preparation/reentry, current primary class/player/service,
end/pause/death/selection loss, pending Blessing isolation, changed upgrade
entitlement during presence queries, generic gain/loss boundary continuation,
same-match Init, independently gated Oracle native presentation and shared Lich
presentation. Require empty stderr and AGHANIM_AUTHORITY_PASS. Pilot fixtures
exercise generic Sven, Oracle, Witch Doctor and shared Lich paths; actual engine
mechanics and visual/audio acceptance remain separate.

Complete intended native match/primary metadata in older fixtures without
changing their ability/item/death/ownership assertions. Reuse the test-only
primary_hero_fixture helper for twelve standalone native-kit cases, filling only
missing methods. The DK server case supplies its real living-actor API separately;
client-only getter traps remain in other cases. The same-index actor control
selects its second actor before the later eligible update. For actual periodic
reconciliation, assert all24 native slots were visited and exact once-only writes,
instead of a total query count that now includes authority rechecks. Stubbed
periodic timing/paused/dead controls retain their existing exact counts.

Six final review cases expose untyped native presentation observations: require
integer rank and Boolean hidden/active values before setters. All six fail before
repair, then pass. The first full run predates that repair and does not validate
the final source; rerun all checks. Final integration batch passes557 cases;
shared46 Lua cases pass too. Full,
resource and protected-work outcomes are in A107 of the central audit. Discard
initial generated missing-whitespace failures and use the corrected exact-source
comparison. No all56-kit/runtime certification or delegated-helper safety is
inferred; A108 records the separate Necrophos internal continuation gap.

Jakiro orb admission (A111,tools/tests/jakiro_orb_admission.test.mjs) executes real
Fire/Frost entry, modifiers and paired linkage. Require empty stderr/exit0 and
JAKIRO_ORB_ADMISSION_PASS. Cover stopped/foreign/stale manual and automatic
entry, getter/snapshot reentry, one manual/automatic funding owner, uncertain
native calls, record/receipt release, premature landing, saved flight values,
miss/terminal cleanup, independent Shard records and typed/native data failures.
Historical override loads both old E and Frost handlers, skipping only new config
metadata. Existing standalone bridge/resource tests stub linkage explicitly;
actual linkage is exercised by the new suite and paired integration. Preserve
all cost/record/damage/target/attack-flag expectations while supplying missing
native actor APIs and finite snapshot fields. A111 records exact counts/logs.
Native funding/event order, C++ acknowledgement, actual projectile/VFX/audio,
HUD/reconnect and profiling remain owner PENDING. A112's integration gaps remain
open; these tests are not whole-Jakiro or whole-code runtime acceptance.

Jakiro pair lifecycle (A110,tools/tests/jakiro_pair_lifecycle.test.mjs) executes
actual managed reconciliation, direct MirrorCooldown and real E OnUpgrade. It
requires empty Lua stderr, exit0 and JAKIRO_PAIR_LIFECYCLE_PASS. Cover stopped
allocation/observations, exact actor/slot/rank identity, partial native effects,
known versus unknown state, reentry/token replacement, complete presentation and
cooldown postconditions, ordinary maximum-clock sharing, independent Shard clocks,
loss/retry and bounded optional diagnostics. Historical override loads the exact
old helper and manager; skip new version metadata. Preserve the original Frost
damage/resource/record/client assertions while completing omitted native actor
APIs in its fixture. A110 records counts/logs/full/sentinel evidence. Native
clock precision, actual casts/records, visuals/audio, HUD/reconnect and dense-wave
profiling remain owner PENDING; a source pass is not whole-Jakiro acceptance.

DK Fireball lifecycle (A109,tools/tests/dragon_knight_fireball_lifecycle.test.mjs)
executes the actual helper and actual managed caller. Require empty Lua stderr,
exit0 and DK_FIREBALL_LIFECYCLE_PASS. Cover allocation ending/pausing the match,
lost actor/service/entitlement, exact kit/native identity, typed observations,
partial allocation/setter effects, retry/reentry, final state disturbance, loss
reuse and inventory-only Shard rejection. Historical override loads the exact
old helper and manager; version metadata is skipped there. Completion evidence
and fixture corrections are in the central A109 ledger. Native casts, VFX/audio,
constructor side effects, cooldown preservation in Dota, reconnect and profiling
remain owner PENDING; no source/mock claim certifies the complete DK kit.

Necrophos Shard lifecycle (A108,tools/tests/necrophos_shard_lifecycle.test.mjs)
adds88 direct/actual-managed helper and read-only bridge cases using explicit
native adapters. Exact e2293a9 helper gives14 controls/73 failures/one new-version
skip. Cover native lookup/Q-rank, creation/modifier/setter boundaries with end,
pause, death, selection/service/entitlement/rank loss; nonprimary actors and
reentry; after-effect/nil-return creation; refused/disturbed preparation and
resume; foreign/unknown alias/bridge identity; exact Q1/Q10 value routing, client
damage isolation, stale/nonfinite values, bounded broken diagnostics and optional
readiness tracing. Require empty stderr and NECRO_SHARD_LIFECYCLE_PASS.

One initial detached-provider fixture returned before the required finish marker;
fix its target selection and rerun the exact old helper. First implementation
passes all74 new cases; the older legacy fixture lacks native modifier GetCaster
and returns nil instead of Boolean absence. Complete those two APIs while keeping
all original rank1/10, damage/heal, cap4, single-provider/bridge, stored-item,
Shard-loss/reacquisition and client assertions. Five added strict-liveness cases,
one server-query observability case and one disturbed-loss case fail before their
corresponding fixes. Final related integration passes645 cases. Full/resource/
protected-work results are recorded in A108 of the central audit. Mocks do not
prove native impact damage, alias default/partial states, VFX/audio, reconnect or
dense-wave cost. Required owner checks remain in the Necrophos dossier.

Ascended sale credit regressions (A084) add18 cases using actual Shop/economy
receipts and real ledgers. Exact55e67b5 modules give five controls/13 failures;
the data-only metadata control uses current config. Related eight suites give141
passes, preserving native reason6/scoreboard exclusions and earlier cost/refund
assertions. Cover before/after/unprintable native Gold errors, atomic restricted
split visibility before native callbacks, repeat acknowledgement, required ledger
readiness before deletion, original-economy capture, reentry, retained-item retry,
optional logs/publication, post-removal warning failure, bounded diagnostics and
missing API versus uncertain submission. A4762-case matrix covers every integer
funding split for all31 catalog entries at both refund rates during Gold failure.
No failed native Gold call is retried or silently counted as confirmed payment.

Separately reproduce the still-open post-consumption inventory-query failure with
the same actual fixture: item gone, resolved flag retained, both refunds absent
and a fresh sale attempt rejected. Its positive marker is diagnostic evidence,
not correct behavior or a passing settlement gate. Owner6997 must verify native
Gold return/filter/clamping, deletion/ownership timing, exact restricted refunds,
pause/death/reconnect, final HUD and VConsole. Source tests do not close those gates.

Ascended Gold settlement (A098,tools/tests/ascended_gold_settlement.test.mjs)
adds42 cases. Exactcc0762a Shop/economy preload gives three controls/38 failures
and one explicitly skipped new-version snapshot case. Final17 related suites
pass469 cases. Cover exact/partial/refused/throwing/after-effect native credit,
missing/invalid/overflow/pre/post reads and readiness, no later-coincidence
promotion/replay, captured service/reason, independent pure Lumber refund,
currency/Tome/Lumber observation fences, preparation reentry/Init/exception,
late item movement/context loss, both event/direct routes, clock cleanup,
optional logging/publication and pause/end during removal or final read.

Keep the existing sale suite's37 cases and numeric refund/provenance coverage.
Split its after-effect exception into a confirmed immediate observation case;
the two existing uncertain after-effect cases now explicitly fail the post-credit
read, preserving their no-replay/diagnostic/Lumber assertions. A4762-case loop
still covers every integer funding split of31 entries at90%/95%; the465-case
owned-slot/deferred-deletion loop also remains. A review case first fails against
the initial repair because a quote can move the item; require final ownership
before removal. Fix a missing whitespace in one generated Lua pause fixture;
do not count its syntax error as production evidence. No price/balance assertions
are weakened. Native6997 caps/filter/causality/reconnect/deletion/late acceptance,
VConsole and actual effects remain owner PENDING; no UI/resource change needs
compilation. Reward Gold acknowledgement remains separate open A099.

Ascended sale journal regressions (A085) expand the sale suite to37 cases. Exact
6eb96e0 Shop/economy/root modules give19 controls/18 failures; current data-only
snapshot controls are identified separately. Final related eleven suites give153
passes (the earlier nine-suite run gives142).
Cover direct deletion proof during ownership-query outage; unknown observation/
quote/receipt retention and rebind; live detached items; non-Boolean observations;
late retained-item rejection; native reentry; API-return recovery versus uncertain
Gold non-replay; delayed Lumber acknowledgement; per-receipt diagnostic dedupe;
death, pause and permanent terminal freeze; changed actor/economy/record/phase;
actual root recovery and required clock failure. An additional465-case loop covers
all31 catalog entries/all15 slots with delayed deletion; the4762 funding-split
matrix remains intact. Do not collapse these internal cases into engine coverage.

The first repair's phase/diagnostic-key gaps give33 passes/two failures before
fixing explicit deletion evidence and bounded outcomes; a later clock-finalization
case gives36 passes/one failure before ensuring busy release. The first combined
pause/death/end fixture incorrectly tried to resume an ended match: split it into
pre-end dead recovery and irreversible terminal-freeze cases, retaining the product
rule. Two root service adapters gain the new retry hook; bonus-Lumber and legacy
sale adapters now model actual deletion instead of inventory detachment, preserving
all prior numerical assertions. The first full run exposes the Merchant Favor
fixture's same no-op deletion and missing Time adapter; provide the native clock/
deleted-handle contract without changing its95% expectations, then rerun full
checks. Owner6997 must verify real API ordering, proof/
retained timing, both refund components, no duplicate native credits, reconnect,
terminal behavior, HUD/VConsole and performance. Native exactly-once/late-acceptance
and full financial acceptance are not proven by mocks.

Twelve previously omitted suites now join the command: Elite retirement,
respawn, native HUD controls, defensive Reveal, Spellbringer diagnostics/effects/
future profiles, talent removal and four wave content/curve/rework/audit suites.
Some overlap preexisting checks; do not infer those entire systems lacked tests.
Fountain-map checks previously imported by content contracts are now a direct
entry without duplicate execution. Preserve the documented wave37 Rally
quarantine: the special-wave test expects43 kits, not its obsolete44 expectation.
All23 cases in this added group, including six runner regressions, pass offline.
See the A053 evidence ledger for logs and the broader pending engine gates.

## 2. Wave validator
Assert:
- Wave 1 starts on the first live wave-manager tick without an opening preparation countdown.
- exactly 60 waves,
- Boss exactly every 5,
- Boss wave has no ordinary spawn budget,
- No Elite runtime framework, NPC definitions, rewards, or waves; former Elite slots contain normal creep compositions,
- all non-Boss wave compositions are distinct and waves 31–60 have distinct localized theme names/descriptions matching their creep roles,
- all referenced active creep/Boss IDs valid; no retired Elite IDs or scheduler hooks remain,
- threat budget sane,
- no impossible spawn.
- creation/setup failure retains undelivered batch work, pauses its combat
  deadline, resumes without duplicate units and never reports a false delivery;
  cover both teams, partial batches, pause/post-game and match reinitialization.

Mandatory resolution regressions in `tools/tests/wave_spawn_recovery.test.mjs`
use the actual scheduler/registration/removal paths across batch gaps, child
spawns, overlapping old/new waves, opposing blocked Boss creation, pending death
rewards, leaks and invalid handles. An all60-wave thinker test checks delivery
before each authored deadline without using an early clear. Test disabled
reporting, duplicate/stale removals, callback failure, reset, pause and terminal
guards. This does not implement Recovery or certify C++ death/expiry ordering.
Owner Dota must verify the new `team_wave_resolved` logs, actual child expiry,
queued death callbacks and dense-wave cost in a fresh match; see A042.

Optional report lifetime regressions cover null-index pruning, frozen attribution,
reused indices across teams/waves/sessions, replayed removal, bounded live snapshot
state and cleanup/final-transport failures. Its own-team report resolution must
not wait for opposing blocked creation. Keep schema2/analyzer compatibility and
terminal leak timing; see A044. Verify actual6997 HScript deletion, native handle
equality, final report data, reconnect view and dense-wave memory/cost in Dota.
No callback-component or snapshot test proves those engine gates.

Terminal reward regressions drive actual LifeCore elimination, then queued
normal/Boss deaths while the native phase intentionally remains live. Preserve
prior earnings and hostile/Boss cleanup without further Gold, XP, Lumber or
votes. Cover native POST_GAME/later, direct reward services, pending fractional
XP on hero restoration and continued once-only settlement during live pause.
The existing final-wave VICTORY case must still pay pending deaths. See A046,
`tools/tests/wave_death_rewards.test.mjs` and `boon_economy.test.mjs`. Owner6997
Dota must verify native winner/phase/event ordering, real Gold/XP/Lumber/HUD,
late hero spawn and cleanup; fixture timing is not native race evidence.

Hostile AI lifecycle regressions in `tools/tests/hostile_ai_lifecycle.test.mjs`
drive real Life defeat followed by captured ordinary/runner/Boss callbacks, native
POST_GAME/disconnect with and without pause, direct native spell/item/autocast/
arena attack, late attach/repath/register, live pause/resume, wave60 VICTORY and
dead/null cleanup. Callbacks must returnnil without issuing new AI work after
the result; no test claims to cancel committed native effects. All seven new
cases pass and the45 combined controller/resource/pressure/spawn/wave/death
cases pass after stale fixture corrections. The previously unregistered Boss
controller/pressure/resource/spawn tests now run under the one checks command.
See A047. Owner6997 Dota must verify native callback termination, actual AI
orders in the Life-result transition, live pause and existing cast/channel/toggle
behavior, queued death cleanup and dense-wave cost in a fresh match. No hero kit,
native ability data, VFX/SFX or route rebalance; runtime acceptance stays PENDING.

Boss registration lifetime cases extend the same suite and wave-recovery/Tools
room suites: stale kills/dead/living callbacks, reused slots, same-unit/new-session
registration, invalid getters, actual mandatory null prune, cross-arena reuse,
Tools clear/tick with no selected hero and actual arena-spawn index capture.
All63 combined cases pass after A048; seven initial lifetime cases and three
later Tools cases fail before their respective repairs. Verify actual native
handle equality, deleted callbacks that never execute, repeated Tools reset/
selection, normal/Boss death/leak rewards and registry/memory cost in owner6997
Dota. Tests model source ownership rather than C++ deletion, GC or native timing.
No hero kit or new asset requires compilation; use a fresh match for callbacks
captured before the change. Broader native/gameplay acceptance remains PENDING.

## 3. Hero validator

Setup authority regressions in `tools/tests/setup_authority.test.mjs` exercise
four direct/registered request paths with malformed/nonfinite/out-of-slot IDs,
native integer boundaries, unavailable privilege/controller APIs, missing/deleted
controllers, confirmed host actions, independent guest team choice, last valid
slot, five-player capacity, selection acknowledgement/duplicates, native phases
and listener lifetime. The eight cases join the selection group in `npm run check`;
all35 focused setup/selection/arena/startup cases pass after A049. Verify actual
native host assignment, controller disappearance/reconnect, server event identity,
team/selection replication and countdown behavior in owner6997 Dota. These mocks
do not establish an exploitable client identity override or certify engine clocks.

Setup finalization additions cover thrown/false UI delivery through initialization,
countdown, native start and final pick snapshot; all seven latest channels recover
without duplicated listeners/requests. Test missing/throwing native finish,
delayed void acknowledgement, reentry, accepted-then-raised transition and
mandatory configuration exception/explicit rejection. Ten additions fail before
their respective repairs; all45 focused selection/setup/arena/startup cases pass
after A050. The legacy runner's native-finish fixture now changes phase before
expecting completion. Verify real6997 native acknowledgement and publication
behavior, reconnect/latest roster recovery and persistent-outage cost in owner
Dota. A never-acknowledged successful native call stays pending; mocks do not
prove an engine timeout or authorize repeated forced transitions. No UI resource
or hero ability changed; full engine and clock acceptance remain PENDING.

Shared Scepter type dispatch must use documented Lua `ABILITY_TYPES` constants,
without fabricating the similarly named KV text as a Lua global. Run
`tools/tests/scepter_type_contract.test.mjs`: Lina/Juggernaut/Omniknight/Shadow
Shaman pilots, basic/attribute/hidden/missing-type rejection, all56 native/unique
ownership exclusions and Shadow Shaman's retained cooldown-only fallback.
The all-roster fixture is not hero-wide acceptance. Audit A019 records native6993
and API evidence; owner Dota must still verify actual R classification, damage
attribution (including summons/passives), cooldown stacking and item lifecycle.

Game-mode startup must call native `SetLoseGoldOnDeath(false)` before installing
death handlers, as required by game design section25. Execute the real startup,
progression, respawn and stats paths for both `enfos` and `enfos_test` with
`tools/tests/death_gold_policy.test.mjs`. This verifies explicit API configuration,
not an assumed native default or simulated engine Gold loss. Owner Dota must
compare reliable/unreliable Gold, XP, Lumber and Life across actual deaths,
respawns and reincarnation; do not replace native prevention with refund payments.
Assert:
- stable ID,
- valid role,
- required ability data,
- localization keys,
- Shard/Scepter,
- build-choice data,

- explicit solo-clear design path.

## 4. Ascended validator
Assert:
- expected launch count 30,
- valid base item,
- Lumber tier,
- stable IDs,
- sellback metadata,
- duplicate policy,
- effect stack policy,
- Boss cap policy where necessary.
- interrupted replacement and refused/throwing rollback preserve the original
  item handle, charges and cooldown without Lumber charge; recovery is bounded,
  respects owner/phase, waits for inventory capacity and cannot duplicate either
  item or an in-flight purchase. Verify all30ordinary upgrades/slots in source
  and representative native items in owner Dota separately.
- pending original/replacement handles cannot be sold through either custom UI
  or intercepted native orders, even after transfer to another inventory.
  A committed item remains sellable with the correct restricted refund.
  Before/after-removal native exceptions must respectively allow retry without
  payout or finish one refund after observed removal; no replay or frozen marker.
- Blessing Shop/item consumption requires exact-item Boolean deletion proof;
  an absent but live/transferred item stays pending without success or removal
  replay. Confirmed deletion can finish despite unavailable inventory queries.
  It charges once,
  rejects duplicate permanent state and rolls back only the fresh grant on
  refusal; failed cleanup remains tracked and is retried with pause/end guards.

## 5. Economy simulator

Native shop/direct-delivery regressions in `tools/tests/native_inventory_delivery.test.mjs`
exercise the real same-hero method and game-mode update, beyond the three existing
basic legacy-runner cases. Verify six primary/three backpack capacity, stash-first
ordering, unchanged handles/charges/cooldowns/provenance, full inventory and
special-slot isolation, disappearance during swap, repeated/dead/null actors,
missing/nil/null shop creation, valid/deleted cache reuse and recovery. All31
focused delivery/recovery/startup/map cases pass after A052; three injected shop
failure cases fail before repair. A mocked swap or disappearance does not model
native recipe/charge combination, cooldown, item restrictions or shop access.
Owner6997 Dota verifies actual purchase/combination, altitude, capacity, respawn/
reconnect and native failures; active delivery is not certified by courier tests.

Request lifecycle regressions must separately cover all conversion/transfer,
Tome and Ascended purchase/sale services and their registered custom callbacks:
pause with no balances/stats/inventory/table writes; resume; pregame availability;
POST_GAME/DISCONNECT; Life elimination before native phase advancement; native
Ascended sell-order interception. Source test: `tools/tests/economy_lifecycle.test.mjs`.
Owner Dota timing/VConsole checks remain a separate gate.

Native consumable lifecycle (A088) extends the actual inventory Tome and shared
Blessing regression suites. Exacta2ff27a gives78 passes/15 failures across93
cases. Test all3 Tome types, Blessing item cast and direct shared entry against
pause, native post-game/disconnect, authoritative end before phase transition,
missing required APIs/enum, pregame/unpause and actual Life elimination through
LifeCore:SetLife. A rejected entry preserves an existing pending transaction.
Tome terminal retirement cannot reopen on a lower native phase read. Final six
related suites pass134 cases. Inspect real owner6997 item orders, queued casts,
pre/post-pause and result timing, charges/funding/modifiers and VConsole; these
source adapters do not establish engine order delivery or background settlement
and upgrade-reconciliation retirement.

Economy publication regressions (`tools/tests/economy_publication.test.mjs`,
A054) inject thrown/false/missing transport and accepted-then-thrown delivery
through real economy/Ascended functions, initialization, a registered transfer
listener and the main update. Preserve both transfer sides, approved protected
bonus, every eligible Boss recipient, Tome counts/stats and Ascended purchase/
sellback provenance. Retry latest rows through pause/disconnect and after native
POST_GAME without replaying mutations or normal main-loop work. Bound pending
state to24 slots, reject malformed keys and deduplicate warnings per outage;
successful delivery creates no retry traffic. All75 combined economy/reconnect/
item-recovery/inventory/startup cases pass offline, including ten new cases.
Verify actual6997 Gold/Lumber/bonus/Tome/Ascended state, native API return meaning,
reconnect/latest HUD, final delivery and outage cost in owner Dota/VConsole.
The fault injection is not an observed live network failure or exploit, and
does not prove rollback of arbitrary native currency/item exceptions.

Tome route regressions (A094,tools/tests/tome_purchase_route.test.mjs) add14
cases. Exact4259891 root/native-shop/KV gives seven passes/seven failures after
correcting new fixture metadata/stack/snapshot assumptions. Final ten related
suites pass135 cases. Cover all3 nonpurchasable physical Tome definitions, actual
root order cancellation before optional diagnostics/player readiness, unchanged
ordinary item/group/sell orders and malformed names, pregame per-type escalating
purchase/stats/count/row and Tome Knowledge, plus config metadata. Historical and
fixed source-positive probes exercise the synthetic native item/cast route
against the actual filter and canonical UI authority; these are not native
purchase certification. Existing native inventory/tool and root Init regressions
pass. Four locale descriptions and all generated aliases/mirrors match the new
purchase route. Actual6997 native/quickbuy/courier purchase rejection, item
visibility/dedicated behavior, real filter shape, pregame UI prices/Knowledge,
two-client reconnect and VConsole remain owner PENDING. Source full-check and
preservation evidence is in the central ledger. A095 separately reproduces
unsettled required Gold/charge outcomes; green route tests do not close it.

UI Tome settlement (A095 component,tools/tests/tome_purchase_settlement.test.mjs)
adds36 cases; two pending-UI tests are added to the HUD suite. Historical exact
ab0f40c loader covers the Economy module only; the config metadata control is
current, not old source. Final13 related suites pass213 cases. New coverage:
all3 types, pregame healthy payment/count/price/49point preservation, refused/
accepted-then-thrown/unknown native debit and additive stat observations,
unsubmitted-step recovery, context/reentry/Init/optional logging/publication,
float rounding, actual root recovery and POST_GAME retirement. Baseline healthy
cases additionally require the new pending0 field, so their old-source failures
do not mean normal purchases previously failed. Native base-stat getters are
added to old normal fixtures with their numeric/price/transfer assertions intact;
root adapters gain only the new recovery hook. Source-positive refused-debit
probe closes the demonstrated unpaid UI stat grant; physical charge consumption
is handled in the separate source component below. Actual native causal timing, concurrent Gold/stat changes, client
layout/pending text and four-language render/reconnect/audio/VConsole remain
owner6997 PENDING. No late value coincidence can resolve an unknown receipt.

Physical Tome settlement (A095 component,
tools/tests/tome_inventory_settlement.test.mjs) adds42 cases. Exacta3ab175
item/Economy loader gives five controls/37 failures; three healthy stacks,
non-hero rejection and current config metadata are controls. Final14 related
suites pass256 cases. Cover main-inventory/selected/real/non-illusion/live actor,
name/type/owner/charge validity; refused/after-error/unknown consumption; last-
charge deletion without stale reads; multi-charge deletion rejection; shared
item/player reentry and UI exclusion; Init/map retention; stat uncertainty; empty
cleanup refusal/after-error/retry, moved owners/new charges and terminal freeze.
First review exposes over-restriction of a consumed item detached before deletion:
the observed decrement belongs to the original captured actor, while deletion
must still prove current ownership. Retain all original healthy count/effect
assertions; normal feedback fixtures gain native identity/inventory fields.
Replace the old unsafe stat-before-failed-charge expectation with two explicit
held-receipt/no-replay assertions. Actual6997 charge/deletion/caster/stack/native
callback timing, both clients, slot use/drop/transfer, reconnect/death/end,
base-stat/price/points and VFX/SFX/VConsole/performance remain owner PENDING.
Value/handle observations are not engine atomicity or causal-receipt proof.

Lumber transfer settlement (A096,tools/tests/lumber_transfer_settlement.test.mjs)
adds50 cases. Loading exact860dccc Economy in memory gives nine healthy controls,
40 failed assertions and one intentionally skipped new-version metadata check.
The final13 related suites pass243 cases. Cover paired balance visibility before
observers, thrown Info/quote/transport/warning callbacks, independent latest-row
retry, registered listeners, same/reverse/shared-recipient synchronous reentry,
permission exceptions and context replacement, latest balances, both protected
subsets, invalid/false/non-integral/non-finite ledgers, representable deltas,
same-match Init, unrelated participants, disconnect eligibility, pause/end and
snapshot version. Do not reset Boons after a terminal state to emulate unpause:
terminal closure is intentionally irreversible; pause recovery is a separate
case. No test is native Gold settlement, network request deduplication, or actual
two-client acceptance. Owner6997 reconnect, UI convergence, VConsole and dense-
wave overhead remain PENDING. A097 below separately repairs source handling of
unacknowledged native currency outcomes; native causality remains unproven.

Native currency settlement (A097,tools/tests/currency_settlement.test.mjs)
adds97 cases; both HUD copies gain a pending-currency case. Exactf803a7f Economy
loaded in memory gives13 controls/83 failures and one skipped new-metadata case.
Final16 related suites pass394 cases. Cover all3 normal rates/return contracts;
refused/throwing/partial debit and credit; immediate read outages, accepted-then-
thrown effects and no late-coincidence promotion/replay/refund; captured bonus
and ordinary-Lumber restrictions; idempotent pure-credit recovery; known paid
unsubmitted credit readiness; team/connection policy; reentry at query/effect/
publication boundaries; no persistent gift-recipient guard; context/Init/native
integer/headroom/malformed balance/permission/lifecycle gates; actual root
recovery/retirement and mirrored HUD transitions/roster rebuild/localization.

Four review cases fail against the first repair, exposing API loss in final
reads, late sender disconnect and context replacement in the final lifecycle
query. Keep unsubmitted work retryable, recheck connection before initial debit,
and check ownership after external validation. Existing listener and Lua fixtures
gain the missing documented AbilityCost7/SharedGold18 symbols; preserve every
numeric, registration, protected-fund and price assertion. The separate audit Lua
fixture also gains missing PurchaseConsumable3; its23 cases pass while preserving
the reliable50/unreliable950 payment/10-Lumber assertion. Four root adapters
gain the new recovery hook. Fresh independent Lua scenarios clear test-only
receipt maps; production Init retains them.

Compile only changed economy.js/economy.xml through the verified existing Steam
addon junctions with installed resourcecompiler: each exits0,1 compiled/0failed.
No recursive/map/package operation. The existing shutdown diagnostic
Leaked KeyValues blocks164 remains visible; this is not a gameplay VConsole pass.
Actual native cap/timing/GoldFilter attribution, dedicated server, two clients,
real pending UI/focus/reconnect, terminal callbacks and dense-wave retry overhead
remain owner PENDING. Synchronous balance observations are not causal receipts
or exactly-once proof. Comprehensive coverage and other native credits stay open.

Tome feedback regressions (A087,tools/tests/tome_feedback.test.mjs) exercise the
actual three inventory item classes and custom UI purchase service/listener.
Exact88b51eb production modules give one healthy control/25 failures; final26
cases pass. Test all3 stats/both routes against sound, particle creation and
particle release errors, missing optional APIs, stacked charges, automatic native
charge deletion, consumption-before-feedback, failed Info logging and final
count/next-price delivery. A repeated native-style cast attempt against a still
live charged item exposes the old repeat-stat fault. Required stat/charge errors
stay visible and are never automatically replayed. Seven related suites give67
passes; full checks exit0/zero failures with177 invoked Node files. Read-only
models/resources resolve303 icons/318 literal paths. Owner6997 Dota verifies
native charge deletion/timing, all3 stats, stack/sell/reconnect and actual effects/
sound/VConsole. Native mutation atomicity and inventory-item eligibility are
separate gates; optional-error isolation does not certify them.

Economy same-match initialization regressions (A055,
`tools/tests/economy_initialization.test.mjs`) use a native-style append-only
listener fixture and dispatch all five economy requests after repeated Init.
Check preserved funds/protected subset/paid Tome escalation, pending publication,
Ascended callback uniqueness and real purchase/sale provenance, original-item
recovery with retained funding, missing manager/method, partial registration
failure/retry and fresh-module zero state. All83 combined economy/item/startup
cases and46 legacy behavior cases pass after explicitly isolating independent
fresh-match test ledgers. Preserve every prior numeric/assertion criterion.
Verify actual6997 one-event/one-handler, same-match rebinding, native listener
lifetime, recovery, reconnect and fresh-server restart in owner Dota/VConsole;
these mocks do not certify whole-addon reinitialization or hot reload.

Gold API fixtures must use documented native reason members and reject nil
instead of inventing constants used by production. Test actual conversion/sale
through the real scoreboard filter: exact balance/refund provenance, one payout,
kill Gold counted and sale returns excluded. Source regression:
`tools/tests/gold_reason_contract.test.mjs`; audit A018 records native binary/API
corroboration and the remaining owner Dota binding check.

Economy identity regressions: `tools/tests/economy_player_ids.test.mjs` exercises
actual direct services and all seven registered economy callbacks with malformed
or out-of-ledger sender/recipient values. Native int boundaries must receive no
malformed values; rejected requests leave Gold/Lumber/bonus/stats/items intact.
Cover native-valid non-team slots, native-invalid occupied-range slots, first/
last initialized slots and Ascended's early sell-slot lookup. These are strict
API-boundary fixtures, not proof of native coercion, transport spoofability or
an observed in-game exploit. Owner Dota acceptance remains pending; see A033.

Boon/Spellbringer identity regressions (`tools/tests/request_player_ids.test.mjs`,
A057) exercise malformed/nonfinite/fractional/out-of-slot and native-invalid
actors through direct vote/cast gates and both registered callbacks. Malformed
or out-of-range values never reach native int lookups; native-invalid match
slots stop at the validity check. Reject before ground/feedback queries,
publication, votes, mana/cooldowns or effect dispatch. Cover non-table envelopes,
native-valid24/63 adversarial fixtures, first/last match slots, both teams and
all eight successful paid spell dispatches, plus stale vote/card, team and phase
controls. All77 combined request/economy/setup/selection/vote/Spellbringer cases
pass offline. These typed fixtures do not prove real packet spoofability or
native ID coercion; owner6997 Dota must verify sender identity, feedback, normal
casts/votes, reconnect and VConsole. Spell-effect stubs are dispatch evidence,
not gameplay/VFX/SFX acceptance.

Boss reconnect awards: run `tools/tests/boss_reward_reconnect.test.mjs` through
actual wave-death/reward/economy callbacks. Verify temporary disconnect/loading
with selected hero, abandonment, absent offline hero, opponent isolation,
reconnect snapshot without replay, all12 Boss payouts and Dividend stacks.
Gold/XP/Lumber must agree on the existing participant query. Owner Dota must
confirm native disconnect/abandon timing and that economy UI restores the
server balance without another reward on reconnect.

Inputs:
- player count,
- difficulty,
- all 60 wave definitions,
- actual entities/threat costs,
- Gold bounties,
- killer bonus,
- Boss Lumber,
- conversion,
- normal item spending assumptions,
- Tome spending,
- Ascended tiers,
- Boon economy modifiers.

Outputs:
- Gold/player by wave,
- Lumber/player by wave,
- first major item timing,
- first Ascended timing,
- Ascended count at 60,
- sensitivity by team size,
- economy-build sensitivity,
- runaway cases.

Targets:
- every wave-60 player can afford four distinct Ascended purchases (including
  base-item Gold costs and any Gold→Lumber conversion),
- record Lumber and Gold by wave for solo and team sizes 2–5,
- deep Endless may support additional upgrades.

Quickening source regressions: `tools/tests/boon_quickening.test.mjs` drives real
Boon acquisition and the actual hero spawn handler with native boundaries mocked.
Check25/50/75AS on Sven/Lina/Dazzle/Sniper selected-hero pilots, rank cap, opposing
team, no duplicate modifier/award/heal, stale/illusion/clone/double/Boss exclusion,
late spawn, reset, failed-add retry, client transmission and56 roster-name binding.
The roster loop is ownership/plumbing coverage, not a56-kit combat review. Owner
Dota must verify native attack speed/rate and cap, item/ability coexistence,
death/reconnect persistence and actual transmitter refresh. No new VFX/SFX/assets
are authored; existing four-language Quickening text/choice presentation remains.
See A035 and the full27-definition effect coverage ledger.

The expanded same suite covers native armor, magic resistance, stacking status
resistance and flat movement-speed Boons independently at all three ranks and
without Quickening. Each shares one modifier with the other four stats and
replicates all fields. Reset must clean a team with only a non-Quickening Boon;
late heroes restore every accepted stat. Check native property registration,
opponent exclusion and no health/mana/point writes. These are component values,
not a combat/stacking/cap simulation. After a full reload, owner Dota verifies
actual totals, damage/disable duration, movement and item/hero interaction on
the four pilots. No stat formulas or native caps are overridden; see A036.

Health/restoration additions in the same suite verify250/500/750 Vitality
property values and20/40/60 received-heal/HP-regen coefficients, rank caps,
opponent isolation, repeated/combined refresh, reset, late-hero restoration and
client data. No test models native final max/current HP or multiplies healing
into a pretend engine result. Owner Dota must test wounded/full/dead heroes,
repeat spawn/unrelated stat refresh without a refill, real native heal/regen
sources, item/ability stacking and caps. Field Medicine has no added outgoing
source coefficient; ordinary native healing behavior remains authoritative.
Fully reload the expanded modifier declarations; see A037.

Conditional damage/window additions in the same suite cover War Training,
Boss Slayers, Arcane Knowledge and Execution Training; verify actual native
creep/Boss/player classifications, magical non-item inflictors, strict35% HP
boundaries and combined components in Dota rather than treating coefficients
as measured final damage. Battle Rhythm adds an actual WaveManager start
regression and a native15second movement window. Verify its actual expiry/
movement invalidation, pause and resource-blocked starts, mid-window acquisition,
death/reconnect/hero replacement, no renewed time on repeats, next forward wave,
end/reset cleanup and client replication. Full reload for the new linked class;
all relevant Dota/VConsole/dense-wave/stacking gates remain pending. The hidden
window has no new particle/sound/icon; check existing card text in four locales.
See A038–A040 and the effect ledger; these checks alone do not certify Recovery or Pacts.

Blood Pact source regressions add its existing wave20 offer gate/Unique cap,
paired30 PvE/-20 native HP-percentage fields, PvE exclusions, named-field changes,
negative-only reset, four selected pilots, native attachment failure/retry, late
restore, authoritative client transmission and combined damage/flat-HP Boons.
All41 hero-effect cases pass after A045; the five additions fail before repair.
No test predicts final maximum HP or current-HP clamp. After a full reload, owner
6997 Dota must verify native negative extra-health percentage with Vitality,
Strength/items/hero abilities, wounded/full/dead acquisition, repeated unrelated
refresh without health refill, respawn/reconnect and reset. Check actual native
damage/mitigation/flags and existing four-language card30/20 presentation. No new
asset or UI resource compilation; runtime/VConsole acceptance remains PENDING.

## 6. Combat benchmarks

Same-match initialization (A071, tools/tests/wave_initialization.test.mjs): fifteen
cases cover retained scheduler/config/difficulty, pending/live/resolution/recovery
state, Life/Boss/special/reward state and resource callbacks. Earned deaths still
pay once after Init. Check terminal Life, missing rows, listener ID0, mandatory
KV/API failure/retry, reentry fences and timer retirement/rearm. Exact f020bc9
sources give14 failures/1 fresh-start control. A separate actual Boss callback
continuity case complements the explicit fresh-registry fixture case.

Tests that intended fresh Wave/Life/Boss state now use tests/lib/wave_fixture;
numeric, payout, timing and report expectations remain intact. The helper keeps
the same fake event bus and retires old timer/resource ownership. Callers own
other services/clock; this is not a fresh-VM/native-lifetime proof. All94 focused
and46 legacy Lua cases pass offline. One report scenario in the initial full run
still retained terminal Life; it now uses the explicit fresh Life boundary.
Owner6997 Dota must verify cold boot and same-object binding through normal/Boss/
pending/death/terminal phases, native handlers/contexts, Life/reward/AI continuity,
reconnect, VConsole and performance. Whole Activate/other-service lifetime,
map VM reset, missing-data start gates and uncertain physical registrations stay
open. A void setter or legacy nil adapter is not native acceptance proof.

Resource submission recovery (A070, tools/tests/resource_recovery.test.mjs):
thirteen cases exercise actual gate, wave think/manual batch and Tools wait
methods with explicit native adapters. Before repair the exact98ba305 sources
give10 failures/3 controls. Verify5second backoff,3attempt per-gate/name ceiling,
accepted slow requests without timeout replay, native reentry/duplicate plans,
callback-before-error and accepted-then-raised errors, late completion after the
budget, protected diagnostics and cached peers. Pending batch/table/deadline
identity remains stable, and callback completion is required before actual
normal/Boss delivery or Tools hero discovery resumes. Pause/native end stop new
automatic retries; version metadata is independent. All49 combined resource/
Tools/wave-spawn/native-Boss/Future-effect cases pass offline. No existing fixture
migration. Native retries may acquire more than one resource handle after an
unconfirmed raised call; bound submissions and verify actual6997 load/cache,
late callback/error behavior, all relevant normals/12 Bosses/Future/Tools, pause/
reconnect/end, VConsole, performance/memory and long-match network cost in owner
Dota. A missing callback or exhausted budget remains blocked; no ERROR-model
fallback or spawn deadline bypass. Full service reinitialization remains open.

Wave/Life presentation (A068, tools/tests/wave_life_publication.test.mjs): thirteen
cases exercise actual manager initialization, normal/Boss leak, Life setter/
restoration, reporting, Boon closure, hostile/Boss retirement and the main final
update with native adapters. Missing/thrown/false and accepted-then-thrown UI
transport cannot strand a leaked actor or skip a zero-Life winner. Retain only
latest rows and recover each channel independently; older accepted reentry
cannot erase a newer pending Life snapshot. Sound/shake failures are independent,
including absent functions, bounded diagnostics and recovery without replay.
Healthy native arguments, leak penalties and legacy nil returns remain compatible.
Final postgame retry does not restart effects, visibility or gameplay. All101
focused wave/reward/Boon/report/economy/selection cases pass offline. Owner6997
Dota must verify real Core entry/death ordering, zero-Life/end/reconnect, two-row
replication, sound/shake, VConsole and dense-wave cost. Native effect and delivery
acceptance, mandatory winner/remove errors and same-object resets remain open.

Shared player attribution (A067, tools/tests/player_owner.test.mjs): thirteen
cases exercise actual stats and wave reward/Boss death methods with mocked native
adapters. Indirect/controller-only ownership receives the existing20% bonus;
valid direct ownership retains priority. Malformed/native-invalid IDs cannot
mask a valid fallback or reach int-taking validation with invalid shape. Nil,
deleted, self/cyclic and over-depth chains yield unknown; changed owners are read
fresh. Dead owners/slot23 remain attributable, opponents cannot take another
team's bonus, and duplicate rewards stay blocked. Missing/throwing ownership
getters cannot abort shared Boss Gold/XP/Lumber/votes or registry cleanup. Error
count/logging is bounded and a failed logger cannot turn lookup into a gameplay
failure. Versions remain independent. All59 focused stats/reward/Boon/wave cases
pass offline. Owner6997 Dota must verify real ownership inheritance and native
events/handles, bonus/XP/cohort outcomes, VConsole and dense-wave lookup cost.
These mocks are not certification of native callback ordering or all entity APIs.

Reward Gold settlement (A099,tools/tests/reward_gold_settlement.test.mjs)
adds53 cases. Exactf21a9f5 Rewards preload gives six controls/46 failures and one
intentionally skipped new-metadata case. Final14 related suites pass317 cases. Cover
exact/refused/partial/throwing/after-effect payment; typed/missing/pre/post read
and native-int/headroom gates; no late promotion/replay; fractional epsilon;
known-unsubmitted recovery without a hero; latest carry under query/effect
reentry; currency/Tome/Lumber fences and independent new earnings/XP; Init/
context replacement/end/paused-policy; bounded latest evidence; and optional
outcome/diagnostic failures independent of required uncertainty. The optional
latest-evidence failure first fails against the initial repair; isolate that
write from aggregate failure recording, then rerun. Keep the existing counters,
amounts, membership, Boss vote/Lumber and cleanup assertions intact.

Healthy legacy fixtures gain GetGold that reads the same balance their native
credit updates. The Gold-after-error Boss case now confirms its exact immediate
observation; XP-after-error keeps its earlier uncertain semantics. The persistent
uncertain-Gold Init fixture explicitly fails that post-credit read. Shared Lua
reward spying gains matching balance readback and documented CreepKill13.
Do not replace healthy engine methods with an arbitrary success fallback or
relax amount/registration/last-hit assertions. The first full run finds the same
missing native readback in player_owner and wave_initialization, plus the latter's
missing CreepKill13 symbol. Add these fixture contracts; their original native
Gold,20% bonus, membership and listener-count assertions remain intact. Runtime cap/filter/causality,
two-client/reconnect/VConsole and dense-wave overhead remain owner PENDING.
The separate XP lookup terminal gap is repaired in source by A100 below; native
XP acknowledgement and engine acceptance remain unproven.

Reward XP dispatch (A100,tools/tests/reward_xp_dispatch.test.mjs) adds42 cases.
Historical exactc38dd83 Rewards gives17 controls/24 failures and one skipped
new-version metadata case. Final13 related suites pass193 cases. Cover
authoritative/native end during initial/final selection and validity queries;
actor/service/carry/latch replacement; deleted/unknown handles, missing method/
reason, typed/finite/native-float range; query/read/effect reentry; latest new
carry; Init; exceptions/diagnostic failure and no replay; paused/dead/cap/point/
four-argument compatibility; rounding; selected-hero absence and actual root
delayed dispatch/retirement. A further validity-loss review first fails against
the initial repair; recheck native player validity after actor queries.

Keep original wave/Boss/death/ownership assertions. Two fixtures returned a new
hero table for every selected-hero query; reuse one authoritative actor per slot
instead of relaxing source identity checks. Supply the missing XP reason in the
wave-death fixture. Fresh native enum lookup confirms CreepKill XP2 (HeroKill1)
and Gold13; correct test constants and their exact native-call assertions across
the relevant suites/shared Lua. Production already uses native symbolic reasons;
this is not a payout/balance change. The shared Lua reward group must define
CreepKill2 before its first deferred-XP case, not in the following test; all46
shared cases pass after moving setup, with the6-XP/once-only assertion intact.
Correct a whitespace parse error in three
generated native-end tests and a final-selection adapter that returned an
obsolete value; retain no-mutation/carry-preservation assertions. Preserve the
four explicit native XP arguments supported by primary docs/examples; MCP's
extra cloneCount field does not authorize guessing a default. Native6997
ABI/cap/delta/clone/selection timing, two-client/reconnect/VConsole and cost remain
owner PENDING. A101 below repairs the root-wide post-result dispatch gap in source.

Root terminal boundary (A101,tools/tests/root_terminal_boundary.test.mjs) adds70
source/mock cases; exact174ca47 root/native-shop modules give10 controls/59 failures
and one skipped new-version metadata case. The original source-positive probe
reproduces two vision writes, one native shop spawn and one inventory swap after
Boons.EndMatch while native state remains10. An earlier12 related suites pass371
cases. Cover authoritative/native11/12 end before entry and during root callbacks,
all six final publication channels, a later publisher queuing an earlier channel,
late failed single-row delivery, direct stash/backpack/native-shop gates, cached
trigger validity, native factory/setter callbacks, root spawn setup/courier paths,
retained financial journals/carries, multiple heroes, healthy pause and metadata.

A warm-cache review first fails two cases against the first repair: trigger
validity can finish the match before universal-shop setup or a misleading cached
success. Recheck before either outcome, preserving the already returned handle.
The first related run has304/305 passes; its Tools publication fixture replaced
Boons with a publication-only stub missing the existing terminal method. Give
that stub the native phase predicate; keep row-retry/no-scan/no-replay assertions.
Existing native shop, item-handle, active/paused, reward and report assertions
remain intact. Owner6997 actual end/callback timing, trigger/recipe/backpack
behavior, spawn setup, VConsole, multiple-client/reconnect and dense-wave cost
remain PENDING. Root fences do not establish child-internal atomicity or whole-
game acceptance. A102 below repairs the separate selected-actor dispatch gap.

First full run invokes188 Node files, failing two groups/three fixture cases.
The Tools switch integration likewise replaces Boons with a RefreshHero-only stub;
supply its terminal predicate while preserving level6/five-point initialization
assertions. Two Ascended root fixtures attempted POST_GAME then resumed the same
match. Keep their live recovery/commit/retry/once-only assertions before end;
add two independent pending-terminal cases retaining the exact financial record
with no reward/vision dispatch. A regressed native phase afterwards cannot resume
the authoritative ended match. Do not clear its flag. Five focused suites pass164
cases after these corrections; production stays unchanged through the second
full run, which passes188 invoked Node files with zero failed checks.

A later readiness-cache review adds four world/personal native setter exception
cases, first failing with66/70 passes. The first repair cached before SetShopType
returned, letting a subsequent call bypass failed setup. Restore live cache
ordering after normal setter return; preserve a factory handle before setup only
when the preceding callback has already ended the match. Preserve native error
propagation and avoid automatic replay or interpreting nil as readiness proof.
Unknown native/orphan cleanup remains owner pending. Final root/native delivery
suites pass82 cases (all70 new plus12 existing). Rerun the full check after this
source correction; the prior green full run is not final acceptance for new code.
Final full check exits0 with zero failed checks and188 invoked Node files, plus
the existing wave-pressure/native-Boss source/mock gates. Read-only resource
verification passes303 icons/318 paths; all17 map records and7 contributor/5
release sentinels remain intact. Logs and separate owner-runtime gates are in A101.

Selected-hero authority (A102,tools/tests/selected_hero_authority.test.mjs) adds53
cases. Exactdacc8ec root/native-shop/validation modules yield11 controls/41
failures/one skipped new-version case. Seven related suites pass227 cases before
the last diagnostic integration case; five final focused suites pass150 cases.
Cover live callback replacement/removal, old-cache retirement, direct stash/shop
ownership and class/team/service exclusions, stash/backpack interruption, native
factory/cached-trigger/origin handoff, peer-isolated lookup/diagnostic failure,
malformed IDs, dead discovery/respawn and metadata. Source probe first reproduces
old-actor delivery; require explicit Lua markers and empty stderr in all cases.

First related run passes219/224. Two direct-shop fixtures never selected their
otherwise real hero; select it in the fixture. The delayed-XP root test supplied
only an XP actor, so give that integration actor its real-hero/class/player/team
methods; preserve exact17XP/fractional-carry/once-only/four-argument assertions.
Replace the old exact25-validity/3-selection query count with a documented bounded
budget (256 of each for24 slots/one live actor), preserving cache/eligibility/no-
invalid-native-query assertions. The valid-ID terminal test allows the shared
helper's two validity reads while retaining no-late-write checks. Shared Lua
inventory tests now select three explicit primary heroes; the personal-shop
feedback fixture supplies the same native class/team/selection contract. No
contributor hero-kit fixtures are changed. Owner6997 actual replacement/deletion/
native-query timing, clone/Tempest identity, HOME access/recipes, multiplayer/
reconnect/VConsole and repeated-check overhead remain PENDING. Child-internal
Ascended recovery after a result remains A103, not certified by the root wrapper.

First full run invokes189 Node files and fails one static source-layout assertion
in hero_health.test.mjs: it requires the health call literally inside the former
self.playerHeroes loop. Keep free-passive/point initialization ordering checks;
replace that brittle loop-layout check with actual root + real Health delivery
in the new suite. Verify absent selection emits nothing, later selection emits
once, repeated ticks do not duplicate it and level6/five ordinary points remain
unchanged. No production source change follows the first full run; rerun full
checks after the test correction. Both full attempts are logged in A102.
Final full check exits0 with zero failed checks/all189 Node files invoked, plus
the existing wave-pressure/native-Boss source/mock checks. Resource verification
passes303 icons/318 paths; all17 map records and7 contributor/5 release sentinels
remain intact. Completion is local Nov29; work-start log/version dates stay28.
Runtime and whole-goal acceptance remain separate.

Reward initialization regressions (A066,
`tools/tests/reward_initialization.test.mjs`) preserve whole/fractional Gold/XP
and table identity, accepted fractional carry, once-only deferred delivery,
uncertain diagnostics/log deduplication, active native Gold/XP callback latches
and newly booked rewards. Verify already loaded authored values remain stable,
nil/empty/thrown initial data reads can retry without losing carry, missing maps
are filled, the native bounty suppression/configuration/estimate paths stay
compatible, and fresh modules start empty with version metadata. No listener
or timer is installed by the fixture. All76 focused reward/initialization/Boon/
wave/membership cases and46 legacy Lua cases pass offline. Owner6997 Dota must
verify supported same-object rebinding, real carry/diagnostics/callback order,
native KV availability, reconnect/end behavior and VConsole/cost. This is not
WaveManager/whole-addon reload, fresh-map VM or missing-data gameplay acceptance.

Native wave-reward delivery regressions (A065,
`tools/tests/reward_delivery.test.mjs`) inject Gold/XP errors before and after
mock native mutation through actual Boss death. Remaining teammates, XP despite
Gold failure, Boss Lumber/vote and mandatory death/Boss cleanup continue. An
attempted native call is not replayed merely because it throws; diagnostic totals
are uncertain attempts, not confirmed unpaid debt. Missing APIs/hero or failed
read preserve unattempted carry and recover through the existing main update.
Cover native/lookup reentry, new earnings during lookup, fractional carry,
ordinary return compatibility, bounded diagnostics/logging, malformed IDs and
channels, terminal freeze and version metadata. Two legacy service mocks expose
the new flush hook without relaxing item or timing assertions. All76 focused
reward/wave/Boss/Boon/membership/inventory/recovery cases pass offline. Owner6997
Dota must verify actual Gold/XP callbacks and return meaning, level50 cap and
point behavior, reconnect/end timing, VConsole and cost. Native uncertain-outcome
reconciliation remains open; mocks cannot certify exactly-once engine effects.

Selected-hero periodic delivery (A063,
`tools/tests/selected_hero_tracking.test.mjs`) uses the real main update,
inventory swaps, native-shop adapter and pending-XP delivery. Check selected hero
replacement with untouched former inventory, late selection without a new spawn,
exact item identity/opaque charge/cooldown/provenance preservation, once-only
pending XP, and no repeated spawn/ability/point setup. Duplicate clone/double or
obsolete spawn notifications cannot poison the delivery cache. Clear null/missing
or invalid-slot handles, restore later selection, retain selected dead heroes and
exclude wrong owner/team/spectator/non-primary entities. Cover missing native
selection API, malformed IDs before native queries,24-slot discovery bounds and
terminal early return. Old delivery/recovery fixtures now expose native selected
hero/team/primary methods without weakening their item or numeric assertions.
All92 focused tracking/inventory/recovery/Boss-spawn/Boon/stats/health cases pass
offline. Owner6997 Dota must verify actual native selected-entity timing, replacement,
temporary disconnect/reconnect, clone/double eligibility, pending restoration,
XP/current items/personal shop and bounded-query cost/VConsole. A lookup snapshot
does not prove atomic identity across every later native callback. Other spawn
setup eligibility, missing-event initialization and full reload remain open.

Optional match-report delivery regressions (A062,
`tools/tests/match_report_publication.test.mjs`) exercise thrown/false/missing and
accepted-then-thrown initial/final snapshots through actual Life resolution and
the main update. Keep collection, result and metric logs once; retry latest
snapshots only, including native11/12 and final-only delivery. Ready=1 waits for
all missing wave/summary rows and retries its own rejection independently. Cover
the123-record bound, canonical keys, warning deduplication, legacy nil adapters,
schema2/version snapshot, no healthy retry traffic and fail-stop isolation for
non-transport logic/retry errors. The older report regression now requires
preserved data and eventual complete delivery instead of expecting permanent
loss from a transport exception. Native11/12 with a delayed state-change event
must finalize once before the main callback can retire; preserve earlier specific
Life results and the existing ended/winner0 fallback. All73 focused cases pass
offline. Actual native acceptance/replication ordering,
reconnect/current report dialog, VConsole and full120-row delivery cost remain
owner Dota gates. No new UI layout or asset needs compilation.

Scoreboard lifecycle regressions in `tools/tests/scoreboard_lifecycle.test.mjs`
drive actual Life defeat before native phase changes, native11/12, late hurt/
death/Gold events, untouched native Gold filter payload/result, live pause and
wave60 VICTORY, initial/partial/false/thrown/missing UI publication, deduplicated
row warnings and final retry/retirement. All28 focused counter/economy/death/
reconnect cases pass after A051. Verify real6997 native filter/event ordering,
actual final scoreboard and quick HUD, participant/reconnect changes and outage
cost in owner Dota. Counter freeze does not certify native level/Lumber/client
fallback rendering or authorize blocking normal Dota Gold events. No UI or
resource change; engine acceptance remains PENDING.

Scoreboard per-life kill accounting (A061,
`tools/tests/scoreboard_respawn.test.mjs`) drives the actual shared NPC spawn
handler and registered death observer. Both player teams count four deaths of
the same opposing hero once per life;32 non-hero respawns retain existing summon
owner attribution. Duplicate spawn notifications for a dead/null unit cannot
clear its latch. Retain leak/no-reward/friendly exclusions and all unrelated
reward/death flags. Native11/12 and authoritative end prevent latch mutation or
new counters. A new handle reusing a numeric index has an independent first death.
Check the version snapshot and unchanged five-field wire schema. All69 focused
scoreboard/death/spawn/Boon/Gold/HUD cases plus the standalone scoreboard Lua
regression pass offline. Owner6997 Dota must verify real same-handle ordinary
respawn, reincarnation event ordering, kill attribution, duplicate delivery,
reconnect/current HUD and VConsole. Native delayed death events across a new
life remain unverified; no mock proves the native sequence. No hero ability,
respawn timing, reward value, UI layout or asset change is included.

Spellbringer terminal regression: `tools/tests/spellbringer_lifecycle.test.mjs`
must cover all8 new-cast entry paths, the registered client callback and thinker
after actual LifeCore elimination while native phase remains live. No new mana
spend, cooldown, effect, regen or late registration; native terminal phase,
live pause/resume and the nonterminal wave60 marker are separate cases. Native
SetGameWinner timing and actual VFX/SFX/cleanup remain owner Dota checks.

Spellbringer publication regressions (A058,
`tools/tests/spellbringer_publication.test.mjs`) inject thrown/false/missing and
accepted-then-thrown metadata/player delivery. Cover listener/thinker setup,
all eight paid dispatches on both teams, effective-cost refunds, both players'
regen/cooldown updates, latest costs during pregame/pause/disconnect,25-channel
bounds/warnings, final-only retries at authoritative end/native10–12 and healthy
no-retry traffic. A separate data-only snapshot case forbids loading engine
modifier classes just to read a version. All65 combined Spellbringer/request/
spawn/cleanup/aura/diagnostic/preview cases pass offline. Dispatch stubs do not
certify actual gameplay/VFX/SFX. Owner6997 Dota must verify native API results,
initial/reconnect/current HUD, actual mana/cooldowns/effects/refunds, final
delivery, VConsole and outage cost. No new assets/layout need compilation.

Spellbringer same-match initialization regressions (A059,
`tools/tests/spellbringer_initialization.test.mjs`) preserve spent mana, running
cooldowns, mode/Boon tuning, dependencies, pending rows and actual support-cast
registry handles. Use append-only listeners and captured callbacks to check one
request/one handler, no active reschedule, retired/stale token isolation, missing/
null setup, accepted-then-thrown timer setup, explicit rejection/native ID0,
visible exceptional tick/rearm and replacement ownership. Keep fresh-module100
mana and terminal final-delivery behavior. All76 combined cases and46 legacy
cases pass with explicit independent fresh-match test fixtures. Owner6997 Dota
must verify native callback timing/retirement, listener lifetime, repeated supported
service rebinding, actual resources/summon expiry/counters, reconnect, VConsole
and cost. No mock proves whole-addon reload, map-restart VM lifetime or void
setter acknowledgement; no new layout/assets require compilation.

Boon same-match initialization regressions (A060,
`tools/tests/boon_initialization.test.mjs`) use append-only native registrations
and captured real vote callbacks. Preserve stack/Unique caps, history/recent
weights, both teams, exact active vote/deadline, earned queue order and wave
deduplication. Check original timer resolution, stale callback isolation, terminal
closure, pending latest publication/warnings, wave-rhythm time, dependency rebinding,
missing state/API, pre-acceptance throw/retry, false rejection, native ID0, legacy
nil adapters and fresh-server emptiness. Record the initialization version.
The four-pilot case in boon_quickening also retains actual modifier objects,
unchanged HP/mana/points, no add/refresh/remove calls and ten seconds remaining
in the original fifteen-second window. Independent match scenarios explicitly use
test-only fresh fixtures; production Init does not reset a match. All112 combined
cases and46 legacy cases pass offline. A further24 spawn-recovery cases pass after
making the inherited runtime-regression fixture's fresh-match boundary explicit;
the initial full check exposed that remaining fixture dependency. Owner6997 Dota
must verify actual event/
timer lifetime, supported rebinding, modifier/stat/window retention, vote/HUD/
reconnect/end behavior, VConsole and cost. No mock certifies whole-addon reload
or native timer installation/recovery. No new layout or assets need compilation.

Spellbringer reconnect regression in `tools/tests/boon_spellbringer.test.mjs`
must distinguish temporary disconnect/loading with selected hero from confirmed
abandonment and absent offline slots. Check actual WaveManager/reward membership,
live2v2 regen, current Boons, reconnect without refill/cooldown reset, spectator
exclusion and preserved true-unequal-team formula. Numerical fairness of that
formula remains a separate balance decision, not proved by membership mocks.

Shared match-participation regressions (A064,
`tools/tests/match_participation.test.mjs`) drive actual wave count/plans,
tracked Boss death handling, shared Gold/XP, Boss Lumber and Spellbringer normalization.
Compare absent/deleted/present selected handles across all seven native connection
states. Keep dead selected heroes and connected preselection slots eligible;
exclude abandoned players, invalid teams/spectators and deleted offline handles.
Check correct surviving recipient shares, no ghost reward/XP carry, genuine
temporary-disconnect reward/reconnect idempotency, pending XP delivery once,
unchanged regen formula/mana/cooldowns and the existing one-decimal HUD payload.
Preserve the current frozen wave plan, bound queries to24 slots, retain ascending
IDs0/23, and skip unnecessary selected queries for connected/abandoned slots.
Snapshot the separate participation version. All66 focused participation/Boss/
Boon/wave/Spellbringer cases pass offline. Native6997 handle deletion vs nil,
connection timing, snapshot membership, reconnect and cost/VConsole remain owner
gates. Tests mock resource readiness and do not certify native precache or balance.

Spellbringer support aura regression: `tools/tests/spellbringer_boss_auras.test.mjs`
uses current server HERO1/CREEP2/BASIC18 masks (not simplified BASIC2 fixtures).
Check all12 mapped native hero Boss classifications, normal creeps, player and
opposite-arena exclusion, both defending sides and HP-relative reflect caps.
Actual aura application, movement/damage effects, stacking/dispel/expiry and
native Boss interactions remain owner Dota checks; name coverage is not12 kits
of combat acceptance.

Spellbringer summon registry: `tools/tests/spellbringer_summon_cleanup.test.mjs`
covers512 repeated support casts per team without hostile-query spells, idle
thinker cleanup, deleted-handle short-circuit, retained living actors, untouched
scheduled pending deaths and pause/query behavior. This is registry lifecycle
evidence, not a native entity soak test or measured frame-time improvement.

Spellbringer creation failures: `tools/tests/spellbringer_spawn_failure.test.mjs`
injects nil/deleted returns at first/middle/last group positions, verifies exact
discounted refunds, no success publication, no stale temporary registration,
fresh full retry and preserved earlier groups. Single-source War/Thorn guards
are separate controls. Keep all60 successful Future profiles, ownership and
formation/lifetime checks. Native deletion/OnDeath timing and generic setup/
removal exceptions remain separate owner Dota/implementation acceptance work.
Per hero/build measure:
- single-target DPS,
- AoE clear,
- effective HP,
- sustained healing,
- control uptime,
- movement,
- mana sustain.

Maintain role envelopes, not one universal number.

Tank/Support solo builds may clear slower, but must progress independently.

## 7. Boss matrix
Test every Boss:
- 1–5 players,
- 5 difficulties,
- melee-heavy,
- ranged-heavy,
- spell-heavy,
- high sustain,
- high control,
- wave-scaled team levels,
- relevant Ascended interactions.

Assert:
- no permanent CC lock,
- no reflect suicide loop,
- no custom health-phase gates or signature-attack fallback,
- each of the 12 Bosses is the mapped native roster hero with its native Q/W/E/R kit,
- native hero build and item milestones scale to the current wave/team level,
- native ability orders select defenders on the opposing team and cast only when legal,
- empty-lane Bosses do not spend active spells/items; local no-target attacks wait for defenders inside their verified native effect radius,
- cast phase/channel is uninterrupted; after casting and losing combat targets the next route think resumes the current Core waypoint without the four-second stuck delay,
- Boss wave contains only its Boss,
- no path skip,
- one leak resolution.

## 8. Spellbringer tests
For each:
- valid PvEvP target,
- invalid direct hero target,
- Co-op availability,
- insufficient mana,
- reconnect,
- cap full,
- target dies mid-cast,
- simultaneous casts,
- Purification counter,
- Future Reinforcements no Boss and no Life-leaking route,
- no Gold/XP farming.

## 9. Unit-cap stress
Stress with:
- weak 5-player team,
- Summoners,
- Spellbringer extra units,
- Future Reinforcements,
- mass VFX,
- disconnect/abandon,
- Boss transition.

Watch:
- max active units,
- active hostile population,
- stale units/thinkers after many waves,
- server/frame hitch indicators.

No steadily increasing stale entity/thinker count.

## 10. Match-only progression tests
Assert that no account profile, permanent bonus, talent tree, unlock, or post-match
reward is loaded or granted. Match hero XP/levels, skill points, Gold and Boons
must continue to work within the current match.

## 11. Reconnect tests
Reconnect during:
- normal wave,
- Boss,
- Boon vote,
- queued build choice,
- Ascended transaction,
- Spellbringer cooldown,
- surrender,
- Endless transition.

No duplicate/missing state.

Passive HUD regression: `tools/tests/passive_hud.test.mjs` executes both shipped
JS mirrors against all56 production Ability5 assignments, numeric-key NetTable
objects/normalized arrays, delayed roster delivery, hero replacement, absent
entity/owned ability and unknown heroes. Assert icon plus tooltip identity,
retirement of previous hero tooltips and reuse of one custom icon. This does
not certify native panel IDs/placement, replication timing or the level/rank
HUD. Owner Dota checks those separately, including reconnect and Tools hero
replacement. See whole-code audit A030.

Economy HUD lifecycle: `tools/tests/economy_hud_lifecycle.test.mjs` runs both JS
mirrors through late team/local-ID availability, joining/leaving teammates,
team/spectator transitions, renamed players, unchanged/reordered snapshots,
closed/reopened dialogs and existing balance recovery without a second server
notification. Retain one timer, unchanged row identity and exact recipient/
amount for each preset click; refresh must send no mutation request. Actual
focus/hover, input and network delivery timing remain owner Dota gates. See A031.

Custom transfer additions in the same lifecycle suite cover blank/zero/negative,
decimal, nonnumeric, nonfinite, hex, exponent, comma and over-cap input; accept
trimmed/zero-padded positive integers and the existing100000000 cap. Check exact
recipient/event/amount, no client sender ID or automatic submission, bounded
draft retention/reset and all four translations/twelve generated mirrors.
Feed actual UI payloads into registered production Lua listeners:837G and17L
transfer exactly without tax; the remaining3ordinary+3bonusL cannot fund a4L
transfer. Existing pause/end/connection/funds checks still apply. Compile only
the changed economy layout/script/style and inspect actual native focus, text
entry, scrolling and one-click effects in owner Dota. Audit A032 distinguishes
source/compile passes from pending runtime acceptance.

Boon HUD: `tools/tests/boon_hud.test.mjs` verifies actual server publication
against every authored card, both mirrored JS consumers, deadline/bar/expiry
input, changed duration, repeated snapshots, one callback chain, frozen supplied
game clock, local ID/team recovery and stale-team clicks. All six category labels
must exist in four locales/twelve generated mirrors. These fixtures do not prove
native pause semantics or server/client clock alignment. Owner Dota must verify
pause/unpause, queued rewards, reconnect, real badge/cap/category labels and
expiry clicks. Only compile the changed Boon layout/script/style; see A034.

Boon publication regressions (A056, `tools/tests/boon_publication.test.mjs`)
inject thrown/false/missing and accepted-then-thrown delivery at initialization,
vote opening, registered input, resolution/backlog and match end. Assert actual
timer installation, unchanged game-clock deadline, latest copied choices/history,
one award, stale-wave/timer rejection, two-channel bounds, once-per-outage warning,
pause, final-only retries at native11/12 and delayed state-change cleanup. All79
combined vote/HUD/lifecycle/economy/Spellbringer/scoreboard/inventory cases pass
offline. Owner6997 Dota still verifies API return meaning, callback/transport
ordering, pause/reconnect/latest HUD, queued rewards, native deadline, VConsole
and persistent-outage cost. No new layout/assets require compilation. Source
fault injection is not an observed owner outage or engine acceptance.

## 12. Accessibility/readability
Test:
- common resolutions,
- all four languages,
- Russian expansion,
- Chinese wrapping,
- color-vision scenarios,
- lower VFX mode if implemented.

Critical mechanic cannot depend on hue alone.

## 13. Dota patch compatibility
After major Dota update verify:
- 30 base item IDs/behaviors,
- native input scope/duplicates using the separate entry reader while keeping
  project KV strict; `node tools/generate_ascended_native.mjs --check` and
  `node tools/audit_native_recipes.mjs --check` must read without writing outputs.
  Exit1 with a JSON change report means reviewed regeneration is still needed;
  parser/validation errors remain failures. Validate all native definitions and
  four locale names before a generator writes any output.
- prune retired generated tooltip keys/casing aliases without changing manual
  authoring; rerun generation read-only to establish byte-idempotence. Keep
  derivative KV, refund catalog and provenance snapshot costs consistent.
  The installed6993 source review is recorded in
  audit/ASCENDED_NATIVE_COMPATIBILITY_2026-11-24.json; it does not certify engine
  inheritance. Owner pilots: Butterfly flat attack speed, Crimson active purge/
  non-stacking, Skadi targeting/structured slows; then all30 derivatives,
  Holy Locket/Bearing charges, shared cooldowns, four-language tooltips and
  both90%/95% refunds with mixed restricted Lumber funding.
  A021 records the later6996/source11274611 data refresh: only Skadi all-attribute
  value32 and its existing20% derivative38.4 change. Run both real native tools
  with `--check` after patches; the generic mock/check suite alone does not prove
  installed-data freshness. The6993 report remains historical evidence.
  Card labels must use translated stat names. Native-tool fixtures cover first/
  last-locale missing labels with no output writes and successful four-locale
  all-attribute generation. `tools/tests/ascended_shop.test.mjs` executes the
  actual shop renderer with authored locale tokens for all three affected cards;
  this proves assigned text, not Dota layout, fonts or engine localization load.
- Aghanim,
- courier,
- normal shop flow,
- hero selection,
- failed/delayed native hero-selection acknowledgement, same-team pending
  reservation vs opposing-team availability, automatic setup expiry, native
  timeout picks, reconnect state and one-time listener registration,
- TP,
- relevant API/events/modifiers.

Approved compiled-map compatibility: verify every VScript/I/O binding, including
the eight legacy `teleport.lua`/`tp1`–`tp8` callbacks before Activate, exact-name
retirement, modern team-specific portal behavior and preserved native shops.
Bind decoded dependency evidence to the actual map hash. Source checks must not
silently accept absent NPC definitions or direct particle paths. Inspect startup/
touch errors and actual navigation/VFX separately in owner Dota. See whole-code
audit A015 and `audit/MAP_ENTITY_SOURCE_REVIEW_2026-11-24.json` for remaining gaps.
All six map NPC instances must resolve against current definitions, with native
shop labels classified separately. Four compatibility fixtures have no authored
combat/reward/shop abilities. Verify their teams, models, native invulnerability,
noncombat behavior and both native TP anchor targets in owner Dota after a full
KV reload. Source regression: `tools/tests/map_units.test.mjs`; see audit A016.
Particle dependency delivery: `build_map_theme --check` must be read-only and
detect missing/stale aliases; invalid late inputs or changed reference geometry
must abort before rewriting approved files. Integrity binds config, complete
output membership and hashes. Fixture release assembly must include compiled
particles with exact bytes. Source tests: `tools/tests/map_particle_build.test.mjs`.
Current seven aliases/29native particle nodes close the79direct map paths; see
audit A017 for limits. Cold-load/VConsole, nine-placement visual/audio/cleanup
and dense-wave performance checks remain owner runtime gates.

## 14. Git/release
Each logical unit:
status → safe sync → focused change → tests → diff → docs → atomic commit → push.

Never push known broken code to satisfy automation.

Pushed regression:
fix-forward or revert; never force history rewrite.

Offline release completeness (A069): preparation and verification share
workshop_payload.mjs, retain the current allowed roots/extensions and strip only
the Tools arena production view. Schema2 snapshots the payload policy, raw release
configuration hash and both game/content Panorama source inventories. Verify exact
unique payload membership, sizes/bytes, current compiled siblings recursively,
source mirrors modulo line endings, VDF/project/archive identity and local paths.
Rerun the existing read-only map integrity gate at verification time. Old schema
or changed config/source/asset requires explicit local re-preparation; verification
never rebuilds or uploads. Existing saved identity/visibility remain unchanged;
preparation refreshes local paths after relocation. Publication still needs a new
owner instruction.

Nineteen new tools/tests/workshop_release.test.mjs cases run actual CLI tools in
separate temporary roots. The exact11c0851 tools give14 failures and5 controls;
final release/map-focused cases give27 passes. Independently run all19 against the
installed MCP VPK reader too; the default portable fixture reader is limited to
embedded VPK v1. Cover additions/renames/deletions, duplicate inventory, corruption,
nested/canonical-only sources, divergent mirrors, changed source with old mtimes,
stale compilation, metadata/identity/path drift, relocation and map-gate rejection.
The existing map fixture only adds the two new CLI module dependencies; asset
assertions remain intact. Actual working-tree collection finds229 allowed files
and76 source records/38 pairs; this includes contributor WIP and is not an approved
release candidate. Native compiler confirms an input-dependency CRC mismatch for
wave_hud.vjs_c, then rebuilds only that JS:1 compiled,0 failed. Preserve the map
and existing release artifacts. See audit/WORKSHOP_PAYLOAD_REVIEW_2026-11-27.json.
Native rendering/input, general asset compilation/provenance, auxiliary metadata,
crash-atomic writes and concurrent edits remain separate gates.

## 15. DEV/BETA and LIVE
Risky changes land in DEV/BETA first.

LIVE promotion requires:
- smoke,
- compatibility,
- economy,
- localization,
- performance,
- migration,
- rollback plan.

## 16. Definition of done
A gameplay feature is done when it is:
- authoritative,
- data-driven where appropriate,
- localized,
- reconnect-safe where relevant,
- observable,
- tested/validated,
- performance-safe,
- documented,
- committed atomically and pushed.

## Player feedback acceptance — 2026-09-27

Release workflow agreed with the user: change -> automated checks -> user-run
local gameplay test -> only after the user reports success, upload to the existing
Workshop item 3809160125 -> verify public access and downloaded archive. A failed
local test returns to repair/retest; do not publish the candidate prematurely.

See [audit and live sequence](audit/PLAYER_FEEDBACK_2026-09-27.md).
Run node tools/checks.mjs and node tools/verify_models.mjs before handing over.
Compile only the changed Panorama layouts; never compile archived placeholder maps.
The native-derived Ascended catalog needs engine checks for every item's active,
passive, charges, shared cooldown, backpack/stash behavior, upgrade and sellback.
The hand-authored DPS estimator and mock Lua entrypoint execution are not a combat
simulation of the production skills and cannot close balance or engine release gates.
