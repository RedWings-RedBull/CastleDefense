import { Batch, sides, PI } from "./model-mesh.mjs";

const beam = 0x503429,
  oak = 0x8f5c3d,
  pine = 0xb47c46,
  charcoal = 0x342e2d;
const gold = 0xe9ae47,
  brass = 0xb57d3f,
  stone = 0x8b8d8c,
  light = 0xbebaaa;
const brick = [0xa49e92, 0x848588, 0x9b988f, 0x898c8b, 0x9c9587, 0xa0a09c];
const slate = [0x33525b, 0x3a5964, 0x3f616a, 0x334f5a],
  straw = [0x9d5d32, 0xb67b42, 0xc88a47, 0xb9773b];
const cloth = 0x155269,
  stripe = 0x207480,
  glow = 0xffc667;
const north = [0, PI, 0];
const cached = new Map();
const tops = {
  house: 3.26,
  market: 2.34,
  barracks: 3.2,
  farm: 1.28,
  well: 2.28,
  lumber: 3,
  mill: 4.7,
  quarry: 3.2,
  forge: 3.5,
};

export function buildingHeight(type, level = 1) {
  if (type === "gate" || type === "wall" || type === "tower") {
    return 2 + level * 0.8 + (type === "tower" ? 1.7 : 0);
  }
  if (type === "hall") return 3.95 + (level - 1) * 1.15;
  return tops[type] + 0.12 * (level - 1);
}

function banner(b, x, y, z, w, h, rot = 0, pennant = false) {
  b.at([x, y, z], [0, rot, 0], () => {
    if (pennant) {
      b.rod(beam, [0, -0.44, 0], [0, h + 0.05, 0], 0.038);
      b.gem(gold, [0, h + 0.07, 0], [0.064, 0.11, 0.064]);
      b.face(cloth, [
        [0, h, 0],
        [0, h * 0.36, 0],
        [w * 0.58, h * 0.38, 0.14],
        [w * 0.58, h * 0.93, 0.14],
      ]);
      b.face(stripe, [
        [w * 0.58, h * 0.93, 0.14],
        [w * 0.58, h * 0.38, 0.14],
        [w, h * 0.24, -0.06],
        [w * 0.86, h * 0.55, 0.03],
        [w * 1.1, h * 0.77, -0.06],
      ]);
      b.face(gold, [
        [w * 0.19, h * 0.67, 0.051],
        [w * 0.33, h * 0.86, 0.086],
        [w * 0.46, h * 0.67, 0.117],
        [w * 0.33, h * 0.48, 0.086],
      ]);
      return;
    }
    b.rod(brass, [-w * 0.62, 0, 0], [w * 0.62, 0, 0], 0.042);
    b.face(cloth, [
      [-w / 2, 0, 0],
      [-w / 2, -h * 0.8, 0],
      [0, -h, 0.06],
      [w / 2, -h * 0.8, 0],
      [w / 2, 0, 0],
    ]);
    for (const d of sides) {
      b.box(gold, [d * w * 0.425, -h * 0.4, 0.032], [0.023, h * 0.8, 0.018]);
      b.face(gold, [
        [0, -h * 0.66, 0.06],
        [d * w * 0.3, -h * 0.27, 0.052],
        [0, -h * 0.46, 0.081],
      ]);
    }
    b.face(gold, [
      [0, -h * 0.09, 0.042],
      [-w * 0.11, -h * 0.25, 0.042],
      [0, -h * 0.41, 0.042],
      [w * 0.11, -h * 0.25, 0.042],
    ]);
  });
}

function torch(b, x, y, z) {
  b.cone(beam, [x, y - 0.32, z], 0.046, 0.058, 0.6);
  b.cone(charcoal, [x, y - 0.05, z], 0.117, 0.058, 0.18);
  b.cone(gold, [x, y + 0.025, z], 0.118, 0.116, 0.028);
  b.gem(0xff8525, [x, y + 0.16, z], [0.15, 0.24, 0.15], [0, 0, 0.22], true);
  b.gem(
    0xffe683,
    [x + 0.02, y + 0.14, z + 0.06],
    [0.119, 0.16, 0.114],
    [0, 0, 0.22],
    true,
  );
}

function crate(b, x, y, z, w, hay = false) {
  b.box(hay ? 0xe0ae46 : oak, [x, y + w * 0.425, z], [w, 0.85 * w, 0.86 * w]);
  for (const d of sides) {
    b.box(
      hay ? 0x9b7134 : beam,
      [x + d * w * 0.32, y + w * 0.425, z],
      [0.078 * w, 0.88 * w, 0.89 * w],
    );
    if (!hay)
      b.box(
        pine,
        [x, y + w * (0.425 + 0.36 * d), z],
        [1.03 * w, 0.12 * w, 0.93 * w],
      );
  }
}

function masonry(b, w, h, depth, level) {
  const rows = Math.ceil(h / 0.48);
  b.box(0x605f5b, [0, h / 2, 0], [w - 0.04, h, depth - 0.04]);
  for (let j = 0; j < rows; j++) {
    const count = j % 2 ? 4 : 5,
      u = w / count;
    for (let i = 0; i < count; i++) {
      const k = (j * 7 + i * 11 + level * 3) % brick.length;
      b.box(
        brick[k],
        [(i + 0.5) * u - w * 0.5, ((j + 0.5) * h) / rows, 0],
        [u - 0.022, h / rows - 0.023, depth + 0.012 * (k % 3)],
      );
    }
  }
}

// Gables, overhanging courses, and pairs of rafters on both visible ends.
function roof(b, w, depth, base, rise, colors, rows = 5, gables = true) {
  const tilt = Math.atan2(rise, w / 2);
  const len = Math.hypot(rise, w / 2);
  if (gables)
    for (const d of sides) {
      const z = d * (depth * 0.5 - 0.18);
      b.face(0xc29c71, [
        [-w * 0.5, base - 0.1, z],
        [w * 0.5, base - 0.1, z],
        [0, base + rise, z],
      ]);
      b.box(beam, [0, base + rise * 0.48, z], [0.125, rise, 0.13]);
      b.box(beam, [0, base, z], [w, 0.14, 0.14]);
      for (const s of sides)
        b.rod(
          oak,
          [s * 0.09, base + 0.08, z],
          [s * w * 0.242, base + rise * 0.49, z],
          [0.105, 0.11],
        );
    }
  for (const s of sides) {
    b.at([0, base + rise, 0], [0, 0, -s * tilt], () => {
      for (let j = 0; j < rows; j++) {
        const x = (s * len * (j + 0.5)) / rows,
          y = 0.019 * (rows - j);
        b.box(
          colors[j % colors.length],
          [x, y, 0],
          [len / rows + 0.055, 0.142, depth],
        );
        if (rows >= 4) {
          for (let k = 0; k < 3; k++) {
            const z =
              ((k + 0.23 + ((k * 13 + j * 7) % 19) * 0.026) / 3 - 0.5) * depth;
            b.box(
              colors[(j + k + 2) % colors.length],
              [x, y + 0.066, z],
              [len / rows - 0.02, 0.027, depth * 0.123],
            );
          }
        }
      }
      for (const d of sides)
        b.box(
          beam,
          [s * len * 0.5, 0.049, d * depth * 0.5],
          [len + 0.1, 0.215, 0.105],
        );
    });
  }
  b.box(beam, [0, base + rise + 0.118, 0], [0.21, 0.197, depth + 0.28]);
}

function windowPane(b, x, y, z, width = 0.52, h = 0.72, arched = false) {
  b.box(beam, [x, y, z], [width + 0.115, h + 0.12, 0.09]);
  b.box(glow, [x, y, z + 0.05], [width, h, 0.034], [0, 0, 0], true);
  b.box(beam, [x, y, z + 0.085], [0.052, h, 0.04]);
  if (!arched) b.box(beam, [x, y + 0.04, z + 0.085], [width, 0.043, 0.04]);
  b.box(
    arched ? light : oak,
    [x, y - h * 0.5 - 0.061, z + 0.047],
    [width + 0.23, 0.099, 0.16],
  );
  if (arched)
    b.face(light, [
      [x - width * 0.68, y + h * 0.5 + 0.052, z + 0.04],
      [x + width * 0.68, y + h * 0.5 + 0.052, z + 0.04],
      [x, y + h * 0.5 + 0.23, z + 0.04],
    ]);
}

function door(b, z, h = 1.6, w = 0.89) {
  b.box(beam, [0, h * 0.5, z], [w + 0.26, h + 0.16, 0.129]);
  for (const s of sides) {
    b.box(oak, [s * w * 0.25, h * 0.5, z + 0.072], [w * 0.48, h, 0.048]);
    b.box(beam, [0, h * (0.5 + 0.32 * s), z + 0.106], [w, 0.093, 0.039]);
  }
  b.gem(brass, [w * 0.29, 0.76, z + 0.15], [0.064, 0.061, 0.055]);
  b.box(stone, [0, 0.064, z + 0.174], [w + 0.42, 0.155, 0.406]);
}

function lodge(
  b,
  w,
  d,
  h,
  rise,
  level,
  colors,
  chimney = true,
  columns = true,
) {
  b.box(level > 3 ? 0xc4b59c : 0xe2c597, [0, h * 0.5, 0], [w, h, d]);
  b.box(stone, [0, 0.146, 0], [w + 0.13, 0.34, d + 0.13]);
  for (const s of sides) {
    b.at([s * w * 0.5, 0, 0], [0, (s * PI) / 2, 0], () => {
      for (const x of sides) {
        b.box(beam, [d * 0.48 * x, h * 0.5, 0], [0.139, h, 0.154]);
        if (columns) {
          windowPane(b, d * 0.227 * x, h * 0.6, 0, 0.42, 0.62);
          b.rod(
            oak,
            [d * 0.48 * x, 0.45, 0.04],
            [d * 0.31 * x, h * 0.34, 0.04],
            [0.09, 0.1],
          );
        }
      }
      b.box(beam, [0, h * 0.5, 0], [0.13, h, 0.13]);
    });
    b.box(beam, [0, h * (0.5 + s * 0.343), 0], [w + 0.14, 0.138, d + 0.14]);
    b.box(oak, [s * 0.59, h * 0.5, d * 0.5], [0.12, h, 0.12]);
    if (w > 2.46)
      windowPane(b, s * w * 0.344, h * 0.535, d * 0.5, 0.389, 0.586);
    windowPane(b, s * w * 0.24, h * 0.52, -d * 0.5 - 0.113, 0.405, 0.61);
  }
  if (h > 2.8)
    for (const s of sides)
      windowPane(b, s * w * 0.31, h - 0.8, d * 0.5, 0.52, 0.66, true);
  door(b, d * 0.5);
  roof(b, w + 0.48, d + 0.464, h, rise, colors);
  if (chimney) {
    const x = w * 0.312;
    b.box(0x85736a, [x, h + rise * 0.51, -0.65], [0.43, rise + 0.42, 0.45]);
    b.box(0x62514c, [x, h + rise + 0.25, -0.65], [0.54, 0.132, 0.56]);
    b.box(charcoal, [x, h + rise + 0.325, -0.65], [0.32, 0.023, 0.32]);
  }
}

function turret(b, x, h, z, r, tier) {
  b.cone(stone, [x, h / 2, z], r, r * 1.06, h, 8);
  for (let i = 0; i < h; i += 1.57)
    b.cone(light, [x, i + 0.109, z], r * 1.07, r * 1.07, 0.12);
  b.cone(light, [x, h - 0.12, z], r * 1.22, r, 0.26);
  b.cone(cloth, [x, h + 0.071, z], r * 1.19, r * 1.19, 0.189);
  b.cone(slate[0], [x, h + r * 1.45, z], 0, r * 1.41, r * 2.8);
  b.gem(gold, [x, h + r * 2.87, z], [0.087, 0.15, 0.087]);
  if (tier > 4) b.cone(brass, [x, h + r * 1.22, z], r * 0.87, r * 0.91, 0.065);
  for (let i = 0; i < 4; i++) {
    b.at([x, h - 0.79, z], [0, (i * PI) / 2, 0], () => {
      windowPane(b, 0, 0, r * 0.99, 0.142, 0.385, true);
    });
  }
}

function hall(b, level, h) {
  if (level <= 2) {
    lodge(b, 3.13, 2.95, h - 1.61, 1.61, level, level === 1 ? straw : slate);
    banner(b, 0, h - 0.49, 1.711, 0.62, 0.785);
    for (const s of sides) {
      torch(b, s * 0.715, 1.38, 1.69);
      if (level === 2) banner(b, 1.53 * s, 2.64, 1.544, 0.42, 1.32);
    }
    banner(b, 0, h + 0.14, -0.83, 1.05, 1.32, 0, true);
    return;
  }
  const eaves = h - 1.51;
  b.box(stone, [0, eaves / 2, 0], [2.96, eaves, 2.94]);
  for (let i = 0; i < 4; i++) {
    b.at([0, 0, 0], [0, (i * PI) / 2, 0], () => {
      b.at([0, 0, 1.47], [0, 0, 0], () => {
        masonry(b, 2.99, 2.4, 0.085, level);
        if (i === 0) {
          door(b, 0.071, 2.05, 1.17);
          for (const s of sides) torch(b, s * 0.91, 1.47, 0.21);
        }
        for (let l = eaves - 0.922; l > 2.5; l -= 1.67) {
          b.box(light, [0, l + 0.71, 0.03], [2.95, 0.134, 0.13]);
          for (const s of [-1, 0, 1])
            windowPane(b, s * 0.633, l, 0.036, 0.293, 0.647, true);
        }
        if (i % 2 === 0)
          banner(b, 0, eaves - 0.26, 0.21, 0.96, Math.min(3.6, eaves - 2.61));
      });
    });
  }
  roof(b, 3.31, 3.28, eaves, 1.5, slate);
  for (const s of sides)
    for (const d of sides) {
      turret(
        b,
        s * 1.37,
        eaves + (d > 0 ? -0.41 : 0.32),
        d * 1.36,
        0.399,
        level,
      );
    }
  if (level > 4) turret(b, 0, h + 0.21, -0.54, 0.691, level);
  banner(b, 0, h + (level > 4 ? 2.21 : 0.14), -0.54, 1.2, 1.42, 0, true);
}

function fort(b, type, l, h) {
  const tower = type === "tower",
    gate = type === "gate",
    wood = l < 3;
  const width = tower ? 2.58 : 4;
  const depth = tower ? 2.58 : 1.09;
  if (tower) {
    if (wood) {
      for (const x of sides)
        for (const z of sides) {
          b.box(beam, [x * 1.046, h / 2, z * 1.046], [0.245, h, 0.245]);
        }
      for (let i = 0; i < 4; i++)
        b.at([0, 0, 0], [0, (i * PI) / 2, 0], () => {
          for (const s of sides)
            b.rod(oak, [-s, 0.32, 1], [s, h - 0.4, 1], [0.165, 0.159]);
          b.box(pine, [0, h - 0.5, 1.12], [2.3, 0.27, 0.12]);
        });
    } else {
      masonry(b, 2.35, h, 2.35, l);
      for (let i = 0; i < 4; i++)
        b.at([0, 0, 0], [0, (i * PI) / 2, 0], () => {
          for (const s of sides)
            b.box(light, [s * 1.094, h / 2, 1.106], [0.259, h, 0.244]);
          windowPane(b, 0, h - 1.38, 1.19, 0.162, 0.507, true);
          if (i === 0) door(b, 1.24, 1.87);
          if (l > 3) b.box(light, [0, 2.3, 1.176], [2.38, 0.214, 0.145]);
        });
    }
  } else if (gate) {
    for (const s of sides) {
      b.at([s * 1.493, 0, 0], [0, 0, 0], () => {
        if (wood) b.box(oak, [0, h * 0.5, 0], [1, h, 1.183]);
        else masonry(b, 1, h, 1.18, l);
        for (const d of sides)
          b.at([0, 0, d * 0.623], [0, d > 0 ? 0 : PI, 0], () => {
            b.box(wood ? beam : light, [0, h - 0.46, 0.023], [1, 0.23, 0.169]);
            torch(b, 0, 1.97, 0.13);
          });
      });
      for (const d of sides) {
        b.box(
          beam,
          [s * 0.521, h * 0.417, d * 0.23],
          [0.992, h * 0.837, 0.125],
        );
        for (let j = 0; j < 4; j++)
          b.box(
            oak,
            [s * (0.125 + j * 0.24), h * 0.415, d * 0.309],
            [0.218, h * 0.825, 0.071],
          );
        for (let j = 0; j < 3; j++)
          b.box(
            charcoal,
            [s * 0.49, h * (0.12 + 0.27 * j), d * 0.354],
            [0.969, 0.128, 0.057],
          );
        b.gem(brass, [s * 0.195, 1.05, d * 0.399], [0.091, 0.136, 0.073]);
      }
    }
    b.box(wood ? beam : stone, [0, h * 0.9, 0], [2.12, h * 0.2, 1.12]);
    banner(b, 0, h + 0.62, 0.655, 0.64, 0.901);
  } else if (wood) {
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) / 3;
      b.cone(
        [oak, pine, 0x9d643b][i % 3],
        [x, (h - 0.091) / 2, 0],
        0.195,
        0.211,
        h - 0.091,
        7,
      );
      for (const s of sides)
        if (i % 2 === 0) {
          b.cone(
            i % 3 ? oak : pine,
            [x, h + 0.15, s * 0.459],
            0.145,
            0.175,
            0.35,
            6,
          );
          b.cone(0xd3a364, [x, h + 0.424, s * 0.459], 0, 0.145, 0.23, 6);
        }
    }
    for (const s of sides)
      for (const y of [0.46, h - 1]) {
        b.box(l === 1 ? beam : charcoal, [0, y, s * 0.19], [4, 0.219, 0.129]);
      }
  } else {
    masonry(b, 4, h, 1.04, l);
    b.box(light, [0, 0.25, 0], [4, 0.5, 1.163]);
    if (l >= 4)
      for (const s of sides) {
        b.box(light, [s * 1.77, h / 2, 0], [0.36, h, 1.24]);
        b.box(0xb7aea2, [0, h * 0.45, 0], [4, 0.191, 1.093]);
      }
  }
  b.box(wood ? beam : light, [0, h - 0.166, 0], [width, 0.319, depth + 0.15]);
  if (wood)
    for (let i = 0; i < 10; i++)
      b.box(
        oak,
        [width * ((i + 0.5) / 10 - 0.5), h - 0.008, 0],
        [width * 0.096, 0.039, depth + 0.1],
      );
  for (let i = 0; i < (tower ? 4 : 2); i++) {
    b.at([0, h, 0], [0, i * (tower ? PI / 2 : PI), 0], () => {
      const n = tower ? 3 : 5;
      if (wood) {
        b.box(beam, [0, 0.334, depth / 2], [width, 0.147, 0.136]);
        if (!tower && !gate) return;
      } else b.box(stone, [0, 0.104, depth / 2], [width, 0.221, 0.256]);
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) * width) / n - width / 2;
        b.box(
          wood ? oak : stone,
          [x, 0.31, depth / 2],
          [wood ? 0.151 : 0.481, 0.604, 0.235],
        );
        if (!wood)
          b.box(
            l === 5 ? brass : light,
            [x, 0.616, depth / 2],
            [0.543, 0.121, 0.296],
          );
      }
    });
  }
  if (tower) {
    banner(b, -1.105, h, -1.088, 0.971, 1.67, 0, true);
    for (const s of sides) torch(b, s * 1.11, h + 0.812, 1.08);
  }
  if (!tower && !gate && l > 3) banner(b, 0, h - 0.231, 0.726, 0.775, 1.442);
}

function plot(b, l) {
  b.box(0x735031, [0, 0.012, 0], [3.91, 0.083, 3.91]);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.39;
    b.box(0x92663b, [x, 0.069, 0], [0.297, 0.11, 3.63]);
    for (let j = 0; j < 7; j++) {
      const z = (j - 3) * 0.495,
        h = 0.335 + 0.104 * l + 0.066 * ((i * 7 + j * 13) % 5);
      if (i > 5 && j > 4) continue;
      b.cone(
        [0xd6a544, 0xeabb51, 0xc09536][(i + j) % 3],
        [x, h * 0.5, z],
        0.212,
        0.123,
        h,
        5,
        [0.049 * j - 0.137, 0, 0.15 * Math.sin(i)],
      );
      b.gem(0xf0c661, [x, h, z], [0.159, 0.183, 0.128]);
    }
  }
  for (const s of sides) {
    b.box(oak, [1.82 * s, 0.318, 0], [0.087, 0.119, 3.8]);
    for (const z of [-1.8, 0, 1.8])
      b.box(beam, [1.82 * s, 0.284, z], [0.118, 0.591, 0.116]);
  }
  crate(b, 1.19, 0.08, 1.29, 0.734, true);
  if (l > 1) crate(b, 1.21, 0.697, 1.26, 0.652, true);
}

function well(b, l, h) {
  b.cone(0x6da1a7, [0, 0.481, 0], 0.633, 0.633, 0.292, 12);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 12; i++) {
      b.at([0, 0, 0], [0, ((i + j * 0.5) * PI) / 6, 0], () => {
        b.box(
          brick[(i + j) % 6],
          [0, 0.147 + j * 0.262, 0.761],
          [0.412, 0.248, j === 2 ? 0.4 : 0.31],
        );
      });
    }
  for (const s of sides)
    b.box(beam, [s * 0.797, (h - 0.561) * 0.5, 0], [0.135, h - 0.56, 0.167]);
  b.rod(pine, [-1.06, 1.34, 0], [1.06, 1.34, 0], 0.109);
  b.rod(brass, [0.045, 1.27, 0.078], [0.045, 0.895, 0.078], 0.024);
  b.cone(oak, [0.045, 0.858, 0.078], 0.178, 0.134, 0.312);
  roof(b, 2.16, 1.61, h - 0.574, 0.574, l > 2 ? slate : straw, 3);
}

function windmill(b, l, h) {
  b.cone(0xe8cc9c, [0, (h - 1.17) / 2, 0], 0.805, 1.209, h - 1.17, 10);
  for (const y of [0.28, 1.88, h - 1.21]) {
    const r = 1.274 - (y / (h - 1.17)) * 0.398;
    b.cone(beam, [0, y, 0], r, r, 0.184, 10);
  }
  door(b, 1.107, 1.571, 0.743);
  b.cone(l > 1 ? slate[2] : straw[0], [0, h - 0.636, 0], 0.089, 1.22, 1.36, 10);
  b.rod(beam, [0, h - 2.089, 0.71], [0, h - 2.089, 1.64], 0.138);
  b.gem(brass, [0, h - 2.089, 1.69], [0.215, 0.228, 0.188]);
  for (let i = 0; i < 4; i++)
    b.at([0, h - 2.089, 1.57], [0, 0, (i * PI) / 2 + 0.61], () => {
      b.box(beam, [0, 0.991, 0], [0.099, 2.121, 0.124]);
      b.box(0xe7d9b1, [0.235, 1.27, -0.036], [0.46, 1.413, 0.045]);
      for (let j = 0; j < 4; j++)
        b.box(
          l > 3 ? brass : oak,
          [0.229, 0.613 + j * 0.44, 0],
          [0.516, 0.055, 0.047],
        );
    });
  crate(b, -1.16, 0, 0.96, 0.714, true);
  crate(b, -1.46, 0, 0.309, 0.564, true);
}

function market(b, l, h) {
  for (const s of sides) {
    for (const d of sides)
      b.box(
        beam,
        [s * 1.365, (h - 0.61) / 2, d * 1.104],
        [0.107, h - 0.51, 0.11],
      );
    for (let i = 0; i < 9; i++) {
      const c = i % 2 ? 0xead6ab : l > 2 ? cloth : 0x9d4434;
      const x = (i - 4) * 0.364;
      b.box(
        c,
        [x, h - 0.28, 0.67 * s],
        [0.367, 0.089, 1.509],
        [s * 0.412, 0, 0],
      );
      b.box(c, [x, h - 0.68, s * 1.343], [0.363, 0.221, 0.076]);
      b.face(c, [
        [x - 0.182, h - 0.79, s * 1.343],
        [x + 0.182, h - 0.79, s * 1.343],
        [x, h - 0.929, s * 1.343],
      ]);
    }
  }
  b.box(beam, [0, h + 0.058, 0], [3.47, 0.114, 0.115]);
  b.box(oak, [0, 0.39, 0.994], [2.58, 0.78, 0.811]);
  for (let j = 0; j < 9; j++) {
    b.box(pine, [(j - 4) * 0.283, 0.39, 1.402], [0.269, 0.732, 0.026]);
    for (let i = 0; i < 3; i++)
      b.gem(
        [0xc55536, 0xedb441, 0x8a9b46][Math.floor(j / 3)],
        [(j - 4) * 0.255, 0.85 + (i === 1 ? 0.101 : 0), 0.742 + 0.224 * i],
        [0.131, 0.137, 0.136],
      );
  }
  crate(b, -0.953, 0, -0.931, 0.831);
  crate(b, -0.444, 0, -0.169, 0.603, true);
  if (l > 2) banner(b, 1.417, h - 0.54, -1.066, 0.78, 0.796, 0, true);
}

function workshop(b, type, l, h) {
  if (type === "quarry") {
    b.box(0x827966, [0, 0.036, 0], [3.874, 0.136, 3.819]);
    for (let i = 0; i < 15; i++) {
      const x = ((i % 5) - 2) * 0.647,
        y = Math.floor(i / 5) * 0.217 + 0.263;
      b.gem(
        brick[i % 6],
        [x, y, -1.084 + Math.floor(i / 5) * 0.441],
        [0.38, 0.382 + (i % 3) * 0.264, 0.512],
        [i * 0.44, 0, i],
      );
    }
    b.rod(beam, [0.824, 0.039, 0.646], [0.824, h, 0.646], 0.145);
    b.rod(
      oak,
      [-1.255, h - 0.281, 0.646],
      [1.424, h - 0.281, 0.646],
      [0.163, 0.18],
    );
    b.rod(
      beam,
      [0.811, h - 1.272, 0.646],
      [-0.379, h - 0.283, 0.646],
      [0.174, 0.144],
    );
    b.rod(brass, [-1.039, h - 0.264, 0.642], [-1.039, 0.943, 0.642], 0.028);
    b.box(stone, [-1.039, 0.856, 0.642], [0.724, 0.41, 0.642]);
    b.box(pine, [-1.039, 0.868, 0.642], [0.145, 0.446, 0.685]);
    crate(b, 1.346, 0, 1.21, 0.661);
    return;
  }
  b.at([0, 0, -0.661], [0, 0, 0], () => {
    lodge(
      b,
      2.811,
      1.991,
      h - 1.12,
      1.12,
      l,
      type === "forge" ? slate : straw,
      false,
      false,
    );
    if (type === "forge") {
      b.box(
        0x69574a,
        [-0.86, (h + 0.214) / 2, -0.24],
        [0.635, h + 0.27, 0.592],
      );
      b.box(charcoal, [-0.86, h + 0.25, -0.24], [0.775, 0.215, 0.704]);
    }
  });
  if (type === "forge") {
    b.box(stone, [-0.851, 0.431, 1.016], [1.133, 0.861, 1.125]);
    b.box(
      0xff781c,
      [-0.851, 0.876, 1.016],
      [0.929, 0.161, 0.858],
      [0, 0, 0],
      true,
    );
    for (let i = 0; i < 5; i++)
      b.gem(
        i % 2 ? 0xff9e22 : 0xffd263,
        [-1.23 + 0.186 * i, 1.04, 1.1 + 0.122 * Math.sin(i * 3.51)],
        [0.132, 0.274 + (i % 2) * 0.149, 0.148],
        [0, 0, 0.23],
        true,
      );
    b.cone(oak, [0.994, 0.261, 1.202], 0.332, 0.409, 0.519, 8);
    b.box(charcoal, [0.994, 0.671, 1.202], [0.428, 0.33, 0.419]);
    b.box(0x595967, [0.994, 0.88, 1.202], [0.841, 0.161, 0.489]);
  } else {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3 - i; j++) {
        const y = 0.203 + 0.322 * i,
          z = 0.761 + j * 0.402 + i * 0.201;
        b.rod(
          [oak, beam, 0x735036][(i + j) % 3],
          [-1.536, y, z],
          [1.491, y, z],
          0.193,
        );
        for (const s of sides)
          b.rod(0xd1a169, [s * 1.541, y, z], [s * 1.564, y, z], 0.15);
      }
  }
}

export function makeBuilding(type, level = 1) {
  const id = type + level;
  if (!cached.has(id)) {
    const b = new Batch(),
      h = buildingHeight(type, level);
    switch (type) {
      case "hall":
        hall(b, level, h);
        break;
      case "wall":
      case "gate":
      case "tower":
        fort(b, type, level, h);
        break;
      case "farm":
        plot(b, level);
        break;
      case "well":
        well(b, level, h);
        break;
      case "mill":
        windmill(b, level, h);
        break;
      case "market":
        market(b, level, h);
        break;
      case "lumber":
      case "forge":
      case "quarry":
        workshop(b, type, level, h);
        break;
      case "house":
        lodge(
          b,
          2.865,
          2.648,
          h - 1.22,
          1.22,
          level,
          level < 3 ? straw : slate,
        );
        crate(b, -1.041, 0, 1.631, 0.618);
        if (level > 1) banner(b, 0, h - 0.484, 1.621, 0.446, 0.65);
        break;
      case "barracks":
        lodge(b, 3.22, 2.841, h - 1.036, 1.036, level, slate, false);
        for (const s of sides) {
          banner(b, s * 0.994, h - 0.76, 1.689, 0.651, 1.412);
          torch(b, s * 1.437, 1.414, 1.694);
        }
        banner(b, 0, h + 0.181, 0, 1.257, 1.096, 0, true);
        break;
      default:
        throw new Error("Unknown building " + type);
    }
    if (level >= 4 && !["tower", "wall", "gate", "hall"].includes(type)) {
      banner(b, -1.613, h * 0.46, -1.546, 0.811, 0.897, 0, true);
      b.rod(beam, [-1.613, 0.02, -1.546], [-1.613, h * 0.46, -1.546], 0.056);
    }
    const model = b.build();
    model.name = id;
    cached.set(id, model);
  }
  return cached.get(id).clone();
}
