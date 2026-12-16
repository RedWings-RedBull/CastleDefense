import {
  crest, groundHeight, marchStart, spacing, trailCenter, trailPoint, treeLine,
} from "./frontier.mjs";

// Greyhaven's battle rules use metres, seconds and feet-level actor positions.
// All live state belongs to a single attempt. A retry never mutates the town.
const BASE = {
  hp: 100,
  damage: 50,
  drawTime: 0.85,
  reloadTime: 1.05,
  melee: 35,
  speed: 5,
  armor: 0,
  multishot: 1,
  pierce: 0,
  guardDamage: 24,
  guardHp: 80,
  firePower: 1,
  guardRange: 25,
  regen: 0,
  crit: 0.05,
  difficulty: 1,
};
const FOES = {
  raider: { hp: 40, speed: 2.8, attack: 26, interval: 1.6, height: 1.9 },
  torch: { hp: 33, speed: 3.1, attack: 17, interval: 1.45, height: 1.9 },
  hunter: { hp: 37, speed: 2.9, attack: 16, interval: 2.7, height: 1.9 },
  brute: { hp: 118, speed: 2.3, attack: 37, interval: 2, height: 2.15 },
  chief: { hp: 480, speed: 2.6, attack: 46, interval: 1.7, height: 2.3 },
};
const SIDES = {
  north: 0,
  east: Math.PI / 2,
  south: Math.PI,
  west: -Math.PI / 2,
};
const deck = (b) =>
  b.type === "tower" || b.type === "gate" || b.type === "wall";
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const sq = (x) => x * x;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const bearing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const alive = (a) => a.hp > 0;
const tile = (v) => Math.round(v / 4);
const key = (i, j) => i + j * 128;
const cell = (p) => key(tile(p.x), tile(p.z));
const reach = (b) => (b.type === "wall" || b.type === "gate" ? 0.55 : 1.72);
const halfX = (b) => (deck(b) && !b.rot ? 2 : reach(b));
const halfZ = (b) => (deck(b) && b.rot ? 2 : reach(b));
const edge = (p, b) =>
  Math.hypot(
    Math.max(0, Math.abs(p.x - b.x) - halfX(b)),
    Math.max(0, Math.abs(p.z - b.z) - halfZ(b)),
  );
const nearest = (p, list, range, accept = alive) => {
  let found;
  for (const candidate of list) {
    const d = dist(p, candidate);
    if (d < range && accept(candidate)) {
      found = candidate;
      range = d;
    }
  }
  return found;
};

// Find the first overlap along a segment, including thin walls traversed
// entirely in a single simulation step. Returns Infinity for no contact.
function boxHit(a, b, block, pad) {
  let enter = 0,
    exit = 1;
  for (const axis of ["x", "z", "y"]) {
    const mid = axis === "y" ? block.height / 2 : block[axis];
    const radius =
      axis === "y" ? mid : pad + (axis === "x" ? halfX(block) : halfZ(block));
    const d = b[axis] - a[axis],
      q = mid - a[axis];
    if (Math.abs(d) < 1e-8) {
      if (Math.abs(q) > radius) return Infinity;
    } else {
      const l = (q - radius) / d,
        r = (q + radius) / d;
      enter = Math.max(enter, Math.min(l, r));
      exit = Math.min(exit, Math.max(l, r));
      if (exit < enter) return Infinity;
    }
  }
  return enter;
}

// Fields are shared by all attackers heading for the same tile. Inexpensive
// detours are preferred, but a ring of walls can always be breached.
function routeField(goal, grid, friendly, limit) {
  const cost = new Map([[goal, 0]]);
  const route = new Map(),
    queue = [goal];
  for (let i = 0; i < queue.length; ++i) {
    const k = queue[i],
      b = grid.get(k);
    let step = 1;
    if (b && k !== goal) {
      if (friendly && b.type !== "gate") continue;
      if (!friendly) step += 2 + Math.min(6, b.hp / 120);
    }
    const z = Math.round(k / 128),
      x = k - z * 128;
    const offer = (n) => {
      const alt = cost.get(k) + step;
      if (alt >= (cost.get(n) ?? Infinity)) return;
      cost.set(n, alt);
      route.set(n, k);
      queue.push(n);
    };
    if (x < limit) offer(k + 1);
    if (x > -limit) offer(k - 1);
    if (z < limit) offer(k + 128);
    if (z > -limit) offer(k - 128);
  }
  return route;
}

function actor(kind, id, x, z, hp) {
  return {
    kind,
    id,
    x,
    z,
    y: 0,
    hp,
    maxHp: hp,
    facing: 0,
    moving: false,
    action: "idle",
    phase: 0,
    cooldown: 0,
    actionTime: 0,
    duration: 0,
  };
}

function act(a, action, duration) {
  a.action = action;
  a.phase = 0;
  a.actionTime = a.duration = duration;
}

export function createBattle(town, mission, upgrades = {}) {
  const stats = { ...BASE, ...upgrades };
  const n = mission.n ?? town.n;
  const size = town.radius + 30;
  const forest = treeLine(town.radius);
  const ridge = crest(town.radius);
  const entry = marchStart(town.radius);
  const buildings = town.buildings.map((b) => ({
    ...b,
    fire: 0,
    heat: 0,
    wet: 0,
    height:
      b.height ??
      (deck(b)
        ? (b.type === "tower" ? 3.7 : 2) + b.level * 0.8
        : b.type === "farm"
          ? 0.6
          : 4.7),
  }));
  const grid = new Map(buildings.filter(alive).map((b) => [cell(b), b]));
  const hall = buildings.find((b) => b.type === "hall");
  const wells = buildings.filter((b) => b.type === "well");
  const paths = new Map();
  const spawns = mission.spawns.slice().sort((a, b) => a.at - b.at);
  const progress = (n - 1) / 519;
  const vitality = 1 + 9.6 * Math.pow(progress, 0.8);
  const strength = (1 + 2.8 * Math.sqrt(progress)) * stats.difficulty;
  const yaw = SIDES[mission.direction] ?? 0;
  const player = {
    x: Math.round(5 * Math.sin(yaw)),
    z: Math.round(-5 * Math.cos(yaw)),
    y: 0,
    yaw,
    pitch: 0,
    hp: stats.hp,
    maxHp: stats.hp,
    draw: 0,
    reload: 0,
    swing: 0,
    hint: "",
  };
  const lookout = buildings
    .filter((b) => alive(b) && deck(b))
    .map((b) => {
      const front = b.x * Math.sin(yaw) - b.z * Math.cos(yaw);
      const lateral = Math.abs(b.x * Math.cos(yaw) + b.z * Math.sin(yaw));
      return { b, front, score: front + b.height - lateral * 0.85 };
    })
    .filter((s) => s.front >= 3 && s.score > 0)
    .sort((a, b) => b.score - a.score)[0]?.b;
  if (lookout) {
    Object.assign(player, {
      x: lookout.x,
      z: lookout.z,
      y: lookout.height,
      pitch: -Math.atan(lookout.height / 32),
    });
  } else if (grid.has(cell(player))) {
    const place = freeGround(player);
    Object.assign(player, place);
  }
  const posts = new Set();
  function takePost(g) {
    // On a crowded plot, leave a lane for the warden. Extra companies spill
    // onto the adjacent plots instead of standing inside one another.
    const spaces = [
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, 1],
      [0, -1],
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ];
    for (let r = 0; r <= 24; ++r) {
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const b = grid.get(cell(g) + key(i, j));
          if (b && !deck(b)) continue;
          const slots = b && b.type !== "tower" ? 3 : spaces.length;
          for (let index = 0; index < slots; index++) {
            const [dx, dz] = spaces[index];
            const x = g.x + 4 * i + (b?.rot ? dz : dx),
              z = g.z + 4 * j + (b?.rot ? dx : dz);
            const id = key(x, z);
            if (posts.has(id) || Math.hypot(x - player.x, z - player.z) < 0.94)
              continue;
            posts.add(id);
            return { x, z, y: b?.height ?? 0 };
          }
        }
    }
    return { ...freeGround(g), y: 0 };
  }
  const guards = town.guards.map((g) => {
    const hp = Math.round(
      stats.guardHp *
        (1 + 0.115 * (g.rank - 1)) *
        (g.trait === "strong" ? 1.2 : 1),
    );
    const { x, y, z } = takePost(g);
    const a = {
      role: "guard",
      order: "watch",
      ...g,
      ...actor("guard", g.id, x, z, hp),
      y,
      post: { x, z },
    };
    if (g.injured > 0) a.hp = Math.ceil(hp * 0.6);
    a.facing = Math.PI - yaw;
    return a;
  });
  const defenders = [player, ...guards];
  const events = [],
    enemies = [],
    arrows = [];
  const sim = {
    time: 0,
    status: "running",
    kills: 0,
    remaining: spawns.length,
    radius: town.radius,
    player,
    buildings,
    guards,
    enemies,
    fallen: [],
    arrows,
    events,
    rallyTime: 0,
    command: null,
    step,
  };
  let seed = n * 29117,
    nextSpawn = 0,
    held = false,
    interacting = false,
    jumping = false;
  let rally = false,
    velocity = 0,
    loading = 0,
    strike = 0,
    sinceHurt = 0;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const mark = (type, p, text) =>
    events.push({
      type,
      x: p.x,
      y: p.y ?? 0,
      z: p.z,
      text,
      id: p.id,
      kind: p.kind || p.type,
      impact: p.impact,
      impactHeight: p.impactHeight,
    });
  const fire = (b) => b.fire > 0 && alive(b);
  const routeMax = Math.ceil(size / 4) + 1;

  function freeGround(p) {
    for (let r = 1; r < 32; ++r) {
      const spots = [];
      for (let i = -r; i <= r; ++i)
        for (let j = -r; j <= r; ++j) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const x = tile(p.x) + i,
            z = tile(p.z) + j;
          if (!grid.has(key(x, z))) spots.push({ x: 4 * x, z: 4 * z });
        }
      if (spots.length) {
        // Equal-distance ladders descend into the town where possible.
        spots.sort((a, b) => dist(a, hall) - dist(b, hall));
        return nearest(p, spots, Infinity, () => true);
      }
    }
    return { x: 0, z: -size };
  }

  function spawn() {
    while (nextSpawn < spawns.length && spawns[nextSpawn].at <= sim.time) {
      const { kind, side, offset, at } = spawns[nextSpawn++];
      const file = offset * (town.radius + 6);
      const lane = Math.round(file / spacing);
      const spread = (file - lane * spacing) * 0.36;
      const line = trailCenter(lane, entry - forest) + spread;
      const { x, z } = trailPoint(side, line, entry);
      if (nextSpawn === 1 || mission.stages?.some((stage) => stage.at === at)) {
        // Keep the head of the column fixed for the disturbance in the canopy,
        // even when faster soldiers overtake it or the leader falls.
        sim.vanguard = { at, side, lane };
      }
      const a = actor(
        kind,
        100000 + nextSpawn,
        x,
        z,
        Math.round(FOES[kind].hp * vitality),
      );
      a.facing = -SIDES[side];
      a.lane = lane;
      a.onTrail = true;
      a.y = groundHeight(x, z, ridge);
      a.inCover = true;
      a.markerAlpha = 0;
      a.speed =
        FOES[kind].speed * (1 + progress * 0.33) * (0.95 + random() * 0.1);
      // Later retinues gain mail and shields. A warden's direct shots and
      // hand-to-hand defenders remain effective when volleys lose strength.
      const heavy = kind === "brute" || kind === "chief";
      a.armor = heavy
        ? 0.53 + 0.34 * progress
        : 0.14 + 0.54 * Math.sqrt(progress);
      enemies.push(a);
    }
  }

  function approach(a, dt) {
    if (!a.onTrail) return;
    const axis = Math.abs(a.x) > Math.abs(a.z) ? "x" : "z";
    const across = axis === "x" ? "z" : "x";
    const depth = Math.abs(a[axis]) - forest;
    if (depth <= 0) {
      a.onTrail = a.inCover = false;
      a.markerAlpha = 1;
      a.y = 0;
      return;
    }
    // Follow the curve at walking speed. Apply the change in offset so
    // soldiers who make room for each other keep their place in the file.
    const stride = Math.min(depth, a.speed * dt);
    const bend = trailCenter(a.lane, depth - stride) - trailCenter(a.lane, depth);
    const scale = stride / Math.hypot(stride, bend);
    const forward = -Math.sign(a[axis]) * stride * scale;
    const lateral = bend * scale;
    a[axis] += forward;
    a[across] += lateral;
    a.facing =
      axis === "x" ? Math.atan2(forward, lateral) : Math.atan2(lateral, forward);
    a.moving = true;
    a.y = groundHeight(a.x, a.z, ridge);
    a.inCover = a.y < -0.35;
    // The model is present throughout. Only the HUD fades in, as the
    // column reaches the last few metres of trees.
    a.markerAlpha = clamp((7 - (Math.abs(a[axis]) - forest)) / 6, 0, 1);
  }

  // Only test buildings in cells touched by this segment's bounds.
  function obstruction(a, b, pad = 0, passGate = false) {
    let first,
      fraction = Infinity;
    const maxX = tile(Math.max(a.x, b.x) + pad),
      maxZ = tile(Math.max(a.z, b.z) + pad);
    for (let x = tile(Math.min(a.x, b.x) - pad); x <= maxX; ++x) {
      for (let z = tile(Math.min(a.z, b.z) - pad); z <= maxZ; ++z) {
        const wall = grid.get(key(x, z));
        if (!wall || (passGate && wall.type === "gate")) continue;
        const t = boxHit(a, b, wall, pad);
        if (t < fraction) {
          first = wall;
          fraction = t;
        }
      }
    }
    return { first, fraction };
  }

  function wound(victim, damage) {
    if (!alive(victim)) return;
    victim.hp = Math.max(0, victim.hp - damage);
    if (victim === player) {
      mark("hurt", player);
      sinceHurt = 0;
    } else if (!alive(victim)) {
      if (!victim.type) sim.fallen.push(victim);
      if (victim.type) {
        grid.delete(cell(victim));
        paths.clear();
        victim.fire = 0;
        mark(
          "breach",
          victim,
          victim.type === "wall" ? "Wall breached" : `Lost the ${victim.type}`,
        );
      } else if (victim.kind === "guard") {
        mark("breach", victim, `${victim.name} has fallen`);
      } else {
        ++sim.kills;
        --sim.remaining;
        mark("kill", victim);
      }
    }
  }

  const material = (b) =>
    !b
      ? "soil"
      : (deck(b) && b.level > 1) || b.type === "quarry" || b.type === "well"
        ? "stone"
        : "wood";
  function direction(x, y, z) {
    const n = Math.hypot(x, y, z) || 1;
    return { x: x / n, y: y / n, z: z / n };
  }

  // Contacts are distinct from damage: a miss still has a visible landing,
  // and fire damage does not repeatedly emit physical strike effects.
  function strikeTarget(victim, damage, source, y) {
    const arrow = source.vx !== undefined;
    const impact = arrow
      ? direction(source.vx, source.vy, source.vz)
      : direction(victim.x - source.x, 0.13, victim.z - source.z);
    const base = victim.y || 0;
    const height = clamp(
      y ?? 1.15,
      0.1,
      victim.height || FOES[victim.kind]?.height || 1.9,
    );
    const surface = victim.type
      ? material(victim)
      : victim === player
        ? "player"
        : "soldier";
    let x = victim.x,
      z = victim.z;
    if (victim.type) {
      x += clamp(source.x - x, -halfX(victim), halfX(victim));
      z += clamp(source.z - z, -halfZ(victim), halfZ(victim));
    } else {
      victim.impact = impact;
      victim.impactHeight = height;
      victim.impactTime = sim.time;
    }
    events.push({
      type: "impact",
      x,
      y: base + height,
      z,
      base,
      impact,
      surface,
      id: victim.id,
      arrow,
      fatal: damage >= victim.hp,
    });
    wound(victim, damage);
  }

  function ignite(b) {
    if (b.fire || b.wet > 0 || b.type === "well" || !alive(b)) return;
    b.fire = 0.45;
    b.heat = 0;
    mark("ignite", b, `The ${b.type} is burning`);
  }

  function douse(b, amount) {
    b.fire = Math.max(0, b.fire - amount * stats.firePower);
    if (b.fire === 0) {
      b.wet = 7;
      b.heat = 0;
      mark("douse", b, "Fire extinguished");
    }
  }

  function fires(dt) {
    const weather =
      mission.weather === "rain" ? 0.55 : mission.weather === "snow" ? 0.77 : 1;
    for (const b of buildings) {
      if (!alive(b)) continue;
      if (b.wet > 0) b.wet -= dt;
      if (!b.fire) {
        b.heat = Math.max(0, b.heat - 0.036 * dt);
        continue;
      }
      const well = nearest(b, wells, 13);
      const heat = dt * weather * (well?.level ? 0.52 - 0.06 * well.level : 1);
      b.fire = Math.min(1, b.fire + heat * 0.12);
      wound(b, (b.fire * heat * b.maxHp) / 19);
      if (!alive(b)) continue;
      for (let i = -1; i <= 1; ++i)
        for (let j = -1; j <= 1; ++j) {
          const other = grid.get(cell(b) + key(i, j));
          if (!other || other.fire || other.wet > 0 || other.type === "well")
            continue;
          const masonry = deck(other) && other.level >= 2 ? 0.45 : 1;
          other.heat += b.fire * heat * (i * j ? 0.12 : 0.21) * masonry;
          if (other.heat >= 1) ignite(other);
        }
    }
  }

  function move(a, dx, dz, friendly = false) {
    const bound = a === player ? size - 3 : a.kind === "guard" ? size + 1 : entry;
    for (const axis of ["x", "z"]) {
      const value = a[axis];
      const delta = axis === "x" ? dx : dz;
      if (!delta) continue;
      a[axis] = clamp(value + delta, -bound, bound);
      const block = obstruction(a, a, 0.32, friendly).first;
      if (block && block.height > a.y + 0.02) {
        // When stepping off a wall, let the player leave its collision pad.
        const clearance = edge(a, block);
        a[axis] = value;
        if (clearance > edge(a, block))
          a[axis] = clamp(value + delta, -bound, bound);
      }
    }
  }

  function separateRaiders() {
    // A column reaching a single gate should fan out across the approach.
    for (let i = 1; i < enemies.length; i++) {
      const a = enemies[i];
      for (let j = 0; j < i; j++) {
        const b = enemies[j];
        const x = a.x - b.x,
          z = a.z - b.z,
          d2 = x * x + z * z;
        if (d2 >= 0.81) continue;
        const distance = Math.sqrt(d2);
        const push = (0.9 - distance) * 0.45;
        const dx = distance ? (x / distance) * push : push,
          dz = distance ? (z / distance) * push : 0;
        move(a, dx, dz);
        move(b, -dx, -dz);
      }
    }
  }

  function platform(a) {
    const b = grid.get(cell(a));
    return b && deck(b) && edge(a, b) < 0.12 && a.y >= b.height - 0.1
      ? b
      : null;
  }

  function interact(input, dt) {
    const top = platform(player);
    const flame = nearest(player, buildings, 4.7, fire);
    const ladder = nearest(player, buildings, 4.1, (b) => deck(b) && alive(b));
    player.hint = "";
    if (flame) {
      player.hint = "Hold E  ·  Put out fire";
      if (input.interact) douse(flame, 0.9 * dt);
    } else if (top || ladder) {
      player.hint = top ? "E  ·  Descend" : `E  ·  Climb ${ladder.type}`;
      if (input.interact && !interacting) {
        const landing = top ? freeGround(top) : ladder;
        player.x = landing.x;
        player.z = landing.z;
        player.y = top ? 0 : ladder.height;
        velocity = 0;
      }
    }
    interacting = !!input.interact;
  }

  function walk(input, dt) {
    const p = player,
      f = input.forward || 0,
      s = input.right || 0;
    const stride =
      (dt * stats.speed * (input.sprint ? 1.57 : 1) * (input.draw ? 0.72 : 1)) /
      Math.max(1, Math.hypot(f, s));
    const sin = Math.sin(p.yaw),
      cos = Math.cos(p.yaw);
    move(p, (f * sin + s * cos) * stride, (s * sin - f * cos) * stride, true);
    const ground = platform(p)?.height || 0;
    if (input.jump && !jumping && p.y <= ground) velocity = 5.4;
    jumping = !!input.jump;
    velocity -= dt * 14;
    p.y = Math.max(ground, p.y + velocity * dt);
    if (p.y === ground) velocity = 0;
    interact(input, dt);
  }

  function shoot(from, target, speed, damage, pierce = 0) {
    const length = Math.hypot(
      target.x - from.x,
      target.y - from.y,
      target.z - from.z,
    );
    const duration = Math.max(0.01, length / speed);
    arrows.push({
      x: from.x,
      y: from.y,
      z: from.z,
      vx: (target.x - from.x) / duration,
      vy: (target.y - from.y) / duration + duration * 2,
      vz: (target.z - from.z) / duration,
      damage,
      pierce,
      seen: new Set(),
      enemy: from.hostile,
      hero: from.hero,
      age: 0,
    });
  }

  function loose(draw) {
    const p = player;
    const from = { x: p.x, y: p.y + 1.65, z: p.z, hero: true };
    const power = 0.84 + draw * 0.43;
    const speed = 68 + draw * 27;
    const damage = stats.damage * power * (random() < stats.crit ? 1.8 : 1);
    for (let i = 0; i < stats.multishot; ++i) {
      const yaw = p.yaw + (i % 2 === 0 ? -1 : 1) * Math.ceil(i / 2) * 0.075;
      const dx = Math.sin(yaw) * Math.cos(p.pitch),
        dz = -Math.cos(yaw) * Math.cos(p.pitch),
        dy = Math.sin(p.pitch);
      let range = 35,
        closest = Infinity;
      // A little assistance for distant, small silhouettes. Keep the cursor's
      // vertical precision for head shots and avoid snapping across a wall.
      for (const a of enemies) {
        if (a.inCover) continue;
        const x = a.x - p.x,
          y = a.y + FOES[a.kind].height * 0.65 - from.y,
          z = a.z - p.z;
        const d = x * dx + y * dy + z * dz;
        if (d < 0 || d > closest) continue;
        const off = Math.hypot(x - d * dx, y - d * dy, z - d * dz);
        if (off > 0.9 + 0.019 * d) continue;
        closest = range = d;
      }
      const target = {
        x: from.x + dx * range,
        y: from.y + dy * range,
        z: from.z + dz * range,
      };
      if (closest !== Infinity) {
        const a = nearest(target, enemies, 3, (e) => !e.inCover && alive(e));
        if (a) {
          target.x += (a.x - target.x) * 0.8;
          target.z += (a.z - target.z) * 0.8;
          target.y = clamp(
            target.y,
            a.y + 0.5,
            a.y + FOES[a.kind].height - 0.22,
          );
        }
      }
      shoot(from, target, speed, damage, stats.pierce);
    }
    mark("shot", p);
    loading = stats.reloadTime;
    p.draw = 0;
  }

  function inputs(dt, input) {
    const p = player;
    p.yaw = input.yaw ?? p.yaw;
    p.pitch = input.pitch ?? p.pitch;
    sinceHurt += dt;
    if (sinceHurt > 2) p.hp = Math.min(p.maxHp, p.hp + stats.regen * dt);
    walk(input, dt);
    loading = Math.max(0, loading - dt);
    strike = Math.max(0, strike - dt);
    if (input.melee && !strike) {
      strike = 0.58;
      p.draw = 0;
      mark("melee", p);
      for (const a of enemies) {
        if (a.inCover) continue;
        if (dist(a, p) > 3.1 || Math.abs(a.y - p.y) > 2) continue;
        const angle = Math.atan2(a.x - p.x, p.z - a.z);
        if (Math.cos(p.yaw - angle) < 0.33) continue;
        if (obstruction({ ...p, y: p.y + 1 }, { ...a, y: a.y + 1 }).first)
          continue;
        mark("hit", a);
        strikeTarget(a, stats.melee, p);
      }
    }
    if (input.draw && !loading && strike < 0.28) {
      p.draw = Math.min(1, p.draw + dt / stats.drawTime);
    } else if (held && !input.draw && p.draw > 0) loose(p.draw);
    held = !!input.draw;
    p.reload = loading / stats.reloadTime;
    p.swing = strike / 0.58;
    sim.rallyTime = Math.max(0, sim.rallyTime - dt);
    if (input.rally && !rally) {
      sim.rallyTime = sim.rallyTime ? 0 : 12;
      mark("rally", p, sim.rallyTime ? "Guard, to me!" : "Return to posts");
    }
    rally = !!input.rally;
    if (input.command && sim.command !== input.command) {
      sim.command = input.command;
      const orders = {
        fire: "Fight the fires!",
        hold: "Hold your posts!",
        watch: "Use your judgment!",
      };
      mark("rally", p, orders[sim.command]);
    }
  }

  function flight(dt) {
    for (let i = arrows.length - 1; i >= 0; --i) {
      const a = arrows[i],
        dx = dt * a.vx,
        dy = dt * a.vy,
        dz = dt * a.vz;
      a.age += dt;
      const end = { x: a.x + dx, y: a.y + dy, z: a.z + dz };
      const wall = obstruction(a, end);
      const hits = [];
      for (const target of a.enemy ? defenders : enemies) {
        if (target.inCover || !alive(target) || a.seen.has(target)) continue;
        const height = a.enemy ? 1.9 : FOES[target.kind].height;
        const x = target.x - a.x,
          z = target.z - a.z;
        const t = clamp(
          (x * dx + z * dz) / Math.max(0.0001, dx * dx + dz * dz),
          0,
          1,
        );
        if (t >= wall.fraction) continue;
        const y = a.y + dy * t - target.y;
        if (y < -0.09 || y > height + 0.2) continue;
        const radius = ((a.hero ? 0.68 : 0.46) * height) / 1.9;
        if (sq(x - t * dx) + sq(z - t * dz) < radius * radius)
          hits.push({ target, t, head: y > height * 0.83 });
      }
      let remove = !!wall.first || end.y < 0 || a.age > 4,
        stopped = false;
      for (const hit of hits.sort((l, r) => l.t - r.t)) {
        const { target, head } = hit;
        if (a.hero) mark(head ? "headshot" : "hit", target);
        const scale =
          target === player
            ? 1 - stats.armor
            : a.hero
              ? head
                ? 1.75
                : 1
              : a.enemy
                ? 1
                : 1 - target.armor;
        strikeTarget(target, a.damage * scale, a, a.y + dy * hit.t - target.y);
        a.seen.add(target);
        if (a.pierce-- <= 0) {
          remove = stopped = true;
          break;
        }
      }
      if (!stopped && (wall.first || end.y < 0)) {
        const t = wall.first ? wall.fraction : clamp(-a.y / dy, 0, 1);
        events.push({
          type: "impact",
          x: a.x + dx * t,
          y: Math.max(0, a.y + dy * t),
          z: a.z + dz * t,
          impact: direction(a.vx, a.vy, a.vz),
          surface: material(wall.first),
          arrow: true,
          id: wall.first?.id,
        });
      }
      if (remove) arrows.splice(i, 1);
      else {
        Object.assign(a, end);
        a.vy -= 4 * dt;
      }
    }
  }

  // Units walk directly when they can. At a wall or a house, use the
  // shortest shared route around it, or attack a blocking fortification.
  function waypoint(a, target, friendly) {
    const goal = cell(target),
      code = goal + (friendly ? 10000 : 0);
    if (!paths.has(code)) {
      if (paths.size > 45) paths.clear();
      paths.set(code, routeField(goal, grid, friendly, routeMax));
    }
    const route = paths.get(code);
    let k = cell(a);
    if (!route.has(k)) return null;
    // Pull a route taut by skipping consecutive tiles in one direction.
    const step = route.get(k) - k;
    do {
      k = route.get(k);
      const obstacle = grid.get(k);
      if (obstacle && !(friendly && obstacle.type === "gate")) return obstacle;
    } while (route.get(k) === k + step);
    const row = Math.round(k / 128);
    return { x: (k - row * 128) * 4, z: row * 4 };
  }

  function walkTo(a, target, speed, dt) {
    const friendly = a.kind === "guard";
    const top = platform(a);
    if (top) {
      if (cell(top) === cell(target)) return;
      Object.assign(a, freeGround(top));
    }
    a.y = 0;
    const block = obstruction(a, { ...target, y: 0 }, 0.33, friendly).first;
    let point = target;
    if (block) {
      const near = edge(a, block) < 1.1;
      const pressedAgainstWall =
        cell(a) === cell(block) || edge(a, block) < 0.46;
      if (
        !friendly &&
        near &&
        (pressedAgainstWall ||
          block === target ||
          a.kind === "brute" ||
          a.kind === "chief")
      ) {
        return block;
      }
      if (
        friendly &&
        near &&
        target === a.post &&
        deck(block) &&
        cell(block) === cell(target)
      ) {
        Object.assign(a, { x: target.x, z: target.z, y: block.height });
        return;
      }
      if (block !== target) point = waypoint(a, target, friendly) ?? block;
      if (point.type && edge(a, point) < 1.06)
        return friendly ? undefined : point;
    }
    const distance = dist(a, point);
    if (distance < 0.01) return;
    const t = Math.min(1, (dt * speed) / distance);
    const x = a.x,
      z = a.z;
    move(a, (point.x - a.x) * t, (point.z - a.z) * t, friendly);
    a.moving = a.x !== x || a.z !== z;
    a.facing = bearing(a, point);
    if (!a.moving && block && !friendly && edge(a, block) < 1.2) return block;
  }

  function animate(a, dt) {
    a.moving = false;
    a.cooldown = Math.max(0, a.cooldown - dt);
    if (a.y && !platform(a)) a.y = 0;
    a.actionTime = Math.max(0, a.actionTime - dt);
    if (a.actionTime) a.phase = 1 - a.actionTime / a.duration;
    else {
      a.action = "idle";
      a.phase = 0;
    }
  }

  function sees(a, target) {
    const start = { x: a.x, z: a.z, y: a.y + 1.47 };
    const end = { x: target.x, z: target.z, y: target.y + 1.11 };
    return !obstruction(start, end).first;
  }

  function volley(a, target, damage) {
    const hostile = a.kind !== "guard";
    const source = { x: a.x, z: a.z, y: a.y + 1.47, hostile };
    const end = { x: target.x, z: target.z, y: target.y + 1.11 };
    act(a, "shoot", 0.6);
    if (!hostile) {
      // Guards lead a moving target, without predicting a change of course.
      const lead = target.moving ? (target.speed * dist(a, target)) / 55 : 0;
      end.x += Math.sin(target.facing) * lead;
      end.z += Math.cos(target.facing) * lead;
    } else mark("attack", a);
    shoot(source, end, hostile ? 27 : 56, damage);
  }

  function invade(a, dt) {
    if (a.onTrail) return;
    animate(a, dt);
    const raider = FOES[a.kind];
    const torch = a.kind === "torch",
      hunter = a.kind === "hunter";
    // Maintain pursuit through short detours. Rechecking the exact same
    // radius each frame makes a raider oscillate at the edge of a district.
    const radius = hunter ? Infinity : torch ? 2.4 : 13;
    const pursuing = a.prey && alive(a.prey) && dist(a, a.prey) < radius * 1.5;
    const bowRange = 23 + 14 * Math.sqrt(progress);
    const picksWarden = hunter && dist(a, player) < bowRange && sees(a, player);
    const defender =
      (picksWarden && player) ||
      nearest(
        a,
        defenders,
        pursuing ? Math.min(radius, dist(a, a.prey) * 0.7) : radius,
      ) ||
      (pursuing ? a.prey : null);
    a.prey = defender;
    if (torch && !defender) {
      const flammable = (b) =>
        alive(b) && !deck(b) && b.type !== "well" && !fire(b) && b.wet <= 0;
      if (!a.brand || !flammable(a.brand))
        a.brand = nearest(a, buildings, Infinity, flammable);
    }
    const target = defender || a.brand || hall;
    const damage = raider.attack * strength;
    if (
      hunter &&
      defender &&
      dist(a, defender) < bowRange &&
      sees(a, defender)
    ) {
      a.facing = bearing(a, defender);
      if (!a.cooldown) {
        volley(a, defender, damage);
        a.cooldown = raider.interval;
      }
      return;
    }
    const onDeck = defender && platform(defender);
    const close =
      defender && !onDeck && dist(a, defender) < 1.73 && sees(a, defender);
    const victim = close ? defender : walkTo(a, onDeck || target, a.speed, dt);
    if (!victim) return;
    a.facing = bearing(a, victim);
    if (a.cooldown) return;
    a.cooldown = raider.interval;
    act(a, "melee", 0.53);
    mark("attack", a);
    if (victim.type) {
      const smash = a.kind === "chief" || a.kind === "brute";
      strikeTarget(victim, damage * (smash ? 1.8 : torch ? 0.35 : 0.7), a);
      if (torch && alive(victim)) ignite(victim);
    } else {
      strikeTarget(
        victim,
        damage * (victim === player ? 1 - stats.armor : 1),
        a,
      );
    }
  }

  function defend(a, dt, assignments, burning) {
    animate(a, dt);
    const order = sim.command || a.order;
    const firefighter = a.role === "fire",
      ranger = a.role === "ranger";
    const speed = a.trait === "swift" ? 5.25 : 4;
    const skill =
      stats.guardDamage *
      (1 + 0.13 * (a.rank - 1)) *
      (a.trait === "strong" ? 1.16 : 1);
    const reload = a.trait === "swift" ? 0.85 : 1;
    const target = nearest(
      a,
      enemies,
      stats.guardRange * (ranger ? 1.24 : 1),
      (e) => !e.inCover && alive(e) && sees(a, e),
    );
    const nearby = target && !a.y && dist(a, target) < 2.28;
    const firesFirst = order === "fire" || (order === "watch" && firefighter);
    let range = order === "hold" ? 4 : firesFirst ? Infinity : target ? 6 : 16;
    const flame = nearest(
      a,
      burning,
      range,
      (b) => fire(b) && (assignments.get(b) || 0) < (b.fire > 0.8 ? 2 : 1),
    );

    // Enemies already in reach take precedence even for fire crews.
    if (nearby) {
      a.facing = bearing(a, target);
      if (!a.cooldown) {
        a.cooldown = 0.82 * reload;
        act(a, "melee", 0.5);
        strikeTarget(target, skill * (a.role === "guard" ? 1.7 : 1.18), a);
      }
      return;
    }
    if (
      flame &&
      (firesFirst || !target || dist(a, flame) < 4 || flame.type === "hall")
    ) {
      assignments.set(flame, (assignments.get(flame) || 0) + 1);
      if (dist(a, flame) > 4.1) walkTo(a, flame, speed, dt);
      else {
        a.facing = bearing(a, flame);
        if (a.action !== "douse") act(a, "douse", 0.56);
        douse(
          flame,
          dt *
            (firefighter ? 0.8 : 0.39) *
            (a.trait === "wise" ? 1.5 : 1) *
            (1 + 0.04 * (a.rank - 1)),
        );
      }
      return;
    }
    const rallying = sim.rallyTime > 0;
    const home = rallying ? player : a.post;
    if (rallying && dist(a, home) > 4.3) {
      walkTo(a, home, speed, dt);
      return;
    }
    if (target) {
      a.facing = bearing(a, target);
      if (!a.cooldown) {
        a.cooldown = (ranger ? 2 : 2.65) * reload;
        volley(a, target, skill * (ranger ? 1.27 : 1));
      }
      // Close defenders intercept intruders in their district.
      if (
        a.role === "guard" &&
        !a.y &&
        order !== "hold" &&
        dist(home, target) < 8
      ) {
        walkTo(a, target, speed, dt);
      }
      return;
    }
    if (dist(a, home) > (rallying ? 3 : 0.25)) walkTo(a, home, speed, dt);
    else {
      const b = grid.get(cell(a));
      if (b && deck(b)) a.y = b.height;
    }
  }

  function step(dt, input = {}) {
    if (sim.status !== "running" || dt <= 0) return;
    sim.time += dt;
    spawn();
    for (const a of enemies) approach(a, dt);
    inputs(dt, input);
    flight(dt);
    fires(dt);
    const burning = buildings.filter(fire),
      assignments = new Map();
    for (const a of guards) if (alive(a)) defend(a, dt, assignments, burning);
    for (const a of enemies) if (alive(a)) invade(a, dt);
    for (let i = enemies.length - 1; i >= 0; --i) {
      if (!alive(enemies[i])) enemies.splice(i, 1);
    }
    separateRaiders();
    if (!alive(player) || !alive(hall)) {
      sim.status = "lost";
      mark("lose", player);
    } else if (!sim.remaining) {
      sim.status = "won";
      mark("win", player);
    }
  }

  spawn();
  return sim;
}
