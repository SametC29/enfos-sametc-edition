"use strict";

var g_LocalPlayerVote = 0;
var g_ActiveVoteData = null;
var g_BoonIdentity = null;

function BoonSecondsRemaining() {
	return g_ActiveVoteData ? Math.max(0, (Number(g_ActiveVoteData.expires_at) || 0) - Game.GetGameTime()) : 0;
}

function VoteForCard(cardIndex) {
	var playerId = Players.GetLocalPlayer();
	if (g_BoonIdentity !== playerId + ":" + Players.GetTeam(playerId)) return;
	if (!g_ActiveVoteData || BoonSecondsRemaining() <= 0 || (cardIndex !== 1 && cardIndex !== 2)) return;
	g_LocalPlayerVote = cardIndex;
	GameEvents.SendCustomGameEventToServer("enfos_cast_boon_vote", {
		card_index: cardIndex,
		vote_wave: g_ActiveVoteData.wave
	});
	UpdateVoteButtons();
}

function UpdateVoteButtons() {
	var canVote = !!g_ActiveVoteData && BoonSecondsRemaining() > 0;
	var btn1 = $("#VoteBtn1");
	var btn2 = $("#VoteBtn2");
	var lbl1 = $("#VoteBtnLabel1");
	var lbl2 = $("#VoteBtnLabel2");

	if (btn1 && lbl1) {
		btn1.enabled = canVote;
		btn1.SetHasClass("Selected", g_LocalPlayerVote === 1);
		lbl1.text = $.Localize(g_LocalPlayerVote === 1 ? "#enfos_boon_selected" : "#enfos_boon_vote_button");
	}
	if (btn2 && lbl2) {
		btn2.enabled = canVote;
		btn2.SetHasClass("Selected", g_LocalPlayerVote === 2);
		lbl2.text = $.Localize(g_LocalPlayerVote === 2 ? "#enfos_boon_selected" : "#enfos_boon_vote_button");
	}
}

function UpdateBoonTimer() {
	var remaining = BoonSecondsRemaining();
	$("#TimerNumber").text = g_ActiveVoteData ? Math.ceil(remaining) + $.Localize("#enfos_seconds_short") : "";
	var duration = g_ActiveVoteData ? Number(g_ActiveVoteData.expires_at) - Number(g_ActiveVoteData.started_at) : 0;
	$("#TimerBar").style.width = (duration > 0 ? Math.min(100, remaining / duration * 100) : 0) + "%";
	UpdateVoteButtons();
}

function RenderBoonCard(index, vote, stacks) {
	var key = "card" + index;
	var id = vote[key + "_id"];
	$("#Card" + index + "Title").text = $.Localize("#enfos_boon_" + id);
	$("#Card" + index + "Desc").text = $.Localize("#enfos_boon_" + id + "_desc");
	var cap = Number(vote[key + "_max_stacks"]) || 0;
	$("#Card" + index + "Stacks").text = $.Localize("#enfos_boon_current") + ": " + ((stacks && stacks[id]) || 0) + (cap > 0 ? " / " + cap : "");
	var category = vote[key + "_category"];
	$("#Card" + index + "Category").text = category ? $.Localize("#enfos_boon_" + category) : "";
	var unique = vote[key + "_unique"] === true || Number(vote[key + "_unique"]) === 1;
	var tag = $("#Card" + index + "Tag");
	tag.SetHasClass("Hidden", !unique && category !== "pact");
	tag.text = $.Localize(category === "pact" ? "#enfos_boon_pact_tag" : "#enfos_boon_unique_tag");
}

function OnBoonStateChanged(table_name, key, data) {
	var localPlayerId = Players.GetLocalPlayer();
	var localTeam = Players.GetTeam(localPlayerId);
	var expectedKey = "team_" + localTeam;

	if (key !== expectedKey || !data) return;
	g_BoonIdentity = localPlayerId + ":" + localTeam;

	var dialog = $("#BoonVoteDialog");
	if (!dialog) return;

	var activeVote = data.active_vote;
	if (!activeVote) {
		dialog.AddClass("Hidden");
		g_ActiveVoteData = null;
		g_LocalPlayerVote = 0;
		UpdateBoonTimer();
		return;
	}

	g_ActiveVoteData = activeVote;
	g_LocalPlayerVote = 0;
	dialog.RemoveClass("Hidden");

	RenderBoonCard(1, activeVote, data.stacks);
	RenderBoonCard(2, activeVote, data.stacks);

	// Tally votes
	var votes1 = 0;
	var votes2 = 0;
	if (activeVote.votes) {
		for (var pid in activeVote.votes) {
			var choice = activeVote.votes[pid];
			if (choice === 1) votes1++;
			else if (choice === 2) votes2++;
			if (Number(pid) === localPlayerId) {
				g_LocalPlayerVote = choice;
			}
		}
	}

	$("#Card1VoteTally").text = votes1 + " " + $.Localize("#enfos_boon_votes");
	$("#Card2VoteTally").text = votes2 + " " + $.Localize("#enfos_boon_votes");
	UpdateBoonTimer();
}

function RefreshBoonUI() {
	var playerId = Players.GetLocalPlayer();
	var team = Players.GetTeam(playerId);
	var identity = playerId + ":" + team;
	if (identity !== g_BoonIdentity) {
		g_BoonIdentity = identity;
		var key = "team_" + team;
		var data = (playerId >= 0 && (team === 2 || team === 3)) ? CustomNetTables.GetTableValue("boon_state", key) : null;
		OnBoonStateChanged("boon_state", key, data || {});
	}
	UpdateBoonTimer();
	// One callback chain per panel, including identity recovery while no vote is open.
	if ($.Schedule) $.Schedule(g_ActiveVoteData && BoonSecondsRemaining() > 0 ? 0.1 : 1, RefreshBoonUI);
}

(function() {
	CustomNetTables.SubscribeNetTableListener("boon_state", OnBoonStateChanged);

	RefreshBoonUI();
})();
