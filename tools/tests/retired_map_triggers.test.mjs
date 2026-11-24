import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const result=spawnSync(process.execPath,['node_modules/fengari-node-cli/src/lua-cli.js','-'],{
    encoding:'utf8',input:`
package.path='game/scripts/vscripts/?.lua;'..package.path
local server=true
function IsServer()return server end
local removed={}
function UTIL_Remove(entity)removed[#removed+1]=entity end
Log={Info=function()end}
local function entity(name,kind)
 return {GetName=function()return name end,GetClassname=function()return kind or 'trigger_dota' end,
 IsNull=function()return false end}
end
local retired=require('map/retired_triggers')
${body}`});
  assert.equal(result.status,0,result.stderr);
  assert.equal(result.stderr,'');
}

test('startup retires both courier areas and old wood area, preserving all native shop triggers',()=>lua(`
local wood=entity('treeshopradiant')
local courier1,courier2=entity('courier_safe_zone'),entity('courier_safe_zone')
local prefixed=entity('[PR#]treeshopradiant')
local shop=entity('treeshopradiant','trigger_shop')
local dire=entity('treeshopdire','trigger_shop')
local unrelated=entity('portal')
local queries=0
Entities={FindAllByName=function(self,name)
 queries=queries+1
 if name=='treeshopradiant' then return {wood,shop,unrelated} end
 if name=='courier_safe_zone' then return {courier1,courier2} end
 if name=='[PR#]treeshopradiant' then return {prefixed} end
 return {}
end}
server=false;assert(retired:Init()==0 and queries==0)
server=true;assert(retired:Init()==4 and queries==20 and #removed==4)
assert(not retired:Remove(shop) and not retired:Remove(dire) and not retired:Remove(unrelated))
assert(retired:Init()==0 and #removed==4) -- pending native deletion/reload is idempotent
`));

test('map entity scripts load before Activate and old I/O callbacks safely retire only their trigger',()=>lua(`
dofile('game/scripts/vscripts/wood_system.lua')
dofile('game/scripts/vscripts/courier_safe_zone.lua')
local hero=entity('hero','npc_dota_hero_luna')
local wood=entity('treeshopradiant')
TreeShop_OnStartTouch(wood,hero);TreeShop_OnEndTouch(wood,hero)
assert(#removed==1 and removed[1]==wood)
this=entity('[PR#]courier_safe_zone')
CourierZone_Enter({activator=hero});CourierZone_Leave({activator=hero})
assert(#removed==2 and removed[2]==this)
this=nil;CourierZone_Enter();TreeShop_OnEndTouch(nil,hero)
this=hero;CourierZone_Leave();assert(#removed==2)
server=false;TreeShop_OnStartTouch(entity('treeshopradiant'),hero);assert(#removed==2)
`));

test('retirement evidence is bound to the approved compiled map and initialized before the native shop',()=>{
  const evidence=JSON.parse(fs.readFileSync('docs/audit/RETIRED_MAP_TRIGGERS.json','utf8'));
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(evidence.map)).digest('hex'),evidence.mapSha256);
  assert.deepEqual(evidence.retired.map(e=>e.sourceId),[22,140,141]);
  assert.equal(evidence.preserved.classname,'trigger_shop');
  const source=fs.readFileSync('game/scripts/vscripts/enfos_sametc.lua','utf8');
  assert.ok(source.indexOf('require("map/retired_triggers"):Init()')<source.indexOf('require("economy/native_shop"):Init()'));
});

test('all eight legacy portal script callbacks load before Activate and retire only their exact trigger',()=>lua(`
dofile('game/scripts/vscripts/teleport.lua')
local names={'tp_first','tp_two','tp_three','tp_four','tp_five','tp_six','tp_seven','tp_eight'}
local hero=entity('hero','npc_dota_hero_luna')
for index,name in ipairs(names) do
 local callback=_G['tp'..index];assert(type(callback)=='function')
 for _,prefix in ipairs({'','[PR#]'}) do
  this=entity(prefix..name);local trigger=this
  callback({activator=hero});callback({activator=hero})
  assert(removed[#removed]==trigger and #removed==(index-1)*2+(prefix=='' and 1 or 2))
 end
 this=hero;callback({activator=hero})
 this=entity(name,'trigger_shop');callback({activator=hero})
 this=nil;callback()
end
assert(#removed==16)
this=entity('tp_first');server=false;tp1();assert(#removed==16)
`));

test('startup removes eight old portal areas without touching their visual or native shop entities',()=>lua(`
local names={'tp_first','tp_two','tp_three','tp_four','tp_five','tp_six','tp_seven','tp_eight'}
local legacy={};for _,name in ipairs(names) do legacy[name]=entity(name) end
local visual=entity('tp_first','info_particle_system')
local shop=entity('tp_two','trigger_shop')
Entities={FindAllByName=function(_,name)
 if legacy[name] then return {legacy[name],visual,shop} end
 return {}
end}
assert(retired:Init()==8 and #removed==8)
assert(retired:Init()==0 and #removed==8)
assert(not retired:Remove(visual) and not retired:Remove(shop))
`));

test('portal binding evidence matches the approved map and all eight current teleport entrances',()=>{
  const data=JSON.parse(fs.readFileSync('docs/audit/LEGACY_PORTAL_MAP_BINDINGS_2026-11-24.json','utf8'));
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(data.map)).digest('hex'),data.mapSha256);
  assert.equal(data.entities.length,8);
  assert.deepEqual(data.entities.map(e=>e.callback),['tp1','tp2','tp3','tp4','tp5','tp6','tp7','tp8']);
  const source=fs.readFileSync('game/scripts/vscripts/map/portals.lua','utf8');
  const from=[...source.matchAll(/from=Vector\(([^)]+)\)/g)].map(m=>m[1].split(',').map(Number));
  assert.equal(from.length,8);
  for(const [index,e] of data.entities.entries()) {
    assert.equal(e.script,'teleport.lua');assert.equal(e.classname,'trigger_dota');
    assert.ok(e.origin.every((v,axis)=>Math.abs(v-from[index][axis])<1),e.name);
  }
});
