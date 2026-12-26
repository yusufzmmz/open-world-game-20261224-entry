// OTTERFALL ATLAS v4 — world data: 12 companions, 18 landmarks, 24 quests,
// 5 modes, 36 tools, 6 sluices, 6 bramble-beast kinds, 12 fish, 9 viewpoints,
// 8 upgrades. One valley, 2600 x 1900 paces, six regions, four tides: turn
// the Tide Dial and the map rewrites itself — roads drown, fields sail.
// 18 landmarks x 4 tides x 4 ways across = 288 crossings. Every name is shown.
// v4 adds Atlas Ink (ink.js): draw your own golden road, drive it fast,
// and watch the flood wash it away when you turn the tide too far.

export const WORLD = { w: 2600, h: 1900, name: "Otterfall Valley" };

export const REGIONS = [
  { name: "Tumble Town",      x: 430,  y: 1420, color: "#e8c98a" },
  { name: "Sunspill Fields",  x: 1050, y: 1500, color: "#f2d06b" },
  { name: "Mirror Fen",       x: 420,  y: 760,  color: "#7fc7a5" },
  { name: "Mothwood",         x: 1150, y: 820,  color: "#4e9a5f" },
  { name: "Kettle Mountains", x: 1980, y: 520,  color: "#b9c4d6" },
  { name: "Brineglass Coast", x: 2180, y: 1450, color: "#6fc3df" },
];

// 12 named companions: Pip plus eleven quest-givers who roam, fish, race and
// follow your route ribbon once their quest is done.
export const COMPANIONS = [
  { id: "pip",   name: "Pip the Otter",   role: "Atlas courier (you)", x: 430,  y: 1420, body: "#8a5a33", scarf: "#e64533", kind: "otter" },
  { id: "mara",  name: "Mara Mole",       role: "Cartwright",          x: 560,  y: 1330, body: "#5b4a68", scarf: "#f2b134", kind: "mole" },
  { id: "tillo", name: "Tillo Heron",     role: "Raft keeper",         x: 760,  y: 1080, body: "#dfe7ee", scarf: "#2a9d8f", kind: "heron" },
  { id: "bram",  name: "Bram Badger",     role: "Bridge mason",        x: 1280, y: 1180, body: "#6b6f76", scarf: "#e76f51", kind: "badger" },
  { id: "sable", name: "Sable Fox",       role: "Firefly lanternist",  x: 1120, y: 700,  body: "#d97b36", scarf: "#7b5ea7", kind: "fox" },
  { id: "orin",  name: "Orin Goat",       role: "Summit warden",       x: 1980, y: 430,  body: "#e8e0cf", scarf: "#c0392b", kind: "goat" },
  { id: "wren",  name: "Wren Sparrow",    role: "Glider rigger",       x: 1830, y: 640,  body: "#a9744f", scarf: "#3a86ff", kind: "sparrow" },
  { id: "nami",  name: "Nami Crab",       role: "Tide chart maker",    x: 2200, y: 1380, body: "#e2603f", scarf: "#ffd166", kind: "crab" },
  { id: "juno",  name: "Juno Beaver",     role: "Dam engineer",        x: 980,  y: 1240, body: "#7a4a2b", scarf: "#06d6a0", kind: "beaver" },
  { id: "petra", name: "Petra Lynx",      role: "Beast tracker",       x: 1500, y: 640,  body: "#c9a86a", scarf: "#9b2226", kind: "lynx" },
  { id: "sol",   name: "Sol Tortoise",    role: "Race marshal",        x: 700,  y: 1620, body: "#5f8f5a", scarf: "#ee9b00", kind: "tortoise" },
  { id: "ivy",   name: "Ivy Frog",        role: "Fen fisher",          x: 520,  y: 920,  body: "#66bb6a", scarf: "#ff70a6", kind: "frog" },
];

// 18 named landmarks — the route spine of the atlas. Each has a beacon to light.
export const LANDMARKS = [
  { name: "Tumble Town Bell",      x: 430,  y: 1420, icon: "bell",    region: "Tumble Town" },
  { name: "Cider Mill Wheel",      x: 900,  y: 1560, icon: "wheel",   region: "Sunspill Fields" },
  { name: "Sunspill Silo",         x: 1250, y: 1420, icon: "silo",    region: "Sunspill Fields" },
  { name: "Mirror Fen Dock",       x: 760,  y: 1080, icon: "dock",    region: "Mirror Fen" },
  { name: "Fen Lantern Posts",     x: 420,  y: 700,  icon: "lantern", region: "Mirror Fen" },
  { name: "Mothwood Hollow",       x: 1150, y: 820,  icon: "tree",    region: "Mothwood" },
  { name: "Broken Arch Bridge",    x: 1420, y: 1120, icon: "bridge",  region: "Mothwood" },
  { name: "Kettle Falls",          x: 1700, y: 760,  icon: "falls",   region: "Kettle Mountains" },
  { name: "Summit Beacon",         x: 2050, y: 380,  icon: "beacon",  region: "Kettle Mountains" },
  { name: "Glider Perch",          x: 1880, y: 600,  icon: "perch",   region: "Kettle Mountains" },
  { name: "Brineglass Lighthouse", x: 2350, y: 1250, icon: "light",   region: "Brineglass Coast" },
  { name: "Tidepool Market",       x: 2150, y: 1520, icon: "market",  region: "Brineglass Coast" },
  { name: "Juno's Beaver Dam",     x: 1020, y: 1180, icon: "dam",     region: "Mirror Fen" },
  { name: "Bramble Gate",          x: 1520, y: 900,  icon: "gate",    region: "Mothwood" },
  { name: "Sol's Race Arch",       x: 660,  y: 1660, icon: "arch",    region: "Sunspill Fields" },
  { name: "Ivy's Fishing Stones",  x: 560,  y: 980,  icon: "stones",  region: "Mirror Fen" },
  { name: "Windmill of Wren",      x: 1600, y: 1320, icon: "mill",    region: "Sunspill Fields" },
  { name: "Stormwatch Tower",      x: 2220, y: 820,  icon: "tower",   region: "Kettle Mountains" },
];

// 24 structured quests: 12 story quests in order, then 12 side quests that
// teach combat, fishing, racing, crafting, viewpoints and storm running.
export const QUESTS = [
  { title: "Ring the Town Bell",        giver: "mara",  target: 0,  verb: "Ring",    reward: "Cart unlocked",        text: "Mara: Ring the bell so the valley knows the atlas is moving again." },
  { title: "Cart the Cider Barrels",    giver: "mara",  target: 1,  verb: "Deliver", reward: "12 atlas stamps",      text: "Mara: Roads are fast, grass is slow — and bramble beasts guard the shortcut. SPACE to splash!" },
  { title: "Count the Sunspill Sacks",  giver: "bram",  target: 2,  verb: "Count",   reward: "Stamina tonic",        text: "Bram: Count every sack by the silo. Sprinting eats stamina, tonics refill it." },
  { title: "Raft the Mirror River",     giver: "tillo", target: 3,  verb: "Raft",    reward: "Raft unlocked",        text: "Tillo: Turn the Tide Dial with T — flood the fields and sail straight over them." },
  { title: "Light the Fen Lanterns",    giver: "sable", target: 4,  verb: "Light",   reward: "Firefly jar",          text: "Sable: Five lanterns, one dusk. Fireflies gather where the light is kind." },
  { title: "Wake the Mothwood Hollow",  giver: "sable", target: 5,  verb: "Wake",    reward: "Mothwood stamp",       text: "Sable: Knock three times on the hollow oak. The moths remember routes." },
  { title: "Mend the Broken Arch",      giver: "bram",  target: 6,  verb: "Mend",    reward: "Bridge shortcut",      text: "Bram: One arch stone, one strong back. Then the east road is yours." },
  { title: "Chase the Kettle Falls",    giver: "wren",  target: 7,  verb: "Climb",   reward: "Climbing boots",       text: "Wren: Follow the white water up. The falls hide the summit path." },
  { title: "Light the Summit Beacon",   giver: "orin",  target: 8,  verb: "Light",   reward: "Summit stamp",         text: "Orin: Light it and the whole valley can see where you have been." },
  { title: "Rig the Valley Glider",     giver: "wren",  target: 9,  verb: "Rig",     reward: "Glider unlocked",      text: "Wren: Canvas, kettle pine, courage. Wind pushes the glider — read the wind arrow." },
  { title: "Chart the Brineglass Tide", giver: "nami",  target: 10, verb: "Chart",   reward: "Tide chart",           text: "Nami: My dial turns the whole valley. Low dries roads, flood drowns them — choose." },
  { title: "Open the Tidepool Market",  giver: "nami",  target: 11, verb: "Open",    reward: "Market + crafting",    text: "Nami: Spend stamps at my market. Press C to craft upgrades anywhere." },
  { title: "Raise Juno's Dam",          giver: "juno",  target: 12, verb: "Build",   reward: "Calm-water shortcut",  text: "Juno: Crank my sluice with E and watch the fen become a lake road." },
  { title: "Break the Bramble Gate",    giver: "petra", target: 13, verb: "Fight",   reward: "Beast bell",           text: "Petra: Three thornbacks nest at the gate. Splash them with SPACE, mind your hearts." },
  { title: "Win Sol's River Race",      giver: "sol",   target: 14, verb: "Race",    reward: "Race ribbon",          text: "Sol: Eight gates, one clock. I am slow, but my clock is honest." },
  { title: "Fish Ivy's Stones",         giver: "ivy",   target: 15, verb: "Fish",    reward: "Fishing rod",          text: "Ivy: Press F at the ripple rings. Twelve fish kinds swim this valley." },
  { title: "Turn Wren's Windmill",      giver: "wren",  target: 16, verb: "Turn",    reward: "Tailwind charm",       text: "Wren: When the sails spin fast, the glider flies far. Watch the wind." },
  { title: "Climb Stormwatch Tower",    giver: "orin",  target: 17, verb: "Watch",   reward: "Storm forecast",       text: "Orin: From here you see the storm front coming. Never let it catch you." },
  { title: "Sketches from Nine Views",  giver: "sable", target: 8,  verb: "Sketch",  reward: "Viewpoint album",      text: "Sable: Nine brass telescopes, nine sketches. The atlas needs horizons." },
  { title: "Craft a Storm Cloak",       giver: "nami",  target: 11, verb: "Craft",   reward: "Storm cloak",          text: "Nami: Eight upgrades in the satchel. Craft with stamps, press C." },
  { title: "Firefly Census at Dusk",    giver: "sable", target: 4,  verb: "Count",   reward: "Lantern crown",        text: "Sable: Thirty-six fireflies. They only shine when the day turns." },
  { title: "Beast Census with Petra",   giver: "petra", target: 13, verb: "Track",   reward: "Tracker badge",        text: "Petra: Six beast kinds, each with its own temper. Splash, do not hug." },
  { title: "The Long Route Ribbon",     giver: "mara",  target: 6,  verb: "Lead",    reward: "Companion parade",     text: "Mara: Companions you helped follow your ribbon. Lead them across the bridge." },
  { title: "Atlas Complete: Market Day", giver: "nami", target: 11, verb: "Celebrate", reward: "Golden atlas",      text: "Nami: Every companion, every landmark, one market day. Finish the atlas, Pip." },
];

// 5 modes over the same living world.
export const MODES = [
  { id: "story",   name: "Story Atlas",   blurb: "24 quests in order, route drawn for you" },
  { id: "roam",    name: "Free Roam",     blurb: "No route: 60 stamps, 36 fireflies, 12 fish" },
  { id: "storm",   name: "Storm Trial",   blurb: "Light 12 beacons before the front arrives" },
  { id: "race",    name: "River Race",    blurb: "8 gates against Sol's clock — flood for shortcuts" },
  { id: "firefly", name: "Firefly Night", blurb: "Dusk falls: jar 36 fireflies, dodge beasts" },
];

// 36 named tools in Pip's satchel (shown in the atlas panel, earned on route).
export const TOOLS = [
  "Brass Compass", "Route Ribbon", "Cart Harness", "Raft Pole", "Firefly Jar",
  "Lantern Oil", "Arch Stone", "Climbing Boots", "Summit Flint", "Glider Canvas",
  "Tide Chart", "Market Bell", "Stamina Tonic", "Rain Cloak", "Moth Whistle",
  "Cider Ladle", "Fen Waders", "Kettle Rope", "Beacon Lens", "Stamp Album",
  "Waystone Chalk", "Gull Feather", "Pocket Sundial", "Atlas Pencil",
  "Splash Buckler", "Fishing Rod", "Beast Bell", "Race Ribbon", "Tailwind Charm",
  "Storm Forecast", "Viewpoint Album", "Crafting Kit", "Heart Locket",
  "Tide Boots", "Wind Sock", "Golden Atlas",
];

// 6 bramble-beast kinds: hp, speed, damage and temper differ per kind.
export const BEAST_KINDS = [
  { kind: "Thornback",    hp: 3, speed: 62,  dmg: 1, body: "#4a6741", spike: "#2d4a22" },
  { kind: "Mudsnapper",   hp: 2, speed: 88,  dmg: 1, body: "#6b7f59", spike: "#42563a" },
  { kind: "Cinder Boar",  hp: 5, speed: 74,  dmg: 2, body: "#8a4a3a", spike: "#5c2e22" },
  { kind: "Frostfang",    hp: 4, speed: 96,  dmg: 1, body: "#a8c4d4", spike: "#6f96ad" },
  { kind: "Gloomwing",    hp: 2, speed: 112, dmg: 1, body: "#5b4a68", spike: "#3a2f47" },
  { kind: "Bramble King", hp: 9, speed: 58,  dmg: 2, body: "#3d5a34", spike: "#ffd166" },
];

// 12 fish kinds for Ivy's ripple rings (F to cast).
export const FISH = [
  "Mirror Minnow", "Fen Perch", "Cider Carp", "Lantern Eel", "Moth Trout",
  "Kettle Salmon", "Brine Sprat", "Summit Charr", "Tidepool Goby",
  "Golden Koi", "Storm Pike", "Atlas Sturgeon",
];

// 9 named viewpoints with brass telescopes — sketch each for the album.
export const VIEWPOINTS = [
  { name: "Bell Tower View",    x: 470,  y: 1360 },
  { name: "Silo Roof View",     x: 1250, y: 1340 },
  { name: "Fen Lantern View",   x: 420,  y: 620 },
  { name: "Hollow Crown View",  x: 1150, y: 740 },
  { name: "Arch Bridge View",   x: 1420, y: 1040 },
  { name: "Falls Mist View",    x: 1700, y: 680 },
  { name: "Summit Sea View",    x: 2050, y: 300 },
  { name: "Lighthouse View",    x: 2350, y: 1170 },
  { name: "Stormwatch View",    x: 2220, y: 740 },
];

// 8 craftable upgrades (C to craft, paid in atlas stamps).
export const UPGRADES = [
  { name: "Swift Cart Wheels", cost: 6,  effect: "Cart +30% on roads" },
  { name: "Deep Raft Hull",    cost: 6,  effect: "Raft ignores weak current" },
  { name: "Wide Glider Wing",  cost: 8,  effect: "Glider +25% speed" },
  { name: "Splash Buckler II", cost: 8,  effect: "Splash hits twice as hard" },
  { name: "Heart Locket",      cost: 10, effect: "+2 hearts" },
  { name: "Stamina Flask",     cost: 6,  effect: "Sprint twice as long" },
  { name: "Beast Bell",        cost: 12, effect: "Beasts notice you later" },
  { name: "Golden Ribbon",     cost: 15, effect: "Companions follow faster" },
];

export const COLLECTIBLES = { stamps: 60, fireflies: 36, beacons: 18, pearls: 24 };
