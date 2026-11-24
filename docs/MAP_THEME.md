# Map Theme Build & Material Transformation

This document describes the automated map theme pipeline for Enfos Team Survival — SametC Edition.

## Purpose & Strategy

Following user direction, the map layout, navigation hulls, and walkable elevations of authentic Enfos Survival (Workshop ID `3591082091`) are preserved. To avoid decompiler incompatibilities (`VCS file version 71`) and reduce the risk of altering ramps or cliffs, the geometry VPK stays byte-identical while visual materials, road blends, and tree foliage use the **Autumn Forest & Stone Paths** theme. Hash checks establish that preservation; pathing, navigation and resource behavior still require engine verification.

## Architecture

1. **Configuration**: `content/map-theme.json`
   - Version2 pins the approved geometry SHA256 and supplies seven native particle
     aliases for missing legacy map paths. Their roles and provenance are in
     `docs/reference-analysis/MAP_PARTICLE_COMPATIBILITY_2026-11-24.md`.
   - Defines target materials and color tints:
     - Mines/destruction roads mapped to `mod_radiant_autumn_path_000.vmat_c`.
     - Jungle blends mapped to `mod_radiant_autumn_000.vmat_c`.
     - Dire rockwalls mapped to `rockwalls_radiant_fall.vmat_c`.
     - Ground overlays mapped to `leaves_fall000.vmat_c`.
     - Tree leaves tinted with warm autumn golden vector `[1.8, 0.65, 0.12]`.
2. **Material Patcher**: `tools/lib/material-tint.mjs`
   - Modifies the `g_vColorTint` vector directly inside Valve's NTRO material `DATA` block without re-encoding, preserving normal maps, alpha channels, UVs, and wind animation flags.
3. **Build Tool**: `tools/build_map_theme.mjs`
   - Reads the reference VPK from Steam workshop content.
   - Extracts base map geometry only as `maps/enfos.vpk`. The duplicate
     `enfos_sametc.vpk` was removed on 2026-09-27; the addon remains `enfos_sametc`.
   - Copies overview assets, applies autumn materials/color tints and creates the
     configured native particle aliases. Reference geometry drift aborts before
     writes; no placeholder map compilation occurs.
   - Writes atomic manifest to `game/map-theme-build.json`.

## Usage

```powershell
node tools/build_map_theme.mjs
node tools/build_map_theme.mjs --check
node tools/check_map.mjs
```

All generated assets are placed under `game/` and verified with `node tools/checks.mjs`.
The read-only builder check returns0 for no drift or1 with a JSON change list.
Missing/invalid sources fail before output writes. Integrity requires the current
config hash, all17 expected outputs exactly once, approved geometry and output
hashes. The release assembler includes `particles/`; generating dependencies is
separate from publishing. Native alias loading, visual fidelity and performance
still require owner Dota acceptance.
