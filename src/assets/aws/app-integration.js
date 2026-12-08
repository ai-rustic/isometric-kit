/**
 * Group 9 · Application Integration – Tích hợp ứng dụng (13 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–8)
 *   3. the group list `INTEGRATION_SERVICES`, in catalog order
 * Motifs: a message is a small box with an envelope on its sides; a row of
 * messages in a walled channel is a queue (SQS); one envelope fanning out
 * to many receivers is pub/sub (SNS); an arched bridge carrying event cubes
 * is EventBridge, and its Pipes, Scheduler and Schema Registry carry the
 * same pink bridge colour; a staircase of steps is a workflow (Step
 * Functions).
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, building } from "./props.js";

const group = "integration";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);
/** The group colour, used for the EventBridge family. */
const PINK = "aws-integration";

/* ---------- shared pieces ---------- */

/** Points of a circle (or arc) in a plane, angles in degrees. */
function ring(cx, cy, r, a0, a1, n = 16) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const a = (a0 + ((a1 - a0) * k) / n) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A full circle without the repeated closing point. */
const circle = (cx, cy, r, n = 24) => ring(cx, cy, r, 0, 360, n).slice(0, -1);

/** A line on the ground (or any level z), in world points relative to (cx, cy). */
function groundLine(ctx, cx, cy, z, d, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  return onFace(ctx, "top", cx, cy, z, `<path d="${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`);
}

/** A straight line between two world points, drawn in screen space. */
function line3(ctx, a, b, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  const p = ctx.P(...a), q = ctx.P(...b);
  return `<path d="M${f2(p[0])} ${f2(p[1])}L${f2(q[0])} ${f2(q[1])}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`;
}

/** A rod between two world points: dark outline, light core. */
function rod(ctx, a, b, core = "metal-top", w = 1.4) {
  return line3(ctx, a, b, { sw: w + 1.4 }) + line3(ctx, a, b, { color: core, sw: w });
}

/** An upright panel in the x–z plane; `draw(w, h)` fills its front face. */
function panel(ctx, { x, y, z, w, h, t = 1.6, material = "paperwhite", draw }) {
  let out = slab(ctx, { y, t, material, pts: [[x, z], [x + w, z], [x + w, z + h], [x, z + h]] });
  if (draw) out += onFace(ctx, "left", x, y + t, z + h, draw(w, h));
  return out;
}

/** Text lines on a face, starting at local (u, v). */
function textLines(ctx, u, v, w, n, gap = 4) {
  let f = "";
  for (let k = 0; k < n; k++) f += `<path d="M${u} ${f2(v + k * gap)}h${f2(w - (k % 3) * 3)}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
  return f;
}

/** An envelope drawn flat on a face, w × h, at local (u, v). */
function envelopeFace(ctx, u, v, w, h, fill = "paperwhite-top") {
  return `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(w)}" height="${f2(h)}" rx="0.6" ${ctx.paint({ fill, stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M${f2(u)} ${f2(v)}L${f2(u + w / 2)} ${f2(v + h * 0.58)}L${f2(u + w)} ${f2(v)}" ${ctx.paint({ stroke: "ink", sw: 0.6 })}/>`;
}

/** A message: a small box with an envelope on its two visible sides. */
function message(ctx, { x, y, z, s = 9, h = 7, material = "paperwhite" }) {
  let out = roundedBox(ctx, { x, y, z, w: s, d: s, h, r: 1, material });
  out += onFace(ctx, "left", x, y + s, z + h, envelopeFace(ctx, 1, 1, s - 2, h - 2, `${material}-left`));
  out += onFace(ctx, "right", x + s, y + s, z + h, envelopeFace(ctx, 1, 1, s - 2, h - 2, `${material}-right`));
  return out;
}

/** A person: a body and a head, 22·s tall. */
function person(ctx, { cx, cy, z, s = 1, shirt = "purple" }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
    sphere(ctx, { cx, cy, cz: z + 13 * s + 4.5 * s, r: 4.5 * s, fill: "skin-top" });
}

/** A lightning bolt standing in the x–z plane, (ox, oz) its lower tip. */
function bolt(ctx, { ox, y, oz, s = 1, t = 2, material = "yellow" }) {
  const P = [[0, 0], [10, 14], [5, 14], [9, 24], [-1, 24], [-4, 11], [2, 11]];
  return slab(ctx, { y, t, material, pts: P.map(([u, v]) => [ox + u * s, oz + v * s]) });
}

/** A database drum: discs stacked with a dark groove between them. */
function drum(ctx, { cx, cy, z, r, tiers = 2, th = 8, material = "blue" }) {
  let out = "", zz = z;
  for (let i = 0; i < tiers; i++) {
    out += cylinder(ctx, { cx, cy, z: zz, r, h: th, material });
    zz += th;
    if (i < tiers - 1) {
      out += cylinder(ctx, { cx, cy, z: zz, r: r - 1.2, h: 1.4, material: "charcoal" });
      zz += 1.4;
    }
  }
  return out;
}

/** A cloud standing in the x–z plane, (ox, oz) the middle of its flat base. */
function cloud(ctx, { ox, y, oz, s = 1, t = 4, material = "blue" }) {
  const P = [[-14, 0], [14, 0]]
    .concat(ring(14, 6, 6, -90, 90, 8).slice(1))
    .concat(ring(5, 11, 8, 10, 150, 10))
    .concat(ring(-8, 9, 7, 40, 200, 10))
    .concat(ring(-14, 5, 5, 140, 270, 6));
  return slab(ctx, { y, t, material, smooth: true, pts: P.map(([u, v]) => [ox + u * s, oz + v * s]) });
}

/* ---------- props ---------- */

function sqsProp(ctx, c) {
  // A row of messages waiting in a walled channel, the first one at the exit: a message queue.
  const z = c.z, x0 = c.x - 28, L = 50, y0 = c.y - 9, D = 18;
  let out = roundedBox(ctx, { x: x0, y: y0, z, w: L, d: D, h: 2, r: 1.5, material: "charcoal" });
  out += roundedBox(ctx, { x: x0, y: y0, z: z + 2, w: L, d: 2, h: 6, r: 0.6, material: "metal" });
  [["paperwhite", 0], ["yellow", 11], ["blue", 22], ["paperwhite", 33]].forEach(([m, u]) => {
    out += message(ctx, { x: x0 + 3 + u, y: y0 + 4, z: z + 2, s: 10, h: 8, material: m });
  });
  out += roundedBox(ctx, { x: x0, y: y0 + D - 2, z: z + 2, w: L, d: 2, h: 4, r: 0.6, material: "metal" });
  out += groundLine(ctx, x0 + L, c.y, z, "M1 0h6M4 -3L7 0L4 3", { color: "orange-left", sw: 1.8 });
  return out;
}

function snsProp(ctx, c) {
  // One envelope on a post fans out by dashed lines to a server, a phone and a mailbox: publish/subscribe.
  const z = c.z, hx = c.x + 8, hy = c.y - 10, top = [hx, hy, z + 15];
  let out = server(ctx, { x: c.x - 28, y: c.y + 4, z, w: 12, d: 12, h: 16, bays: 2 });
  out += cylinder(ctx, { cx: hx, cy: hy, z, r: 6, h: 3, material: "metal" });
  out += cylinder(ctx, { cx: hx, cy: hy, z: z + 3, r: 2, h: 12, material: "metal" });
  out += panel(ctx, { x: hx - 10, y: hy - 1, z: z + 15, w: 20, h: 14, t: 2.5, material: "orange", draw: (W, H) => envelopeFace(ctx, 1.5, 1.5, W - 3, H - 3) });
  out += line3(ctx, top, [c.x - 22, c.y + 10, z + 16], { sw: 1.2, dash: "2.5 2", opacity: 0.8 });
  out += line3(ctx, top, [c.x + 22, c.y - 2, z + 14], { sw: 1.2, dash: "2.5 2", opacity: 0.8 });
  out += line3(ctx, top, [c.x - 2, c.y + 20, z + 10], { sw: 1.2, dash: "2.5 2", opacity: 0.8 });
  // A phone on the right.
  out += panel(ctx, {
    x: c.x + 18, y: c.y - 4, z, w: 9, h: 15, t: 2, material: "charcoal",
    draw: (W, H) => `<rect x="1.2" y="1.6" width="${f2(W - 2.4)}" height="${f2(H - 4)}" rx="0.8" ${ctx.paint({ fill: "blue-top" })}/>` + envelopeFace(ctx, 2, 4, W - 4, 4),
  });
  // A mailbox in front.
  out += message(ctx, { x: c.x - 7, y: c.y + 15, z, s: 10, h: 9, material: "yellow" });
  return out;
}

function eventBridgeProp(ctx, c) {
  // An arched bridge carrying event cubes from one bank to the other: an event bus.
  const z = c.z, x0 = c.x - 28, y0 = c.y - 8, D = 16, H = 16, L = 56;
  let out = roundedBox(ctx, { x: x0, y: y0, z, w: 8, d: D, h: H, r: 1, material: "stone" });
  out += roundedBox(ctx, { x: x0 + L - 8, y: y0, z, w: 8, d: D, h: H, r: 1, material: "stone" });
  // The arch under the deck: a solid span with a half-ellipse opening, on the front side.
  const ax = L / 2 - 8, az = H - 5, open = [];
  for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI; open.push([c.x + ax * Math.cos(a), z + az * Math.sin(a)]); }
  const arch = [[x0 + 8, z + H], [x0 + L - 8, z + H]].concat(open);
  out += slab(ctx, { y: y0 + D - 2.5, t: 2, material: PINK, pts: arch });
  out += roundedBox(ctx, { x: x0, y: y0, z: z + H, w: L, d: D, h: 3, r: 1.5, material: PINK });
  [["orange", -20], ["teal", -5], ["purple", 10]].forEach(([m, u]) => {
    out += roundedBox(ctx, { x: c.x + u, y: c.y - 4, z: z + H + 3, w: 8, d: 8, h: 8, r: 1.2, material: m });
  });
  return out;
}

function pipesProp(ctx, c) {
  // An event source joined to a target drum by one pipe through a filter: a point-to-point link.
  const z = c.z, pz = z + 9, sx = c.x - 18, sy = c.y + 14, tx = c.x + 16, ty = c.y - 14;
  let out = rod(ctx, [sx, sy, pz], [tx, ty, pz], `${PINK}-top`, 4.5);
  out += cylinder(ctx, { cx: c.x - 1, cy: c.y, z: pz - 7, r: 6, h: 14, material: "purple" });
  out += onFace(ctx, "top", c.x - 1, c.y, pz + 7,
    `<path d="M-3.6 -3.6H3.6L0.8 0V3.6H-0.8V0Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>`);
  out += cylinder(ctx, { cx: c.x - 1, cy: c.y, z: z, r: 3, h: pz - 7 - z, material: "metal" });
  out += drum(ctx, { cx: tx, cy: ty, z, r: 10, tiers: 2, th: 9, material: "green" });
  // The source: an orange cube with a lightning mark.
  out += roundedBox(ctx, { x: sx - 9, y: sy - 9, z, w: 18, d: 18, h: 18, r: 2, material: "orange" });
  out += onFace(ctx, "left", sx - 9, sy + 9, z + 18,
    `<path d="M10 3L5 10H9L7 15L13 8H9Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.7 })}/>`);
  return out;
}

function schedulerProp(ctx, c) {
  // A wall calendar with one day marked and a clock in front: events sent on a schedule.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 24, y: c.y - 16, z, w: 4, d: 6, h: 8, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x + 6, y: c.y - 16, z, w: 4, d: 6, h: 8, r: 1, material: "charcoal" });
  out += panel(ctx, {
    x: c.x - 26, y: c.y - 12, z: z + 4, w: 38, h: 32, t: 2, material: "paperwhite",
    draw: (W, H) => {
      let f = `<rect x="0" y="0" width="${W}" height="7" ${ctx.paint({ fill: `${PINK}-top`, stroke: "ink", sw: 0.6 })}/>`;
      for (const u of [8, W - 10]) f += `<rect x="${u}" y="-2" width="2" height="5" rx="1" ${ctx.paint({ fill: "charcoal-top" })}/>`;
      const cw = (W - 4) / 6, rh = (H - 10) / 4;
      for (let r = 0; r < 4; r++) {
        for (let k = 0; k < 6; k++) {
          const marked = r === 2 && k === 3;
          f += `<rect x="${f2(2 + k * cw + 0.5)}" y="${f2(9 + r * rh + 0.5)}" width="${f2(cw - 1)}" height="${f2(rh - 1)}" rx="0.5" ${ctx.paint(marked ? { fill: "orange-top", stroke: "ink", sw: 0.6 } : { fill: "stone-left", stroke: "ink", sw: 0.3, opacity: 0.8 })}/>`;
        }
      }
      return f;
    },
  });
  // The clock, standing on a foot in front and to the right.
  const ox = c.x + 14, oy = c.y + 10, r = 11, oz = z + 3 + r;
  out += roundedBox(ctx, { x: ox - 6, y: oy - 2, z, w: 12, d: 6, h: 3, r: 1, material: "charcoal" });
  out += slab(ctx, { y: oy, t: 3, material: "red", pts: circle(ox, oz, r), smooth: true });
  out += onFace(ctx, "left", ox - r, oy + 3, oz + r,
    `<circle cx="${r}" cy="${r}" r="${f2(r * 0.78)}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>` +
    [0, 90, 180, 270].map((a) => `<circle cx="${f2(r + r * 0.62 * Math.cos(a * DEG))}" cy="${f2(r + r * 0.62 * Math.sin(a * DEG))}" r="0.7" ${ctx.paint({ fill: "ink" })}/>`).join("") +
    `<path d="M${r} ${r}V${f2(r - r * 0.55)}M${r} ${r}L${f2(r + r * 0.4)} ${f2(r + r * 0.2)}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`);
  return out;
}

function schemaRegistryProp(ctx, c) {
  // Schema sheets filed on a small bridge-coloured stand, with a stamp in front: registered event shapes.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 14, z, w: 36, d: 16, h: 5, r: 1.5, material: PINK });
  const sheet = (k, fill) => (W, H) => {
    let f = `<rect x="2" y="2" width="${W - 4}" height="3" rx="0.6" ${ctx.paint({ fill, stroke: "ink", sw: 0.4 })}/>`;
    const rows = [[3, 10], [6, 8], [6, 10], [3, 6], [6, 9]];
    rows.slice(0, 3 + k).forEach(([u, w], i) => {
      const v = 8.5 + i * 4;
      f += `<circle cx="${u + 1.5}" cy="${f2(v)}" r="1" ${ctx.paint({ fill: ["orange-top", "teal-top", "purple-top"][i % 3], stroke: "ink", sw: 0.3 })}/>`;
      f += `<path d="M${u + 4} ${f2(v)}h${w}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.5 })}/>`;
    });
    return f;
  };
  out += panel(ctx, { x: c.x - 22, y: c.y - 12, z: z + 5, w: 22, h: 28, t: 1.2, draw: sheet(2, "blue-top") });
  out += panel(ctx, { x: c.x - 16, y: c.y - 7, z: z + 5, w: 22, h: 26, t: 1.2, draw: sheet(1, "green-top") });
  out += panel(ctx, { x: c.x - 10, y: c.y - 2, z: z + 5, w: 22, h: 24, t: 1.2, draw: sheet(0, `${PINK}-top`) });
  // The stamp.
  const sx = c.x + 14, sy = c.y + 16;
  out += roundedBox(ctx, { x: sx - 7, y: sy - 5, z, w: 14, d: 10, h: 4, r: 1, material: "red" });
  out += cylinder(ctx, { cx: sx, cy: sy, z: z + 4, r: 2.2, h: 9, material: "charcoal" });
  out += sphere(ctx, { cx: sx, cy: sy, cz: z + 16, r: 4.2, fill: "charcoal-top" });
  return out;
}

function stepFunctionsProp(ctx, c) {
  // Three steps rising in order, dots counting each one, a check on the last: a workflow of steps.
  const z = c.z, y0 = c.y - 10, D = 20, W = 18;
  const steps = [["teal", 8], ["purple", 18], ["orange", 28]];
  let out = "";
  steps.forEach(([m, h], i) => {
    const x = c.x - 27 + i * W;
    out += roundedBox(ctx, { x, y: y0, z, w: W, d: D, h, r: 1.5, material: m });
    let dots = "";
    for (let k = 0; k <= i; k++) dots += `<circle cx="${f2(W / 2 + (k - i / 2) * 4.5)}" cy="${f2(Math.min(5, h / 2))}" r="1.5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.5 })}/>`;
    out += onFace(ctx, "left", x, y0 + D, z + h, dots);
    if (i < steps.length - 1) out += groundLine(ctx, x + W / 2, y0 + D / 2, z + h, "M-2 0h6M2 -2.5L5 0L2 2.5", { color: "ink", sw: 1.2, opacity: 0.6 });
  });
  const [sx, sy] = ctx.P(c.x + 18, c.y, z + 33);
  out += sphere(ctx, { cx: c.x + 18, cy: c.y, cz: z + 33, r: 4.6, fill: "green-top", shine: false });
  out += `<path d="M${f2(sx - 2.6)} ${f2(sy)}L${f2(sx - 0.6)} ${f2(sy + 2)}L${f2(sx + 2.8)} ${f2(sy - 2)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.4 })}/>`;
  return out;
}

function mqProp(ctx, c) {
  // A sorting cabinet of pigeonholes, envelopes in some, two more waiting in front: a message broker.
  const z = c.z, x = c.x - 24, y = c.y - 22, w = 40, d = 18, h = 34;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "red" });
  const cols = 4, rows = 3, cw = (w - 4) / cols, rh = (h - 4) / rows;
  const full = new Set([0, 3, 5, 6, 10]);
  let f = "";
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const u = 2 + k * cw, v = 2 + r * rh;
      f += `<rect x="${f2(u + 0.5)}" y="${f2(v + 0.5)}" width="${f2(cw - 1)}" height="${f2(rh - 1)}" rx="0.6" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.6 })}/>`;
      if (full.has(r * cols + k)) f += envelopeFace(ctx, u + 1.5, v + rh * 0.35, cw - 3, rh * 0.55);
    }
  }
  out += onFace(ctx, "left", x, y + d, z + h, f);
  out += message(ctx, { x: c.x - 26, y: c.y + 4, z, s: 10, h: 7, material: "yellow" });
  out += message(ctx, { x: c.x - 4, y: c.y + 10, z, s: 10, h: 7, material: "blue" });
  out += message(ctx, { x: c.x - 3, y: c.y + 11, z: z + 7, s: 8, h: 6, material: "paperwhite" });
  return out;
}

function swfProp(ctx, c) {
  // A coordinator server hands tasks by dashed lines to three workers, each with a task tile: a distributed process.
  const z = c.z, sx = c.x - 4, sy = c.y - 24, top = [sx + 7, sy + 7, z + 26];
  let out = server(ctx, { x: sx, y: sy, z, w: 14, d: 14, h: 26, bays: 3, material: "purple" });
  const workers = [[c.x - 20, c.y + 4, "teal"], [c.x + 20, c.y - 4, "orange"], [c.x + 4, c.y + 18, "green"]];
  for (const [wx, wy] of workers) out += line3(ctx, top, [wx, wy, z + 20], { sw: 1.2, dash: "2.5 2", opacity: 0.8 });
  for (const [wx, wy, m] of workers.sort((a, b) => a[0] + a[1] - b[0] - b[1])) {
    out += roundedBox(ctx, { x: wx + 4, y: wy - 9, z, w: 7, d: 7, h: 3, r: 1, material: m });
    out += person(ctx, { cx: wx, cy: wy, z, s: 0.9, shirt: m });
  }
  return out;
}

function appFlowProp(ctx, c) {
  // Data cubes flow from a cloud app on the left into a database on the right: SaaS to AWS.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 19, y: c.y + 8, z, w: 4, d: 4, h: 12, r: 1, material: "metal" });
  out += cloud(ctx, { ox: c.x - 16, y: c.y + 6, oz: z + 12, s: 0.85, material: "purple" });
  out += drum(ctx, { cx: c.x + 16, cy: c.y - 14, z, r: 10, tiers: 3, th: 7, material: "blue" });
  out += groundLine(ctx, c.x, c.y, z, "M-8 16C2 14 8 6 8 -4M5 -1L8 -5L11 -1", { color: `${PINK}-left`, sw: 2 });
  for (const [dx, dy, m] of [[-4, 12, "orange"], [4, 4, "yellow"]]) {
    out += roundedBox(ctx, { x: c.x + dx - 3, y: c.y + dy - 3, z, w: 6, d: 6, h: 6, r: 1.2, material: m });
  }
  return out;
}

function mwaaProp(ctx, c) {
  // A pinwheel on a post above a small chain of task tiles: workflows run by Apache Airflow.
  const z = c.z, px = c.x - 2, py = c.y - 8, hz = z + 34;
  // The chain of task tiles on the ground in front.
  let out = "";
  const tiles = [[-24, 14, "teal"], [-8, 18, "orange"], [8, 14, "green"]];
  out += groundLine(ctx, c.x, c.y, z + 2, "M-17 17L-12 19M-1 19L4 17", { sw: 1.2, opacity: 0.6 });
  out += roundedBox(ctx, { x: px - 5, y: py - 5, z, w: 10, d: 10, h: 3, r: 1.5, material: "charcoal" });
  out += roundedBox(ctx, { x: px - 1.5, y: py - 1.5, z: z + 3, w: 3, d: 3, h: hz - z - 3, r: 0.8, material: "metal" });
  const colors = ["teal", "orange", "aws-integration", "blue"];
  for (let k = 0; k < 4; k++) {
    const a = k * 90 * DEG, b = a + 90 * DEG, R = 14;
    const tip = [px + R * Math.cos(a), hz + R * Math.sin(a)];
    const side = [px + R * 0.62 * Math.cos(b - 20 * DEG), hz + R * 0.62 * Math.sin(b - 20 * DEG)];
    out += slab(ctx, { y: py + 1.5, t: 1.2, material: colors[k], pts: [[px, hz], tip, side] });
  }
  out += sphere(ctx, { cx: px, cy: py + 3, cz: hz, r: 2.2, fill: "charcoal-top" });
  for (const [dx, dy, m] of tiles) out += roundedBox(ctx, { x: c.x + dx, y: c.y + dy - 4, z, w: 8, d: 8, h: 3, r: 1, material: m });
  return out;
}

function b2bProp(ctx, c) {
  // Two company buildings swap a ruled order form along two arrows: business data interchange (EDI).
  const z = c.z;
  let out = building(ctx, { x: c.x + 8, y: c.y - 28, z, w: 18, d: 16, h: 14, wall: "stone", roof: "blue" });
  out += groundLine(ctx, c.x, c.y, z, "M-18 4C-18 -10 -10 -22 4 -22M1 -25L5 -22L1 -19", { color: "green-left", sw: 1.8 });
  out += groundLine(ctx, c.x, c.y, z, "M14 2C14 12 8 18 -2 18M1 15L-3 18L1 21", { color: "orange-left", sw: 1.8 });
  out += panel(ctx, {
    x: c.x - 4, y: c.y + 2, z, w: 14, h: 17, t: 1.4, material: "paperwhite",
    draw: (W, H) => {
      let f = `<rect x="2" y="2" width="${W - 4}" height="3" rx="0.5" ${ctx.paint({ fill: `${PINK}-top` })}/>`;
      for (let r = 0; r < 4; r++) f += `<path d="M2 ${f2(8 + r * 3)}h${W - 4}" ${ctx.paint({ stroke: "ink", sw: 0.5, opacity: 0.5 })}/>`;
      f += `<path d="M${f2(W * 0.45)} 6V${H - 3}" ${ctx.paint({ stroke: "ink", sw: 0.5, opacity: 0.5 })}/>`;
      return f;
    },
  });
  out += building(ctx, { x: c.x - 28, y: c.y + 10, z, w: 18, d: 16, h: 14, wall: "stone", roof: "red" });
  return out;
}

function appSyncProp(ctx, c) {
  // A ring of linked nodes around a pink hub, with a lightning bolt: GraphQL data, kept in sync live.
  const z = c.z, oy = c.y - 4, ox = c.x - 4, oz = z + 26, R = 14;
  let out = roundedBox(ctx, { x: ox - 6, y: oy - 5, z, w: 12, d: 10, h: 3, r: 1.5, material: "charcoal" });
  out += roundedBox(ctx, { x: ox - 1.5, y: oy - 1.5, z: z + 3, w: 3, d: 3, h: oz - R - z - 3, r: 0.8, material: "metal" });
  const nodes = Array.from({ length: 6 }, (_, k) => [ox + R * Math.cos((90 + k * 60) * DEG), oy, oz + R * Math.sin((90 + k * 60) * DEG)]);
  for (let k = 0; k < 6; k++) {
    out += rod(ctx, nodes[k], nodes[(k + 1) % 6], "metal-top", 1.2);
    out += rod(ctx, nodes[k], [ox, oy, oz], "metal-top", 1.2);
  }
  const fills = ["teal-top", "orange-top", "blue-top", "green-top", "purple-top", "yellow-top"];
  nodes.forEach((p, k) => { out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r: 3.4, fill: fills[k] }); });
  out += sphere(ctx, { cx: ox, cy: oy, cz: oz, r: 5.4, fill: `${PINK}-top` });
  out += bolt(ctx, { ox: c.x + 20, y: c.y - 6, oz: z, s: 0.9, material: "yellow" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsSqs = svc("sqs", "Amazon SQS", "Message queue", sqsProp, 10);
export const awsSns = svc("sns", "Amazon SNS", "Publish/subscribe messaging", snsProp, 29);
export const awsEventBridge = svc("eventbridge", "Amazon EventBridge", "Event bus", eventBridgeProp, 27);
export const awsEventBridgePipes = svc("eventbridge-pipes", "Amazon EventBridge Pipes", "Kết nối nguồn và đích sự kiện", pipesProp, 20);
export const awsEventBridgeScheduler = svc("eventbridge-scheduler", "Amazon EventBridge Scheduler", "Lập lịch sự kiện", schedulerProp, 36);
export const awsEventBridgeSchemaRegistry = svc("eventbridge-schema-registry", "Amazon EventBridge Schema Registry", "Quản lý schema sự kiện", schemaRegistryProp, 33);
export const awsStepFunctions = svc("step-functions", "AWS Step Functions", "Điều phối workflow", stepFunctionsProp, 38);
export const awsMq = svc("mq", "Amazon MQ", "Message broker", mqProp, 34);
export const awsSwf = svc("swf", "Amazon SWF", "Điều phối quy trình phân tán", swfProp, 26);
export const awsAppFlow = svc("appflow", "Amazon AppFlow", "Tích hợp SaaS và AWS", appFlowProp, 29);
export const awsMwaa = svc("mwaa", "Amazon MWAA", "Apache Airflow được quản lý", mwaaProp, 48);
export const awsB2bDataInterchange = svc("b2b-data-interchange", "AWS B2B Data Interchange", "Trao đổi dữ liệu EDI", b2bProp, 22);
export const awsAppSync = svc("appsync", "AWS AppSync", "GraphQL và API thời gian thực", appSyncProp, 44);

/** Group 9, catalog order. */
export const INTEGRATION_SERVICES = Object.freeze([
  awsSqs, awsSns, awsEventBridge, awsEventBridgePipes, awsEventBridgeScheduler, awsEventBridgeSchemaRegistry,
  awsStepFunctions, awsMq, awsSwf, awsAppFlow, awsMwaa, awsB2bDataInterchange, awsAppSync,
]);
