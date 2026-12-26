// OTTERFALL ATLAS v4 — Atlas Ink: the road you draw is the road you get.
// Press B and Pip's pen lays a golden ink road wherever he walks. Ink is
// scarce: landmarks and tide pearls refill the pot. On your own ink road the
// cart flies and beasts keep off — but raise the tide and the flood washes
// every drowned ink tile away, so a road drawn at LOW is a promise the
// FLOOD can break. Draw it, drive it, defend it from the water.

import { floodedAt } from "./tide.js";

export const INK_MAX = 100;
const TILE = 30;          // one ink tile per 30 paces walked
const COST = 2;           // ink per tile: a full pot draws ~50 tiles of road

export function freshInk() {
  return { amount: 70, laying: false, tiles: [], keys: new Set(), laid: 0, washed: 0 };
}

const keyOf = (x, y) => `${Math.round(x / TILE)},${Math.round(y / TILE)}`;

// Lay one tile under Pip while the pen is down. Returns "laid" | "dry" | null.
export function layInk(state) {
  const ink = state.ink, p = state.player;
  if (!ink.laying || state.vehicle === "glider") return null;
  const k = keyOf(p.x, p.y);
  if (ink.keys.has(k)) return null;
  if (ink.amount < COST) { ink.laying = false; return "dry"; }
  ink.amount -= COST;
  ink.keys.add(k);
  ink.tiles.push({ x: Math.round(p.x / TILE) * TILE, y: Math.round(p.y / TILE) * TILE, born: state.time });
  ink.laid++;
  return "laid";
}

export function onInkRoad(state, x, y) {
  const ink = state.ink;
  if (!ink || !ink.tiles.length) return false;
  const kx = Math.round(x / TILE), ky = Math.round(y / TILE);
  for (let dx = -1; dx <= 1; dx++)
    for (let dy = -1; dy <= 1; dy++)
      if (ink.keys.has(`${kx + dx},${ky + dy}`)) return true;
  return false;
}

// The flood edits your map back: drowned ink tiles dissolve, a few a second,
// so raising the tide is a real decision about the roads you drew.
export function washInk(state, dt) {
  const ink = state.ink;
  if (!ink.tiles.length || state.tideLevel === 0) return 0;
  let budget = Math.max(1, Math.round(dt * 14));
  let gone = 0;
  ink.tiles = ink.tiles.filter((t) => {
    if (budget > 0 && floodedAt(t.x, t.y, state.tideLevel)) {
      budget--; gone++;
      ink.keys.delete(keyOf(t.x, t.y));
      return false;
    }
    return true;
  });
  ink.washed += gone;
  return gone;
}

export function refillInk(state, amount) {
  const before = state.ink.amount;
  state.ink.amount = Math.min(INK_MAX, state.ink.amount + amount);
  return state.ink.amount - before;
}

// Draw the ink road: a golden ribbon with a dark ink edge, fresh tiles
// still wet and shining. Called from render.js after the flood, so a road
// the water has not yet taken still reads as yours.
export function drawInkRoad(ctx, state, sx, sy, visible) {
  const ink = state.ink;
  if (!ink || ink.tiles.length < 2) return;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const [width, color] of [[34, "rgba(70,44,10,.85)"], [26, "#f2b134"], [10, "#ffe9a8"]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath();
    let pen = false;
    for (const t of ink.tiles) {
      if (!visible(t.x, t.y, 140)) { pen = false; continue; }
      if (pen) ctx.lineTo(sx(t.x), sy(t.y)); else ctx.moveTo(sx(t.x), sy(t.y));
      pen = true;
    }
    ctx.stroke();
  }
  // Wet-ink shine on the newest tiles + a pen nib at Pip while laying.
  ctx.fillStyle = "rgba(255,255,255,.8)";
  for (const t of ink.tiles.slice(-14)) {
    if (visible(t.x, t.y, 80)) { ctx.beginPath(); ctx.arc(sx(t.x), sy(t.y), 4, 0, 6.29); ctx.fill(); }
  }
  if (ink.laying) {
    const px = sx(state.player.x), py = sy(state.player.y);
    ctx.fillStyle = "#264653";
    ctx.beginPath(); ctx.moveTo(px + 26, py - 44); ctx.lineTo(px + 38, py - 14); ctx.lineTo(px + 16, py - 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2b134"; ctx.beginPath(); ctx.arc(px + 24, py - 18, 5, 0, 6.29); ctx.fill();
  }
}
