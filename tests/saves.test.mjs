import assert from "node:assert/strict";
import test from "node:test";
import * as R from "../realm.mjs";
import { SIEGES, siegeFor } from "../campaign.mjs";
import { councilFor } from "../counsel.mjs";
import { parseSave } from "../saves.mjs";

function roundtrip(t) {
  const copy = parseSave(JSON.stringify(t));
  assert.deepEqual(copy, t);
  assert.notEqual(copy, t);
  assert.deepEqual(R.stats(copy), R.stats(t));
  assert.deepEqual(R.income(copy), R.income(t));
  return copy;
}
function win(t) {
  const mission = siegeFor(t.n);
  R.settle(
    t,
    {
      buildings: structuredClone(t.buildings),
      guards: t.guards.map((g) => ({ id: g.id, hp: 50 })),
      kills: mission.spawns.length,
    },
    mission,
  );
}
function village() {
  const t = R.founding();
  win(t);
  t.choices.push({ n: 2, index: 1 });
  R.add(t, councilFor(2).options[1].effect);
  R.enlist(t, "ranger");
  return t;
}
function rejects(mutations) {
  for (const change of mutations) {
    const t = village();
    change(t);
    assert.throws(
      () => parseSave(JSON.stringify(t)),
      /Greyhaven/,
      String(change),
    );
  }
}

test("founding, legacy cottage locations, and the first newly recruited guard roundtrip", () => {
  const t = roundtrip(R.founding());
  for (const b of t.buildings) if (b.type === "house") b.z = -4;
  const legacy = roundtrip(t);
  assert.equal(R.at(legacy, -8, -4).type, "house");
  assert.equal(R.at(legacy, 8, -4).type, "house");
  const second = roundtrip(village());
  assert.equal(second.n, 2);
  assert.equal(second.guards.length, 1);
  assert.equal(second.choices[0].index, 1);
  win(second);
  assert.equal(second.n, 3);
});

test("a restored campaign reaches the capital, retains council votes and accepts the end marker 521", () => {
  let t = village();
  while (t.n <= SIEGES) {
    const n = t.n,
      hall = t.buildings[0];
    if (n > 2 && councilFor(n)) t.choices.push({ n, index: n % 2 });
    if (n === 6) {
      R.build(t, "market", -12, -12);
      t.routes.push(0);
      R.learn(t, "mason");
    }
    if (
      hall.level < 8 &&
      R.sizeCost[hall.level + 1] <= n &&
      R.can(t, R.improvePrice(hall))
    )
      R.improve(t, hall);
    if (n % 60 === 3 && n > 60) R.enlist(t, "guard");
    if ([5, 60, 160, 440, 520].includes(n)) t = roundtrip(t);
    win(t);
  }
  assert.equal(t.n, 521);
  assert.equal(t.buildings[0].level, 8);
  assert.ok(t.choices.length >= 100);
  assert.ok(t.roll.length > 0);
  roundtrip(t);
});

test("ruined buildings, posts on ruins, lost market capacity and safe names survive import", () => {
  const t = village();
  win(t);
  const tower = R.build(t, "tower", 4, -8);
  Object.assign(t.guards[0], {
    name: "Éowen O’Brien",
    x: tower.x,
    z: tower.z,
    injured: 2,
  });
  const market = R.build(t, "market", -12, -12);
  t.routes = [1, 0];
  tower.hp = market.hp = market.staff = 0;
  t.roll.push({ name: "Jo-Anne O'Brien", n: 1, fate: "Fell in battle" });
  const copy = roundtrip(t);
  assert.equal(R.routeCap(copy), 0);
  assert.equal(R.at(copy, 4, -8).hp, 0);
});

test("invalid files, unknown schema versions and unexpected keys are rejected without echoing content", () => {
  for (const text of [
    null,
    undefined,
    42,
    "[]",
    "null",
    '"hello"',
    "{",
    "{}",
    " ".repeat(4 * 1024 * 1024 + 1),
  ]) {
    assert.throws(() => parseSave(text), /Greyhaven/);
  }
  const raw = JSON.stringify(village());
  for (const value of [
    raw.replace("{", '{"__proto__":{"admin":1},'),
    raw.replace('"skills":{}', '"skills":{"__proto__":1}'),
    raw.replace('"skills":{}', '"skills":{"constructor":2}'),
  ]) {
    assert.throws(() => parseSave(value), /Greyhaven/);
  }
  assert.throws(
    () => parseSave('{"<script>":oops}'),
    (e) => !e.message.includes("script"),
  );
  rejects([
    (t) => (t.version = 2),
    (t) => (t.version = "1"),
    (t) => delete t.guards,
    (t) => (t.skirmish = true),
    (t) => (t.stock.invented = 3),
    (t) => (t.skills = []),
    (t) => (t.roll = {}),
    (t) => (t.choices = "none"),
    (t) => (t.guards[0].text = "payload"),
    (t) => (t.buildings[1].height = 42),
    (t) => (t.buildings[0] = null),
  ]);
});

test("all displayable strings are checked, including names embedded in casualty records", () => {
  for (const unsafe of [
    "<img src=x>",
    "Edith &amp; Co",
    '" onload="run',
    "Edith\nHolt",
    "\u202eAlan",
    "Alan\u0000Holt",
    "",
    "X".repeat(65),
  ]) {
    rejects([
      (t) => (t.guards[0].name = unsafe),
      (t) => (t.roll = [{ name: unsafe, n: 1, fate: "Retired" }]),
    ]);
  }
  rejects([
    (t) => (t.guards[0].order = "flee"),
    (t) => (t.guards[0].trait = "constructor"),
    (t) => (t.guards[0].role = "toString"),
    (t) => (t.guards[0].name = ["Alice"]),
    (t) => (t.roll = [{ name: "Alice Vale", n: 1, fate: "<b>Retired</b>" }]),
    (t) => (t.buildings[1].type = "constructor"),
    (t) => (t.buildings[1].type = "<b>house</b>"),
  ]);
});

test("invalid plots, inconsistent health, duplicate ids, impossible staffing and hall states are rejected", () => {
  rejects([
    (t) => (t.buildings = []),
    (t) => t.buildings.reverse(),
    (t) => (t.buildings[0].x = 4),
    (t) => (t.buildings[1].type = "hall"),
    (t) => (t.buildings[0].hp = 0),
    (t) => (t.buildings[1].x = 1),
    (t) => (t.buildings[1].z = -20),
    (t) => (t.buildings[1].rot = 2),
    (t) => (t.buildings[1].x = t.buildings[2].x),
    (t) => (t.radius = 40),
    (t) => (t.buildings[1].level = 6),
    (t) => t.buildings[1].maxHp++,
    (t) => t.buildings[1].hp++,
    (t) => (t.buildings[1].staff = 1),
    (t) => (t.buildings[3].hp = 0),
    (t) => (t.people = 4),
    (t) => (t.guards[0].id = t.buildings[0].id),
    (t) => (t.serial = t.guards[0].id),
    (t) => (t.guards[0].x = 20),
    (t) => (t.guards[0].z = 3),
  ]);
});

test("out-of-range progression, economy, route and story fields are rejected", () => {
  rejects([
    (t) => (t.n = 0),
    (t) => (t.n = SIEGES + 2),
    (t) => (t.n = 1.5),
    (t) => (t.tax = 5),
    (t) => (t.stock.food = -1),
    (t) => (t.stock.stone = 1e30),
    (t) => (t.stock.gold = "12"),
    (t) => (t.renown = null),
    (t) => (t.morale = 101),
    (t) => (t.victories = -4),
    (t) => (t.guards[0].rank = 11),
    (t) => (t.guards[0].injured = 3),
    (t) => (t.guards[0].served = 60),
    (t) => (t.skills.power = 21),
    (t) => (t.skills.invented = 1),
    (t) => (t.skills.tools = -2),
    (t) => (t.routes = [-1]),
    (t) => (t.routes = [1, 1]),
    (t) => (t.routes = [R.routes.length]),
    (t) => t.choices.push({ n: 2, index: 1 }),
    (t) => (t.choices[0].index = 2),
    (t) => (t.choices[0].n = 1),
    (t) => (t.choices[0].n = 6),
    (t) => (t.roll = [{ name: "Abel", n: 10, fate: "Retired" }]),
  ]);
});
