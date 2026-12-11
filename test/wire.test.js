import { test } from "node:test";
import assert from "node:assert/strict";
import { wire, packet, buildScene, CATALOG } from "../src/index.js";

const scene = (o, items = []) => buildScene([...items, wire(o)], { idPrefix: "t", theme: "light" });
const part = (svg, name) => svg.match(new RegExp(`<path class="iso-wire-${name}" d="M([^"]*)"([^>]*)>`));
const points = (d) => d.split("L").map((p) => p.split(" ").map(Number));
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;

test("a wire runs unbroken from one point exactly to the other", () => {
  const from = [10, 20, 14], to = [90, -15, 0];
  const { svg, ctx } = scene({ from, to });
  const run = points(part(svg, "core")[1]);
  assert.ok(near(run[0], ctx.P(...from)), "starts on the first point");
  assert.ok(near(run.at(-1), ctx.P(...to)), "ends on the second point");
  assert.doesNotMatch(svg, /stroke-dasharray/);
  for (const name of ["edge", "core"]) assert.match(part(svg, name)[2], /stroke-linecap="butt"/, `the ${name} does not stick out past the plug`);
});

test("a wire is drawn above the solids, in the colour of its tone", () => {
  const { svg } = scene({ from: [8, 8, 16], to: [60, 8, 16], tone: "blue" }, [packet({ x: 0, y: 0, s: 16 })]);
  assert.ok(svg.indexOf("iso-wire") > svg.indexOf("iso-packet"));
  assert.match(part(svg, "core")[2], /stroke="#a9cbee"/);
  assert.match(part(scene({ from: [0, 0, 0], to: [50, 0, 0] }).svg, "core")[2], /stroke="#ec6b5b"/, "red by default");
});

test("lift bends the wire, and the frame holds all of it", () => {
  for (const lift of [0, 30, -20]) {
    const { svg, width, height } = scene({ from: [0, 0, 10], to: [70, 0, 10], lift });
    for (const [x, y] of points(part(svg, "core")[1])) assert.ok(x > 2 && y > 2 && x < width - 2 && y < height - 2, `lift ${lift}`);
  }
});

test("a wire between two points at the same place does not break the drawing", () => {
  assert.doesNotMatch(scene({ from: [5, 5, 5], to: [5, 5, 5], lift: 0 }).svg, /NaN|undefined|Infinity/);
});

test("a wire takes steps, an id and attributes like the arrow, and is in the General catalog", () => {
  const it = wire({ from: [0, 0, 0], to: [9, 0, 0], steps: [2], id: "w", attrs: 'data-x="1"' });
  assert.deepEqual([it.steps, it.id, it.attrs, it.kind, it.layer], [[2], "w", 'data-x="1"', "wire", "overlay"]);
  for (const name of ["jumper-wire-male-female", "jumper-wire-male-male", "jumper-wire-female-female"]) assert.ok(name in CATALOG, name);
});

test("the two ends are male or female, in the order from, to", () => {
  const from = [0, 0, 0], to = [80, 0, 0];
  const at = (svg, name) => [...svg.matchAll(new RegExp(`<path class="iso-wire-${name}" d="M([^"]*)"`, "g"))].map((m) => points(m[1])[0]);
  for (const [ends, male] of [["female-female", []], ["male-male", [from, to]], ["male-female", [from]], ["female-male", [to]]]) {
    const { svg, ctx } = scene({ from, to, ends });
    const pins = at(svg, "pin"), sockets = at(svg, "socket");
    assert.deepEqual([pins.length, sockets.length], [male.length, 2 - male.length], ends);
    male.forEach((p, n) => assert.ok(near(pins[n], ctx.P(...p)), `${ends}: the tip of the metal pin is on the point`));
    [from, to].filter((p) => !male.includes(p)).forEach((p, n) => assert.ok(near(sockets[n], ctx.P(...p)), `${ends}: the socket opens on the point`));
  }
  assert.equal(scene({ from, to }).svg, scene({ from, to, ends: "female-female" }).svg, "female on both ends by default");
  assert.throws(() => wire({ from, to, ends: "male" }), /Unknown wire ends "male".*male-female/);
});

test("the plugs of a short wire never overlap", () => {
  for (const ends of ["male-male", "female-female"]) {
    const { svg, ctx } = scene({ from: [0, 0, 0], to: [12, 0, 0], lift: 0, ends });
    const [a, b] = [...svg.matchAll(/<path class="iso-wire-plug" d="M([^"]*)"/g)].map((m) => points(m[1]).at(-1)[0]);
    assert.ok(a < b, `${ends}: ${a} < ${b}`);
    assert.ok(a > ctx.P(0, 0, 0)[0]);
  }
});
