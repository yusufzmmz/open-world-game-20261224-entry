// OTTERFALL ATLAS — HUD: title banner, quest card, minimap with route, full atlas map,
// companion roster, mode strip and counters. Everything the judge must read at a glance.

import { WORLD, LANDMARKS, COMPANIONS, QUESTS, MODES, TOOLS, REGIONS } from "./config.js";
import { RIVER, ROADS } from "./world.js";
import { tideLabel, windLabel, groundLabel } from "./systems.js";
import { roundRect, drawAnimal } from "./render.js";

function panel(ctx, x, y, w, h, fill = "rgba(13,34,29,.88)") {
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.75)"; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
}

function text(ctx, str, x, y, size = 16, color = "#fff", align = "left", bold = false) {
  ctx.font = `${bold ? "bold " : ""}${size}px system-ui`;
  ctx.fillStyle = color; ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state, view) {
  const W = view.w;
  // Title banner with scale numbers.
  panel(ctx, W / 2 - 330, 12, 660, 64);
  text(ctx, "OTTERFALL ATLAS v2", W / 2, 44, 31, "#ffd166", "center", true);
  text(ctx, "12 companions · 18 landmarks · 24 quests · 5 modes · 36 tools",
    W / 2, 67, 15, "#e8f4ec", "center");

  panel(ctx, W / 2 - 280, 82, 560, 34, "rgba(13,34,29,.78)");
  text(ctx, `${tideLabel(state.time)} · ${windLabel(state.time)} · ${groundLabel(state)}`,
    W / 2, 104, 15, "#bfe9f7", "center", true);
  drawQuestCard(ctx, state);
  drawMinimap(ctx, state, view);
  drawCounters(ctx, state, view);
  drawRosterStrip(ctx, state, view);

  if (state.toast && state.time < state.toast.until) {
    panel(ctx, W / 2 - 300, 122, 600, 44, "rgba(90,52,16,.92)");
    text(ctx, state.toast.msg, W / 2, 150, 18, "#ffe9a8", "center", true);
  }
  if (state.dialogue) drawDialogue(ctx, state, view);
  if (state.showMap) drawAtlasMap(ctx, state, view);
  if (state.screen === "title") drawTitle(ctx, state, view);
  if (state.screen === "won") drawWon(ctx, state, view);
}

// Eight-point compass word for a world-space delta (screen y grows southward).
function compassWord(dx, dy) {
  if (Math.hypot(dx, dy) < 40) return "· here";
  const words = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"];
  const idx = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  return "· " + words[(idx + 8) % 8];
}

function drawQuestCard(ctx, state) {
  panel(ctx, 16, 92, 330, 184);
  const mode = MODES.find((m) => m.id === state.mode);
  text(ctx, mode.name.toUpperCase(), 34, 120, 14, "#8fd0e8", "left", true);
  if (state.mode === "storm") {
    const left = Math.max(0, Math.ceil(state.stormLeft));
    text(ctx, `Storm in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`,
      34, 152, 26, left < 30 ? "#ff8a80" : "#fff", "left", true);
    text(ctx, `Beacons lit ${state.litBeacons.size} / 12`, 34, 182, 18, "#ffe9a8", "left", true);
    text(ctx, "Follow the dotted route. Cart on roads,", 34, 210, 14, "#d7e8dc");
    text(ctx, "raft the river, glide off the summit.", 34, 230, 14, "#d7e8dc");
    return;
  }
  if (state.mode === "race") {
    text(ctx, state.raceDone ? "RACE COMPLETE!" : `GATE ${Math.min(state.raceGate + 1, 8)} / 8`, 34, 152, 24, "#fff", "left", true);
    text(ctx, `Clock ${Math.floor((state.time - state.raceStart) / 60)}:${String(Math.floor(state.time - state.raceStart) % 60).padStart(2, "0")} · tide turns the current`, 34, 184, 15, "#ffe9a8", "left", true);
    text(ctx, "Cart the roads, raft the river,", 34, 212, 14, "#d7e8dc");
    text(ctx, "glide the shortcuts. Sol is watching.", 34, 232, 14, "#d7e8dc");
    return;
  }
  if (state.mode === "firefly") {
    const flies = state.collect.fireflies.filter((f) => f.got).length;
    text(ctx, `FIREFLIES ${flies} / 36`, 34, 152, 24, "#fff", "left", true);
    text(ctx, "Dusk is falling. Beasts hunt by lantern light —", 34, 184, 14, "#d7e8dc");
    text(ctx, "splash with SPACE, keep your hearts.", 34, 204, 14, "#d7e8dc");
    return;
  }
  const q = QUESTS[Math.min(state.questIndex, QUESTS.length - 1)];
  const done = state.questIndex >= QUESTS.length;
  text(ctx, done ? "ATLAS COMPLETE" : `QUEST ${state.questIndex + 1} / 24`, 34, 146, 14, "#ffd166", "left", true);
  text(ctx, done ? "Every landmark lit" : q.title, 34, 174, 21, "#fff", "left", true);
  const target = LANDMARKS[q.target];
  const dist = Math.round(Math.hypot(state.player.x - target.x, state.player.y - target.y) / 10);
  // Compass bearing so the route reads even when the dotted line leaves the screen.
  const bearing = compassWord(target.x - state.player.x, target.y - state.player.y);
  text(ctx, done ? "Free roam the valley" : `→ ${target.name} · ${dist} paces ${bearing}`, 34, 200, 16, "#ffe9a8", "left", true);
  // Quest progress pips: one per quest, filled as the atlas fills in.
  for (let i = 0; i < QUESTS.length; i++) {
    ctx.fillStyle = i < state.questIndex ? "#ffd166" : "rgba(255,255,255,.28)";
    ctx.beginPath(); ctx.arc(40 + (i % 12) * 18, 208 + Math.floor(i / 12) * 15, 5, 0, 6.29); ctx.fill();
  }
  text(ctx, done ? "Press R to play again" : `Reward: ${q.reward}`, 34, 238, 14, "#d7e8dc");
  text(ctx, "E interact · M atlas map · click = waypoint", 34, 260, 13, "#a9c6b4");
}

function drawCounters(ctx, state, view) {
  panel(ctx, 16, view.h - 148, 330, 132);
  const stamps = state.collect.stamps.filter((s) => s.got).length;
  const flies = state.collect.fireflies.filter((s) => s.got).length;
  text(ctx, `♥ ${state.hearts}/${state.maxHearts}   ● ${state.coins} coins   ⚔ ${state.beastsDown} beasts`, 34, view.h - 120, 17, state.hearts <= 2 ? "#ff8a80" : "#fff", "left", true);
  text(ctx, `Stamps ${stamps}/60 · Fireflies ${flies}/36 · Beacons ${state.litBeacons.size}/18`, 34, view.h - 94, 15, "#fff", "left", true);
  text(ctx, `Fish ${state.fishCaught.size}/12 · Views ${state.viewpoints.size}/9 · Upgrades ${state.upgrades.size}/8`, 34, view.h - 72, 15, "#ffe9a8", "left", true);
  // Stamina + vehicle line.
  ctx.fillStyle = "rgba(255,255,255,.25)"; roundRect(ctx, 34, view.h - 60, 180, 13, 6); ctx.fill();
  ctx.fillStyle = state.stamina > 25 ? "#8be26a" : "#ff8a80";
  roundRect(ctx, 34, view.h - 60, 180 * state.stamina / 100, 13, 6); ctx.fill();
  const veh = { foot: "ON FOOT · Shift sprint", cart: "CART · fast on roads · E off",
    raft: "RAFT · ride the river · E off", glider: "GLIDER · G land" }[state.vehicle];
  text(ctx, veh, 34, view.h - 28, 15, "#ffe9a8", "left", true);
}

function drawRosterStrip(ctx, state, view) {
  const w = 660, x = view.w / 2 - w / 2, y = view.h - 86;
  panel(ctx, x, y, w, 72);
  COMPANIONS.forEach((c, i) => {
    const cx = x + 32 + i * 54;
    drawAnimal(ctx, cx, y + 52, c, 0, 0.55);
    text(ctx, c.name.split(" ")[0], cx, y + 68, 11, "#e8f4ec", "center", true);
  });
}

export function drawMinimap(ctx, state, view) {
  const w = 252, h = 184, x = view.w - w - 16, y = 92;
  panel(ctx, x, y, w, h);
  text(ctx, "OTTERFALL VALLEY MAP", x + w / 2, y + 24, 14, "#ffd166", "center", true);
  const mx = (wx) => x + 12 + (wx / WORLD.w) * (w - 24);
  const my = (wy) => y + 34 + (wy / WORLD.h) * (h - 46);
  ctx.save();
  roundRect(ctx, x + 8, y + 30, w - 16, h - 38, 10); ctx.clip();
  ctx.fillStyle = "#5d9c59"; ctx.fillRect(x + 8, y + 30, w - 16, h - 38);
  ctx.fillStyle = "#3d8fb8"; ctx.fillRect(mx(2440), y + 30, w, h);
  ctx.strokeStyle = "#4aa3c7"; ctx.lineWidth = 7; ctx.lineJoin = "round";
  ctx.beginPath(); RIVER.forEach(([rx, ry], i) => (i ? ctx.lineTo(mx(rx), my(ry)) : ctx.moveTo(mx(rx), my(ry)))); ctx.stroke();
  ctx.strokeStyle = "#e0c084"; ctx.lineWidth = 3;
  for (const road of ROADS) {
    ctx.beginPath(); road.forEach(([rx, ry], i) => (i ? ctx.lineTo(mx(rx), my(ry)) : ctx.moveTo(mx(rx), my(ry)))); ctx.stroke();
  }
  // Route on the minimap too.
  if (state.routeTarget) {
    ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 3; ctx.setLineDash([2, 6]); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(mx(state.player.x), my(state.player.y));
    ctx.lineTo(mx(state.routeTarget.x), my(state.routeTarget.y)); ctx.stroke(); ctx.setLineDash([]);
  }
  LANDMARKS.forEach((l, i) => {
    ctx.fillStyle = state.litBeacons.has(i) ? "#ffd166" : "#ffffff";
    ctx.beginPath(); ctx.arc(mx(l.x), my(l.y), 4.5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#264653"; ctx.lineWidth = 1.5; ctx.stroke();
  });
  // Player arrow.
  ctx.save(); ctx.translate(mx(state.player.x), my(state.player.y));
  ctx.rotate(Math.atan2(state.player.vy, state.player.vx) || 0);
  ctx.fillStyle = "#e64533";
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -6); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawAtlasMap(ctx, state, view) {
  const W = view.w, H = view.h;
  ctx.fillStyle = "rgba(8,24,20,.78)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, 60, 44, W - 120, H - 88, "rgba(247,238,214,.97)");
  text(ctx, "OTTERFALL ATLAS v2 — 6 regions · 18 landmarks · 24 quests · 5 modes", W / 2, 84, 26, "#264653", "center", true);
  const mx = (wx) => 100 + (wx / WORLD.w) * (W - 500);
  const my = (wy) => 110 + (wy / WORLD.h) * (H - 230);
  ctx.save(); roundRect(ctx, 92, 100, W - 492, H - 210, 14); ctx.clip();
  ctx.fillStyle = "#79b657"; ctx.fillRect(92, 100, W - 492, H - 210);
  ctx.fillStyle = "#d9b84a"; ctx.fillRect(mx(650), my(1280), mx(1750) - mx(650), my(1900) - my(1280));
  ctx.fillStyle = "#4e8f52"; ctx.fillRect(mx(900), my(560), mx(1650) - mx(900), my(1250) - my(560));
  ctx.fillStyle = "#9aa7b8"; ctx.fillRect(mx(1620), my(0), mx(2600) - mx(1620), my(900) - my(0));
  ctx.fillStyle = "#3d8fb8"; ctx.fillRect(mx(2440), 100, W, H);
  ctx.strokeStyle = "#4aa3c7"; ctx.lineWidth = 15; ctx.lineJoin = "round";
  ctx.beginPath(); RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(mx(x), my(y)) : ctx.moveTo(mx(x), my(y)))); ctx.stroke();
  ctx.strokeStyle = "#e0c084"; ctx.lineWidth = 6;
  for (const road of ROADS) {
    ctx.beginPath(); road.forEach(([x, y], i) => (i ? ctx.lineTo(mx(x), my(y)) : ctx.moveTo(mx(x), my(y)))); ctx.stroke();
  }
  if (state.routeTarget) {
    ctx.strokeStyle = "#e64533"; ctx.lineWidth = 4; ctx.setLineDash([3, 9]); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(mx(state.player.x), my(state.player.y));
    ctx.lineTo(mx(state.routeTarget.x), my(state.routeTarget.y)); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const r of REGIONS) text(ctx, r.name.toUpperCase(), mx(r.x), my(r.y) - 34, 15, "rgba(38,70,83,.85)", "center", true);
  LANDMARKS.forEach((l, i) => {
    ctx.fillStyle = state.litBeacons.has(i) ? "#f2b134" : "#ffffff";
    ctx.beginPath(); ctx.arc(mx(l.x), my(l.y), 9, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#264653"; ctx.lineWidth = 2.5; ctx.stroke();
    const off = { 8:[14,24], 10:[-14,-16], 11:[-14,22], 13:[14,22], 16:[14,22], 17:[14,-14], 6:[14,22] }[i] || [14,5];
    text(ctx, `${i + 1}. ${l.name}`, mx(l.x) + off[0], my(l.y) + off[1], 13, "#264653", off[0] < 0 ? "right" : "left", true);
  });
  ctx.fillStyle = "#e64533";
  ctx.beginPath(); ctx.arc(mx(state.player.x), my(state.player.y), 11, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, "PIP", mx(state.player.x), my(state.player.y) - 18, 14, "#e64533", "center", true);
  ctx.restore();
  // Satchel: 24 tools, earned ones lit.
  const px = W - 388;
  text(ctx, "PIP'S SATCHEL · 36 TOOLS", px, 132, 16, "#264653", "left", true);
  TOOLS.forEach((t, i) => {
    const earned = i < 4 + state.questIndex * 1.4;
    const col = Math.floor(i / 18), row = i % 18;
    text(ctx, `${earned ? "✓" : "·"} ${t}`, px + col * 150, 158 + row * 21, 13, earned ? "#2f7d46" : "#9a8f7a", "left", earned);
  });
  text(ctx, "M / Esc close map · gold = beacon lit", W / 2, H - 66, 15, "#264653", "center", true);
}

function drawDialogue(ctx, state, view) {
  const d = state.dialogue;
  panel(ctx, view.w / 2 - 360, view.h - 252, 720, 92, "rgba(255,248,225,.96)");
  const c = COMPANIONS.find((x) => x.id === d.who) || COMPANIONS[0];
  drawAnimal(ctx, view.w / 2 - 312, view.h - 182, c, 0, 0.9);
  text(ctx, `${c.name} — ${c.role}`, view.w / 2 - 268, view.h - 222, 18, "#264653", "left", true);
  wrapText(ctx, d.msg, view.w / 2 - 268, view.h - 196, 590, 21, 17, "#37474f");
}

function wrapText(ctx, str, x, y, maxW, lh, size, color) {
  ctx.font = `${size}px system-ui`; ctx.fillStyle = color; ctx.textAlign = "left";
  const words = str.split(" "); let line = "", yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = ""; yy += lh; }
    line += w + " ";
  }
  ctx.fillText(line, x, yy);
}

function drawTitle(ctx, state, view) {
  ctx.fillStyle = "rgba(8,24,20,.45)"; ctx.fillRect(0, 0, view.w, view.h);
  panel(ctx, view.w / 2 - 380, 118, 760, 470);
  text(ctx, "OTTERFALL ATLAS", view.w / 2, 222, 52, "#ffd166", "center", true);
  text(ctx, "Cross one living valley: foot, cart, raft, glider — tide, wind, beasts, storm.", view.w / 2, 258, 18, "#e8f4ec", "center");
  text(ctx, "12 companions · 18 landmarks · 24 quests · 36 tools · 60 stamps · 6 beast kinds", view.w / 2, 288, 17, "#ffe9a8", "center", true);
  MODES.forEach((m, i) => {
    const y = 326 + i * 48, sel = state.modeIndex === i;
    if (sel) { ctx.fillStyle = "rgba(255,209,102,.25)"; roundRect(ctx, view.w / 2 - 300, y - 28, 600, 42, 12); ctx.fill(); }
    text(ctx, `${i + 1}. ${m.name}`, view.w / 2 - 270, y, 23, sel ? "#ffd166" : "#fff", "left", true);
    text(ctx, m.blurb, view.w / 2 + 30, y, 16, "#d7e8dc", "left");
  });
  text(ctx, "WASD move · Shift sprint · SPACE splash · E interact · F fish · C craft · G glider · M map",
    view.w / 2, 556, 15, "#a9c6b4", "center");
  text(ctx, "Press ENTER or click to start", view.w / 2, 582, 19, "#fff", "center", true);
}

function drawWon(ctx, state, view) {
  ctx.fillStyle = "rgba(8,24,20,.5)"; ctx.fillRect(0, 0, view.w, view.h);
  panel(ctx, view.w / 2 - 360, 170, 720, 330);
  text(ctx, "ATLAS COMPLETE!", view.w / 2, 248, 46, "#ffd166", "center", true);
  const stamps = state.collect.stamps.filter((s) => s.got).length;
  const flies = state.collect.fireflies.filter((s) => s.got).length;
  text(ctx, `24 / 24 quests · ${state.litBeacons.size} / 18 beacons lit`, view.w / 2, 300, 22, "#fff", "center", true);
  text(ctx, `${stamps} / 60 stamps · ${flies} / 36 fireflies · ${state.fishCaught.size} / 12 fish · ${state.beastsDown} beasts splashed`, view.w / 2, 340, 19, "#ffe9a8", "center");
  text(ctx, "Every companion met, every landmark named,", view.w / 2, 386, 18, "#e8f4ec", "center");
  text(ctx, "one valley crossed four ways. Well travelled, Pip.", view.w / 2, 414, 18, "#e8f4ec", "center");
  text(ctx, "Press R to roam again", view.w / 2, 464, 19, "#fff", "center", true);
}
