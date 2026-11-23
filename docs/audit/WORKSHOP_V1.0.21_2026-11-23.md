# V1.0.21 Workshop publication

The owner explicitly requested live publication on2026-11-23 after being told
that engine acceptance and real-match balance measurements were still pending.
This request authorizes this publication; it does not certify those open gates
or authorize future uploads. No Dota match was launched and no remote Git push
was performed.

## Source and package

- Clean detached release worktree at `c81d36a`, including gameplay source
  `3c1c463` and V1.0.21 publication metadata. Uncommitted Lich work and the local
  debugger configuration were excluded. The packaged Lich E hash is unchanged
  from V1.0.20.
- Roster44 to56: Gyrocopter, Lifestealer, Mars, Kunkka, Death Prophet, Abaddon,
  Magnus, Bloodseeker, Queen of Pain, Disruptor, Spectre and Winter Wyvern.
  Adds the four-language match summary, schema2 local match measurements and
  player-control route/Life handling.
- Full clean `npm run check` passed with zero failed checks, including all
  reporting regressions, wave pressure and12 installed native Boss source audits.
  Resource audit verified303 ability icons and318 literal runtime resources.
  Local logs: `%TEMP%/enfos-v1.0.21-clean-checks.log` and
  `%TEMP%/enfos-v1.0.21-resources.log`.
- Generated assets were copied separately from the local game tree. All38
  Panorama source files matched committed content, allowing only CRLF/LF
  differences; their existing compiled counterparts were current. All ten
  protected map/theme assets matched the committed SHA256 manifest. No map
  geometry was compiled or changed. The Tools-only arena is outside the
  production map list and archive.
- Independent archive reader verified all217 files against staged source,
  lengths and hashes, all ten map dependencies and the versioned PNG preview.
  Six files are new versus V1.0.20: three compiled report UI resources, the match
  reporter, Mars integration and Winter Wyvern D. No archive entries were removed.
- VPK size:25,704,623 bytes. SHA256:
  `d094a55314ed7a363900a097d9547e58b8369e786bc19a38966b86b23bb9e931`.
  Candidate retained under `release/workshop-v1.0.21`.
- Previous package retained under `release/workshop-v1.0.20`, SHA256 verified:
  `95ced3f1fc91ceaddeacfe759f9f05d54efce45f52bbe34e0bab16e10f76c9f4`.
  Restore that exact archive/preview/metadata and upload to the same item if
  rollback is requested; preserve its manifest rather than rebuilding it from
  current gameplay source.
- Four-language patch notes: `workshop/CHANGELOG_V1.0.21.md` and the saved
  publication changenote. Actual native aliases, creature filters, ten-rank HUD,
  VFX/SFX/reconnect and measured numerical balance acceptance remain pending.

## Upload accepted; delivery pending

The existing desktop Steam UGC helper first passed its read-only connection
probe, then verified the staged package again before updating the same item
`3809160125`. Result: `Content update SUCCESS`, public requested=True,
legal agreement action=False. No credentials were read. Upload log is retained
locally at `%TEMP%/enfos-v1.0.21-upload.log`.

Official GetPublishedFileDetails returned result1, title V1.0.21, visibility0,
banned0, consumer_app_id570, Custom Game tag, content handle
`5736653909595447425` and content size25,704,811 bytes. Remote update timestamp
1795459664 is2026-11-23 21:47:44 Europe/Istanbul. This proves Steam accepted the
new public item metadata; it does not prove subscribers receive the new archive.

The MCP anonymous downloader returned V1.0.20. A second independent check used
a newly created SteamCMD directory containing only the bootstrap executable,
with no account/configuration/workshop cache copied. Anonymous validated download
completed successfully at21:49:07 Istanbul but returned the V1.0.20 archive,
24,893,836 bytes, SHA256
`95ced3f1fc91ceaddeacfe759f9f05d54efce45f52bbe34e0bab16e10f76c9f4`.
Its publish_data title is V1.0.20 and installed manifest is
`2126553590078047224`. This also independently verifies V1.0.20 delivery.
The new public community page still displayed V1.0.20 at the same inspection;
its generic banned/incompatible notices were hidden, not actual warnings.
A second validated download in this independent client completed with exit0
and again returned the same V1.0.20 hash. Its separate log is
`release/verify-v1.0.21/recheck.log`; no second content upload was attempted.

Verification artifacts are retained at `release/verify-v1.0.21`, including
`logs/console_log.txt`, `logs/workshop_log.txt` and the downloaded archive.
Do not infer the reason for Steam's old downloadable revision or repeatedly
re-upload to force delivery. V1.0.21 is uploaded and accepted; delivery to
subscribers and actual gameplay remain unverified.

Workshop: https://steamcommunity.com/sharedfiles/filedetails/?id=3809160125
