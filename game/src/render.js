// OTTERFALL ATLAS — rendering: terrain, river, roads, landmarks, animals, vehicles.
// Top-down with soft shadows and labelled landmarks so screenshots read at a glance.

import { WORLD, LANDMARKS, COMPANIONS } from "./config.js";
import { RIVER, ROADS, terrainAt } from "./world.js";

const TERRAIN_COLORS = {
  meadow: "#79b657", fields: "#d9b84a", forest: "#4e8f52", fen: "#6fae8d",
  mountain: "#9aa7b8", coast: "#e6d29a", river: "#4aa3c7",
};

export function drawWorld(ctx, state, view) {
  const { cam, scatter, collect, time, litBeacons } = state;
  const W = view.w, H = view.h;
  // Terrain tiles (only the visible window).
  const tile = 130;
  const x0 = Math.floor((cam.x - W / 2) / tile) * tile, x1 = cam.x + W / 2 + tile;
  const y0 = Math.floor((cam.y - H / 2) / tile) * tile, y1 = cam.y + H / 2 + tile;
  for (let x = x0; x < x1; x += tile) {
    for (let y = y0; y < y1; y += tile) {
      const t = terrainAt(x + tile / 2, y + tile / 2);
      ctx.fillStyle = TERRAIN_COLORS[t];
      ctx.fillRect(x - cam.x + W / 2, y - cam.y + H / 2, tile + 1, tile + 1);
      if (t === "fields") { // crop rows
        ctx.strokeStyle = "rgba(160,120,30,.35)"; ctx.lineWidth = 3;
        for (let r = 14; r < tile; r += 26) {
          ctx.beginPath();
          ctx.moveTo(x - cam.x + W / 2, y + r - cam.y + H / 2);
          ctx.lineTo(x + tile - cam.x + W / 2, y + r - cam.y + H / 2);
          ctx.stroke();
        }
      }
    }
  }
  const sx = (x) => x - cam.x + W / 2, sy = (y) => y - cam.y + H / 2;
  const visible = (x, y, m = 90) => sx(x) > -m && sx(x) < W + m && sy(y) > -m && sy(y) < H + m;

  // Coast water on the east edge.
  ctx.fillStyle = "#3d8fb8";
  ctx.fillRect(sx(2440), 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.5)";
  for (let i = 0; i < 26; i++) {
    const wy = ((i * 173 + time * 22) % (H + 60)) - 30;
    ctx.fillRect(sx(2460) + (i % 5) * 34, wy, 26, 4);
  }

  // River with banks and moving sparkle.
  drawPolyline(ctx, RIVER, sx, sy, 104, "#8fd0e8");
  drawPolyline(ctx, RIVER, sx, sy, 88, "#4aa3c7");
  drawPolyline(ctx, RIVER, sx, sy, 56, "#5fb4d6");
  ctx.fillStyle = "rgba(255,255,255,.65)";
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    for (let k = 0; k < 5; k++) {
      const t = ((k / 5 + time * 0.05) % 1);
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      if (visible(x, y)) ctx.fillRect(sx(x) - 9, sy(y) - 2, 18, 4);
    }
  }

  // Roads.
  for (const road of ROADS) {
    drawPolyline(ctx, road, sx, sy, 40, "#c9a86a");
    drawPolyline(ctx, road, sx, sy, 30, "#e0c084");
    ctx.strokeStyle = "rgba(120,90,40,.55)"; ctx.lineWidth = 3; ctx.setLineDash([16, 18]);
    ctx.beginPath();
    road.forEach(([x, y], i) => (i ? ctx.lineTo(sx(x), sy(y)) : ctx.moveTo(sx(x), sy(y))));
    ctx.stroke(); ctx.setLineDash([]);
  }

  // Route to the current quest target: dotted ribbon + pulsing ring.
  if (state.routeTarget) {
    const p = state.player, t = state.routeTarget;
    ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 7; ctx.setLineDash([4, 18]); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx(p.x), sy(p.y));
    ctx.quadraticCurveTo(sx((p.x + t.x) / 2), sy(Math.min(p.y, t.y) - 90), sx(t.x), sy(t.y));
    ctx.stroke(); ctx.setLineDash([]);
    const pulse = 30 + Math.sin(time * 4) * 7;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(sx(t.x), sy(t.y), pulse, 0, 6.29); ctx.stroke();
  }
  if (state.waypoint) {
    ctx.fillStyle = "#ff5964";
    ctx.beginPath(); ctx.arc(sx(state.waypoint.x), sy(state.waypoint.y), 9, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
  }

  // Scatter, sorted by y for overlap.
  const items = [];
  for (const h of scatter.houses) if (visible(h.x, h.y, 130)) items.push({ y: h.y, draw: () => drawHouse(ctx, sx(h.x), sy(h.y), h) });
  for (const r of scatter.rocks) if (visible(r.x, r.y)) items.push({ y: r.y, draw: () => drawRock(ctx, sx(r.x), sy(r.y), r) });
  for (const t of scatter.trees) if (visible(t.x, t.y)) items.push({ y: t.y, draw: () => drawTree(ctx, sx(t.x), sy(t.y), t, time) });
  for (const f of scatter.flowers) if (visible(f.x, f.y, 30)) items.push({ y: f.y - 40, draw: () => drawFlower(ctx, sx(f.x), sy(f.y), f) });
  for (const r of scatter.reeds) if (visible(r.x, r.y, 40)) items.push({ y: r.y, draw: () => drawReeds(ctx, sx(r.x), sy(r.y), r, time) });
  items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());

  // Collectibles.
  for (const s of collect.stamps) {
    if (s.got || !visible(s.x, s.y, 40)) continue;
    ctx.save(); ctx.translate(sx(s.x), sy(s.y) + Math.sin(time * 3 + s.x) * 3); ctx.rotate(0.3);
    ctx.fillStyle = "#fff8e1"; ctx.fillRect(-11, -14, 22, 28);
    ctx.strokeStyle = "#e76f51"; ctx.lineWidth = 3; ctx.strokeRect(-11, -14, 22, 28);
    ctx.fillStyle = "#e76f51"; ctx.font = "bold 15px system-ui"; ctx.textAlign = "center";
    ctx.fillText("A", 0, 6); ctx.restore();
  }
  for (const f of collect.fireflies) {
    if (f.got || !visible(f.x, f.y, 40)) continue;
    const gx = sx(f.x) + Math.sin(time * 2 + f.phase) * 14, gy = sy(f.y) + Math.cos(time * 1.7 + f.phase) * 10;
    const glow = ctx.createRadialGradient(gx, gy, 1, gx, gy, 20);
    glow.addColorStop(0, "rgba(255,240,150,.95)"); glow.addColorStop(1, "rgba(255,240,150,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(gx, gy, 20, 0, 6.29); ctx.fill();
  }

  // Landmarks with name plates.
  LANDMARKS.forEach((l, i) => {
    if (!visible(l.x, l.y, 190)) return;
    drawLandmark(ctx, sx(l.x), sy(l.y), l, litBeacons.has(i), time);
    labelPlate(ctx, sx(l.x), sy(l.y) - 86, l.name, litBeacons.has(i) ? "#ffd166" : "#ffffff");
  });

  // Companions (quest-givers roam a little around home).
  for (const c of COMPANIONS.slice(1)) {
    const wx = c.x + Math.sin(time * 0.35 + c.x) * 42, wy = c.y + Math.cos(time * 0.28 + c.y) * 30;
    if (!visible(wx, wy, 110)) continue;
    drawAnimal(ctx, sx(wx), sy(wy), c, Math.sin(time * 6 + c.x) * 0.12, 1);
    labelPlate(ctx, sx(wx), sy(wy) - 58, c.name.split(" ")[0], "#ffe9c9", 13);
    if (state.questGiver === c.id) {
      ctx.fillStyle = "#ffd166"; ctx.font = "bold 30px system-ui"; ctx.textAlign = "center";
      ctx.fillText("!", sx(wx), sy(wy) - 76 + Math.sin(time * 5) * 4);
    }
  }

  // Parked vehicles.
  drawCart(ctx, sx(state.cart.x), sy(state.cart.y), state.cart.angle, state.vehicle === "cart");
  drawRaft(ctx, sx(state.raft.x), sy(state.raft.y), state.raft.angle, state.vehicle === "raft");

  // Player.
  const p = state.player;
  if (state.vehicle === "glider") drawGlider(ctx, sx(p.x), sy(p.y), p);
  drawAnimal(ctx, sx(p.x), sy(p.y) - (state.vehicle === "glider" ? 46 : 0), COMPANIONS[0], p.walk, 1.18, p.dir);
  labelPlate(ctx, sx(p.x), sy(p.y) - (state.vehicle === "glider" ? 118 : 72), "Pip · YOU", "#ffd166", 14);

  // World border posts.
  ctx.fillStyle = "rgba(20,40,30,.25)";
  ctx.fillRect(0, 0, Math.max(0, sx(0)), H); ctx.fillRect(sx(WORLD.w), 0, W, H);
  ctx.fillRect(0, 0, W, Math.max(0, sy(0))); ctx.fillRect(0, sy(WORLD.h), W, H);
}

function drawPolyline(ctx, line, sx, sy, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath();
  line.forEach(([x, y], i) => (i ? ctx.lineTo(sx(x), sy(y)) : ctx.moveTo(sx(x), sy(y))));
  ctx.stroke();
}

export function labelPlate(ctx, x, y, text, fg = "#fff", size = 15) {
  ctx.font = `bold ${size}px system-ui`;
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = "rgba(16,36,31,.82)";
  roundRect(ctx, x - w / 2, y - size - 6, w, size + 13, 8); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x, y - size / 2 + 1);
  ctx.textBaseline = "alphabetic";
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = "rgba(0,0,0,.22)";
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.29); ctx.fill();
}

function drawTree(ctx, x, y, t, time) {
  const s = t.s, sway = Math.sin(time * 1.4 + t.x * 0.05) * 2;
  shadow(ctx, x + 6, y + 4, 26 * s, 9 * s);
  ctx.fillStyle = "#6d4a2f"; ctx.fillRect(x - 4 * s, y - 26 * s, 8 * s, 28 * s);
  const greens = ["#2f7d46", "#3d9957", "#57b06a", "#7fb069"];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[Math.floor(t.hue * 3 + i) % 4];
    ctx.beginPath();
    ctx.arc(x + sway + (i - 1) * 15 * s, y - (38 + i * 13) * s, (24 - i * 4) * s, 0, 6.29);
    ctx.fill();
  }
}

function drawRock(ctx, x, y, r) {
  shadow(ctx, x + 8, y + 5, 30 * r.s, 10 * r.s);
  ctx.fillStyle = r.hue > 0.6 ? "#dfe7f2" : "#8d99ae";
  ctx.beginPath();
  ctx.moveTo(x - 30 * r.s, y); ctx.lineTo(x - 8 * r.s, y - 52 * r.s);
  ctx.lineTo(x + 14 * r.s, y - 34 * r.s); ctx.lineTo(x + 30 * r.s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.beginPath();
  ctx.moveTo(x - 8 * r.s, y - 52 * r.s); ctx.lineTo(x + 2 * r.s, y - 38 * r.s);
  ctx.lineTo(x - 16 * r.s, y - 36 * r.s); ctx.closePath(); ctx.fill();
}

function drawFlower(ctx, x, y, f) {
  const cols = ["#ff8fab", "#ffd166", "#ffffff", "#c77dff"];
  ctx.fillStyle = cols[Math.floor(f.hue * 4) % 4];
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(x + (i % 3 - 1) * 9, y + Math.floor(i / 3) * 9 - 4, 4, 0, 6.29); ctx.fill();
  }
}

function drawReeds(ctx, x, y, r, time) {
  ctx.strokeStyle = "#3d7a4a"; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 6, y);
    ctx.quadraticCurveTo(x + i * 7, y - 22 * r.s, x + i * 9 + Math.sin(time * 2 + x) * 3, y - 34 * r.s);
    ctx.stroke();
  }
}

function drawHouse(ctx, x, y, h) {
  const s = h.s;
  shadow(ctx, x + 10, y + 8, 52 * s, 15 * s);
  ctx.fillStyle = "#f4e3c1"; ctx.fillRect(x - 38 * s, y - 42 * s, 76 * s, 46 * s);
  const roofs = ["#c8553d", "#588157", "#3a6ea5", "#bc6c25"];
  ctx.fillStyle = roofs[Math.floor(h.hue * 4) % 4];
  ctx.beginPath();
  ctx.moveTo(x - 48 * s, y - 40 * s); ctx.lineTo(x, y - 82 * s); ctx.lineTo(x + 48 * s, y - 40 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6d4a2f"; ctx.fillRect(x - 9 * s, y - 30 * s, 18 * s, 34 * s);
  ctx.fillStyle = "#ffe9a8";
  ctx.fillRect(x - 30 * s, y - 32 * s, 13 * s, 13 * s);
  ctx.fillRect(x + 17 * s, y - 32 * s, 13 * s, 13 * s);
}

function drawLandmark(ctx, x, y, l, lit, time) {
  shadow(ctx, x + 8, y + 6, 44, 13);
  // Beacon flame above every landmark; gold once lit.
  const fy = y - 104 + Math.sin(time * 3 + l.x) * 3;
  ctx.fillStyle = lit ? "#ffd166" : "rgba(255,255,255,.55)";
  ctx.beginPath(); ctx.arc(x, fy, lit ? 13 : 8, 0, 6.29); ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, fy, 2, x, fy, 54);
    glow.addColorStop(0, "rgba(255,209,102,.8)"); glow.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, fy, 54, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = "#5b4a2f"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x, fy + 10); ctx.stroke();

  ctx.save(); ctx.translate(x, y);
  switch (l.icon) {
    case "bell":
      ctx.fillStyle = "#8d6e63"; ctx.fillRect(-26, -78, 52, 78);
      ctx.fillStyle = "#c8553d"; ctx.beginPath(); ctx.moveTo(-34, -76); ctx.lineTo(0, -112); ctx.lineTo(34, -76); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(0, -52, 17, 0, 6.29); ctx.fill();
      break;
    case "wheel":
      ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(0, -38, 36, 0, 6.29); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + time * 0.4;
        ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(Math.cos(a) * 36, -38 + Math.sin(a) * 36); ctx.stroke();
      }
      ctx.fillStyle = "#f4e3c1"; ctx.fillRect(30, -64, 52, 64);
      ctx.fillStyle = "#bc6c25"; ctx.beginPath(); ctx.moveTo(24, -62); ctx.lineTo(56, -92); ctx.lineTo(88, -62); ctx.fill();
      break;
    case "silo":
      ctx.fillStyle = "#cfd8dc"; ctx.fillRect(-24, -96, 48, 96);
      ctx.fillStyle = "#90a4ae"; ctx.beginPath(); ctx.arc(0, -96, 24, 3.14, 0); ctx.fill();
      ctx.fillStyle = "#d9b84a"; for (let i = 0; i < 5; i++) ctx.fillRect(-34 + i * 15, -16, 11, 16);
      break;
    case "dock":
      ctx.fillStyle = "#8a623d"; for (let i = 0; i < 6; i++) ctx.fillRect(-52 + i * 18, -10, 14, 34);
      ctx.fillStyle = "#6d4a2f"; ctx.fillRect(-56, -16, 112, 9);
      break;
    case "lantern":
      for (const dx of [-44, 0, 44]) {
        ctx.strokeStyle = "#37474f"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(dx, 0); ctx.lineTo(dx, -62); ctx.stroke();
        ctx.fillStyle = "#ffe9a8"; ctx.fillRect(dx - 10, -82, 20, 24);
        ctx.strokeStyle = "#37474f"; ctx.lineWidth = 3; ctx.strokeRect(dx - 10, -82, 20, 24);
      }
      break;
    case "tree":
      ctx.fillStyle = "#5d4037"; ctx.fillRect(-15, -70, 30, 72);
      ctx.fillStyle = "#2f7d46";
      for (const [dx, dy, r] of [[0, -118, 58], [-46, -88, 40], [46, -88, 40]]) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = "#3e2723"; ctx.beginPath(); ctx.ellipse(0, -34, 14, 20, 0, 0, 6.29); ctx.fill();
      break;
    case "bridge":
      ctx.strokeStyle = "#90a4ae"; ctx.lineWidth = 17;
      ctx.beginPath(); ctx.arc(0, 26, 76, 3.5, 5.93); ctx.stroke();
      ctx.strokeStyle = "#607d8b"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 26, 88, 3.5, 5.93); ctx.stroke();
      break;
    case "falls":
      ctx.fillStyle = "#8d99ae";
      ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-20, -110); ctx.lineTo(28, -110); ctx.lineTo(58, 0); ctx.fill();
      ctx.fillStyle = "#bfe9f7"; ctx.fillRect(-13, -108, 26, 104);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 6; i++) ctx.fillRect(-11 + (i % 3) * 8, -100 + ((i * 37 + time * 130) % 96), 4, 18);
      break;
    case "beacon":
      ctx.fillStyle = "#78909c";
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-14, -92); ctx.lineTo(14, -92); ctx.lineTo(34, 0); ctx.fill();
      break;
    case "perch":
      ctx.strokeStyle = "#6d4a2f"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(0, -72); ctx.lineTo(44, 0); ctx.stroke();
      ctx.fillStyle = "#e76f51";
      ctx.beginPath(); ctx.moveTo(-58, -78); ctx.lineTo(58, -78); ctx.lineTo(0, -52); ctx.fill();
      break;
    case "light":
      ctx.fillStyle = "#ffffff"; ctx.fillRect(-20, -118, 40, 118);
      ctx.fillStyle = "#e63946";
      ctx.fillRect(-20, -96, 40, 20); ctx.fillRect(-20, -56, 40, 20);
      ctx.fillStyle = "#ffe9a8"; ctx.fillRect(-13, -136, 26, 20);
      ctx.fillStyle = "rgba(255,233,168,.35)";
      ctx.beginPath(); ctx.moveTo(0, -126);
      ctx.lineTo(Math.cos(time * 0.7) * 230, -126 + Math.sin(time * 0.7) * 60 - 26);
      ctx.lineTo(Math.cos(time * 0.7) * 230, -126 + Math.sin(time * 0.7) * 60 + 26);
      ctx.fill();
      break;
    case "market":
      for (const [dx, col] of [[-52, "#e76f51"], [0, "#2a9d8f"], [52, "#f2b134"]]) {
        ctx.fillStyle = "#8a623d"; ctx.fillRect(dx - 30, -34, 60, 34);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(dx - 38, -34); ctx.lineTo(dx, -66); ctx.lineTo(dx + 38, -34); ctx.fill();
      }
      break;
    default:
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, -40, 26, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

export function drawAnimal(ctx, x, y, c, walk = 0, scale = 1, dir = 1) {
  const s = scale, bob = Math.abs(Math.sin(walk * 6)) * 3 * s;
  shadow(ctx, x, y + 4, 22 * s, 8 * s);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(dir * s, s);
  // Tail
  ctx.strokeStyle = c.body; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-14, -12);
  ctx.quadraticCurveTo(-34, -8 + Math.sin(walk * 6) * 5, -40, -22); ctx.stroke();
  // Feet
  ctx.fillStyle = "#4a3428";
  const step = Math.sin(walk * 6) * 7;
  ctx.beginPath(); ctx.ellipse(-8 + step, 0, 8, 5, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10 - step, 0, 8, 5, 0, 0, 6.29); ctx.fill();
  // Body + belly
  ctx.fillStyle = c.body;
  ctx.beginPath(); ctx.ellipse(0, -22, 19, 24, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "rgba(255,244,220,.9)";
  ctx.beginPath(); ctx.ellipse(4, -18, 11, 16, 0, 0, 6.29); ctx.fill();
  // Head, ears, muzzle
  ctx.fillStyle = c.body;
  ctx.beginPath(); ctx.arc(4, -52, 17, 0, 6.29); ctx.fill();
  for (const dx of [-8, 14]) { ctx.beginPath(); ctx.arc(dx, -66, 7, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = "rgba(255,244,220,.95)";
  ctx.beginPath(); ctx.ellipse(13, -46, 10, 8, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#263238";
  ctx.beginPath(); ctx.arc(20, -49, 3.4, 0, 6.29); ctx.fill(); // nose
  ctx.beginPath(); ctx.arc(9, -56, 3, 0, 6.29); ctx.fill();  // eye
  if (c.kind === "heron" || c.kind === "sparrow") {
    ctx.fillStyle = "#f2b134";
    ctx.beginPath(); ctx.moveTo(18, -50); ctx.lineTo(42, -45); ctx.lineTo(18, -41); ctx.fill();
  }
  if (c.kind === "goat") {
    ctx.strokeStyle = "#b8a88a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-2, -68, 10, 3.4, 5.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(12, -68, 10, 3.8, 6.0); ctx.stroke();
  }
  if (c.kind === "crab") {
    ctx.fillStyle = c.body;
    for (const dx of [-26, 30]) { ctx.beginPath(); ctx.arc(dx, -30, 11, 0, 6.29); ctx.fill(); }
  }
  // Scarf — each companion's colour, readable at thumbnail size.
  ctx.fillStyle = c.scarf;
  roundRect(ctx, -13, -42, 34, 10, 5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, -34); ctx.lineTo(-24, -14 + Math.sin(walk * 6) * 3); ctx.lineTo(-6, -16); ctx.fill();
  ctx.restore();
}

export function drawCart(ctx, x, y, angle, active) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  shadow(ctx, 4, 10, 46, 14);
  ctx.fillStyle = "#a9744f"; roundRect(ctx, -42, -24, 84, 44, 8); ctx.fill();
  ctx.strokeStyle = "#6d4a2f"; ctx.lineWidth = 4; roundRect(ctx, -42, -24, 84, 44, 8); ctx.stroke();
  ctx.fillStyle = "#e9c46a";
  for (const dx of [-26, 0, 26]) { ctx.beginPath(); ctx.arc(dx, -8, 13, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = "#c8553d"; ctx.beginPath(); ctx.arc(0, -22, 12, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#37474f";
  for (const [dx, dy] of [[-30, 24], [30, 24], [-30, -26], [30, -26]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#eceff1"; ctx.beginPath(); ctx.arc(dx, dy, 4, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#37474f";
  }
  if (active) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; roundRect(ctx, -50, -32, 100, 62, 12); ctx.stroke(); }
  ctx.restore();
}

export function drawRaft(ctx, x, y, angle, active) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  shadow(ctx, 4, 12, 52, 15);
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i % 2 ? "#b08968" : "#9c6644";
    roundRect(ctx, -52, i * 13 - 6, 104, 11, 5); ctx.fill();
  }
  ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -58); ctx.stroke();
  ctx.fillStyle = "#fff3e0";
  ctx.beginPath(); ctx.moveTo(2, -58); ctx.lineTo(38, -34); ctx.lineTo(2, -12); ctx.fill();
  ctx.fillStyle = "#e76f51"; ctx.fillRect(2, -58, 20, 7);
  if (active) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; roundRect(ctx, -60, -40, 120, 76, 12); ctx.stroke(); }
  ctx.restore();
}

function drawGlider(ctx, x, y, p) {
  shadow(ctx, x, y + 8, 40, 11);
  ctx.save(); ctx.translate(x, y - 92); ctx.rotate(Math.sin(p.walk * 2) * 0.06);
  ctx.fillStyle = "#e76f51";
  ctx.beginPath(); ctx.moveTo(-96, 0); ctx.quadraticCurveTo(0, -34, 96, 0);
  ctx.quadraticCurveTo(0, 12, -96, 0); ctx.fill();
  ctx.fillStyle = "#f4a261";
  ctx.beginPath(); ctx.moveTo(-96, 0); ctx.quadraticCurveTo(0, -34, 0, -6);
  ctx.quadraticCurveTo(-48, 4, -96, 0); ctx.fill();
  ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-60, -4); ctx.lineTo(0, 34); ctx.lineTo(60, -4); ctx.stroke();
  ctx.restore();
}
