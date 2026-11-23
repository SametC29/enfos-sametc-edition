# Abaddon hero instructions

Hero `npc_dota_hero_abaddon`, Enfos Support. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Preserve native Universal attributes, ally heal/enemy damage, strong dispels,
  all-damage barrier, native curse, Borrowed Time and health-restoration reduction.
- Build6989 Scepter belongs to Mist Coil, Shard to Aphotic Shield. Do not restore
  obsolete automatic Scepter coils or give Scepter to Borrowed Time.
- Native Curse of Avernus is already an attack-applied slow/DoT/attack-speed
  effect. Do not recreate the obsolete four-hit silence mechanic.
- Five ten-rank slots, separate initial free D rank, hidden talents. Replace
  Withering Mist hero-level scaling with paid rank tuning, preserving item-damage
  exclusion and strength varying with target health.
- Keep native self-cost/barrier interactions, nonlethal Coil cost, auto-ultimate
  threshold400 and Break behavior. Source metadata does not certify C++ aliases.
- No additional Lua damage, shield or reflection listeners. Verify actual
  native resources, deaths/recasts/reconnect, Bosses and item state in owner Dota.
