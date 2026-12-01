# V1.0.22 Workshop publication

The owner requested publication on 2026-11-30 and renewed the request on
2026-12-01. This authorizes this upload despite the previously documented
pending owner gameplay acceptance; it does not certify gameplay or authorize
future uploads. No Dota match was launched or controlled.

## Source and validation

Clean isolated source checkpoint: `eb606d2`, audit through A116. Uncommitted
Lich Lua/KV/dossiers, debugger configuration and unfinished A117 tests/docs
were excluded. All 11 current working-file hashes remained unchanged.

The update repairs wave/Boss/reward and initialization ownership, match setup,
Boon and Spellbringer delivery, reconnect rewards, native Gold/Tome/Ascended
settlement, Aghanim tracking and Jakiro funded attack/presentation lifetimes.
Owner-approved bonus Lumber is usable only for Ascended purchases. Keeps 56
heroes, match-only level 50, five 10-rank abilities and 60 authored waves.

Clean `npm run check` completed with exit 0, zero failed checks and all 204
Node test files invoked, including 48 normal-wave pressure checks and 12 installed
native Boss preparation/toggle mocks. Installed-resource audit passed 303 icons
and 318 literal resource paths. These are source/mock checks, not engine proof.
Logs: `%TEMP%/enfos-v1.0.22-clean-checks-final-2026-12-01.log` and
`%TEMP%/enfos-v1.0.22-resources.log`. An interrupted Nov 30 run was not
counted as a completed check.

All 76 Panorama source records matched the checkpoint/current source, modulo
line endings. Original source timestamps were restored only after comparison.
Valve compiler checks for all 38 inputs completed with zero failures and all 38
skipped as current. No map geometry was compiled. All 17 protected map/theme
outputs matched the committed manifest. Generated assets were copied separately
from the main workspace; production excludes the Tools-only arena.

Independent VPK verification passed 229 archived files and the versioned PNG.
Package size: 25,952,698 bytes; SHA256:
`b1465330169925668e9d94e283e4112bbd82a281948028a802dd55dde84e2acf`.
Compared with V1.0.21: 12 new entries, 50 changed entries, 0 removals.
Retained package: `release/workshop-v1.0.22`; clean upload/verification
worktree: `%TEMP%/enfos-release-v1.0.22`. Main dirty workspace is not
a release candidate. Prior V1.0.21 remains at `release/workshop-v1.0.21`,
SHA256 `d094a55314ed7a363900a097d9547e58b8369e786bc19a38966b86b23bb9e931`.
Rollback requires a new owner request and the retained exact prior package.

## Upload accepted; subscriber delivery pending

Read-only Steam probe passed. The existing helper reverified the package and
uploaded once to item 3809160125. Result: Content update SUCCESS, public requested
True, legal agreement action False. No credentials were read. Upload log:
`%TEMP%/enfos-v1.0.22-upload-2026-12-01.log`.

Official GetPublishedFileDetails: result 1, title V1.0.22, visibility 0, banned 0,
consumer_app_id 570, Custom Game tag, content handle 1867230972325113281,
content size 25,952,886 bytes. Update timestamp 1796151794 is 2026-12-01
22:03:14 Europe/Istanbul. This proves acceptance of public metadata/upload.

The connected downloader returned V1.0.21. A fresh independent SteamCMD
directory containing only the bootstrap executable then anonymously validated
the download with exit 0; a second validated check also completed with exit 0.
Both returned V1.0.21, 25,704,623 VPK bytes, SHA256
`d094a55314ed7a363900a097d9547e58b8369e786bc19a38966b86b23bb9e931`.
The inspected public community HTML also displayed V1.0.21. Its generic banned
and incompatible notices were hidden, not active warnings.

Do not claim V1.0.22 reached subscribers, infer a cause/ETA, or repeat uploads
to force propagation. Evidence and downloads: `release/verify-v1.0.22`;
filtered metadata and hashes: `release/workshop-v1.0.22/publication-evidence.json`.
Native gameplay, VFX/SFX, reconnect, engine ownership/error behavior and measured
balance acceptance remain pending. The whole-code audit is not complete.

Workshop: https://steamcommunity.com/sharedfiles/filedetails/?id=3809160125
