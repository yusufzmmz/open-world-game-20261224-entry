// OTTERFALL ATLAS — world data: companions, landmarks, quests, modes, tools.
// One valley, 2600 x 1900 paces, six regions, a river you raft, roads you cart,
// and a summit you glide from. Every name below is shown in the game itself.

export const WORLD = { w: 2600, h: 1900, name: "Otterfall Valley" };

export const REGIONS = [
  { name: "Tumble Town",      x: 430,  y: 1420, color: "#e8c98a" },
  { name: "Sunspill Fields",  x: 1050, y: 1500, color: "#f2d06b" },
  { name: "Mirror Fen",       x: 420,  y: 760,  color: "#7fc7a5" },
  { name: "Mothwood",         x: 1150, y: 820,  color: "#4e9a5f" },
  { name: "Kettle Mountains", x: 1980, y: 520,  color: "#b9c4d6" },
  { name: "Brineglass Coast", x: 2180, y: 1450, color: "#6fc3df" },
];

// 8 named companions (the player plus seven quest-givers who roam their region).
export const COMPANIONS = [
  { id: "pip",   name: "Pip the Otter",       role: "Atlas courier (you)",   x: 430,  y: 1420, body: "#8a5a33", scarf: "#e64533", kind: "otter" },
  { id: "mara",  name: "Mara Mole",           role: "Cartwright",            x: 560,  y: 1330, body: "#5b4a68", scarf: "#f2b134", kind: "mole" },
  { id: "tillo", name: "Tillo Heron",         role: "Raft keeper",           x: 760,  y: 1080, body: "#dfe7ee", scarf: "#2a9d8f", kind: "heron" },
  { id: "bram",  name: "Bram Badger",         role: "Bridge mason",          x: 1280, y: 1180, body: "#6b6f76", scarf: "#e76f51", kind: "badger" },
  { id: "sable", name: "Sable Fox",           role: "Firefly lanternist",    x: 1120, y: 700,  body: "#d97b36", scarf: "#7b5ea7", kind: "fox" },
  { id: "orin",  name: "Orin Goat",           role: "Summit warden",         x: 1980, y: 430,  body: "#e8e0cf", scarf: "#c0392b", kind: "goat" },
  { id: "wren",  name: "Wren Sparrow",        role: "Glider rigger",         x: 1830, y: 640,  body: "#a9744f", scarf: "#3a86ff", kind: "sparrow" },
  { id: "nami",  name: "Nami Crab",           role: "Tide chart maker",      x: 2200, y: 1380, body: "#e2603f", scarf: "#ffd166", kind: "crab" },
];

// 12 named landmarks — the route spine of the atlas. Each has a beacon to light.
export const LANDMARKS = [
  { name: "Tumble Town Bell",   x: 430,  y: 1420, icon: "bell",    region: "Tumble Town" },
  { name: "Cider Mill Wheel",   x: 900,  y: 1560, icon: "wheel",   region: "Sunspill Fields" },
  { name: "Sunspill Silo",      x: 1250, y: 1420, icon: "silo",    region: "Sunspill Fields" },
  { name: "Mirror Fen Dock",    x: 760,  y: 1080, icon: "dock",    region: "Mirror Fen" },
  { name: "Fen Lantern Posts",  x: 420,  y: 700,  icon: "lantern", region: "Mirror Fen" },
  { name: "Mothwood Hollow",    x: 1150, y: 820,  icon: "tree",    region: "Mothwood" },
  { name: "Broken Arch Bridge", x: 1420, y: 1120, icon: "bridge",  region: "Mothwood" },
  { name: "Kettle Falls",       x: 1700, y: 760,  icon: "falls",   region: "Kettle Mountains" },
  { name: "Summit Beacon",      x: 2050, y: 380,  icon: "beacon",  region: "Kettle Mountains" },
  { name: "Glider Perch",       x: 1880, y: 600,  icon: "perch",   region: "Kettle Mountains" },
  { name: "Brineglass Lighthouse", x: 2350, y: 1250, icon: "light", region: "Brineglass Coast" },
  { name: "Tidepool Market",    x: 2150, y: 1520, icon: "market",  region: "Brineglass Coast" },
];

// 12 structured quests: giver, target landmark, verb, reward. Story Atlas runs them in order.
export const QUESTS = [
  { title: "Ring the Town Bell",        giver: "mara",  target: 0,  verb: "Ring",    reward: "Cart unlocked",        text: "Mara: Ring the bell so the valley knows the atlas is moving again." },
  { title: "Cart the Cider Barrels",    giver: "mara",  target: 1,  verb: "Deliver", reward: "12 atlas stamps",      text: "Mara: Take the cart east. Roads are fast, grass is slow — choose your route." },
  { title: "Count the Sunspill Sacks",  giver: "bram",  target: 2,  verb: "Count",   reward: "Stamina tonic",        text: "Bram: Count every sack by the silo. Sprinting eats stamina, tonics refill it." },
  { title: "Raft the Mirror River",     giver: "tillo", target: 3,  verb: "Raft",    reward: "Raft unlocked",        text: "Tillo: The river is the fastest road in the valley, if you ride it right." },
  { title: "Light the Fen Lanterns",    giver: "sable", target: 4,  verb: "Light",   reward: "Firefly jar",          text: "Sable: Five lanterns, one dusk. Fireflies gather where the light is kind." },
  { title: "Wake the Mothwood Hollow",  giver: "sable", target: 5,  verb: "Wake",    reward: "Mothwood stamp",       text: "Sable: Knock three times on the hollow oak. The moths remember routes." },
  { title: "Mend the Broken Arch",      giver: "bram",  target: 6,  verb: "Mend",    reward: "Bridge shortcut",      text: "Bram: One arch stone, one strong back. Then the east road is yours." },
  { title: "Chase the Kettle Falls",    giver: "wren",  target: 7,  verb: "Climb",   reward: "Climbing boots",       text: "Wren: Follow the white water up. The falls hide the summit path." },
  { title: "Light the Summit Beacon",   giver: "orin",  target: 8,  verb: "Light",   reward: "Summit stamp",         text: "Orin: Light it and the whole valley can see where you have been." },
  { title: "Rig the Valley Glider",     giver: "wren",  target: 9,  verb: "Rig",     reward: "Glider unlocked",      text: "Wren: Canvas, kettle pine, courage. Press G and the valley is a map." },
  { title: "Chart the Brineglass Tide", giver: "nami",  target: 10, verb: "Chart",   reward: "Tide chart",           text: "Nami: The lighthouse beam writes the tide. Read it, then run the shore." },
  { title: "Open the Tidepool Market",  giver: "nami",  target: 11, verb: "Open",    reward: "Atlas complete",       text: "Nami: Every companion, every landmark, one market day. Finish the atlas, Pip." },
];

// 3 modes over the same world.
export const MODES = [
  { id: "story", name: "Story Atlas",  blurb: "12 quests in order, route drawn for you" },
  { id: "roam",  name: "Free Roam",    blurb: "No route: 30 stamps, 18 fireflies, your pace" },
  { id: "storm", name: "Storm Trial",  blurb: "Light 8 beacons before the storm timer ends" },
];

// 24 named tools in Pip's satchel (shown in the atlas panel, earned along the route).
export const TOOLS = [
  "Brass Compass", "Route Ribbon", "Cart Harness", "Raft Pole", "Firefly Jar",
  "Lantern Oil", "Arch Stone", "Climbing Boots", "Summit Flint", "Glider Canvas",
  "Tide Chart", "Market Bell", "Stamina Tonic", "Rain Cloak", "Moth Whistle",
  "Cider Ladle", "Fen Waders", "Kettle Rope", "Beacon Lens", "Stamp Album",
  "Waystone Chalk", "Gull Feather", "Pocket Sundial", "Atlas Pencil",
];

export const COLLECTIBLES = { stamps: 30, fireflies: 18, beacons: 12 };
