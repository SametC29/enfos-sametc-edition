# Death Prophet hero instructions

Hero `npc_dota_hero_death_prophet`, Enfos Mage. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Preserve native Universal attributes. Enfos role does not require INT identity.
- Installed build6989 Witchcraft creates an attack spirit and grants movement
  speed. Older cooldown-reduction guides are stale. Do not restore removed CDR.
- Five ten-rank slots; D has its own free initial rank. Replace native hero-level
  Witchcraft scaling with paid-rank values. Keep hidden talent slots disabled.
- Current Shard belongs to Crypt Swarm charges/slow, Scepter to Spirit Siphon.
  Preserve hero-only attack-speed theft and native additional max-health drain.
- Retain the native finite spirit counts/lifetimes and no kill-based duration
  extension. Do not add copied spirits, damage listeners or automatic summons.
- Keep unassigned legacy innate/facet definitions out of the hero slots.
- Native aliases, rank refresh, engine resources, Bosses, item lifecycle and
  cleanup are owner Dota acceptance gates, never inferred from tests.
