-- The fifth authored slot is the Enfos passive, kept separate from Dota's
-- innate metadata. It receives one free starting rank; later ranks use the
-- authored skill-point progression.
local Innates={byHero={}}
for _,hero in ipairs(require("heroes/roster")) do Innates.byHero[hero.id]=hero.abilities[5] end
function Innates:Apply(hero)
    if not hero or hero:IsNull() or not hero:IsRealHero() or hero:IsIllusion() then return false end
    local id=self.byHero[hero:GetUnitName()]
    local ability=id and hero:FindAbilityByName(id)
    if not ability then return false end
    if ability:GetLevel()==0 then ability:SetLevel(1) end
    if id=='enfos_luna_moon_glaives' then
        require('abilities/heroes/luna/integration').OnPassiveRankRestored(ability)
        require('abilities/heroes/luna/integration').Restore(hero)
    end
    if id=='enfos_sf_feast_of_souls' then
        require('abilities/heroes/nevermore/integration').Restore(hero)
    end
    if id=='enfos_bb_warpath' then
        require('abilities/heroes/bristleback/integration').Restore(hero)
    end
    if id=='enfos_slark_fish_bait' then
        require('abilities/heroes/slark/integration').Restore(hero)
    end
    if id=='enfos_tide_colossal_presence' then
        require('abilities/heroes/tidehunter/integration').Restore(hero)
    end
    if id=='enfos_ursa_ursa_minor' then
        require('abilities/heroes/ursa/integration').Restore(hero)
    end
    if id=='enfos_am_spellbreaker' then
        require('abilities/heroes/antimage/integration').Restore(hero)
    end
    if id=='enfos_storm_galvanic_core' then
        require('abilities/heroes/storm_spirit/integration').Restore(hero)
    end
    if id=='enfos_dk_wyrm_vigor' then
        require('abilities/heroes/dragon_knight/integration').Restore(hero)
    end
    if id=='enfos_mars_dauntless' then
        require('abilities/heroes/mars/integration').Restore(hero)
    end
    return true
end
return Innates
