# Eight more heroes: 48 to 56

Owner explicitly requested eight more heroes on November23 after confirming that
the previous48-hero source has not been playtested. Continue source additions;
owner Dota/VConsole acceptance stays deferred. This extends the current goal's
roster milestone from48 to56 and does not complete its outstanding match-summary
runtime or measured-balance gates. Publication and remote-push boundaries remain.

## Working selection and sequence

The owner selected the number eight. The agent selects these names as reversible
working defaults, subject to owner steering. All eight were absent from the48-hero
KV roster and their native hero files were found in installed build6989.

| Order | Hero | Stable native ID | Enfos role | Source status |
| --- | --- | --- | --- | --- |
| 1 | Death Prophet | `npc_dota_hero_death_prophet` | Mage | Source integrated, automated checks passed, owner runtime pending |
| 2 | Abaddon | `npc_dota_hero_abaddon` | Support | Source integrated, automated checks passed, owner runtime pending |
| 3 | Magnus | `npc_dota_hero_magnataur` | Tank | Source integrated, automated checks passed, owner runtime pending |
| 4 | Bloodseeker | `npc_dota_hero_bloodseeker` | Fighter | Source integrated, automated checks passed, owner runtime pending |
| 5 | Queen of Pain | `npc_dota_hero_queenofpain` | Mage | Source integrated, automated checks passed, owner runtime pending |
| 6 | Disruptor | `npc_dota_hero_disruptor` | Support | Source integrated, automated checks passed, owner runtime pending |
| 7 | Spectre | `npc_dota_hero_spectre` | Carry | Source integrated, automated checks passed, owner runtime pending |
| 8 | Winter Wyvern | `npc_dota_hero_winter_wyvern` | Support | Queued |

Final planned role totals:11 Tank,11 Fighter,11 Carry,11 Mage,12 Support.
Native attribute identity is preserved independently of the Enfos class.

Current source milestone55:11 heroes per role.
Death Prophet has five native ten-rank aliases, native Shard/Scepter ownership,
four-language presentation and verified resource precache. Its three focused
regressions and full `npm run check` pass with zero failed checks. Native C++
aliases/ranks, VFX/SFX and all owner engine acceptance remain pending.
Abaddon adds the50th source hero with current Q Scepter and W Shard, independent
ten-rank Withering Mist and native shields/curse/ultimate. Its three focused
tests and final full checks pass with zero failures. Actual Dota is pending.
Magnus adds the51st source hero, including native Horn Toss, current Skewer Shard
and ten-rank Solid Core. Its focused and full checks pass with zero failures.
Actual native creep dragging, rank refresh, resources and engine acceptance are
pending owner tests.
Bloodseeker adds the52nd source hero, preserving native kill healing, hero-only
Thirst, BASIC-target Rupture and current Q Shard/R Scepter. Focused/full checks
pass with zero failures. Four additions remain: Queen of Pain, Disruptor,
Spectre and Winter Wyvern. All runtime acceptance stays pending.
Queen of Pain adds the53rd source hero with current Succubus, native Scream's
nonlethal hero reflection, Q Scepter/W Shard and a verified lifesteal icon fallback.
Focused and full checks pass with zero failures. Three additions remain:
Disruptor, Spectre and Winter Wyvern. Actual engine acceptance stays pending.
Disruptor adds the54th source hero with current Field/Fence Shard, native Storm
item mute and ten-rank Repulsion. Glimpse adds BASIC targeting metadata with
actual creep history explicitly pending. Focused/full checks pass with zero
failures. Spectre and Winter Wyvern remain; actual Dota acceptance is deferred.
Spectre adds the55th source hero with native Shadow Step/Haunt/Reality and
paid Desolate. Dagger/Shadow Step BASIC metadata needs actual creature tests.
Focused/full checks pass with zero failures. Winter Wyvern is the final queued
addition. Actual Dota acceptance remains deferred.

## Acceptance

Each hero gets its own source snapshot/build/hash, instructions, five-slot
classification before implementation, native-first ten-rank progression, separate
free passive first rank, hidden talents, current native upgrades, verified native
resources, EN/TR/RU/zh-CN presentation, roster/selection integration, meaningful
regressions and a separate atomic source commit. Existing48 hero definitions and
contributor Lich work must remain preserved.

Source, automated and owner-runtime states remain separate. Native aliases,
helper lookups, Boss behavior, Break/death/cleanup, live ranks, reconnect, dense
waves, cold resources, VFX/SFX and VConsole require actual owner Dota evidence.
No observed runtime success is claimed by the source additions. Numerical balance
remains provisional until real schema-1 match captures exist.
