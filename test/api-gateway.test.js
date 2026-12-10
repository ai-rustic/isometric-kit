import { test } from "node:test";
import assert from "node:assert/strict";
import { createContext, awsApiGateway } from "../src/index.js";

/** Draws the gate; returns every filled path (screen polygon) and every packet top, in paint order. */
function draw(opts = {}) {
  const ctx = createContext({ theme: "light" });
  const item = awsApiGateway(opts);
  const svg = item.render(ctx);
  const red = ["top", "left", "right"].map((s) => ctx.color(`red-${s}`));
  const paths = [], packets = [];
  for (const m of svg.matchAll(/<path d="([^"]+)"([^>]*)>/g)) {
    const fill = m[2].match(/ ?fill="([^"]+)"/)?.[1];
    if (!fill || fill === "none" || !/^M[-\d. ML]+Z$/.test(m[1])) continue;
    const pts = [...m[1].matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((p) => [+p[1], +p[2]]);
    const [xs, ys] = [0, 1].map((i) => pts.map((p) => p[i]));
    paths.push({ at: m.index, pts, red: red.includes(fill), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) });
  }
  // A packet is a 6-unit cube: its top face is a 6 × 6 rect on a face plane.
  for (const m of svg.matchAll(/<g transform="matrix\(([^)]+)\)"><rect width="6" height="6"/g)) {
    const [a, b, c, d, e, f] = m[1].split(/[ ,]+/).map(Number);
    packets.push({ at: m.index, x: 3 * a + 3 * c + e, y: 3 * b + 3 * d + f });
  }
  return { ctx, item, paths, packets };
}

function inside([x, y], pts) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

for (const opts of [{}, { x: 40, y: -16 }]) {
  const label = JSON.stringify(opts);

  test(`API Gateway ${label}: the span is drawn after both pillars it rests on (COMP-961)`, () => {
    const { paths } = draw(opts);
    const span = paths.filter((p) => p.red && p.w > 25);
    const pillars = paths.filter((p) => p.red && p.w < 12 && p.h > 18);
    assert.ok(span.length >= 1, "the gate has a span");
    assert.ok(pillars.length >= 4, "two pillars, two visible walls each");
    const last = Math.max(...pillars.map((p) => p.at));
    for (const s of span) assert.ok(s.at > last, "a pillar is painted over the span");
  });

  test(`API Gateway ${label}: no packet is hidden by the gate (COMP-961)`, () => {
    const { paths, packets } = draw(opts);
    assert.ok(packets.length >= 3, `packets: ${packets.length}`);
    packets.forEach((p, i) => {
      const cover = paths.filter((q) => q.at > p.at && inside([p.x, p.y], q.pts));
      assert.equal(cover.length, 0, `packet ${i + 1} is covered`);
    });
  });

  test(`API Gateway ${label}: the drawing stays inside its box (COMP-961)`, () => {
    const { ctx, item, paths } = draw(opts);
    const { x, y, z, w, d, h } = item.box;
    const corners = [x, x + w].flatMap((X) => [y, y + d].flatMap((Y) => [z, z + h].map((Z) => ctx.P(X, Y, Z))));
    for (const i of [0, 1]) {
      const lim = corners.map((c) => c[i]), all = paths.flatMap((p) => p.pts.map((q) => q[i]));
      assert.ok(Math.min(...all) >= Math.min(...lim) && Math.max(...all) <= Math.max(...lim), `axis ${i}`);
    }
  });
}
