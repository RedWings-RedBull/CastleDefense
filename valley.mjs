import * as T from "./vendor/three.module.js";
import { Batch } from "./model-mesh.mjs";
import {
  crest, forestDepth, groundHeight, spacing, trailCenter, trailPoint, treeLine,
} from "./frontier.mjs";

export function seeded(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

// The distant timberline uses crossed, alpha-tested foliage planes for depth.
// The near forest is modeled in full 3D so it also reads from above.
function timberline(scene, r) {
  const fir = new T.TextureLoader().load("assets/firs.png");
  fir.colorSpace = T.SRGBColorSpace;
  const xy = [],
    uv = [],
    color = [];
  function pine(x, y, z, a, h, shade, sprite) {
    const u = (sprite % 2) * 0.5,
      v = ((sprite >> 1) % 2) * 0.5;
    for (let k = 0; k < 2; k++) {
      const ang = a + k * 1.5708;
      const dx = Math.cos(ang) * h * 0.45,
        dz = -Math.sin(ang) * h * 0.45;
      for (const [s, t] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ]) {
        xy.push(x + dx * (2 * s - 1), y + h * t - 0.32, z + dz * (2 * s - 1));
        uv.push(u + 0.008 + 0.484 * s, v + 0.006 + 0.488 * t);
        color.push(shade * 0.89, shade, shade * 1.06);
      }
    }
  }
  function geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(xy, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute("color", new T.Float32BufferAttribute(color, 3));
    xy.length = uv.length = color.length = 0;
    return geo;
  }
  const leaves = new T.MeshBasicMaterial({
    map: fir,
    side: T.DoubleSide,
    vertexColors: true,
    alphaTest: 0.39,
  });
  for (let i = 0; i < 1130; i++) {
    const a = r() * Math.PI * 2,
      d = 110 + r() * 16;
    const h = (6 + r() * 12) * (1 - 0.32 * Math.cos(5 * a));
    pine(Math.sin(a) * d, -1, Math.cos(a) * d, a, h, 0.52 + r() * 0.42, i);
  }
  scene.add(new T.Mesh(geometry(), leaves));
  const forest = new T.Mesh(new T.BufferGeometry(), leaves);
  scene.add(forest);
  const understory = new T.Group();
  scene.add(understory);
  return (radius) => {
    const random = seeded(617);
    const fringe = seeded(329);
    const wood = new Batch();
    const edge = treeLine(radius), ridge = crest(radius);
    for (const side of ["north", "east", "south", "west"]) {
      const a = side === "north" || side === "south" ? 0 : Math.PI / 2;
      function plant(line, d, h, shade) {
        const { x, z } = trailPoint(side, line, edge + d);
        const y = groundHeight(x, z, ridge);
        pine(x, y, z, a + random() * 0.8 - 0.4, h, shade, Math.floor(random() * 4));
        if (d > forestDepth || h < 7) return;
        // Solid boles keep their volume when seen from beside a trail.
        const w = h * 0.017;
        wood.cone(0x392b23, [x, y + h * 0.16, z], w * 0.6, w, h * 0.36, 7);
        for (let k = 0; k < 3; k++) {
          const angle = k * 2.09 + line;
          wood.rod(0x33291e, [x, y + 0.65, z],
            [x + Math.sin(angle) * w * 3, y - 0.09, z + Math.cos(angle) * w * 3],
            w * 0.72, 0.05, 4);
        }
      }
      // Dense, dark crowns on the far slope close off the skyline. The
      // soldiers are below the lip here, out of sight from the clearing.
      for (let j = -42; j <= 42; j++) {
        plant((j + random()) * 2.4, forestDepth + 10 + random() * 7,
          15 + random() * 11, 0.22 + random() * 0.31);
      }
      // Plant between the winding files, including a few outlying young
      // trees. Successive layers overlap in projection but leave real gaps.
      const lanes = Math.ceil(ridge / spacing);
      for (let j = -lanes; j < lanes; j++) {
        const between = (d) => (trailCenter(j, d) + trailCenter(j + 1, d)) / 2;
        const heightBias = fringe() * 6 - 2.5;
        for (let i = 0; i < 5; i++) {
          const d = i * (forestDepth / 4) + random() * 4 - 2;
          const line = between(d) + (random() - 0.5) * 2.45;
          const height = 9 + random() * 7 + i * 1.35 + heightBias;
          plant(line, d, height, 0.59 + random() * 0.37 - 0.082 * i);
        }
        for (let i = 0; i < 4; i++) {
          const d = random() * 12 - 3;
          plant(between(d) + (random() - 0.5) * 3.6, d,
            1.8 + random() * 4.6, 0.39 + random() * 0.42);
        }
        // Low, uneven clumps at the edge break up the row of trunks.
        const brush = Math.floor(fringe() * 6);
        for (let k = 0; k < brush; k++) {
          const d = fringe() * 4 - 3;
          const line = between(d) + (fringe() - 0.5) * 3.7;
          const { x, z } = trailPoint(side, line, edge + d);
          const h = 0.3 + fringe() * 0.64;
          wood.gem(0x293c22, [x, h * 0.24, z], [h, h * 0.62, h * 0.8]);
          wood.gem(0x465329, [x + 0.22, h * 0.48, z], [h * 0.69, h * 0.56, h * 0.73]);
        }
      }
    }
    understory.traverse((o) => o.geometry?.dispose());
    understory.clear();
    understory.add(wood.build());
    forest.geometry.dispose();
    forest.geometry = geometry();
  };
}

// A small flock lifts from the first trail of each wave. One dynamic mesh
// carries the bodies, tails and flexing wings in world space.
function forestCrows(scene) {
  const random = seeded(392);
  const birds = Array.from({ length: 9 }, () => ({
    x: random() * 9 - 4.5, z: random() * 5, rise: 13 + random() * 8,
    delay: random() * 1.45, speed: 6 + random() * 2, phase: random() * 6.28,
  }));
  const geometry = new T.BufferGeometry();
  const points = new T.BufferAttribute(new Float32Array(birds.length * 10 * 3), 3);
  points.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("position", points);
  const faces = [0,1,2, 1,2,3, 2,3,4, 3,4,5, 0,1,6, 1,6,7, 6,7,8, 7,8,9];
  geometry.setIndex(birds.flatMap((_, i) => faces.map(v => i * 10 + v)));
  const flock = new T.Mesh(geometry, new T.MeshBasicMaterial({
    side: T.DoubleSide, color: 0x10141c, transparent: true, depthWrite: false,
  }));
  flock.frustumCulled = false;
  scene.add(flock);
  return (time, radius, front) => {
    const elapsed = front ? time - front.at - 1.8 : -1;
    flock.visible = elapsed > 0 && elapsed < 12;
    if (!flock.visible) return;
    const { lane, side } = front;
    const origin = trailPoint(side, trailCenter(lane, 10), treeLine(radius) + 10);
    flock.position.set(origin.x, 0, origin.z);
    flock.rotation.y = side === "east" || side === "west" ? -Math.PI / 2 : 0;
    flock.scale.z = side === "south" || side === "west" ? -1 : 1;
    flock.material.opacity = Math.min(1, elapsed * 2, (12 - elapsed) / 3);
    let index = 0;
    for (const b of birds) {
      const t = Math.max(0, elapsed - b.delay);
      const angle = b.phase + t * (17 + b.delay);
      const bank = (lane > 0 ? -1 : 1) * (1 - Math.exp(-t * 0.42));
      const heading = bank * 1.85 + Math.sin(b.phase) * 0.22;
      const dx = Math.sin(heading), dz = Math.cos(heading);
      const x = b.x + bank * t * b.speed;
      const y = 6 + b.rise * (1 - Math.exp(-t * 0.52)) + Math.sin(angle) * 0.08;
      const z = b.z + t * b.speed * (1 - Math.abs(bank) * 1.18);
      function vertex(u, v, w) {
        points.setXYZ(index++, x + u * dz + w * dx, y + v, z - u * dx + w * dz);
      }
      vertex(0, 0.04, 0.34);
      vertex(0, 0, -0.39);
      for (const wing of [-1, 1]) {
        const lift = 0.24 * Math.sin(angle) - wing * bank * 0.06;
        vertex(wing * 0.09, 0, 0.17);
        vertex(wing * 0.36, lift, -0.16);
        vertex(wing * 0.33, lift, 0.14);
        vertex(wing * 0.68, lift + 0.26 * Math.sin(angle - 0.9), -0.17);
      }
    }
    points.needsUpdate = true;
  };
}

function grassland(scene, r, atlas, snow) {
  const forestEdge = { value: 0 };
  // A seeded meadow and worn crossroads remain consistent in the map and in combat.
  const plane = new T.PlaneGeometry(244, 244, 192, 192);
  const p = plane.getAttribute("position"),
    col = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = -p.getY(i);
    const lane = Math.min(
      Math.abs(x + 0.4 * Math.sin(z * 0.42)),
      Math.abs(z + 0.48 * Math.sin(0.47 * x)),
    );
    const dry = lane < 1.45 + r() * 0.68;
    const faded = lane < 3.2 + r();
    const f = Math.sin(x * 0.34 + z * 0.12) + Math.sin(z * 0.33 - x * 0.46);
    const color = new T.Color(
      dry
        ? 0x9a7854
        : faded
          ? 0x787242
          : f > 0.6
            ? 0x727139
            : f < -0.6
              ? 0x465833
              : 0x556437,
    );
    color.multiplyScalar(0.85 + r() * 0.23);
    col.push(...color.toArray());
    p.setXYZ(i, x + r() * 0.75, -z + r() * 0.75, -0.04 - r() * 0.04);
  }
  plane.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.atlas = { value: atlas };
    shader.uniforms.snow = snow;
    shader.uniforms.forestEdge = forestEdge;
    shader.vertexShader =
      "varying vec2 meadow;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n meadow=position.xy;",
      );
    shader.fragmentShader =
      "varying vec2 meadow; uniform sampler2D atlas; uniform float snow,forestEdge;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
   #include <color_fragment>
   vec2 q=meadow;
   vec2 st=abs(fract(q/8.)*2.-1.)*.476+vec2(.012,.512);
   float grit=texture2D(atlas,st+vec2(.5,0.)).r;
   vec3 meadowColor=texture2D(atlas,st).rgb;
   float depth=max(abs(q.x),abs(q.y))-forestEdge;
   float curve=sin(3.14159*clamp(depth/${(2 * forestDepth).toFixed(1)},0.,1.));
   float turn=${trailCenter(0, forestDepth).toFixed(3)}*curve*curve;
   float wear=min(abs(q.x-turn-.38*sin(q.y*.42)),abs(q.y+turn-.46*sin(.47*q.x)))+grit*1.35;
   float road=1.-smoothstep(1.78,3.13,wear);
   float detail=mix(dot(meadowColor,vec3(.9,1.4,.17)),grit*2.12,road);
   diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.68,.84,.87),vec3(.27,.16,.09),road)*pow(detail,1.48);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.59,.68)*detail,snow*(1.-road*.86)*.92);
   float shade=smoothstep(-5.,6.,depth+3.*sin(q.x*.73+q.y*.52)+grit*3.);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.23,.32,.37),shade);
  `,
      );
  };
  const mesh = new T.Mesh(plane, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  scene.add(mesh);
  const b = new Batch();
  for (let i = 0; i < 11000; i++) {
    const x = (r() - 0.5) * 119,
      z = (r() - 0.5) * 119;
    if (Math.abs(z - bend(x)) < 1.55) continue;
    if (Math.min(Math.abs(x), Math.abs(z)) < 2.35) {
      if (r() < 0.2)
        b.gem(0x827661, [x, -0.045, z], [r() * 0.23, 0.05, r() * 0.19]);
      continue;
    }
    const c = [0x68743c, 0x929048, 0x485b34, 0xae954f][Math.floor(r() * 4)];
    const h =
      (0.06 + r() * 0.26) *
      (Math.max(Math.abs(x), Math.abs(z)) > 18 ? 1.55 : 0.8);
    for (let j = 0; j < 3; j++) {
      const xx = x + r() * 0.2,
        zz = z + r() * 0.2;
      b.face(c, [
        [xx - 0.05, -0.08, zz - 0.04],
        [xx + 0.05, -0.08, zz + 0.04],
        [xx + (j - 1) * 0.13, h * r() + 0.05, zz - 0.03],
      ]);
    }
    if (i % 24 === 0)
      b.face(0xffce72, [
        [x - 0.042, h, z],
        [x + 0.03, h + 0.07, z],
        [x + 0.05, h, z + 0.06],
      ]);
  }
  const grass = b.build();
  grass.traverse((o) => {
    o.castShadow = false;
  });
  scene.add(grass);
  const flat = p.array.slice();
  const blades = grass.children[0].geometry.attributes.position;
  const tips = blades.array.slice();
  return (ridge) => {
    forestEdge.value = ridge - forestDepth;
    for (let i = 0; i < p.count; i++) {
      const y = groundHeight(p.getX(i), -p.getY(i), ridge);
      p.setZ(i, flat[3 * i + 2] + y);
    }
    p.needsUpdate = true;
    plane.computeVertexNormals();
    for (let i = 0; i < blades.count; i++) {
      const y = groundHeight(blades.getX(i), blades.getZ(i), ridge);
      blades.setY(i, tips[3 * i + 1] + y);
    }
    blades.needsUpdate = true;
  };
}

export function valley(scene, atlas) {
  const snow = { value: 0 };
  const panorama = new T.TextureLoader().load("assets/sunset.png");
  panorama.wrapS = T.RepeatWrapping;
  const r = seeded(58);
  const sky = new T.Mesh(
    new T.SphereGeometry(360, 36, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        panorama: { value: panorama },
        overcast: { value: 0 },
        time: { value: 0 },
      },
      vertexShader: `varying vec3 d;
  void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `varying vec3 d;
  uniform sampler2D panorama; uniform float overcast,time;
  float rand(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+vec2(1,1)),f.x),f.y);}
  void main(){
   vec3 ray=normalize(d);
   float a=atan(ray.x,-ray.z)/6.283185+0.473;
   float y=asin(clamp(ray.y,-1.,1.));
   vec2 uv=vec2(a,.342+y*.56);
   vec3 c=texture2D(panorama,uv).rgb;
   c=mix(c,texture2D(panorama,vec2(1.-a,uv.y)).rgb,.5*smoothstep(.46,.5,abs(fract(a)-.5)));
   c=mix(c,vec3(.038,.092,.161),smoothstep(.74,1.,uv.y));
   vec2 p=ray.xz/(max(.025,ray.y)+.11)*1.7+vec2(time*.012,0.);
   float n=noise(p)*.51+noise(2.2*p)*.28+noise(5.1*p)*.14+noise(11.*p)*.07;
   c=mix(c,vec3(.26,.33,.42)*(.48+n*.75),overcast*.76);
   gl_FragColor=vec4(c,1.);
  }`,
    }),
  );
  sky.renderOrder = -10;
  scene.add(sky);
  scene.fog = new T.FogExp2(0xa4a6a2, 0.0092);
  const hemi = new T.HemisphereLight(0xd0dbf6, 0x9b8a86, 1.68);
  const sun = new T.DirectionalLight(0xffcf93, 3.25);
  sun.position.set(-34, 44, -59);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -54,
    right: 54,
    top: 54,
    bottom: -54,
    near: 5,
    far: 155,
  });
  sun.shadow.normalBias = 0.04;
  sun.shadow.bias = -0.00023;
  const rim = new T.DirectionalLight(0xffdfb4, 0.56);
  rim.position.set(-12, 4, -40);
  scene.add(hemi, sun, rim);
  const drift = new T.BufferGeometry();
  const ash = Array.from({ length: 1440 }, () => r() * 32 - 16);
  drift.setAttribute("position", new T.Float32BufferAttribute(ash, 3));
  const motes = new T.Points(
    drift,
    new T.PointsMaterial({
      size: 0.028,
      color: 0xffcc75,
      transparent: true,
      opacity: 0.46,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(motes);
  const shapeGround = grassland(scene, r, atlas, snow);
  const plantForest = timberline(scene, r);
  const crows = forestCrows(scene);
  ford(scene, r);
  const drops = Array.from({ length: 2700 }, () => r() * 68 - 34);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(drops, 3));
  const particles = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xe4f4ff,
      size: 0.08,
      opacity: 0.72,
      transparent: true,
    }),
  );
  particles.frustumCulled = false;
  scene.add(particles);
  let weather, border;
  return (cam, condition, time, radius, front) => {
    if (border !== radius) {
      border = radius;
      shapeGround(crest(radius));
      plantForest(radius);
    }
    crows(time, radius, front);
    motes.visible = cam.isPerspectiveCamera && condition === "clear";
    if (motes.visible) {
      motes.position.copy(cam.position);
      for (let i = 0; i < ash.length; i += 3) {
        drift.attributes.position.setXY(
          i / 3,
          ((ash[i] + time * 0.43 + 16) % 32) - 16,
          ash[i + 1] + Math.sin(time * 0.5 + i * 0.02) * 0.98,
        );
      }
      drift.attributes.position.needsUpdate = true;
    }
    sky.position.copy(cam.position);
    sky.material.uniforms.time.value = time;
    if (weather !== condition) {
      weather = condition;
      snow.value = weather === "snow" ? 1 : 0;
      const shade = { clear: 0, rain: 1, mist: 0.6, snow: 0.67 }[weather] || 0;
      sky.material.uniforms.overcast.value = shade;
      scene.fog.density =
        { rain: 0.015, snow: 0.017, mist: 0.023 }[weather] || 0.0092;
      scene.fog.color.set(shade ? 0x8c9daf : 0x748798);
      sun.intensity = 3.25 - shade * 2.6;
      hemi.color.set(shade ? 0xdae5ff : 0xd0dbf6);
      particles.visible = weather === "rain" || weather === "snow";
      particles.material.size = weather === "rain" ? 0.047 : 0.113;
    }
    if (particles.visible) {
      particles.position.copy(cam.position);
      const data = geo.attributes.position;
      for (let i = 0; i < data.count; i++) {
        data.setY(
          i,
          34 -
            ((drops[3 * i + 1] + 34 + time * (weather === "rain" ? 22 : 2.7)) %
              68),
        );
        data.setX(i, drops[3 * i] + Math.sin(i + time) * 0.35);
      }
      data.needsUpdate = true;
    }
  };
}

// Clumps of pines and deciduous trees frame the town. The canopy recedes as
// the border expands, so it never occupies a plot the player can build on.
export function woodland(scene) {
  const root = new T.Group(),
    r = seeded(707);
  scene.add(root);
  const groups = [];
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      const b = new Batch();
      for (let k = 0; k < 28; k++) {
        const x = r() * 18 * side,
          z = r() * 13 * sign;
        const h = 2.7 + r() * 6;
        b.cone(0x452c1b, [x, h * 0.25, z], 0.1, h * 0.034, h * 0.58, 6);
        if (k % 3 !== 0) {
          for (let i = 0; i < 6; i++) {
            const crown = (1 - i * 0.12) * h * 0.257;
            const y = h * (0.3 + 0.115 * i);
            const shade = [
              0x132c2c, 0x193932, 0x214437, 0x2a503b, 0x305b40, 0x436443,
            ][i];
            b.cone(shade, [x, y, z], 0, crown * 0.89, h * 0.385, 8, [
              0.035,
              i,
              0,
            ]);
            for (let j = 0; j < 6; j++) {
              const a = i * 0.67 + j * 1.047,
                dx = Math.cos(a),
                dz = Math.sin(a);
              b.face(shade, [
                [x, y + 0.18 * h, z],
                [x + dx * crown - dz * 0.17, y - h * 0.2, z + dz * crown],
                [
                  x + dx * crown + dz * 0.21,
                  y - h * (0.21 + r() * 0.04),
                  z + dz * crown - dx * 0.31,
                ],
              ]);
            }
          }
        } else {
          const autumn = k % 2 === 1;
          for (let i = 0; i < 17; i++) {
            const a = r() * 6.28,
              dy = r() * 0.38,
              rad = h * (0.33 - dy * 0.5) * r();
            const center = [
              x + Math.cos(a) * rad,
              h * (0.5 + dy),
              z + Math.sin(a) * rad,
            ];
            const size = h * (0.125 + r() * 0.084);
            const c = (
              autumn
                ? [0x88501c, 0xae641e, 0xcc822b, 0xe0a538]
                : [0x435424, 0x526825, 0x708330, 0xa99437]
            )[Math.floor(dy * 10)];
            if (i % 4 === 0)
              b.rod(0x573b26, [x, h * 0.26, z], center, h * 0.017, 0.02, 5);
            b.gem(c, center, [size, size * 0.83, size], [a, 0, dy]);
          }
        }
        if (k % 4 === 0) b.gem(0x706657, [x, 0.22, z - 0.9], [1.13, 0.8, 0.87]);
      }
      const o = b.build();
      groups.push({ o, side, sign });
      root.add(o);
    }
  return (radius) => {
    for (const { o, side, sign } of groups)
      o.position.set(side * (radius + 4.2), 0, sign * (radius - 2));
  };
}

const bend = (x) => -45 + Math.sin(x * 0.16) * 0.72;
function ford(scene, r) {
  const b = new Batch();
  for (let i = -76; i < 76; i++) {
    const h = bend(i),
      n = bend(i + 1);
    b.face(0x477c8b, [
      [i, -0.005, h - 1.6],
      [i, -0.005, h + 1.6],
      [i + 1, -0.005, n + 1.6],
      [i + 1, -0.005, n - 1.6],
    ]);
    for (let j = 0; j < 8; j++) {
      const z = h + (r() - 0.5) * 3;
      b.face(j % 2 ? 0xa2c6cd : 0x6f9197, [
        [i, 0.002, z],
        [i + r() * 1.8, 0.002, z + 0.03],
        [i + 0.3, 0.002, z + 0.076],
      ]);
    }
    for (const d of [-1, 1]) {
      const a = r() * 0.4;
      b.gem(
        0x6a6052,
        [i + r(), 0.01, h + d * 1.65],
        [a + 0.24, r() * 0.23, a + 0.21],
      );
      if (Math.abs(i) < 2.1) {
        for (let n = 0; n < 4; n++)
          b.gem(
            0x85705b,
            [i + r(), -0.07, h + (r() - 0.5) * 3],
            [0.6, 0.14, 0.45],
          );
      }
    }
  }
  scene.add(b.build());
}
