// Canvas overlay. The caller owns the viewport and pixel ratio.
const gold = "#e9c589",
  cream = "#fff2d6",
  ink = "#08141f",
  ember = "#ff7659";
const tau = Math.PI * 2;
const fraction = (a) => Math.max(0, Math.min(1, a.hp / a.maxHp));
const angle = (p, a) => Math.atan2(a.x - p.x, p.z - a.z) - p.yaw;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const glyphs = {
  heart: "M0 9C-2 6-10 2-10-4C-10-10-3-11 0-6C3-11 10-10 10-4C10 2 2 6 0 9Z",
  hall: "M-10 9V-6H-7V-3H-4V-10H-1.5V-7H1.5V-10H4V-3H7V-6H10V9H3V4A3 3 0 0 0-3 4V9Z",
  fire: "M-7-4C-9 3-1 0-3-11C3-9 5-5 5 0C7-1 7-3 7-4C13 6 4 10 1 10C3 7 3 5 0 2C-1 5-5 6-2 10C-8 9-12 2-7-4Z",
  arrow: "M-2 13L-2 7L2 3L2-7L-1-3L2-15L5-3L2-7L2 3L6 7L6 13L2 9Z",
  crown: "M-10-6L-4-1L0-8L4-1L10-6L7 5H-7ZM-7 7H7V9H-7Z",
};
const art = {};

function shape(c, name, x, y, scale, color, rotation = 0) {
  art[name] ??= new Path2D(glyphs[name]);
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(scale, scale);
  c.fillStyle = color;
  c.fill(art[name]);
  c.restore();
}

function label(
  c,
  text,
  x,
  y,
  size,
  color = cream,
  align = "left",
  title = false,
) {
  c.font = title
    ? `630 ${size}px Cinzel, Georgia, serif`
    : `600 ${size}px Source,"Segoe UI",sans-serif`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(text, x, y);
}

function line(c, color, x1, y1, x2, y2, thickness = 1) {
  c.strokeStyle = color;
  c.lineWidth = thickness;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

function disc(c, x, y, radius, fill, border, stroke = 1) {
  c.beginPath();
  c.arc(x, y, radius, 0, tau);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (border) {
    c.lineWidth = stroke;
    c.strokeStyle = border;
    c.stroke();
  }
}

function diamond(c, x, y, radius, fill, border) {
  c.beginPath();
  c.moveTo(x, y - radius);
  c.lineTo(x + radius, y);
  c.lineTo(x, y + radius);
  c.lineTo(x - radius, y);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (border) {
    c.lineWidth = 1.2;
    c.strokeStyle = border;
    c.stroke();
  }
}

function fade(c, x, y, w, h, color) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, color);
  g.addColorStop(1, "#07121d00");
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

function rule(c, x, y, width) {
  const g = c.createLinearGradient(x, 0, x + width, 0);
  g.addColorStop(0, "#e9c58900");
  g.addColorStop(0.3, gold);
  g.addColorStop(0.7, gold);
  g.addColorStop(1, "#e9c58900");
  line(c, g, x, y, x + width, y);
}

function vitals(c, sim, width, inset) {
  const hall = sim.buildings.find((b) => b.type === "hall");
  const row = (a, y, title, icon, light, dark) => {
    const x = inset + 34;
    diamond(c, inset + 13, y + 7, 17, "#07131eeb", "#cfa865df");
    shape(c, icon, inset + 13, y + 7, 0.76, gold);
    const ratio = fraction(a);
    const display = width < 175 && a === hall ? "Hall" : title;
    label(c, display, x, y, 15, cream, "left", true);
    label(
      c,
      Math.ceil(a.hp) + " / " + a.maxHp,
      x + width,
      y,
      15,
      ratio < 0.3 ? ember : cream,
      "right",
    );
    const g = c.createLinearGradient(x, y + 10, x, y + 18);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    c.fillStyle = "#020a12";
    c.fillRect(x - 1, y + 9, width + 2, 10);
    c.fillStyle = g;
    c.fillRect(x, y + 10, width * ratio, 8);
    c.lineWidth = 0.8;
    c.strokeStyle = "#edcb8ea8";
    c.strokeRect(x - 1, y + 9, width + 2, 10);
    for (let i = 1; i < 4; i++) {
      const tick = x + (i * width) / 4;
      line(c, "#0a121c80", tick, y + 10, tick, y + 18);
    }
  };
  row(sim.player, inset + 2, "Warden", "heart", "#e36c51", "#a9362a");
  row(hall, inset + 44, "Great Hall", "hall", "#82cccf", "#3f848c");
}

function siege(c, sim, mission, x, inset, compact) {
  const stage =
    mission.stages?.filter((stage) => stage.at <= sim.time).length || 1;
  const total = mission.stages?.length || 1;
  const stageText = `Stage ${stage} / ${total}`;
  const intro = `Siege ${mission.n}`;
  const y = inset + 4;
  if (compact) {
    label(c, intro, x, y, 19, cream, "right", true);
    label(c, stageText, x, y + 22, 15, gold, "right");
  } else {
    label(c, stageText, x, y, 17, gold, "right");
    const cut = x - c.measureText(stageText).width - 13;
    diamond(c, cut, y, 3, gold);
    label(c, intro, cut - 13, y, 21, cream, "right", true);
    rule(c, x - 216, y + 18, 220);
  }
  const next =
    mission.spawns[mission.spawns.length - sim.remaining + sim.enemies.length];
  const waiting = next && !sim.enemies.length;
  const inWoods =
    sim.enemies.length && sim.enemies.every((a) => a.markerAlpha === 0);
  const text = waiting
    ? `Next attack in ${Math.max(1, Math.ceil(next.at - sim.time))}s`
    : inWoods
      ? "Movement in the woods"
      : sim.remaining === 1
        ? "1 attacker left"
        : `${sim.remaining} attackers left`;
  const yy = y + (compact ? 43 : 37);
  label(c, text, x, yy, compact ? 15 : 17, cream, "right");
  diamond(
    c,
    x - c.measureText(text).width - 12,
    yy,
    5,
    waiting ? gold : ember,
    ink,
  );
}

function compass(c, sim, width, y) {
  const p = sim.player;
  const names = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const span = 2.63;
  rule(c, -width * 0.52, y, width * 1.04);
  for (let i = 0; i < 48; i++) {
    const d = wrap((i * tau) / 48 - p.yaw);
    if (Math.abs(d) > span * 0.5) continue;
    const x = (width * d) / span,
      major = i % 6 === 0;
    c.globalAlpha = Math.min(1, 5 * (1 - (Math.abs(d) * 2) / span));
    line(
      c,
      major ? gold : "#e5d4aeaf",
      x,
      y - 1,
      x,
      y - (major ? 10 : i % 3 === 0 ? 7 : 4),
      major ? 1.5 : 1,
    );
    if (major)
      label(
        c,
        names[i / 6],
        x,
        y - 22,
        i % 12 ? 13 : 17,
        i === 0 ? gold : cream,
        "center",
        true,
      );
  }
  c.globalAlpha = 1;
  diamond(c, 0, y, 4, cream, ink);
  // Group tightly packed opponents so a late campaign army reads as a front.
  const seen = new Set();
  for (const a of sim.enemies) {
    if (a.inCover || a.markerAlpha === 0) continue;
    const d = wrap(angle(p, a));
    const x = Math.max(-0.51, Math.min(0.51, d / span)) * width;
    const bin = Math.round(x / 8);
    if (seen.has(bin)) continue;
    seen.add(bin);
    c.globalAlpha = a.markerAlpha;
    diamond(c, x, y + 10, 4, a.kind === "chief" ? gold : ember, ink);
  }
  c.globalAlpha = 1;
}

function map(c, sim, x, y, r) {
  c.save();
  c.translate(x, y);
  disc(c, 0, 0, r + 4, "#030a10bf", "#b89860");
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, "#1e3841cd");
  g.addColorStop(1, "#0b1925eb");
  disc(c, 0, 0, r, g, "#e6c282", 1.5);
  for (let i = 0; i < 32; i++) {
    const u = Math.sin((i * tau) / 32),
      v = Math.cos((i * tau) / 32);
    const start = i % 8 === 0 ? r - 7 : i % 4 === 0 ? r - 4 : r - 2;
    line(c, "#eacf9d9c", u * start, v * start, u * r, v * r);
  }
  const scale = (r - 9) / ((sim.radius ?? 16) + 30);
  const p = sim.player;
  const point = (a) => {
    const s = Math.min(scale, (r - 6) / Math.max(0.1, Math.hypot(a.x, a.z)));
    return [a.x * s, a.z * s];
  };
  const [px, pz] = point(p);
  c.save();
  c.beginPath();
  c.arc(0, 0, r - 1, 0, tau);
  c.clip();
  line(c, "#d3c8ab24", 0, -r, 0, r);
  line(c, "#d3c8ab24", -r, 0, r, 0);
  disc(c, 0, 0, r * 0.51, null, "#d3c8ab24");
  c.save();
  c.translate(px, pz);
  c.rotate(p.yaw);
  c.fillStyle = "#e9c58924";
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, r * 2, -Math.PI * 0.75, -Math.PI * 0.25);
  c.fill();
  c.restore();
  for (const b of sim.buildings) {
    if (!b.hp) continue;
    const [bx, bz] = point(b);
    const bar = b.type === "wall" || b.type === "gate";
    const size = Math.max(2.5, (bar ? 4 : 3.25) * scale);
    const w = bar && b.rot ? 2 : size,
      h = bar && !b.rot ? 2 : size;
    c.fillStyle = b.type === "hall" ? gold : bar ? "#acb6ac" : "#b19e7d";
    c.fillRect(bx - w / 2, bz - h / 2, w, h);
    if (b.fire) shape(c, "fire", bx, bz, 0.6, "#ff9343");
  }
  for (const a of sim.guards)
    if (a.hp) disc(c, ...point(a), 2.35, "#88dce2", ink);
  for (const a of sim.enemies) {
    if (a.inCover || a.markerAlpha === 0) continue;
    c.globalAlpha = a.markerAlpha;
    diamond(c, ...point(a), a.kind === "chief" ? 5 : 3.6, ember, "#521e1a");
  }
  c.globalAlpha = 1;
  c.translate(px, pz);
  c.rotate(p.yaw);
  c.beginPath();
  c.moveTo(0, -8);
  c.lineTo(5.3, 6);
  c.lineTo(0, 3);
  c.lineTo(-5.3, 6);
  c.closePath();
  c.fillStyle = cream;
  c.fill();
  c.lineWidth = 1.25;
  c.strokeStyle = ink;
  c.stroke();
  c.restore();
  diamond(c, 0, -r - 2, 11, ink, gold);
  label(c, "N", 0, -r - 1.5, 11, gold, "center", true);
  c.restore();
}

function markers(c, sim, view, scale, w, h) {
  const p = sim.player;
  const point = (a, height) => {
    const pt = view.project(a.x, height, a.z);
    const x = pt.x / scale,
      y = pt.y / scale;
    return pt.visible && x > 10 && x < w - 10 && y > 92 && y < h - 60
      ? { x, y }
      : null;
  };
  const health = (x, y, a, width, color) => {
    c.fillStyle = ink;
    c.fillRect(x - width / 2 - 1, y - 1, width + 2, 5);
    c.fillStyle = color;
    c.fillRect(x - width / 2, y, width * fraction(a), 3);
  };
  for (const b of sim.buildings) {
    if (!b.hp || (!b.fire && b.hp === b.maxHp)) continue;
    const pt = point(b, b.height + 0.45);
    if (!pt) continue;
    health(pt.x, pt.y, b, 32, b.fire ? ember : gold);
    if (b.fire) {
      diamond(c, pt.x, pt.y - 17, 13, "#391912ef", "#e4a05b");
      shape(c, "fire", pt.x, pt.y - 17, 0.66, "#ffbc65");
    }
  }
  for (const a of sim.guards) {
    if (a.hp <= 0 || a.hp >= a.maxHp) continue;
    const pt = point(a, a.y + 2.15);
    if (pt) health(pt.x, pt.y, a, 23, "#86cbd4");
  }
  let left = false,
    right = false;
  for (const a of sim.enemies) {
    if (a.inCover || a.markerAlpha === 0) continue;
    const chief = a.kind === "chief";
    const pt = point(a, a.y + (chief ? 2.3 : a.kind === "brute" ? 2.15 : 1.9));
    const distance = Math.hypot(a.x - p.x, a.z - p.z);
    if (!pt) {
      const d = wrap(angle(p, a));
      if (distance < 10 && Math.abs(d) > 0.85) {
        if (d < 0) left = true;
        else right = true;
      }
      continue;
    }
    const x = pt.x,
      y = pt.y - 9;
    c.globalAlpha = a.markerAlpha;
    if (chief) {
      diamond(c, x, y - 11, 15, "#401b18ee", gold);
      shape(c, "crown", x, y - 11, 0.8, gold);
    } else {
      const radius = distance > 32 ? 4.25 : 5;
      diamond(c, x, y, radius, ember, "#481805");
    }
    if (chief || a.hp < a.maxHp) health(c, x, y + 6, a, chief ? 56 : 29, ember);
  }
  c.globalAlpha = 1;
  for (const side of [-1, 1])
    if (side < 0 ? left : right) {
      const x = side < 0 ? 13 : w - 13;
      for (const dir of [-1, 1])
        line(c, ember, x, h / 2, x - side * 10, h / 2 + dir * 10, 3);
    }
}

function reticle(c, p, feedback) {
  c.save();
  c.shadowBlur = 3;
  c.shadowColor = "#000";
  const hit = feedback.hit || 0;
  disc(c, 0, 0, 1.65, hit ? ember : cream, "#211708b3");
  const gap = 4 + (1 - p.draw) * 2 + p.reload * 3;
  for (let i = 0; i < 4; i++) {
    c.rotate(tau / 4);
    line(c, "#07121c77", gap, 0, gap + 5, 0, 3.5);
    line(c, p.draw >= 1 ? gold : cream, gap, 0, gap + 5, 0, 1.5);
    if (hit) line(c, `rgba(255,161,101,${hit})`, 6, 6, 12, 12, 2);
  }
  if (p.draw || p.reload) {
    const ratio = p.draw || 1 - p.reload;
    c.beginPath();
    c.arc(0, 0, 20, Math.PI * 0.25, Math.PI * 0.75);
    c.strokeStyle = "#091522ac";
    c.lineWidth = 4;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, 20, Math.PI * 0.25, Math.PI * (0.25 + 0.5 * ratio));
    c.strokeStyle = p.draw ? gold : cream;
    c.lineWidth = 2;
    c.stroke();
  }
  if (p.hint) {
    c.font = "600 16px Source, sans-serif";
    const length = c.measureText(p.hint).width + 32;
    c.fillStyle = "#07141de6";
    c.fillRect(-length / 2, 45, length, 32);
    rule(c, -length / 2, 45, length);
    rule(c, -length / 2, 77, length);
    label(c, p.hint, 0, 62, 16, cream, "center");
  }
  c.restore();
}

function guides(c, w, h, sim, available) {
  const compact = available < 420;
  const walk = [
    ["WASD", "Move"],
    ["Shift", "Sprint"],
    ["Space", "Jump"],
  ];
  const fight = [
    ["F", "Melee"],
    ["E", "Interact"],
    ["P", "Pause"],
  ];
  const tactics = [
    ["Q", "Rally", sim.rallyTime > 0],
    ["1", "Auto", !sim.command || sim.command === "watch"],
    ["2", "Defend", sim.command === "hold"],
    ["3", "Fires", sim.command === "fire"],
  ];
  const controls = (items, y) => {
    c.font = "600 14px Source, sans-serif";
    const widths = items.map(([key, action]) => {
      const button = Math.max(22, c.measureText(key).width + 13);
      return [button, button + c.measureText(action).width + 23];
    });
    const width = widths.reduce((sum, [, item]) => sum + item, 0) - 16;
    if (width > available) return false;
    let x = w / 2 - width / 2;
    for (let i = 0; i < items.length; i++) {
      const [key, action, active] = items[i],
        [button, item] = widths[i];
      c.fillStyle = active ? "#d8ab67" : "#071726bf";
      c.fillRect(x, y - 11, button, 22);
      c.strokeStyle = active ? cream : "#dfca9dbd";
      c.lineWidth = 1;
      c.strokeRect(x, y - 11, button, 22);
      label(
        c,
        key,
        x + button * 0.5,
        y + 1,
        14,
        active ? ink : cream,
        "center",
      );
      label(c, action, x + button + 7, y, 14, active ? gold : cream);
      x += item;
    }
    return true;
  };
  const guards = sim.guards.some((g) => g.hp);
  const y = h - 28;
  if (guards) {
    if (!controls([...fight, ...tactics], y)) {
      if (h > 620 && !compact) controls(fight, y - 30);
      controls(tactics, y);
    }
  } else if (!controls([...walk, ...fight], y)) {
    controls(fight, y);
  }
}

function bow(c, w, h, inset, p, feedback) {
  const y = h - inset - 25,
    x = w - inset;
  const title = p.swing
    ? "Melee"
    : p.reload
      ? "Nocking"
      : p.draw >= 1
        ? "Full draw"
        : p.draw
          ? "Drawing"
          : "Bow ready";
  const ready = p.swing ? 1 - p.swing : p.reload ? 1 - p.reload : p.draw || 1;
  const ratio = Math.max(0.01, Math.min(1, ready));
  label(c, title, x - 43, y - 8, 16, cream, "right", true);
  const rail = Math.max(95, c.measureText(title).width);
  line(c, ink, x - 43 - rail, y + 8, x - 43, y + 8, 6);
  line(c, gold, x - 43 - rail, y + 8, x - 43 - rail * (1 - ratio), y + 8, 3);
  diamond(c, x - 18, y, 24, ink, "#c9a262");
  shape(c, "arrow", x - 19, y + 1, 1, gold, Math.PI * 0.25);
  line(c, gold, x - 27, y + 9, x - 10, y - 9, 1.6);
  if (feedback.help && w > 640) {
    const prompt =
      feedback.locked === false
        ? "Drag to aim   ·   Click to shoot"
        : "Hold LMB to draw   ·   RMB to focus";
    label(c, prompt, x, y - 42, 14, cream, "right");
  }
}

export function drawHud(ctx, width, height, sim, mission, view, feedback = {}) {
  const c = ctx;
  const scale = Math.max(0.77, Math.min(1.42, width / 1260, height / 730));
  const w = width / scale,
    h = height / scale;
  const inset = w < 760 ? 16 : 27;
  const compact = w < 820;
  const mapRadius = Math.min(74, w * 0.085, h * 0.108);
  const barWidth = Math.min(207, Math.max(134, w * 0.185));
  c.save();
  c.scale(scale, scale);
  c.lineCap = "round";
  c.lineJoin = "round";
  fade(c, 0, 0, w, Math.min(190, h * 0.3), "#020d19de");
  fade(c, 0, h, w, -Math.min(150, h * 0.27), "#020b16e8");
  if (feedback.hurt > 0) {
    const r = Math.hypot(w, h) / 2;
    const g = c.createRadialGradient(w / 2, h / 2, r * 0.35, w / 2, h / 2, r);
    g.addColorStop(0, "#8b120800");
    g.addColorStop(1, `rgba(185,28,10,${feedback.hurt * 0.88})`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  markers(c, sim, view, scale, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  reticle(c, sim.player, feedback);
  c.restore();
  c.shadowColor = "#000d";
  c.shadowBlur = 4;
  c.shadowOffsetY = 1;
  vitals(c, sim, barWidth, inset);
  siege(c, sim, mission, w - inset, inset, compact);
  const compassWidth = Math.min(396, w - 2 * (inset + barWidth + 80));
  if (compassWidth >= 176) {
    c.save();
    c.translate(w / 2, 0);
    compass(c, sim, compassWidth, inset + 28);
    c.restore();
  }
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.shadowColor = "transparent";
  map(c, sim, inset + mapRadius, h - inset - mapRadius, mapRadius);
  c.shadowColor = "#000";
  c.shadowBlur = 5;
  bow(c, w, h, inset, sim.player, feedback);
  if (feedback.help)
    guides(c, w, h, sim, w - 2 * (inset + Math.max(mapRadius * 2 + 24, 181)));
  c.restore();
}
