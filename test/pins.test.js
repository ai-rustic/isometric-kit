import { test } from "node:test";
import assert from "node:assert/strict";
import { createContext } from "../src/index.js";
import { row, contacts, pinAt } from "../src/assets/shared/pins.js";
import { pinCentre } from "./helpers/pin-centre.js";

const layout = contacts([
  row({ ids: ["VCC", null, "R/W", "LED+"], from: [-9, 14, 3], step: [6, 0, 0], kinds: { VCC: "power" } }),
  row({ ids: ["A-"], from: [10, -5, 8], step: [0, 2, 0], kind: "passive", look: "round" }),
]);
const item = { box: { x: 100, y: 40, z: 0, w: 56, d: 56, h: 20 }, pins: layout.pins };

test("row and contacts give named pins in order", () => {
  assert.deepEqual(layout.pins, [
    { id: "VCC", kind: "power", at: [-9, 14, 3] },
    { id: "R/W", kind: "signal", at: [3, 14, 3] },
    { id: "LED+", kind: "signal", at: [9, 14, 3] },
    { id: "A-", kind: "passive", at: [10, -5, 8] },
  ]);
});

test("pinAt gives the world point, and changing it does not change the data", () => {
  const p = pinAt(item, "VCC");
  assert.deepEqual(p, [119, 82, 3]);
  p[2] += 5;
  assert.deepEqual(pinAt(item, "VCC"), [119, 82, 3]);
  assert.throws(() => { layout.pins[0].at[2] = 9; }, TypeError);
});

test("pinAt explains a wrong id and an item without pins", () => {
  assert.throws(() => pinAt(item, "vcc"), /Unknown pin "vcc".*VCC, R\/W, LED\+, A-/);
  assert.throws(() => pinAt({ box: item.box }, "VCC"), /has no pins/);
  assert.throws(() => pinAt({ box: item.box, pins: [] }, "VCC"), /has no pins/);
  assert.throws(() => pinAt(undefined, "VCC"), /has no pins/);
});

test("contacts rejects duplicate ids and unknown kinds", () => {
  const one = { ids: ["GND"], from: [0, 0, 0], step: [1, 0, 0] };
  assert.throws(() => contacts([row(one), row(one)]), /Duplicate pin id "GND"/);
  assert.throws(() => contacts([row({ ...one, kind: "analog" })]), /Unknown pin kind "analog"/);
});

test("every look is centred on its point, and unnamed contacts carry no data-pin", () => {
  const ctx = createContext({ theme: "light" });
  for (const look of ["top", "left", "right", "round"]) {
    const l = contacts([row({ ids: ["R/W", null], from: [4, -7, 9], step: [3, 0, 0], look })]);
    const svg = l.draw(ctx, { x: 28, y: 28, z: 0 });
    assert.equal(svg.match(/data-pin=/g).length, 1);
    assert.equal(svg.match(/<path /g).length, 2);
    const [sx, sy] = pinCentre(svg, "R/W");
    const [px, py] = ctx.P(32, 21, 9);
    assert.ok(Math.hypot(sx - px, sy - py) < 0.05, look);
  }
});

test("draw can paint one row only", () => {
  const svg = layout.draw(createContext({ theme: "light" }), { x: 0, y: 0, z: 0 }, 1);
  assert.deepEqual([...svg.matchAll(/data-pin="([^"]*)"/g)].map((m) => m[1]), ["A-"]);
});

test("a pin under its own component says so, other pins have no such key", () => {
  const { pins } = contacts([row({ ids: ["A", "B"], from: [0, 0, 0], step: [1, 0, 0], under: ["B"] })]);
  assert.deepEqual(pins, [{ id: "A", kind: "signal", at: [0, 0, 0] }, { id: "B", kind: "signal", at: [1, 0, 0], under: true }]);
});
