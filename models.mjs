import * as T from "./vendor/three.module.js";
import { Batch, sides, mix, PI, add } from "./model-mesh.mjs";
export { makeBuilding, buildingHeight } from "./model-village.mjs";
export { makeActor, animateActor } from "./model-company.mjs";

const chestnut = 0x8c4a29,
  walnut = 0x572e21,
  sap = 0xd69956,
  oak = 0xad6537;
const gilding = 0xefbe64,
  brass = 0xc58942,
  bronze = 0x8d562e;
const steel = 0x7f969f,
  silver = 0xd8dcce,
  slate = 0x3f505b;
const leather = 0x623626,
  dark = 0x30252a,
  seam = 0x311d1b;
const lake = 0x1c5060,
  blue = 0x277482,
  cream = 0xe7cec0;
const bowParts = new WeakMap();
const tips = [];
const up = new T.Vector3(0, 1, 0);

function bracer(b, base, elbow) {
  const p = (t) => mix(base, elbow, t);
  const axis = new T.Vector3(...elbow).sub(new T.Vector3(...base)).normalize();
  const outward = new T.Vector3(0, 0, 1).projectOnPlane(axis).normalize();
  const tangent = new T.Vector3().crossVectors(axis, outward);
  const surface = (t, x, r) =>
    new T.Vector3(...p(t))
      .addScaledVector(outward, r)
      .addScaledVector(tangent, x)
      .toArray();
  b.rod(dark, base, elbow, 0.069, 0.088, 9);
  b.rod(lake, p(0.69), p(1.44), 0.112, 0.144, 10);
  for (let i = 0; i < 4; i++) {
    const t = 0.82 + i * 0.092;
    b.rod(
      i % 2 === 0 ? blue : lake,
      p(t),
      p(t + 0.088),
      0.122 + 0.009 * i,
      0.116 + 0.008 * i,
      10,
    );
  }
  b.rod(leather, p(0.066), p(0.818), 0.08, 0.116, 10);
  for (const t of [0.081, 0.266, 0.665, 0.761]) {
    const r = 0.086 + t * 0.048;
    b.rod(
      t === 0.081 || t === 0.761 ? brass : seam,
      p(t),
      p(t + 0.039),
      r,
      r + 0.001,
      10,
    );
    b.rod(
      t === 0.081 || t === 0.761 ? gilding : bronze,
      p(t),
      p(t + 0.01),
      r + 0.002,
      r + 0.003,
      10,
    );
  }
  const plate = [
    [0.108, 0],
    [0.209, -0.046],
    [0.648, -0.065],
    [0.83, 0],
    [0.648, 0.065],
    [0.209, 0.046],
  ];
  for (const s of sides) {
    b.face(s === 1 ? slate : 0x53636b, [
      surface(0.106, 0, 0.092),
      surface(0.209, s * 0.046, 0.088),
      surface(0.648, s * 0.065, 0.099),
      surface(0.83, 0, 0.134),
      surface(0.49, 0, 0.124),
    ]);
  }
  for (let i = 0; i < 6; i++) {
    const [a, x] = plate[i],
      [c, y] = plate[(i + 1) % 6];
    const pa = surface(a, x, 0.091 + a * 0.054 - Math.abs(x) * 0.34);
    const pb = surface(c, y, 0.091 + c * 0.054 - Math.abs(y) * 0.34);
    b.rod(brass, pa, pb, 0.005, 0.005, 5);
    b.gem(gilding, pa, [0.009, 0.009, 0.009]);
  }
  for (const s of sides) {
    b.face(gilding, [
      surface(0.684, 0, 0.135),
      surface(0.423, s * 0.044, 0.118),
      surface(0.539, 0, 0.129),
    ]);
    b.face(brass, [
      surface(0.531, 0, 0.129),
      surface(0.389, s * 0.018, 0.122),
      surface(0.249, 0, 0.114),
    ]);
  }
  b.face(blue, [
    surface(0.49, 0, 0.131),
    surface(0.389, -0.01, 0.126),
    surface(0.276, 0, 0.116),
    surface(0.389, 0.01, 0.126),
  ]);
}

function grip(b) {
  bracer(b, [0.079, -0.021, 0.047], [0.492, -0.127, 0.458]);
  b.gem(dark, [0.052, -0.009, 0.006], [0.08, 0.086, 0.076], [0, 0.12, -0.15]);
  b.gem(
    leather,
    [0.083, -0.006, 0.026],
    [0.061, 0.078, 0.057],
    [0, -0.146, -0.169],
  );
  for (let i = 0; i < 4; i++) {
    const y = 0.032 - i * 0.032,
      z = 0.029 - 0.0014 * i;
    const knuckle = [-0.029 + 0.001 * i, y, z];
    const mid = [-0.051 + 0.001 * i, y - 0.003, 0.002];
    const tail = [-0.019, y - 0.003, -0.035];
    b.rod(dark, [0.017, y, 0.031], knuckle, 0.019, 0.019, 8);
    b.rod(chestnut, knuckle, mid, 0.018, 0.018, 8);
    b.rod(leather, mid, tail, 0.018, 0.016, 8);
    b.gem(leather, mid, [0.02, 0.019, 0.021]);
    b.gem(oak, knuckle, [0.018, 0.017, 0.019]);
    b.rod(
      i === 0 ? brass : bronze,
      [-0.009, y - 0.003, z + 0.004],
      [-0.021, y - 0.004, z + 0.003],
      0.02,
      0.02,
      8,
    );
  }
  b.gem(
    leather,
    [0.024, -0.017, 0.049],
    [0.042, 0.046, 0.034],
    [0.3, 0.03, 0.127],
  );
  b.rod(
    leather,
    [0.041, -0.015, 0.046],
    [0.021, 0.027, 0.058],
    0.035,
    0.026,
    8,
  );
  b.gem(chestnut, [0.019, 0.028, 0.058], [0.031, 0.027, 0.025]);
  b.rod(
    chestnut,
    [0.02, 0.033, 0.058],
    [-0.022, 0.046, 0.045],
    0.026,
    0.022,
    8,
  );
  b.gem(leather, [-0.021, 0.044, 0.046], [0.024, 0.024, 0.022]);
  b.rod(bronze, [0.004, 0.039, 0.054], [-0.004, 0.041, 0.051], 0.027, 0.026, 8);
}

function longbow() {
  const b = new Batch(true);
  grip(b);
  b.rod(walnut, [0, -0.12, 0], [0, 0.11, 0], 0.027, 0.027, 9);
  for (const d of sides) {
    // A pair of bevelled ribbons run the length of the carved stave.
    const path = [
      [0.087, 0, 0.031, 0.043],
      [0.124, -0.012, 0.034, 0.048],
      [0.174, -0.035, 0.035, 0.042],
      [0.23, -0.044, 0.03, 0.038],
      [0.305, -0.04, 0.027, 0.035],
      [0.392, -0.018, 0.023, 0.03],
      [0.468, 0.011, 0.021, 0.027],
      [0.532, 0.047, 0.019, 0.023],
      [0.588, 0.097, 0.017, 0.019],
      [0.636, 0.146, 0.014, 0.018],
      [0.663, 0.161, 0.013, 0.016],
      [0.699, 0.164, 0.006, 0.011],
    ];
    const ring = path.map(([y, z, w, k]) => [
      [-w * 0.71, y * d, z + k * 0.88],
      [w * 0.54, y * d, z + k],
      [w, y * d, z + k * 0.57],
      [w, y * d, z - k * 0.64],
      [w * 0.48, y * d, z - k],
      [-w * 0.63, y * d, z - k],
      [-w, y * d, z - k * 0.43],
      [-w, y * d, z + k * 0.54],
    ]);
    for (let i = 0; i < ring.length - 1; i++) {
      const a = ring[i],
        c = ring[i + 1];
      for (let j = 0; j < 8; j++) {
        const k = (j + 1) % 8;
        b.face([walnut, oak, chestnut, walnut, sap, brass, chestnut, oak][j], [
          a[j],
          a[k],
          c[k],
          c[j],
        ]);
      }
      for (const j of [0, 1]) {
        const u = j === 0 ? 0.067 : 0.921;
        const off = [0, 0, 0.0008];
        const p = (ring) => add(mix(ring[0], ring[1], u), off);
        b.rod(brass, p(a), p(c), 0.0019, 0.00175, 5);
      }
    }
    for (const i of [0, 1, 2, 4, 7, 9, 10]) {
      const [y, z, w, k] = path[i];
      const height = [1, 4, 7].includes(i) ? 0.031 : 0.011;
      b.gem(
        i === 4 ? bronze : brass,
        [0, y * d, z],
        [1.42 * w, height, 1.28 * k],
      );
      b.gem(gilding, [0, y * d, z], [1.43 * w, 0.005, 1.34 * k]);
    }
    for (let i = 0; i < 7; i++) {
      const y = 0.314 + 0.0068 * i;
      b.box(
        i % 3 === 0 ? leather : dark,
        [0, y * d, -0.038 + 0.00166 * i],
        [0.056, 0.006, 0.077],
        [d * 0.22, 0, 0.06 * d],
      );
    }
    b.rod(
      gilding,
      [0, 0.188 * d, 0.006],
      [0, 0.279 * d, -0.003],
      0.002,
      0.0015,
      5,
    );
    b.face(gilding, [
      [0, d * 0.184, 0.008],
      [-0.015, d * 0.226, -0.003],
      [0, d * 0.287, -0.002],
      [0.015, d * 0.226, -0.003],
    ]);
    b.face(blue, [
      [0, d * 0.199, 0.008],
      [-0.007, d * 0.226, 0.002],
      [0, d * 0.258, 0.001],
      [0.007, d * 0.226, 0.002],
    ]);
    b.gem(blue, [0, 0.114 * d, 0.043], [0.012, 0.018, 0.011]);
    tips.push(new T.Vector3(0, 0.659 * d, 0.169));
  }
  return b.build(true);
}

function quarrel() {
  const b = new Batch(true);
  b.rod(sap, [0, 0, 0], [0, 0, -0.753], 0.0093, 0.0081, 9);
  b.rod(chestnut, [0, 0, -0.641], [0, 0, -0.736], 0.0095, 0.011, 9);
  for (const t of [0.641, 0.649, 0.657, 0.709, 0.719]) {
    b.rod(brass, [0, 0, -t], [0, 0, -t - 0.004], 0.011, 0.011, 9);
  }
  const tip = [0, 0, -0.873];
  for (let i = 0; i < 4; i++) {
    b.at([0, 0, 0], [0, 0, (i * PI) / 2], () => {
      b.face(i % 2 ? slate : silver, [
        [0, 0.032, -0.718],
        [0.032, 0, -0.718],
        tip,
      ]);
      b.face(steel, [[0, 0.032, -0.718], [0, 0.008, -0.791], tip]);
    });
  }
  for (let i = 0; i < 3; i++) {
    b.at([0, 0, 0], [0, 0, (i * PI * 2) / 3 + 0.374], () => {
      b.face(i === 1 ? blue : cream, [
        [0, 0.007, -0.037],
        [0, 0.029, -0.024],
        [0, 0.026, -0.111],
        [0, 0.005, -0.158],
      ]);
      for (let k = 0; k < 5; k++)
        b.rod(
          i === 1 ? lake : 0xb69b78,
          [0, 0.008, -0.063 - k * 0.014],
          [0, 0.027, -0.04 - k * 0.014],
          0.00071,
          0.00051,
          3,
        );
    });
  }
  return b.build(true);
}

let template;
export function makeBow() {
  if (!template) {
    const cord = new Batch();
    cord.rod(cream, [0, -0.5, 0], [0, 0.5, 0], 0.00135, 0.00135, 5);
    template = { bow: longbow(), shot: quarrel(), cord: cord.build(true) };
  }
  const group = new T.Group();
  const arm = template.bow.clone(),
    shot = template.shot.clone();
  const cords = [template.cord.clone(), template.cord.clone()];
  group.add(arm, shot, ...cords);
  bowParts.set(group, { shot, cords });
  group.name = "Warden";
  animateBow(group, 0, 0, 0, 0);
  return group;
}
const nock = new T.Vector3(),
  delta = new T.Vector3();
export function animateBow(group, time, draw = 0, reload = 0, walk = 0) {
  const { shot, cords } = bowParts.get(group);
  const sway =
    0.008 * Math.sin(time * 1.65) + 0.026 * walk * Math.cos(time * 5.5);
  const dip = Math.sin(reload * PI),
    recover = Math.max(0, (reload - 0.81) / 0.19);
  const hold = draw * (2 - draw),
    raise = Math.max(0, Math.min(1, (reload - 0.09) * 2.43));
  const x = 0.207 - 0.106 * hold + 0.072 * dip;
  const y = -0.181 + 0.047 * hold - 0.17 * dip + 0.031 * recover;
  group.position.set(
    x + 0.58 * sway,
    y + 0.005 * Math.sin(time * 2.1) + 0.014 * walk * Math.cos(time * 11),
    -0.79 - 0.027 * hold + 0.078 * dip,
  );
  group.rotation.set(
    0.039 * recover - 0.14 * dip,
    0.014 - 0.014 * hold,
    -0.561 + 0.233 * hold - 0.46 * dip + sway,
  );
  nock.set(
    -0.054,
    0.083,
    0.445 + 0.321 * draw + 0.061 * recover * Math.sin(16 * recover),
  );
  for (let i = 0; i < 2; i++) {
    const cord = cords[i],
      tip = tips[i];
    delta.subVectors(tip, nock);
    cord.scale.y = delta.length();
    cord.position.copy(tip).lerp(nock, 0.5);
    cord.quaternion.setFromUnitVectors(up, delta.normalize());
  }
  shot.visible = reload < 0.568;
  shot.position.copy(nock);
  shot.position.y -= 0.318 * raise;
  shot.position.x -= 0.153 * raise;
  shot.rotation.x = 0.28 * raise;
  shot.rotation.y = -0.13 * raise;
}

export function makeSword() {
  const b = new Batch(true);
  b.at([0.238, -0.232, -0.534], [0, 0, 0.12], () => {
    grip(b);
    b.rod(dark, [0, -0.197, 0], [0, 0.114, 0], 0.033, 0.032, 9);
    for (let i = 0; i < 9; i++)
      b.cone(
        i % 4 ? bronze : brass,
        [0, -0.173 + i * 0.035, 0],
        0.036,
        0.036,
        0.009,
        9,
      );
    b.gem(brass, [0, -0.196, 0], [0.055, 0.063, 0.05]);
    b.gem(blue, [0, -0.192, 0.04], [0.024, 0.032, 0.016]);
    for (const d of sides) {
      b.rod(brass, [0, 0.1, 0], [d * 0.178, 0.077, 0], [0.053, 0.046]);
      b.gem(gilding, [d * 0.178, 0.077, 0], [0.033, 0.039, 0.034]);
    }
    b.gem(bronze, [0, 0.106, 0], [0.077, 0.063, 0.071]);
    b.gem(gilding, [0, 0.111, 0.04], [0.054, 0.047, 0.038]);
    b.gem(blue, [0, 0.11, 0.07], [0.023, 0.024, 0.016]);
    b.at([0, 0.131, 0], [-0.608, 0, 0.079], () => {
      for (const d of sides) {
        const tip = [0, 0.931, 0];
        b.face(d > 0 ? steel : silver, [
          [0, 0, 0.015],
          [d * 0.057, 0, 0],
          [d * 0.033, 0.718, 0],
          tip,
        ]);
        b.face(d > 0 ? silver : slate, [
          [0, 0, 0.017],
          [d * 0.012, 0, 0.015],
          [0, 0.694, 0.004],
        ]);
        b.face(silver, [
          [d * 0.048, 0, 0.009],
          [d * 0.057, 0, 0],
          [d * 0.033, 0.718, 0],
          tip,
        ]);
      }
    });
  });
  return b.build(true);
}
