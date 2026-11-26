-- Explicit native hero-effect adapters. Numerical values/rank caps stay in DEFINITIONS.
return {
    {boon = "quickening", key = "attack_speed", property = MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT},
    {boon = "reinforced_armor", key = "armor", property = MODIFIER_PROPERTY_PHYSICAL_ARMOR_BONUS},
    {boon = "arcane_protection", key = "magic_resistance", property = MODIFIER_PROPERTY_MAGICAL_RESISTANCE_BONUS},
    {boon = "resilience", key = "status_resistance", property = MODIFIER_PROPERTY_STATUS_RESISTANCE_STACKING},
    {boon = "swift_response", key = "move_speed", property = MODIFIER_PROPERTY_MOVESPEED_BONUS_CONSTANT},
    {boon = "vitality", key = "health", property = MODIFIER_PROPERTY_HEALTH_BONUS},
    {boon = "field_medicine", key = "heal_amp", property = MODIFIER_PROPERTY_HEAL_AMPLIFY_PERCENTAGE_TARGET},
    {boon = "field_medicine", key = "regen_amp", property = MODIFIER_PROPERTY_HP_REGEN_AMPLIFY_PERCENTAGE},
    {boon = "war_training", key = "pve_damage", property = MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE},
    {boon = "boss_slayers", key = "boss_damage", property = MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE},
    {boon = "arcane_knowledge", key = "ability_magic", property = MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE},
    {boon = "execution_training", key = "execution_damage", property = MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE},
    {boon = "execution_training", key = "execution_threshold", fixedField = "healthThresholdPercent"},
    {boon = "battle_rhythm", key = "rhythm_damage", property = MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE},
    {boon = "blood_pact", key = "pact_pve_damage", field = "damageBonus", property = MODIFIER_PROPERTY_TOTALDAMAGEOUTGOING_PERCENTAGE},
    {boon = "blood_pact", key = "health_percent", field = "hpPenalty", sign = -1, property = MODIFIER_PROPERTY_EXTRA_HEALTH_PERCENTAGE},
}
