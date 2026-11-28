import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
local freshBoonFixture=require('tests/lib/boon_fixture')
require('lib/log');Log.Info=function() end;Log.Warn=function() end
function Time() return 0 end
DOTA_GAMERULES_STATE_POST_GAME=8
GameRules={State_Get=function() return 7 end,IsGamePaused=function() return false end}
DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_ModifyGold_SellItem=6;DOTA_ModifyGold_PurchaseConsumable=3
local gold,heroes,tables={},{},{}
local teams={[0]=2,[1]=2,[2]=3}
for id=0,2 do
    gold[id]=10000
    heroes[id]={items={},IsNull=function() return false end,IsAlive=function() return true end,
        GetItemInSlot=function(self,slot) return self.items[slot] end,
        TakeItem=function(self,item) for slot,value in pairs(self.items) do if value==item then self.items[slot]=nil end end end,
        RemoveItem=function(self,item) if self.rejectRemove then return end;self:TakeItem(item);item.removed=true end,
        AddItem=function(self,item) if self.rejectAdd then return end;for slot=0,14 do if not self.items[slot] then self.items[slot]=item;return item end end end,
        SwapItems=function(self,a,b) self.items[a],self.items[b]=self.items[b],self.items[a] end}
end
for actorId,actor in pairs(heroes) do
 actor.playerId=actorId;actor.team=actorId==2 and 3 or 2
 actor.IsRealHero=function()return true end;actor.IsIllusion=function()return false end
 actor.IsClone=function()return false end;actor.IsTempestDouble=function()return false end
 actor.GetPlayerID=function(self)return self.playerId end
 actor.GetTeamNumber=function(self)return self.team end
end
PlayerResource={IsValidPlayerID=function(_,id) return teams[id]~=nil end,
    GetTeam=function(_,id) return teams[id] end,GetConnectionState=function() return 2 end,
    GetSelectedHeroEntity=function(_,id) return heroes[id] end,GetGold=function(_,id) return gold[id] end,
    SpendGold=function(_,id,n) assert(n==math.floor(n));gold[id]=gold[id]-n end,
    ModifyGold=function(_,id,n) assert(n==math.floor(n));gold[id]=gold[id]+n end}
CustomGameEventManager={RegisterListener=function() end}
CustomNetTables={SetTableValue=function(_,name,key,data) tables[name..'/'..key]=data end}
local function item(name) return {IsNull=function(self) return self.removed==true end,
    GetAbilityName=function() return name end} end
CreateItem=function(name) return item(name) end
UTIL_Remove=function(handle) handle.removed=true end
local B=require('boons/boon_manager')
local E=require('economy/economy_manager');E:Init();B:Init(nil,E,nil)
local S=require('economy/ascended_shop');S:Init(E)
-- Independent scenarios model fresh match ledgers explicitly. Production Init
-- preserves the current match and must not be used as a currency reset.
local function freshEconomyFixture()
 E.playerLumber,E.playerBonusLumber,E.tomePurchases,E.pendingPublications={},{},{},{}
 E:Init()
end
`;
  const r = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'],
    {input: setup + body, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(r.stderr, '');
}

test('Efficient Exchange grants restricted bonus at each rank and repeated reverse exchanges never create Gold', () => lua(`
for rank=0,3 do
    freshEconomyFixture();freshBoonFixture(B,nil,E,nil);gold[0]=10000
    for i=1,rank do assert(B:ApplyBoon(2,'efficient_exchange',i*5)) end
    for cycle=1,10 do
        local ok,gained,spent,bonus=E:ConvertGoldToLumber(0,1000)
        assert(ok and gained==10+rank and spent==1000,'authored conversion bonus must be granted')
        assert(bonus==rank and E:GetBonusLumber(0)==rank*cycle)
        assert(E:GetConvertibleLumber(0)==10)
        local before=gold[0]
        assert(not E:ConvertLumberToGold(0,11),'bonus cannot be sold as ordinary Lumber')
        assert(not E:TransferLumber(0,1,11),'bonus cannot be sent as ordinary Lumber')
        assert(gold[0]==before and E:GetConvertibleLumber(0)==10)
        assert(E:ConvertLumberToGold(0,10))
        assert(E:GetLumber(0)==rank*cycle and E:GetConvertibleLumber(0)==0)
    end
    assert(gold[0]==9000 and E:GetBonusLumber(1)==0 and E:GetBonusLumber(2)==0)
end
`));

test('restricted balance is explicit in net tables, is preserved by ordinary debits, and only normal funds transfer', () => lua(`
E:ModifyLumber(0,20,'fixture');E:GrantBonusLumber(0,7,'fixture_bonus')
assert(E:GetLumber(0)==27 and E:GetConvertibleLumber(0)==20 and E:GetBonusLumber(0)==7)
local net=tables['economy_state/0'];assert(net.lumber==27 and net.lumber_bonus==7 and net.lumber_convertible==20)
assert(E:TransferLumber(0,1,20));assert(E:GetLumber(1)==20 and E:GetBonusLumber(1)==0)
E:ModifyLumber(0,-100,'ordinary_debit');assert(E:GetLumber(0)==7 and E:GetBonusLumber(0)==7)
assert(not E:TransferLumber(0,1,1) and not E:ConvertLumberToGold(0,1))
for _,bad in ipairs({0,-1,0/0,math.huge,'invalid'}) do assert(E:GrantBonusLumber(0,bad,'bad')==0) end
assert(E:GetLumber(0)==7)
E:SyncNetTable(0);assert(tables['economy_state/0'].lumber_bonus==7)
`));

test('Ascended purchase spends bonus first, refunds preserve provenance and failed replacement leaves both balances intact', () => lua(`
local base=item('item_blade_mail');heroes[0].items[3]=base
E:ModifyLumber(0,25,'fixture');E:GrantBonusLumber(0,30,'fixture_bonus')
heroes[0].rejectAdd=true
local ok=S:PurchaseUpgrade(0,'item_ascended_thornplate');assert(not ok)
assert(E:GetLumber(0)==55 and E:GetBonusLumber(0)==30)
heroes[0].rejectAdd=false;heroes[0].items[3]=base
local reason,new;ok,reason,new=S:PurchaseUpgrade(0,'item_ascended_thornplate')
assert(ok and E:GetLumber(0)==0 and new.enfosAscendedBonusLumberSpent==30)
assert(heroes[0].items[3]==new and base.removed)
local g,l;ok,g,l=S:Sellback(0,new)
assert(ok and g==math.floor(S.LOOKUP['item_ascended_thornplate'].gold*0.9) and l==49)
assert(E:GetLumber(0)==49 and E:GetBonusLumber(0)==27 and E:GetConvertibleLumber(0)==22)
assert(not S:Sellback(0,new))
assert(E:ConvertLumberToGold(0,22));assert(not E:ConvertLumberToGold(0,1))
assert(E:GetLumber(0)==27 and E:GetBonusLumber(0)==27)
`));

test('all-bonus purchases and changed-owner refunds cannot launder restricted Lumber, including Merchant Favor', () => lua(`
for _,favor in ipairs({false,true}) do
    freshEconomyFixture();freshBoonFixture(B,nil,E,nil)
    if favor then assert(B:ApplyBoon(3,'merchants_favor',5)) end
    heroes[0].items={};heroes[2].items={}
    heroes[0].items[0]=item('item_blade_mail');E:GrantBonusLumber(0,55,'fixture_bonus')
    local ok,_,new=S:PurchaseUpgrade(0,'item_ascended_thornplate');assert(ok)
    heroes[0]:TakeItem(new);heroes[2].items[0]=new
    local _,g,l=S:Sellback(2,new);assert(l==(favor and 52 or 49))
    assert(E:GetLumber(2)==l and E:GetBonusLumber(2)==l and E:GetConvertibleLumber(2)==0)
    assert(not E:ConvertLumberToGold(2,1) and not E:TransferLumber(2,0,1))
end
`));

test('failed item removal cannot refund or consume provenance; retry pays once after removal succeeds', () => lua(`
local sold=item('item_ascended_thornplate');sold.enfosAscendedBonusLumberSpent=55;heroes[0].items[0]=sold
heroes[0].rejectRemove=true
assert(not S:Sellback(0,sold),'retained item cannot be refunded')
assert(E:GetLumber(0)==0 and gold[0]==10000 and heroes[0].items[0]==sold)
heroes[0].rejectRemove=false
assert(S:Sellback(0,sold))
assert(E:GetBonusLumber(0)==49 and gold[0]==10000+math.floor(S.LOOKUP['item_ascended_thornplate'].gold*0.9))
assert(not S:Sellback(0,sold))
`));

test('an uncommitted replacement cannot be sold during delivery, but the committed item retains normal restricted refunds', () => lua(`
local hero=heroes[0];hero.items[3]=item('item_blade_mail');E:GrantBonusLumber(0,55,'fixture_bonus')
local swap=hero.SwapItems;local attempts=0
hero.SwapItems=function(self,a,b)
    attempts=attempts+1
    assert(not S:Sellback(0,self.items[a]),'delivery must not expose an unpaid item to sale')
    return swap(self,a,b)
end
local ok,_,new=S:PurchaseUpgrade(0,'item_ascended_thornplate')
assert(ok and attempts==1 and gold[0]==10000 and E:GetLumber(0)==0)
assert(new.enfosAscendedBonusLumberSpent==55)
local _,g,l=S:Sellback(0,new)
assert(g==math.floor(S.LOOKUP['item_ascended_thornplate'].gold*0.9) and l==49)
assert(E:GetBonusLumber(0)==49 and E:GetConvertibleLumber(0)==0)
`));

test('a replacement reserved by failed rollback cannot be sold by its owner or laundered through another inventory', () => lua(`
local hero=heroes[0];local base=item('item_blade_mail');hero.items[3]=base
E:GrantBonusLumber(0,55,'fixture_bonus')
local swap=hero.SwapItems;hero.SwapItems=function() error('injected delivery-state failure') end
local remove=UTIL_Remove;local rejectCleanup=true
UTIL_Remove=function(handle)
    if rejectCleanup and handle~=base then error('injected deferred replacement cleanup') end
    for _,owner in pairs(heroes) do owner:TakeItem(handle) end
    remove(handle)
end
assert(not S:PurchaseUpgrade(0,'item_ascended_thornplate'))
local pending=S.pendingRestorations[0];local replacement=pending.replacement
assert(pending.phase=='restoring' and replacement and not base:IsNull())
for _,id in ipairs({0,1,2}) do
    for _,owner in pairs(heroes) do owner:TakeItem(replacement) end
    heroes[id]:AddItem(replacement)
    assert(not S:Sellback(id,replacement),'reserved replacement cannot turn into Gold/Lumber before base restoration')
    assert(gold[id]==10000 and not replacement.enfosAscendedSaleResolved)
end
heroes[2]:TakeItem(replacement);hero:AddItem(replacement)
rejectCleanup=false;hero.SwapItems=swap;Time=function() return 2 end
assert(S:RecoverPendingItem(0,hero))
assert(hero.items[3]==base and replacement:IsNull() and not S.pendingRestorations[0])
assert(E:GetLumber(0)==55 and E:GetBonusLumber(0)==55 and E:GetLumber(1)==0 and E:GetLumber(2)==0)
`));

test('throwing native sale removal remains retryable before removal and pays exactly once after observed removal', () => lua(`
local hero=heroes[0];local sold=item('item_ascended_thornplate')
sold.enfosAscendedBonusLumberSpent=55;hero.items[0]=sold
local remove=hero.RemoveItem;local accept=false
hero.RemoveItem=function(self,handle)
    if accept then remove(self,handle) end
    error('injected native removal error')
end
local safe,ok=pcall(S.Sellback,S,0,sold)
assert(safe and not ok,'rejected native removal must not escape or permanently mark the owned item as sold')
assert(hero.items[0]==sold and not sold.enfosAscendedSaleResolved and gold[0]==10000 and E:GetLumber(0)==0)
accept=true;local g,l;safe,ok,g,l=pcall(S.Sellback,S,0,sold)
assert(safe and ok and g==math.floor(S.LOOKUP['item_ascended_thornplate'].gold*0.9) and l==49)
assert(gold[0]==10000+g and E:GetBonusLumber(0)==49 and E:GetConvertibleLumber(0)==0)
assert(not S:Sellback(0,sold) and E:GetLumber(0)==49)
`));

test('every funding split at all three Ascended tiers preserves the currency restriction under both refund rates', () => lua(`
local ids={'item_ascended_thornplate','item_ascended_bastion_guard','item_ascended_worldheart'}
for _,favor in ipairs({false,true}) do
    freshEconomyFixture();freshBoonFixture(B,nil,E,nil)
    if favor then assert(B:ApplyBoon(2,'merchants_favor',5)) end
    for _,id in ipairs(ids) do
        local entry=S.LOOKUP[id]
        for bonus=0,entry.lumber do
            E.playerLumber[0]=0;E.playerBonusLumber[0]=0;heroes[0].items={}
            heroes[0].items[0]=item(entry.baseItem)
            E:ModifyLumber(0,entry.lumber-bonus,'regular');E:GrantBonusLumber(0,bonus,'bonus')
            local ok,_,new=S:PurchaseUpgrade(0,id);assert(ok)
            assert(E:GetLumber(0)==0 and new.enfosAscendedBonusLumberSpent==bonus)
            local _,_,refund=S:Sellback(0,new)
            assert(E:GetLumber(0)==refund)
            assert(E:GetConvertibleLumber(0)<=entry.lumber-bonus,'sale cannot mint ordinary Lumber from bonus')
            assert(E:GetBonusLumber(0)<=bonus and E:GetConvertibleLumber(0)>=0)
            assert(E:GetBonusLumber(0)+E:GetConvertibleLumber(0)==refund)
        end
    end
end
`));

test('Boon acquisition refreshes conversion quote immediately without retroactive bonus', () => lua(`
E:ModifyLumber(0,10,'old_regular');assert(B:ApplyBoon(2,'efficient_exchange',5))
local net=tables['economy_state/0']
assert(net.gold_to_lumber_base==10 and net.gold_to_lumber_bonus==1 and net.gold_to_lumber_gold==1000)
assert(net.lumber_to_gold_lumber==10 and net.lumber_to_gold_gold==900)
assert(E:GetBonusLumber(0)==0 and tables['economy_state/1'].gold_to_lumber_bonus==1)
assert(tables['economy_state/2'].gold_to_lumber_bonus==0)
`));

test('consumed Blessing accepts bonus funding only after its permanent grant succeeds and cannot be bought twice', () => lua(`
function class(t) t.__index=t;return t end
local A=require('heroes/aghanim_manager');A.UpdateHeroAghanimState=function() end
local hero=heroes[0];hero.modifiers={};hero.rejectNative=true
hero.HasModifier=function(self,name) return self.modifiers[name]==true end
hero.AddNewModifier=function(self,_,_,name)
    if self.rejectNative and name=='modifier_item_ultimate_scepter_consumed' then return end
    self.modifiers[name]=true
end
hero.RemoveModifierByName=function(self,name) self.modifiers[name]=nil end
local scepter=item('item_ultimate_scepter');hero.items[0]=scepter;E:GrantBonusLumber(0,40,'fixture_bonus')
assert(not S:PurchaseUpgrade(0,'item_ascended_aghanims_blessing'))
assert(E:GetLumber(0)==40 and E:GetBonusLumber(0)==40 and hero.items[0]==scepter)
assert(not hero:HasModifier('modifier_item_ascended_aghanims_blessing_consumed'))
hero.rejectNative=false
assert(S:PurchaseUpgrade(0,'item_ascended_aghanims_blessing'))
assert(E:GetLumber(0)==0 and E:GetBonusLumber(0)==0 and not hero.items[0])
assert(hero:HasModifier('modifier_item_ultimate_scepter_consumed'))
assert(not S:PurchaseUpgrade(0,'item_ascended_aghanims_blessing'))
`));

test('restricted balance and quote text has matching placeholders in all four authored locales and mirrored UI sources', () => {
  const keys = ['enfos_economy_bonus_lumber', 'enfos_economy_convertible_lumber',
    'enfos_economy_exchange_gold', 'enfos_economy_exchange_gold_bonus', 'enfos_economy_exchange_lumber'];
  const shape = value => (value.match(/\{[a-z_]+\}/g) ?? []).sort();
  const english = JSON.parse(fs.readFileSync('localization/english.json')).Tokens;
  for (const locale of ['english', 'turkish', 'russian', 'schinese']) {
    const tokens = JSON.parse(fs.readFileSync('localization/' + locale + '.json')).Tokens;
    for (const key of keys) assert.deepEqual(shape(tokens[key]), shape(english[key]));
    assert.ok(tokens.enfos_boon_efficient_exchange_desc.includes('Ascended') || locale === 'schinese');
  }
  for (const file of ['scripts/custom_game/economy.js', 'layout/custom_game/economy.xml', 'styles/custom_game/economy.css']) {
    assert.equal(fs.readFileSync('content/panorama/' + file, 'utf8'), fs.readFileSync('game/panorama/' + file, 'utf8'));
  }
});

test('economy HUD recreates restricted and transferable balances from authoritative values and clears spent bonus', () => {
  const nodes = new Map();
  const tokens = {enfos_economy_bonus_lumber: 'Ascended only: {bonus}',
    enfos_economy_convertible_lumber: 'Transferable: {normal}',
    enfos_economy_exchange_gold: '{gold} G -> {normal} L',
    enfos_economy_exchange_gold_bonus: '{gold} G -> {normal} L +{bonus}*',
    enfos_economy_exchange_lumber: '{lumber} L -> {gold} G'};
  const state = {lumber: 13, lumber_bonus: 3, lumber_convertible: 10,
    gold_to_lumber_base: 10, gold_to_lumber_bonus: 3, gold_to_lumber_gold: 1000,
    lumber_to_gold_lumber: 10, lumber_to_gold_gold: 900};
  function $(id) {if (!nodes.has(id)) nodes.set(id, {text: '', classes: new Set(),
    SetHasClass(c, v) {v ? this.classes.add(c) : this.classes.delete(c);}});return nodes.get(id);}
  $.Localize = key => tokens[key.slice(1)] ?? key;
  $.Schedule = () => {};
  const ctx = vm.createContext({$, Players: {GetLocalPlayer: () => 0},
    CustomNetTables: {SubscribeNetTableListener() {}, GetTableValue: () => state}});
  vm.runInContext(fs.readFileSync('content/panorama/scripts/custom_game/economy.js', 'utf8'), ctx);
  assert.equal($('#LumberAmount').text, '13');
  assert.equal($('#BonusLumberLabel').text, 'Ascended only: 3');
  assert.equal($('#ConvertibleLumberLabel').text, 'Transferable: 10');
  assert.equal($('#GoldToLumberLabel').text, '1000 G -> 10 L +3*');
  ctx.OnEconomyStateChanged('economy_state', '0', {...state, lumber: 10, lumber_bonus: 0});
  assert.equal($('#BonusLumberLabel').classes.has('Hidden'), true);
  assert.equal($('#ConvertibleLumberLabel').classes.has('Hidden'), true);
});
