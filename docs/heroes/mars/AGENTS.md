# Mars hero instructions

Hero ID `npc_dota_hero_mars`, Enfos Tank. Read the
[shared contract](../AGENTS.md), [dossier](ABILITIES.md) and
[technical reference](../../HERO_ABILITY_REFERENCE.md) before implementation.

- Preserve installed point-target Bulwark and the native Spear/Rebuke/Arena.
- Use five ten-rank slots, a separate free passive first rank and hidden talents.
- Native Dauntless is percentage regeneration against enemy heroes. Preserve
  that path and convert only the missing wave-creep contribution, with a bounded
  local count. Do not substitute flat healing or percent-max-health regeneration.
- The VPK has no `mars_dauntless` spell icon. Use the verified native shield icon
  for the independent Enfos passive and document its UI acceptance.
- Current Scepter belongs to Arena and Shard to Spear. Empty legacy Bulwark
  soldier fields and its old tooltip do not establish a current soldier upgrade.
- Record actual Dota/VConsole, VFX/SFX, Boss and lifecycle acceptance separately.
