# Queen of Pain hero instructions

Hero `npc_dota_hero_queenofpain`, Enfos Mage. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Keep native dagger projectile/poison, rooted/overshoot Blink, Scream projectile
  behavior, directional pure Sonic Wave and proximity-dependent Succubus.
- Current native Scream reflects25% of damage dealt to real heroes nonlethally.
  Preserve this cost, its illusion/reflection exclusions and no-lifesteal rule.
- Current active innate is Succubus. Do not grant unassigned Masochist or Bondage.
- Scepter belongs to Shadow Strike AoE and hero-only expiry/reapply screams;
  Shard belongs to Blink origin/destination damage/silence. No fake creep scream.
- Five ten-rank slots/free D/hidden talents. D tunes near/far native spell
  lifesteal with paid ranks and retains pure-damage support and Break.
- The Succubus spell icon is absent in build6989. Use verified native
  `leoric_lifesteal_aura` for the visible paid passive and keep UI acceptance open.
- Do not add copied projectiles, lifesteal/reflection listeners or guessed
  exact-name providers. Native links/ranks, item lifecycle and VFX/SFX need Dota.
