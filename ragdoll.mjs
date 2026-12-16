import * as T from "./vendor/three.module.js";
import { buildingHeight } from "./model-village.mjs";
import { crest, groundHeight } from "./frontier.mjs";

// Position-based dynamics in metres and seconds. A body's particle positions
// and the previous positions encode both its pose and its current momentum.
const H = 1 / 90;
const GRAVITY = 9.81 * H * H;
const V = T.Vector3;
const Q = T.Quaternion;
const down = new V(0, -1, 0),
  up = new V(0, 1, 0);
const forward = new V(0, 0, 1);
const edge = new V(),
  center = new V(),
  segment = new V(),
  tangent = new V();
const scratch = new V(),
  normal = new V(),
  basis = new T.Matrix4();
const inv = new Q(),
  twist = new Q(),
  local = new Q();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const world = (bone, x = 0, y = 0, z = 0) => bone.localToWorld(new V(x, y, z));
const carried = {
  blade: { axis: forward, min: -0.159, max: 0.82, radius: 0.041 },
  brand: { axis: forward, min: -0.18, max: 0.496, radius: 0.052 },
  arch: { axis: up, min: -0.653, max: 0.653, radius: 0.039 },
  shield: {
    axis: up,
    min: -0.298,
    max: 0.286,
    radius: 0.052,
    offset: new V(0.026, 0.042, 0.143),
  },
  bucket: { axis: up, min: -0.315, max: 0, radius: 0.135 },
};

function direction(actor, sim) {
  const impulse = actor.impact;
  if (impulse && Math.hypot(impulse.x, impulse.z) > 1e-5) {
    return new V(impulse.x, impulse.y || 0, impulse.z).normalize();
  }
  let source = sim?.player;
  if (actor.kind === "guard") {
    let best = Infinity;
    source = null;
    for (const other of sim?.enemies || []) {
      const d = (actor.x - other.x) ** 2 + (actor.z - other.z) ** 2;
      if (d < best) {
        best = d;
        source = other;
      }
    }
  }
  if (source) {
    const out = new V(actor.x - source.x, 0, actor.z - source.z);
    if (out.lengthSq() > 1e-5) return out.normalize();
  }
  return new V(-Math.sin(actor.facing || 0), 0, -Math.cos(actor.facing || 0));
}

// Project onto a distance constraint. The torso and armoured shoulders absorb
// proportionally less displacement than hands and feet.
function distance(a, b, length, minimum = false) {
  edge.subVectors(b.p, a.p);
  const d2 = edge.lengthSq();
  if (d2 < 1e-12 || (minimum && d2 >= length * length)) return;
  edge.multiplyScalar((1 - length / Math.sqrt(d2)) / (a.w + b.w));
  a.p.addScaledVector(edge, a.w);
  b.p.addScaledVector(edge, -b.w);
}

function frame(body) {
  const {
    pelvis,
    shoulders: [left, right],
    across,
    vertical,
    front,
  } = body;
  across.subVectors(right.p, left.p).normalize();
  center.addVectors(left.p, right.p).multiplyScalar(0.5);
  vertical.subVectors(center, pelvis.p);
  front.crossVectors(across, vertical).normalize();
  vertical.crossVectors(front, across);
}

function trunk(body) {
  // Shape matching of the chest plate. Preserve the mass-weighted centre,
  // reconstruct the undeformed triangle and leave its rotation unconstrained.
  frame(body);
  const {
    pelvis,
    shoulders: [left, right],
    vertical,
    across,
    width,
    height,
  } = body;
  center.lerp(pelvis.p, 0.5);
  pelvis.p.copy(center).addScaledVector(vertical, -height * 0.5);
  center.addScaledVector(vertical, height * 0.5);
  left.p.copy(center).addScaledVector(across, -width);
  right.p.copy(center).addScaledVector(across, width);
  const { head, scale } = body;
  const base = segment.copy(center).addScaledVector(vertical, 0.11 * scale);
  edge.subVectors(head.p, base).normalize();
  if (edge.dot(vertical) < 0.69) {
    edge
      .addScaledVector(vertical, -edge.dot(vertical))
      .normalize()
      .multiplyScalar(0.72)
      .addScaledVector(vertical, 0.694);
  }
  edge
    .multiplyScalar(0.191 * scale)
    .add(base)
    .sub(head.p);
  head.p.addScaledVector(edge, 0.82);
  left.p.addScaledVector(edge, -0.09);
  right.p.addScaledVector(edge, -0.09);
}

function limb(body, l) {
  const { upper, mid, end, arm, d, first, second } = l;
  const start = arm ? upper : l.socket;
  if (!arm) start.p.copy(upper.p).addScaledVector(body.across, body.hip * d);
  distance(start, mid, first);
  distance(mid, end, second);
  distance(start, end, (arm ? 0.18 : 0.23) * body.scale, true);
  if (!arm) upper.p.copy(start.p).addScaledVector(body.across, -body.hip * d);

  // A soft hinge aligns the bend with the wearer's forward plane. Elbows
  // bend the opposite way to knees. Avoid forcing a hinge when fully extended.
  segment.subVectors(end.p, start.p).normalize();
  edge.subVectors(mid.p, start.p);
  edge.addScaledVector(segment, -edge.dot(segment));
  const bend = edge.length();
  if (bend > 0.001) {
    tangent
      .copy(body.front)
      .multiplyScalar(arm ? -1 : 1)
      .addScaledVector(body.across, d * (arm ? 0.43 : 0.11));
    tangent.addScaledVector(segment, -tangent.dot(segment)).normalize();
    const strength = tangent.dot(edge) < 0 ? 0.29 : arm ? 0.048 : 0.11;
    tangent.multiplyScalar(bend).sub(edge).multiplyScalar(strength);
    mid.p.add(tangent);
    end.p.addScaledVector(tangent, (-0.5 * end.w) / mid.w);
    upper.p.addScaledVector(tangent, (-0.5 * upper.w) / mid.w);
  }
  // An elbow or knee may fold against the body but not through it.
  if (arm) {
    distance(body.pelvis, mid, 0.268 * body.scale, true);
    distance(body.pelvis, end, 0.255 * body.scale, true);
    distance(body.head, end, 0.254 * body.scale, true);
  } else {
    // Limit flexion at the hip. A folded knee should remain below the
    // ribs, with the two legs staying on their respective sides.
    edge.subVectors(mid.p, start.p);
    const flexion = edge.dot(body.vertical),
      spread = edge.dot(body.across) * d;
    tangent
      .copy(body.vertical)
      .multiplyScalar(Math.min(0, 0.15 * first - flexion));
    tangent.addScaledVector(
      body.across,
      d * (clamp(spread, -0.17 * first, 0.76 * first) - spread),
    );
    mid.p.addScaledVector(tangent, 0.57);
    end.p.addScaledVector(tangent, 0.25);
    upper.p.addScaledVector(tangent, -0.22);
  }
}

function obstacles(body, sim) {
  const pos = body.pelvis.p;
  body.anchor.copy(pos);
  body.blocks = [];
  for (const b of sim?.buildings || []) {
    if (b.hp <= 0 || Math.abs(pos.x - b.x) > 5 || Math.abs(pos.z - b.z) > 5)
      continue;
    const thin = b.type === "wall" || b.type === "gate";
    const span = b.type === "tower" ? 1.3 : 1.72;
    const height = b.height ?? buildingHeight(b.type, b.level || 1);
    body.blocks.push({
      b,
      height,
      hx: thin ? (b.rot ? 0.55 : 2) : span,
      hz: thin ? (b.rot ? 2 : 0.55) : span,
    });
  }
}

function solveContact(j, blocks, ridge) {
  const { p, r } = j;
  const floor = r + groundHeight(p.x, p.z, ridge);
  if (p.y <= floor) {
    p.y = floor;
    j.floor = true;
  }
  for (const { b, height, hx, hz } of blocks) {
    if (b.hp <= 0 || p.y > height + r) continue;
    const dx = p.x - b.x,
      dz = p.z - b.z;
    const x = hx + r - Math.abs(dx),
      z = hz + r - Math.abs(dz);
    if (x <= 0 || z <= 0) continue;
    // Push along the shallowest axis of the expanded box, so a hand can
    // slide off a parapet and a body underneath cannot snap to the roof.
    const y = height + r - p.y;
    if (y <= x && y <= z) {
      p.y = height + r;
      j.floor = true;
    } else if (x < z) {
      p.x += dx < 0 ? -x : x;
      j.wallX = true;
    } else {
      p.z += dz < 0 ? -z : z;
      j.wallZ = true;
    }
  }
}

function integrate(body) {
  const { points, limbs, gear, blocks } = body;
  for (const j of points) {
    j.floor = j.wallX = j.wallZ = false;
    edge.subVectors(j.p, j.old).multiplyScalar(body.damping > 0 ? 0.94 : 0.995);
    j.old.copy(j.p);
    j.p.add(edge);
    j.p.y -= GRAVITY;
  }
  for (let iteration = 0; iteration < 5; iteration++) {
    trunk(body);
    for (const part of limbs) limb(body, part);
    distance(limbs[1].mid, limbs[3].mid, 0.193 * body.scale, true);
    distance(limbs[1].end, limbs[3].end, 0.183 * body.scale, true);
    for (const i of [1, 3])
      distance(body.head, limbs[i].mid, 0.594 * body.scale, true);
    for (const piece of gear) distance(piece.a, piece.b, piece.length);
    for (const point of points) solveContact(point, blocks, body.ridge);
  }
  // Distribute the loss of energy from large impacts through the whole
  // articulated body to avoid limbs whipping through a full revolution.
  body.damping = Math.max(0, body.damping - H);
  if (
    (body.head.floor && body.head.old.y - body.head.p.y > 0.025) ||
    (body.pelvis.floor && body.pelvis.old.y - body.pelvis.p.y > 0.025)
  )
    body.damping = 0.148;
  let motion = 0,
    supported = false;
  for (const j of points) {
    const { p, old } = j;
    if (j.floor) {
      supported = true;
      old.x += (p.x - old.x) * 0.31;
      old.z += (p.z - old.z) * 0.31;
      old.y = p.y;
    }
    if (j.wallX) old.x = p.x;
    if (j.wallZ) old.z = p.z;
    motion = Math.max(motion, p.distanceToSquared(old));
  }
  body.quiet = supported && motion < 0.105 * 0.105 * H * H ? body.quiet + H : 0;
  body.sleeping = body.quiet > 0.29;
}

function pose(body) {
  frame(body);
  const { root, mesh, rig, across, vertical, front, pelvis, head } = body;
  root.position.copy(pelvis.p);
  root.quaternion.setFromRotationMatrix(
    basis.makeBasis(across, vertical, front),
  );
  inv.copy(root.quaternion).invert();
  const place = (target, p) =>
    target.subVectors(p, pelvis.p).applyQuaternion(inv).divide(mesh.scale);
  place(rig.head.position, head.p);
  normal
    .copy(rig.head.position)
    .sub(scratch.set(0, 0.6, 0))
    .normalize();
  rig.head.quaternion.setFromUnitVectors(up, normal);
  for (const l of body.limbs) {
    const base = l.arm
      ? l.upper.p
      : scratch.copy(pelvis.p).addScaledVector(across, l.d * body.hip);
    segment
      .subVectors(l.mid.p, base)
      .applyQuaternion(inv)
      .divide(mesh.scale)
      .normalize();
    l.bone.quaternion.setFromUnitVectors(down, segment);
    local.copy(l.bone.quaternion).invert();
    segment
      .subVectors(l.end.p, l.mid.p)
      .applyQuaternion(inv)
      .divide(mesh.scale)
      .applyQuaternion(local)
      .normalize();
    l.joint.quaternion.setFromUnitVectors(down, segment);
  }
  // Dropped equipment keeps its original skin indices. Reparenting to the
  // pelvis lets its two end particles travel independently of the wrists.
  for (const { a, b, bone, spec, rest, offset } of body.gear) {
    segment.subVectors(b.p, a.p).normalize();
    twist.setFromUnitVectors(rest, segment);
    local.copy(twist).multiply(offset);
    if (spec.offset) {
      // A shield settles on a broad face, rather than balancing on its rim.
      normal.copy(up).addScaledVector(segment, -segment.y);
      if (normal.lengthSq() > 0.01) {
        normal.normalize();
        tangent.crossVectors(segment, normal).normalize();
        twist.setFromRotationMatrix(basis.makeBasis(tangent, segment, normal));
        local.slerp(twist, clamp(body.age * 1.6, 0, 1));
      }
    }
    bone.quaternion.copy(inv).multiply(local);
    center.copy(a.p).lerp(b.p, -spec.min / (spec.max - spec.min));
    place(bone.position, center);
    if (spec.offset)
      bone.position.sub(
        scratch.copy(spec.offset).applyQuaternion(bone.quaternion),
      );
  }
  root.updateMatrixWorld(true);
}

function create(root, actor, sim) {
  root.updateMatrixWorld(true);
  const mesh = root.children.find((o) => o.isSkinnedMesh);
  const rig = Object.fromEntries(mesh.skeleton.bones.map((b) => [b.name, b]));
  const scale = mesh.scale.y;
  const drive = direction(actor, sim);
  const facing = actor.facing || 0;
  const run = actor.moving ? Math.min(actor.speed || 2.8, 4) * 0.5 : 0;
  const jog = new V(Math.sin(facing), 0, Math.cos(facing)).multiplyScalar(run);
  const broad = actor.kind === "brute" || actor.kind === "chief";
  const strength = broad ? 1.82 : 2.34;
  const id = actor.id || 1;
  const turn = Math.sin(id * 9.3) * 0.75;
  const affected = actor.impactHeight ?? 1.31 * scale;
  const points = [];
  function point(p, r, w, d = 0, loose = false) {
    const h = p.y - root.position.y;
    const proximity = Math.exp(-Math.abs(h - affected) * 1.93);
    const impulse = strength * (0.17 + 0.85 * proximity + 0.167 * h);
    const inertia = drive.clone().multiplyScalar(impulse).add(jog);
    inertia.x += turn * (h - 0.476) * 0.42;
    inertia.z -= turn * d * 0.36;
    inertia.y += Math.min(0.45, 0.17 * h) + turn * d * 0.28;
    if (loose) {
      inertia.x += 0.96 * d * Math.cos(facing);
      inertia.z -= 0.96 * d * Math.sin(facing);
      inertia.y += 0.41 * Math.sin(13 * id + d);
    } else if (h < 0.6 && d) {
      const sweep = d * (0.38 + 0.223 * Math.cos(id * 2.71 + d));
      inertia.x += sweep * Math.cos(facing);
      inertia.z -= sweep * Math.sin(facing);
      inertia.z += 0.42 * d * Math.cos(id * 1.49);
      inertia.y += 0.46 + 0.4 * Math.sin(id * 0.538 + d);
    }
    const j = {
      p,
      old: p.clone().addScaledVector(inertia, -H),
      r: r * scale,
      w,
    };
    points.push(j);
    return j;
  }
  const pelvis = point(world(rig.hips), 0.176, 1);
  const shoulders = [],
    limbs = [],
    gear = [];
  const head = point(world(rig.head), 0.18, 3);
  for (const d of [-1, 1]) {
    const shoulder = point(world(rig["arm" + d]), 0.144, 2, d);
    shoulders.push(shoulder);
    const arm = rig["arm" + d],
      elbow = rig["elbow" + d];
    limbs.push({
      arm: true,
      d,
      upper: shoulder,
      bone: arm,
      joint: elbow,
      mid: point(world(elbow), 0.085, 4, d),
      end: point(world(elbow, 0, -0.316), 0.082, 5, d, true),
      first: 0.303 * scale,
      second: 0.316 * scale,
    });
    const leg = rig["thigh" + d],
      knee = rig["knee" + d];
    limbs.push({
      arm: false,
      d,
      upper: pelvis,
      bone: leg,
      joint: knee,
      socket: { p: new V(), w: 1 },
      mid: point(world(knee), 0.11, 2.8, d),
      end: point(world(knee, 0, -0.396), 0.099, 3.6, d),
      first: 0.393 * scale,
      second: 0.396 * scale,
    });
  }
  for (const [name, spec] of Object.entries(carried)) {
    const bone = rig[name];
    if (!bone || bone.scale.x < 0.1) continue;
    const d = bone.parent.name === "elbow1" ? 1 : -1;
    const origin = spec.offset || new V();
    const offset = bone.getWorldQuaternion(new Q());
    const rest = spec.axis.clone().applyQuaternion(offset).normalize();
    const start = origin.clone().addScaledVector(spec.axis, spec.min);
    const finish = origin.clone().addScaledVector(spec.axis, spec.max);
    const a = point(bone.localToWorld(start), spec.radius, 3, d, true);
    const b = point(bone.localToWorld(finish), spec.radius, 3, d, true);
    b.old.x += Math.sin(id * 3.717) * H * 0.82;
    b.old.z -= Math.cos(id * 2.19) * H * 0.93;
    gear.push({ a, b, spec, bone, length: a.p.distanceTo(b.p), rest, offset });
    if (name === "brand")
      for (const child of bone.children) child.visible = false;
  }
  for (const part of gear) rig.hips.add(part.bone);
  rig.hips.position.set(0, 0, 0);
  rig.hips.quaternion.identity();
  rig.body.quaternion.identity();
  mesh.boundingSphere = new T.Sphere(new V(), 2.8);
  const body = {
    root,
    mesh,
    rig,
    pelvis,
    shoulders,
    head,
    limbs,
    gear,
    points,
    scale,
    width: Math.abs(rig.arm1.position.x) * mesh.scale.x,
    height: 0.49 * scale,
    hip: 0.108 * mesh.scale.x,
    front: new V(),
    across: new V(),
    vertical: new V(),
    anchor: new V(),
    ridge: sim?.radius == null ? Infinity : crest(sim.radius),
    age: 0,
    quiet: 0,
    damping: 0,
    sleeping: false,
  };
  obstacles(body, sim);
  pose(body);
  return body;
}

function dispose(body) {
  body.root.removeFromParent();
  // The other animated soldiers still use the same materials and geometry.
  body.mesh.skeleton.dispose();
}

export class Ragdolls {
  constructor(scene) {
    this.scene = scene;
    this.bodies = [];
    this.accumulator = 0;
  }
  drop(root, actor, sim) {
    this.scene.add(root);
    this.bodies.push(create(root, actor, sim));
  }
  update(dt, sim) {
    if (!(dt > 0) || !this.bodies.length) return;
    this.accumulator += Math.min(dt, 0.125);
    const steps = Math.floor(this.accumulator / H + 1e-9);
    if (!steps) return;
    this.accumulator -= steps * H;
    // Each combatant can fall only once. Retain the finished pose for this
    // battle, waking it only if a nearby support is destroyed.
    for (const body of this.bodies) {
      if (
        body.blocks.some((c) => c.b.hp <= 0) ||
        body.anchor.distanceToSquared(body.pelvis.p) > 1
      ) {
        obstacles(body, sim);
        body.sleeping = false;
        body.root.matrixWorldAutoUpdate = true;
        body.quiet = 0;
      }
      if (body.sleeping) continue;
      body.age += steps * H;
      for (let j = 0; j < steps; j++) integrate(body);
      pose(body);
      if (body.sleeping) body.root.matrixWorldAutoUpdate = false;
    }
  }
  clear() {
    for (const body of this.bodies) dispose(body);
    this.bodies.length = 0;
    this.accumulator = 0;
  }
}
