import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.js";
import { makeActor, animateActor } from "../models.mjs";
import { Ragdolls } from "../ragdoll.mjs";

function setup(overrides = {}, buildings = []) {
  const scene = new T.Scene();
  const dolls = new Ragdolls(scene);
  const sim = { buildings, player: { x: 0, z: 10 } };
  const actor = {
    kind: "raider",
    id: 12,
    x: 0,
    y: 0,
    z: 0,
    facing: 0,
    impact: { x: 0, y: 0, z: -1 },
    ...overrides,
  };
  const root = makeActor(actor.kind);
  root.position.set(actor.x, actor.y, actor.z);
  root.rotation.y = actor.facing;
  animateActor(root, 0.1, !!actor.moving, actor.action, 0.44);
  dolls.drop(root, actor, sim);
  const body = dolls.bodies[0];
  const run = (seconds, fps = 60) => {
    for (let i = 0; i < Math.round(seconds * fps); i++)
      dolls.update(1 / fps, sim);
  };
  return { scene, root, actor, sim, dolls, body, run };
}

test("gravity moves the actual bones, independent limbs bend, and all six human rigs settle on terrain", () => {
  for (const kind of ["guard", "hunter", "torch", "raider", "brute", "chief"]) {
    const { body, root, run } = setup({ kind });
    const start = body.rig.head.getWorldPosition(new T.Vector3());
    const knee = body.rig.knee1.quaternion.clone();
    run(0.45);
    assert.ok(
      body.rig.head.getWorldPosition(new T.Vector3()).y < start.y - 0.35,
      kind,
    );
    assert.ok(body.rig.knee1.quaternion.angleTo(knee) > 0.02, kind);
    run(3);
    assert.ok(body.sleeping, kind);
    assert.ok(body.pelvis.p.y < 0.35, kind);
    assert.ok(body.head.p.y < 0.46, kind);
    for (const point of body.points) {
      assert.ok(point.p.y >= point.r - 1e-6);
      assert.ok(point.p.toArray().every(Number.isFinite));
    }
    for (const bone of body.mesh.skeleton.bones) {
      assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
    }
    assert.ok(
      body.head.p.distanceTo(body.rig.head.getWorldPosition(new T.Vector3())) <
        1e-6,
    );
    const rested = root.position.clone();
    run(1);
    assert.ok(root.position.equals(rested), kind);
  }
});

test("opposite impacts move the chest in opposite directions and impact height changes the rotation", () => {
  const a = setup({ impact: { x: 1, y: 0, z: 0 } });
  const b = setup({ impact: { x: -1, y: 0, z: 0 } });
  const c = setup({ impact: { x: 1, y: 0, z: 0 }, impactHeight: 0.18 });
  for (const instance of [a, b, c]) instance.run(0.2);
  assert.ok(a.body.head.p.x > 0.2);
  assert.ok(b.body.head.p.x < -0.2);
  assert.ok(a.body.head.p.x > c.body.head.p.x + 0.09);
});

test("fixed-step poses remain consistent at different rendering rates, and pause preserves position", () => {
  const slow = setup({ kind: "guard", moving: true, facing: 0.98 });
  const fast = setup({ kind: "guard", moving: true, facing: 0.98 });
  slow.run(0.5, 30);
  fast.run(0.5, 120);
  slow.dolls.update(0, slow.sim);
  for (const [i, point] of fast.body.points.entries()) {
    assert.ok(point.p.distanceTo(slow.body.points[i].p) < 1e-6);
  }
});

test("walls block impacts on both axes and ruined walls do not", () => {
  for (const rot of [0, 1]) {
    const obstacle = { x: 0, z: 0, hp: 200, type: "wall", height: 3.6, rot };
    const axis = rot ? "x" : "z";
    const actor = {
      [axis]: 1.3,
      impact: { x: rot ? -1 : 0, z: rot ? 0 : -1, y: 0 },
    };
    const { body, run } = setup(actor, [obstacle]);
    for (let frame = 0; frame < 90; frame++) {
      run(1 / 60);
      assert.ok(body.pelvis.p[axis] >= 0.55 + body.pelvis.r - 0.0001);
      assert.ok(body.head.p[axis] >= 0.55 + body.head.r - 0.0001);
    }
    const ruined = setup(actor, [{ ...obstacle, hp: 0 }]);
    ruined.run(0.66);
    assert.ok(ruined.body.head.p[axis] < 0.55);
  }
});

test("a tower supports the body until collapse, then gravity resumes even for a sleeping rig", () => {
  const tower = { x: 0, z: 0, hp: 245, level: 1, type: "tower", height: 4.5 };
  const { body, run } = setup({ kind: "guard", id: 10, z: 0.56, y: 4.5 }, [
    tower,
  ]);
  run(3);
  assert.ok(body.pelvis.p.y >= 4.5);
  assert.ok(body.sleeping);
  tower.hp = 0;
  run(0.25);
  assert.ok(!body.sleeping);
  assert.ok(body.pelvis.p.y < 4.5);
  run(4);
  assert.ok(body.pelvis.p.y < 0.5);
});

test("momentum can carry a defender off the edge of a narrow parapet", () => {
  const wall = { x: 0, z: 0, type: "wall", height: 4.4, hp: 100, rot: 0 };
  const { body, run } = setup({ kind: "guard", id: 10, y: 4.4, z: -0.32 }, [
    wall,
  ]);
  run(4);
  assert.ok(body.pelvis.p.y < 1);
  assert.ok(body.pelvis.p.z < -0.55);
});

test("dropped equipment moves independently and cleanup releases only per-instance resources", () => {
  const { body, dolls, scene, root, run } = setup();
  assert.equal(body.gear.length, 2);
  for (const item of body.gear) assert.equal(item.bone.parent, body.rig.hips);
  let released = 0;
  const original = body.mesh.skeleton.dispose.bind(body.mesh.skeleton);
  body.mesh.skeleton.dispose = () => {
    released++;
    original();
  };
  body.mesh.geometry.addEventListener("dispose", () =>
    assert.fail("shared geometry released"),
  );
  run(1.7);
  assert.ok(body.gear.some((item) => item.a.p.distanceTo(body.pelvis.p) > 0.7));
  assert.equal(root.parent, scene);
  dolls.clear();
  dolls.clear();
  assert.equal(released, 1);
  assert.equal(dolls.bodies.length, 0);
  assert.equal(scene.children.length, 0);
});

test("an entire 200-man army remains on the field until the next battle", () => {
  const { dolls, scene, sim, root, actor, run, body } = setup();
  run(4, 30);
  const first = root.position.clone();
  for (let i = 0; i < 199; i++) {
    const model = makeActor("raider");
    model.position.set(i % 15, 0, Math.floor(i / 15) + 2);
    dolls.drop(model, { ...actor, id: 100 + i }, sim);
  }
  run(21, 30);
  assert.equal(root.parent, scene);
  assert.ok(root.position.equals(first));
  assert.ok(body.sleeping);
  assert.equal(scene.children.length, 200);
  assert.equal(dolls.bodies.length, 200);
  assert.ok(dolls.bodies.every((b) => b.pelvis.p.y < 0.5 && b.root.visible));
  dolls.clear();
  assert.equal(scene.children.length, 0);
  assert.equal(dolls.bodies.length, 0);
});
