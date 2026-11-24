# Map compatibility NPC intent and provenance — 2026-11-24

Scope: the four unresolved NPC IDs in the approved compiled Survival map.
This repair adds no new map placement, wood economy, shop ability or hero kit.

## Reference-only investigation

Workshop3591082091, local `3591082091.vpk`,
`scripts/npc/npc_units_custom.txt`, SHA256
`e2b2b48b8f3ec2f390f431dd40dac1fd67bc1b271600b88a4535dfaa0c487bb4`.
License/permission for these gameplay definitions is unestablished:
**REFERENCE_ONLY**, no source definitions/passive code imported. The existing
owner map-geometry exception does not imply permission for custom code/assets.

The reference identifies the two `npc_tree_shop_keeper*` IDs as stationary
merchant scenery and `npc_tp_radiant`/`npc_tp_dire` as hidden building TP targets.
Its custom passive IDs are not present in Enfos and are not added. This evidence
establishes intent, not a ready-to-copy implementation or engine certification.

## Independently authored native compatibility

KEEP: exact map IDs, team assignment/positions, merchant versus hidden-TP roles.
REPLACE: missing reference passives with native `npc_dota_building` fixtures.
No bespoke ability/modifier or service. Native generic buildings avoid new attack,
Tome/stat, bounty, inventory or progression mechanics; explicit no-attack/no-move,
zero bounty/mana/vision and no authored abilities keep the fixtures noncombat.
Health1 is a noncombat placeholder, not a balance curve; actual invulnerability
must be checked in Dota. Merchants are neutral; TP anchors belong to their map
team. Only normal native building-target TP behavior is intended.

Three model identifiers are independently verified in installed Valve6993:

- `models/props_structures/secretshop_radiant001.vmdl`
- `models/props_structures/secretshop_radiant003.vmdl`
- `models/development/invisiblebox.vmdl`

These are Valve dependencies, not imported custom models. Installed `item_tpscroll`
targets friendly buildings with its invulnerable-target flag. Installed MCP
documents the building class `SetInvulnCount` API; no guessed `invulnerable`
ability is added (native ability KV lookup found no such entry). The
[ModDota unit reference](https://moddota.com/units/unit-keyvalues) documents native
generic-building semantics; it is corroborating documentation, not proof of
current engine state. Source IDs133/134 are already placed as buildings in the
approved map; no replacement tower/fort AI or native objective is introduced.

Names are authored in EN/TR/RU/zh-CN. All87 preexisting unit definitions and all
preexisting translations remain semantically unchanged. No reference gameplay
numbers are imported. Full KV reload and owner VConsole/visual/TP acceptance
remain pending; see whole-code audit A016.
