// Greyhaven • state changes for a single season. All prices are in whole units.
export const resources = ["gold", "wood", "stone", "food"];
export const tiers = [
  "",
  "Hamlet",
  "Village",
  "Borough",
  "Town",
  "Stronghold",
  "City",
  "Citadel",
  "Capital",
];
export const sizeCost = [0, 0, 2, 6, 15, 32, 60, 100, 160];
export const fortified = (t) => ["wall", "tower", "gate"].includes(t);
export const costs = (gold = 0, wood = 0, stone = 0, food = 0) => ({
  gold,
  wood,
  stone,
  food,
});
const spec = (name, hp, price, staff, info) => ({
  name,
  hp,
  price,
  staff,
  info,
});
export const buildings = {
  hall: spec(
    "Great hall",
    350,
    costs(85, 88, 28),
    0,
    "The seat of your house. Expand your borders and unlock higher building tiers.",
  ),
  wall: spec(
    "Rampart",
    160,
    costs(0, 8),
    0,
    "Drag to raise a continuous wall. Upgrade wood to stone and climb the battlements.",
  ),
  gate: spec(
    "Gatehouse",
    200,
    costs(9, 16, 3),
    0,
    "A fortified entrance for your household guard. Press R to rotate.",
  ),
  tower: spec(
    "Watchtower",
    245,
    costs(18, 27, 6),
    0,
    "An elevated position. Assign a ranger here or climb it yourself.",
  ),
  well: spec(
    "Well",
    140,
    costs(8, 10, 9),
    0,
    "Protects nearby buildings against spreading fires.",
  ),
  house: spec(
    "Cottage",
    125,
    costs(8, 17),
    0,
    "Space for 5 new villagers per level. Neighbors of a staffed market pay extra rent.",
  ),
  barracks: spec(
    "Barracks",
    195,
    costs(22, 30, 8),
    0,
    "Adds room for 4 soldiers per level and lowers the cost of their training.",
  ),
  farm: spec(
    "Farm",
    110,
    costs(8, 14),
    2,
    "Produces food. A working mill within two plots increases the harvest.",
  ),
  mill: spec(
    "Mill",
    145,
    costs(15, 23, 5),
    2,
    "Feeds the town and increases production at nearby farms.",
  ),
  lumber: spec(
    "Woodcutter",
    135,
    costs(10, 15),
    3,
    "Harvests wood each season. Extra yield beside another woodcutter.",
  ),
  quarry: spec(
    "Quarry",
    200,
    costs(18, 24),
    3,
    "Provides stone for repairs and higher tiers of fortification.",
  ),
  market: spec(
    "Market",
    170,
    costs(20, 22, 6),
    3,
    "Staff a market to open trade routes. More levels bring more merchants.",
  ),
  forge: spec(
    "Smithy",
    165,
    costs(30, 28, 12),
    2,
    "Each working smith adds 2% to company and warden damage, up to 30%.",
  ),
};
export const tracks = {
  Warden: [
    ["draw", "Bowmanship", 10, 12, "Faster draw and recovery"],
    ["power", "Marksman", 20, 13, "+17 damage per shot"],
    ["blade", "Swordplay", 12, 10, "+18 melee damage"],
    ["health", "Endurance", 15, 11, "+20 health"],
    ["mail", "Armourer", 10, 18, "Reduce damage by 5%"],
    ["stride", "Footwork", 6, 15, "+8% movement speed"],
    ["crit", "Keen eye", 10, 20, "+4% critical chance"],
    ["regen", "Field medicine", 8, 28, "Regain 0.65 health per second"],
    ["pierce", "Bodkin", 2, 100, "Shoot through one more foe"],
    ["multi", "Volley", 2, 150, "Loose one additional arrow"],
  ],
  Company: [
    ["training", "Drill yard", 20, 15, "+6 damage for each guard"],
    ["vigor", "Conditioning", 15, 13, "+15 health for each guard"],
    ["range", "High watch", 8, 17, "+3 m guard range"],
    ["buckets", "Bucket brigades", 10, 12, "+20% firefighting speed"],
    ["rescue", "Chirurgeons", 6, 30, "Reduce fatality risk by 5 points"],
    ["pay", "Household levy", 5, 23, "10% lower hiring costs"],
  ],
  City: [
    ["mason", "Masonry", 12, 13, "+10% structure health"],
    ["repair", "Carpenters", 8, 12, "10% lower repair prices"],
    ["harvest", "Crop rotation", 10, 14, "+10% food output"],
    ["tools", "Guild tools", 10, 15, "+10% timber and stone"],
    ["trade", "Caravans", 10, 20, "+12% trade receipts"],
    ["council", "Commons", 8, 22, "+2 seasonal morale"],
  ],
};
const skills = Object.values(tracks).flat();
export const skillInfo = (k) => skills.find((a) => a[0] === k);
export const rank = (t, k) => t.skills[k] || 0;
export const level = (t) => t.buildings[0].level;
const working = (t, k) => t.buildings.filter((b) => b.type === k && b.hp > 0);
const total = (t, k) => working(t, k).reduce((v, b) => v + b.level, 0);
const staffed = (t, k) => working(t, k).reduce((v, b) => v + b.staff, 0);
export const capacity = (t) => 6 + level(t) * 3 + total(t, "house") * 5;
export const guardCap = (t) =>
  Math.min(48, 1 + level(t) + total(t, "barracks") * 4);
export const idle = (t) =>
  t.people - t.buildings.reduce((n, b) => n + b.staff, 0);
export const at = (t, x, z) => t.buildings.find((b) => b.x === x && b.z === z);
export const maxStaff = (b) =>
  buildings[b.type].staff + (buildings[b.type].staff ? b.level - 1 : 0);
export const can = (t, price) =>
  resources.every((k) => t.stock[k] >= (price[k] || 0));
export function add(t, price, f = 1) {
  for (const k of resources)
    t.stock[k] = Math.max(0, t.stock[k] + f * (price[k] || 0));
}
const times = (price, f) =>
  Object.fromEntries(resources.map((k) => [k, Math.ceil(price[k] * f)]));
export function pay(t, price) {
  if (!can(t, price))
    throw Error("Your stores are too low. Check the ledger to trade.");
  add(t, price, -1);
}
export function improvePrice(b) {
  if (b.type === "hall")
    return times(buildings.hall.price, Math.pow(b.level, 1.66));
  const p = times(buildings[b.type].price, 0.7 + b.level * 0.55);
  p.stone += b.level * (fortified(b.type) ? 7 : 3);
  return p;
}
export function maxHp(t, b) {
  const factor =
    b.type === "hall"
      ? 1 + 0.73 * (b.level - 1)
      : 1 + 0.65 * (b.level - 1) ** 1.55;
  return Math.round(
    buildings[b.type].hp * factor * (1 + 0.1 * rank(t, "mason")),
  );
}
export function frontiers(t) {
  t.radius = 16 + Math.min(6, level(t) - 1) * 4;
  for (const b of t.buildings) {
    const mx = maxHp(t, b);
    b.hp = Math.round((b.hp / b.maxHp) * mx);
    b.maxHp = mx;
  }
}
export function build(t, type, x, z, rot = 0, free = false) {
  if (at(t, x, z) || Math.max(Math.abs(x), Math.abs(z)) > t.radius)
    throw Error("Choose a vacant plot within the border.");
  if (!free) pay(t, buildings[type].price);
  const b = { id: t.serial++, type, x, z, rot, level: 1, staff: 0 };
  b.maxHp = b.hp = maxHp(t, b);
  b.staff = Math.min(idle(t), maxStaff(b));
  t.buildings.push(b);
  return b;
}
export function founding() {
  const t = {
    version: 1,
    n: 1,
    people: 11,
    morale: 76,
    tax: 2,
    stock: costs(),
    guards: [],
    buildings: [],
    skills: {},
    radius: 16,
    serial: 1,
    renown: 0,
    routes: [],
    choices: [],
    roll: [],
    victories: 0,
  };
  for (const [type, x, z] of [
    ["hall", 0, 0],
    ["house", -8, -12],
    ["house", 8, -12],
    ["lumber", -8, 4],
    ["farm", 8, 4],
    ["mill", 4, 8],
  ])
    build(t, type, x, z, 0, true);
  return t;
}
export function improve(t, b) {
  if (b.type === "hall") {
    if (level(t) >= 8) throw Error("Greyhaven is a capital.");
    if (t.n < sizeCost[b.level + 1])
      throw Error("Available before siege " + sizeCost[b.level + 1] + ".");
  } else if (b.level >= Math.min(5, level(t) + 1))
    throw Error(
      b.level === 5 ? "Highest tier reached." : "Expand the great hall first.",
    );
  pay(t, improvePrice(b));
  b.level++;
  b.hp = b.maxHp;
  frontiers(t);
}
export const repairPrice = (t, b) =>
  b.hp === b.maxHp
    ? costs()
    : times(
        costs(0, 5 * b.level, b.level > 1 ? 3 * b.level : 0),
        (1 - b.hp / b.maxHp) * (1 - 0.1 * rank(t, "repair")),
      );
export function repairAll(t, fix = false) {
  const price = costs();
  for (const b of t.buildings) {
    const p = repairPrice(t, b);
    for (const k of resources) price[k] += p[k];
  }
  if (fix) {
    pay(t, price);
    for (const b of t.buildings) b.hp = b.maxHp;
  }
  return price;
}
export function skillPrice(t, k) {
  const [, name, max, p] = skillInfo(k),
    r = rank(t, k);
  return {
    gold: Math.round(p * (1 + r * 0.64) * (r >= 5 ? 1.6 : 1)),
    renown: 1 + Math.floor(r / 4) + (p >= 100 ? 6 : 0),
  };
}
export function learn(t, k) {
  if (rank(t, k) >= skillInfo(k)[2]) throw Error("Already mastered.");
  const price = skillPrice(t, k);
  if (price.renown > t.renown) throw Error("Win sieges to earn renown.");
  pay(t, price);
  t.renown -= price.renown;
  t.skills[k] = rank(t, k) + 1;
  if (k === "mason") frontiers(t);
}
export function stats(t, difficulty = 1) {
  const r = (k) => rank(t, k),
    smith = 1 + Math.min(15, staffed(t, "forge")) * 0.02;
  return {
    hp: 100 + 20 * r("health"),
    damage: Math.round((50 + 17 * r("power")) * smith),
    drawTime: 0.85 - 0.055 * r("draw"),
    reloadTime: 1.05 - 0.075 * r("draw"),
    melee: 35 + 18 * r("blade"),
    speed: 5 + 0.4 * r("stride"),
    armor: 0.05 * r("mail"),
    multishot: 1 + r("multi"),
    pierce: r("pierce"),
    guardDamage: Math.round(
      (24 + 6 * r("training")) * smith * (0.8 + t.morale * 0.003),
    ),
    guardHp: 80 + 15 * r("vigor"),
    firePower: 1 + 0.2 * r("buckets"),
    guardRange: 25 + 3 * r("range"),
    regen: 0.65 * r("regen"),
    crit: 0.05 + 0.04 * r("crit"),
    difficulty,
  };
}
export const roles = {
  guard: "Man-at-arms",
  fire: "Fire warden",
  ranger: "Ranger",
};
export const hiring = (t) =>
  costs(
    Math.round((32 + t.guards.length * 5) * (1 - 0.1 * rank(t, "pay"))),
    0,
    0,
    8,
  );
export const training = (t, g) =>
  costs(
    Math.ceil(
      (10 + g.rank * 8) * Math.max(0.5, 1 - 0.04 * total(t, "barracks")),
    ),
    0,
    0,
    3 * g.rank,
  );
const names =
  "Edith Hugh Emma Leofric Alys Bran Ralf Adelard Willa Maurice Gwen Ewan Sibyl Auden Enid Oswin Joan Peter Hugh Ansel Rowan Alan Ellen Ivo Beth John Agnes Giles Arthur Matilda Bess Gerard Isabel Elias Maud Osric Alda Margaret".split(
    " ",
  );
const houses =
  "Holt Brook Wood Fen Dale Hill Bell Tanner Stone Cooper Archer Lane Farrow Smith".split(
    " ",
  );
export function enlist(t, role) {
  if (t.guards.length >= guardCap(t))
    throw Error("Build or restore barracks to house more soldiers.");
  pay(t, hiring(t));
  const id = t.serial++;
  const g = {
    id,
    role,
    trait: ["swift", "strong", "wise"][id % 3],
    rank: 1,
    name:
      names[id % names.length] +
      " " +
      houses[Math.floor(id / names.length) % houses.length],
    order: "watch",
    x: 0,
    z: -4,
    injured: 0,
    served: 0,
  };
  t.guards.push(g);
  return g;
}
export const routes = [
  ["Westport", costs(0, 10), costs(22), "Timber barges"],
  ["Amber Vale", costs(0, 0, 0, 13), costs(0, 0, 16), "Grain for stone"],
  ["Highcross", costs(0, 0, 7), costs(8, 0, 0, 23), "Stone for provisions"],
  ["Saltmere", costs(14), costs(0, 26), "Timber imports"],
  ["Crown Abbey", costs(0, 0, 0, 20), costs(35), "Abbey tithes"],
  ["White Peak", costs(0, 12, 8), costs(48), "Mountain road"],
];
export const routeCap = (t) => Math.min(routes.length, staffed(t, "market"));
export const taxRates = ["Relief", "Light", "Fair", "Heavy", "War levy"];
export function production(t, b) {
  const out = costs();
  if (!b.hp) return out;
  const near = (k) =>
    working(t, k).some(
      (c) => c !== b && c.staff && Math.hypot(c.x - b.x, c.z - b.z) <= 8.1,
    );
  const work = b.staff * (0.7 + t.morale * 0.004) * (1 + 0.32 * (b.level - 1));
  switch (b.type) {
    case "house":
      out.gold = near("market") ? 5 * b.level : 0;
      break;
    case "farm":
      out.food =
        work * (near("mill") ? 11 : 7) * (1 + 0.1 * rank(t, "harvest"));
      break;
    case "mill":
      out.food = work * 3;
      break;
    case "lumber":
      out.wood = work * (near("lumber") ? 6 : 5) * (1 + 0.1 * rank(t, "tools"));
      break;
    case "quarry":
      out.stone = work * 4 * (1 + 0.1 * rank(t, "tools"));
      break;
    case "market":
      out.gold = work * 5;
      break;
  }
  return times(out, 1);
}
export function income(t) {
  const net = costs(
    Math.round(t.tax * t.people * 0.65),
    0,
    0,
    -t.people - t.guards.length * 2,
  );
  for (const b of t.buildings) {
    const p = production(t, b);
    for (const k of resources) net[k] += p[k];
  }
  const active = [];
  for (const id of t.routes.slice(0, routeCap(t))) {
    const [, cost, reward] = routes[id];
    if (resources.some((k) => cost[k] && t.stock[k] + net[k] < cost[k]))
      continue;
    active.push(id);
    for (const k of resources)
      net[k] += Math.round(reward[k] * (1 + 0.12 * rank(t, "trade"))) - cost[k];
  }
  const hungry = net.food + t.stock.food < 0;
  const spirit =
    [9, 5, 1, -5, -10][t.tax] +
    Math.min(3, total(t, "well")) +
    2 * rank(t, "council") -
    (hungry ? 18 : 0) -
    t.buildings.filter((b) => !b.hp).length * 3;
  const growth = Math.max(
    4 - t.people,
    Math.min(
      capacity(t) - t.people,
      hungry || t.morale < 30 ? -1 : t.morale >= 70 ? 2 : 1,
    ),
  );
  return { net, active, spirit, hungry, growth };
}
export function allocate(t, b, delta) {
  if (
    !b.hp ||
    b.staff + delta < 0 ||
    b.staff + delta > maxStaff(b) ||
    delta > idle(t)
  )
    throw Error("Reassign a worker or build more cottages.");
  b.staff += delta;
}
export function settle(t, sim, mission, random = Math.random) {
  const losses = [],
    retired = [],
    hurt = [];
  for (const b of t.buildings) {
    const after = sim.buildings.find((o) => o.id === b.id);
    b.hp = after ? Math.max(0, Math.ceil(after.hp)) : 0;
    if (!b.hp) b.staff = 0;
  }
  const guards = [];
  for (const g of t.guards) {
    g.served++;
    const soldier = sim.guards.find((s) => s.id === g.id);
    if (!soldier || soldier.hp <= 0) {
      if (random() < (g.injured ? 0.8 : 0.42) - 0.05 * rank(t, "rescue")) {
        losses.push(g.name);
        t.roll.push({ name: g.name, n: t.n, fate: "Fell in battle" });
        continue;
      }
      g.injured = 2;
    } else if (g.injured) g.injured--;
    if (g.served >= 60) {
      retired.push(g.name);
      t.roll.push({ name: g.name, n: t.n, fate: "Retired" });
      continue;
    }
    if (g.injured === 2) hurt.push(g.name);
    if (g.served % 8 === 0 && g.rank < 10) g.rank++;
    guards.push(g);
  }
  t.guards = guards;
  const delta = income(t);
  add(t, delta.net);
  add(t, mission.reward);
  t.morale = Math.max(
    10,
    Math.min(100, t.morale + delta.spirit - losses.length * 3),
  );
  t.people = Math.max(4, Math.min(capacity(t), t.people + delta.growth));
  while (idle(t) < 0) t.buildings.find((b) => b.staff > 0).staff--;
  const earned = mission.boss ? 12 : 3 + Math.floor(mission.n / 25);
  t.renown += earned;
  t.victories += sim.kills;
  t.n++;
  return { losses, retired, hurt, delta, earned };
}
