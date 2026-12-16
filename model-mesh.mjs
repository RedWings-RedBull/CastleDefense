// Small geometry vocabulary for the town, its inhabitants, and the view model.
// Each batch is baked once. Its instances share vertex buffers and materials.
import * as T from "./vendor/three.module.js";

const shapes = new Map(),
  colors = new Map();
const point = new T.Vector3(),
  up = new T.Vector3(0, 1, 0);
const standard = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
const luminous = new T.MeshBasicMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  toneMapped: false,
});
const prop = standard.clone();
const propLight = luminous.clone();
// Reserve the front few percent of clip space for the hands. The fingers still
// depth-test against one another when the player stands beside a wall.
for (const m of [prop, propLight]) {
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\ngl_Position.z = mix(-gl_Position.w, gl_Position.z, 0.02);",
    );
  };
}

function color(hex) {
  if (!colors.has(hex)) colors.set(hex, new T.Color(hex));
  return colors.get(hex);
}
function primitive(id, factory) {
  if (!shapes.has(id)) {
    let geo = factory();
    if (geo.index) geo = geo.toNonIndexed();
    shapes.set(id, geo.getAttribute("position"));
  }
  return shapes.get(id);
}
function rotation(r) {
  return new T.Quaternion().setFromEuler(new T.Euler(...r));
}
export const add = (a, b) => a.map((x, i) => x + b[i]);
export const mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
export const sides = [-1, 1];
export const PI = Math.PI;

// Retain sharp edges at seams but blend adjoining facets on curved surfaces
// near the camera. Compute this once, before cloning the first-person models.
function softenCurves(geometry) {
  const { position, normal } = geometry.attributes;
  const corners = new Map();
  for (let i = 0; i < position.count; i++) {
    const key = point.fromBufferAttribute(position, i).toArray()
      .map((c) => Math.round(c * 1e5)).join(",");
    if (!corners.has(key)) corners.set(key, []);
    corners.get(key).push([i, new T.Vector3().fromBufferAttribute(normal, i)]);
  }
  for (const cluster of corners.values()) {
    for (const [i, n] of cluster) {
      point.set(0, 0, 0);
      for (const [, face] of cluster) {
        const dot = face.dot(n);
        if (dot > 0.49) point.addScaledVector(face, Math.min(1, (dot - 0.49) * 5));
      }
      point.normalize();
      normal.setXYZ(i, point.x, point.y, point.z);
    }
  }
}

export class Batch {
  constructor(detailed = false) {
    this.detailed = detailed;
    this.transform = new T.Matrix4();
    this.data = [
      { p: [], c: [] },
      { p: [], c: [] },
    ];
  }
  at(origin, angles, fn, scale = [1, 1, 1]) {
    const last = this.transform;
    this.transform = last
      .clone()
      .multiply(
        new T.Matrix4().compose(
          new T.Vector3(...origin),
          rotation(angles),
          new T.Vector3(...scale),
        ),
      );
    fn();
    this.transform = last;
  }
  append(attr, hex, origin, scale, rot, lit) {
    const target = this.data[lit ? 1 : 0];
    const m = this.transform
      .clone()
      .multiply(
        new T.Matrix4().compose(
          new T.Vector3(...origin),
          Array.isArray(rot) ? rotation(rot) : rot,
          new T.Vector3(...scale),
        ),
      );
    const c = color(hex);
    for (let i = 0; i < attr.count; i++) {
      point.fromBufferAttribute(attr, i).applyMatrix4(m);
      target.p.push(point.x, point.y, point.z);
      target.c.push(c.r, c.g, c.b);
    }
  }
  box(hex, xyz, size, rot = [0, 0, 0], lit = false) {
    this.append(
      primitive("box", () => new T.BoxGeometry()),
      hex,
      xyz,
      size,
      rot,
      lit,
    );
  }
  gem(hex, xyz, size, rot = [0, 0, 0], lit = false) {
    this.append(
      this.detailed
        ? primitive("rounded", () => new T.IcosahedronGeometry(1, 2))
        : primitive("gem", () => new T.DodecahedronGeometry(1)),
      hex,
      xyz,
      size,
      rot,
      lit,
    );
  }
  cone(hex, xyz, top, bottom, h, n = 8, rot = [0, 0, 0], lit = false) {
    if (this.detailed && n > 5) n *= 2;
    const r = Math.max(top, bottom, 0.000001);
    const a = Math.round((top / r) * 100),
      b = Math.round((bottom / r) * 100);
    const attr = primitive(
      "ring" + [a, b, n],
      () => new T.CylinderGeometry(a / 100, b / 100, 1, n),
    );
    this.append(attr, hex, xyz, [r, h, r], rot, lit);
  }
  rod(hex, p, q, start, end = start, n = 7, lit = false) {
    const dir = new T.Vector3(...q).sub(new T.Vector3(...p));
    const len = dir.length();
    if (len < 0.00001) return;
    const r = new T.Quaternion().setFromUnitVectors(up, dir.normalize());
    if (Array.isArray(start))
      this.box(hex, mix(p, q, 0.5), [start[0], len, start[1]], r, lit);
    else this.cone(hex, mix(p, q, 0.5), end, start, len, n, r, lit);
  }
  face(hex, pts, lit = false) {
    const d = this.data[lit ? 1 : 0],
      c = color(hex);
    for (let i = 2; i < pts.length; i++) {
      for (const p of [pts[0], pts[i - 1], pts[i]]) {
        point.set(...p).applyMatrix4(this.transform);
        d.p.push(point.x, point.y, point.z);
        d.c.push(c.r, c.g, c.b);
      }
    }
  }
  build(viewModel = false) {
    const root = new T.Group();
    this.data.forEach(({ p, c }, i) => {
      if (!p.length) return;
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      geometry.setAttribute("color", new T.Float32BufferAttribute(c, 3));
      geometry.computeVertexNormals();
      if (this.detailed && !i) softenCurves(geometry);
      geometry.computeBoundingSphere();
      const material = i
        ? viewModel
          ? propLight
          : luminous
        : viewModel
          ? prop
          : standard;
      const mesh = new T.Mesh(geometry, material);
      mesh.receiveShadow = mesh.castShadow = !viewModel && !i;
      if (viewModel) {
        mesh.frustumCulled = false;
        mesh.renderOrder = 1000 + i;
      }
      root.add(mesh);
    });
    return root;
  }
}
