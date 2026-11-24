# Map particle compatibility and native-source selection — 2026-11-24

The approved compiled map requests seven absent custom particle paths at nine
static placements. Its map/entity snapshot hashes are recorded in the whole-code
audit A015. This repair supplies native Valve counterparts through the existing
theme dependency builder. Existing geometry stays byte-identical; custom-game
particle definitions are not imported.

## Reference-only role investigation

Workshop3591082091's seven compiled resources were decoded with Source2Viewer-CLI
19.2 into an owned temporary research directory. None matched current Valve
particle bytes by CRC plus SHA256. Permission for those custom resources is
unestablished: **REFERENCE_ONLY**. No original binaries, decoded definitions,
custom children, renderers or authoring values are copied into the addon.

The decoded references identify two complete Underlord portal roots, two spiral
components, one distortion ring, one electrical component and a healing marker.
Several custom roots point to further absent custom children. Copying just the
seven originals would neither close their graph nor satisfy asset provenance.

## Current Valve counterparts

Full paths, per-file bytes/hashes and the inspected graph are recorded in
[native compatibility evidence](../audit/MAP_PARTICLE_COMPATIBILITY_2026-11-24.json)
and configured in `content/map-theme.json`.

| Missing map name | Native role selected |
| --- | --- |
| `healing_aura_dire_main` | World Fountain of Life ambient ground rings |
| `underlord_portal_custom3` | Underlord Immortal portal root |
| `underlord_portal_custom` | Underlord Immortal crimson portal root |
| `underlord_customql` | Underlord Immortal outer swirl |
| `underlord_customu` | Underlord Immortal warp/distortion |
| `underlord_customt` | Underlord Immortal outer swirl |
| `underlord_customy` | Underlord Immortal electrical component |

These choices preserve distinct component roles instead of stacking seven full
portal effects. Native outer-swirl, warp and electrical systems are continuous,
bounded4/8/8-particle components. The selected world fountain ring is continuous,
world-aligned and bounded24; it does not require a unit skeleton. One-shot portal
rings, unit-bone healing effects and CP1/CP2-driven XP-fountain effects were
rejected for static world placements. Healing rates/radii are unchanged; the
marker is scenery, not a new gameplay aura or a claim of exact radius display.

Current installed Valve6993 binaries and29 reachable particle definitions were
inspected. Their particle children and direct compiled resource references
resolve in the installed native archive. Explicit control-point indices found
are0; no sound-emitting operator class was found. Those are source observations,
not proof of rendering, all implicit CP defaults, sound or frame-time acceptance.
Shader/material/model transitive dependencies still need broader review.

The existing map already places three instances of the native non-crimson portal
root. No ability/modifier, hero resource contract, extra Lua particle index or
recurring scanner is added. Existing map entities own the ambient effect lifetime.
The copies at legacy names are byte-identical to the selected current Valve
binaries. Their native child paths remain intact. Native appearance replaces
unsupported custom variants; exact reference-art parity is not claimed.

## Build and delivery boundary

The existing builder validates all sources/targets before writes, pins the
approved geometry SHA256, records all17 dependencies and supports read-only
`--check`. All10 previous map/theme files remain byte-identical. Compiled aliases
are generated local dependencies, covered by the tracked manifest/configuration.
Release assembly now includes `particles/`; its former folder filter silently
excluded them despite allowing the `.vpcf_c` extension.

Local fixture tests exercise generation, read-only checks, missing/invalid late
inputs, geometry replacement rejection, stale/omitted manifest entries and
archive inclusion with exact particle bytes. They do not upload anything or
modify the owner's real release staging directory. No Workshop/live publication
or remote push is performed. Fully restart and verify the nine placements,
native alias loading/children, shape/colour/height, loop lifetime, clutter, sound,
VConsole and dense-wave performance in owner Dota before engine acceptance.
