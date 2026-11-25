-- Explicit native stat adapters. Numerical values/rank caps stay in DEFINITIONS.
return {
    {boon = "quickening", key = "attack_speed", property = MODIFIER_PROPERTY_ATTACKSPEED_BONUS_CONSTANT},
    {boon = "reinforced_armor", key = "armor", property = MODIFIER_PROPERTY_PHYSICAL_ARMOR_BONUS},
    {boon = "arcane_protection", key = "magic_resistance", property = MODIFIER_PROPERTY_MAGICAL_RESISTANCE_BONUS},
    {boon = "resilience", key = "status_resistance", property = MODIFIER_PROPERTY_STATUS_RESISTANCE_STACKING},
    {boon = "swift_response", key = "move_speed", property = MODIFIER_PROPERTY_MOVESPEED_BONUS_CONSTANT},
}
