import test from "node:test";
import assert from "node:assert/strict";
import { SIEGES, siegeFor } from "../campaign.mjs";

const campaign = Array.from({ length: SIEGES }, (_, i) => siegeFor(i + 1));

test("the chronicle spans thirteen generations and 520 individually titled scenes", () => {
  assert.equal(SIEGES, 520);
  for (const field of ["title", "story", "chapter", "warden"]) {
    const entries = campaign.map((m) => m[field]);
    assert.ok(entries.every((value) => value?.trim()));
    assert.equal(
      new Set(entries).size,
      ["title", "story"].includes(field) ? 520 : 13,
    );
  }
  for (const m of campaign) {
    assert.equal(m.book, Math.ceil(m.n / 40));
    assert.equal(m.year, 1110 + Math.floor((m.n - 1) / 2));
    assert.ok(["Avel", "Veyr", "Norwick"].includes(m.rival));
    assert.ok(["clear", "rain", "mist", "snow"].includes(m.weather));
    assert.ok(m.story.length <= 240);
    assert.ok(m.title.length <= 24);
    assert.equal(Boolean(m.boss), m.n % 40 === 0);
    assert.equal(Boolean(m.epilogue), m.n === SIEGES);
    assert.deepEqual(Object.keys(m.reward), ["gold", "wood", "stone", "food"]);
    assert.ok(
      Object.values(m.reward).every(
        (value) => Number.isInteger(value) && value > 0,
      ),
    );
  }
});

test("solo opening, escalating threats and a final assault", () => {
  const first = campaign[0];
  assert.equal(first.weather, "clear");
  assert.deepEqual(
    first.spawns.map((a) => a.kind),
    ["raider", "raider", "raider", "raider", "torch"],
  );
  assert.ok(first.spawns.every((a) => a.side === "north"));
  assert.equal(first.spawns.at(-1).at, 20);
  assert.equal(
    campaign.find((m) => m.spawns.some((a) => a.kind === "hunter")).n,
    7,
  );
  assert.equal(
    campaign.find((m) => m.spawns.some((a) => a.kind === "brute")).n,
    13,
  );
  assert.equal(campaign.at(-1).spawns.length, 200);
  assert.equal(campaign.at(-1).spawns.at(-1).at, 260);
});

test("every attack has valid positions, ordered arrivals, distinct reports and a respite", () => {
  for (const m of campaign) {
    assert.equal(m.spawns[0].side, m.direction);
    assert.equal(
      m.spawns.filter((a) => a.kind === "chief").length,
      m.boss ? 1 : 0,
    );
    assert.ok(m.spawns.length <= 200);
    let last = -1;
    for (const a of m.spawns) {
      assert.ok(a.at > last && a.at <= 260, "bad arrival in siege " + m.n);
      assert.ok(
        ["raider", "hunter", "brute", "torch", "chief"].includes(a.kind),
      );
      assert.ok(["north", "south", "east", "west"].includes(a.side));
      assert.ok(Math.abs(a.offset) <= 1);
      last = a.at;
    }
    assert.equal(m.stages.length, m.n === 1 ? 2 : 3);
    assert.equal(m.stages[0].at, 0);
    assert.equal(new Set(m.stages.map((s) => s.title)).size, m.stages.length);
    for (const stage of m.stages) {
      assert.ok(stage.title.length <= 40 && stage.story.length <= 100);
      assert.ok(m.spawns.some((a) => a.at === stage.at));
      const previous = m.spawns.findLast((a) => a.at < stage.at);
      if (previous) assert.ok(stage.at - previous.at >= (m.n > 19 ? 19 : 8));
    }
  }
});

test("retrying reproduces each mission in fresh objects", () => {
  for (const m of campaign) {
    const copy = siegeFor(m.n);
    assert.deepEqual(copy, m);
    assert.notEqual(copy.spawns[0], m.spawns[0]);
    assert.notEqual(copy.stages[0], m.stages[0]);
  }
  for (const invalid of [-1, 0, 1.3, "1", NaN, 521]) {
    assert.throws(() => siegeFor(invalid), RangeError);
  }
});
