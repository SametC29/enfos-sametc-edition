import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

// Historical modules are preloaded in memory; never swap contributor files.
const historical = process.env.ENFOS_LUMBER_TRANSFER_BASELINE;
let preload = '';
if (historical) {
  const old = spawnSync('git', ['show', `${historical}:game/scripts/vscripts/economy/economy_manager.lua`], {encoding: 'utf8'});
  assert.equal(old.status, 0, old.stderr);
  preload = `package.preload['economy/economy_manager']=function()\n${old.stdout}\nend\n`;
}

function lua(body) {
  const setup = `
package.path='game/scripts/vscripts/?.lua;'..package.path
DOTA_MAX_TEAM_PLAYERS=24;DOTA_CONNECTION_STATE_CONNECTED=2
DOTA_GAMERULES_STATE_POST_GAME=11
local phase,paused=10,false
GameRules={State_Get=function()return phase end,IsGamePaused=function()return paused end}
require('lib/log');Log.Info=function()end;Log.Warn=function()end
local teams,states={[0]=2,[1]=2,[2]=2},{[0]=2,[1]=2,[2]=2}
local writes,listeners={},{}
local nativeWrites=0
PlayerResource={IsValidPlayerID=function(_,id)return teams[id]~=nil end,
 GetTeam=function(_,id)return teams[id]end,GetConnectionState=function(_,id)return states[id]end,
 SpendGold=function()nativeWrites=nativeWrites+1;error('no native payment in Lumber transfer')end,
 ModifyGold=function()nativeWrites=nativeWrites+1;error('no native credit in Lumber transfer')end}
CustomNetTables={SetTableValue=function(_,name,key,data)writes[key]=data end}
CustomGameEventManager={RegisterListener=function(_,name,fn)listeners[name]=fn end}
${preload}
local E=require('economy/economy_manager');E:Init()
E.playerLumber[0]=100;E.playerBonusLumber[0]=30
E.playerLumber[1]=20;E.playerBonusLumber[1]=7
local function balances(a,b)
 assert(E:GetLumber(0)==a and E:GetLumber(1)==b,'sender/recipient totals differ')
 assert(E:GetBonusLumber(0)==30 and E:GetBonusLumber(1)==7,'protected provenance changed')
 assert(nativeWrites==0,'Lumber transfer touched native Gold')
end
local function transfer()
 local ok,accepted=pcall(E.TransferLumber,E,0,1,10)
 assert(ok and accepted==true,'valid transfer interrupted: '..tostring(accepted))
 balances(90,30)
end
`;
  const result = spawnSync(process.execPath, ['node_modules/fengari-node-cli/src/lua-cli.js', '-'], {
    input: setup + body + "\nprint('LUMBER_TRANSFER_SETTLEMENT_PASS')\n", encoding: 'utf8', timeout: 30000,
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(result.stderr, '', result.stdout + result.stderr);
  assert.match(result.stdout, /LUMBER_TRANSFER_SETTLEMENT_PASS/);
}

test('healthy transfer preserves both protected subsets, no tax and native Gold', () => lua(`
transfer();assert(writes['0'].lumber==90 and writes['1'].lumber==30)
assert(not E:TransferLumber(0,1,61));balances(90,30)
assert(E:TransferLumber(0,1,60));balances(30,90)
`));

for (const player of [0, 1]) {
  test(`snapshot builder failure for player ${player} cannot interrupt either balance or its peer delivery`, () => lua(`
local original=E.GetExchangeLumberAmounts
E.GetExchangeLumberAmounts=function(self,id,n)if id==${player} then error('quote unavailable')end;return original(self,id,n)end
transfer();assert(E.pendingPublications[${player}]==true)
assert(writes['${1-player}'].lumber==${player === 0 ? 30 : 90})
E.GetExchangeLumberAmounts=original;E:RetryPublications();E:RetryPublications()
balances(90,30);assert(next(E.pendingPublications)==nil)
`));
}

test('optional mutation logging cannot destroy a paid Lumber pair', () => lua(`
Log.Info=function()error('log sink down')end
transfer()
assert(writes['0'].lumber==90 and writes['1'].lumber==30)
`));

test('transport plus warning failures leave both latest snapshots retryable', () => lua(`
local sent=CustomNetTables.SetTableValue
CustomNetTables.SetTableValue=function()return false end
Log.Warn=function()error('warning sink down')end
transfer();assert(E.pendingPublications[0] and E.pendingPublications[1])
CustomNetTables.SetTableValue=sent;E:RetryPublications()
balances(90,30);assert(next(E.pendingPublications)==nil)
`));

test('every financial observer sees both balances committed before publication or log', () => lua(`
local observations=0
local function observe()balances(90,30);observations=observations+1 end
Log.Info=observe;CustomNetTables.SetTableValue=function()observe()end
transfer();assert(observations>=3)
`));

for (const direction of ['same', 'reverse', 'third']) {
  test(`publication reentry in ${direction} direction cannot spend an in-flight participant`, () => lua(`
E.playerLumber[2]=100
local nested,attempts=false,0
CustomNetTables.SetTableValue=function()
 attempts=attempts+1
 if not nested then
  nested=true
  assert(not E:TransferLumber(${direction === 'same' ? '0,1' : direction === 'reverse' ? '1,0' : '2,1'},1),'in-flight participant accepted reentrant transfer')
  nested=false
 end
end
transfer();assert(attempts==2)
CustomNetTables.SetTableValue=function()end
assert(E:TransferLumber(0,1,1),'completed request retained a permanent lock');balances(89,31)
`));
}

test('permission-query reentry is fenced before the first native player validation', () => lua(`
local nested=false
local valid=PlayerResource.IsValidPlayerID
PlayerResource.IsValidPlayerID=function(self,id)
 if not nested then nested=true;assert(not E:TransferLumber(0,1,1));nested=false end
 return valid(self,id)
end
transfer()
`));

test('a permission exception rejects without debit and releases both participants', () => lua(`
local connection=PlayerResource.GetConnectionState
PlayerResource.GetConnectionState=function()error('connection query unavailable')end
local ok,accepted=pcall(E.TransferLumber,E,0,1,10)
assert(ok and accepted==false);balances(100,20)
PlayerResource.GetConnectionState=connection;transfer()
`));

test('permission callbacks may update ledgers; commit uses the latest balances', () => lua(`
PlayerResource.GetConnectionState=function()
 E.playerLumber[0]=110;E.playerLumber[1]=25;return 2
end
assert(E:TransferLumber(0,1,10));balances(100,35)
`));

test('replaced ledger context during permission lookup rejects without writing either table', () => lua(`
local old=E.playerLumber
PlayerResource.GetConnectionState=function()E.playerLumber={[0]=150,[1]=40};return 2 end
assert(not E:TransferLumber(0,1,10))
assert(old[0]==100 and old[1]==20 and E.playerLumber[0]==150 and E.playerLumber[1]==40)
`));

for (const [label, expression] of [
  ['string', "'100'"], ['boolean', 'true'], ['false', 'false'], ['negative', '-1'],
  ['fraction', '100.5'], ['NaN', '0/0'], ['infinity', 'math.huge'],
]) for (const player of [0, 1]) {
  test(`invalid ${label} total for player ${player} rejects before either ledger assignment`, () => lua(`
local original0,original1=E.playerLumber[0],E.playerLumber[1]
E.playerLumber[${player}]=${expression}
local ok,accepted=pcall(E.TransferLumber,E,0,1,10)
assert(ok and accepted==false,'invalid ledger must reject safely')
assert(E.playerLumber[${1-player}]==${player === 0 ? 'original1' : 'original0'},'peer ledger changed on rejection')
assert(E:GetBonusLumber(0)==30 and E:GetBonusLumber(1)==7 and nativeWrites==0)
`));
}

for (const player of [0, 1]) {
  test(`protected subset exceeding total for player ${player} cannot fund a transfer`, () => lua(`
E.playerBonusLumber[${player}]=200
assert(not E:TransferLumber(0,1,10))
assert(E:GetLumber(0)==100 and E:GetLumber(1)==20)
`));
}

test('registered event uses the same settlement and preserves restricted balances during UI outage', () => lua(`
E.GetExchangeLumberAmounts=function()error('quote not ready')end
listeners.enfos_transfer_lumber(0,{PlayerID=0,recipient_id=1,amount=10})
balances(90,30);assert(E.pendingPublications[0] and E.pendingPublications[1])
`));

test('disconnected recipients remain eligible; disconnected senders and hostile teams do not', () => lua(`
states[1]=3;transfer()
states[0]=3;assert(not E:TransferLumber(0,1,10));balances(90,30)
states[0]=2;teams[1]=3;assert(not E:TransferLumber(0,1,10));balances(90,30)
`));

test('terminal requests reject without publication or retained participant locks', () => lua(`
local attempts=0;CustomNetTables.SetTableValue=function()attempts=attempts+1 end
phase=11;assert(not E:TransferLumber(0,1,10));assert(attempts==0);balances(100,20)
assert(not E.activeLumberTransfers or next(E.activeLumberTransfers)==nil)
`));

test('pause rejects without debit and unpause permits the next request', () => lua(`
local attempts=0;CustomNetTables.SetTableValue=function()attempts=attempts+1 end
paused=true;assert(not E:TransferLumber(0,1,10));assert(attempts==0);balances(100,20)
paused=false;transfer()
`));

for (const player of [0, 1]) test(`unrepresentable currency delta for player ${player} cannot destroy or mint Lumber`, () => lua(`
E.playerLumber[${player}]=1e100
assert(not E:TransferLumber(0,1,10))
assert(E.playerLumber[${1-player}]==${player === 0 ? 20 : 100})
`));

for (const [label, value] of [['false','false'],['string',"'7'"],['fraction','0.5'],['negative','-1'],['NaN','0/0']]) {
 for (const player of [0, 1]) test(`invalid ${label} protected balance for player ${player} cannot change either total`, () => lua(`
E.playerBonusLumber[${player}]=${value}
assert(not E:TransferLumber(0,1,10))
assert(E.playerLumber[0]==100 and E.playerLumber[1]==20)
`));
}

test('same-match Init during an observer retains the in-flight guard without resetting balances', () => lua(`
local entered=false
CustomNetTables.SetTableValue=function()
 if entered then return end
 entered=true;E:Init();assert(not E:TransferLumber(0,1,1));entered=false
end
transfer();assert(next(E.activeLumberTransfers)==nil)
`));

test('unrelated players can transfer while another pair is publishing', () => lua(`
teams[3]=2;states[3]=2;E.playerLumber[2]=50;E.playerLumber[3]=0
local entered=false
CustomNetTables.SetTableValue=function(_,_,key)
 if entered or key~='0' then return end
 entered=true;assert(E:TransferLumber(2,3,5));entered=false
end
transfer();assert(E.playerLumber[2]==45 and E.playerLumber[3]==5)
`));

(historical ? test.skip : test)('match configuration records the revised Lumber transfer contract', () => lua(`
assert(require('waves/balance_config').Snapshot('normal',1,1).lumberTransferVersion=='lumber-transfer-settlement-2026-11-28-1')
`));

test('shared publication recovery isolates a broken builder from another player and never replays payments', () => lua(`
E.pendingPublications={[0]=true,[1]=true}
local original=E.GetExchangeLumberAmounts
E.GetExchangeLumberAmounts=function(self,id,n)if id==0 then error('quote down')end;return original(self,id,n)end
local ok,result=pcall(E.RetryPublications,E)
assert(ok and result==false and E.pendingPublications[0] and not E.pendingPublications[1])
balances(100,20)
`));

test('direct Lumber reward commits through logging and builder failure for later data-only recovery', () => lua(`
Log.Info=function()error('log sink down')end
local original=E.GetExchangeLumberAmounts
E.GetExchangeLumberAmounts=function()error('quote down')end
local ok,total=pcall(E.ModifyLumber,E,0,9,'boss_clear_wave_5')
assert(ok and total==109);balances(109,20);assert(E.pendingPublications[0])
E.GetExchangeLumberAmounts=original;E:RetryPublications();balances(109,20)
`));
