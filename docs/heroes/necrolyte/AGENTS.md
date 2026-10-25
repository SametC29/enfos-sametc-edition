# Necrophos: hero work instructions

Hero ID: `npc_dota_hero_necrolyte`. Proposed Enfos role: Mage.

Read [the shared contract](../AGENTS.md), [technical reference](../../HERO_ABILITY_REFERENCE.md), and [the dossier](ABILITIES.md) before changing this kit.

- Owner-selected first addition in the four-hero expansion. Preserve all existing heroes.
- Native source observation is build 6967 / SourceRevision 11168076, 2026-10-25. Recheck after a patch.
- Implement one coherent hero unit with stable `enfos_necro_*` IDs; do not shadow native names or globally change native Boss abilities.
- Native Q/W/E first; evaluate native R target expansion before replacing its mechanics. Native internal behavior is not proved by KV.
- D is the paid ten-rank Enfos passive with one free starting rank; do not duplicate Sadist's innate regeneration.
- Keep level 50, 49 paid points, ten ranks per slot and all talent slots hidden.
- Shard, Scepter, VFX/SFX, modifier lifecycle, localization and reconnect belong to acceptance. Source/mocks cannot certify engine behavior.
- Owner controls Dota; live testing remains deferred. No launch/restart, remote push or publication is authorized by this dossier.
