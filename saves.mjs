import * as R from "./realm.mjs";
import { SIEGES } from "./campaign.mjs";
import { councilFor } from "./counsel.mjs";

const fields = {
  town: [
    "version",
    "n",
    "people",
    "morale",
    "tax",
    "stock",
    "guards",
    "buildings",
    "skills",
    "radius",
    "serial",
    "renown",
    "routes",
    "choices",
    "roll",
    "victories",
  ],
  plot: ["id", "type", "x", "z", "rot", "level", "staff", "hp", "maxHp"],
  guard: [
    "id",
    "role",
    "trait",
    "rank",
    "name",
    "order",
    "x",
    "z",
    "injured",
    "served",
  ],
  record: ["name", "n", "fate"],
  choice: ["n", "index"],
};
const skillCaps = new Map(
  Object.values(R.tracks)
    .flat()
    .map(([key, , cap]) => [key, cap]),
);
const plotTypes = Object.keys(R.buildings);
const guardRoles = Object.keys(R.roles);

function check(condition) {
  // Never echo untrusted keys, values or JSON parser excerpts into the UI.
  if (!condition) throw new Error("Invalid Greyhaven campaign data.");
}
function object(value, keys) {
  check(value !== null && typeof value === "object" && !Array.isArray(value));
  if (keys)
    check(
      Object.keys(value).length === keys.length &&
        keys.every((k) => Object.hasOwn(value, k)),
    );
}
function list(value, limit) {
  check(Array.isArray(value) && value.length <= limit);
}
function integer(value, min = 0, max = 1_000_000_000) {
  check(Number.isSafeInteger(value) && value >= min && value <= max);
}
function name(value) {
  check(typeof value === "string" && value.length <= 64);
  const plain = value.normalize("NFC");
  check(/^[\p{L}][\p{L}\p{M}]*(?:[ ’'-][\p{L}][\p{L}\p{M}]*)*$/u.test(plain));
  return plain;
}

// Imported positions belong to the permanent planning grid. Battle actors,
// their animation state and combat-only building fields are never serialized.
export function parseSave(text) {
  check(typeof text === "string" && text.length <= 4 * 1024 * 1024);
  let t;
  try {
    t = JSON.parse(text);
  } catch {
    throw new Error("Unreadable Greyhaven campaign file.");
  }
  object(t, fields.town);
  if (t.version !== 1) throw new Error("Unsupported Greyhaven save version.");
  integer(t.n, 1, SIEGES + 1);
  integer(t.people, 4, 12000);
  integer(t.morale, 10, 100);
  integer(t.tax, 0, R.taxRates.length - 1);
  integer(t.radius, 16, 40);
  integer(t.serial, 2);
  integer(t.renown);
  integer(t.victories);
  object(t.stock, R.resources);
  for (const key of R.resources) integer(t.stock[key]);
  object(t.skills);
  for (const [key, rank] of Object.entries(t.skills)) {
    check(skillCaps.has(key));
    integer(rank, 0, skillCaps.get(key));
  }

  const usedIds = new Set(),
    usedPlots = new Set();
  function location(item) {
    integer(item.id, 1, t.serial - 1);
    check(!usedIds.has(item.id));
    usedIds.add(item.id);
    for (const coordinate of [item.x, item.z]) {
      integer(coordinate, -t.radius, t.radius);
      check(coordinate % 4 === 0);
    }
  }
  list(t.buildings, 441);
  check(t.buildings.length > 0);
  for (const [i, b] of t.buildings.entries()) {
    object(b, fields.plot);
    location(b);
    const plot = b.x + 128 * b.z;
    check(!usedPlots.has(plot));
    usedPlots.add(plot);
    check(plotTypes.includes(b.type));
    integer(b.rot, 0, 1);
    if (i === 0) {
      check(b.id === 1 && b.type === "hall" && b.x === 0 && b.z === 0);
      integer(b.level, 1, 8);
      check(
        t.radius === 16 + 4 * Math.min(b.level - 1, 6) &&
          t.n >= R.sizeCost[b.level],
      );
    } else {
      check(b.type !== "hall");
      integer(b.level, 1, Math.min(5, R.level(t) + 1));
    }
    check(b.maxHp === R.maxHp(t, b));
    integer(b.hp, i === 0 ? 1 : 0, b.maxHp);
    integer(b.staff, 0, b.hp ? R.maxStaff(b) : 0);
  }
  check(R.idle(t) >= 0);
  // Housing, posts and trade capacity may have been lost in the last battle.
  // The game handles these shortages and retains the player's assignments.
  list(t.guards, 48);
  for (const g of t.guards) {
    object(g, fields.guard);
    location(g);
    g.name = name(g.name);
    check(guardRoles.includes(g.role));
    check(["wise", "swift", "strong"].includes(g.trait));
    check(["watch", "hold", "fire"].includes(g.order));
    integer(g.rank, 1, 10);
    integer(g.injured, 0, 2);
    integer(g.served, 0, 59);
  }
  list(t.routes, R.routes.length);
  for (const route of t.routes) integer(route, 0, R.routes.length - 1);
  check(new Set(t.routes).size === t.routes.length);
  list(t.choices, SIEGES);
  let previous = 0;
  for (const c of t.choices) {
    object(c, fields.choice);
    integer(c.n, previous + 1, Math.min(t.n, SIEGES));
    const petition = councilFor(c.n);
    check(petition);
    integer(c.index, 0, petition.options.length - 1);
    previous = c.n;
  }
  list(t.roll, SIEGES * 48);
  for (const record of t.roll) {
    object(record, fields.record);
    record.name = name(record.name);
    integer(record.n, 1, t.n - 1);
    check(["Retired", "Fell in battle"].includes(record.fate));
  }
  return t;
}
