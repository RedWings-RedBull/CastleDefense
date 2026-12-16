import * as T from "./vendor/three.module.js";

const tau = Math.PI * 2;
const random = Math.random;
const jitter = (extent) => (random() * 2 - 1) * extent;
const up = new T.Vector3(0, 1, 0),
  dir = new T.Vector3();
const stamp = new T.Object3D(),
  pigment = new T.Color();
const noForce = { x: 0, y: 0, z: 0 };

// A ragged central stain with smaller, trailing islands. Rotations, different
// aspect ratios and actual droplet landings vary its impression on the road.
function stainGeometry() {
  const positions = [],
    colors = [];
  function vertex(x, z, shade) {
    positions.push(x, 0, z);
    colors.push(shade, shade, shade);
  }
  function island(x, z, r, steps) {
    const phase = random() * tau;
    let priorX = x + r,
      priorZ = z;
    for (let i = 1; i <= steps; i++) {
      const a = (i * tau) / steps;
      const k =
        i === steps
          ? r
          : r * (1 + 0.15 * Math.sin(4 * a + phase) + jitter(0.15));
      const nx = x + k * Math.cos(a),
        nz = z + k * Math.sin(a);
      vertex(x, z, 1);
      vertex(nx, nz, 0.38);
      vertex(priorX, priorZ, 0.38);
      priorX = nx;
      priorZ = nz;
    }
  }
  island(0, 0, 0.81, 28);
  for (let i = 0; i < 11; i++) {
    const a = random() * tau,
      d = 0.76 + random() * 0.65;
    island(Math.sin(a) * d, Math.cos(a) * d, 0.035 + random() * 0.085, 6);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return g;
}

function mistTexture() {
  const size = 64,
    pixels = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = i / 32 - 1,
        y = j / 32 - 1,
        index = (j * size + i) * 4;
      const noise =
        0.87 +
        0.12 * Math.cos(13 * x + Math.sin(14 * y)) +
        0.09 * Math.cos(16 * y + 3 * x);
      const alpha = Math.max(0, 1 - x * x - y * y);
      pixels[index] = pixels[index + 1] = pixels[index + 2] = 255;
      pixels[index + 3] = Math.min(
        255,
        Math.floor(alpha * alpha * noise * 255),
      );
    }
  const texture = new T.DataTexture(pixels, size, size);
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// Fixed budgets keep large formations and burning districts bounded. Expired
// records swap with the last live record, so the visible instances stay dense.
class Batch {
  constructor(scene, name, capacity, geometry, material) {
    this.capacity = capacity;
    this.items = Array.from({ length: capacity }, () => ({}));
    this.count = this.replace = 0;
    const mesh = (this.mesh = new T.InstancedMesh(
      geometry,
      material,
      capacity,
    ));
    mesh.name = "Siege " + name;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setColorAt(0, pigment.set(0xffffff));
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.count = 0;
    scene.add(mesh);
  }
  emit(x, y, z, color, radius, life) {
    const slot =
      this.count < this.capacity
        ? this.count++
        : this.replace++ % this.capacity;
    const p = this.items[slot];
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.color = color;
    p.r = radius;
    p.life = life;
    p.age = 0;
    p.blood = p.bounced = false;
    p.kind = "";
    p.support = null;
    return p;
  }
  remove(i) {
    const dead = this.items[i];
    this.items[i] = this.items[--this.count];
    this.items[this.count] = dead;
    dead.support = null;
  }
  write(index, p) {
    stamp.position.set(p.x, p.y, p.z);
    stamp.updateMatrix();
    this.mesh.setMatrixAt(index, stamp.matrix);
    this.mesh.setColorAt(index, pigment.set(p.color));
  }
  flush() {
    this.mesh.count = this.count;
    this.mesh.visible = !!this.count;
    if (!this.count) return;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
  }
  clear() {
    while (this.count) this.remove(this.count - 1);
    this.replace = 0;
    this.flush();
  }
  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.map?.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}

function onDeck(b, x, z) {
  return (
    Math.abs(b.x - x) < 2 &&
    Math.abs(b.z - z) < 2 &&
    (b.type === "tower" ||
      ((b.type === "wall" || b.type === "gate") &&
        Math.abs(b.rot ? b.x - x : b.z - z) < 0.55))
  );
}

function deckBelow(sim, x, y, z) {
  if (y < 1) return null;
  return sim.buildings.find(
    (b) => b.hp && Math.abs(y - b.height) < 0.15 && onDeck(b, x, z),
  );
}

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.chips = new Batch(
      scene,
      "fragments",
      768,
      new T.IcosahedronGeometry(1, 0),
      new T.MeshBasicMaterial(),
    );
    this.lights = new Batch(
      scene,
      "sparks",
      420,
      new T.OctahedronGeometry(1, 0),
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    this.stains = new Batch(
      scene,
      "splashes",
      256,
      stainGeometry(),
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.93,
        depthWrite: false,
      }),
    );
    this.stains.mesh.renderOrder = 1;
    this.mist = new Batch(
      scene,
      "mist",
      96,
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map: mistTexture(),
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      }),
    );
    this.mist.mesh.renderOrder = 2;
    this.shafts = new Batch(
      scene,
      "fallen arrows",
      84,
      new T.CylinderGeometry(0.014, 0.018, 1, 5),
      new T.MeshLambertMaterial(),
    );
    this.batches = [
      this.chips,
      this.lights,
      this.stains,
      this.mist,
      this.shafts,
    ];
    this.clear();
  }
  clear() {
    for (const batch of this.batches) batch.clear();
    this.camera = null;
  }
  dispose() {
    this.clear();
    for (const batch of this.batches) batch.dispose();
  }

  splash(x, z, support, r, large = false) {
    const p = this.stains.emit(
      x,
      (support?.height ?? 0) + 0.018 + random() * 0.003,
      z,
      large ? 0x8d0d12 : 0xa01817,
      r,
      large ? 40 : 14 + random() * 8,
    );
    p.blood = true;
    p.turn = random() * tau;
    p.aspect = 0.57 + random() * 0.38;
    p.support = support;
    p.growth = large ? 1.4 : 0.08;
  }

  puff(x, y, z, r, color, life, blood = false) {
    const p = this.mist.emit(x, y, z, color, r, life);
    p.turn = random() * tau;
    p.vx = jitter(0.7) + 0.28;
    p.vy = 0.3 + random() * 0.95;
    p.vz = jitter(0.5);
    p.blood = blood;
    return p;
  }

  glints(x, y, z, count, force = noForce) {
    for (let i = 0; i < count; i++) {
      const p = this.lights.emit(
        x,
        y,
        z,
        i % 3 ? 0xffaa45 : 0xffefbf,
        0.012 + random() * 0.021,
        0.13 + random() * 0.27,
      );
      p.vx = jitter(4) - force.x * 1.7;
      p.vy = jitter(3) + 1.5;
      p.vz = jitter(4) - force.z * 1.7;
    }
  }

  blaze(x, y, z) {
    const p = this.lights.emit(
      x + jitter(1),
      y,
      z + jitter(1),
      random() > 0.6 ? 0xffb93c : 0xff561d,
      0.016 + random() * 0.026,
      0.65 + random() * 1.5,
    );
    p.kind = "ember";
    p.vx = 0.63 + jitter(0.7);
    p.vy = 1.2 + random() * 2.8;
    p.vz = jitter(0.6);
  }

  strike(e, sim, gore) {
    const { x, y, z, impact: f, fatal } = e;
    const self = e.surface === "player";
    if (!self) this.glints(x - f.x * 0.26, y, z - f.z * 0.26, fatal ? 9 : 6, f);
    if (!gore) {
      if (!self) this.puff(x, y, z, 0.8, 0xd2ad82, 0.25);
      return;
    }
    const support = deckBelow(sim, x, e.base, z);
    const count = self ? 7 : fatal ? 29 : 16;
    const r = self ? 0.48 : fatal ? 1.28 : 0.84;
    const px = x - f.x * (self ? 0.48 : 0.18),
      pz = z - f.z * (self ? 0.48 : 0.18);
    if (!self) {
      const cloud = this.puff(px, y, pz, r * 1.25, 0xa30e19, 0.34, true);
      cloud.vx += f.x;
      cloud.vz += f.z;
    }
    for (let i = 0; i < count; i++) {
      const speed = i % 4 ? random() * 3.6 : -random() * 2.15;
      const p = this.chips.emit(
        px + jitter(0.12),
        y + jitter(0.09),
        pz + jitter(0.12),
        i % 3 === 0 ? 0x81101a : i % 3 === 1 ? 0xb7191b : 0xeb3826,
        r * (0.018 + random() * 0.031),
        1.8,
      );
      p.vx = f.x * speed + jitter(1.9);
      p.vy = f.y * speed + jitter(2.7) + 1.1;
      p.vz = f.z * speed + jitter(1.9);
      p.blood = true;
      p.support = support;
      p.splat = i % 4 === 0;
    }
    if (fatal && !self) {
      const narrow = support && support.type !== "tower";
      const shift = narrow ? 0.04 : 0.37;
      this.splash(
        x + f.x * shift,
        z + f.z * shift,
        support,
        narrow ? 0.34 : 0.59 + random() * 0.23,
        true,
      );
    }
  }

  debris(x, y, z, count, stone, force = noForce) {
    const heavy = count > 20;
    for (let i = 0; i < count; i++) {
      const size = heavy ? 0.1 + random() * 0.19 : 0.025 + random() * 0.046;
      const p = this.chips.emit(
        x + jitter(heavy ? 0.9 : 0.1),
        y,
        z + jitter(heavy ? 0.9 : 0.1),
        stone ? (i % 2 ? 0x81776b : 0x59544d) : i % 2 ? 0x946437 : 0x64452c,
        size,
        0.48 + random() * 0.9,
      );
      p.vx = jitter(3.7) - force.x * 1.7;
      p.vy = 1 + random() * (heavy ? 5 : 3);
      p.vz = jitter(3.7) - force.z * 1.7;
      p.kind = stone ? "stone" : "wood";
      p.turn = random() * tau;
    }
    this.puff(
      x,
      y,
      z,
      heavy ? 4 : 0.9,
      stone ? 0xa39b8e : 0xb0835a,
      heavy ? 1.8 : 0.54,
    );
  }

  event(e, sim, goreEnabled = true) {
    const { x, y, z, surface, impact: f } = e;
    if (e.type === "impact") {
      if (surface === "soldier" || surface === "player") {
        this.strike(e, sim, goreEnabled);
      } else {
        if (surface === "stone") this.glints(x, y, z, 11, f);
        this.debris(
          x,
          y,
          z,
          surface === "soil" ? 5 : 9,
          surface === "stone",
          f,
        );
        if (e.arrow && surface !== "stone" && Math.hypot(x, z) < 104) {
          const p = this.shafts.emit(
            x - f.x * 0.28,
            y - f.y * 0.28,
            z - f.z * 0.28,
            0x493124,
            0.68,
            16,
          );
          p.vx = f.x;
          p.vy = f.y;
          p.vz = f.z;
          if (e.id != null)
            p.support = sim.buildings.find((b) => b.id === e.id);
        }
      }
    } else if (e.type === "breach" && e.kind !== "guard") {
      this.debris(x, 1.55, z, 39, e.kind !== "house");
      for (let i = 0; i < 7; i++)
        this.puff(
          x + jitter(1.6),
          0.7 + random(),
          z + jitter(1.6),
          3.6,
          0x817464,
          1 + random(),
        );
    } else if (e.type === "ignite") {
      for (let i = 0; i < 24; i++) this.blaze(x, 1 + random() * 2.1, z);
    } else if (e.type === "douse") {
      for (let i = 0; i < 8; i++)
        this.puff(
          x + jitter(1.2),
          1 + random() * 2.3,
          z + jitter(1.2),
          1.8,
          0xbac8c8,
          1 + random() * 0.8,
        );
    }
  }

  update(dt, sim, goreEnabled = true) {
    dt = Math.max(0, Math.min(0.15, dt));
    if (!this.camera)
      this.camera = this.scene.children.find(
        (node) => node.isPerspectiveCamera,
      );
    for (const b of sim.buildings) {
      if (!b.fire || b.hp <= 0) continue;
      for (let i = b.fire * dt * 21; i > random(); --i)
        this.blaze(b.x, b.height * 0.46 + 1.45, b.z);
    }
    for (const batch of this.batches) {
      for (let i = 0; i < batch.count; ) {
        const p = batch.items[i];
        p.age += dt;
        if (
          (p.blood && !goreEnabled) ||
          p.age >= p.life ||
          (p.support && p.support.hp <= 0)
        ) {
          batch.remove(i);
          continue;
        }
        const t = p.age / p.life;
        const shrink = Math.min(1, (1 - t) * 5);
        if (batch === this.stains) {
          const r = p.r * shrink * Math.sqrt(Math.min(1, p.age / p.growth));
          stamp.rotation.set(0, p.turn, 0);
          stamp.scale.set(r, 1, r * p.aspect);
        } else if (batch === this.shafts) {
          dir.set(p.vx, p.vy, p.vz).normalize();
          stamp.quaternion.setFromUnitVectors(up, dir);
          stamp.scale.set(shrink, p.r, shrink);
        } else if (batch === this.mist) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          const size =
            p.r *
            (0.62 + Math.sin(t * Math.PI) * 0.64) *
            Math.min(1, (1 - t) * 2.6);
          stamp.quaternion.identity();
          if (this.camera) stamp.quaternion.copy(this.camera.quaternion);
          stamp.rotateZ(p.turn + t * 0.42);
          stamp.scale.set(size, size, 1);
        } else {
          const ember = p.kind === "ember",
            light = batch === this.lights;
          if (ember) p.vx += Math.sin(p.age * 6 + p.z) * dt;
          else p.vy -= 12 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          if (p.support && !onDeck(p.support, p.x, p.z)) p.support = null;
          const floor = p.support?.height || 0;
          if (p.y < floor) {
            if (p.blood || p.bounced || ember) {
              if (p.blood && p.splat)
                this.splash(p.x, p.z, p.support, 0.04 + random() * 0.12);
              batch.remove(i);
              continue;
            }
            p.bounced = true;
            p.y = floor + 0.01;
            p.vy *= -0.36;
            p.vx *= 0.65;
            p.vz *= 0.65;
          }
          const r = p.r * shrink;
          if (light || p.blood) {
            dir.set(p.vx, p.vy, p.vz);
            const stretch =
              1 +
              Math.min(5.5, dir.length() * (ember ? 0.44 : light ? 1.1 : 0.36));
            stamp.quaternion.setFromUnitVectors(up, dir.normalize());
            stamp.scale.set(r, r * stretch, r);
          } else {
            stamp.rotation.set(p.turn + t * 9, p.turn, t * 14);
            stamp.scale.set(r, p.kind === "wood" ? r * 2 : r * 0.7, r * 0.62);
          }
        }
        batch.write(i++, p);
      }
      batch.flush();
    }
  }
}
