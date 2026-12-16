import * as R from "./realm.mjs";
export function garrison(n) {
  const t = R.founding();
  t.skirmish = true;
  if (n === 1) return t;
  const capital = n === 440;
  const radius = capital ? 24 : 20;
  t.n = n;
  t.morale = 92;
  t.renown = 42;
  t.stock = R.costs(9900, 1320, 540, 460);
  t.buildings.length = 1;
  t.buildings[0].level = capital ? 8 : 6;
  R.frontiers(t);
  for (const group of Object.values(R.tracks))
    for (const [id, , limit] of group)
      t.skills[id] = capital ? limit : Math.ceil(limit * 0.78);
  function put(type, x, z, level, rot = 0) {
    const b = R.build(t, type, x, z, rot, true);
    b.level = level;
    return b;
  }
  for (let x = -radius; x <= radius; x += 4)
    for (let z = -radius; z <= radius; z += 4) {
      const a = Math.abs(x),
        b = Math.abs(z);
      if (Math.max(a, b) === radius) {
        const s = Math.min(a, b);
        const type =
          s === radius || s === 4 || s === 16
            ? "tower"
            : s === 0
              ? "gate"
              : "wall";
        put(type, x, z, capital ? 5 : 3, b === radius ? 0 : 1);
      } else if ((a || b) && a && b && a < radius - 4 && b < radius - 4) {
        if (capital && Math.max(a, b) === 12) {
          put(a === b ? "tower" : "wall", x, z, 4, b === 12 ? 0 : 1);
        } else if (!(a === 8 && b === 8)) {
          const list = [
            "house",
            "barracks",
            "farm",
            "forge",
            "well",
            "market",
            "mill",
            "lumber",
            "quarry",
            "house",
          ];
          put(
            list[Math.abs(x * 3 + z * 7 + (x * z) / 4 + 5) % list.length],
            x,
            z,
            2 + ((a + b) % 3),
          );
        }
      }
    }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) put("barracks", x * 8, z * 8, 4);
  t.people = R.capacity(t);
  for (const b of t.buildings) b.staff = Math.min(R.idle(t), R.maxStaff(b));
  R.frontiers(t);
  const posts = t.buildings.filter(
    (b) =>
      b.type === "tower" ||
      b.type === "gate" ||
      (b.type === "wall" && Math.abs(b.z) === radius),
  );
  for (const [i, b] of posts.slice(0, capital ? 32 : 24).entries()) {
    const g = R.enlist(t, i % 5 === 1 ? "guard" : "ranger");
    Object.assign(g, { rank: capital ? 10 : 7, x: b.x, z: b.z });
  }
  for (let i = 0; i < 6; i++) {
    const g = R.enlist(t, i % 2 ? "fire" : "guard");
    Object.assign(g, { rank: 7, x: 0, z: i * 4 - 12 || 4 });
  }
  t.stock = R.costs(900, 1200, 810, 670);
  return t;
}
