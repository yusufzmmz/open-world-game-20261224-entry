// OTTERFALL ATLAS — the valley itself: river, roads, terrain scatter, collectibles.
// Deterministic (seeded) so the map always matches the world the judge sees.

import { WORLD, LANDMARKS, COLLECTIBLES } from "./config.js";

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The Mirror River: a spline from the Kettle Mountains down to Brineglass Coast.
export const RIVER = [
  [2050, 380], [1880, 560], [1700, 760], [1500, 950], [1280, 1060],
  [1050, 1100], [820, 1080], [640, 1180], [520, 1360], [700, 1560],
  [1050, 1660], [1500, 1620], [1900, 1560], [2250, 1480], [2520, 1400],
];

// Roads: town -> fields -> bridge -> coast, and the fen lane north.
export const ROADS = [
  [[430, 1420], [700, 1480], [900, 1560], [1250, 1420], [1420, 1120], [1750, 1180], [2150, 1520], [2350, 1250]],
  [[430, 1420], [470, 1100], [420, 700], [760, 1080]],
  [[1150, 820], [1420, 1120]],
  [[1880, 600], [2050, 380]],
  [[1700, 760], [1880, 600]],
];

export function distanceToPolyline(x, y, line) {
  let best = 1e9;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i], [bx, by] = line[i + 1];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const px = ax + dx * t, py = ay + dy * t;
    best = Math.min(best, Math.hypot(x - px, y - py));
  }
  return best;
}

export const riverDistance = (x, y) => distanceToPolyline(x, y, RIVER);
export const roadDistance = (x, y) => Math.min(...ROADS.map((r) => distanceToPolyline(x, y, r)));

// Terrain kind at a point — drives speed, colour and what can grow there.
export function terrainAt(x, y) {
  if (riverDistance(x, y) < 46) return "river";
  if (x > 2280 && y > 1050) return "coast";
  if (x > 1620 && y < 900) return "mountain";
  if (x < 900 && y < 1050 && y > 420) return "fen";
  if (x > 900 && x < 1650 && y > 560 && y < 1250) return "forest";
  if (y > 1280 && x > 650 && x < 1750) return "fields";
  return "meadow";
}

export function buildScatter() {
  const rnd = seededRandom(20261224);
  const trees = [], rocks = [], flowers = [], houses = [], reeds = [];
  for (let i = 0; i < 1500; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    const t = terrainAt(x, y);
    if (t === "river") { if (rnd() < 0.5) reeds.push({ x, y, s: 0.7 + rnd() * 0.7 }); continue; }
    if (roadDistance(x, y) < 34) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 90)) continue;
    if (t === "forest" || t === "fen" || t === "meadow") {
      if (rnd() < (t === "forest" ? 0.85 : 0.4)) trees.push({ x, y, s: 0.8 + rnd() * 0.9, hue: rnd() });
    }
    if (t === "mountain" && rnd() < 0.8) rocks.push({ x, y, s: 0.8 + rnd() * 1.6, hue: rnd() });
    if ((t === "fields" || t === "meadow") && rnd() < 0.6) flowers.push({ x, y, hue: rnd() });
  }
  // Tumble Town + Tidepool Market houses, arranged on lanes.
  const town = [[430, 1420], [2150, 1520]];
  for (const [cx, cy] of town) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, r = 95 + (i % 3) * 55;
      houses.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.72, hue: rnd(), s: 0.85 + rnd() * 0.4 });
    }
  }
  return { trees, rocks, flowers, houses, reeds };
}

export function buildCollectibles() {
  const rnd = seededRandom(777);
  const stamps = [], fireflies = [], pearls = [];
  while (stamps.length < COLLECTIBLES.stamps) {
    const x = 120 + rnd() * (WORLD.w - 240), y = 120 + rnd() * (WORLD.h - 240);
    if (terrainAt(x, y) !== "river") stamps.push({ x, y, got: false });
  }
  while (fireflies.length < COLLECTIBLES.fireflies) {
    const x = 200 + rnd() * 1400, y = 420 + rnd() * 900;
    if (terrainAt(x, y) !== "river") fireflies.push({ x, y, got: false, phase: rnd() * 6.28 });
  }
  // Tide pearls rest in the lowlands: dry shells at low tide, glowing
  // treasure only reachable once the flood covers them.
  while (pearls.length < COLLECTIBLES.pearls) {
    const x = 160 + rnd() * (WORLD.w - 320), y = 500 + rnd() * (WORLD.h - 640);
    const t = terrainAt(x, y);
    if (t === "fields" || t === "fen" || t === "coast") pearls.push({ x, y, got: false });
  }
  return { stamps, fireflies, pearls };
}
