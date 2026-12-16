import { fire, burn } from "./blaze.mjs";
import { Ragdolls } from "./ragdoll.mjs";
import { Effects } from "./fx.mjs";
import * as T from "./vendor/three.module.js";
import {
  makeBuilding,
  buildingHeight,
  makeSword,
  makeActor,
  animateActor,
  makeBow,
  animateBow,
} from "./models.mjs";
import { materials } from "./materials.mjs";
import { valley, woodland } from "./valley.mjs";
import { fortified, at } from "./realm.mjs";

export { buildingHeight };

const up = new T.Vector3(0, 1, 0),
  vel = new T.Vector3(),
  ground = new T.Plane(up, 0);
const ray = new T.Raycaster();
function quad(w, h, c, alpha = 1) {
  const o = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: alpha,
      depthWrite: false,
    }),
  );
  o.rotation.x = -Math.PI / 2;
  return o;
}
export class View {
  constructor(canvas, settings, onLoad) {
    this.canvas = canvas;
    this.gl = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.gl.shadowMap.type = T.PCFSoftShadowMap;
    const s = (this.scene = new T.Scene());
    // The world origin never moves. This lets resting rigs reuse their
    // final bone transforms while the camera and living soldiers update.
    s.matrixAutoUpdate = false;
    const { atlas, finish } = materials(onLoad);
    this.finish = finish;
    this.env = valley(s, atlas);
    this.woods = woodland(s);
    this.cam = new T.PerspectiveCamera(67, 1, 0.04, 530);
    this.map = new T.OrthographicCamera(-30, 30, 30, -30, 0.2, 550);
    this.bow = finish(makeBow(), "prop");
    this.sword = finish(makeSword(), "prop");
    this.cam.add(this.bow, this.sword);
    s.add(this.cam);
    this.dolls = new Ragdolls(s);
    this.effects = new Effects(s);
    this.options = settings;
    this.fireLight = new T.PointLight(0xff7b27, 0, 14, 1.65);
    s.add(this.fireLight);
    this.plots = new T.Group();
    this.figures = new T.Group();
    this.layout = new T.Group();
    this.marker = new T.Group();
    s.add(this.plots, this.figures, this.layout, this.marker);
    this.flames = [];
    this.shots = [];
    this.people = new Map();
    this.soot = quad(3.7, 3.7, 0x33190d, 0.53);
    this.outline = quad(3.92, 3.92, 0xffcb63, 0.63);
    this.outline.material.depthTest = false;
    this.outline.renderOrder = 9;
    this.arrowGeo = new T.CylinderGeometry(0.02, 0.027, 0.85, 6);
    this.arrowMat = new T.MeshBasicMaterial({ color: 0xffcd7b });
    this.hover = [];
    this.resize(settings);
  }
  resize(options) {
    const w = innerWidth,
      h = innerHeight;
    this.gl.setPixelRatio(
      Math.min(
        devicePixelRatio,
        options.quality === 0 ? 0.8 : options.quality === 1 ? 1.25 : 2,
      ),
    );
    this.gl.setSize(w, h, false);
    this.gl.shadowMap.enabled = options.quality > 0;
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.w = w;
    this.h = h;
  }
  sync(town, planning) {
    this.woods(town.radius);
    this.radius = town.radius;
    this.prevTime = 0;
    this.dolls.clear();
    this.effects.clear();
    this.planning = planning;
    this.cam.visible = !planning;
    this.layout.visible = this.marker.visible = planning;
    this.plots.clear();
    this.layout.traverse((o) => o.skeleton?.dispose());
    this.layout.clear();
    this.marker.clear();
    this.figures.traverse((o) => o.skeleton?.dispose());
    this.figures.clear();
    this.people.clear();
    this.buildings = [];
    for (const b of town.buildings) {
      const root = new T.Group();
      const building = this.finish(makeBuilding(b.type, b.level), "village");
      root.add(building);
      root.position.set(b.x, 0, b.z);
      root.rotation.y = (b.rot * Math.PI) / 2;
      const stain = this.soot.clone();
      stain.position.y = 0.015;
      root.add(stain);
      this.plots.add(root);
      this.buildings.push({ b, building });
      if (!b.hp) building.scale.y = 0.09;
    }
    if (!planning) return;
    if (this.grid) {
      this.grid.geometry.dispose();
      this.grid.material.dispose();
    }
    const size = town.radius * 2 + 4;
    const grid = (this.grid = new T.GridHelper(
      size,
      size / 4,
      0xffdda4,
      0xffeaba,
    ));
    grid.position.y = 0.05;
    grid.material.transparent = true;
    grid.material.opacity = 0.43;
    this.layout.add(grid);
    for (const g of town.guards) {
      const o = this.finish(makeActor("guard"), "soldier"),
        b = at(town, g.x, g.z);
      o.position.set(
        g.x,
        b?.hp && fortified(b.type) ? buildingHeight(b.type, b.level) : 0,
        g.z,
      );
      this.layout.add(o);
    }
  }
  frameMap(town, focus) {
    const { left, top, bottom, right, x, z, zoom } = focus;
    const span = (town.radius * 2 + 7) / zoom;
    const scale = Math.max(
      span / (this.w - left - right),
      (span * 0.82) / (this.h - top - bottom),
    );
    const hw = (this.w * scale) / 2,
      hh = (this.h * scale) / 2;
    const dx = ((right - left) * scale) / 2,
      dy = ((top - bottom) * scale) / 2;
    this.map.position.set(x, 90, z + 65);
    this.map.lookAt(x, 0, z);
    Object.assign(this.map, {
      left: dx - hw,
      right: dx + hw,
      top: dy + hh,
      bottom: dy - hh,
    });
    this.map.updateProjectionMatrix();
    this.map.updateMatrixWorld();
  }
  pick(px, py) {
    ray.setFromCamera(
      { x: (px * 2) / this.w - 1, y: 1 - (py * 2) / this.h },
      this.map,
    );
    const pt = ray.ray.intersectPlane(ground, new T.Vector3());
    if (!pt) return null;
    return { x: 4 * Math.round(pt.x / 4), z: 4 * Math.round(pt.z / 4) };
  }
  highlight(tiles, color) {
    this.marker.clear();
    this.outline.material.color.setHex(color);
    for (const { x, z } of tiles) {
      const o = this.outline.clone();
      o.position.set(x, 0.08, z);
      this.marker.add(o);
    }
  }
  project(x, y, z, plan = this.planning) {
    const p = vel.set(x, y, z).project(plan ? this.map : this.cam);
    return {
      x: ((1 + p.x) * this.w) / 2,
      y: ((1 - p.y) * this.h) / 2,
      visible: Math.abs(p.z) < 1,
    };
  }
  render(t, sim, conditions, moving = false, zoom = false) {
    const pc = this.cam,
      pl = this.planning;
    if (!pl && sim) {
      const p = sim.player;
      const dt = Math.max(0, t - this.prevTime);
      this.prevTime = t;
      this.effects.update(dt, sim, this.options.gore);
      this.dolls.update(dt, sim);
      pc.position.set(
        p.x,
        p.y + 1.65 + (moving ? 0.024 * Math.sin(t * 11) : 0),
        p.z,
      );
      pc.rotation.set(p.pitch, -p.yaw, 0, "YXZ");
      const aim = zoom ? 43 : 67;
      if (Math.abs(aim - pc.fov) > 0.01) {
        pc.fov += (aim - pc.fov) * 0.28;
        pc.updateProjectionMatrix();
      }
      animateBow(this.bow, t, p.draw, p.reload, moving ? 1 : 0);
      this.bow.visible = !p.swing;
      this.sword.visible = !!p.swing;
      this.sword.rotation.z = Math.sin(p.swing * Math.PI) * 1.08 - 0.39;
      // Transfer the same rig to physics at the fatal pose. The queue also
      // handles deaths between rendered frames, including the last invader.
      const livingGuards = sim.guards.filter((a) => a.hp > 0);
      for (const a of [...sim.enemies, ...livingGuards, ...sim.fallen]) {
        let o = this.people.get(a.id);
        if (!o) {
          o = this.finish(makeActor(a.kind), "soldier");
          this.people.set(a.id, o);
          this.figures.add(o);
        }
        o.position.set(a.x, a.y, a.z);
        o.rotation.y = a.facing;
        if (a.impact && a.hp > 0) {
          const stagger =
            0.14 * Math.sin(Math.min(1, (t - a.impactTime) / 0.24) * Math.PI);
          o.position.x += a.impact.x * stagger;
          o.position.z += a.impact.z * stagger;
        }
        animateActor(o, t + (a.id % 7), a.moving, a.action, a.phase);
      }
      for (const a of sim.fallen) {
        this.dolls.drop(this.people.get(a.id), a, sim);
        this.people.delete(a.id);
      }
      sim.fallen.length = 0;
      for (let i = 0; i < sim.arrows.length; i++) {
        const a = sim.arrows[i];
        if (!this.shots[i]) {
          const m = new T.Mesh(this.arrowGeo, this.arrowMat);
          this.shots.push(m);
          this.scene.add(m);
        }
        const m = this.shots[i];
        m.visible = true;
        m.position.set(a.x, a.y, a.z);
        m.quaternion.setFromUnitVectors(
          up,
          vel.set(a.vx, a.vy, a.vz).normalize(),
        );
      }
    }
    for (let i = pl ? 0 : sim.arrows.length; i < this.shots.length; i++)
      this.shots[i].visible = false;
    let count = 0;
    for (const { b, building } of this.buildings) {
      if (b.hp <= 0) building.scale.y = 0.09;
      if (!b.fire || b.hp <= 0) continue;
      if (!this.flames[count]) {
        const f = fire();
        this.flames.push(f);
        this.scene.add(f);
      }
      const f = this.flames[count++];
      burn(f, b, t);
    }
    for (let i = count; i < this.flames.length; i++)
      this.flames[i].visible = false;
    const source = pl
      ? null
      : this.flames.find((f) => f.visible) ||
        sim.enemies.find((a) => !a.inCover && a.kind === "torch");
    this.fireLight.intensity = source
      ? (source.position ? 51 : 7) *
        (1 + 0.09 * Math.sin(t * 25) + 0.12 * Math.cos(t * 18))
      : 0;
    if (source) {
      const pos = source.position || source;
      this.fireLight.position.set(pos.x, pos.y + 1.84, pos.z);
    }
    const cam = pl ? this.map : pc;
    this.env(cam, pl ? "clear" : conditions, t, this.radius, pl ? null : sim.vanguard);
    const weatherFog = this.scene.fog.density;
    if (pl) this.scene.fog.density = 0;
    this.gl.render(this.scene, cam);
    this.scene.fog.density = weatherFog;
  }
}
