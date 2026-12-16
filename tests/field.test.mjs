import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.js";
import { View } from "../view.mjs";
import { makeBow, makeSword } from "../models.mjs";
import { Ragdolls } from "../ragdoll.mjs";
import { founding } from "../realm.mjs";
import { createBattle } from "../battle.mjs";
import { siegeFor } from "../campaign.mjs";

// Run the actual character and physics updates with no GPU or document.
function field() {
  const scene = new T.Scene();
  scene.matrixAutoUpdate = false;
  scene.fog = new T.FogExp2();
  const figures = new T.Group();
  scene.add(figures);
  return Object.assign(Object.create(View.prototype), {
    scene,
    figures,
    plots: new T.Group(),
    layout: new T.Group(),
    marker: new T.Group(),
    woods() {},
    dolls: new Ragdolls(scene),
    cam: new T.PerspectiveCamera(67),
    options: { gore: false },
    bow: makeBow(),
    sword: makeSword(),
    prevTime: 0,
    people: new Map(),
    buildings: [],
    shots: [],
    flames: [],
    fireLight: new T.PointLight(),
    finish: (figure) => figure,
    effects: { update() {}, clear() {} },
    env() {},
    gl: { render: () => scene.updateMatrixWorld() },
  });
}

test("the same visible rig walks from below the ridge through the trees into the clearing", () => {
  const view = field();
  const sim = createBattle(founding(), siegeFor(1));
  const leader = sim.enemies[0];
  view.render(0, sim, "clear");
  const rig = view.people.get(leader.id);
  assert.ok(rig.position.y < -9);
  assert.ok(leader.inCover);
  for (let second = 1; second <= 18; second++) {
    for (let tick = 0; tick < 40; tick++) sim.step(0.025);
    view.render(sim.time, sim, "clear");
    assert.equal(view.people.get(leader.id), rig);
    assert.equal(rig.visible, true);
    assert.deepEqual(rig.position.toArray(), [leader.x, leader.y, leader.z]);
  }
  assert.ok(!leader.onTrail && leader.z > -52);
  assert.equal(leader.markerAlpha, 1);
  assert.equal(sim.vanguard.at, 16);
});

test("the last kill keeps the soldier on screen, even between frames with blood off", () => {
  for (const renderFirst of [true, false]) {
    const view = field();
    const sim = createBattle(founding(), {
      direction: "north",
      spawns: [{ kind: "raider", side: "north", offset: 0, at: 0 }],
    }, { melee: 100 });
    const enemy = sim.enemies[0];
    enemy.z = sim.player.z - 2;
    sim.step(0.02);
    if (renderFirst) view.render(sim.time, sim, "clear");
    const original = view.people.get(enemy.id);
    sim.step(0.02, { melee: true });
    assert.equal(sim.status, "won");
    assert.equal(sim.enemies.length, 0);
    view.render(sim.time, sim, "clear");
    const body = view.dolls.bodies[0];
    if (renderFirst) assert.equal(body.root, original);
    assert.equal(view.people.size, 0);
    assert.equal(view.figures.children.length, 0);
    assert.equal(body.root.parent, view.scene);
    const height = body.head.p.y;
    for (let i = 1; i <= 50; i++)
      view.render(sim.time + i / 20, sim, "clear");
    assert.ok(body.head.p.y < height - 1);
    assert.equal(view.dolls.bodies.length, 1);
    assert.equal(body.root.parent, view.scene);
    view.sync({ radius: 16, buildings: [] }, false);
    assert.equal(body.root.parent, null);
  }
});
