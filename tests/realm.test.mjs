import assert from "node:assert/strict";
import test from "node:test";
import * as R from "../realm.mjs";
import { Planning } from "../planning.mjs";

function funded() {
  const t = R.founding();
  t.stock = R.costs(100000, 100000, 100000, 100000);
  t.renown = 10000;
  return t;
}

// Exercise the same click, drag, transaction, and undo paths as the interface.
// The test view's pointer coordinates are already snapped to four-metre plots.
function planner(t) {
  const saved = [],
    errors = [];
  const p = new Planning(
    t,
    {},
    { pick: (x, z) => ({ x, z }) },
    null,
    () => saved.push(structuredClone(t)),
    (message) => errors.push(message),
  );
  p.refresh = p.redraw = () => {};
  function drag(x, z, toX = x, toZ = z) {
    p.point({ type: "pointerdown", button: 0, clientX: x, clientY: z });
    p.point({ type: "pointerup", button: 0, clientX: toX, clientY: toZ });
  }
  return { p, saved, errors, drag };
}

// A finished battle with no losses, except casualties supplied by a test.
function finish(
  t,
  {
    down = [],
    ruins = [],
    reward = R.costs(),
    kills = 0,
    boss = false,
    roll = 0.99,
  } = {},
) {
  const snapshot = {
    buildings: t.buildings.map((b) => ({
      id: b.id,
      hp: ruins.includes(b.id) ? 0 : b.hp,
    })),
    guards: t.guards.map((g) => ({
      id: g.id,
      hp: down.includes(g.id) ? 0 : 50,
    })),
    kills,
  };
  return R.settle(t, snapshot, { n: t.n, boss, reward }, () => roll);
}

test("starting village has no soldiers, fortifications, or treasury and can earn its first recruits", () => {
  const t = R.founding();
  assert.equal(t.n, 1);
  assert.equal(t.guards.length, 0);
  assert.equal(
    t.buildings.some((b) => R.fortified(b.type)),
    false,
  );
  assert.deepEqual(t.stock, R.costs());
  assert.equal(R.idle(t), 4);
  const before = structuredClone(t);
  const { net } = R.income(t);
  assert.deepEqual(net, R.costs(14, 16, 0, 19));
  assert.throws(() => R.enlist(t, "ranger"));
  assert.deepEqual(t, before);
  const { earned } = finish(t, { reward: R.costs(65, 40, 10, 15), kills: 5 });
  assert.equal(t.n, 2);
  assert.equal(t.renown, earned);
  assert.equal(t.victories, 5);
  assert.deepEqual(t.stock, R.costs(79, 56, 10, 34));
  const recruit = R.enlist(t, "ranger");
  assert.equal(recruit.role, "ranger");
  assert.ok(recruit.name);
  assert.deepEqual(t.stock, R.costs(47, 56, 10, 26));
});

test("mill, cottage and lumber bonuses require live, staffed neighbors within range", () => {
  const t = funded();
  const farm = R.at(t, 8, 4),
    mill = R.at(t, 4, 8);
  const boosted = R.production(t, farm).food;
  R.allocate(t, mill, -2);
  const plain = R.production(t, farm).food;
  assert.ok(plain < boosted);
  R.allocate(t, mill, 1);
  Object.assign(mill, { x: 8, z: 12 });
  assert.equal(R.production(t, farm).food, boosted);
  mill.z = 16;
  assert.equal(R.production(t, farm).food, plain);
  mill.z = 12;
  mill.hp = 0;
  assert.equal(R.production(t, farm).food, plain);
  assert.deepEqual(R.production(t, mill), R.costs());

  const house = R.at(t, -8, -12),
    lumber = R.at(t, -8, 4);
  const first = R.production(t, lumber).wood;
  assert.equal(R.production(t, house).gold, 0);
  const market = R.build(t, "market", -12, -12);
  assert.equal(R.production(t, house).gold, 5);
  R.allocate(t, market, -market.staff);
  assert.equal(R.production(t, house).gold, 0);
  R.build(t, "lumber", -12, 4);
  assert.ok(R.production(t, lumber).wood > first);
});

test("worker assignments never spend more people than available and persist through upgrades", () => {
  const t = funded(),
    { p, errors } = planner(t);
  const quarry = R.build(t, "quarry", -12, 8);
  const smith = R.build(t, "forge", 12, 8);
  assert.equal(quarry.staff, 3);
  assert.equal(smith.staff, 1);
  assert.equal(R.idle(t), 0);
  p.click("staff", String(smith.id), "1");
  assert.equal(errors.length, 1);
  assert.equal(R.idle(t), 0);
  const oldDamage = R.stats(t).damage;
  p.click("staff", quarry.id, "-1");
  p.click("staff", smith.id, "1");
  assert.ok(R.stats(t).damage > oldDamage);
  assert.equal(R.idle(t), 0);
  const b = R.at(t, -12, 8),
    output = R.production(t, b).stone;
  R.improve(t, b);
  assert.equal(b.staff, 2);
  assert.equal(R.maxStaff(b), 4);
  assert.ok(R.production(t, b).stone > output);
  finish(t, { ruins: [b.id] });
  assert.equal(b.staff, 0);
  assert.throws(() => R.allocate(t, b, 1));
  assert.ok(R.idle(t) >= 2);
});

test("seasonal routes trade in order, pause during shortages and stop when a market is ruined", () => {
  const t = funded(),
    { p, errors } = planner(t);
  p.click("route", 0);
  assert.equal(errors.length, 1);
  const market = R.build(t, "market", -12, -12);
  assert.equal(R.routeCap(t), 3);
  p.click("route", "1"); // Grain for stone.
  p.click("route", "2"); // Newly imported stone can fund the next shipment.
  p.click("route", "4");
  p.click("route", "3");
  assert.equal(errors.length, 2);
  assert.deepEqual(t.routes, [1, 2, 4]);
  t.stock = R.costs();
  const old = structuredClone(t);
  const forecast = R.income(t);
  assert.deepEqual(forecast.active, [1, 2, 4]);
  assert.equal(forecast.net.stone, 9);
  assert.deepEqual(t, old);
  p.click("route", 1);
  assert.deepEqual(R.income(t).active, []);
  p.click("route", 1);
  assert.deepEqual(R.income(t).active, [1]);
  finish(t, { ruins: [market.id] });
  assert.equal(R.routeCap(t), 0);
  assert.deepEqual(R.income(t).active, []);
  assert.equal(t.stock.stone, 0);
});

test("tax choices change receipts and morale, hunger removes residents and does not create debt", () => {
  const t = R.founding(),
    { p } = planner(t);
  p.click("tax", "0");
  const relief = R.income(t);
  p.click("tax", "4");
  const levy = R.income(t);
  assert.ok(levy.net.gold > relief.net.gold);
  assert.ok(levy.spirit < relief.spirit);
  const people = t.people;
  for (const b of t.buildings)
    if (["farm", "mill"].includes(b.type)) R.allocate(t, b, -b.staff);
  const forecast = R.income(t);
  assert.equal(forecast.hungry, true);
  assert.ok(forecast.spirit < levy.spirit);
  finish(t);
  assert.equal(t.people, people - 1);
  assert.equal(t.stock.food, 0);
  for (let i = 0; i < 24; i++) finish(t);
  assert.equal(t.morale, 10);
  assert.equal(t.people, 4);
  assert.ok(R.idle(t) >= 0);
});

test("ledger reports actual population changes near the housing limit and after housing loss", () => {
  for (const over of [false, true]) {
    const t = funded();
    t.people = R.capacity(t) - 1;
    if (over) R.at(t, -8, -12).hp = 0;
    const { growth } = R.income(t),
      old = t.people;
    finish(t);
    assert.equal(t.people, R.capacity(t));
    assert.equal(growth, t.people - old);
  }
});

test("one-off trade has a spread, saves only completed purchases and can be undone", () => {
  const t = R.founding(),
    { p, errors, saved } = planner(t);
  t.stock.gold = 9;
  const initial = structuredClone(t);
  p.click("buy", "stone");
  assert.deepEqual(t, initial);
  assert.equal(saved.length, 0);
  assert.equal(errors.length, 1);
  p.click("buy", "wood");
  assert.deepEqual(t.stock, R.costs(0, 10));
  p.click("sell", "wood");
  assert.equal(t.stock.wood, 0);
  assert.ok(t.stock.gold > 0 && t.stock.gold < 9);
  p.click("undo");
  p.click("undo");
  assert.deepEqual(t, initial);
  assert.deepEqual(saved.at(-1), initial);
});

test("straight wall drags infer direction and roll back fully on obstruction or insufficient resources", () => {
  const t = funded(),
    { p, errors, saved, drag } = planner(t);
  p.click("select", "wall");
  const initial = structuredClone(t);
  drag(-16, -12, 0, -12); // The third plot already contains a cottage.
  assert.deepEqual(t, initial);
  assert.equal(saved.length, 0);
  t.stock.wood = 8;
  const poor = structuredClone(t);
  drag(4, -16, 4, -8);
  assert.deepEqual(t, poor);
  assert.equal(errors.length, 2);
  assert.equal(p.history.length, 0);
  t.stock.wood = 48;
  drag(4, -8, 4, -16);
  drag(-4, -4, -12, -4);
  for (const z of [-8, -12, -16]) assert.equal(R.at(t, 4, z).rot, 1);
  for (const x of [-4, -8, -12]) assert.equal(R.at(t, x, -4).rot, 0);
  assert.equal(t.stock.wood, 0);
  assert.equal(saved.length, 2);
  p.click("undo");
  assert.equal(t.stock.wood, 24);
  assert.equal(R.at(t, -4, -4), undefined);
  assert.ok(R.at(t, 4, -12));
  assert.throws(() => R.build(t, "wall", t.radius + 4, 0));
});

test("perimeter blueprint skips occupied plots, prices its gate and can be reversed as one operation", () => {
  const t = funded(),
    { p } = planner(t);
  R.build(t, "tower", 16, 0);
  const before = structuredClone(t);
  const price = p.ringCost();
  assert.deepEqual(price, R.costs(9, 30 * 8 + 16, 3));
  p.click("blueprint");
  assert.equal(R.at(t, 16, 0).type, "tower");
  assert.equal(R.at(t, 0, 16).type, "gate");
  assert.equal(t.buildings.filter((b) => b.type === "wall").length, 30);
  for (const k of R.resources)
    assert.equal(t.stock[k], before.stock[k] - price[k]);
  assert.deepEqual(p.ringCost(), R.costs());
  p.click("undo");
  assert.deepEqual(t, before);
});

test("moving, rotating and salvaging a workplace preserve its identity until removed", () => {
  const t = funded(),
    { p, drag, errors } = planner(t);
  const original = R.at(t, 8, 4);
  const { id, staff } = original;
  drag(8, 4);
  assert.equal(p.chosen.id, id);
  p.click("rotate");
  p.click("move");
  drag(0, 0);
  assert.equal(errors.length, 1);
  assert.equal(p.tool, "move");
  drag(12, 4);
  assert.equal(R.at(t, 8, 4), undefined);
  const moved = R.at(t, 12, 4);
  assert.equal(moved.id, id);
  assert.equal(moved.staff, staff);
  assert.equal(moved.rot, 1);
  const wood = t.stock.wood,
    available = R.idle(t);
  p.click("salvage");
  assert.equal(R.at(t, 12, 4), undefined);
  assert.equal(R.idle(t), available + staff);
  assert.equal(
    t.stock.wood,
    wood + Math.floor(R.buildings.farm.price.wood * 0.6),
  );
  p.click("undo");
  assert.deepEqual(R.at(t, 12, 4), moved);
});

test("recruits can be posted to intact defenses, take orders, train and recover", () => {
  const t = funded(),
    { p, drag, errors } = planner(t);
  const tower = R.build(t, "tower", -4, -8);
  p.click("role", "fire");
  p.click("hire");
  assert.equal(p.roster.role, "fire");
  assert.equal(p.tool, "post");
  drag(-8, -12);
  assert.equal(errors.length, 1);
  drag(-4, -8);
  assert.deepEqual([p.roster.x, p.roster.z], [tower.x, tower.z]);
  p.click("orders", "fire");
  p.click("train");
  assert.equal(p.roster.rank, 2);
  assert.equal(p.roster.order, "fire");
  p.roster.injured = 2;
  const food = t.stock.food;
  p.click("heal");
  assert.equal(t.stock.food, food - 18);
  assert.equal(p.roster.injured, 0);
  tower.hp = 0;
  p.click("post");
  drag(-4, -8);
  assert.equal(errors.length, 2);
  drag(4, 0);
  assert.deepEqual([p.roster.x, p.roster.z], [4, 0]);
  p.click("hire");
  assert.equal(t.guards.length, R.guardCap(t));
  assert.throws(() => R.enlist(t, "guard"));
  R.build(t, "barracks", -16, 12);
  assert.ok(R.guardCap(t) > t.guards.length);
});

test("wounds, promotions, service records and rescue upgrades survive across sieges", () => {
  const t = funded();
  const g = R.enlist(t, "guard");
  g.served = 7;
  const wound = finish(t, { down: [g.id], roll: 0.5 });
  assert.deepEqual(wound.hurt, [g.name]);
  assert.equal(g.injured, 2);
  assert.equal(g.rank, 2);
  finish(t);
  assert.equal(g.injured, 1);
  const loss = finish(t, { down: [g.id], roll: 0.5 });
  assert.deepEqual(loss.losses, [g.name]);
  assert.equal(t.guards.length, 0);
  assert.equal(t.roll[0].name, g.name);
  assert.equal(t.roll[0].n, 3);
  R.learn(t, "rescue");
  const rescued = R.enlist(t, "guard");
  const recovery = finish(t, { down: [rescued.id], roll: 0.4 });
  assert.deepEqual(recovery.hurt, [rescued.name]);
  finish(t);
  finish(t);
  assert.equal(rescued.injured, 0);
});

test("a wounded veteran retiring after siege sixty has only one final status", () => {
  const t = funded(),
    g = R.enlist(t, "guard");
  g.served = 59;
  const { hurt, losses, retired } = finish(t, { down: [g.id] });
  assert.deepEqual(retired, [g.name]);
  assert.deepEqual(losses, []);
  assert.deepEqual(hurt, []);
  assert.equal(t.guards.length, 0);
  assert.equal(t.roll.at(-1).fate, "Retired");
});

test("upgrades respect gates, preserve damage ratios and apply discounted district repairs atomically", () => {
  const t = funded(),
    hall = t.buildings[0],
    wall = R.build(t, "wall", 0, -12);
  const radius = t.radius;
  assert.throws(() => R.improve(t, hall));
  R.improve(t, wall);
  assert.throws(() => R.improve(t, wall));
  t.n = R.sizeCost[2];
  R.improve(t, hall);
  assert.ok(t.radius > radius);
  R.improve(t, wall);
  const before = wall.maxHp;
  wall.hp = Math.floor(before / 2);
  const damaged = wall.hp / before;
  R.learn(t, "mason");
  assert.ok(wall.maxHp > before);
  assert.ok(Math.abs(wall.hp / wall.maxHp - damaged) < 0.002);
  R.at(t, 8, -12).hp = 0;
  const full = R.repairAll(t);
  for (let i = 0; i < 4; i++) R.learn(t, "repair");
  const discount = R.repairAll(t);
  assert.ok(discount.wood < full.wood);
  assert.ok(discount.stone < full.stone);
  t.stock = R.costs(0, discount.wood - 1, discount.stone);
  const snap = structuredClone(t);
  assert.throws(() => R.repairAll(t, true));
  assert.deepEqual(t, snap);
  t.stock.wood++;
  R.repairAll(t, true);
  assert.ok(t.buildings.every((b) => b.hp === b.maxHp));
  assert.deepEqual(t.stock, R.costs());
});

test("all three skill tracks consume gold and renown, enforce mastery caps and improve stats", () => {
  const t = funded();
  const base = R.stats(t);
  const initial = t.stock.gold;
  t.renown = 0;
  assert.throws(() => R.learn(t, "draw"));
  assert.equal(t.stock.gold, initial);
  t.renown = 10000;
  for (const [key, , max] of Object.values(R.tracks).flat()) {
    for (let n = 0; n < max; n++) {
      const before = { gold: t.stock.gold, renown: t.renown };
      const price = R.skillPrice(t, key);
      R.learn(t, key);
      assert.equal(t.stock.gold, before.gold - price.gold);
      assert.equal(t.renown, before.renown - price.renown);
    }
    assert.equal(R.rank(t, key), max);
    assert.throws(() => R.learn(t, key));
  }
  const stats = R.stats(t);
  for (const key of [
    "hp",
    "damage",
    "melee",
    "speed",
    "armor",
    "crit",
    "guardDamage",
    "guardHp",
    "firePower",
    "guardRange",
    "regen",
    "multishot",
    "pierce",
  ]) {
    assert.ok(stats[key] > base[key], key);
  }
  for (const key of ["drawTime", "reloadTime"])
    assert.ok(stats[key] > 0 && stats[key] < base[key]);
});

test("520 settlements preserve finite balances and staffing while growing from hamlet to capital", () => {
  const t = R.founding();
  for (let n = 1; n <= 520; n++) {
    const hall = t.buildings[0];
    if (
      n > 6 &&
      hall.level < 8 &&
      n >= R.sizeCost[hall.level + 1] &&
      R.can(t, R.improvePrice(hall))
    )
      R.improve(t, hall);
    if (n === 2) R.build(t, "quarry", -12, 8);
    if (n === 3) R.build(t, "farm", 8, 8);
    if (n === 5) R.build(t, "market", 12, -4);
    if (n === 6) t.routes.push(0, 2);
    if (n % 60 === 2) R.enlist(t, "ranger");
    const boss = n % 40 === 0;
    const { earned } = finish(t, {
      reward: R.costs(65, 40, 10, 15),
      boss,
      kills: 5,
    });
    if (boss) assert.equal(earned, 12);
    assert.equal(t.n, n + 1);
    assert.ok(R.idle(t) >= 0);
    assert.ok(t.people >= 4 && t.people <= R.capacity(t));
    assert.ok(t.morale >= 10 && t.morale <= 100);
    assert.ok(
      Object.values(t.stock).every((x) => Number.isSafeInteger(x) && x >= 0),
    );
  }
  assert.equal(R.level(t), 8);
  assert.throws(() => R.improve(t, t.buildings[0]));
  assert.equal(t.victories, 2600);
  assert.equal(t.roll.length, 8);
  assert.deepEqual(JSON.parse(JSON.stringify(t)), t);
});
