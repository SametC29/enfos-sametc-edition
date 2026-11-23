# Bloodseeker hero instructions

Hero `npc_dota_hero_bloodseeker`, Enfos Fighter. Read the [shared contract](../AGENTS.md),
[dossier](ABILITIES.md) and [technical reference](../../HERO_ABILITY_REFERENCE.md).

- Preserve native self Bloodrage, delayed Blood Rite, hero-only Thirst, native
  movement-based Rupture and kill-based Sanguivore. No copied damage/heal loops.
- Thirst affects enemy heroes, including the project's native-hero Bosses.
  Do not claim ordinary-creep tracking or replace its native global visibility.
- Rupture already targets BASIC. Preserve current-health initial pure damage,
  movement damage, immunity and native damage_cap_amount200 metadata.
- Native Shard belongs to Bloodrage, Scepter to Rupture charges/initial damage/
  cooldown. Blood Mist remains unassigned by active native hero slots; its
  leftover grant metadata does not authorize enabling an extra ability.
- Five ten-rank slots and separate free initial D rank. Replace Sanguivore
  hero-level healing growth with paid ranks, retaining creep reduction40%,
  nearby allied hero-kill half heal and no talent shield/pure-lifesteal grants.
- Keep native nonlethal self-health cost, Break, death and cleanup. Actual
  engine ranks, Boss behavior, item state, VFX/SFX and reconnect remain pending.
