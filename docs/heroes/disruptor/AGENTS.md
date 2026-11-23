# Disruptor hero instructions

Hero `npc_dota_hero_disruptor`, Enfos Support. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Preserve native periodic lightning, historical Glimpse, kinetic barriers,
  ramping silence storm and damage-triggered Electromagnetic Repulsion.
- Glimpse may add BASIC metadata; native non-hero history/return filtering must
  be proved in owner Dota. Do not implement guessed history trackers.
- Current Shard belongs to Kinetic Field/Fence and Repulsion contact effects.
  Do not restore the old ground-target Thunder Strike Shard from stale text.
- Native Fence is a one-rank consumed-Shard auxiliary, with vector targeting.
  Keep its native finite lifetime, touch gate and field coupling.
- Five ten-rank slots/free D/hidden talents. D uses paid INT-damage coefficients,
  retaining native250 damage threshold,400 radius,5s cooldown and7s reset.
- Scepter mutes items inside Static Storm. No generic Support/ultimate bonuses,
  duplicate Repulsion triggers or native exact-name providers without evidence.
- Ranks, Glimpse history, barrier pathing, native Q/E/D/Fence links, dense-wave
  performance, VFX/SFX, cleanup and reconnect require actual owner Dota tests.
