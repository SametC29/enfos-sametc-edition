function ToggleGuide() {
    GameEvents.SendEventClientSide("enfos_toggle_welcome_guide", {});
}

function ToggleEnfosScoreboard() {
    if (typeof GameUI !== "undefined" && GameUI.CustomUIConfig && GameUI.CustomUIConfig().toggle_custom_scoreboard) {
        GameUI.CustomUIConfig().toggle_custom_scoreboard();
    }
}

(function () {
    function orderedValues(table) {
        return Object.keys(table || {}).sort(function (a, b) { return Number(a) - Number(b); })
            .map(function (key) { return table[key]; });
    }

    function EnfosPassiveForHero(heroIdx) {
        if (!(heroIdx > 0) || typeof Entities === "undefined" || !Entities.GetUnitName ||
            !Entities.GetAbilityByName || typeof CustomNetTables === "undefined") return "";
        var heroName = Entities.GetUnitName(heroIdx);
        var roles = ["Tank", "Fighter", "Carry", "Mage", "Support"];
        // Reuse the server roster already published for selection. Runtime slot order
        // can change; resolve the authored fifth ability by name and verify ownership.
        for (var i = 0; i < roles.length; i++) {
            var chunk = CustomNetTables.GetTableValue("hero_selection_state", "roster_" + roles[i]);
            var heroes = orderedValues(chunk && chunk.heroes);
            for (var j = 0; j < heroes.length; j++) {
                if (heroes[j].id !== heroName) continue;
                var passive = orderedValues(heroes[j].abilities)[4];
                return passive && Entities.GetAbilityByName(heroIdx, passive) >= 0 ? passive : "";
            }
        }
        return "";
    }

    // Hide native Dota 2 top bar clutter (Day/Night sun/moon, default timer, 0-0 scores)
    function HideNativeTopBarClutter() {
        var hudRoot = ($.GetContextPanel && typeof $.GetContextPanel === "function") ? $.GetContextPanel().GetParent() : null;
        while (hudRoot && hudRoot.GetParent()) {
            hudRoot = hudRoot.GetParent();
        }
        if (!hudRoot) return;

        var nativeElementsToCollapse = [
            "TimeOfDay",
            "TimeOfDayBG",
            "DayGlow",
            "NightGlow",
            "GameTime",
            "TopBarRadiantScore",
            "TopBarDireScore",
            "RadiantScore",
            "DireScore",
            "RadiantScoreContainer",
            "DireScoreContainer"
        ];

        nativeElementsToCollapse.forEach(function (id) {
            var el = hudRoot.FindChildTraverse(id);
            if (el) {
                el.style.visibility = "collapse";
            }
        });
    }

    if ($.Schedule) {
        HideNativeTopBarClutter();
        $.Schedule(1.0, HideNativeTopBarClutter);
        $.Schedule(3.0, HideNativeTopBarClutter);
    }

    function formatTime(seconds) {
        var s = Math.max(0, Math.floor(seconds || 0));
        var m = Math.floor(s / 60);
        var rem = s % 60;
        return (m < 10 ? "0" : "") + m + ":" + (rem < 10 ? "0" : "") + rem;
    }

    function update() {
        var s = (typeof CustomNetTables !== "undefined") ? CustomNetTables.GetTableValue("wave_info", "status") : null;
        var life = (typeof CustomNetTables !== "undefined") ? CustomNetTables.GetTableValue("wave_info", "team_life") : null;

        // Update Wave Title & Timer
        if (s) {
            var waveNum = s.next_wave || s.current_wave || 1;
            var maxWaves = s.max_waves || 60;
            var isBoss = s.is_boss === true || Number(s.is_boss) === 1;

            var titleLabel = $("#TopWaveTitle");
            var badgePanel = $("#WaveCenterBadge");
            if (titleLabel) {
                if (isBoss) {
                    titleLabel.text = $.Localize("#enfos_hud_boss") + ": " + $.Localize("#enfos_sametc_wave") + " " + waveNum;
                    if (badgePanel) badgePanel.SetHasClass("IsBossWave", true);
                } else {
                    titleLabel.text = $.Localize("#enfos_sametc_wave") + " " + waveNum + " / " + maxWaves;
                    if (badgePanel) badgePanel.SetHasClass("IsBossWave", false);
                }
            }

            var timerLabel = $("#TopWaveTimer");
            if (timerLabel) {
                var timerSec = Number(s.state_timer) || 0;
                if (timerSec > 0 && s.state !== "VICTORY") {
                    timerLabel.text = $.Localize("#enfos_hud_next") + " " + formatTime(timerSec);
                } else if (s.state === "VICTORY") {
                    timerLabel.text = $.Localize("#enfos_wave_state_victory");
                } else {
                    timerLabel.text = "00:00";
                }
            }
        }

        // Update Team Life (Starts at 100)
        if (life) {
            var radLife = Math.max(0, Number(life.goodguys !== undefined ? life.goodguys : 100));
            var direLife = Math.max(0, Number(life.badguys !== undefined ? life.badguys : 100));

            var radNum = $("#RadiantLifeNumber");
            var radFill = $("#RadiantLifeBarFill");
            var radBox = $("#RadiantLifeContainer");
            if (radNum) radNum.text = radLife;
            if (radFill) radFill.style.width = Math.min(100, radLife) + "%";
            if (radBox) radBox.SetHasClass("LowLife", radLife <= 25);

            var direNum = $("#DireLifeNumber");
            var direFill = $("#DireLifeBarFill");
            var direBox = $("#DireLifeContainer");
            if (direNum) direNum.text = direLife;
            if (direFill) direFill.style.width = Math.min(100, direLife) + "%";
            if (direBox) direBox.SetHasClass("LowLife", direLife <= 25);
        }
    }

    // Update Bottom-Left SV / RET display
    function UpdateEnfosQuickStats() {
        var localPlayerId = (typeof Players !== "undefined" && Players.GetLocalPlayer) ? Players.GetLocalPlayer() : 0;
        var heroIdx = (typeof Players !== "undefined" && Players.GetPlayerHeroEntityIndex) ? Players.GetPlayerHeroEntityIndex(localPlayerId) : null;
        var level = (heroIdx && typeof Entities !== "undefined" && Entities.GetLevel) ? Entities.GetLevel(heroIdx) : 1;

        var stats = (typeof CustomNetTables !== "undefined") ? CustomNetTables.GetTableValue("player_stats", String(localPlayerId)) : null;
        var retKills = (stats && stats.kills != null) ? stats.kills : ((typeof Players !== "undefined" && Players.GetLastHits) ? Players.GetLastHits(localPlayerId) : 0);

        var svLabel = $("#EnfosQuickStatSV");
        if (svLabel) svLabel.text = String(level);
        var retLabel = $("#EnfosQuickStatRET");
        if (retLabel) retLabel.text = String(retKills);

        // Augment / replace native Dota #quickstats
        var hudRoot = ($.GetContextPanel && typeof $.GetContextPanel === "function") ? $.GetContextPanel().GetParent() : null;
        while (hudRoot && hudRoot.GetParent()) {
            hudRoot = hudRoot.GetParent();
        }
        if (hudRoot) {
            var quickstats = hudRoot.FindChildTraverse("quickstats");
            if (quickstats) {
                if (quickstats.GetChildCount) {
                    for (var c = 0; c < quickstats.GetChildCount(); c++) {
                        var ch = quickstats.GetChild(c);
                        if (ch && ch.id !== "EnfosQuickStats") {
                            ch.style.visibility = "collapse";
                        }
                    }
                }
                var kda = quickstats.FindChildTraverse("KDAContainer");
                if (kda) kda.style.visibility = "collapse";
                var lasthit = quickstats.FindChildTraverse("LastHitContainer");
                if (lasthit) lasthit.style.visibility = "collapse";
                var indStats = quickstats.FindChildTraverse("IndividualStats");
                if (indStats) indStats.style.visibility = "collapse";

                var enfosStats = quickstats.FindChildTraverse("EnfosQuickStats");
                if (!enfosStats && $.CreatePanel) {
                    enfosStats = $.CreatePanel("Panel", quickstats, "EnfosQuickStats");
                    enfosStats.style.flowChildren = "down";
                    enfosStats.style.verticalAlign = "center";
                    enfosStats.style.horizontalAlign = "center";
                    enfosStats.style.padding = "2px 6px";

                    var rowSV = $.CreatePanel("Panel", enfosStats, "RowSV");
                    rowSV.style.flowChildren = "right";
                    var lblSVTitle = $.CreatePanel("Label", rowSV, "");
                    lblSVTitle.text = $.Localize("#enfos_hud_level")+": ";
                    lblSVTitle.style.color = "#64b5f6";
                    lblSVTitle.style.fontSize = "13px";
                    lblSVTitle.style.fontWeight = "bold";

                    var lblSVVal = $.CreatePanel("Label", rowSV, "EnfosValSV");
                    lblSVVal.text = "1";
                    lblSVVal.style.color = "#ffffff";
                    lblSVVal.style.fontSize = "13px";
                    lblSVVal.style.fontWeight = "bold";

                    var rowRET = $.CreatePanel("Panel", enfosStats, "RowRET");
                    rowRET.style.flowChildren = "right";
                    rowRET.style.marginTop = "2px";
                    var lblRETTitle = $.CreatePanel("Label", rowRET, "");
                    lblRETTitle.text = $.Localize("#enfos_hud_kills")+": ";
                    lblRETTitle.style.color = "#f6c177";
                    lblRETTitle.style.fontSize = "13px";
                    lblRETTitle.style.fontWeight = "bold";

                    var lblRETVal = $.CreatePanel("Label", rowRET, "EnfosValRET");
                    lblRETVal.text = "0";
                    lblRETVal.style.color = "#ffffff";
                    lblRETVal.style.fontSize = "13px";
                    lblRETVal.style.fontWeight = "bold";
                }
                if (enfosStats) {
                    var vSV = enfosStats.FindChildTraverse("EnfosValSV");
                    if (vSV) vSV.text = String(level);
                    var vRET = enfosStats.FindChildTraverse("EnfosValRET");
                    if (vRET) vRET.text = String(retKills);
                }
            }
        }
    }

    // Update Hero Passive / Innate Skill UI in native #InnateDisplay
    function UpdateInnatePassiveDisplay() {
        var localPlayerId = (typeof Players !== "undefined" && Players.GetLocalPlayer) ? Players.GetLocalPlayer() : 0;
        var heroIdx = (typeof Players !== "undefined" && Players.GetPlayerHeroEntityIndex) ? Players.GetPlayerHeroEntityIndex(localPlayerId) : null;
        var innate = EnfosPassiveForHero(heroIdx);

        // Hook native Dota #InnateDisplay
        var hudRoot = ($.GetContextPanel && typeof $.GetContextPanel === "function") ? $.GetContextPanel().GetParent() : null;
        while (hudRoot && hudRoot.GetParent()) {
            hudRoot = hudRoot.GetParent();
        }
        if (hudRoot) {
            var innateDisplay = hudRoot.FindChildTraverse("InnateDisplay");
            if (innateDisplay) {
                var icon = innateDisplay.FindChildTraverse("EnfosInnateIcon");
                if (!innate) {
                    if (icon && icon.abilityname) {
                        icon.abilityname = "";
                        icon.style.visibility = "collapse";
                        icon.ClearPanelEvent("onmouseover");
                        icon.ClearPanelEvent("onmouseout");
                        $.DispatchEvent("DOTAHideAbilityTooltip");
                        var previousNative = innateDisplay.FindChildTraverse("InnateIcon");
                        var previousFacet = innateDisplay.FindChildTraverse("FacetIcon");
                        if (previousNative) previousNative.style.visibility = "";
                        if (previousFacet) previousFacet.style.visibility = "";
                    }
                    return;
                }
                if (icon && icon.abilityname && icon.abilityname !== innate) {
                    $.DispatchEvent("DOTAHideAbilityTooltip");
                }
                innateDisplay.RemoveClass("HasNothing");
                innateDisplay.style.visibility = "visible";

                // Hide generic droplet facet icon
                var facetIcon = innateDisplay.FindChildTraverse("FacetIcon");
                if (facetIcon) {
                    facetIcon.style.visibility = "collapse";
                }

                var nativeIcon = innateDisplay.FindChildTraverse("InnateIcon");
                if(nativeIcon) nativeIcon.style.visibility="collapse";
                if(!icon) {
                    icon=$.CreatePanel("DOTAAbilityImage",innateDisplay,"EnfosInnateIcon");
                    icon.style.width="36px";icon.style.height="36px";
                    icon.style.horizontalAlign="center";icon.style.verticalAlign="center";
                }
                if (icon) {
                    icon.abilityname = innate;
                    icon.style.visibility = "visible";
                    (function (ic, inName) {
                        ic.SetPanelEvent("onmouseover", function () {
                            if (typeof $.DispatchEvent === "function") $.DispatchEvent("DOTAShowAbilityTooltip", ic, inName);
                        });
                        ic.SetPanelEvent("onmouseout", function () {
                            if (typeof $.DispatchEvent === "function") $.DispatchEvent("DOTAHideAbilityTooltip");
                        });
                    })(icon, innate);
                }
            }
        }
    }

    function PeriodicHudTick() {
        var elapsed=$("#TopElapsedTime");
        if(elapsed)elapsed.text=$.Localize("#enfos_hud_elapsed")+" "+formatTime(Game.GetDOTATime(false,false));
        UpdateEnfosQuickStats();
        UpdateInnatePassiveDisplay();
        if ($.Schedule) {
            $.Schedule(0.5, PeriodicHudTick);
        }
    }

    if (typeof CustomNetTables !== "undefined") {
        CustomNetTables.SubscribeNetTableListener("wave_info", update);
        CustomNetTables.SubscribeNetTableListener("player_stats", UpdateEnfosQuickStats);
    }

    var bossTimer = null;
    if (typeof GameEvents !== "undefined" && GameEvents.Subscribe) {
        GameEvents.Subscribe("enfos_boss_incoming", function (data) {
            if (!data) return;
            var rawName = data.boss_name || "Boss";
            var bossName = $.Localize("#" + rawName);
            if (bossName === "#" + rawName) bossName = $.Localize(rawName);
            var wave = data.wave || "";
            var panel = $("#BossAlertPanel");
            var text = $("#BossAlertText");
            if (panel && text) {
                text.text = "! " + $.Localize("#enfos_sametc_boss_incoming") + ": " + bossName + " (" + $.Localize("#enfos_sametc_wave") + " " + wave + ")";
                panel.RemoveClass("Hidden");
                if (bossTimer && $.CancelScheduled) {
                    $.CancelScheduled(bossTimer);
                }
                if ($.Schedule) {
                    bossTimer = $.Schedule(6.0, function () {
                        panel.AddClass("Hidden");
                        bossTimer = null;
                    });
                }
            }
        });
    }

    update();
    PeriodicHudTick();
})();
