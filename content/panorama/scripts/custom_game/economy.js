"use strict";

var g_EconomyPanelOpen = false;
var g_EconomyTeammateSignature = null;
var g_EconomyDraftOwner = null;
var g_EconomyTransferDrafts = {};
var g_EconomyGoldButtons = [];

function EconomyNativePaymentPending() {
	var data = CustomNetTables.GetTableValue("economy_state", String(Players.GetLocalPlayer()));
	return data && (data.currency_pending === 1 || data.tome_pending === 1);
}

function EconomyText(token, values) {
	var text = $.Localize("#" + token);
	for (var key in values) text = text.split("{" + key + "}").join(String(values[key]));
	return text;
}

function ToggleEconomyPanel() {
	var panel = $("#EconomyPanel");
	if (!panel) return;
	g_EconomyPanelOpen = !g_EconomyPanelOpen;
	panel.SetHasClass("Hidden", !g_EconomyPanelOpen);
	if (g_EconomyPanelOpen) {
		RefreshEconomyState();
		UpdateTeammateList();
	}
}

function RefreshEconomyState() {
	var localPlayerId = Players.GetLocalPlayer();
	var data = CustomNetTables.GetTableValue("economy_state", String(localPlayerId));
	if (data) OnEconomyStateChanged("economy_state", String(localPlayerId), data);
}

function ConvertGoldToLumber(amount) {
	if (EconomyNativePaymentPending()) return;
	GameEvents.SendCustomGameEventToServer("enfos_convert_gold_to_lumber", {
		amount: amount || 1000
	});
}

function ConvertLumberToGold(amount) {
	if (EconomyNativePaymentPending()) return;
	GameEvents.SendCustomGameEventToServer("enfos_convert_lumber_to_gold", {
		amount: amount || 10
	});
}

function BuyTome(tomeType) {
	var data = CustomNetTables.GetTableValue("economy_state", String(Players.GetLocalPlayer()));
	if (data && (data.tome_pending === 1 || data.currency_pending === 1)) return;
	GameEvents.SendCustomGameEventToServer("enfos_buy_tome", {
		tome_type: tomeType
	});
}

function TransferGold(recipientId, amount) {
	if (EconomyNativePaymentPending()) return;
	GameEvents.SendCustomGameEventToServer("enfos_transfer_gold", {
		recipient_id: recipientId,
		amount: amount
	});
}

function TransferLumber(recipientId, amount) {
	GameEvents.SendCustomGameEventToServer("enfos_transfer_lumber", {
		recipient_id: recipientId,
		amount: amount
	});
}

function TransferCustomResource(recipientId, currency, entry) {
	var text = String(entry.text || "").trim();
	var amount = Number(text);
	if (!/^[0-9]+$/.test(text) || amount < 1 || amount > 100000000) {
		GameEvents.SendEventClientSide("dota_hud_error_message", {
			splitscreenplayer: 0, reason: 80, message: "#enfos_economy_invalid_amount"
		});
		return;
	}
	if (currency === "gold") TransferGold(recipientId, amount);
	if (currency === "lumber") TransferLumber(recipientId, amount);
}

function AddCustomTransferControls(row, recipientId) {
	var controls = $.CreatePanel("Panel", row, "");
	controls.AddClass("CustomTransferRow");
	var label = $.CreatePanel("Label", controls, "");
	label.AddClass("TransferAmountLabel");
	label.text = $.Localize("#enfos_economy_custom_amount");
	var entry = $.CreatePanel("TextEntry", controls, "TransferAmount_" + recipientId);
	entry.AddClass("TransferAmountEntry");
	entry.SetMaxChars(32);
	entry.text = g_EconomyTransferDrafts[recipientId] || "";
	entry.SetPanelEvent("ontextentrychange", function() { g_EconomyTransferDrafts[recipientId] = entry.text; });
	entry.RaiseChangeEvents(true);
	["gold", "lumber"].forEach(function(currency) {
		var button = $.CreatePanel("Button", controls, (currency === "gold" ? "CustomGold_" : "CustomLumber_") + recipientId);
		button.AddClass("TransferBtn");
		button.AddClass(currency === "gold" ? "Gold" : "Lumber");
		button.AddClass("CustomTransferBtn");
		if (currency === "gold") {
			g_EconomyGoldButtons.push(button);
			button.enabled = !EconomyNativePaymentPending();
		}
		var title = $.CreatePanel("Label", button, "");
		title.text = $.Localize("#enfos_economy_custom_" + currency);
		button.SetPanelEvent("onactivate", function() { TransferCustomResource(recipientId, currency, entry); });
	});
}

function OnEconomyStateChanged(table_name, key, data) {
	var localPlayerId = Players.GetLocalPlayer();
	if (key !== localPlayerId.toString() || !data) return;

	// Update Lumber Counter
	var lumberLabel = $("#LumberAmount");
	if (lumberLabel) {
		lumberLabel.text = (data.lumber || 0).toString();
	}
	var bonus = Number(data.lumber_bonus) || 0;
	var normal = data.lumber_convertible === undefined ? data.lumber || 0 : data.lumber_convertible;
	var bonusLabel = $("#BonusLumberLabel");
	var normalLabel = $("#ConvertibleLumberLabel");
	if (bonusLabel) {
		bonusLabel.text = EconomyText("enfos_economy_bonus_lumber", {bonus: bonus});
		bonusLabel.SetHasClass("Hidden", bonus <= 0);
	}
	if (normalLabel) {
		normalLabel.text = EconomyText("enfos_economy_convertible_lumber", {normal: normal});
		normalLabel.SetHasClass("Hidden", bonus <= 0);
	}
	var goldQuote = $("#GoldToLumberLabel");
	if (goldQuote) goldQuote.text = EconomyText(data.gold_to_lumber_bonus > 0
		? "enfos_economy_exchange_gold_bonus" : "enfos_economy_exchange_gold",
		{gold: data.gold_to_lumber_gold || 1000, normal: data.gold_to_lumber_base || 10,
			bonus: data.gold_to_lumber_bonus || 0});
	var lumberQuote = $("#LumberToGoldLabel");
	if (lumberQuote) lumberQuote.text = EconomyText("enfos_economy_exchange_lumber",
		{lumber: data.lumber_to_gold_lumber || 10, gold: data.lumber_to_gold_gold || 900});

	// Update Tome Labels with dynamic escalating costs
	var pendingTome = data.tome_pending === 1;
	var pendingCurrency = data.currency_pending === 1;
	var pendingNative = pendingTome || pendingCurrency;
	["#ConvertGoldBtn", "#ConvertLumberBtn"].forEach(function(id) {
		var button = $(id);
		if (button) button.enabled = !pendingNative;
	});
	g_EconomyGoldButtons.forEach(function(button) { button.enabled = !pendingNative; });
	var currencyLabel = $("#CurrencyPendingLabel");
	if (currencyLabel) currencyLabel.SetHasClass("Hidden", !pendingCurrency);
	["#BuyStrTomeBtn", "#BuyAgiTomeBtn", "#BuyIntTomeBtn"].forEach(function(id) {
		var button = $(id);
		if (button) button.enabled = !pendingNative;
	});
	var pendingLabel = $("#TomePendingLabel");
	if (pendingLabel) pendingLabel.SetHasClass("Hidden", !pendingTome);
	var strLabel = $("#StrTomeLabel");
	if (strLabel && data.tome_str_cost) {
		strLabel.text = $.Localize("#enfos_economy_str") + " +2 (" + data.tome_str_cost + "g) [" + (data.tome_str_count || 0) + "]";
	}

	var agiLabel = $("#AgiTomeLabel");
	if (agiLabel && data.tome_agi_cost) {
		agiLabel.text = $.Localize("#enfos_economy_agi") + " +2 (" + data.tome_agi_cost + "g) [" + (data.tome_agi_count || 0) + "]";
	}

	var intLabel = $("#IntTomeLabel");
	if (intLabel && data.tome_int_cost) {
		intLabel.text = $.Localize("#enfos_economy_int") + " +2 (" + data.tome_int_cost + "g) [" + (data.tome_int_count || 0) + "]";
	}
}

function UpdateTeammateList() {
	var container = $("#TeammateList");
	if (!container) return;

	var localPlayerId = Players.GetLocalPlayer();
	var localTeam = Players.GetTeam(localPlayerId);
	var teammates = [];
	if (localPlayerId >= 0 && (localTeam === 2 || localTeam === 3)) {
		var playerIds = (Game.GetPlayerIDsOnTeam(localTeam) || []).slice().sort(function(a, b) { return a - b; });
		for (var i = 0; i < playerIds.length; ++i) {
			var pid = playerIds[i];
			if (pid === localPlayerId) continue;
			teammates.push({id: pid, name: Players.GetPlayerName(pid) || ($.Localize("#enfos_player") + " " + pid)});
		}
	}
	var signature = JSON.stringify([localPlayerId, localTeam, teammates]);
	if (signature === g_EconomyTeammateSignature) return;
	g_EconomyTeammateSignature = signature;
	var owner = localPlayerId + ":" + localTeam;
	if (owner !== g_EconomyDraftOwner) g_EconomyTransferDrafts = {};
	g_EconomyDraftOwner = owner;
	var drafts = {};
	for (var k = 0; k < teammates.length; k++) drafts[teammates[k].id] = g_EconomyTransferDrafts[teammates[k].id] || "";
	g_EconomyTransferDrafts = drafts;
	container.RemoveAndDeleteChildren();
	g_EconomyGoldButtons = [];

	for (var j = 0; j < teammates.length; ++j) {
		var pid = teammates[j].id;

		var row = $.CreatePanel("Panel", container, "TeammateRow_" + pid);
		row.AddClass("TeammateRow");
		var header = $.CreatePanel("Panel", row, "");
		header.AddClass("TeammateHeader");

		var nameLabel = $.CreatePanel("Label", header, "");
		nameLabel.AddClass("TeammateName");
		nameLabel.text = teammates[j].name;

		// Gold send buttons
		var goldBtn500 = $.CreatePanel("Button", header, "");
		goldBtn500.AddClass("TransferBtn Gold");
		g_EconomyGoldButtons.push(goldBtn500);
		goldBtn500.enabled = !EconomyNativePaymentPending();
		var g500Lbl = $.CreatePanel("Label", goldBtn500, "");
		g500Lbl.text = EconomyText("enfos_economy_transfer_gold", {amount: 500});
		(function(targetId) {
			goldBtn500.SetPanelEvent("onactivate", function() {
				TransferGold(targetId, 500);
			});
		})(pid);

		// Lumber send buttons
		var lumBtn10 = $.CreatePanel("Button", header, "");
		lumBtn10.AddClass("TransferBtn Lumber");
		var l10Lbl = $.CreatePanel("Label", lumBtn10, "");
		l10Lbl.text = EconomyText("enfos_economy_transfer_lumber", {amount: 10});
		(function(targetId) {
			lumBtn10.SetPanelEvent("onactivate", function() {
				TransferLumber(targetId, 10);
			});
		})(pid);
		AddCustomTransferControls(row, pid);
	}
}

(function() {
	CustomNetTables.SubscribeNetTableListener("economy_state", OnEconomyStateChanged);

	RefreshEconomyState();
	var lastPlayerId = Players.GetLocalPlayer();
	function RefreshEconomyUI() {
		var localPlayerId = Players.GetLocalPlayer();
		if (g_EconomyPanelOpen || localPlayerId !== lastPlayerId) RefreshEconomyState();
		lastPlayerId = localPlayerId;
		if (g_EconomyPanelOpen) UpdateTeammateList();
		$.Schedule(1.0, RefreshEconomyUI);
	}
	$.Schedule(1.0, RefreshEconomyUI);
})();
