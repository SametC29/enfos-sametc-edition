# Match summary and balance evidence

Owner requested the match summary and match-data balance work before the next
four-hero expansion. The starting source roster was44. This record covers the
first two features and the subsequent four-hero source expansion:
[Gyrocopter](../heroes/gyrocopter/ABILITIES.md),
[Lifestealer](../heroes/life_stealer/ABILITIES.md),
[Mars](../heroes/mars/ABILITIES.md) and
[Kunkka](../heroes/kunkka/ABILITIES.md). The roster now contains48 source-integrated
heroes. Their actual engine acceptance remains pending.

## Source and research

The existing scoreboard owns player damage, kills and Gold. WaveManager owns
scheduled spawning, team/wave/lane metadata and death removal. LifeCore owns
actual Life deductions and terminal elimination. AscendedShop owns successful
upgrade transactions. None supplied a final wave/lane history or first-upgrade
time. The new `stats/match_report.lua` shares those existing event boundaries.

Installed Dota Workshop ClientVersion 6989. The MCP Lua API confirms
`CDOTAGameRules:GetGameTime` excludes pauses. Its API search exposes
`SetGameWinner`, without a winner getter. Winner information therefore comes
from LifeCore's authoritative outcome before the native winner call. External
post-game transitions have an explicit generic ended outcome.

The bundled `panorama/hud-ux-patterns` guide documents latched net tables,
initial reads and subscriptions for reconnect. Reference-only inspection of
Dota Run Old (Workshop 311707837), `scripts/vscripts/lib/statcollection.lua`,
identified its single-submission guard and post-game lifecycle. Its HTTP,
profile fields and code were not imported. The official Custom Nettables and
Panorama API pages were attempted on November 23, returning timeout/403.
Compiler and runtime evidence remain distinct.

## Implemented behavior

- Bounded aggregates for two teams and 60 scheduled waves. Each wave retains
  planned/delivered/killed/leaked/removed/living counts, participant count,
  actual Life loss and its source lane, timing and Boss identity.
- A delayed leak belongs to its originating wave. Overkill records only actual
  deducted Life. The terminal leak is counted before elimination finalizes.
- Boss kill time begins at successful Boss registration, excluding resource
  warmup. Escaped and surviving Bosses have explicit unfinished states.
- Resolution requires the last spawn batch and zero living tracked units.
  Wave 60 deadline survivors remain recorded through late kills/leaks.
- First Ascended time is team-scoped and starts at the first scheduled wave.
  It records only committed upgrades, including consumed Blessing. Later
  purchases preserve the first timestamp. Failed transactions do not call it.
- Final results use individually keyed net-table wave rows, two team summaries
  and a readiness marker. The EN/TR/RU/zh-CN HUD shows both teams, wave/lane
  losses, Boss times and first Ascended time. It can close and reopen and
  rebuilds from the current server values after UI recreation.
- The reporter emits percent-escaped, schema-2 `ENFOS_METRIC` console lines.
  Final team summaries include the exact sorted `wave_ids` manifest, including
  an empty manifest for a team without wave rows.
  Optional reporting errors stop reporting and log the failure while gameplay
  continues. It adds no periodic scans or unit-handle collections.

`tools/match_balance_report.mjs` reads voluntarily saved console logs. Invoke
`node tools/match_balance_report.mjs <console-log> [<console-log> ...]`.
It separates complete captures by full scalar balance snapshot, starting team
sizes and team size. Wave samples also retain their participant count. It
reports Life pressure, Boss kill medians, Boss escapes, incomplete spawning,
unresolved units and the first Ascended median with its sample count. Missing
purchases remain missing. Duplicate capture files are removed, and partial,
malformed or unsupported reports do not become balance samples. Schema1 lacks
the wave-row completeness manifest and is deliberately unsupported by the
current analyzer; generate fresh schema2 captures rather than inferring missing
history. Sparse histories remain supported without assuming every team joined
at wave1 or participated continuously.

## Verification

- Nine focused tests cover server accounting, terminal overkill/leak ordering,
  duplicate notifications, actual wave batch/final
  deadline entry points, reporting transport failure, UI recreation and close,
  cohort separation, malformed/partial inputs and missing whole wave lines.
- One test feeds the actual Lua reporter's 60-wave/12-Boss synthetic output
  directly to the analyzer. Synthetic results are test fixtures.
- Source 2 resource compiler accepted the new XML/JS/CSS and the complete HUD
  manifest with zero failed resources. It emitted a generic
  `Leaked KeyValues blocks: 164` shutdown diagnostic. No game was launched.
- Full `npm run check` passed with zero failed checks after the final source
  changes, including the reporting/analysis regressions.
- The existing local `game/dota/console.log`, last modified October 2, contains
  zero completed schema-1 matches. Data-driven numerical tuning is pending
  fresh local playtests.

## Owner runtime acceptance pending

1. Start a fresh normal `enfos` match with this source. Check the report after
   elimination, close/reopen, and client UI recreation/reconnect. Verify actual
   Panorama placement and input at common resolutions, including the native
   post-game screen. Check all four locales and the VConsole.
2. Leave a wave-one creep alive into wave two and leak it from each lane. Verify
   the original wave, lane and actual Life subtraction. Test a lethal Boss leak
   with fewer than five Life remaining.
3. Kill and leak Bosses after resource preparation. Compare observed combat
   time to the summary. Complete wave 60 before and after its deadline, keeping
   a previous-wave hostile alive until the final removal.
4. Buy an Ascended item, fail an upgrade, buy a second item, and consume
   Blessing. Check the first successful acquisition time and single charges.
5. Save console output for solo and multiplayer matches at the same difficulty.
   Analyze cohorts and use repeated observed pressure to justify balance edits.

SOURCE_REVIEW implemented. AUTOMATED_VALIDATION passed.
OWNER_RUNTIME pending. Numerical retuning and four-hero engine acceptance remain
open. Source integration of all four additions is implemented.

## Completion audit and missing-wave capture repair

Follow-up audit after the56-hero expansion re-read the reporter, analyzer,
production hooks and focused tests. No Dota/VConsole process was running. The
available console log remained dated October2, with no new `ENFOS_METRIC`
captures. Owner runtime testing is still explicitly deferred.

The audit reproduced one source defect: removing the complete wave5 console
line from actual Lua-generated60-wave fixture output still yielded one
`complete_matches` sample, despite only59 rows arriving. `match_end` plus both
team summaries proved finalization but did not prove all emitted lines arrived.
Existing duplicate/number/unit-accounting checks could not detect whole-line
loss. Before-repair regression failed at expected0/actual1; log:
`%TEMP%/enfos-metrics-missing-wave-before.txt`.

Schema2 now carries each team's exact wave manifest in its final summary.
The analyzer compares it against received row identities before admitting any
cohort sample. Missing/incorrect/duplicate/out-of-range manifests, missing whole
wave lines and legacy schema1 captures are excluded. Actual Lua tests cover
60 rows, an empty team and sparse1/2/5 history; the analyzer also accepts a valid
wave5-only history. No continuous-participation assumption, gameplay values,
new engine API, asset or visible text was added. Existing server accounting,
reconnect UI and player-control tests remain applicable. All10 focused reporting,
analysis and player-control tests pass; local evidence:
`%TEMP%/enfos-metrics-wave-manifest-focused.txt`. The existing
[Node test runner](https://nodejs.org/api/test.html) is used for independent
before/after assertions; no third-party implementation was imported.

Final full `npm run check` passed with exit0 and zero failed checks after this
repair, including wave pressure and all12 native Boss source audits; log:
`%TEMP%/enfos-metrics-wave-manifest-full.txt`. Running the current analyzer on
the installed October2 console log returned schema_version2,
complete_matches0, partial_matches0, no issues and no cohorts. That is absence
of fresh evidence, not a successful match or a balance recommendation.

| Goal requirement | Current authoritative source evidence | Remaining proof |
| --- | --- | --- |
| Match result, reached wave, wave/lane Life loss and Boss combat time | `stats/match_report.lua`, WaveManager/LifeCore hooks; focused actual-Lua fixtures | Owner normal-match measurements and rendered UI |
| Match-local server authority, duplicate protection and reconnect | Bounded reporter state, unit guards, individually keyed net tables and initial HUD reads; Lua/JS fixtures | Actual engine event ordering and reconnect |
| EN/TR/RU/zh-CN report | Four locale sources, mirrored HUD files and source compilation record | In-game text/layout/input at common resolutions |
| Versioned local measurement and offline analysis | Schema2 console reporter, exact wave manifests, config/team cohorts and `tools/match_balance_report.mjs` | Fresh complete real-match captures |
| Evidence-supported wave/item tuning | Analyzer exposes wave pressure, Boss medians and first Ascended timing; existing numerical seeds preserved | Real repeated solo/team observations before changing numbers |
| 60 waves, Boss-only fifth waves and match-only level50 | Existing validators and wave-pressure/native Boss audits; no numerical or progression edits in this repair | Actual match acceptance |
| Roster expansion and each hero's ten-rank/upgrades/resources/locales | Original44-to48 source work below; subsequent48-to56 source work and exact-commit clean verification in linked expansion audit | Owner native ability/alias/filter/rank/VFX/SFX acceptance |
| Preserve contributor work and publication boundary | Only reporter/analyzer/tests/audit records changed by this repair; Lich work excluded | No publication request; no runtime acceptance inferred |

The [eight-hero expansion audit](EIGHT_MORE_HEROES_GOAL_2026-11-23.md) supersedes
the historical48 count below: current source roster56. The overall goal remains
unproven until the owner runtime and real-match evidence gates are met.

## Four-hero expansion, source integration implemented

The initial role inventory was Tank9/Fighter9/Carry8/Mage9/Support9. The suggested
Lifestealer/Carry, Gyrocopter/Carry, Mars/Tank and Kunkka/Fighter would produce
10/10/10/9/9. These names were presented as an optional owner preference and
received no reply. They are the subsequent working selection, subject to owner
steering. At discovery all four were absent from the enabled roster.

Their installed build6989 sources were read directly from
`scripts/npc/heroes/npc_dota_hero_<id>.txt` in `pak01_dir.vpk` on November23.
Discovery supplied identifier/dependency evidence before each hero's separate
classification and implementation unit.

Gyrocopter and Lifestealer are source-integrated as heroes45 and46. Mars is
source-integrated as hero47, with five native aliases, bounded wave-creep
Dauntless amplification, four-language presentation and native upgrade ownership.
Its three focused tests and the full suite pass with zero failed checks. Existing
native-upgrade regressions also pass.
Kunkka is now source-integrated as hero48, with the native Return and consumed-
Shard Tidal Wave auxiliaries, current Scepter fleet/cannons and four-language
presentation. X adds BASIC targeting metadata. Actual native filter and alias
links remain owner pending. Rum retains its native hero/building/Roshan trigger
and Ghostship path; ordinary wave attacks do not trigger it. No copied delayed-
damage or teleport implementation was added. Its three focused tests and the
combined104 content/expansion regressions pass.

The final `npm run check` on the48-hero source passes with zero failed checks,
including Lua mocks, rank gates, selection/localization, expansion lifecycle,
the wave-pressure audit and all12 installed native Boss-kit source audits.
The initial full run caught missing Kunkka native-helper reference validation;
exact hero/slot/source checks fixed that omission before the final run. No Dota
process was running, and the available console log was still dated October2.
There are no new engine or real match measurements to certify.

Final source roles:10 Tank,10 Fighter,10 Carry,9 Mage and9 Support. All240 primary
slots expose ten ranks and the shared match-only/free-passive progression gates.
These are source milestones. Actual Dota/VConsole acceptance remains pending
for the new heroes, as does measured numerical tuning from fresh match logs.

The following table preserves initial discovery leads. Current source decisions
and remaining runtime gates are in the linked hero dossiers.

| Candidate | Verified native entry points | Initial follow-up leads |
| --- | --- | --- |
| `life_stealer` | Rage, Open Wounds, Feast, Infest, Ghoul Frenzy. Infest declares CUSTOM target type/team and has Consume/Control helpers. | Exact host validity, Boss interaction, helper swaps, percentage damage and match-local Feast health growth. Ghoul Frenzy is a hidden native innate with hero-level scaling. |
| `gyrocopter` | Rocket Barrage, Homing Missile, Flak Cannon, Call Down, Afterburner. Flak declares the Scepter Side Gunner helper. | Ten-rank Afterburner conversion, missile Shard lookup, Side Gunner ownership and additional Lock On/native innate dependencies. Installed Call Down declares three strikes. |
| `mars` | Spear, God's Rebuke, Bulwark, Arena of Blood, Dauntless. | Installed Bulwark is POINT-targeted. Preserve that current behavior. Examine innate qualification/scaling, additional Immovable innate, Arena/Spear links and Boss control before classification. |
| `kunkka` | Torrent, Tidebringer, X Marks the Spot, Ghostship, Admiral's Rum. Return and Shard Tidal Wave are separate native definitions. | X declares HERO-only targeting. Establish the minimal PvE change and Return linkage. Check native Scepter fleet and Rum's hero-level scaling. |
