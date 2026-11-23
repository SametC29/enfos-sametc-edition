# Lifestealer hero instructions

Hero ID `npc_dota_hero_life_stealer`, Enfos Carry. Read the
[shared contract](../AGENTS.md), [dossier](ABILITIES.md) and
[technical reference](../../HERO_ABILITY_REFERENCE.md) before skill changes.

- Preserve Rage, Open Wounds, Feast, Infest and Ghoul Frenzy identity.
- Maintain five ten-rank slots, an independent free first D rank and hidden
  talents. Replace Ghoul Frenzy's native hero-level increments with paid ranks.
- Keep Infest's native CUSTOM target filtering and Consume helper. Verify native
  alias/helper and Shard Open Wounds lookups before adding duplicate providers.
- Preserve owner control of a converted host. Wave routing and Life handling
  must follow current ownership. Keep wave bookkeeping and rewards idempotent.
- Feast health growth is match-only. Verify Boss percentage damage, host
  consumption, upgrades, death/reconnect, resources and actual VConsole in Dota.
