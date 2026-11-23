import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

test('temporary player control suspends wave orders and Life leaks, then restores the original route', () => {
  const lua = `
package.path='game/scripts/vscripts/?.lua;'..package.path
function Vector(x,y,z)
    return setmetatable({x=x,y=y,z=z},{__sub=function(a,b) return Vector(a.x-b.x,a.y-b.y,a.z-b.z) end,
        __index={Length2D=function(v) return math.sqrt(v.x*v.x+v.y*v.y) end}})
end
DOTA_GAMERULES_STATE_POST_GAME=8
GameRules={State_Get=function() return 7 end,IsGamePaused=function() return false end}
CustomNetTables={SetTableValue=function() end}
function EmitGlobalSound() end
function ScreenShake() end
local AI=require('waves/creep_ai')
local Life=require('waves/life_core')
for _,defendingTeam in ipairs({2,3}) do
 for _,runner in ipairs({false,true}) do
  for _,mode in ipairs({'human','allied'}) do
    local orders,leaks=0,0
    function ExecuteOrderFromTable() orders=orders+1 end
    local unit={team=mode=='allied' and defendingTeam or 4,controlled=mode=='human'}
    function unit:IsNull() return false end
    function unit:IsAlive() return true end
    function unit:GetTeamNumber() return self.team end
    function unit:IsControllableByAnyPlayer() return self.controlled end
    function unit:GetAbsOrigin() return Vector(6000,0,0) end
    function unit:IsStunned() return false end
    function unit:IsRooted() return false end
    function unit:IsChanneling() return false end
    function unit:HasModifier() return false end
    function unit:entindex() return 70 end
    function unit:GetUnitName() return 'enfos_creep_soldier' end
    function unit:ForceKill() error('controlled host must not be killed by the Life system') end
    local state={unit=unit,defendingTeam=defendingTeam,route={Vector(0,0,0),Vector(6000,0,0)},
        waypointIndex=2,isRunner=runner,lastPos=Vector(0,0,0),stuckTimer=5,
        onLeakCallback=function() leaks=leaks+1 end}
    local nextTick=AI:OnThink(state)
    assert(leaks==0 and orders==0 and state.waypointIndex==2 and state.stuckTimer==0,
        'controlled host must retain its route and current orders without a Life leak')
    assert(nextTick and nextTick>0)
    AI:OrderMoveToWaypoint(state)
    assert(orders==0,'direct repath must not override control')
    Life:Init(nil)
    Life:ProcessLeak(unit,defendingTeam)
    assert(Life:GetLife(defendingTeam)==100 and not unit.enfosLeaked)
    unit.team,unit.controlled=4,false
    AI:OnThink(state)
    assert(leaks==1,'the existing route must resume after native control ends')
  end
 end
end
print('PASS temporary wave control')
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {input: lua, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /PASS temporary wave control/);
});
