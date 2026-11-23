function OpenMatchReport() { $("#MatchReportDialog").RemoveClass("Hidden"); }
function CloseMatchReport() { $("#MatchReportDialog").AddClass("Hidden"); }

(function () {
    "use strict";
    var opened = false;
    var scheduled = false;

    function localize(key) { return $.Localize("#enfos_report_" + key); }
    function label(parent, text, className) {
        var panel = $.CreatePanel("Label", parent, "");
        panel.text = text;
        panel.AddClass(className);
        return panel;
    }
    function time(value) {
        if (Number(value) < 0) return localize("pending");
        var total = Math.floor(Number(value) || 0);
        return Math.floor(total / 60) + ":" + (total % 60 < 10 ? "0" : "") + total % 60;
    }
    function metric(parent, key, value) {
        var row = $.CreatePanel("Panel", parent, "");
        row.AddClass("ReportMetric");
        label(row, localize(key), "MetricName");
        label(row, String(value), "MetricValue");
    }
    function row(parent, wave, details, value) {
        var panel = $.CreatePanel("Panel", parent, "");
        panel.AddClass("ReportRow");
        label(panel, localize("wave") + " " + wave, "WaveColumn");
        label(panel, details, "DetailsColumn");
        label(panel, value, "ValueColumn");
    }
    function renderTeam(parent, team, status) {
        var summary = CustomNetTables.GetTableValue("match_report", "team_" + team);
        if (!summary) return;
        var panel = $.CreatePanel("Panel", parent, "");
        panel.AddClass("ReportTeam");
        panel.AddClass(team === 2 ? "Radiant" : "Dire");
        var name = localize(team === 2 ? "radiant" : "dire");
        if (Number(status.winner) > 0) name += " — " + localize(Number(status.winner) === team ? "victory" : "defeat");
        label(panel, name, "ReportTeamTitle");
        if (Number(summary.players) === 0) {
            label(panel, localize("no_defenders"), "ReportEmpty");
            return;
        }
        metric(panel, "reached_wave", summary.reached_wave);
        metric(panel, "life_lost", summary.life_lost);
        metric(panel, "worst_wave", Number(summary.worst_wave) > 0 ? summary.worst_wave : localize("none"));
        metric(panel, "first_ascended", Number(summary.first_ascended_s) >= 0 ? time(summary.first_ascended_s) : localize("none"));
        label(panel, localize("lane_losses"), "ReportSection");
        ["left", "right", "center", "unknown"].forEach(function (lane) {
            if (lane !== "unknown" || Number(summary[lane]) > 0) metric(panel, lane, summary[lane] || 0);
        });
        label(panel, localize("wave_losses"), "ReportSection");
        var losses = 0;
        var bosses = [];
        for (var wave = 1; wave <= 60; wave++) {
            var data = CustomNetTables.GetTableValue("match_report", team + "_" + wave);
            if (!data) continue;
            if (Number(data.life_lost) > 0) {
                var lanes = ["left", "right", "center", "unknown"].filter(function (lane) {
                    return Number(data[lane]) > 0;
                }).map(function (lane) { return localize(lane) + " " + data[lane]; });
                row(panel, wave, lanes.join(" / "), "−" + data.life_lost);
                losses++;
            }
            if (data.boss_name) bosses.push(data);
        }
        if (!losses) label(panel, localize("none"), "ReportEmpty");
        label(panel, localize("boss_times"), "ReportSection");
        bosses.forEach(function (boss) {
            var result = Number(boss.boss_kill_s) >= 0 ? time(boss.boss_kill_s) : localize(Number(boss.leaked) > 0 ? "escaped" : "pending");
            row(panel, boss.wave, $.Localize("#" + boss.boss_name), result);
        });
        if (!bosses.length) label(panel, localize("none"), "ReportEmpty");
    }
    function render() {
        scheduled = false;
        var status = CustomNetTables.GetTableValue("match_report", "status");
        if (!status || Number(status.ready) !== 1) return;
        $("#OpenMatchReport").RemoveClass("Hidden");
        $("#MatchReportResult").text = localize("result_" + status.result) + " · " + time(status.duration_s);
        var teams = $("#MatchReportTeams");
        teams.RemoveAndDeleteChildren();
        renderTeam(teams, 2, status);
        renderTeam(teams, 3, status);
        if (!opened) {
            opened = true;
            OpenMatchReport();
        }
    }
    function scheduleRender() {
        if (scheduled) return;
        scheduled = true;
        $.Schedule(0.05, render);
    }
    CustomNetTables.SubscribeNetTableListener("match_report", scheduleRender);
    scheduleRender();
})();
