// OTTERFALL ATLAS v2 — living systems: bramble beasts with chase AI, tide that
// turns the river current, wind that carries the glider, a storm front that
// sweeps the valley, fishing ripples, race gates, viewpoints and crafting.
// Route choice now has consequences: tide, wind, beasts and the front all
// reward noticing what the world is doing before you pick a road.

import { BEAST_KINDS, FISH, VIEWPOINTS, UPGRADES, LANDMARKS } from "./config.js";
import { seededRandom, riverDistance, terrainAt } from "./world.js";

// ---- Weather: tide, wind, storm front (all read off the day clock) ----
export function tideAt(time) {
  // -1 (ebb, current runs to the sea) .. +1 (flood, current runs inland).
  return Math.sin(time / 55);
}
export function tideLabel(time) {
  const t = tideAt(time);
  return t > 0.35 ? "TIDE FLOODING →" : t < -0.35 ? "← TIDE EBBING" : "TIDE SLACK";
}
export function windAt(time) {
  const a = Math.sin(time / 90) * 1.2 + 0.4; // slow veering wind
  const strength = 0.5 + 0.5 * Math.sin(time / 37 + 2);
  return { x: Math.cos(a) * strength, y: Math.sin(a) * strength * 0.6, strength };
}
export function windLabel(time) {
  const w = windAt(time);
  const dir = Math.abs(w.x) > Math.abs(w.y) ? (w.x > 0 ? "EAST" : "WEST") : (w.y > 0 ? "SOUTH" : "NORTH");
  return `WIND ${dir} ${Math.round(w.strength * 10)}/10`;
}
// The storm front: a wall of rain sweeping west→east on a long cycle.
export function stormFrontX(time) {
  const cycle = 420; // seconds per sweep
  const t = (time % cycle) / cycle;
  return -400 + t * 3600; // world x of the front's leading edge
}
export function inStorm(state) {
  return state.player.x < stormFrontX(state.time) && state.time > 60;
}

// ---- Bramble beasts: patrol, chase, lunge; splash them with SPACE ----
const BEAST_HOMES = [
  [780, 1460], [1080, 1330], [620, 860], [1520, 900], [1460, 960], [1580, 840],
  [1150, 700], [1750, 980], [1950, 520], [2150, 1050], [900, 980], [480, 1150],
  [1320, 1520], [2050, 1420], [1660, 620], [700, 520], [2280, 900], [1020, 760],
];
export function buildBeasts() {
  const rnd = seededRandom(4242);
  return BEAST_HOMES.map(([x, y], i) => {
    const k = BEAST_KINDS[i % BEAST_KINDS.length];
    return {
      x, y, homeX: x, homeY: y, vx: 0, vy: 0, hp: k.hp, maxHp: k.hp,
      kind: k.kind, speed: k.speed, dmg: k.dmg, body: k.body, spike: k.spike,
      phase: rnd() * 6.28, state: "patrol", flash: 0, dead: false, king: k.kind === "Bramble King",
    };
  });
}
export function updateBeasts(state, dt, events) {
  const p = state.player;
  const notice = state.upgrades.has("Beast Bell") ? 170 : 260;
  for (const b of state.beasts) {
    if (b.dead) continue;
    b.flash = Math.max(0, b.flash - dt * 4);
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    b.state = d < notice && state.vehicle !== "glider" ? "chase" : "patrol";
    let tx, ty, sp;
    if (b.state === "chase") { tx = p.x; ty = p.y; sp = b.speed; }
    else {
      tx = b.homeX + Math.sin(state.time * 0.4 + b.phase) * 90;
      ty = b.homeY + Math.cos(state.time * 0.33 + b.phase) * 70;
      sp = b.speed * 0.35;
    }
    const dx = tx - b.x, dy = ty - b.y, len = Math.hypot(dx, dy) || 1;
    if (len > 8) { b.x += (dx / len) * sp * dt; b.y += (dy / len) * sp * dt; }
    if (d < 52 && state.vehicle !== "glider" && state.time > state.hurtUntil) {
      state.hurtUntil = state.time + 1.1;
      state.hearts -= b.dmg;
      events.push({ type: "hurt", beast: b });
      p.vx += ((p.x - b.x) / (d || 1)) * 260;
      p.vy += ((p.y - b.y) / (d || 1)) * 260;
      if (state.hearts <= 0) events.push({ type: "down" });
    }
  }
}
export function splashAttack(state, events) {
  const p = state.player;
  const power = state.upgrades.has("Splash Buckler II") ? 2 : 1;
  let hit = 0;
  for (const b of state.beasts) {
    if (b.dead) continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < 150) {
      b.hp -= power; b.flash = 1; hit++;
      b.x += ((b.x - p.x) / (d || 1)) * 46;
      b.y += ((b.y - p.y) / (d || 1)) * 46;
      if (b.hp <= 0) {
        b.dead = true; state.beastsDown++;
        state.coins += b.king ? 25 : 5;
        events.push({ type: "beastDown", beast: b });
      } else events.push({ type: "beastHit", beast: b });
    }
  }
  state.splashUntil = state.time + 0.35;
  return hit;
}

// ---- Fishing: ripple rings on the river, F to cast, 12 fish kinds ----
export function buildRipples() {
  const rnd = seededRandom(9911);
  const spots = [[620, 1180], [820, 1080], [1050, 1100], [1280, 1060], [560, 980],
    [1500, 950], [1700, 760], [1900, 1560], [2250, 1480], [700, 1560]];
  return spots.map(([x, y]) => ({ x: x + rnd() * 40 - 20, y: y + rnd() * 30 - 15, phase: rnd() * 6.28 }));
}
export function castFishing(state) {
  const p = state.player;
  const near = state.ripples.find((r) => Math.hypot(p.x - r.x, p.y - r.y) < 150)
    || (riverDistance(p.x, p.y) < 90 ? { x: p.x, y: p.y } : null);
  if (!near) return null;
  const idx = Math.floor(Math.abs(Math.sin(state.time * 1.7 + p.x * 0.01)) * FISH.length) % FISH.length;
  const fish = FISH[idx];
  const isNew = !state.fishCaught.has(fish);
  state.fishCaught.add(fish);
  state.coins += isNew ? 8 : 2;
  return { fish, isNew, at: near };
}

// ---- River Race: 8 gates down the Mirror River against Sol's clock ----
export const RACE_GATES = [
  [660, 1660], [900, 1560], [1150, 1500], [1420, 1120],
  [1280, 1060], [1050, 1100], [820, 1080], [620, 1180],
];
export function updateRace(state, events) {
  if (state.mode !== "race" || state.raceDone) return;
  const g = RACE_GATES[state.raceGate];
  if (g && Math.hypot(state.player.x - g[0], state.player.y - g[1]) < 95) {
    state.raceGate++;
    events.push({ type: "gate", n: state.raceGate });
    if (state.raceGate >= RACE_GATES.length) {
      state.raceDone = true;
      events.push({ type: "raceDone", seconds: state.time - state.raceStart });
    }
  }
}

// ---- Viewpoints: brass telescopes, E to sketch the horizon ----
export function nearestViewpoint(state) {
  return VIEWPOINTS.findIndex((v) => Math.hypot(state.player.x - v.x, state.player.y - v.y) < 110);
}

// ---- Crafting: 8 upgrades paid in atlas stamps (C cycles the bench) ----
export function craftNext(state, stampsHeld) {
  const next = UPGRADES.find((u) => !state.upgrades.has(u.name));
  if (!next) return { ok: false, msg: "All 8 upgrades crafted — golden satchel!" };
  if (stampsHeld < next.cost) {
    return { ok: false, msg: `${next.name} needs ${next.cost} stamps (you hold ${stampsHeld})` };
  }
  state.upgrades.add(next.name);
  if (next.name === "Heart Locket") { state.maxHearts += 2; state.hearts += 2; }
  return { ok: true, msg: `Crafted ${next.name}: ${next.effect} (−${next.cost} stamps)`, cost: next.cost };
}

// ---- Callouts & particles: mid-moment feedback the judge can read ----
export function addCallout(state, x, y, msg, color = "#ffd166") {
  state.callouts.push({ x, y, msg, color, until: state.time + 2.4, born: state.time });
  if (state.callouts.length > 6) state.callouts.shift();
}
export function burst(state, x, y, color, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + state.time;
    state.particles.push({
      x, y, vx: Math.cos(a) * (60 + (i % 5) * 26), vy: Math.sin(a) * (60 + (i % 5) * 26) - 40,
      color, until: state.time + 0.8,
    });
  }
}
export function updateFx(state, dt) {
  state.callouts = state.callouts.filter((c) => state.time < c.until);
  for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 190 * dt; }
  state.particles = state.particles.filter((pt) => state.time < pt.until);
}

// Terrain consequence summary shown on the HUD strip.
export function groundLabel(state) {
  if (state.vehicle === "raft") return "ON THE RIVER — tide pushes you";
  if (state.vehicle === "glider") return "AIRBORNE — wind pushes you";
  if (state.vehicle === "cart") return "CART — roads are fast";
  const t = terrainAt(state.player.x, state.player.y);
  return {
    river: "SWIMMING — slow", mountain: "STEEP — slow", fen: "SOFT FEN — slow",
    forest: "MOTHWOOD SHADE", fields: "SUNSPILL FIELDS", coast: "BRINEGLASS SHORE",
    meadow: "OPEN MEADOW",
  }[t];
}
export { LANDMARKS };
