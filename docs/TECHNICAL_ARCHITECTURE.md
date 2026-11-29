# TECHNICAL ARCHITECTURE — Dota 2 Custom Game

Adapt concrete paths/API calls to the actual repository and current Workshop Tools. Do not create duplicate infrastructure if equivalent systems exist.

## 1. Core architecture principles
- Server owns gameplay truth.
- Content definitions are data-driven.
- Stable internal IDs are separate from localized names.
- Gameplay logic does not depend on Panorama implementation.
- UI sends requests; server validates and broadcasts authoritative state.
- No player profile or cross-match progression service is loaded; all game progression is match-local.
- Runtime config is versioned and snapshotted at match start.
- Reference-map analysis never becomes a source-code dependency.
- Balance values live in config/data rather than scattered constants.

Root startup lifetime (A072): Activate reuses GameRules.EnfosSametC in the same
VM. InitGameMode retains selected-hero and starting-point ledgers. Checkpoint
completed settings, filter, respawn, retired-trigger and ambient calls;
Activate checkpoints other dependent services in the original order; A074/A075
forward verified state-preserving setup/Tools/upgrade rebinds to recover missing
work (A077 covers upgrades).
An explicit false dependent Init stops later work without checkpointing that step;
errors remain visible and retryable. Both entry points reject synchronous reentry
and release their guards after success/error. Completed destructive services,
including setup/Tools, are not reset by another Activate. Failed child partial
initialization remains a separate responsibility; a nil result is not native proof.

Keep bounded map-start and native-shop validity repair calls on explicit root
Init, since their existing implementations reuse valid handles and retry missing
objects. A void map-start result cannot certify all six markers were created.
Root listener attempts have independent sessions/retained handles including0;
install both before GlobalThink. One session owns that quarter-second function
callback; setup failure, error or nil retirement releases only its own latch for
explicit rearm. A stale callback cannot act or clear a replacement. Preserve an
allocated ambient index immediately, including0, so control failure does not
allocate again. Invalid nil/false allocation remains retryable. Snapshot data-only
gameInitializationVersion; no new manager, timer, actor reset or world scan.

This is not a generic hot-reload/reset interface. Native void acceptance, silent
slot loss, physical unknown subscriptions, failed child internals, partial native
rule setters, ambient end-of-map index cleanup, module replacement and cross-map
VM/clock lifetime remain open. A073 separately makes stats rebinding retryable;
root Init forwards it and stops before later work on an explicit false result.
Owner full-server reload6997 must establish cold/
partial/repeated startup, progression/picks, actual filters/events, final retries,
ambient rendering, reconnect, VConsole and performance. Mocks do not certify them.

## 2. Suggested service boundaries

`GameStateService`
- mode, difficulty, phase, teams, wave, Endless, build/config version.

Selected-hero delivery tracking (A063): the existing main quarter-second update
reconciles its playerHeroes cache from native selected entities before periodic
restoration, pending XP, health diagnostics, personal shop coverage and inventory
delivery. Visit only the24 non-spectator slots. Accept a valid real primary with
matching native player ID/team2or3; exclude null/missing, illusion, clone, double,
Boss, spectator/team mismatch and malformed handles. Clear obsolete cache entries;
keep current dead heroes for later respawn, with delivery still gated by alive.
A delayed selection or replacement no longer needs another spawn event to make
delivery eligible. Spawn notifications can cache only the same current primary.
No new listener/timer or world scan; native POST_GAME returns before discovery.
Do not rerun hero ability/progression/spawn setup during reconciliation. This
repairs delivery ownership, not every other spawn-handler eligibility or whole-addon
reinitialization path. Snapshot selectedHeroTrackingVersion from data-only config;
actual selection/reconnect/native item ordering and query cost remain owner gates.

`WaveDirector`
- authored wave definitions,
- threat budget,
- batching,
- scheduling,
- Boss incoming transition without removing prior scheduled hostiles.

`UnitCapService`
- counts active hostiles,
- cap formula,
- complete scheduled spawn delivery,
- exemptions,
- metrics.

`LifeService`
- Life total,
- leak validation,
- Life damage,
- defeat,
- Endless leak escalation.

`CreepAIService`
- waypoints,
- aggro/leash,
- flying mana-drain and ground control variants,
- stuck recovery.

`BossDirector`
- phases,
- telegraphs,
- scaling,
- CC/HP-percent/reflect caps,
- completion events.

`SpellbringerService`
- personal mana/regen,
- availability,
- cast validation,
- target legality,
- custom unequal-team normalization,
- cap-safe extra-unit behavior.

Resource submission recovery (A070): the existing bosses/resource_gate retains
one state per requested unit name. Readiness still requires its native completion
callback. A synchronous submission exception can retry after5 game seconds,
maximum3 attempts per gate/name. A merely accepted/pending call never retries on
a timeout, and ready peers remain cached. Preserve the same state so any late
completion can release the gate even after its submission budget is exhausted;
repeated callbacks have no gameplay action. Record latest attempt/inFlight/failure/
retry-time scalars only, with protected diagnostics on first/final failed attempt.
A raised call may already have been accepted: do not infer exactly one native
outstanding request/cache handle. The finite budget bounds that uncertainty;
actual native cache/memory/reconnect behavior is an owner gate.

The existing wave thinker and direct batch method poll only the active plan when
not ready; the Tools arena polls its own pending plan. Recheck readiness after a
possible synchronous callback. Preserve pending batch identity, combat deadline
and resource gate while waiting. Future Reinforcements already requests/checks
the same gate when cast; no new automatic cast/queue is added. IsPlanReady remains
read-only. No new timer, actor, global unit scan or scheduled-population cap.
Exhaustion leaves undelivered work blocked and visible; it never drops batches or
authorizes missing resources. Snapshot bossResourceVersion separately from spawn
version. Same-object Wave/Life/Boss rebinding follows A071; full Activate and
clock/VM lifetime remain separate native acceptance work.

Spellbringer lifetime (2026-11-25): new casts and the periodic mana/cooldown
thinker consult the existing `Boons:StopIfFinished` boundary. LifeCore's final
result stops them before native POST_GAME advances; the external game-state
handler is not required to run first. The final authored-wave VICTORY marker
alone is not a terminal match result. Existing effect expiry/cleanup remains
owned by modifiers/native timed life, without refunding committed casts or
destroying all units as a side effect of this service gate.

Spellbringer publication (2026-11-26, A058): optional metadata/player-row delivery
cannot abort initialization, a paid cast, its known-failure refund or another
player's regen/cooldown update. One local publisher catches thrown/false/missing
transport and retains only markers for metadata plus24 bounded slot rows, with
one warning per channel/outage. Rebuild latest data in the existing half-second
thinker, also during pregame/pause and final delivery. After authoritative end,
only pending publication can retain that callback; no new player registration,
regen, cooldown decay or summon/gameplay work resumes. Retry never recasts or
refills resources. Keep the publication version in data-only balance config so
reading match metadata does not load engine modifier classes. Snapshot
spellbringerPublicationVersion. Native delivery/effects/ordering and service
reinitialization remain separate owner/review gates.

Spellbringer same-match initialization (2026-11-26, A059): rebind a supplied wave
dependency and republish existing state while retaining mana/cooldowns, cached
Boon tuning, locked mode, pending rows and both live-summon registries. Missing
dependency arguments do not erase the prior reference. Record the cast listener
once (native ID0 included); unavailable APIs/rejected setup can be retried.
An already running half-second context is left in place. One session token owns
each installed callback; retired/failed/accepted-then-thrown contexts cannot act
after replacement. Release the scheduling latch on retirement/error and rethrow
errors so explicit Init can rearm. A finished match can rearm final data delivery
without re-enabling casts or regen. No native-acknowledgement claim is inferred
from the void timer setter. Snapshot spellbringerInitializationVersion in
data-only config. Fresh modules retain100 starting mana; same-object rebinding
is not a certified whole-addon reload or fresh-server restart.

Spellbringer participation (2026-11-25): normalization also reuses
`waves/rewards:Players` for both teams. A selected hero remains active across
temporary disconnect/reload; confirmed abandonment and offline-without-hero slots
do not participate. The existing `opponent/own` regen multiplier and Boon values
remain unchanged. Recompute participation through the existing half-second
thinker; do not refill mana/reset cooldowns or add a new connection listener.

Shared match membership (A064,2026-11-27): WaveManager:GetActivePlayerCount now
counts the same waves/rewards:Players result already used for Gold/XP, Boss Lumber
and Spellbringer normalization. Connected slots remain eligible before selection;
non-abandoned offline/loading slots require a selected handle whose native IsNull
is false. Dead/respawning heroes remain participants; deleted handles do not.
Reject spectators/other teams, including the optional total-count query. Skip
selected-entity queries when connected or abandoned already decides membership.
This is one bounded24-slot query, not a cached offline profile or new manager.
Current wave plans/counts and match config stay frozen; future queries observe
current native membership. Reward values, pending XP policy and the existing
unequal-team regen formula remain unchanged. Snapshot matchParticipationVersion
separately from the reward lifecycle version. Native handle/connection ordering,
start-mode snapshot and disconnect/reconnect outcomes remain owner Dota gates.

Wave reward delivery (A065,2026-11-27): the existing Rewards service books both
currencies before independently flushing them. Native Gold/XP exceptions cannot
abort other recipients, Boss Lumber/votes or registered death cleanup. Reserve
the integer amount before an attempted native mutation. A thrown call has an
unconfirmed outcome and is not automatically replayed; aggregate attempted sums/
failure counts in bounded match-local diagnostics, not a debt or payout queue.
Only known-unattempted amounts remain in carry when the API/selected hero is
absent or lookup fails. The existing main update retries pending whole Gold even
without a hero; selected living heroes retain the existing XP flush path.
Per-player/resource latches cover native calls and XP lookup; reread latest XP
carry after lookup callbacks so newly earned XP is not consumed then replayed.
Release latches on every handled failure. End gates stop delivery and retries.
Keep existing native reasons/XP arguments, fractional math and ordinary return
handling; an int/bool return is not claimed as an authoritative receipt. Snapshot
waveRewardDeliveryVersion. Real native mutation/acknowledgement/reentry, uncertain
outcome reconciliation and broader service initialization remain owner/review gates.

Reward Gold acknowledgement (A099,2026-11-28): FlushGold takes its own latch
before native readiness/lifecycle queries and joins Economy's existing
AcquireGoldObservation fence. Capture player service, Gold carry/latch maps and
the exact shared observer token/map. Require a valid native slot, GetGold/
ModifyGold/readiness, named CreepKill reason and signed-int balance/headroom.
Recheck authoritative end and captured context after the pre-credit balance
query. Read the latest fractional carry after callbacks; new earnings booked by
a reentrant Credit cannot be overwritten or replayed from an earlier amount.

Reserve whole Gold immediately before one native submission. Only its exact
immediate observed increase reports that attempt confirmed, including an
accepted-then-thrown call. An int/API return, partial/missing/invalid observation
or later balance coincidence cannot confirm it. Consume submitted uncertain
amounts once, retain bounded aggregate failures, and never refund/replay them.
Known-unsubmitted whole amounts stay in carry and the existing root update may
retry them without a hero. Newly earned amounts remain independent. A no-whole-
carry true return means no currently unsubmitted integer payout, not that all
historical native attempts were paid.

Keep one latest goldOutcomes row per bounded slot (amount, confirmed/unconfirmed/
unsubmitted, call-return diagnostic, bounded reason) across same-match Init.
It is observation evidence, not a debt/payout queue or causal native receipt.
Protect its optional write independently from required aggregate uncertainty
recording. Protect diagnostic string conversion inside the log call as well,
so an unprintable native error cannot abort XP/teammates/Boss/death cleanup.
Release only matching captured latches/observer tokens on every exit. Bound the
existing whole-Gold retry walk to native match slots; no new manager/thinker,
backend, visible string or profile. Snapshot waveRewardGoldSettlementVersion.

Preserve authored shares/killer20%/Prosperity, XP arguments, fractional epsilon
and its tiny negative rounding residual, disconnect membership and the existing
live-paused reward-credit policy. Player-trade pause gates are different. Native
Gold caps/filter/concurrent timing, latest/aggregate diagnostic acceptance and
dense-wave cost still need owner evidence. XP acknowledgement remains separate;
A100 below repairs the final end/context gate during XP lookup.

Reward XP dispatch (A100,2026-11-28): take the existing XP latch before lifecycle/
native readiness queries. Capture player service and XP carry/latch map identities.
Require native player validity, authoritative selected hero, explicit live-handle
IsNull=false, a native XP method and named CreepKill reason. Confirm the same
selected hero again after initial validity queries, then recheck player validity,
authoritative/native end and captured context before consuming carry. A lookup
that ends the match, changes selection/service/maps, deletes the hero or loses
the method cannot reserve or submit XP. Keep unsubmitted carry for a fresh
eligible selection/retry; no permanent receipt binds that XP to an obsolete hero.

Read latest carry after callbacks under the same latch; preserve newly earned
XP and epsilon rounding. Reject malformed/non-finite or non-native-float amounts
without passing Gold's integer bound onto the XP float API. Release only the
captured latch on every path, including query/diagnostic errors; same-match Init
does not reset it. Preserve independent Gold, live-paused/dead/offline policy,
four explicit AddExperience arguments and existing no-replay handling after a
submitted exception. A normal Boolean result is still not an XP/cap receipt;
level50/49ordinary points and the cumulative XP curve are unchanged. Snapshot
waveRewardXPDispatchVersion separately from Gold settlement and match progression.

MCP's method schema exposes an extra cloneCount argument while the primary
ModDota API and reference examples show the established four explicit arguments.
Preserve the latter call without guessing a fifth literal/default; actual native
ABI/cap/clone semantics and concurrent actor timing remain owner acceptance work.
This is admission/dispatch repair, not full XP settlement certification. A101
records the separate root/shop/stash boundary repair outside Rewards; live
selected-actor continuity inside a root tick remains A102.

Reward same-match initialization (A066): preserve existing Gold/XP carry,
in-flight maps and uncertain-attempt diagnostics by identity. Initializing during
a native credit callback cannot release its latch or discard newly booked carry.
Fill missing helper maps before reading authored unit rewards. Keep a nonempty
loaded reward table stable for this match; initial nil/empty reads remain eligible
for a later explicit Init retry, and a thrown read leaves existing ledgers intact.
Configure retains the former zero/default fallback while data is unavailable;
this is not runtime certification or a new mandatory-data/wave-start gate.
No resource delivery, listener or thinker is triggered by Init. A fresh module
starts empty; no production financial reset API is added. Snapshot
waveRewardInitializationVersion separately. Same-object Wave/Life/Boss binding
follows A071; whole Activate reinitialization, map-restart VM lifetime and actual
native data/callback ordering remain open.

Wave/Life presentation (A068): each existing manager retains at most one latest
wire snapshot for its fixed wave_info key (status or team_life). Missing/thrown/
explicit-false net-table transport cannot abort initialization, committed Life
changes, elimination or leak retirement. Preserve payloads and nil-return adapter
compatibility; clear only the same accepted record so older calls cannot discard
newer pending snapshots. Warn once per channel/outage, with protected diagnostics.
The main quarter-second update retries stored rows before its native end gate;
postgame continuation is publication-only and retires once all existing channels
are delivered. Retry performs no payload recalculation, spawning, entity scans,
resource mutation, leak processing or effects. Rows are latest state, not history
or a reliable native delivery receipt. Existing Sync payload construction and
mandatory native winner/kill/remove behavior remain separate failure boundaries.

Leak sound and shake calls are independently protected, retaining their existing
native identifiers/arguments. One failure cannot block the other notification,
Life resolution or hostile cleanup. Two bounded diagnostic counters warn once
per consecutive failing effect channel and clear on success. Do not retry timed
effects when transport recovers. Snapshot wavePublicationVersion from data-only
config; no new listener/thinker/schema or hero ability change. Actual native
replication/effects/winner ordering and load remain owner Dota gates. Same-object
LifeCore/WaveManager rebinding follows A071; whole Activate and mandatory native
failure recovery remain open.

Wave/Life/Boss same-match initialization (A071): fill absent state without
replacing scheduler/config/difficulty, pending batches, tracking/resolution maps,
recovery cursors or resource gate/plan. Special counters and authored resource
warmup initialize once per manager state. LifeCore fills only missing team rows,
retains zero Life/terminal state and preserves an omitted dependency. BossFramework
retains its active registry and unit registration state. Init diagnostics are
optional; there is no production reset API or profile/cross-match store.

Bind death and next-wave inputs before scheduling gameplay. Keep healthy native
handles including0 and legacy nil adapters once. Missing/rejected/thrown mandatory
setup remains visible and retryable. Session fences retire callbacks from unknown
accepted-then-raised registration, without claiming physical unsubscription when
no handle was returned. One context session owns the half-second callback;
retirement/error releases its latch for explicit rearm. Stale callbacks cannot
clear a replacement's Lua ownership. Reentrant Init returns false and its outer
guard releases on both success/error. Ended binding republishes retained state
without warmup or another gameplay context. The native setter is void, not an
acceptance receipt.

Snapshot waveInitializationVersion from data-only config. The test-only
tests/lib/wave_fixture resets explicit Wave/Life/Boss fixture domains and keeps
the same fake event bus; callers own other peers/clock. It is not a VM proof.
Full server reload is required for owner acceptance of this bootstrap. Native
slot/handler ordering, context disappearance, nil/empty required-data readiness,
map/server restart and whole Activate/other-service lifetime remain open.

Player attribution (A067): wave last-hit bonuses and scoreboard attribution use
one read-only lib/player_owner resolver, rather than depending on each other's
service. Prefer a valid direct GetPlayerOwnerID, then GetPlayerID, then native
GetOwner. Validate integer non-spectator slot shape before native player validity;
visit at most eight current entities, rejecting nil/deleted/self/cyclic chains.
No owner registry/cache or living-hero requirement. A resolved player still needs
to belong to the defending reward cohort to receive its existing20% own-share
bonus; equal Gold/XP shares and all other reward gates remain unchanged.
A protected lookup returns unknown on an unexpected getter/validation exception,
so unknown ownership cannot interrupt shared rewards, Boss Lumber/votes or death
cleanup. Keep only a scalar failure count and one protected/truncated warning per
module lifetime; do not guess a player or replay an unassigned bonus. This is not
protection for every native entity call outside lookup. Snapshot playerOwnerVersion
separately from scoreboard/reward lifecycle versions. Native owner inheritance,
actual event order/handle deletion, VConsole and hot-path cost remain owner gates.

Spellbringer hostile support auras (2026-11-25): War Standard/Thorn Idol search
HERO+BASIC because scheduled Bosses are actual neutral-team native heroes.
The existing FRIENDLY engine-team filter and matching `defendingTeam` predicate
still isolate the defended arena and exclude player heroes/untagged neutrals.
This changes classification coverage, not buff magnitude or a native Boss kit.

Spellbringer registry lifetime (2026-11-25): one `PruneSummons` predicate drops
dead/deleted handles from the service's own two team maps on registration,
hostile lookup and the existing live half-second thinker. It never scans or
changes WaveManager's scheduled-hostile/pending-death registry and never kills
or deletes units. Native timed-life modifiers still own actor expiry; live
summons have no new population cap. This prevents historical-handle growth even
when players use only support/surge spells and never request an area lookup.

Spellbringer creation-result handling (2026-11-25): nil/deleted source handles
fail before setup. Rift Surge/Future Reinforcements stop on the first failed
member and discard only that cast's already-created handles, unregistering exact
matching temporary entries. CastSpell then performs its existing paid-cost
refund and cooldown cancellation, without success audio/FX or Tools observation.
Earlier successful groups and scheduled hostile registries remain intact. This
does not add a deferred spawn service or guarantee recovery from arbitrary native
setup/removal exceptions; real removal/callback timing remains an engine gate.

`EconomyService`
- Gold share,
- killer bonus,
- XP sharing,
- Lumber,
- transfers,
- conversion,
- Tome escalation.

`AscendedItemService`
- eligibility,
- item consumption,
- Lumber charge,
- one-copy rule,
- sellback,
- stacking policy,
- Aghanim Blessing.

Economy publication (2026-11-26, A054): optional economy_state transport cannot
interrupt a committed debit before its matching transfer credit, restricted
bonus grant, remaining Boss recipients or Ascended provenance/commit. Catch
delivery exceptions and explicit false returns; retain one pending marker per
native match slot, at most24. The existing main quarter-second update rebuilds
only pending rows from authoritative balances, restricted funds, Tome counts
and current prices. It never replays the financial request. Retry data during
pause/disconnect and, after POST_GAME, retain only this delivery work until the
pending set empties; normal vision/hero/shop updates remain stopped. No new
connection listener, currency ledger, timer or transaction manager. Warn once
per row/outage. Snapshot economyPublicationVersion; native transport/reconnect
timing and actual item/Gold behavior remain owner Dota acceptance gates.

Lumber transfer settlement (A096,2026-11-28): validate the latest sender and
recipient totals/protected subsets, then assign both totals with no native,
log or publication callback between them. Reject malformed balances and a delta
that cannot be represented exactly; ordinary transfers never spend or move
protected bonus Lumber. Keep the connected-sender/same-team rule and permit an
offline recipient. Reserve both bounded participant slots before permission
queries and retain this synchronous guard through final observers; release on
success or failure. Unrelated players remain independent and same-match Init
does not reset an active guard. This is not network request deduplication or a
persistent currency lock. Snapshot lumberTransferVersion.

Reuse the prior Tome publication wrapper for generic economy delivery. Catch
builder and transport errors in mutation/initialization/recovery paths, retain
the latest bounded player row, and isolate retry failures so one broken builder
cannot starve another player's snapshot. A warning failure cannot prevent
marking the row pending. ModifyLumber's optional Info logging cannot interrupt a
committed ledger mutation. Recovery is still data-only in the existing thinker,
including POST_GAME; there is no financial replay or new timer. Native Gold
conversion/transfer outcome settlement is separate A097, not certified by
the pure-Lua Lumber-pair repair. Direct external SyncNetTable callers and other
service integrations still need their own semantic review.

Native currency settlement (A097,2026-11-28): Economy retains one
pendingCurrencyOperations receipt per initiating native player slot across Init.
Capture player service, total/protected ledger maps, request/rounded cost,
credit/bonus quote, team and named native reasons before submission. Reserve
synchronous currencyInFlight slots for the payer and optional gift recipient
before native permission/price/balance queries. Recheck context after the final
lifecycle query. A gift's sender must remain connected until debit submission;
an already paid gift may finish after that sender disconnects. Preserve the
original team context and offline-recipient policy.

Gold-to-Lumber and gifts submit SpendGold once and observe the exact immediate
GetGold decrement. Only that observation admits the paired step. Gold credit
submits ModifyGold once and observes the exact immediate increment; its integer
return is not an acknowledgement. Missing, partial, mismatched or exceptional
outcomes remain debit_unknown/credit_unknown, with no replay, late matching-
balance inference or speculative refund. These are synchronous source checks,
not causal engine receipts or a guarantee against unrelated native balance
changes. Actual native caps/timing/filter behavior require owner evidence.

Gold-to-Lumber credits its captured ordinary/restricted portions together using
the existing idempotent Lumber receipt. Reverse conversion reserves only ordinary
Lumber in a callback-free assignment before native credit. Known paid
lumber_ready/credit_ready records can resume their unsubmitted step in the
existing root0.25s update, after its POST_GAME gate, and only during authorized
unpaused play. Recheck the native function immediately before marking it
submitted; a function lost during the last balance query is still unsubmitted.
Integer/cost/Gold headroom checks precede reservation/payment. Preserve100/90
rates, request-funds rounding behavior, Boon magnitudes and bonus provenance.

Retain ownership through optional final publication/logging, then release all
synchronous slots. An unknown gift leaves its recipient free to act. A pending
initiator cannot start another native currency operation or Tome; incoming gifts
to an idle unknown receipt and later ordinary Lumber transfers remain allowed.
Synchronous observers cannot spend either currency participant through a Lumber
transfer. Snapshot currencySettlementVersion and sync currency_pending to both
HUD roots; conversions, Gold controls and Tome requests are disabled with a
four-language explanation. No backend, timer, reset endpoint or completed-network-
request deduplication is introduced. Other native item/reward integrations and
whole-addon VM lifetime remain separate review work.

Tome purchase authority (A094,2026-11-28): the existing Economy UI/listener and
PurchaseTome service own the per-player/type quote, stat and count. The three
physical Tome definitions are ItemPurchasable0; NativeShop's bounded exact-name
gate rejects matching PURCHASE_ITEM orders in the existing root OrderFilter
before optional diagnostics/player/forwarding work. Other native items/orders
continue unchanged. Do not guess item-definition IDs, dynamic native prices or
charge a second surcharge when an item is cast. Physical callbacks remain for
Tools/legacy content, not another paid purchase channel. The current Ascended
generator preserves these input Tome entries. Four locales explain immediate
Economy-panel purchase and per-type price; data-only config snapshots
tomePurchaseRouteVersion. Native shop visibility/order-field delivery still
requires owner6997 full-restart/dedicated verification. Required Gold/stat/charge
outcome settlement is separate A095 below; the UI and inventory source protocols
do not establish actual native transaction acceptance.

UI Tome settlement (A095 component,2026-11-28): retain one receipt per bounded
player slot in Economy.pendingTomePurchases, across same-match Init. Reserve
before quote/native reads; capture selected hero, player service, count-table/
row identity, type, amount, count and price. Observe an exact balance decrement
immediately after the one SpendGold submission, including throwing calls; a
missing/mismatched observation becomes debit_unknown and is never inferred from
later balances or resubmitted. A known paid stat_ready receipt may resume only
its unsubmitted stat step for the original valid/live selected hero during
authorized play. The existing root tick retries those bounded ready receipts;
RetryPublications remains data-only and POST_GAME retires gameplay first.

Read base STR/AGI/INT before submitting its additive Modify operation once;
observe the immediate increase with bounded float tolerance. An uncertain stat
outcome becomes stat_unknown, never retried or promoted from later changes.
Commit its captured purchase count only after that observation. Retain ownership
through optional feedback/final publication to prevent reentry. Unknown records
remain held; no speculative refund, reset endpoint, new manager/timer, profile or
automatic native replay. Pause/end/death/selection and replaced service/count-map
contexts cannot redirect a grant. Same-match Init retains the receipt; warn once
per phase with a bounded reason. Sync tome_pending to both UI roots, disable
new Tome requests and show the localized pending label. Snapshot
tomeSettlementVersion from config data. Ordinary healthy500/550/600 purchases,
Knowledge5% growth, +2match-only stat and49ordinary points remain unchanged.

Immediate value observations are not causal native receipts or an engine
atomicity guarantee: unrelated synchronous currency/base-stat changes could
make them inconclusive or ambiguous. Verify real6997 SpendGold/GetGold and base-
stat timing/callbacks, concurrent gains, reconnect and renderer/audio/VConsole
before accepting this protocol in-engine. The physical item component follows;
other Gold operations remain outside these Tome protocols.

Physical Tome settlement (A095 component,2026-11-28): all3 item callbacks delegate
to Economy's existing receipt/stat/feedback path. Redeem only the exact live
Tome/type held in main inventory0..5 by its real, non-illusion, living selected
player hero. Validate positive integral charges and finite positive bonus/base
stat before the one native SpendCharge submission. Observe an exact decrement,
or deletion of a previously single-charge item, before its captured actor's stat
step. Unknown charge outcomes stay charge_unknown; no replay or promotion from
later coincidental counts. Unexpected deletion of a multi-charge stack is not
proof of one consumed charge. A detached item with an observed decrement retains
the original actor's redemption; current ownership separately controls cleanup.

Use the same bounded per-player pending map plus an exact-item receipt index,
one item per retained player record. An ephemeral synchronous preparation token
closes reentry before actor lookup and always releases. Retain both maps across
same-match Init and clear only matching records. Physical Tools/legacy grants
cost0 and do not advance paid Tome-price counts. Unknown receipts block repeated
physical casts/paid purchases through the existing pending state. Known stat
outcomes use A095's shared one-shot additive observation and feedback.

After a confirmed physical stat grant, cleanup_ready never reapplies the stat.
Retire an observed deleted item; preserve a remaining positive stack. Remove
only the captured live zero-charge item still held by the original actor, during
authorized gameplay. Existing root recovery retries this idempotent empty-shell
cleanup without another charge/stat submission or feedback. Never delete another
holder's item, a replacement, or newly added charges. Terminal gameplay stays
frozen; unknown states and actual native timing/causality remain owner PENDING.
Snapshot tomeItemSettlementVersion; no new service/timer, item/KV/price/loot rule,
normal-shop stock, talent/profile or49point change. A087's historic ordering
below is superseded by this charge-before-stat protocol.

Tome feedback boundary (A087,2026-11-28): inventory STR/AGI/INT Tome callbacks
finish their existing stat/charge/removal sequence before optional sound/particle
delivery. If SpendCharge already invalidates the native item, do not query its
charges or remove it again. Independently protect sound and particle work so a
failed sound does not skip the particle attempt or leave a reusable paid charge.
The custom UI PurchaseTome path also protects sound, particle and optional Info
logging separately before final authoritative count/price publication through
the existing economy retry channel. Preserve500 base price, authored10%/Boon5%
growth, +2 stat, pregame availability, identifiers and resources. No new manager,
timer, automatic mutation retry or progression state. Required native Gold/stat/
charge/removal errors remain visible; this boundary does not make those calls
atomic, compensate uncertain native outcomes or certify actual VFX/SFX cleanup.
Inventory-item pause/end/input eligibility and direct native purchase-price
escalation remain separate review/runtime gates.

Economy same-match initialization (2026-11-26, A055): Economy:Init fills missing
slot ledgers without resetting earned/bonus Lumber, paid Tome counts or pending
publication. A freshly loaded server module still starts with zero funds; no
account/profile storage or public currency-reset API is introduced. Economy and
Ascended record each accepted custom listener ID once, at most five plus two.
Repeated registration skips accepted events, and a retry after a pre-registration
failure resumes the missing events. A missing manager/method remains retryable.
Preserve Ascended's existing original-item recovery records and their matching
funding together. Snapshot economyInitializationVersion. This is same-object
service rebinding, not certification of whole-addon Activate/script_reload or
engine map-restart semantics; fresh-match and native listener lifetime need
owner Dota proof. Independent offline test scenarios clear their own ledgers.

`BoonService`
- card candidates,
- recent-choice weighting,
- voting,
- stack/Unique,
- Pacts.

`HeroBuildService`
- manual skill points,
- Innate,
- in-match build-choice queue,
- Shard/Scepter interactions,
- Mastery-unlocked alternatives.

`PlayerStateService`
- connected/disconnected/abandoned,
- respawn,
- authoritative per-match resources.

Boss reward participation (2026-11-25): `EconomyManager:AwardBossLumber` reuses
`waves/rewards:Players`, the existing Gold/XP participant query. Connected
teammates remain eligible; a non-abandoned temporarily disconnected/reloading
teammate with a selected hero also retains earned Lumber. Abandoned players and
offline slots without a selected hero are excluded. Reconnection reads the
already-authoritative economy state; it does not replay Boss rewards or create
a separate offline payout queue. Existing connected-without-hero carry behavior
is preserved. This eligibility is queried when the Boss dies, not frozen at
wave start; no new redistribution or shared-reward amount is introduced.

Progression and rewards are match-scoped. Do not load account profiles, store permanent unlocks, or apply cross-match stat bonuses.

`LocalizationPipeline`
- key registry,
- fallback,
- static validation.

`TelemetryService`
- structured aggregate event schema,
- never blocks gameplay.

Couriers are removed by owner decision; purchases use native shop/direct
inventory delivery. Do not implement the former CourierService boundary.
The approved compiled map still contains retired wood TreeShop/CourierZone I/O.
`map/retired_triggers` removes only their exact-name `trigger_dota` entities once
at startup; two entity-script retirement adapters resolve pre-Activate loads.
Native `trigger_shop` and Ascended access are preserved. Owner confirms market
functionality; runtime log confirms three retired triggers and cleared related
errors. Ascended interrupted-replacement recovery is source-tested separately
under A009 of the whole-code audit; actual native transaction acceptance remains
pending. See
[retirement evidence](audit/RETIRED_MAP_TRIGGERS_2026-10-04.md).

The2026-11-24 source audit additionally finds eight old portal `trigger_dota`
bindings to missing `teleport.lua`/`tp1`–`tp8`. A compatibility adapter and exact-
name retirement extend the existing startup boundary; `map/portals` remains the
single gameplay implementation and visuals/native shops are preserved. The
approved compiled map is unchanged. This expanded set needs owner Dota proof;
the earlier three-trigger confirmation does not certify it. See whole-code
audit A015 and its hash-bound map dependency inventory, which also leaves four
NPC IDs and seven custom particle paths unresolved for the next repair.

Portal context lifetime (A081,2026-11-28): one session/latch owns the existing
EnfosPortals0.15s context. Reserve before the native setter; clear only that
session on failed setup, callback error or nil retirement. Stale accepted callbacks
cannot scan or clear replacement ownership. Init rejects synchronous reentry and
releases its guard on success/error; missing APIs stay visible and retryable.
Repeated healthy Init preserves the context and per-hero cooldown/exit fields.
Tools enfos_test explicitly skips setup. Activate now forwards this verified
rebind while preserving service order/checkpoints for other children.

Extract the scan body exactly into OnThink: same post-game/pause guards, selected
player-slot loop and0.15s cadence. Keep all eight positions, team/eligibility,
height/radius,3s cooldown, exit hysteresis, Stop and native movement behavior.
Protect only optional Portal.Hero_Appear delivery and its single bounded warning;
audio cannot abort healthy peer teleports. Native selection/movement errors remain
visible, release the context latch and allow explicit rearm, without replay or
compensating teleport. Snapshot portalInitializationVersion from data-only config
without importing Vector-dependent map runtime. No new timer, geometry or asset.
Native setter acceptance/late callbacks, physical movement/nav/height/sound,
terminal-result timing before POST_GAME, selection/clone eligibility and module/
map VM lifetime remain separate review/owner Dota gates.

Ascended replacement rollback (2026-11-24): the existing shop retains one
match-local original/replacement record per valid player before detaching the
base item. A rejected/throwing delivery cleans the replacement before restoring
the exact original handle, charges and running native cooldown. If rollback is
also refused, the record remains and other upgrades wait. The existing player
thinker retries restoration at most once per server-time second, respecting
pause, death and terminal state. Recovery requires the original selected hero;
it never recreates an item or redirects it to a replacement hero. Service
reinitialization preserves outstanding records. A full inventory retains the
item until capacity returns. Stash auto-delivery can subsequently move a restored
item under its existing policy. Permanent original-handle loss/hero replacement
requires diagnosis; it is not disguised as a fabricated refund or duplicate item.

Normal Ascended commit (A082,2026-11-28): after replacement delivery and native
charge/cooldown transfer, reserve the captured price through the existing economy
receipt. If the quote lost funding during delivery, reject it before original
deletion and use the existing exact-handle rollback. Store the originating economy,
receipt, both handles, price/IDs and committing/settling phase in the existing
pendingRestorations record. No additional transaction manager or timer.

Submit UTIL_Remove on the original once, while busy. Detachment alone is not
deletion: require explicit Boolean IsNull=true for that exact original. A void
return, retained original, read error or non-Boolean observation leaves committing
pending with funds unavailable. The existing selected-hero recovery path retries
observation at most once per second while alive/unpaused/before POST_GAME, never
native deletion. Confirmed deletion wins over a thrown removal call. Pending
original/replacement handles remain excluded from sellback across inventories.

Write exact restricted-Lumber provenance to the replacement, then idempotently
commit the captured receipt. Failed acknowledgement retains settling for receipt-
only retry, including an error after the debit already committed. Fence record/
phase ownership before clearing or acting on a newer transaction. Keep busy
through optional balance publication so its callback cannot settle the transaction
ahead of the original caller. Reserve the bounded economy retry row before optional
delivery. Independently protect existing audio, particle, log and report after
core completion; recovery never replays them. Rebinding the Shop uses the receipt's
original economy instance. Snapshot ascendedCommitVersion from data-only config.

Native item deletion timing/atomicity, unknown outcomes that never resolve, lost
selected/transaction owners, legacy interrupted upgrading records without payment
identity, detached original-handle loss, other rollback/sale/creation boundaries
and actual thirty-item effects remain separate audit/owner engine gates. No item
recreation, guessed charge/refund, automatic deletion retry, price/value/resource/
locale change or persistent profile is introduced.

Ascended restoration acknowledgement (A083,2026-11-28): a missing replacement
in the original hero's inventory does not prove deletion. Require Boolean
replacement liveness before authorizing cleanup, then explicit IsNull=true and
local inventory absence before releasing that handle or returning the original.
Unknown/null-query failures retain both identities and release busy. Keep the
existing at-most1s cleanup retry policy for a known-live replacement; do not claim
native exactly-once cleanup. A deletion observed after an errored cleanup call
needs no repeat removal. This is distinct from A082's one original-deletion
submission during a paid commit.

Protect the early retry-gate inventory observation under the restoration busy
latch; deferred observations cannot postpone the original deadline. Complete
restoration only after the exact original is observed in its captured slot.
An early ready-slot acknowledgement also requires Boolean original liveness;
a stale slot reference or failed validity query cannot clear the reservation.
Refused/unknown SwapItems leaves the record pending and retries positioning
without another AddItem for an already owned original. Check record identity and
restoring phase after native observations/mutations, before further work/clearing.
Protect success/pending diagnostics and bounded error conversion; no optional
query/log can interrupt root XP/delivery after core recovery. Retain all original
charges/cooldown, prices, restricted provenance, pause/death/post-game/selection
gates and same-object Init behavior. Snapshot ascendedRestorationVersion from
data-only config. Native deletion/slot/reentry/auto-combination timing and owner
gameplay acceptance remain separate gates; no item recreation or guessed refund.

Ascended recovery lifecycle (A103,2026-11-29): take the retained record's busy
latch/token before native player/hero/selection/retry-clock queries. Capture the
record map, original/replacement/hero/slot, player service, economy and payment
identities. Recheck the current primary actor and ownership around observations,
and live/unpaused/alive admission immediately before deferred cleanup, insertion
or positioning. A result before native POST_GAME is terminal too. Lost actors,
records or maps retire the old continuation; do not redirect, refund or recreate
items. Missing/throwing selection defers without losing the prior deadline.

The explicit immediate=true path preserves existing compensating rollback's
pause/death/end allowance, subject to exact ownership. It is not permission for
the parent to start a new upgrade after end (separate A104). An already submitted
AddItem/SwapItems can still be acknowledged from exact live-handle/slot evidence;
no later native step follows a lost admission. Accepted insertion interrupted
before positioning remains pending and resumes positioning without re-adding.
Replacement cleanup preserves A083's Boolean deletion/absence acknowledgement
and paced retry policy; there is no exactly-once native cleanup claim.

Move the existing commit completion body behind the common recovery admission.
Observation of already submitted original deletion may finish the captured
receipt with data-only provenance/settlement, even if that observation raises the
result. Gate native sound and particle separately on current actor/terminal state;
balance publication, logs and committed purchase reporting remain optional data
observers. Never repeat original deletion or payment. Required clock failures
propagate after matching-latch release; native read/diagnostic failures preserve
the record. Keep the at-most1s retry policy, preserving deadlines for deferred or
unsubmitted blocked work. Snapshot ascendedRecoveryLifecycleVersion independently
of prior commit/restoration versions. No new timer/manager, price/resource/locale
or hero ability change. Owner engine/reconnect/VFX/audio/performance acceptance
and A104's parent upgrade admission remain separate.

Ascended parent admission (A104,2026-11-29): acquire a preserved per-player
preparation token before native eligibility queries. Capture the exact selected
primary hero, original slot/item, catalog entry/price, player service and economy.
Read transferable state before detachment. Journal allocating ownership before
CreateItem, retain its returned handle before any follow-up query, and require a
distinct, live replacement with the requested ID. Nil allocation can retire an
untouched attempt; thrown or unidentifiable allocation remains allocation_unknown
with a bounded diagnostic and no blind allocation replay or speculative cleanup.
Keep the established three explicit CreateItem arguments; generated owner types
disagree and do not justify guessing a replacement ABI.

Recheck actor, live/unpaused/alive admission, exact journal phase/token and item
identity around allocation, TakeItem, AddItem, positioning, state transfer,
reservation and original deletion. A changed phase cannot be overwritten by the
old parent. Before submitting TakeItem, rollback is allocation-only: clean up the
known replacement without restoring/moving an original the parent never detached.
After submission, preserve A103's immediate compensating policy, exact original
and slot. Refund only after acknowledged restoration, retain the journal through
unknown refund acknowledgement, and retry only idempotent settlement once the
original is already present. Original deletion is still submitted once; A082/A103
observe its outcome and settle the captured receipt without new native payment.

ReserveAscendedLumber optionally runs parent approval before fresh raw ledger
reads. Validate both ordinary/protected totals and ledger identities, then debit
both without intervening callbacks. Refund validates both latest totals/headroom
before either write; mark the receipt refunded only after both writes succeed.
Missing protected data cannot split a debit or poison refund provenance. Pure
committed-receipt settlement keeps its existing data-only idempotence. No new
default pause/end policy is imposed on unrelated primitive callers.

The special Blessing route passes the same parent approval into reservation and
the existing granting transaction. Check shared lifecycle/transaction admission
before and between modifier grants and before consumption; owned cleanup remains
the existing rollback journal. Delayed success cues use current actor/lifecycle
admission independently of the expired parent preparation token. Protect optional
post-commit queries/role reconciliation so they cannot turn acknowledged payment
and consumption into a rejected purchase. Match snapshots independently include
ascendedUpgradeLifecycleVersion, ascendedReservationVersion and
blessingAdmissionVersion. No new service/timer, item price, ability/modifier ID,
asset, locale or progression rule. Direct consumable entry preparation/actor
continuity still requires its own review; native allocation/deletion/reentry,
combination, reconnect, VFX/audio and performance acceptance remain owner pending.

Blessing entry authority (A105,2026-11-29): the consumable item takes a per-item
cast token before IsNull/GetCaster, and shared ConsumeBlessing installs a busy
preparing transaction before any native actor/item/modifier query. Capture player
service, actor, input, callbacks and attempted-modifier list. Reuse SelectedHero
for the current living primary actor, reject unknown/preexisting modifier presence
without cleanup, and recheck lifecycle, journal phase/identity and exact owned
input around preparation, optional reservation, grants and consumption. Both
entry points use this shared admission. Nested calls cannot replace preparation
or submit a second native consumption; a newer transaction is never cleared.

ApplyBlessing records each newly attempted modifier before AddNewModifier, using
the retained transaction's own list. Rejection before any grant/reservation can
retire data-only; rejection after a grant/reservation uses existing compensation
and captured payment settlement. A modifier that appears before this attempt's
first grant is not ours to remove. An accepted-then-thrown grant remains in the
attempt list for observed rollback. Native input deletion/unknown consumption
and idempotent receipt settlement retain their previous journal semantics.

Direct onConsumed sound and particle each need fresh primary/lifecycle admission,
independent of the expired cast token. Known-consumption data can still settle
without new native cues after end/pause/death/selection loss. Protect direct
post-return role reconciliation and optional diagnostics; an observer error cannot
reopen consumption/payment or pin preparation. Snapshot
blessingEntryAuthorityVersion=blessing-entry-authority-2026-11-29-1 independently
of A104 and earlier versions. No new manager/timer, charge, modifier ID, ability
conversion, asset/locale or progression change. Native wrapper-field lifetime,
deletion/reentry, rollback, reconnect/VFX/audio and dense-wave performance remain
owner pending. Deferred recovery boundaries require separate semantic review.

Blessing deferred recovery (A106,2026-11-29): take the existing transaction's
busy/token before native actor/lifecycle queries. Capture phase, exact input,
options and settlement/success callbacks, consumed flag, player service and the
attempted-modifier list's identity/values. Snapshot at most two recognized grant
names; unknown/injected cleanup names remain pending. Recheck this context after
callbacks; an old continuation cannot settle/clear replacement ownership or use
a callback substituted during admission. Release only the matching recovery token.

Deferred native cleanup requires a living current primary hero and live/unpaused
match immediately before each removal. A result during HasModifier blocks the
next removal; a result inside a submitted removal permits its absence observation
but prevents the next modifier mutation. Preserve independent healthy-peer cleanup
after an unknown modifier read, typed Boolean absence acknowledgement, accepted-
then-thrown removal observations and the existing one-second retry scheduling.
The explicit immediate path retains death/pause/end/selection-loss compensation
for the exact old actor, subject to unchanged record/context ownership.

Exact-input deletion and receipt settlement are data-only. A deferred consuming/
settling record can finish for an old living actor during an active unpaused
match; it does not authorize cleanup on an unselected actor. Initial pause/death/
end still defers, and an admitted deletion observation may complete its known
consumption data after an inner result. Native cues retain A104/A105's independent
current-actor gates. Retained-input refunds keep their original ordinary/protected
split and idempotence; no grant, original consumption or new payment is replayed.
The actual periodic caller rechecks lifecycle/provider after recovery and current
actor before/after role lookup, stopping later player work when the match ends.
Snapshot blessingRecoveryLifecycleVersion=blessing-recovery-lifecycle-2026-11-29-1
independently. No timer/service, upgrade ID, KV/asset, price, locale or progression
change. Native cleanup/receipt callback timing, reconnect and VFX/audio/performance
acceptance remain owner pending; generic upgrade reconciliation has its own gates.

Generic Aghanim authority (A107,2026-11-29): reserve a synchronous per-actor
preparation token before any native lifecycle/actor/entity-index query. Then
capture the native player service, current living primary actor/ID, entity key,
in-flight map and Scepter/Shard tracking maps. Require these identities, live/
unpaused state and absence of a pending Blessing around the managed continuation.
Release only the captured preparation/in-flight ownership; Init and callback
reentry cannot start a second update or clear a newer record.

The shared managed gain/loss hooks re-observe the appropriate native upgrade
ownership immediately before AddNewModifier/RemoveModifierByName. A changed
physical/consumed entitlement cannot apply or remove a stale generic modifier.
Keep observation-based acknowledgement, independent Scepter/Shard retries,
accepted-then-thrown postconditions and existing role/native-kit exceptions.
All production reconciliation routes use this managed scope. The existing
unscoped low-level hook contract remains for trusted local Tools/test callers;
it is not a player-event entry point or a runtime acceptance claim.

The local native-slot presentation helper checks captured actor and current
upgrade admission before each rank/visibility/activation write. Require finite
nonnegative integer rank observations and Boolean hidden/active observations;
unknown values cannot authorize setters. Required observation failures remain
visible after matching preparation/in-flight release. Existing Witch
Doctor reconciliation inherits the stronger managed scope. Shared Lich gain/loss
presentation receives it too, checking before creation/retirement dispatch and
each native setter. Preserve exact IDs, one-rank slots, non-repeated setters and
all56 kit distinctions. Check managed admission before entering the separate
Necrophos/DK/Jakiro/Vengeful delegates. Their internal native continuations and
Lich retirement remain separate review; an outer check cannot certify them.
Snapshot aghanimAuthorityVersion=aghanim-authority-2026-11-29-1 independently.
No new timer/service, numeric upgrade/rank/balance change, assets/locales or
progression. Existing ability classifications remain unchanged. Representative
source pilots and owner-native acceptance are recorded separately in A107.

Jakiro new orb admission (A111,2026-11-29/30): TUNE retains the ordinary native
attack/projectile/proc flags and existing funded-flight/DoT owners. The common
manual path reserves an ability receipt before native getters, captures services,
actor/target/ID/rank and checks current living primary/live-unpaused state before
linkage and PerformAttack. Frost delegates before its cursor query; shared
admission retains its building rejection. Propagate linked cooldown readiness.
Only the synchronous dispatch receipt may authorize free manual record funding;
the visual manual_target pointer alone cannot. Release only the owned receipt
even after a native error; no automatic attack retry, second manual charge or
guessed refund.

Automatic record preparation reserves modifier ownership before getters and
snapshots, captures service/record-table/event identities and rechecks eligibility
before UseResources. Silence/disarm must be known false; saved numeric fields
must be finite, with positive duration/tick. Successful synchronous automatic
submission marks the record funded; an exception holds it uncertain until an
engine terminal event, with no replay/refund/impact. A landing inside submission
is deferred until known funding; known funded flights retain saved values and
survive later valid caster death. Existing miss/record-destroy/modifier teardown
clears ownership. Optional trace failures cannot reject accepted work; genuine
errors are bounded. No timer/service/asset/damage/rank/profile change. Snapshot
jakiroOrbAdmissionVersion from data-only config. Native payment/event ordering,
flight visuals/audio, multiplayer/reconnect and dense-wave acceptance remain
owner PENDING. A112 separately records stored-Shard and paid-E/Frost integration
gaps; new-entry admission does not certify those policies or the whole kit.

Jakiro paired E (A110,2026-11-29): TUNE retains baseline Frost derived from paid
Fire0–10 and its existing orb/record/resource/visual owners. The actual managed
caller propagates captured actor admission. Module-private actor/slot observation
is shared by reconciliation and direct cooldown synchronization; synchronous hero
tokens precede actor queries, and an ability token precedes the caster query for
direct synchronization. Require current living primary/service/live-unpaused
phase, exact Fire/Frost name/caster/held slots and captured ranks before writes.
Inspect actual slots after allocation, including nil/throw after effect; foreign
or unknown state cannot authorize a replacement. Typed property postconditions
and a final group read preserve accepted partial work and avoid duplicate slots.

Ordinary cooldown synchronization only raises the shorter current clock to the
longer one. Require fresh no-Shard state before submission and observe native
effect/complete pair afterwards; rejected or uncertain work remains pending.
Each later attempt reads current clocks rather than replaying a saved duration.
Shard keeps independent clocks; losing it preserves the longer clock. Rank0
hides/deactivates Frost. Bounded diagnostic latches and optional existing trace
observers add no timer/service/scan or gameplay journal. The data-only match
snapshot adds jakiroPairReconciliationVersion. Actual engine clock observation,
client/HUD, native upgrade transitions, VFX/audio, reconnect and dense-wave
acceptance remain owner PENDING. Orb cast/funding/impact continuations are
separate review units; paired-helper acceptance does not certify the whole kit.

Dragon Knight Fireball (A109,2026-11-29): KEEP native rank1/casts/effects and
existing loss reuse. The actual periodic caller passes its captured Shard
admission into each internal allocation/presentation step. A synchronous actor
token precedes native queries; current living primary, service/lifecycle, exact
paid R and native-slot/caster identities are rechecked. Observe the actual slot
after allocation, including nil/throw after effect; never replace uncertain or
foreign slots. Typed property observations and final group verification permit
retry of incomplete state without duplicate allocation, cooldown/rank resets or
repeating accepted setters. Owned DK requires consumed Shard, not inventory-only
storage. Direct Tools calls retain their explicit Boolean entitlement contract
but also require current live actor/lifecycle authority. Existing trace is an
optional completion observer; bounded warning state is diagnostic only. The
data-only config snapshot adds dkFireballReconciliationVersion. Other DK restore,
cast, native scaling and passive-refresh paths are separate review units. Native
constructor/cache, impact/VFX/audio, reconnect and dense-wave acceptance PENDING.

Necrophos Shard reconciliation (A108,2026-11-29): KEEP native Death Seeker and
the exact native Pulse subability binding. The helper takes a synchronous hero
token before native queries and accepts the managed controller's optional
admission callback. Independently require current living primary actor, captured
player service, live/unpaused match, Boolean consumed-Shard evidence matching the
snapshot, current Enfos Q identity/rank and unchanged helper ownership. No native
creation/modifier/setter proceeds after losing that admission.

Observe exact named ability/caster/held-slot identity and Boolean liveness. An
unknown/foreign lookup is not an empty slot. Create each needed alias only from
confirmed absence, ignore a factory's return as success evidence and re-observe
the actual owned slot. Reuse accepted-then-thrown/nil-return slots and the exact
bridge parent/caster/Q binding; never refresh or replace foreign/unknown effects.
Hide/deactivate the private provider before training its existing capped native
rank, verify observed setter postconditions, and enable Death Seeker only after
the provider/bridge group is observed ready. Shard loss/untrained Q disables the
seeker without deleting its alias or replaying already accepted setters. Re-read
the complete presentation group before reporting success, including after loss.

The bridge remains read-only and client-safe: match current exact Q/provider,
parent/caster and query identity/rank around native getters. Stale/foreign/unknown
queries return0; valid finite values route from current Q. Preserve the server-
only AbilityDamage getter and client-supported heal/radius/speed queries. Genuine
server query errors log once per outage; normal foreign queries do not clear the
outage, valid value recovery does, and client failures never invoke server logs.
Existing readiness tracing is optional after observed preparation. No cast,
projectile/ethereal logic, numbers, rank/point curve, native modifier ID or assets
change; no duplicate Sadist, provider or bridge. Snapshot
necroShardReconciliationVersion=necro-shard-reconciliation-2026-11-29-1 from data-
only config. Native binding/impact/partial-state timing, VConsole/VFX/audio,
reconnect and profiling remain owner pending. Other delegates need separate audit.

Ascended sale credit boundary (A084,2026-11-28): prepare a captured refund receipt
through EconomyManager before deleting the item. Validate ledger readiness,
match-slot shape and finite whole total/restricted amounts; no native/UI/log call
occurs inside preparation or credit. Retain original economy/player/quote and
restricted split even if a native removal callback rebinds the Shop. A retained
item clears its attempted receipt/flag without any credit, preserving explicit
player retry. Existing sale admission, prices and90%/Merchant95% rates remain.

After confirmed ownership loss, CreditAscendedRefund adds total and restricted
subset together before any external callback, then acknowledges that receipt.
Repeated acknowledgement is harmless. Both components exist before native Gold
can observe/spend them. The Gold call is reserved before submission, uses the
existing reliable SellItem reason and is protected independently. A thrown call
may already have credited Gold: record it as unconfirmed and never replay it.
A missing API is known-unsubmitted. Call return is not a physical payment receipt;
its integer result/clamping/filter semantics still require owner engine proof.
A098 below replaces the API-return completion decision with an immediate
attempt-specific balance observation; a later balance never resolves uncertainty.

Retain bounded match-local saleCreditFailures aggregates per24 slots/resource,
with requested sums, counts, outcome and at-most512-character latest reason;
diagnose only the first failure per slot/resource. These are not payout queues,
account profiles or backend state. Protect optional removal warning, credit logs
and final balance publication; preserve the existing latest-row retry channel.
Sale returns its unchanged quoted Gold/Lumber fields; an incomplete credit adds
a failure status and false result rather than claiming all refunds completed.
Healthy three-value callers retain their result contract. Snapshot
ascendedSaleCreditVersion from data-only balance config.

A084 alone closes post-observation credit interruption. Its reproduced earlier
inventory-query/receipt gap is addressed by A085 below. Unknown Gold still cannot
be reconstructed from a concurrent balance read or retried blindly. Native
removal/credit/late-acceptance and real sale/refund acceptance remain open.

Ascended Gold acknowledgement (A098,2026-11-28): reserve a bounded synchronous
Shop preparingSales slot/exact item before native validation/identity/quote/
refund preparation. Capture the player service, economy, named SellItem reason
and preparation/journal maps. Revalidate selected hero, exact live item name and
current owned slot after the quote; check lifecycle and captured context before
submitting removal. Reject preparation failures without consuming the item;
release the guard on all exits. Preserve required post-submission errors, such
as retry-clock failure, after cleanup. Same-match Init retains an active guard.

Capture receipt.players/goldReason before item deletion. For a deleted sale's
unsubmitted Gold, use Economy.AcquireGoldObservation to join the existing
currencyInFlight fence; this adds no currency transaction/persistent lock.
Read finite integral native Gold/headroom, recheck lifecycle/player/context and
the native function, then submit ModifyGold once. Only the exact immediately
observed increase sets receipt.goldConfirmed. goldCallReturned remains API-call
diagnostics, including accepted-then-thrown calls; it no longer decides success.
Missing read/API/context/headroom stays known-unsubmitted and retryable under
the existing1s sale recovery. Refused/partial/unknown submitted outcomes never
replay or become confirmed from a later match. Once Lumber is credited and
Gold was attempted, retire as committed/uncertain, preserving the existing
bounded historical-diagnostics policy instead of permanently freezing sellers.

Release only the matching captured observation map/token, even on required
retry-clock errors. Currency/Tome/Lumber mutations cannot reenter this native
Gold observer; an idle unknown receipt does not prevent an incoming refund.
Pause/end reached during item removal blocks immediate refunds as well as
background work; a newly ended pre-credit balance query cannot submit Gold.
Retain original item/hero/economy/quote,90%/Merchant95% rates and protected Lumber
provenance. Snapshot ascendedGoldSettlementVersion. Old receipts without captured
native context are not silently upgraded to paid or resubmitted. These immediate
observations are source checks, not causal native receipts; owner verification
of caps, filters, timing, concurrent rewards and other item effects remains open.

Ascended sale recovery (A085,2026-11-28): pendingSales retains at most one sale
per native match slot in the existing Shop service, before native RemoveItem.
Capture exact item, original hero, player/economy/quote and credit receipt; retain
these across Init. Another sale for that actor or reserved item cannot overwrite
the journal. Busy covers native removal and recovery, including diagnostics;
old record/phase callbacks cannot clear or credit newer ownership. Deletion proof
is recorded separately from phase, so changing a phase cannot authorize credit.

Submit item removal once. Explicit Boolean IsNull=true confirms global deletion
and allows credits even if an inventory query is unavailable. A live original
still observed in its original hero rejects the sale and clears only that
attempt's item flags/receipt; retry is a new explicit player request. A detached/
transferred live item, unknown/non-Boolean/null-query failure remains pending;
absence from one inventory is insufficient. No deletion replay or item recreation.

The existing0.25s root update calls bounded sale recovery before selected-hero
delivery, after the native POST_GAME gate. Retry each active sale at most once
per second while unpaused and before the authoritative/native match end. Seller
death or selected-hero replacement does not redirect/prevent the already captured
credit. Ended matches retain unresolved records frozen; no post-result credit or
automatic revival after a lower native state read. Immediate completion preserves
the already authorized inline sale's existing behavior; native callback atomicity
and mid-call end transitions remain owner engine gates.

Retry only the pure idempotent Lumber receipt and a known-unsubmitted Gold call.
Mark Gold attempted before native submission; it is never replayed after either
success or uncertain error. When Lumber is acknowledged and Gold has been
attempted, release retry ownership as committed or uncertain. Uncertainty stays
in the receipt/historical aggregates and is not reported as confirmed payment.
A missing API/uncredited Lumber retains retryable work. Aggregate failures dedupe
per receipt/resource, allowing unsubmitted-to-unconfirmed transition without
doubling the requested amount; diagnostic keys use only the two allowed outcomes.
These historical aggregates are not current debt/payout queues. Optional balance
delivery/logging cannot replay core work. Finalization releases busy before
surfacing required retry-clock errors. Snapshot ascendedSaleRecoveryVersion from
data-only config. No new manager/timer, price/rate/value/resource/UI/locale/profile.

Legacy item-only flags without a journal, permanently lost handles/record owners,
unresolvable native outcomes, physical deletion/late acceptance, Gold result/
clamping and full owner runtime acceptance remain separate audit gates. Preserve
the journal rather than guess a debit/refund, timeout compensation or native replay.

Aghanim initialization lifetime (A077): retain activeScepters/activeShards tables,
including upgrades observed before this service's first Init during partial
bootstrap. A prior initialized flag cannot suppress binding/recovery. One session
owns AghanimManagerPeriodicThink. Missing/errored context setup stays visible and
retryable; accepted-then-thrown callbacks lose logical authorization. Callback
error/nil retirement releases only that session's latch for explicit rearm;
stale callbacks cannot run or clear replacement ownership. Reject synchronous
Init reentry and release its guard after success/error. Mark completion only
after context setup and protect initialization diagnostics. The native setter's
void result remains an attempt, not a scheduling receipt.

Extract the existing periodic body unchanged into OnThink: same1s cadence,
POST_GAME/pause/alive guards,24 selected slots, Blessing recovery then upgrade
reconciliation/role dispatch. No skill/modifier/KV/value/transition behavior is
rewritten. Activate forwards this verified rebind while preserving existing
order and other checkpoints. Snapshot aghanimInitializationVersion from data-only
balance config; do not import the runtime's modifier/class registrations merely
to obtain version metadata. No new context, scan, transaction reset or profile.

Whole-addon/module/map VM lifetime, silent native context loss/replacement,
entity-index reuse/stale registry entries, selected-primary eligibility,
acquisition/removal/modifier acknowledgement, other transaction/query/log failure
boundaries and all hero/native upgrade acceptance remain separate audit gates.
Owner full restart6997 must verify actual periodic callback/selection/upgrade/
Blessing rollback, reconnect, VConsole and cost; mocks do not certify those.

Aghanim terminal/recovery lifecycle (A089,2026-11-28): the existing1s callback
consults the shared authoritative Boon end latch, including Life elimination
before native POST_GAME, and retires with nil before selected-hero queries or
pending settlement. Missing required match readiness or pause defers the same
callback by1s without querying heroes or clearing tracking; readiness restoration
resumes normally. A native terminal observation latches end and cannot be undone
by a lower later phase read or same-match Init. Direct UpdateHeroAghanimState
also refuses terminal work before acquisition/loss hooks and registry changes.
Its existing nonterminal inline behavior is preserved; it is not a player-request
pause/readiness gate. Default RecoverBlessingTransaction rejects pause/end/
missing readiness before observing, settling or rolling back. Only the three
already-authorized ConsumeBlessing continuation calls request immediate recovery;
they finish the captured outcome without replaying native deletion or creating
a new grant. An uncertain deferred record freezes at terminal state without
guessed refund/reset; pending state and existing modifiers/tracking remain.
No new timer, manager, stat/native-ownership/hero-kit/modifier-body change.
Entry fences do not prove native mid-call atomicity, transition acknowledgement,
index reuse or actual runtime effects; those remain separate gates.

Aghanim transition diagnostics (A090,2026-11-28): independently protect Info
logging, including argument formatting, in Scepter/Shard acquisition and loss.
An unavailable/throwing log sink or real logger clock-format error cannot skip
the existing modifier/hero-hook work after tracking has changed or retire the
periodic callback. Preserve effect identifiers, parameters, hook order and native
error handling. This prevents new optional-log interruption; it does not repair
old tracked-but-unapplied state or establish native modifier acknowledgement.
Rejected native add/removal is addressed by A091 below; do not reset match
tracking or claim complete upgrade/engine acceptance from diagnostic isolation.

Generic upgrade modifier reconciliation (A091,2026-11-28): native Scepter/Shard
ownership and acknowledged generic modifier presence are separate observations.
Read Boolean HasModifier before/after a required transition and refresh ownership
before committing activeScepters/activeShards. Unknown presence never authorizes
add/removal or a guessed acknowledgement. Known refused work retries through
the existing1s selected-hero loop; accepted-then-thrown work is acknowledged from
actual presence, without reapplying/removing an already-correct effect. Observe
and repair old tracked-but-unapplied or untracked-but-retained states as well.
Generic hooks skip native add/removal when the observed target already exists.

One synchronous upgradeInFlight record per entity key fences reentry, actor/null/
index changes, replacement tracking maps, a new Blessing owner and match end.
Release only the same record on success/error; no retained retry manager or new
timer. Independent effect faults retain at most two bounded diagnostic reasons
per hero and cannot block the other known effect or spam warnings. Unexpected
required ownership/integration errors remain visible after releasing the latch.
Explicit callback selection fails closed when a method is absent. Snapshot
aghanimReconciliationVersion from data-only config. Existing WD acquisition and
Lich loss setters are conditional to avoid presentation/rank resets on retries;
WD does not resubmit removal for an already-missing extra ability. Native kit
dispatch, modifier bodies, identifiers, values, paid ranks and profile policy
remain unchanged. This certifies source observation/dispatch, not actual buff
strength, native atomicity, auxiliary-slot readiness or physical ward cleanup.
WD auxiliary readiness is reconciled separately by A092 below.

Witch Doctor auxiliary Shard recovery (A092,2026-11-28): the existing selected-
hero update checks the exact Switcheroo slot independently of generic modifier
tracking. Scoped transition hooks defer WD auxiliary work to this one pass;
legacy direct-hook behavior is retained. Observe FindAbilityByName before and
after creation/removal, including throwing calls; unknown/foreign/deleted handles
do not authorize another creation or removal. Validate exact name/caster and
re-read the selected identity after native identity getters. Set only observed
incomplete rank1/visible/active properties, confirm each outcome, and verify the
whole preparation after later setters may disturb earlier properties. Stable
polling neither regrants points nor refreshes a correct slot. Use A091's existing
actor/map/index/terminal/Blessing/reentry fence and fresh Shard ownership around
native observations/actions. At most one extra bounded wd_shard diagnostic is
retained per hero, cleared on observed recovery; no timer or retained retry queue
is added. Snapshot wdShardRecoveryVersion from data-only config. Lich's existing
acquisition/presentation and physical ward retirement remain unchanged and are
not certified by this WD repair. Current native Shard detection, actual slot
replication, cooldown/cast/model/audio cleanup and native atomicity are separate
acceptance areas; owner Dota6997 verification remains pending.

WD native Shard entitlement (A093,2026-11-28): add Witch Doctor only to the
existing reviewed-hero guard for modifier_item_aghanims_shard_permanent_buff.
This permits the A092 normal-map path to reconcile consumed native ownership
after the inventory item is gone. Preserve the legacy aliases, held-item policy,
invalid-owner rejection, other reviewed kits, unreviewed exclusions and separate
Tools compatibility. Snapshot shardDetectionVersion from data-only config.
Current installed localization/hero metadata and normal-map mock pilots establish
identifier/source behavior; actual native purchase, death/reconnect and whole
hero upgrade acceptance remain pending. Other per-hero detectors are not changed.

Blessing consumption (2026-11-24): both Shop conversion and item use call
`AghanimManager:ConsumeBlessing`. It reserves the hero, grants the existing
permanent state, and observes native item removal before committing payment or
success feedback. A retained item rolls back only the new flags; an error raised
after actual consumption does not skip the Shop's debit. Existing consumed state
rejects another consumable. Refused modifier cleanup retains a per-hero rollback
record and blocks further Ascended work; the existing one-second Aghanim thinker
retries on live, unpaused heroes and stops at POST_GAME. No additional timer or
item recreation is used. Native deletion/rollback and hero upgrade acceptance
remain owner Dota gates; the retained-stat values and native item classes are
unchanged. See A010 in the whole-code audit.

Blessing rollback failure boundaries (A078,2026-11-28): protect each of the two
modifier observations and removals, require Boolean observations, and always
release the rollback busy latch. Unknown presence never authorizes removal;
independently confirmed peer modifiers can still be cleaned. Unknown absence
retains the transaction for the existing1s recovery loop. Check transaction
identity and rollback phase after native callbacks before any further mutation
or clearing; an older cleanup cannot erase a newer reservation. Protect optional
diagnostics and error-string conversion, including grant/consumption rejection.
Defer this hero's upgrade reconciliation while its transaction remains pending;
healthy peers still update. Snapshot blessingRollbackVersion from data-only
balance config. No additional timer, item recreation, debit or balance change.

A078 alone does not settle unknown item-consumption outcomes. Its reproduced
post-RemoveItem ownership-query failure is addressed by A079 below. Native
inventory acknowledgement, reconnect and hero effects remain owner engine gates.

Blessing consumption settlement (A079,2026-11-28): the same per-hero transaction
retains the exact item handle, caller settlement and success feedback. Keep busy
during native grant/removal and refuse reentrant recovery. Submit RemoveItem once;
the original15-slot ownership observation is strengthened by A086 below. A failed observation leaves consuming
pending, with no deletion replay, guessed rollback, recreation or success effects.
The existing1s alive/unpaused/pre-post-game loop retries only observation. Fence
transaction identity/phase after native or caller callbacks.

For the Shop route, reserve the quoted40 Lumber before native grant callbacks.
After input/player validation, EconomyManager's ReserveAscendedLumber/
SettleAscendedLumber use only match-local ledger operations: bonus first, exact
captured provenance, no log/native/UI call
between receipt ownership and ledger mutation. The unavailable balance cannot be
converted, transferred or spent elsewhere while inventory is unknown. Observed
consumption commits the receipt without another debit; observed retention or
grant rejection refunds its exact ordinary/bonus split, adding to intervening
earnings, then enters the existing modifier rollback. Settlement is idempotent in
the same direction and refuses the opposite outcome. A failed acknowledgement
retains settling and retries that receipt, never native item removal. No new
ledger manager, periodic timer, price, refund percentage or progression storage.

Reserve/publish/settle closures capture the originating economy instance and
player/receipt. Publish separately after ownership exists; preserve the bounded
economy retry row before optional delivery. Cost/provenance diagnostics and
sound/particle/report delivery are independently protected. Success feedback is
attempted once after payment acknowledgement and only after observed consumption.
The pre-acquired item-cast route has no Lumber reservation/debit, including late
completion. Immediate callers retain their existing upgrade update; late success
uses the existing periodic reconciliation. Existing identifiers/assets/stats and
hero/role rules remain intact. Snapshot blessingConsumptionVersion from data-only
balance config.

Legacy interrupted consuming records lack item/payment identity. Retain them
with one protected diagnostic; never synthesize a receipt, reset the reservation,
refund or charge from guesses. A full restart/owner investigation is still needed
for such old state. Lost/replaced transaction owners or selected heroes, native
late acceptance after a retained-item observation, physical atomicity, other
Ascended transaction/feedback boundaries and actual gameplay remain open gates.

Shared upgrade entry boundary (A080): UpdateHeroAghanimState itself defers while
the hero retains any Blessing transaction. This extends the periodic-loop guard
to direct Tools/item callers, before ownership queries, hero integration hooks
or tracking-map writes. Provisional grant/rollback state cannot trigger acquisition
or erase existing tracking through those direct calls. Once the reservation is
released, existing native ownership/role dispatch and transitions resume unchanged.
Snapshot blessingRollbackVersion revision2. No native HasScepter rule, modifier
content, kit, value, resource or timer changes. Tools preparation readiness and
transactions beginning inside an already-running reconciliation remain separate
review/engine gates; this is an entry guard, not full callback atomicity.

Blessing deletion evidence (A086,2026-11-28): observing consumption first calls
IsNull on the exact captured item under the existing protected busy region.
Only Boolean true confirms deletion and commits the retained settlement receipt;
confirmed deletion needs no original-inventory query. Boolean false plus exact
ownership in one of the15 original-hero slots confirms retention and refunds the
reserved ordinary/bonus split before fresh-modifier rollback. A detached or
transferred live item, non-Boolean result, missing method or failed observation
remains consuming, with reserved funds and provisional modifiers retained. No
success announcement or acquisition reconciliation occurs while pending. The
existing1s thinker only observes/settles; it never resubmits native deletion.
Fence exact transaction identity/consuming phase after native reads and always
release busy, including unknown evidence. Snapshot blessingConsumptionVersion
revision2. No new timer, manager, price, hero-kit, modifier-body or resource change.
Actual native item deletion, delayed native acceptance after a retained-item
observation, lost/changed selected heroes, terminal/death lifetime and consumed
effects/VFX/SFX remain owner engine gates. This source proof requirement does not
make the engine call and settlement physically atomic or certify all56 kits.

`DotaCompatibilityAudit`
- base item IDs,
- relevant APIs,
- selection/shop/courier assumptions.

Native item tooling (2026-11-24): project-authored KV retains strict duplicate
validation. `tools/lib/native_kv.mjs` indexes installed quoted KV1 entry blocks
without flattening repeated fields in unrelated entries, then strictly parses
only selected definitions/direct recipe fields. Ambiguous selected data,
duplicate entry IDs, includes/conditionals or unsupported syntax stop the tool;
there is no inferred native first/last-wins rule. Ascended generation and recipe
audit support `--check` without writes (exit1 reports output drift). Generation
stages all native/locale validation before writing outputs; this does not promise
a multi-file filesystem transaction on I/O failure. New generation snapshots
use schema2 with installed source hash/build. Existing runtime content is not
silently refreshed by the checks or by this tooling repair.

Ascended card stat labels (2026-11-25): every boosted native field requires a
nonempty translated `enfos_stat_*` label in each of the four locale sources.
The generator rejects missing labels before writing any output, including a
failure in the last locale; it must not expose internal KV field names as UI
fallback text. Card text is still generated and consumed by the existing shop
localization path, without a second client formatter or runtime catalog rewrite.

## 3. Stable data definitions

Prefer structured definitions for:
- heroes/role tags,
- abilities/Innates,
- in-match build choices,
- waves,
- creep archetypes,
- Bosses,
- difficulty modifiers,
- Spellbringer abilities,
- Boons/Pacts,
- Ascended items,
- localization keys.

Example stable IDs:
- `hero_ranger_001`
- `wave_024`
- `boss_iron_colossus`
- `spell_future_reinforcements`
- `boon_prosperity`
- `ascended_worldheart`

Never persist translated display text as IDs.

## 4. Match config snapshot

At match start:
1. load/validate config,
2. compute version/hash,
3. snapshot values used by the match.

Log build + config hash. A running match must not reinterpret rules mid-session because config changed elsewhere.

## 5. Client/server trust

Client may request:
- purchase,
- Ascension,
- conversion,
- transfer,
- vote,
- Spellbringer cast,
- settings/state query.

Server validates:
- player identity/team,
- ownership,
- currency,
- cooldown/mana,
- target legality,
- match phase,
- item presence,
- Unique/stack rules,
- rate limits.

Never accept client-supplied final:
- currency totals,
- Life result,
- damage truth,
- progression XP,
- item grants.

Economy request lifecycle (2026-11-24): conversion, teammate transfers, Tome
purchase and Ascended upgrade/sale call the shared validation predicate before
mutation. Reject pause, POST_GAME/later and the existing authoritative ended
flag, including the Life-result gap before native state transition. Preserve
normal pregame availability and resume without service reset. Internal reward
mutations and read-only quotes/catalog remain separate from player requests.
See whole-code audit A014; native UI/order timing still needs owner Dota proof.

Native consumable entry lifecycle (A088,2026-11-28): apply that same existing
CanMutateMatch(Boons:StopIfFinished()) predicate to all3 inventory Tome callbacks
and the shared ConsumeBlessing entry used by the item-cast and Shop routes.
Reject pause, native POST_GAME/later and the authoritative ended flag before
granting stats/modifiers, invoking a payment reservation or consuming an item.
Missing required match APIs fail closed. Preserve pregame use and normal unpause
without service reset. A rejected entry leaves any existing transaction, item,
reserved funding and modifiers untouched. No independent end flag, new service,
timer, price or UI protocol. This entry boundary does not alter already-pending
Blessing recovery/reconciliation or establish native callback/mid-call atomicity;
those lifetimes remain separate review/owner gates.

Internal wave reward lifecycle (A046): reuse the authoritative Boon end flag and
native POST_GAME/later gate for death payouts, direct Gold/XP credit, pending XP
flush on hero restore and Boss Lumber. Terminal death callbacks still unregister
hostiles and retire Boss state, but cannot grant resources or request votes.
Already credited rewards are retained; blocked direct credit does not change
fractional carry. Do not reuse player-request pause rejection here: a queued
live-match death or deferred XP restoration still settles during pause. The
wave60 VICTORY marker alone is not an ended match. Snapshot `waveRewardVersion`
as `wave-reward-lifecycle-2026-11-26-1`; actual native callback timing remains
owner Dota pending.

Economy player-ID boundary (2026-11-25): `Validation.PlayerID` accepts only
numeric, nonnegative integral IDs below the same `DOTA_MAX_TEAM_PLAYERS` bound
used to initialize match ledgers, then asks native `IsValidPlayerID`. This
short-circuits malformed/nonfinite/large values before native int APIs and
does not coerce numeric strings into another ledger key. Conversion, transfers,
Tomes and Ascended eligibility/sellback share it. The registered Ascended sell
callback checks before its early hero lookup as well. It is a shape/slot/native
validity predicate, not a replacement for team, owner, connection, phase, funds
or item checks. Other request systems still require their own boundary review;
see whole-code audit A033 and the pending owner native-input verification.

Boon/Spellbringer actor boundary (2026-11-26, A057): reuse that same predicate
for direct Boon choices and Spellbringer CanCast/CastSpell. The registered cast
handler checks before ground-target work or the early missing-target GetPlayer
lookup. Both custom request boundaries ignore non-table envelopes. Native-valid
client IDs outside the24 match slots cannot add votes or create Spellbringer
ledgers. First/last match slots retain existing team, phase, target, mana,
cooldown and vote-wave rules. Snapshot requestPlayerVersion from the shared
helper. This is shape/range/native-validity protection, not proof of transport
sender authentication or a replacement for team/connection/ownership policy.

Setup authority (A049): difficulty, personal team assignment, manual start and
hero lock use the same bounded `Validation.PlayerID` before native integer
player lookups, including the hero-request diagnostic. Unassigned players within
the24 team slots remain eligible for personal team choice; native-valid slots
outside that range are not setup actors. Difficulty/manual start additionally
require an available server privilege API and a valid current controller whose
native host check succeeds. Missing APIs/controllers never imply permission;
deleted controllers are not passed to native authority checks. Team choice does
not require host privilege. Preserve setup phase/completion, five-player cap,
automatic timeout, native pick acknowledgement and listener idempotency.
Snapshot `setupAuthorityVersion` as `setup-authority-2026-11-26-1`. Native host/
disconnect/event identity and countdown/selection timing remain owner pending.

Setup finalization (A050): manual/timeout paths share one native start operation.
Reserve the request before native code to reject reentry and setup edits. The
void finish return leaves a pending request until the existing thinker observes
phase exit; do not resend a successful pending call or invent an acknowledgement
timeout. Missing API, configuration rejection/exception or pre-transition native
exception releases that request for host/expired-countdown retry. An observed
phase exit remains authoritative if the call raised after accepting it.

Setup UI publication is optional: exceptions or explicit false results cache
only the latest data for seven fixed channels (setup state, five role rosters,
selection state), with one warning per currently failed channel. Retry from the
existing one-second thinker. No request/history queue, extra timer or backend.
Initialization/countdown/native progression cannot be stopped by UI delivery;
the final native-pick snapshot keeps that thinker until all pending channels
publish, then stops. Snapshot `setupFinalizationVersion` as
`setup-finalization-2026-11-26-1`. This does not roll back arbitrary native side
effects or certify engine clocks, acknowledgement latency or presentation.

Boon HUD metadata/deadline (2026-11-25): a vote captures its server game-clock
start and publishes it alongside the existing deadline, card IDs/votes and each
card's actual category/max-stack/Unique metadata. The HUD reads `Game.GetGameTime`
to display remaining seconds and normalized bar width; client expiry disables
requests but never selects a winner or hides an unresolved vote. One panel
callback chain refreshes at0.1s during a live vote and1s otherwise, recovering an
already-published snapshot after local ID/team changes. Matching network updates
remain immediate; a click for a stale local identity is ignored. Categories,
caps and Pact/Unique badges use published definitions, not another client registry.
Selection, ten-second server deadline, weighting, eligibility and tally policy
are unchanged. Native clock/pause/layout acceptance remains pending; see A034.

Boon publication isolation (2026-11-26, A056): optional boon_state delivery
cannot interrupt Init, vote timer creation, accepted choices, resolution or
promotion of the existing Boss-reward backlog. Catch delivery exceptions,
explicit false and missing API; retain at most two team markers and warn once
per team/outage. The existing main quarter-second update retries each latest
snapshot, not the request, timer or reward. Preserve the original deadline and
stale-session guard. Reuse StopIfFinished before final delivery so a delayed
native state-change event cannot leave the final row advertising an open vote.
After native POST_GAME, only pending economy/Boon publication keeps this update
alive; no vision/hero/shop work resumes. Snapshot boonPublicationVersion. This
does not repair native timer-registration failure, arbitrary snapshot/effect
exceptions or whole-addon reinitialization; A059/A060 cover only the respective
same-object service lifetimes. Owner runtime remains open.

Boon same-match initialization (2026-11-26, A060): Init fills missing fields but
preserves earned stacks, history, recent-candidate weights, wave deduplication,
the exact active vote objects and pending reward order. Preserve terminal closure
and the original Battle Rhythm wave/time. Supplied non-nil dependencies rebind;
omitted dependencies remain attached. Republish current state without refreshing,
removing or adding hero modifiers, healing, scheduling timers or extending either
window. Store one accepted vote listener, including native ID0; unavailable or
rejected registration remains retryable. Snapshot boonInitializationVersion.
A genuinely new server module starts empty; no production reset API is added.
Explicit fresh-match test setup lives only in tests/lib/boon_fixture.lua.
Native context loss, whole-addon Activate/reload, map-restart VM lifetime and an
event accepted before a thrown registration with no returned ID are unproven.

Native team stat effects (2026-11-25): the existing Boon manager owns one hidden,
nonpurgable/persistent `modifier_enfos_team_boons` on selected real player heroes.
The explicit `boons/hero_effects` adapters implement Quickening25AS, Reinforced
Armor5armor, Arcane Protection15MR, Resilience25status resistance and Swift
Response30movement speed per stack. Values/caps come from existing definitions;
Vitality adds250native maximum-health bonus per stack. Field Medicine supplies
20incoming-heal amplification and20HP-regen amplification per stack to those
same hero beneficiaries; no additional outgoing-heal coefficient or direct heal.
War Training contributes10% PvE damage per rank and Boss Slayers25% against the
actual wave Boss. One server-side native outgoing-total-damage property sums
eligible Boon contributions. PvE targets are hostile, unowned/uncontrolled
creeps or the canonical `isBoss` hero entity; player heroes/summons, allies,
illusions, structures/couriers and stale handles receive no PvE component. Boss summons
can receive War Training but are not themselves Bosses. Current player ownership
overrides stale wave metadata. No second damage event or global damage filter.
Arcane Knowledge adds12% per rank to magical damage with a valid non-item
ability inflictor owned by the buffed hero. It also works on enemy player units;
it does not inherit the PvE-only target restriction, nor amplify physical/pure
spells, items or ordinary attacks. Execution Training adds30% per rank only on
normal hostile-wave creeps below35% current health. Normal-wave children retain
eligibility; unrelated neutrals, Bosses, Spellbringer summons and friendly
reinforcements do not. Wave number alone is insufficient because friendly
reinforcements also carry it. The existing threshold becomes a definition field
and an unscaled cached parameter; damage ranks scale, the threshold does not.
These conditional contributions share the one outgoing-total native property.
Battle Rhythm contributes35% in that same component while one native timed
`modifier_enfos_battle_rhythm` window is live. Its separate flat40movement-speed
property expires natively; it adds no second damage multiplier or Lua thinker.
An accepted WaveManager start records one pause-aware game-clock origin, even
before anyone owns the Boon. Acquisition/spawn/restore uses only the remaining
part of its15second window; repeated/older notifications do not renew it. A new
forward wave refreshes the one timed modifier. Native expiry owns movement
invalidation, and damage additionally requires positive native remaining time.
End/reset removes only the owned window. The existing selected-real-hero scope
is retained; death/reconnect cannot grant another15seconds or another Boon.
Native modifier properties own stacking with other sources/caps. Server values replicate
through modifier custom transmitter data. Acquisition/reset performs bounded
player-slot refreshes (reset visits only previously affected teams); the existing
hero spawn handler restores one selected
hero without granting another Boon, healing or changing skills. Repeated equal
refreshes are idempotent. Exclude illusions/clones/doubles, Bosses, opponents and
unselected handles; reset removes only this modifier. No thinker or new assets.
Blood Pact adds its authored30 PvE damage to the same conditional component and
exposes its authored20 HP penalty as negative native extra-health percentage.
Both named definition fields share the accepted selected-hero modifier; no direct
health write or additional damage event is used. Negative-only effects remain
active/resettable. Native percentage stacking/current-HP adjustment is not
simulated or overridden; wounded/dead heroes require owner verification.
Capture `boonHeroVersion` in the match snapshot (current effect version7). This
does not complete all combat Boons: A035–A040/A045 track16 newly absent effects
before repair,3 still absent after these thirteen, plus the separately pending
Mastery decision. Native property/replication/stacking acceptance remains pending
owner Dota, including native maximum/current-HP behavior, restoration math and
damage flags, native mitigation, native Boss/creep classification and item stacking.
Full reload is required before testing changed modifier declarations/new classes.

## 6. RNG

Use match-seeded RNG when feasible for:
- Boon candidates,
- vote tie resolution,
- intended randomized modifiers.

Record seed/config for reproducibility. Avoid unrelated global random calls in core systems.

## 7. Performance budget

Track separately:
- scheduled hostiles,
- temporary ability minions,
- Spellbringer summons,
- allied reinforcements,
- particles/thinkers where feasible.

Rules:
- no unbounded summon recursion,
- do not give every creep an independent high-frequency timer when batched/event logic works,
- avoid repeated whole-map scans,
- cache waypoints/regions,
- spawn across timers/frames,
- deterministically expire temporary units.

Developer diagnostic overlay/command should expose:
- scheduled-hostile cap disabled,
- active entities by category,
- pending spawn queue,
- crowded-lane spawn completion,
- current wave,
- optional performance indicators available to the environment.

## 8. Uncapped scheduled hostiles (2026-09-28)
WaveDirector creates every scheduled hostile in timed batches, independent of
current live population. No capacity check suppresses scheduled spawns or
converts them to Life damage. Temporary summon limits remain independent.
Physical leaks are resolved exactly once. Boss-only transitions remain below.
Profile crowded lanes in the engine before release.

Spawn-delivery recovery (2026-11-24): only the current timed batch materializes
its pending descriptors and cursor. A failed native create or rejected Boss
prepare/register retains that cursor; later attempts never replay successful
units. The existing0.5s wave thinker retries the failed position, respecting
pause/terminal guards. The wave combat deadline waits for undelivered work,
as it already waits for native Boss resources; ordinary living survivors still
do not delay scheduled transitions. Persistent failure remains a logged blocked
delivery, not a fake completed wave or Life penalty. Match snapshots record
`waveSpawnVersion`. Native fault/recovery and performance acceptance remain open.

Mandatory wave resolution (2026-11-26): WaveManager owns per-team/per-authored-wave
delivery and active-registration counters independently of optional match reports.
The existing hostile registry remains the only unit-handle owner; its parallel
index stores row references for safe null-handle removal. Scheduled creation and
normal-wave children use one registration path. Children extend outstanding work
without inflating scheduled delivery. A team finishes delivery when its frozen
plan has actually arrived, including when the opponent's native spawn is blocked.
Only after all registered units resolve does the existing half-second thinker
mark that team-wave resolved once. At most120 authored rows are checked; no new
actor scan, population cap, timer, Life penalty, reward or heal is introduced.
Valid dead handles remain outstanding until their reward/death callback, while
null-index pruning releases its saved row without dereferencing an invalid unit.
Exact handle checks prevent stale removals from consuming a replacement entry.
Pause/terminal guards also protect direct resolution calls. Observer failure is
recorded without replaying notifications or stopping scheduling. Snapshot
`waveResolutionVersion`; engine ordering/dense-wave acceptance remains pending.
This supplies required infrastructure for Recovery, not its undecided trigger
or absent restoration effect. Neither global scheduling transitions nor optional
telemetry define mandatory gameplay completion.

## 9. Boss transition

Hostile controller lifecycle (A047): ordinary/runner route callbacks and native
Boss ability/item/arena-attack callbacks reuse the authoritative match-end flag
plus native POST_GAME/later through `StopIfFinished`. Terminal evaluation comes
before pause so a paused ended match also returnsnil to retire the callback.
Direct repath, late route attachment and Boss registration reject new post-result
orders/modifiers/timers; existing dead-Boss cleanup still runs. Living units and
tracking remain for existing death/removal paths; stopping the script does not
mean the engine's committed attacks/channels/projectiles/toggles are cancelled.
Live pause/resume and nonterminal wave60 VICTORY retain existing behavior.
Snapshot `hostileAIVersion` as `hostile-ai-lifecycle-2026-11-26-1`. No kit, target
priority, timing, movement route, balance, native item or asset changes; actual
owner Dota callback termination and end-transition behavior remain pending.

Boss registration lifetime (A048): the existing Boss callback captures its valid
index, current registry object and accepted state object. Superseded callbacks
from another slot owner, framework initialization or same-unit registration
cannot order through a newer state. A shared index-plus-exact-unit unregister
helper is safe without native getters; valid death cleanup cannot delete a
replacement merely because its number matches. Mandatory hostile unregistration
also releases that Boss record before optional reporting, so null pruning works
even when a deleted entity never invokes its own callback. The Tools-only arena
captures its one Boss index alongside its existing eleven-target list; its
existing bounded player tick and explicit clear release dead/null Boss tracking
without querying a deleted index, including when the selected hero is absent.
No historical index map, new timer, actor scan or extra stored unit handle.
Snapshot `bossTrackingVersion` as `boss-registration-lifetime-2026-11-26-1`.
Native identity/index reuse, callback destruction and GC/performance still need
owner Dota verification; no skill, reward or Boss balance change is implied.

Before Boss, stop scheduling the prior wave and show the transition timer.
Existing scheduled hostiles remain tracked and alive while the Boss spawns.
Neither the transition nor a wave deadline removes hostiles or charges Life;
only the physical Core leak callback resolves a scheduled hostile and applies
its Life penalty. Temporary summons retain their independent expiry rules.

Test:
- surviving prior-wave hostiles during Boss spawn,
- hostiles remaining alive after a wave deadline,
- player disconnect,
- simultaneous Spellbringer cast,
- summoned minions,
- Life reaches zero through actual Core leaks.

## 10. Persistence model
No account or hero progression is persisted. Match reconnect uses server-authoritative in-memory state; it must not create permanent profiles, rewards or unlocks.

## 11. Reconnect

On reconnect rebuild from authoritative state:
- hero control/entity,
- level and skills,
- inventory,
- courier,
- Gold/Lumber,
- Spellbringer mana/cooldowns,
- queued match choices,
- team Boons,
- wave/Boss state,
- UI model.

Reconnect must not duplicate:
- items,
- votes,
- build choices,
- skill points,
- rewards.

Hero selection acknowledgement (2026-11-24): `SetSelectedHero` is a void native
request, not a confirmation. The existing setup service publishes a locked pick
only after observing a roster name through `GetSelectedHeroName`. Its existing
selection thinker and the native `dota_player_pick_hero` event reconcile actual
picks, including native timeout choices; they do not instantiate/replace heroes.
Unacknowledged requests reserve that hero for their team for2server-time seconds,
matching the existing UI retry interval. Missing controllers, thrown calls,
expiry, team changes and phase exit release pending reservations. A previously
confirmed pick survives a temporary empty query. Reinitialization rebuilds from
native names, retains confirmed picks through empty native queries and preserves
eligible pending requests. It does not register duplicate input/native listeners. Automatic
setup expiry retains the thinker through the final selection snapshot. Actual
native acknowledgement latency and duplicate arbitration remain owner Dota gates.

Tools arena binding/publication (A075): retain rooms/owned targets/Boss index,
selection objects, action deadlines, resource gate and plan through Init/Enable.
Fill absent defaults and keep normal matches disabled without resource warmup.
Bind the two custom inputs independently with retained handles including0 and
attempt sessions; missing/rejected/thrown registration is visible/retryable.
Unknown accepted-then-raised callbacks cannot act after retry, without claiming
physical unsubscription. Init rejects synchronous reentry and releases its guard
on success/error. Reuse the existing resource gate, including active callbacks
and A070 budgets; do not precache another plan or orphan live targets on rebind.
Activate forwards this verified Tools rebind in its original position.

Optional Tools UI delivery reserves only latest metadata plus24 valid player
rows, keeping identity across reentrant transport and one protected warning per
outage. Use the shared PlayerID shape/slot/native-validity check before native
hero lookup or per-player publication. Retry only stored records from the
existing root quarter-second update, including after POST_GAME; returnnil only
after all existing channels and Tools rows finish. This does not replay native
replacement/actions, rescan heroes, prepare targets or add a timer. Preserve wire
schemas and Tools/map guards; snapshot toolsRoomInitializationVersion separately.

Actual arena preparation still uses existing native leveling/upgrades/11 targets.
No hero ability, XP curve, rank, item or resource identifier is changed. The
retained-state checks do not certify native handle equality, resources, UI/layout,
reconnect or performance. Native precache/replacement exception/pending-latch/
point-marker handling is refined by A076 below. Other action/cleanup/terminal
boundaries and native exception timing/module/map VM lifetime remain separate
source/runtime audit work. Full owner restart6997 is
required for acceptance; no production reset/profile API is introduced.

Tools hero switching (A076): reserve one request on the owned selection before
precache, with one callback-entry guard. A synchronous submission error releases
that request for an explicit new pick without touching points; a late callback
from the retired request cannot replace a hero. Completion observed synchronously
before a submission exception wins. Duplicate callbacks cannot replay replacement,
including when native selected-entity readback still returns the previous hero.
Stale room/selection/hero/mode and native POST_GAME cancel before mutation. Reject
new post-game picks and return-to-selection while a switch is pending. Retain the
existing roster, player validation and zero native Gold/XP replacement arguments.

Capture the exact root owner/point table/previous marker immediately before the
native replacement and clear its slot for synchronous npc_spawned initialization.
Protect the call. A valid different returned hero with the requested owner/name/
team is success. After nil/null/old/errored return, query actual selected state:
the requested new hero wins; an observed original hero reopens selection and
restores the exact previous marker only if the same owner/table still holds nil.
Never overwrite newer spawn initialization, another marker or a replaced table.
No SetLevel/SetAbilityPoints, rank/item grant or normal XP curve change occurs here.

Missing/errored native readback leaves one pending outcome. The existing Tools
tick reconciles it without resubmitting precache/replacement, inventing a timeout
or adding a timer. Another native hero retires the superseded request. Completion
releases captured actor/owner/table references; native callback cache/collection
is not thereby certified. Keep warning output protected/bounded per request.
Publish settlement flags for the already validated request slot even if native
player validity disappears; this is readonly UI state, not renewed write authority.
The public lookup/publication entry points retain normal PlayerID validation.
Snapshot toolsRoomSwitchVersion separately from initialization metadata.

Native readback is a current observation, not proof of C++ exception atomicity or
all late-event timing. Manual retry after observed old-hero failure is explicit;
there is no automatic mutation replay. Owner6997 full restart must verify native
return/selection/spawn order, exceptions accepted before raising, late spawn after
failed readback/restoration, cosmetics/cache growth, reconnect and real points/
HUD/items/targets before engine acceptance. Cross-request native exactly-once,
physical cancellation and cleanup are not claimed by Lua request tokens.

Setup same-match initialization (A074): retain difficulty, non-nil clocks/flags,
pending publications and player/request maps. Nil dependency input retains the
previous wave manager; a supplied manager rebinds. Reconciliation still releases
expired/wrong-team/wrong-phase reservations and rebuilds derived team picks from
observed native names; retaining state does not bypass those existing rules.
Create only missing defaults. No production reset or profile store is introduced.

Bind all five required native/custom inputs independently, storing native handles
including0 and one session per attempt. A missing/rejected/thrown registration
stays visible/retryable and cannot suppress remaining listeners on retry. Unknown
accepted-then-raised callbacks lose logical authorization; physical unsubscription
without a returned handle is not certified. Bind input before the existing1s
context. One session owns it; setup/callback failure or nil retirement releases
only its own latch for explicit rearm. Stale contexts cannot act or clear newer
ownership. Guard Init reentry and release on success/error. The old countdown/
phase/native-finish body moves unchanged into OnThink; its clock interpretation
is not newly certified.

Reserve each of the seven latest UI entries before native transport. Only that
entry's completion may clear/replace it; old success/failure cannot erase newer
data or restore an obsolete failure. Carry one warned flag through the same
outage and reserve it before protected diagnostics. Protect Init diagnostics too.
Activate forwards this verified setup rebinding after Tools and before optional
services, preserving all other checkpoints/order; a false result still stops
later work. Snapshot setupInitializationVersion separately from authority and
finalization metadata. No new timer/queue/world scan or hero/content/UI change.

The test-only setup_fixture makes fresh setup/selection domains explicit while
retaining the same fake bus/handles; callers own engine clock/players. Actual
6997 startup/phase transitions, native event identity, relative/absolute clock,
void acknowledgement, slot disappearance/replacement, module/map VM lifetime,
reconnect, native selection latency and performance remain owner acceptance gates.

Enfos passive HUD binding (2026-11-25): the wave HUD resolves the authored fifth
ability from the existing `hero_selection_state/roster_<role>` chunks generated
from NPC KV, then verifies that the local hero owns it with
`Entities.GetAbilityByName`. No second hero-to-passive list or runtime slot-order
assumption. The existing half-second tick recovers after late metadata/entity
delivery and hero replacement; missing ownership/data retires the old custom
icon and tooltip. This is a presentation binding, not a native Innate flag,
rank/point grant or ability modification. Actual native HUD placement/visibility
and owner reconnect acceptance remain pending; see whole-code audit A030.

Economy HUD snapshot lifetime (2026-11-25): opening the existing dialog reads
the local authoritative balance and current team membership immediately. One
one-second client callback refreshes balance/recipients while open and restores
a preexisting balance if the local player ID becomes available late. Closed
dialogs do not scan teams. A signature of local ID/team and sorted recipient
IDs/names prevents rebuilding unchanged rows; team/spectator changes retire old
recipients. Snapshot reads never send an economy request. Existing server
validation and the restricted bonus-Lumber policy remain authoritative.
Actual native replication/input timing remains pending; see audit A031.

Custom teammate transfer inputs (2026-11-25): each recipient has one amount
entry and explicit Gold/Lumber buttons alongside the existing500G/10L presets.
The client accepts decimal-digit whole numbers1..100000000 (the existing server
amount cap), then sends the existing transfer request; it never edits balances
or supplies sender identity. Server funds/team/phase/connection checks and bonus
Lumber restrictions remain unchanged. Inputs start empty, keep drafts through
same-owner roster/name refresh, prune to current teammates and clear on local
ID/team change. Typing, refresh and Enter do not submit; button clicks do.
Preset/custom labels, instructions and invalid-input feedback use all four
locales. The roster area scrolls after240px. Actual input/layout/hover and network
acceptance remain pending owner Dota; see whole-code audit A032.

## 12. Localization namespaces

Suggested:
- `hero.*`
- `ability.*`
- `wave.*`
- `creep.*`
- `boss.*`
- `spellbringer.*`
- `boon.*`
- `pact.*`
- `item.ascended.*`
- `progression.*`
- `ui.*`
- `error.*`
- `onboarding.*`

English fallback.

Validators:
- missing mandatory-language key,
- duplicate key,
- placeholder mismatch,
- orphan report,
- suspicious hard-coded visible strings when practical.

## 13. Telemetry events

Version event schemas.

Examples:
- match_started/completed
- wave_started/completed
- unit_leaked
- scheduled_spawn
- boss_started/completed
- hero_death
- spellbringer_cast
- boon_offered/selected
- pact_selected
- ascended_purchased
- tome_purchased
- currency_converted
- resource_transferred
- surrender_vote
- progression_grant_result

No unnecessary PII.

Scheduled-unit report lifetime (2026-11-26): optional reporting captures a
per-live-index record of the original team-wave row, Boss flag and spawn time,
without retaining a unit handle. A per-session token and resolved latch isolate
replayed handles and reused indices. Mandatory registry removal first releases
its own state, then notifies the failure-isolated report through numeric captured
metadata; null pruning never reads a deleted entity. Valid-unit removal remains
available for pre-terminal leak accounting and uses the same snapshot/latch.
Replaced slots, finish and reporting failure release live snapshot entries.
Positive frozen plans mark each team's delivery finished independently; the
whole-batch/manual-capture fallback is retained. No gameplay completion or reward
depends on report success. Wire schema stays2; snapshot `reportTrackingVersion`
identifies the correction. Native deletion/order/performance acceptance is pending.

Report publication isolation (A062): match_report collection/final metric emission
survive thrown, explicit-false or unavailable UI delivery. The existing reporter
retains only the latest payload per canonical authored key:120 wave rows, two
team summaries and status, at most123 pending records. Warn once per key/outage.
The final ready=1 marker waits until all required pending rows are delivered.
Retry through the existing main quarter-second update before gameplay work and
retain only pending delivery after native POST_GAME. Retry snapshots, never
replay Finish, metric logs, entity accounting, purchases or Life/reward operations.
If the native state-change event is late, finalize once with its existing
ended/winner0 fallback before retrying. Life elimination still supplies its
specific result before SetGameWinner; subsequent hooks preserve that first result.
Unexpected report logic errors still fail-stop the optional reporter, clear its
live/pending references and permit the main callback to retire. Preserve schema2
and snapshot matchReportPublicationVersion. Native return meaning, replication
order, reconnect and worst-case final delivery cost remain owner Dota gates.

Scoreboard initialization (A073): allocate only absent player rows and retain
existing counter/delivery-failure tables. A completed initialized flag no longer
suppresses mandatory binding/recovery. Bind both events before the existing
half-second context, retaining handles including0. Missing/rejected/thrown setup
is visible and retryable; attempt sessions invalidate unknown accepted-then-thrown
callbacks logically, without claiming physical unsubscription. One session owns
the context. Setup failure, callback error or nil retirement releases only its
own latch for explicit rearm; stale callbacks cannot act or clear replacements.
Guard synchronous reentry and release the guard after success/error. Set the
completion marker after setup/initial readback rather than before all work.

Root Init forwards stats rebinding instead of checkpointing it (A072 refinement).
A false stats result stops later root work and propagates through Activate. Keep
existing counters and the root's healthy filters/listeners/update while repairing
stats. Initial SyncAll false remains optional delivery work; unexpected query/
logic exceptions stay visible. Protect initialization info and reserve per-row
publication warning state before protected diagnostics, so failed/reentrant
logging cannot become a startup/committed-kill failure. Snapshot separate
scoreboardInitializationVersion; keep counter semantics and player_stats schema.

This does not introduce automatic recovery from a silently vanished context,
certify native void acceptance/slot replacement, or repair every query failure.
Owner full-server reload6997 must verify native hurt/death payloads, both filters,
selected/respawned/disconnected participants, partial/repeated startup, final UI
recovery, VConsole and dense-event cost. Physical unknown subscriptions and
module/map VM lifetime remain pending; do not certify these from mock tests.

Scoreboard lifecycle (A051): damage, kills and earned-Gold observers reuse the
authoritative match-end/native POST_GAME gate. Ended events do not resolve/tag
entities or alter counters. The Gold filter always returns true and leaves its
native event unchanged; it observes rather than authorizes Gold/refund/purchase
operations. Live pause and the wave60 scheduling marker do not freeze counters.
The existing0.5second sync catches thrown/explicit-false row delivery and retries
through the same callback, warning once per failed slot until recovery. After
the match result, a successful final valid-player pass retires that callback.
Counters remain frozen during retry; level/Lumber continue to be read from their
existing authoritative sources, without a new client display override or a
claim that every native/client field is frozen. No new timer, payload schema,
historical snapshot queue or player scan beyond the existing24slot pass.
Snapshot `scoreboardVersion` as `scoreboard-lifecycle-2026-11-26-1`; native event/
filter/delivery ordering and performance remain owner Dota pending.

Scoreboard kill lifetime (A061): the existing shared npc_spawned handler informs
the existing scoreboard manager. Clear only its prior enfosStatsKilled latch on
a valid, living unit in a live match, so a respawned enemy can supply its next
single kill credit. Dead/null/terminal notifications cannot reopen that latch.
Do not reset unrelated reward/leak flags, counters, resources or progression.
There is no additional event subscription, scan, timer or retained unit registry;
the existing death observer still guards duplicates and exclusions. Snapshot
scoreboardKillLifetimeVersion separately; keep the stats wire schema and lifecycle
version unchanged. Native ordinary/reincarnation ordering remains owner pending.

Offline release payload boundary (A069): tools/lib/workshop_payload.mjs is a
read-only filesystem policy shared by the existing preparation and verification
CLIs. It owns allowed game roots/extensions, production addoninfo transformation,
recursive game/content Panorama source discovery, optional mirror agreement and
compiled-sibling freshness. Preserve VPK encoding and the existing independent
reader; do not add a runtime game service. Release manifest schema2 records
payloadPolicyVersion, releaseConfigSha256 and panoramaSources alongside exact
payload sizes/hashes. Verify unique current membership before reading archived
entries, and bind saved VDF app/item/title/local content/preview paths to the
current project. The existing map integrity command runs in both CLIs. Preparation
refreshes moved local paths while preserving item identity and visibility.

A verification failure is read-only and requests a rebuild; it cannot prepare,
compile, upload or change visibility. Actual publication remains separately
owner-authorized. Raw source hashes catch post-preparation edits even with old
mtimes, including canonical content-only UI sources. Compilation timestamps are
still a conservative gate, not proof of every asset's semantic provenance. There
is no filesystem lock or atomic multi-file commit; preview/auxiliary metadata,
full transitive dependencies and native/Workshop delivery remain separate gates.

## 14. Dota patch compatibility

Native shop/direct delivery (A052): universal HOME creation and per-player
coverage reject nil/null native triggers before setters. A missing factory does
not prevent the main update's independent direct inventory transfer. Invalid
cached trigger handles are released; successful personal triggers are reused
and still move if a factory later disappears. Startup logs failed world coverage
instead of claiming complete access. No replacement shop/item/recipe service is
introduced. Existing same-hero SwapItems delivery retains its source priority,
item handles and opaque state; legacy courier Move/Range is not this code path.
Root terminal boundary (A101,2026-11-28) reuses Boons.StopIfFinished before
periodic world work and between recovery, vision, reward, selection and per-hero
dispatch calls. Direct stash delivery checks before each native swap in both
stash-first and backpack-promotion passes. Native world/personal shop creation
and setters stop after authoritative/native end; retain valid handles already
created by a preceding call, without speculative cleanup/recreation. During live
setup, cache readiness only after SetShopType returns normally, retaining the
original native exception behavior; a pre-setup factory handle is retained when
its return/validity callback has already ended the match. Fence cached
trigger validity and origin reads too. Root spawn handling stops before/between
setup calls, including courier removal. These wrappers do not certify child-
internal native writes or change authored skills/points/progression.

The existing root callback retries all six retained data channels, then checks
current pending maps/single-row receipts after the final callback. A later channel
may queue a newer row in an earlier channel despite its earlier successful return.
If the result arrives during this tick, run at most one additional bounded data-
only pass; never retire from initial pre-result flags. Failed final rows retain
the existing0.25s callback; drained final delivery returnsnil. No new timer/manager,
financial replay, journal deletion or forced item/unit cleanup. Pause remains
separate: normal vision/shop/stash keeps its prior policy; financial services
retain their own pause gates. Snapshot independent rootTerminalVersion=
root-terminal-boundary-2026-11-28-1. A102 below repairs selected-hero replacement
during a live root tick. Native6997 end/selection/trigger/recipe timing, reconnect,
VConsole and performance remain owner acceptance work.

Selected-hero authority (A102): reuse Validation.SelectedHero for discovery and
direct root/shop/stash delivery. Capture PlayerResource, validate bounded native
IDs, current selected handle, real/non-illusion/non-clone/non-Tempest/non-Boss
identity, matching player and both playing-team authorities. Recheck selection
and validity after classification callbacks. Optional alive eligibility applies
to periodic delivery/stash; discovery keeps dead primary heroes. Native query
failure rejects that actor, records a scalar counter/one protected diagnostic,
and leaves peers/retry live. No stale-cache fallback or owner redirection.

Root delivery captures its hero-cache map and player service. Revalidate before
and between recovery, XP, read-only health, shop and inventory calls; a replaced
cache retires older dispatch. A new actor begins on a later normal refresh,
without replaying the prior actor's operation. Direct stash checks before native
reads/swaps, retaining unsubmitted original handles after handoff/removal/death.
Personal shop checks current authority around origin reads and before movement.
A returned live factory handle completes actor-independent HOME setup, then
remains reusable by the new selected actor; no outgoing-actor move follows a
lost guard. A101 terminal checks still suppress new setters after match end.
Native setter errors retain existing propagation/cache ordering. Snapshot
selectedHeroAuthorityVersion=selected-hero-authority-2026-11-28-1 separately from
earlier tracking/root/native-delivery versions. This is bounded dispatch safety,
not native atomicity, engine performance or all child-internal acceptance.
A103 records deferred Ascended recovery continuing after an inner result.

Snapshot `nativeShopVersion` as `native-shop-delivery-2026-11-26-1`. Native purchase/
combination/cooldown/access and unknown native exceptions remain owner pending.

Because normal shop is intentionally vanilla:
- do not custom-clone the entire item ecosystem,
- run compatibility audit after major Dota patches.

Audit:
- all 30 Ascended parent item IDs still exist,
- assumed item behavior changes,
- Aghanim APIs,
- courier assumptions,
- shop purchase flow,
- hero-selection integration,
- TP behavior,
- events/modifier APIs.

Default policy:
normal Dota item follows current Dota; rebalance custom Ascended layer if needed.

## 15. Reference files

When Watcher ZIP and Enfo map arrive:
1. keep them isolated as reference inputs,
2. do not merge their production code/assets,
3. write `docs/reference-analysis/...` reports,
4. inventory concepts only,
5. classify `REFERENCE_ONLY`, `ADAPT_CONCEPT`, `REJECT`,
6. reimplement selected mechanics under this architecture.

## 16. Error handling

Sensitive mutation order:
1. validate all preconditions,
2. reserve/charge if required,
3. perform atomic state change,
4. confirm result,
5. broadcast UI/telemetry.

On error, state must remain coherent.

Structured error context:
- subsystem,
- stable content ID,
- team/player,
- match build/config,
- error code.

Visible error is localized and concise.

## 17. Developer tools

Development-only commands:
- jump to wave,
- set Life,
- spawn creep/Boss,
- set difficulty,
- add Gold/Lumber,
- grant Ascended,
- set hero level,
- trigger build-choice milestone,
- set Spellbringer mana,
- inspect cap/queues,
- dump match state/config hash.

Gate/remove unsafe commands in production.

## 18. Abuse/security

Validate finite positive values and bounds for:
- transfer,
- conversion,
- purchase.

Guard:
- custom-event spam,
- NaN/overflow,
- invalid/stale entity handles,
- repeated votes,
- repeated progression grant,
- arbitrary item IDs.

## 19. UI separation

Panorama consumes authoritative state. Never put real economy/wave/progression truth in UI scripts.

UI surfaces later:
- Life/wave/difficulty,
- Boss bar,
- Spellbringer panel,
- opponent summary,
- Boon vote/history,
- build-choice queue,
- Gold/Lumber,
- Ascended Shop,
- results/progression,
- opening/support message.
