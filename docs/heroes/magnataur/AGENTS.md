# Magnus hero instructions

Hero `npc_dota_hero_magnataur`, Enfos Tank. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Preserve native Universal identity, wave projectile, melee cleave support,
  Skewer movement, Reverse Polarity and Solid Core. No copied pull/stun logic.
- Native Skewer targets HERO. Add BASIC metadata only as the minimal PvE change;
  C++ drag filtering and motion-controller priority remain owner test gates.
- Current Scepter grants native Horn Toss. Shard upgrades Skewer range/terrain
  damage. Do not grant unassigned Greater Shockwave or Strength of Joelrak.
- Five ten-rank slots and separate free initial D rank. Replace Solid Core
  hero-level slow-resistance scaling with explicit paid-rank values.
- Keep Empower's native always-on self buff and30% larger self multiplier,
  including native ranged-cleave restrictions. Do not add a second self buff.
- Respect native roots, interrupts, immunity, displacement and cleanup. Do not
  invent Boss-specific permanent control or manual native helper casts.
- Resource existence/mocks do not certify ranks, links, targeting or VFX/SFX.
