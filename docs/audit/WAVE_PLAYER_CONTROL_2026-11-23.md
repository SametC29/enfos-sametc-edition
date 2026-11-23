# Wave ownership during temporary player control

Infest integration preparation exposed a shared route/Life ownership gap.
The existing thinker issued route/acquisition/stuck-recovery orders and
called the final waypoint leak callback regardless of current player control.
LifeCore also accepted such a unit directly. That can overwrite a player's
host orders and deduct Life for a converted defender.

The installed build6989 Lifestealer description explicitly supports control of
a creep host. The MCP Lua API confirms `CDOTA_BaseNPC:IsControllableByAnyPlayer`
and inherited `GetTeamNumber`. The actual native host transition still needs
owner Dota testing.

A focused pre-change mock placed human-controlled neutral and allied wave
units at the final waypoint. It failed with the explicit route/leak assertion.
The shared ownership check now yields both direct route orders and thinker
work while the unit belongs to its defending team or a player can control it.
LifeCore independently rechecks the same ownership before mutation. The
thinker remains scheduled, retains its route and resets stuck tracking. Normal
route processing resumes when control ends. Unit registration, spawned counts
and reward ownership are retained.

`tools/tests/wave_control.test.mjs` covers both teams, ordinary units and
runners, neutral human control, allied ownership, direct repath attempts,
direct Life calls and control loss. The reproduction passes after the repair.
The three match-report tests also pass, including terminal-leak finalization.
The full `npm run check` suite passed with zero failed checks. Its older Life
fixture was corrected to use the same neutral team4 as actual scheduled
hostiles, preserving its hostile-leak assertions.

Owner runtime remains pending for actual Infest control/Consume, native
ownership loss/death, waypoint resumption, normal/Boss navigation and VConsole.
