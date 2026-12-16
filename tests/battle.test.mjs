import assert from "node:assert/strict";
import test from "node:test";
import { createBattle } from "../battle.mjs";
import { founding, stats } from "../realm.mjs";
import { siegeFor } from "../campaign.mjs";
import { crest, groundHeight, marchStart, treeLine } from "../frontier.mjs";

const plot = (type, x, z, hp = 150, height = 3, rot = 0) => ({
  type,
  x,
  z,
  hp,
  height,
  rot,
  maxHp: hp,
  level: 1,
  id: 400 + 32 * z + x,
});
const guard = (role, x = 0, z = -4) => ({
  role,
  x,
  z,
  id: 22,
  name: "Edith",
  trait: "swift",
  rank: 1,
  order: "watch",
});
const wave = (kind = "raider", at = 0, side = "north", offset = 0) => ({
  kind,
  at,
  side,
  offset,
});
const fixture = ({
  plots = [],
  guards = [],
  spawns = [wave("raider", 90)],
  upgrades = {},
  weather = "clear",
} = {}) => {
  const town = {
    n: 1,
    radius: 16,
    buildings: [plot("hall", 0, 0, 350), ...plots],
    guards,
  };
  return createBattle(
    town,
    { n: 1, direction: "north", weather, spawns },
    { crit: 0, ...upgrades },
  );
};
function run(s, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds * 40) && s.status === "running"; i++) {
    s.step(0.025, typeof input === "function" ? input(s) : input);
  }
}
const count = (s, type) => s.events.filter((e) => e.type === type).length;
const aim = ({ player: p, enemies: [a] }) =>
  a
    ? {
        yaw: Math.atan2(a.x - p.x, p.z - a.z),
        pitch: Math.atan2(a.y - p.y - 0.47, Math.hypot(a.x - p.x, a.z - p.z)),
        draw: p.draw < 0.1,
      }
    : {};

test("the opening raid can be won solo and a failed attempt leaves the town unchanged", () => {
  const town = founding(),
    snapshot = structuredClone(town),
    mission = siegeFor(1);
  const first = createBattle(town, mission, stats(town));
  assert.equal(first.remaining, 5);
  assert.equal(first.guards.length, 0);
  assert.equal(first.enemies.length, 1);
  assert.equal(first.enemies[0].z, -marchStart(town.radius));
  assert.ok(first.enemies[0].inCover);
  run(first, 60);
  assert.equal(first.status, "lost");
  assert.equal(count(first, "lose"), 1);
  assert.equal(first.player.hp, 0);
  const retry = createBattle(town, mission, stats(town));
  run(retry, 60, aim);
  assert.equal(retry.status, "won");
  assert.equal(retry.remaining, 0);
  assert.equal(retry.kills, 5);
  assert.equal(retry.fallen.length, 5);
  assert.ok(retry.fallen.every((a) => a.hp === 0 && a.impact));
  assert.equal(count(retry, "win"), 1);
  const finished = retry.time;
  retry.step(0.05, { forward: 1 });
  assert.equal(retry.time, finished);
  assert.deepEqual(town, snapshot);
});

test("the first group comes out on three trails before the next wave arrives", () => {
  const town = founding();
  const s = createBattle(town, siegeFor(1));
  run(s, 5);
  assert.equal(s.enemies.length, 3);
  assert.equal(new Set(s.enemies.map(a => a.lane)).size, 3);
  assert.ok(s.enemies.every(a => a.inCover && a.markerAlpha === 0));
  run(s, 10.5);
  const first = s.enemies.slice();
  assert.ok(first.every(a => !a.inCover && a.moving && a.z < -50));
  run(s, 4);
  assert.ok(first.every(a => !a.onTrail && -a.z < treeLine(town.radius)));
  assert.ok(s.enemies[3].inCover && s.enemies[3].markerAlpha === 0);
});

test("reinforcements walk up from cover at every border and town size", () => {
  for (const radius of [16, 20, 24, 28, 32, 36, 40]) {
    const town = founding();
    town.radius = radius;
    const sides = ["north", "east", "south", "west"];
    const spawns = sides.map((side, i) => wave("chief", i * 0.3, side, i % 2 ? 1 : -1));
    const sim = createBattle(town, { n: 1, direction: "north", spawns });
    const ridge = crest(radius);
    const edge = treeLine(radius);
    assert.ok(marchStart(radius) - edge >= 40);
    assert.ok(marchStart(radius) < 122, "spawn stays on rendered ground");
    const last = new Map();
    const inTrees = new Set();
    for (let i = 0; i < 810; i++) {
      sim.step(0.025);
      for (const a of sim.enemies) {
        const prior = last.get(a.id);
        const distance = Math.max(Math.abs(a.x), Math.abs(a.z));
        if (!prior) {
          assert.ok(a.inCover && a.y < -9);
          const side = sides[a.id - 100001];
          const axis = side === "east" || side === "west" ? "x" : "z";
          assert.ok(Math.abs(a[axis]) > marchStart(radius) - 0.1);
          assert.equal(a[axis] < 0, side === "west" || side === "north");
        } else {
          assert.ok(Math.hypot(a.x - prior.x, a.z - prior.z) < 0.1);
          assert.ok(a.y >= prior.y && a.y - prior.y < 0.1);
          assert.ok(a.markerAlpha >= prior.markerAlpha && a.markerAlpha - prior.markerAlpha < 0.02);
        }
        if (distance >= edge + 7) assert.equal(a.markerAlpha, 0);
        if (distance < ridge && distance > edge + 10 && !a.inCover)
          inTrees.add(a.id);
        assert.equal(a.y, groundHeight(a.x, a.z, ridge));
        last.set(a.id, { x: a.x, y: a.y, z: a.z, markerAlpha: a.markerAlpha });
      }
    }
    assert.equal(sim.enemies.length, 4);
    assert.equal(inTrees.size, 4);
    assert.ok(sim.enemies.every((a) => !a.onTrail && !a.inCover && a.y === 0 && a.moving && a.markerAlpha === 1));
  }
});

test("guards wait until an approaching enemy clears the crest", () => {
  const s = fixture({
    guards: [guard("ranger")],
    spawns: [wave()],
    upgrades: { guardRange: 120 },
  });
  run(s, 6);
  assert.ok(s.enemies[0].inCover);
  for (let i = 0; i < 160 && s.enemies[0].inCover; i++) {
    assert.equal(s.arrows.length, 0);
    s.step(0.025);
  }
  assert.ok(!s.enemies[0].inCover);
  assert.equal(s.arrows.length, 1);
});

test("a quick shot travels through space, reloads and only pierces once upgraded", () => {
  for (const pierce of [0, 1]) {
    const s = fixture({ spawns: [wave(), wave()], upgrades: { pierce } });
    s.enemies[0].z = -18;
    s.enemies[1].z = -25;
    s.step(0.02, { draw: true, pitch: -0.02 });
    s.step(0.02, { draw: false });
    assert.equal(s.arrows.length, 1);
    assert.equal(s.kills, 0);
    assert.equal(s.player.reload, 1);
    run(s, 0.46);
    assert.equal(s.kills, 1 + pierce);
    assert.equal(count(s, "shot"), 1);
    assert.equal(s.arrows.length, 0);
  }
});

test("a missed shot cannot hit behind a house, and holding melee repels an intruder", () => {
  const s = fixture({ plots: [plot("house", 0, -12)], spawns: [wave()] });
  s.enemies[0].z = -18;
  run(s, 0.2, { draw: true });
  run(s, 0.2);
  assert.equal(s.arrows.length, 0);
  assert.equal(s.enemies[0].hp, 40);
  s.enemies[0].z = -6.7;
  run(s, 0.8, { melee: true });
  assert.equal(count(s, "melee"), 2);
  assert.equal(s.status, "won");
});

test("an archer starting on a wall can descend, climb again, and walk off", () => {
  const s = fixture({ plots: [plot("wall", 0, -8, 160, 2.8)] });
  assert.equal(s.player.y, 2.8);
  s.step(0.02, { interact: true });
  assert.equal(s.player.y, 0);
  s.step(0.02, {});
  s.step(0.02, { interact: true });
  assert.equal(s.player.y, 2.8);
  run(s, 1.2, { forward: 1 });
  assert.equal(s.player.y, 0);
  assert.ok(s.player.z < -12);
  run(s, 1.5, { forward: -1 });
  assert.ok(s.player.z < -8);
});

test("buildings change collision and a gate admits defenders", () => {
  for (const type of ["wall", "gate"]) {
    const s = fixture({ plots: [plot(type, 8, -4, 160, 2.8, 1)] });
    run(s, 2.1, { right: 1 });
    assert.equal(s.player.x > 8, type === "gate");
  }
});

test("an unopposed heavy can breach the barricade and take the hall", () => {
  const s = fixture({
    plots: [plot("wall", 0, -8, 60)],
    spawns: [wave("brute")],
  });
  Object.assign(s.player, { x: 24, z: 22, y: 0 });
  run(s, 60);
  assert.equal(s.status, "lost");
  assert.equal(s.buildings[0].hp, 0);
  assert.equal(s.buildings[1].hp, 0);
  assert.equal(count(s, "breach"), 2);
  assert.equal(s.player.hp, s.player.maxHp);
});

test("a hunter attacks at range, and armor reduces the damage once", () => {
  const s = fixture({ spawns: [wave("hunter")], upgrades: { armor: 0.5 } });
  s.enemies[0].z = -21;
  run(s, 1);
  assert.equal(s.player.hp, 92);
  assert.equal(count(s, "hurt"), 1);
});

test("torches light buildings and fire spreads across adjacent roofs unless protected", () => {
  const s = fixture({ plots: [plot("house", 8, -8)], spawns: [wave("torch")] });
  Object.assign(s.enemies[0], { x: 8, z: -10.5 });
  run(s, 0.3);
  assert.equal(count(s, "ignite"), 1);
  assert.ok(s.buildings[1].fire > 0);
  for (const protection of ["none", "well", "rain", "gap"]) {
    const plots = [
      plot("house", 12, 12),
      plot("farm", protection === "gap" ? 4 : 8, 12),
    ];
    if (protection === "well") plots.push(plot("well", 8, 8));
    const attempt = fixture({
      plots,
      weather: protection === "rain" ? "rain" : "clear",
    });
    attempt.buildings[1].fire = 1;
    run(attempt, 7);
    assert.equal(attempt.buildings[2].fire > 0, protection === "none");
  }
});

test("the warden can put out a fire manually", () => {
  const s = fixture();
  s.buildings[0].fire = 0.8;
  run(s, 0.32, { forward: -1 });
  assert.ok(s.player.hint.includes("fire"));
  run(s, 1.3, { interact: true });
  assert.equal(count(s, "douse"), 1);
  assert.equal(s.buildings[0].fire, 0);
});

test("the same veteran can shoot, fight up close, then put out a fire", () => {
  const s = fixture({
    guards: [guard("ranger")],
    spawns: [wave(), wave("raider", 90)],
  });
  s.enemies[0].z = -24;
  s.step(0.02);
  assert.equal(s.guards[0].action, "shoot");
  s.enemies[0].z = -6;
  run(s, 1.8);
  assert.equal(s.guards[0].action, "melee");
  run(s, 1.4);
  assert.equal(s.kills, 1);
  s.buildings[0].fire = 0.7;
  run(s, 3);
  assert.equal(count(s, "douse"), 1);
});

test("role and command both affect priorities without changing the saved role", () => {
  for (const [role, command, expected] of [
    ["fire", null, "move"],
    ["ranger", null, "shoot"],
    ["fire", "hold", "shoot"],
    ["ranger", "fire", "move"],
    ["guard", "fire", "move"],
  ]) {
    const s = fixture({
      guards: [guard(role)],
      plots: [plot("house", 8, -4)],
      spawns: [wave()],
    });
    s.enemies[0].z = -22;
    s.buildings[1].fire = 0.7;
    s.step(0.025, { command });
    const g = s.guards[0];
    assert.equal(g.role, role);
    assert.equal(g.moving ? "move" : g.action, expected);
    assert.equal(s.command, command);
  }
});

test("an injured guard starts at reduced health, rallies, and returns to their post", () => {
  const s = fixture({ guards: [{ ...guard("guard", 12, -8), injured: 1 }] });
  const g = s.guards[0];
  assert.equal(g.hp, Math.ceil(g.maxHp * 0.6));
  run(s, 3, { rally: true });
  assert.ok(g.x < 5);
  assert.equal(count(s, "rally"), 1);
  run(s, 14);
  assert.equal(s.rallyTime, 0);
  assert.ok(Math.hypot(g.x - 12, g.z + 8) < 0.3);
});

test("recruits at one post form up without overlapping the warden or another recruit", () => {
  const s = fixture({
    plots: [plot("wall", 0, -4, 160, 2.8)],
    guards: Array.from({ length: 12 }, (_, id) => ({ ...guard("guard"), id })),
  });
  const positions = [s.player, ...s.guards].map((a) => [a.x, a.z].join(","));
  assert.equal(new Set(positions).size, 13);
  assert.equal(s.guards.filter((g) => g.y === 2.8).length, 2);
});

test("a close column at a narrow wall separates and breaches instead of stalling", () => {
  const s = fixture({
    plots: [plot("wall", 8, -4, 160, 2.8, 1), plot("house", 0, -4)],
    spawns: [wave("torch", 0, "east"), wave("torch", 0, "east")],
  });
  Object.assign(s.player, { x: -18, z: 20, y: 0 });
  for (const enemy of s.enemies) Object.assign(enemy, { x: 8.88, z: -3.8 });
  run(s, 0.1);
  const [a, b] = s.enemies;
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.5);
  run(s, 38);
  assert.equal(s.buildings[1].hp, 0);
  assert.ok(count(s, "ignite") >= 1);
});
