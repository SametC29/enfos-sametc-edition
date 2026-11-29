// Supply native match/primary-hero APIs omitted by standalone kit fixtures.
// Existing ownership, class, death and selection methods retain their behavior.
export function primaryHeroFixture(actor) {
  if (!/^[A-Za-z_][A-Za-z_0-9]*$/.test(actor)) throw new Error('Expected Lua actor variable');
  return `
local fixtureHero=${actor}
for name,method in pairs({IsNull=function()return false end,IsAlive=function()return true end,
 IsRealHero=function()return true end,IsIllusion=function()return false end,
 IsClone=function()return false end,IsTempestDouble=function()return false end,
 GetPlayerID=function()return 0 end,GetTeamNumber=function()return 2 end})do
 if fixtureHero[name]==nil then fixtureHero[name]=method end
end
DOTA_GAMERULES_STATE_POST_GAME=DOTA_GAMERULES_STATE_POST_GAME or 11
GameRules=GameRules or {}
GameRules.State_Get=GameRules.State_Get or function()return 10 end
GameRules.IsGamePaused=GameRules.IsGamePaused or function()return false end
PlayerResource=PlayerResource or {}
PlayerResource.IsValidPlayerID=PlayerResource.IsValidPlayerID or function(_,id)return id==0 end
PlayerResource.GetTeam=PlayerResource.GetTeam or function()return 2 end
PlayerResource.GetSelectedHeroEntity=PlayerResource.GetSelectedHeroEntity or function(_,id)if id==0 then return fixtureHero end end
`;
}
