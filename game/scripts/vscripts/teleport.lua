-- The approved map loads this legacy path before Activate. Keep its named I/O
-- callbacks resolvable while retiring only the exact old trigger. Gameplay
-- remains in map/portals; never teleport the activator a second time here.
local Retired = require("map/retired_triggers")

function tp1() Retired:Remove(this) end
function tp2() Retired:Remove(this) end
function tp3() Retired:Remove(this) end
function tp4() Retired:Remove(this) end
function tp5() Retired:Remove(this) end
function tp6() Retired:Remove(this) end
function tp7() Retired:Remove(this) end
function tp8() Retired:Remove(this) end
