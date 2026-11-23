// Explicitly reviewed native aliases only; never excuse a missing Lua class.
// Source: docs/audit/LUNA_NATIVE_SOURCE_2026-10-03.json (installed build 6943).
// SF source: docs/audit/SHADOW_FIEND_NATIVE_SOURCE_2026-10-04.json (build 6943).
// BB source: docs/audit/BRISTLEBACK_NATIVE_SOURCE_2026-10-04.json (build 6943).
// Slark source: docs/audit/SLARK_NATIVE_SOURCE_2026-10-04.json (build 6943).
// Tidehunter source: docs/audit/TIDEHUNTER_NATIVE_SOURCE_2026-10-04.json (build 6943).
// Ursa source: docs/audit/URSA_NATIVE_SOURCE_2026-10-04.json (build 6943).
// Anti-Mage source: docs/audit/ANTIMAGE_NATIVE_SOURCE_2026-10-04.json (build 6943).
// Storm source: docs/audit/STORM_SPIRIT_NATIVE_SOURCE_2026-10-04.json (build 6943).
// Dragon Knight source: docs/audit/DRAGON_KNIGHT_NATIVE_SOURCE_2026-10-04.json (build 6943).
export const nativeHeroAbilities = new Map([
  ['enfos_dp_carrion_swarm', 'death_prophet_carrion_swarm'],
  ['enfos_dp_silence', 'death_prophet_silence'],
  ['enfos_dp_spirit_siphon', 'death_prophet_spirit_siphon'],
  ['enfos_dp_exorcism', 'death_prophet_exorcism'],
  ['enfos_dp_witchcraft', 'death_prophet_witchcraft'],
  ['enfos_kunkka_torrent', 'kunkka_torrent'],
  ['enfos_kunkka_tidebringer', 'kunkka_tidebringer'],
  ['enfos_kunkka_x_marks_the_spot', 'kunkka_x_marks_the_spot'],
  ['enfos_kunkka_ghostship', 'kunkka_ghostship'],
  ['enfos_kunkka_admirals_rum', 'kunkka_admirals_rum'],
  ['enfos_mars_spear', 'mars_spear'],
  ['enfos_mars_gods_rebuke', 'mars_gods_rebuke'],
  ['enfos_mars_bulwark', 'mars_bulwark'],
  ['enfos_mars_arena_of_blood', 'mars_arena_of_blood'],
  ['enfos_mars_dauntless', 'mars_dauntless'],
  ['enfos_ls_rage', 'life_stealer_rage'],
  ['enfos_ls_open_wounds', 'life_stealer_open_wounds'],
  ['enfos_ls_feast', 'life_stealer_feast'],
  ['enfos_ls_infest', 'life_stealer_infest'],
  ['enfos_ls_ghoul_frenzy', 'life_stealer_ghoul_frenzy'],
  ['enfos_gyro_rocket_barrage', 'gyrocopter_rocket_barrage'],
  ['enfos_gyro_homing_missile', 'gyrocopter_homing_missile'],
  ['enfos_gyro_flak_cannon', 'gyrocopter_flak_cannon'],
  ['enfos_gyro_call_down', 'gyrocopter_call_down'],
  ['enfos_gyro_afterburner', 'gyrocopter_afterburner'],
  ['enfos_oracle_fortunes_end', 'oracle_fortunes_end'],
  ['enfos_oracle_fates_edict', 'oracle_fates_edict'],
  ['enfos_oracle_purifying_flames', 'oracle_purifying_flames'],
  ['enfos_oracle_false_promise', 'oracle_false_promise'],
  ['enfos_oracle_clairvoyant_cure', 'oracle_clairvoyant_cure'],
  ['enfos_oracle_diviners_deck', 'oracle_diviners_deck'],
  ['enfos_dawnbreaker_fire_wreath', 'dawnbreaker_fire_wreath'],
  ['enfos_dawnbreaker_celestial_hammer', 'dawnbreaker_celestial_hammer'],
  ['enfos_dawnbreaker_luminosity', 'dawnbreaker_luminosity'],
  ['enfos_dawnbreaker_solar_guardian', 'dawnbreaker_solar_guardian'],
  ['enfos_dawnbreaker_land', 'dawnbreaker_land'],
  ['enfos_dawnbreaker_break_of_dawn', 'dawnbreaker_break_of_dawn'],
  ['enfos_sand_king_burrowstrike', 'sandking_burrowstrike'],
  ['enfos_sand_king_sand_storm', 'sandking_sand_storm'],
  ['enfos_sand_king_scorpion_strike', 'sandking_scorpion_strike'],
  ['enfos_sand_king_epicenter', 'sandking_epicenter'],
  ['enfos_sand_king_caustic_finale', 'sandking_caustic_finale'],
  ['enfos_necro_death_pulse', 'necrolyte_death_pulse'],
  ['enfos_necro_ghost_shroud', 'necrolyte_ghost_shroud'],
  ['enfos_necro_heartstopper_aura', 'necrolyte_heartstopper_aura'],
  ['enfos_necro_reapers_scythe', 'necrolyte_reapers_scythe'],
  ['enfos_necro_sadist', 'necrolyte_sadist'],
  ['enfos_luna_moon_glaives', 'luna_moon_glaive'],
  ['enfos_luna_lunar_orbit', 'luna_lunar_orbit'],
  ['enfos_luna_lucent_beam', 'luna_lucent_beam'],
  ['enfos_luna_lunar_blessing', 'luna_lunar_blessing'],
  ['enfos_luna_eclipse', 'luna_eclipse'],
  ['enfos_sf_presence_of_the_dark_lord', 'nevermore_dark_lord'],
  ['enfos_bb_warpath', 'bristleback_warpath'],
  ['enfos_bb_native_hairball', 'bristleback_hairball'],
  ['enfos_slark_dark_pact', 'slark_dark_pact'],
  ['enfos_slark_pounce', 'slark_pounce'],
  ['enfos_slark_shadow_dance', 'slark_shadow_dance'],
  ['enfos_tide_gush', 'tidehunter_gush'],
  ['enfos_tide_kraken_shell', 'tidehunter_kraken_shell'],
  ['enfos_tide_anchor_smash', 'tidehunter_anchor_smash'],
  ['enfos_tide_ravage', 'tidehunter_ravage'],
  ['enfos_ursa_enrage', 'ursa_enrage'],
  ['enfos_ursa_overpower', 'ursa_overpower'],
  ['enfos_ursa_earthshock', 'ursa_earthshock'],
  ['enfos_am_blink', 'antimage_blink'],
  ['enfos_am_counterspell', 'antimage_counterspell'],
  ['enfos_storm_static_remnant', 'storm_spirit_static_remnant'],
  ['enfos_storm_electric_vortex', 'storm_spirit_electric_vortex'],
  ['enfos_storm_ball_lightning', 'storm_spirit_ball_lightning'],
  ['enfos_dk_breathe_fire', 'dragon_knight_breathe_fire'],
  ['enfos_dk_dragon_tail', 'dragon_knight_dragon_tail'],
]);

export function isVerifiedNativeAbility(id, definition) {
  return nativeHeroAbilities.has(id)
    && definition?.BaseClass === nativeHeroAbilities.get(id)
    && definition.ScriptFile === undefined;
}
