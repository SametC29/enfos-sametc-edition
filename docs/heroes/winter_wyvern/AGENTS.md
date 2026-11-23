# Winter Wyvern hero instructions

Hero `npc_dota_hero_winter_wyvern`, Enfos Support. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Keep four native spells: flight/current-health burn, primary-unaffected
  Splinter Blast, physical-blocking healing cocoon and forced-allied-attack curse.
- Current Scepter belongs to Arctic Burn toggle. Shard belongs to Cold Embrace
  cooldown/emerging damage buff. Do not restore old shard Splinter Blast.
- Native Edda grants a consumable that raises a basic skill's maximum rank.
  That violates the owner's ten-total-rank rule. REPLACE only D with original
  match-local base-intellect percentage knowledge,2..25% in ten ranks, no item
  or extra skill ranks. Do not modify global native Edda/shop items.
- GetBaseIntellect is SERVER ONLY. Server computes/cache bonus and transmits it;
  client stat getters read cached data. Never query total Intellect recursively.
- One intrinsic modifier/0.5s local refresh, no global scan; handle paid ranks,
  base-intellect changes, death, removal and client safety without duplicates.
- Preserve non-purgable knowledge through Break/death, reject extra illusion
  instances and do not grant unassigned Scholar/Blueheart/Dragon Sight innates.
- Five ten-rank slots/free D/49 paid points/hidden talents. Native resource,
  upgrade, control, actual stats/illusion behavior and VFX/SFX require owner Dota.
