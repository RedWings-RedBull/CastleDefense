import * as T from "./vendor/three.module.js";
import { Batch, sides, mix } from "./model-mesh.mjs";

// Rigid sections on a single skinned mesh keep the number of draw calls
// proportional to the number of soldiers, even when every joint is moving.
const rigs = new WeakMap();
const uniforms = new Map();
const iron = 0x36414b,
  steel = 0x66727a,
  shine = 0x9ba5ab,
  brass = 0xd7a558;
const belt = 0x55301e,
  chestnut = 0x805137,
  hide = 0x975935,
  ink = 0x231e22;
const linen = 0xe2d6b7,
  gold = 0xffcb69;
const zero = [0, 0, 0];

function insignia(b, ward, x, y, z, s) {
  b.at(
    [x, y, z],
    zero,
    () => {
      if (ward) {
        for (const d of sides)
          b.face(gold, [
            [0, -0.117, 0.003],
            [d * 0.098, 0.056, 0],
            [0, -0.024, 0.004],
          ]);
        b.face(gold, [
          [0, 0.126, 0],
          [-0.037, 0.065, 0],
          [0, 0.001, 0.004],
          [0.037, 0.065, 0],
        ]);
      } else {
        b.face(linen, [
          [-0.099, 0.066, 0],
          [-0.059, 0.12, 0],
          [0.099, -0.061, 0],
          [0.086, -0.118, 0],
        ]);
        b.face(linen, [
          [-0.086, -0.118, 0.001],
          [-0.099, -0.061, 0.001],
          [0.059, 0.12, 0.001],
          [0.099, 0.066, 0.001],
        ]);
        b.face(brass, [
          [0, 0.06, 0.005],
          [-0.036, 0, 0.005],
          [0, -0.058, 0.005],
          [0.036, 0, 0.005],
        ]);
      }
    },
    [s, s, s],
  );
}

function head(b, style) {
  const { kind, coat, shadow, accent, heavy, leader } = style;
  const hood = kind === "hunter" || kind === "torch";
  const skin =
    { guard: 0xc7895e, raider: 0xb2714d, hunter: 0x965d3b, torch: 0xc88a5d }[
      kind
    ] ?? 0xb17654;
  b.cone(skin, [0, -0.058, 0.008], 0.127, 0.091, 0.212, 8);
  b.gem(skin, [0, 0.027, 0.006], [0.142, 0.173, 0.152]);
  if (!heavy) {
    b.gem(
      kind === "guard" ? 0x603727 : 0x412920,
      [0, -0.111, 0.042],
      [0.119, 0.094, 0.113],
    );
    b.gem(skin, [0, -0.068, 0.085], [0.092, 0.055, 0.066]);
    b.gem(skin, [0, -0.027, 0.139], [0.026, 0.045, 0.035]);
    b.box(0x472f29, [0, -0.086, 0.146], [0.079, 0.011, 0.009]);
    for (const s of sides) {
      b.box(
        ink,
        [s * 0.052, 0.001, 0.133],
        [0.042, 0.015, 0.012],
        [0, s * 0.297, 0],
      );
      b.box(
        0x473329,
        [s * 0.053, 0.025, 0.131],
        [0.076, 0.015, 0.018],
        [0, s * 0.252, s * 0.17],
      );
    }
  }
  if (hood) {
    b.gem(
      kind === "torch" ? 0x633528 : shadow,
      [0, 0.005, -0.055],
      [0.182, 0.211, 0.192],
    );
    b.cone(coat, [0, 0.113, -0.026], 0.084, 0.171, 0.137, 9);
    b.box(shadow, [0, 0.074, 0.109], [0.234, 0.054, 0.125], [0.158, 0, 0]);
    for (const s of sides)
      b.rod(
        coat,
        [0.099 * s, 0.067, 0.094],
        [0.143 * s, -0.154, 0.044],
        0.041,
        0.061,
        5,
      );
    b.gem(coat, [0, 0.136, -0.114], [0.089, 0.104, 0.18], [0.38, 0, 0]);
  } else if (heavy) {
    b.cone(iron, [0, -0.015, 0], 0.161, 0.136, 0.322, 10);
    b.cone(steel, [0, 0.129, 0], 0.131, 0.167, 0.119, 10);
    b.cone(ink, [0, 0.015, 0.001], 0.169, 0.164, 0.052, 10);
    b.box(leader ? brass : shine, [0, -0.035, 0.161], [0.034, 0.219, 0.031]);
    for (const s of sides) {
      b.face(steel, [
        [0.143 * s, -0.014, 0.064],
        [0, -0.014, 0.175],
        [0, -0.184, 0.144],
        [s * 0.143, -0.106, 0.063],
      ]);
      for (let j = 0; j < 3; j++)
        b.box(
          ink,
          [s * (0.041 + j * 0.026), -0.069, 0.143 - 0.017 * j],
          [0.009, 0.049, 0.025],
          [0, 0.58 * s, 0],
        );
    }
    b.cone(accent, [0, 0.081, 0], 0.174, 0.173, 0.036, 10);
    if (leader) {
      b.cone(brass, [0, 0.154, 0], 0.158, 0.163, 0.036, 10);
      b.gem(0xa92022, [0, 0.223, -0.037], [0.068, 0.082, 0.133]);
      b.gem(0xd1432f, [0, 0.267, -0.169], [0.092, 0.061, 0.162], [0.18, 0, 0]);
      b.gem(coat, [0, 0.198, -0.309], [0.073, 0.068, 0.146], [-0.76, 0, 0]);
    }
  } else {
    b.gem(iron, [0, 0.03, -0.038], [0.164, 0.171, 0.157]);
    b.cone(steel, [0, 0.127, 0], 0.074, 0.163, 0.13, 9);
    b.cone(shine, [0, 0.185, 0], 0.036, 0.098, 0.048, 9);
    b.cone(iron, [0, 0.067, 0], 0.157, 0.163, 0.064, 9);
    b.cone(accent, [0, 0.079, 0], 0.164, 0.166, 0.023, 9);
    if (kind === "guard")
      b.cone(steel, [0, 0.052, 0.008], 0.164, 0.215, 0.048, 9);
    else b.box(steel, [0, 0.005, 0.151], [0.024, 0.123, 0.033]);
    for (const s of sides)
      b.box(
        iron,
        [s * 0.126, -0.037, 0.039],
        [0.032, 0.175, 0.108],
        [0.2, s * 0.229, -s * 0.09],
      );
  }
}

function torso(b, style) {
  const { kind, coat, shadow, accent, heavy, leader, ward } = style;
  b.at(
    zero,
    zero,
    () => {
      b.cone(coat, [0, 0.306, 0], 0.247, 0.18, 0.414, 8);
      b.cone(shadow, [0, 0.491, 0], 0.146, 0.257, 0.106, 8);
      b.cone(iron, [0, -0.096, 0], 0.208, 0.259, 0.251, 8);
      b.cone(coat, [0, -0.021, 0], 0.177, 0.241, 0.329, 8);
      b.cone(accent, [0, -0.166, 0], 0.243, 0.244, 0.033, 8);
      b.cone(belt, [0, 0.109, 0], 0.209, 0.215, 0.085, 8);
      b.cone(heavy ? steel : shadow, [0, 0.569, 0], 0.135, 0.239, 0.106, 8);
      b.cone(accent, [0, 0.521, 0], 0.236, 0.247, 0.027, 8);
    },
    [heavy ? 1.1 : 1, 1, 0.735],
  );
  b.box(brass, [0, 0.117, 0.167], [0.091, 0.073, 0.035]);
  b.box(belt, [0, 0.117, 0.189], [0.054, 0.04, 0.012]);
  b.box(
    chestnut,
    [0.197, 0.096, 0.022],
    [0.111, 0.142, 0.134],
    [0, 0.12, 0.056],
  );
  b.box(belt, [0.201, 0.128, 0.029], [0.115, 0.052, 0.144]);
  b.box(brass, [0.21, 0.109, 0.106], [0.027, 0.024, 0.013]);
  b.rod(belt, [-0.212, 0.48, 0.095], [0.134, 0.148, 0.134], [0.056, 0.041]);
  b.rod(belt, [-0.212, 0.48, -0.094], [0.128, 0.143, -0.134], [0.051, 0.039]);
  b.gem(brass, [-0.129, 0.411, 0.147], [0.038, 0.039, 0.021]);
  b.face(coat, [
    [-0.147, 0.486, 0.162],
    [-0.098, 0.173, 0.143],
    [0.115, 0.173, 0.145],
    [0.151, 0.486, 0.165],
  ]);
  insignia(b, ward, 0, 0.345, 0.183, 1.02);
  if (heavy || ward) {
    // Two folds and a split hem give the mantle a readable silhouette.
    for (const s of sides) {
      const edge = [
        [s * 0.206, 0.531, -0.09],
        [s * 0.286, 0.183, -0.26],
        [s * 0.345, leader ? -0.45 : -0.207, -0.353],
      ];
      const fold = [
        [0, 0.557, -0.11],
        [0, 0.181, -0.201],
        [s * 0.013, leader ? -0.39 : -0.162, -0.329],
      ];
      b.face(shadow, [edge[0], edge[1], fold[1], fold[0]]);
      b.face(coat, [edge[1], edge[2], fold[2], fold[1]]);
      if (leader) b.rod(brass, edge[2], fold[2], 0.019);
    }
  }
  if (kind === "hunter" || ward) {
    b.rod(
      chestnut,
      [-0.136, 0.073, -0.204],
      [0.229, 0.574, -0.206],
      0.096,
      0.116,
      7,
    );
    b.rod(
      brass,
      [0.215, 0.56, -0.206],
      [0.238, 0.591, -0.206],
      0.122,
      0.122,
      7,
    );
    for (let i = 0; i < 3; i++) {
      const p = [0.208, 0.53, -0.258 + i * 0.055],
        q = [0.34 + 0.036 * i, 0.726 - 0.025 * i, -0.247 + i * 0.05];
      b.rod(0xaa783c, p, q, 0.012, 0.011, 4);
      b.rod(linen, mix(p, q, 0.61), q, 0.022, 0.026, 4);
    }
  }
}

function shoulder(b, style) {
  b.cone(style.shadow, [0, -0.148, 0], 0.102, 0.083, 0.262, 7);
  b.gem(
    style.heavy ? steel : style.coat,
    [0, -0.035, 0.002],
    [0.144, 0.131, 0.156],
  );
  b.cone(
    style.heavy ? iron : style.coat,
    [0, -0.115, 0],
    0.123,
    0.134,
    0.085,
    7,
  );
  b.cone(style.accent, [0, -0.15, 0], 0.135, 0.135, 0.024, 7);
  b.cone(iron, [0, -0.281, 0], 0.085, 0.079, 0.076, 7);
}

function elbow(b, style) {
  b.gem(iron, [0, 0, 0], [0.089, 0.097, 0.096]);
  b.cone(
    style.heavy ? steel : chestnut,
    [0, -0.147, 0],
    0.083,
    0.066,
    0.256,
    7,
  );
  for (const y of [-0.061, -0.233])
    b.cone(style.heavy ? brass : belt, [0, y, 0], 0.085, 0.081, 0.039, 7);
  b.gem(belt, [0, -0.31, 0.022], [0.092, 0.116, 0.084]);
  b.gem(hide, [0, -0.281, 0.077], [0.069, 0.058, 0.046]);
}

function leg(b, style, lower) {
  if (lower) {
    b.gem(style.heavy ? shine : belt, [0, 0, 0.023], [0.112, 0.111, 0.126]);
    b.cone(style.heavy ? steel : belt, [0, -0.186, 0], 0.101, 0.083, 0.356, 7);
    b.cone(
      style.heavy ? iron : chestnut,
      [0, -0.108, 0],
      0.116,
      0.112,
      0.073,
      7,
    );
    b.cone(ink, [0, -0.37, 0], 0.091, 0.106, 0.101, 7);
    b.gem(belt, [0, -0.413, 0.048], [0.121, 0.103, 0.189], [0.08, 0, 0]);
    b.box(ink, [0, -0.472, 0.058], [0.181, 0.047, 0.269]);
    if (style.heavy) b.gem(steel, [0, -0.422, 0.147], [0.123, 0.078, 0.109]);
  } else {
    b.cone(
      style.heavy ? iron : 0x463d39,
      [0, -0.188, 0],
      0.111,
      0.087,
      0.393,
      7,
    );
    b.cone(style.heavy ? steel : belt, [0, -0.307, 0], 0.102, 0.099, 0.072, 7);
  }
}

function blade(b, style) {
  const len = style.leader ? 0.904 : 0.654;
  b.box(belt, [0, -0.004, 0], [0.041, 0.053, 0.328]);
  b.gem(brass, [0, 0, -0.171], [0.051, 0.061, 0.054]);
  b.box(brass, [0, 0.012, 0.162], [0.261, 0.054, 0.049]);
  b.face(shine, [
    [-0.052, 0, 0.171],
    [0, 0.021, 0.171],
    [0, 0, 0.177 + len],
    [-0.038, 0, len + 0.034],
  ]);
  b.face(steel, [
    [0.052, 0, 0.171],
    [0, 0.021, 0.171],
    [0, 0, 0.177 + len],
    [0.038, 0, len + 0.034],
  ]);
}
function shield(b, style) {
  b.at(
    [0.026, 0.042, 0.143],
    [0.122, 0.37, -0.091],
    () => {
      const shape = [
        [-0.237, 0.286, 0],
        [-0.218, -0.074, 0],
        [0, -0.341, 0.047],
        [0.218, -0.074, 0],
        [0.237, 0.286, 0],
        [0, 0.335, 0.04],
      ];
      b.face(iron, shape);
      b.face(
        style.coat,
        shape.map((v) => [v[0] * 0.899, v[1] * 0.91, v[2] + 0.01]),
      );
      for (let i = 0; i < 6; i++)
        b.rod(style.accent, shape[i], shape[(i + 1) % 6], 0.018, 0.018, 5);
      insignia(b, false, 0, 0.036, 0.064, 1.46);
    },
    style.heavy ? [1.35, 1.19, 1.13] : [1, 1, 1],
  );
}
function arch(b) {
  for (const s of sides) {
    const p = [0, 0.39 * s, 0.028],
      q = [0, 0.671 * s, -0.127];
    b.rod(chestnut, zero, p, 0.031, 0.027, 6);
    b.rod(hide, p, q, 0.026, 0.013, 6);
    b.rod(linen, q, [0, 0, -0.23], 0.005, 0.005, 3);
  }
  b.rod(brass, [0, -0.087, 0], [0, 0.087, 0], 0.047);
}
function bucket(b) {
  b.cone(chestnut, [0, -0.255, 0], 0.16, 0.119, 0.265, 8);
  b.cone(0x57a5c8, [0, -0.112, 0], 0.15, 0.15, 0.028, 8);
  b.cone(iron, [0, -0.147, 0], 0.17, 0.166, 0.045, 8);
  for (const d of sides) b.rod(iron, [0, 0, 0], [0.146 * d, -0.132, 0], 0.014);
}
function brand(b) {
  b.rod(chestnut, [0, 0, -0.182], [0, 0, 0.484], 0.034);
  b.rod(iron, [0, 0, 0.409], [0, 0, 0.514], 0.063, 0.093, 7);
}

function uniform(kind) {
  const ward = kind === "guard",
    leader = kind === "chief";
  const heavy = leader || kind === "brute",
    archer = ward || kind === "hunter";
  const style = {
    kind,
    ward,
    heavy,
    leader,
    coat: ward
      ? 0x13718a
      : leader
        ? 0x9d1c20
        : kind === "hunter"
          ? 0x922c2b
          : 0xbe3327,
    shadow: ward ? 0x153748 : 0x661c1f,
    accent: ward || leader ? brass : heavy ? shine : 0xe3b78b,
  };
  const b = new Batch(),
    bones = [],
    indices = [],
    weights = [];
  function add(name, parent, pos, fn) {
    const start = b.data[0].p.length / 3;
    const index = bones.length;
    bones.push({ name, parent, pos });
    b.at(pos, zero, () => fn(b, style));
    for (let j = start; j < b.data[0].p.length / 3; j++) {
      indices.push(index, 0, 0, 0);
      weights.push(1, 0, 0, 0);
    }
  }
  add("hips", null, [0, 0.889, 0], () => {});
  add("body", "hips", [0, 0.889, 0], torso);
  add("head", "body", [0, 1.68, 0.009], head);
  for (const d of sides) {
    const x = (heavy ? 0.298 : 0.264) * d;
    add("arm" + d, "body", [x, 1.379, 0], shoulder);
    add("elbow" + d, "arm" + d, [x, 1.076, 0], elbow);
    add("thigh" + d, "hips", [0.108 * d, 0.889, 0], leg);
    add("knee" + d, "thigh" + d, [0.108 * d, 0.496, 0], (b, s) =>
      leg(b, s, true),
    );
    const hand = [x, 0.767, 0.033];
    if (d > 0) {
      if (archer) add("arch", "elbow1", hand, arch);
      else if (kind !== "torch") add("shield", "elbow1", hand, shield);
    } else {
      if (kind === "torch") add("brand", "elbow-1", hand, brand);
      else if (kind !== "hunter") add("blade", "elbow-1", hand, blade);
      if (ward) add("bucket", "elbow-1", hand, bucket);
    }
  }
  const mesh = b.build().children[0];
  mesh.geometry.setAttribute(
    "skinIndex",
    new T.Uint16BufferAttribute(indices, 4),
  );
  mesh.geometry.setAttribute(
    "skinWeight",
    new T.Float32BufferAttribute(weights, 4),
  );
  const flame = new Batch();
  if (kind === "torch") {
    flame.gem(
      0xff762a,
      [0, 0.082, 0.593],
      [0.131, 0.217, 0.123],
      [0.451, 0, 0],
      true,
    );
    flame.gem(
      0xffdd59,
      [0.008, 0.066, 0.653],
      [0.085, 0.165, 0.097],
      [0.521, 0, 0],
      true,
    );
  }
  return { mesh, bones, flame: flame.build(), style };
}

export function makeActor(kind) {
  if (!uniforms.has(kind)) uniforms.set(kind, uniform(kind));
  const { mesh, bones, flame, style } = uniforms.get(kind);
  const root = new T.Group(),
    rig = {};
  const actor = new T.SkinnedMesh(mesh.geometry, mesh.material);
  const joints = [];
  for (const { name, parent, pos } of bones) {
    const bone = new T.Bone();
    bone.name = name;
    rig[name] = bone;
    bone.position.set(...pos);
    if (parent) {
      bone.position.sub(rig[parent].getWorldPosition(new T.Vector3()));
      rig[parent].add(bone);
    } else actor.add(bone);
    joints.push(bone);
  }
  actor.bind(new T.Skeleton(joints));
  actor.castShadow = actor.receiveShadow = true;
  // A single conservative bound accommodates any arm and leg pose.
  actor.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0.1), 1.88);
  actor.name = kind;
  root.add(actor);
  if (kind === "torch") {
    rig.flame = flame.clone();
    rig.brand.add(rig.flame);
  }
  const scale = style.leader ? 1.14 : style.heavy ? 1.153 : 1;
  actor.scale.set(scale * (style.heavy ? 1.09 : 1), scale, scale);
  rigs.set(root, { rig, style, actor });
  root.name = kind;
  animateActor(root, 0, false, "idle", 0);
  return root;
}

const swing = (x) => Math.sin(Math.min(1, Math.max(0, x)) * Math.PI);
export function animateActor(root, time, moving, action = "idle", phase = 0) {
  const { rig: r, style: s } = rigs.get(root);
  const gait = time * (s.heavy ? 7.45 : 9.87);
  const stride = moving ? Math.sin(gait) : 0;
  const breath = Math.sin(time * 2.44);
  const attack = action === "melee" ? swing(phase) : 0;
  const shot = action === "shoot" ? Math.min(1, phase * 6, (1 - phase) * 4) : 0;
  const pour = action === "douse" ? swing(phase) : 0;
  r.hips.position.y =
    0.889 + (moving ? -0.025 + 0.041 * Math.abs(Math.cos(gait)) : 0);
  r.hips.rotation.y = -0.091 * stride;
  r.body.rotation.set(
    (moving ? 0.103 : 0.007 * breath) + attack * 0.15 + pour * 0.31,
    stride * 0.181 + attack * 0.35 - shot * 0.422,
    0.031 * stride,
  );
  r.head.rotation.set(
    0.036 * breath - (moving ? 0.077 : 0),
    -0.119 * stride - attack * 0.31 + shot * 0.371,
    0.026 * breath,
  );
  for (const d of sides) {
    const forward = stride * d;
    const bend = moving ? Math.max(0, d * Math.cos(gait)) : 0;
    r["thigh" + d].rotation.set(
      -0.066 - 0.548 * forward - 0.392 * bend,
      0,
      0.019 * d,
    );
    r["knee" + d].rotation.x = 0.108 + 0.82 * bend;
    r["arm" + d].rotation.set(
      0.466 * forward - 0.146 + breath * 0.027,
      0,
      0.144 * d,
    );
    r["elbow" + d].rotation.x = -0.419 - 0.167 * Math.abs(stride);
  }
  if (r.blade || r.brand) {
    r["arm-1"].rotation.x -= attack * 0.854 + pour * 0.93;
    r["arm-1"].rotation.z += attack * 0.08;
    r["elbow-1"].rotation.x -= attack * 0.153 + pour * 0.341;
  }
  if (r.blade) {
    r.blade.scale.setScalar(s.ward && action !== "melee" ? 0.0001 : 1);
    r.blade.rotation.set(-0.083 + 1.77 * attack, -0.123, 0.02);
  }
  if (r.shield) {
    r.arm1.rotation.x = -0.37 + 0.074 * stride;
    r.elbow1.rotation.x = -0.911;
    r.shield.rotation.x = 1.229;
  }
  if (r.brand) {
    r["arm-1"].rotation.x = -0.696 + stride * 0.076 - attack * 0.687;
    r["elbow-1"].rotation.x = -0.86;
    r.brand.rotation.x = 0.104 + attack * 1.639;
    r.flame.rotation.z = 0.21 * Math.sin(13 * time);
    r.flame.scale.y = 0.94 + 0.237 * Math.sin(16.51 * time);
  }
  if (r.arch) {
    r.arch.rotation.x = -(r.arm1.rotation.x + r.elbow1.rotation.x);
    r.arch.rotation.z = -0.665 + shot * 0.521;
    r.arch.scale.setScalar(
      action === "douse" || action === "melee" ? 0.0001 : 1,
    );
    if (shot) {
      r.arm1.rotation.x = -1.386 * shot;
      r.arm1.rotation.z = 0.219;
      r.elbow1.rotation.x = -0.225;
      r.arch.rotation.x = 1.61;
      r["arm-1"].rotation.x = -0.571 * shot;
      r["arm-1"].rotation.z = -0.314;
      r["elbow-1"].rotation.x = -1.85 * shot;
      r["elbow-1"].rotation.z = 0.38 * shot;
    } else r["elbow-1"].rotation.z = 0;
  }
  if (r.bucket) {
    r.bucket.scale.setScalar(action === "douse" ? 1 : 0.0001);
    r.bucket.rotation.x = 0.61 + 2.77 * pour;
  }
}
