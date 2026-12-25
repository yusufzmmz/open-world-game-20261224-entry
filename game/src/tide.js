// OTTERFALL ATLAS v3 — the tide rewrites the map.
// Pip carries Nami's Tide Dial: turn it (T raise, Y lower) or crank one of
// six named sluice wheels and the whole valley re-routes. Low tide dries the
// roads for the cart; flood drowns those same roads and turns the fields
// into open water the raft can sail; high tide leaves only ridges, roofs and
// the glider. Same 18 landmarks, four different valleys:
// 18 landmarks x 4 tides x 4 ways across = 288 crossings.

import { terrainAt, riverDistance } from "./world.js";

// Four tide levels. `height` is compared against elevationAt() below.
export const TIDE_LEVELS = [
  { name: "LOW",    height: 0.4, blurb: "roads dry — cart is king",        sail: "river only" },
  { name: "RISING", height: 1.3, blurb: "fen and banks go under",          sail: "fen shortcuts open" },
  { name: "FLOOD",  height: 2.1, blurb: "roads drown — fields sail",       sail: "raft over the fields" },
  { name: "HIGH",   height: 2.9, blurb: "only ridges, roofs and wings",    sail: "sail almost anywhere" },
];

// Six named sluice wheels: stand by one and press E (or turn the dial with
// T / Y anywhere once Nami has charted it for you).
export const SLUICES = [
  { name: "Juno's Dam Sluice",    x: 1020, y: 1130 },
  { name: "Mirror Fen Sluice",    x: 760,  y: 1030 },
  { name: "Cider Mill Sluice",    x: 815,  y: 1675 },
  { name: "Broken Arch Sluice",   x: 1420, y: 1070 },
  { name: "Tidepool Sluice",      x: 2150, y: 1460 },
  { name: "Kettle Falls Sluice",  x: 1700, y: 700 },
];

// How high the ground sits. Mountains never drown; the fen drowns first.
// Ground near the river sits lower, so the flood creeps outward from it.
export function elevationAt(x, y) {
  const base = {
    river: 0, coast: 1.0, fen: 1.1, fields: 1.7,
    meadow: 2.7, forest: 3.1, mountain: 5.0,
  }[terrainAt(x, y)];
  const nearRiver = Math.max(0, 1 - riverDistance(x, y) / 420);
  return base - nearRiver * 0.55;
}

// Is this spot under water at the given tide level (0..3)?
export function floodedAt(x, y, tideLevel) {
  return elevationAt(x, y) < TIDE_LEVELS[tideLevel].height;
}

// The one-line consequence the HUD and toasts read back to the player.
export function tideConsequence(state) {
  const lvl = TIDE_LEVELS[state.tideLevel];
  const here = floodedAt(state.player.x, state.player.y, state.tideLevel);
  if (state.vehicle === "raft") return here ? "SAILING THE FLOOD — shortcut open" : "RAFT AGROUND — raise the tide (T)";
  if (state.vehicle === "cart") return here ? "ROAD DROWNED — cart crawls, raft sails" : "ROAD DRY — cart is fast";
  if (state.vehicle === "glider") return "AIRBORNE — tide cannot touch you";
  return here ? "WADING — swim slow, or board the raft" : `ON FOOT — ${lvl.blurb}`;
}

// Turn the dial one notch. Returns the new level, or null at the ends.
export function turnTideDial(state, dir) {
  const next = state.tideLevel + dir;
  if (next < 0 || next >= TIDE_LEVELS.length) return null;
  state.tideLevel = next;
  return TIDE_LEVELS[next];
}

export function nearestSluice(state) {
  return SLUICES.find((s) => Math.hypot(state.player.x - s.x, state.player.y - s.y) < 120) || null;
}

// Route advice: given where Pip stands and where the quest points, which
// tide + vehicle crosses fastest? Shown on the quest card so route choice
// is a decision, not a guess.
export function bestCrossing(state, target) {
  if (!target) return "";
  const midX = (state.player.x + target.x) / 2, midY = (state.player.y + target.y) / 2;
  if (state.vehicle === "glider") return "Best now: GLIDE — tide cannot touch you";
  const wet = floodedAt(midX, midY, state.tideLevel);
  if (wet) return "Best now: RAFT the flood (Y drains it)";
  return "Best now: CART the dry road (T floods it)";
}
