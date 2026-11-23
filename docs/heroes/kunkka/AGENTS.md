# Kunkka hero instructions

Hero `npc_dota_hero_kunkka`, Enfos Fighter. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Keep native delayed Torrent, attack/autocast Tidebringer, X/Return, directional
  Ghostship, fleet/cannons and Rum delayed damage. No replacement AoE nukes.
- X may add BASIC to its target metadata. Actual native target filtering and
  Return alias linkage require owner Dota evidence before acceptance.
- Rum's automatic trigger is heroes/buildings/Roshan, not ordinary wave units.
  Preserve that limitation and the Ghostship buff path. Do not invent native
  modifier names, fabricate damage events or silently replace deferred damage.
- Five ten-rank slots and separate initial free D rank. Replace Rum hero-level
  scaling with paid-rank curves. Keep all talent slots hidden.
- Native Tidal Wave is a consumed-Shard auxiliary, not a paid sixth skill.
  Return visibility is engine-owned. Do not restore obsolete Torrent Storm.
- Record actual rank/linkage, Break/death, Boss, VFX/SFX, cold precache and
  reconnect evidence independently of source and mock tests.
