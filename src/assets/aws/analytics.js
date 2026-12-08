/**
 * Group 8 · Analytics & Big Data – Phân tích dữ liệu lớn (26 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      item of this group is listed in groups 1–7)
 *   3. the group list `ANALYTICS_SERVICES`, in catalog order
 * Motifs: a spark over a cluster is EMR (Spark, Hadoop), a barrel-roofed
 * warehouse is Redshift, a magnifier over a chart is OpenSearch, a ribbon of
 * data blocks on the ground is a Kinesis stream, a board of partition rows
 * is a Kafka topic (MSK), a glue bottle is Glue, a lake is the data lake, a
 * walled room is a clean room. A serverless variant floats over a dashed
 * ring (as Fargate and Aurora Serverless do).
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab, crate } from "./props.js";

const group = "analytics";
const DEG = Math.PI / 180;
const f2 = (n) => n.toFixed(2);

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

/** The serverless mark: a dashed ring on the ground, centred on (cx, cy). */
const floatRing = (ctx, cx, cy, z, r = 18) =>
  groundLine(ctx, cx, cy, z, `M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0`, { sw: 1.4, dash: "3 2.5", opacity: 0.7 });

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

/** A spark: a star of rays standing in the x–z plane, centred on (ox, oz). */
function spark(ctx, { ox, y, oz, r, rays = 8, t = 3, material = "orange" }) {
  const P = [];
  for (let i = 0; i < rays * 2; i++) {
    const a = (90 + (i * 180) / rays) * DEG, R = i % 2 ? r * 0.42 : r;
    P.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  return slab(ctx, { y, t, material, pts: P });
}

/** A gear standing in the x–z plane, centred on (ox, oz). */
function gear(ctx, { ox, y, oz, r, t = 3, teeth = 8, material = "metal" }) {
  const P = [];
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = ((i * 360) / n) * DEG, R = i % 4 < 2 ? r : r * 0.78;
    P.push([ox + R * Math.cos(a), oz + R * Math.sin(a)]);
  }
  let out = slab(ctx, { y, t, material, pts: P });
  out += onFace(ctx, "left", ox - r, y + t, oz + r,
    `<circle cx="${r}" cy="${r}" r="${f2(r * 0.3)}" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/**
 * A magnifying glass standing in the x–z plane: (ox, oz) is the centre of
 * the lens, the handle runs down to the right by L. `draw(r)` adds marks
 * inside the lens (local units, lens centre at (r, r)).
 */
function magnifier(ctx, { ox, y, oz, r, L, rim = "metal", handle = "charcoal-top", draw }) {
  const a = Math.SQRT1_2;
  let out = rod(ctx, [ox + r * a, y + 1.2, oz - r * a], [ox + r * a + L, y + 1.2, oz - r * a - L], handle, 3);
  out += slab(ctx, { y, t: 2.5, material: rim, pts: circle(ox, oz, r), smooth: true });
  let f = `<circle cx="${r}" cy="${r}" r="${f2(r * 0.76)}" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.8, opacity: 0.9 })}/>`;
  if (draw) f += draw(r);
  f += `<path d="M${f2(r * 0.5)} ${f2(r * 0.75)}A${f2(r * 0.5)} ${f2(r * 0.5)} 0 0 1 ${f2(r * 0.85)} ${f2(r * 0.45)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.3, opacity: 0.7 })}/>`;
  out += onFace(ctx, "left", ox - r, y + 2.5, oz + r, f);
  return out;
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
const drumH = (tiers, th) => tiers * th + (tiers - 1) * 1.4;

/** A small object shelf (S3): a cabinet whose front face is a grid of cells. */
function miniShelf(ctx, { x, y, z, w, d, h, cols = 2, rows = 3, material = "charcoal" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material });
  const cw = (w - 4) / cols, rh = (h - 4) / rows, fills = ["orange-top", "blue-top", "green-top", "yellow-top", "teal-top", "red-top"];
  let f = "";
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const u = 2 + k * cw, v = 2 + r * rh;
      f += `<rect x="${f2(u)}" y="${f2(v)}" width="${f2(cw - 1)}" height="${f2(rh - 1)}" rx="0.6" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.5 })}/>`;
      f += `<rect x="${f2(u + cw * 0.25)}" y="${f2(v + rh * 0.3)}" width="${f2(cw * 0.45)}" height="${f2(rh * 0.6)}" rx="0.6" ${ctx.paint({ fill: fills[(r * cols + k) % fills.length], stroke: "ink", sw: 0.4 })}/>`;
    }
  }
  out += onFace(ctx, "left", x, y + d, z + h, f);
  return out;
}

/** A person: a body and a head, 22·s tall. */
function person(ctx, { cx, cy, z, s = 1, shirt = "purple" }) {
  return cylinder(ctx, { cx, cy, z, r: 5 * s, h: 13 * s, material: shirt }) +
    sphere(ctx, { cx, cy, cz: z + 13 * s + 4.5 * s, r: 4.5 * s, fill: "skin-top" });
}

/** A coin: a short gold cylinder with a ring on its top. */
function coin(ctx, { cx, cy, z, r = 6, h = 2 }) {
  return cylinder(ctx, { cx, cy, z, r, h, material: "yellow" }) +
    onFace(ctx, "top", cx, cy, z + h, `<circle r="${f2(r * 0.62)}" ${ctx.paint({ stroke: "orange-left", sw: 0.9 })}/>`);
}

/** A padlock standing in the x–z plane, (x, z) its lower left. */
function padlock(ctx, { x, y, z, s = 1, material = "yellow" }) {
  const w = 14 * s, h = 11 * s, R = 4.4 * s, b = 1.8 * s;
  const ox = x + w / 2, oz = z + h;
  const shackle = ring(ox, oz, R, 0, 180, 14).concat(ring(ox, oz, R - b, 180, 0, 14));
  let out = slab(ctx, { y: y + 1, t: 1.6, material: "metal", pts: shackle, smooth: true });
  out += roundedBox(ctx, { x, y, z, w, d: 4 * s, h, r: 1.2, material });
  out += onFace(ctx, "left", x, y + 4 * s, z + h,
    `<circle cx="${f2(w / 2)}" cy="${f2(h * 0.4)}" r="${f2(1.6 * s)}" ${ctx.paint({ fill: "charcoal-top" })}/>` +
    `<path d="M${f2(w / 2)} ${f2(h * 0.4)}V${f2(h * 0.72)}" ${ctx.paint({ stroke: "charcoal-top", sw: 1.4 })}/>`);
  return out;
}

/**
 * A barrel-roofed warehouse: low walls, a curved roof, a roller door on the
 * front (left) face. Height is h + roof.
 */
function warehouse(ctx, { x, y, z, w, d, h, roof = 10, wall = "stone", top = "red" }) {
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1, material: wall });
  const arcPts = [];
  for (let k = 0; k <= 16; k++) {
    const a = (k / 16) * Math.PI;
    arcPts.push([x - 1 + (w + 2) / 2 + ((w + 2) / 2) * Math.cos(a), z + h + roof * Math.sin(a)]);
  }
  out += slab(ctx, { y: y - 1, t: d + 2, material: top, pts: arcPts, smooth: true });
  // Ribs across the roof end.
  let door = `<rect x="${f2(w * 0.3)}" y="${f2(h * 0.3)}" width="${f2(w * 0.4)}" height="${f2(h * 0.7)}" ${ctx.paint({ fill: "metal-left", stroke: "ink", sw: 0.8 })}/>`;
  for (let k = 1; k < 5; k++) door += `<path d="M${f2(w * 0.3)} ${f2(h * 0.3 + (k * h * 0.7) / 5)}h${f2(w * 0.4)}" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>`;
  for (const u of [3, w - 8]) door += `<rect x="${u}" y="${f2(h * 0.3)}" width="5" height="4" rx="0.6" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, door);
  return out;
}

/** A partition board: rows of message cells filled from the left (a Kafka topic). */
function topicBoard(ctx, { x, y, z, w = 40, h = 26, material = "charcoal", fills = [6, 4, 5] }) {
  const colors = ["orange-top", "teal-top", "purple-top"];
  return panel(ctx, {
    x, y, z, w, h, t: 2.5, material,
    draw: (W, H) => {
      const rows = fills.length, rh = (H - 4) / rows, n = 7, cw = (W - 4) / n;
      let f = "";
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < n; k++) {
          const filled = k < fills[r];
          f += `<rect x="${f2(2 + k * cw + 0.4)}" y="${f2(2 + r * rh + 0.6)}" width="${f2(cw - 0.8)}" height="${f2(rh - 1.2)}" rx="0.6" ${ctx.paint(filled ? { fill: colors[r], stroke: "ink", sw: 0.5 } : { fill: "panel-left", stroke: "ink", sw: 0.4, opacity: 0.8 })}/>`;
        }
      }
      return f;
    },
  });
}
const BOARD_LEGS = 6;
function topicOnLegs(ctx, { x, y, z, w = 40, h = 26, fills }) {
  let out = "";
  for (const u of [4, w - 10]) out += roundedBox(ctx, { x: x + u, y: y - 3, z, w: 6, d: 8, h: BOARD_LEGS, r: 1, material: "metal" });
  out += topicBoard(ctx, { x, y, z: z + BOARD_LEGS, w, h, fills });
  return out;
}

/** A ribbon of data blocks lying on the ground, flowing along +x. */
function streamRibbon(ctx, { x, y, z, len = 52, wid = 12, lanes = 2, material = "teal", blocks = ["orange", "yellow", "purple", "orange", "green"] }) {
  let out = roundedBox(ctx, { x, y, z, w: len, d: wid, h: 1.5, r: 2, material });
  let f = "";
  for (let k = 1; k < lanes; k++) f += `<path d="M2 ${f2((k * wid) / lanes)}h${len - 4}" ${ctx.paint({ stroke: "paperwhite-top", sw: 0.8, dash: "3 2", opacity: 0.8 })}/>`;
  out += onFace(ctx, "top", x, y, z + 1.5, f);
  blocks.forEach((m, k) => {
    const lane = k % lanes, bx = x + 4 + k * ((len - 12) / Math.max(1, blocks.length - 1)), by = y + (lane + 0.5) * (wid / lanes) - 2.5;
    out += roundedBox(ctx, { x: bx, y: by, z: z + 1.5, w: 5, d: 5, h: 5, r: 1, material: m });
  });
  return out;
}

/** An ID card standing in the x–z plane: a face and lines. */
function idCard(ctx, { x, y, z, w = 20, h = 14, material = "paperwhite", shirt = "purple-top" }) {
  return panel(ctx, {
    x, y, z, w, h, t: 1.6, material,
    draw: (W, H) =>
      `<rect x="2" y="2" width="${f2(W * 0.36)}" height="${H - 4}" rx="1" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.5 })}/>` +
      `<circle cx="${f2(2 + W * 0.18)}" cy="${f2(H * 0.4)}" r="${f2(H * 0.15)}" ${ctx.paint({ fill: "skin-top", stroke: "ink", sw: 0.5 })}/>` +
      `<path d="M${f2(2 + W * 0.04)} ${H - 2}a${f2(W * 0.14)} ${f2(H * 0.22)} 0 0 1 ${f2(W * 0.28)} 0Z" ${ctx.paint({ fill: shirt, stroke: "ink", sw: 0.5 })}/>` +
      textLines(ctx, f2(W * 0.48), H * 0.32, W * 0.46, 3, 3),
  });
}

/** A walled room seen from above: floor and four low walls. */
function room(ctx, { x, y, z, w, d, rim = 7, material = "paperwhite", floor = "stone" }) {
  let back = roundedBox(ctx, { x, y, z, w, d, h: 2, r: 1.5, material: floor });
  const t = 2.4, Z = z + 2;
  back += roundedBox(ctx, { x, y, z: Z, w, d: t, h: rim, r: 0.6, material });
  back += roundedBox(ctx, { x, y: y + t, z: Z, w: t, d: d - t, h: rim, r: 0.6, material });
  return {
    back,
    front: () =>
      roundedBox(ctx, { x: x + w - t, y: y + t, z: Z, w: t, d: d - t, h: rim, r: 0.6, material }) +
      roundedBox(ctx, { x, y: y + d - t, z: Z, w: w - t, d: t, h: rim, r: 0.6, material }),
  };
}

/** A small neural network standing in the x–z plane. */
function network(ctx, { cx, y, z, layers = [2, 3, 2], dx = 7, dz = 6, r = 2, colors = ["purple-top", "teal-top", "orange-top"] }) {
  const most = Math.max(...layers);
  const nodes = layers.map((n, i) => Array.from({ length: n }, (_, j) => [cx + (i - (layers.length - 1) / 2) * dx, y, z + (j + (most - n) / 2) * dz]));
  let out = "";
  for (let i = 0; i + 1 < nodes.length; i++) {
    for (const a of nodes[i]) for (const b of nodes[i + 1]) out += line3(ctx, a, b, { color: "ink", sw: 0.9, opacity: 0.6 });
  }
  nodes.forEach((col, i) => { for (const p of col) out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r, fill: colors[i % colors.length] }); });
  return out;
}

/* ---------- props ---------- */

function athenaProp(ctx, c) {
  // A result table with one row picked out, in front of a shelf of objects: SQL on files in S3.
  const z = c.z;
  let out = miniShelf(ctx, { x: c.x + 4, y: c.y - 26, z, w: 22, d: 14, h: 32, cols: 2, rows: 3 });
  out += line3(ctx, [c.x + 4, c.y - 12, z + 20], [c.x - 4, c.y + 2, z + 20], { color: "orange-left", sw: 1.4, dash: "2.5 2" });
  out += panel(ctx, {
    x: c.x - 28, y: c.y + 2, z, w: 28, h: 30, material: "paperwhite",
    draw: (W, H) => {
      let f = `<rect x="2" y="2" width="${W - 4}" height="4.4" rx="0.6" ${ctx.paint({ fill: "purple-top", stroke: "ink", sw: 0.5 })}/>`;
      for (let r = 0; r < 5; r++) {
        const v = 7.4 + r * 4.4;
        if (r === 2) f += `<rect x="2" y="${f2(v)}" width="${W - 4}" height="4" rx="0.6" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.5 })}/>`;
        f += `<path d="M2 ${f2(v + 4)}h${W - 4}" ${ctx.paint({ stroke: "ink", sw: 0.5, opacity: 0.4 })}/>`;
      }
      f += `<path d="M${f2(W * 0.38)} 2V${H - 2}M${f2(W * 0.68)} 2V${H - 2}" ${ctx.paint({ stroke: "ink", sw: 0.5, opacity: 0.4 })}/>`;
      return f;
    },
  });
  return out;
}

function emrProp(ctx, c) {
  // A cluster of three servers with a spark above: Spark and Hadoop on a cluster.
  const z = c.z, s = 16, h = 20;
  let out = server(ctx, { x: c.x - 28, y: c.y + 4, z, w: s, d: s, h, bays: 2 });
  out += server(ctx, { x: c.x + 4, y: c.y - 28, z, w: s, d: s, h, bays: 2 });
  out += line3(ctx, [c.x - 20, c.y + 12, z + h], [c.x, c.y, z + h + 2], { sw: 1, opacity: 0.6 });
  out += line3(ctx, [c.x + 12, c.y - 20, z + h], [c.x, c.y, z + h + 2], { sw: 1, opacity: 0.6 });
  out += server(ctx, { x: c.x - 8, y: c.y - 8, z, w: s, d: s, h: h + 4, bays: 2, material: "purple" });
  out += spark(ctx, { ox: c.x, y: c.y, oz: z + h + 16, r: 11 });
  return out;
}

function emrServerlessProp(ctx, c) {
  // The EMR spark floats over a dashed ring with small workers under it: Spark without servers.
  const z = c.z;
  let out = floatRing(ctx, c.x, c.y, z, 20);
  for (const [dx, dy] of [[-12, 6], [6, -12], [-2, -2]]) {
    out += roundedBox(ctx, { x: c.x + dx - 3, y: c.y + dy - 3, z: z + 4, w: 6, d: 6, h: 6, r: 1.2, material: "purple" });
  }
  out += spark(ctx, { ox: c.x - 2, y: c.y - 2, oz: z + 26, r: 13 });
  return out;
}

function redshiftProp(ctx, c) {
  // A barrel-roofed warehouse with crates of data at its door: a data warehouse.
  const z = c.z;
  let out = warehouse(ctx, { x: c.x - 26, y: c.y - 26, z, w: 46, d: 30, h: 18, roof: 12 });
  out += crate(ctx, { x: c.x - 28, y: c.y + 8, z, s: 10, material: "yellow" });
  out += crate(ctx, { x: c.x - 28, y: c.y + 18, z, s: 10, material: "orange" });
  out += crate(ctx, { x: c.x - 27, y: c.y + 19, z: z + 10, s: 8, material: "blue" });
  return out;
}

function redshiftServerlessProp(ctx, c) {
  // A smaller warehouse floats over a dashed ring: a warehouse without servers.
  const z = c.z, hover = 5;
  let out = floatRing(ctx, c.x, c.y, z, 22);
  out += warehouse(ctx, { x: c.x - 18, y: c.y - 14, z: z + hover, w: 34, d: 24, h: 14, roof: 10 });
  return out;
}

function quickSightProp(ctx, c) {
  // A dashboard board with a line and a pie, and 3D bars in front: business charts.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 22, y: c.y - 16, z, w: 6, d: 6, h: 10, r: 1, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x + 12, y: c.y - 16, z, w: 6, d: 6, h: 10, r: 1, material: "charcoal" });
  out += panel(ctx, {
    x: c.x - 27, y: c.y - 12, z: z + 8, w: 50, h: 30, t: 2.5, material: "charcoal",
    draw: (W, H) =>
      `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="1" ${ctx.paint({ fill: "paperwhite-top" })}/>` +
      `<path d="M5 20L11 14L16 17L22 8L27 11" ${ctx.paint({ stroke: "blue-left", sw: 1.6 })}/>` +
      `<path d="M5 24H28M5 6V24" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.5 })}/>` +
      `<circle cx="38" cy="14" r="7" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.6 })}/>` +
      `<path d="M38 14V7A7 7 0 0 1 44.6 16.3Z" ${ctx.paint({ fill: "orange-top", stroke: "ink", sw: 0.6 })}/>`,
  });
  [[10, "blue"], [16, "green"], [7, "orange"], [20, "purple"]].forEach(([h, m], k) => {
    out += roundedBox(ctx, { x: c.x - 22 + k * 10, y: c.y + 10, z, w: 7, d: 7, h, r: 1.2, material: m });
  });
  return out;
}

function openSearchProp(ctx, c) {
  // A magnifier in front of a chart of matches: search and analyse data.
  const z = c.z;
  let out = panel(ctx, {
    x: c.x - 26, y: c.y - 16, z, w: 32, h: 34, material: "paperwhite",
    draw: (W, H) => {
      let f = "";
      [10, 18, 13, 24, 16].forEach((h, k) => {
        f += `<rect x="${3 + k * 5.4}" y="${H - 3 - h}" width="4" height="${h}" rx="0.6" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.5 })}/>`;
      });
      return f + `<path d="M2 ${H - 3}H${W - 2}" ${ctx.paint({ stroke: "ink", sw: 0.7 })}/>`;
    },
  });
  out += magnifier(ctx, {
    ox: c.x + 6, y: c.y + 6, oz: z + 22, r: 11, L: 12, rim: "blue",
    draw: (r) => `<path d="M${f2(r - 5)} ${f2(r + 3)}L${f2(r - 1.5)} ${f2(r - 1)}L${f2(r + 1.5)} ${f2(r + 1.5)}L${f2(r + 5)} ${f2(r - 3.5)}" ${ctx.paint({ stroke: "orange-left", sw: 1.4 })}/>`,
  });
  return out;
}

function openSearchServerlessProp(ctx, c) {
  // The OpenSearch magnifier floats over a dashed ring: search without servers.
  const z = c.z;
  let out = floatRing(ctx, c.x, c.y, z, 20);
  out += magnifier(ctx, {
    ox: c.x - 5, y: c.y, oz: z + 28, r: 12, L: 12, rim: "blue",
    draw: (r) => [[-5, 3, 4], [-1, 0, 7], [3, -3, 10]].map(([u, , h]) =>
      `<rect x="${f2(r + u - 1)}" y="${f2(r + 4 - h)}" width="2.6" height="${h}" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.4 })}/>`).join(""),
  });
  return out;
}

function cloudSearchProp(ctx, c) {
  // A magnifier held up to a cloud: a search engine run for you in the cloud.
  const z = c.z, s = 1.1;
  const P = [[-14, 0], [14, 0]]
    .concat(ring(14, 6, 6, -90, 90, 8).slice(1))
    .concat(ring(5, 11, 8, 10, 150, 10))
    .concat(ring(-8, 9, 7, 40, 200, 10))
    .concat(ring(-14, 5, 5, 140, 270, 6));
  let out = roundedBox(ctx, { x: c.x - 16, y: c.y - 18, z, w: 6, d: 6, h: 12, r: 1, material: "metal" });
  out += slab(ctx, { y: c.y - 14, t: 4, material: "blue", smooth: true, pts: P.map(([u, v]) => [c.x - 10 + u * s, z + 10 + v * s]) });
  out += magnifier(ctx, { ox: c.x + 10, y: c.y + 8, oz: z + 20, r: 10, L: 10, rim: "orange" });
  return out;
}

function kinesisStreamsProp(ctx, c) {
  // A ribbon of data blocks flows into a small gate: data streamed in real time.
  const z = c.z;
  let out = streamRibbon(ctx, { x: c.x - 28, y: c.y - 8, z, len: 44, wid: 14, lanes: 2 });
  out += roundedBox(ctx, { x: c.x + 14, y: c.y - 12, z, w: 6, d: 4, h: 20, r: 1, material: "purple" });
  out += roundedBox(ctx, { x: c.x + 14, y: c.y + 8, z, w: 6, d: 4, h: 20, r: 1, material: "purple" });
  out += roundedBox(ctx, { x: c.x + 14, y: c.y - 12, z: z + 20, w: 6, d: 24, h: 4, r: 1, material: "purple" });
  return out;
}

function kinesisVideoProp(ctx, c) {
  // A video camera sends a strip of film frames along the ground: streaming video.
  const z = c.z;
  // The film strip lying on the ground, toward the right of the screen.
  const fx = c.x - 6, fy = c.y - 8, fl = 34, fw = 12;
  let out = roundedBox(ctx, { x: fx, y: fy, z, w: fl, d: fw, h: 1.2, r: 1, material: "charcoal" });
  let film = "";
  for (let k = 0; k < 4; k++) {
    film += `<rect x="${f2(2 + k * 8)}" y="2.6" width="6.4" height="${fw - 5.2}" rx="0.6" ${ctx.paint({ fill: ["blue-top", "teal-top", "yellow-top", "green-top"][k], stroke: "ink", sw: 0.4 })}/>`;
  }
  for (let k = 0; k < 11; k++) film += `<rect x="${f2(1 + k * 3)}" y="0.6" width="1.4" height="1.2" ${ctx.paint({ fill: "paperwhite-top" })}/><rect x="${f2(1 + k * 3)}" y="${f2(fw - 1.8)}" width="1.4" height="1.2" ${ctx.paint({ fill: "paperwhite-top" })}/>`;
  out += onFace(ctx, "top", fx, fy, z + 1.2, film);
  // The camera on the left: a body, a lens tube toward +x, a viewfinder.
  const bx = c.x - 28, by = c.y + 2, bw = 20, bd = 14, bh = 16;
  out += roundedBox(ctx, { x: bx, y: by, z, w: bw, d: bd, h: bh, r: 2.5, material: "red" });
  out += roundedBox(ctx, { x: bx + 4, y: by + 3, z: z + bh, w: 8, d: 8, h: 4, r: 1.2, material: "charcoal" });
  out += onFace(ctx, "right", bx + bw, by + bd, z + bh,
    `<circle cx="${bd / 2}" cy="${bh / 2}" r="5.5" ${ctx.paint({ fill: "metal-right", stroke: "ink", sw: 0.9 })}/>` +
    `<circle cx="${bd / 2}" cy="${bh / 2}" r="3.2" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.6 })}/>`);
  out += onFace(ctx, "left", bx, by + bd, z + bh,
    `<circle cx="4" cy="4" r="1.6" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.5 })}/>` +
    `<path d="M8 4h8M4 9h12" ${ctx.paint({ stroke: "ink", sw: 0.7, opacity: 0.5 })}/>`);
  return out;
}

function firehoseProp(ctx, c) {
  // A hydrant feeds a hose whose stream lands on a shelf: delivering streamed data to storage.
  const z = c.z;
  const hx = c.x - 18, hy = c.y + 12;
  let out = miniShelf(ctx, { x: c.x + 6, y: c.y - 26, z, w: 20, d: 14, h: 26, cols: 2, rows: 3 });
  // The hose: a thick curve on the ground from the hydrant toward the shelf.
  out += groundLine(ctx, hx, hy, z, "M0 0C10 4 18 -6 22 -18", { sw: 4.4 });
  out += groundLine(ctx, hx, hy, z, "M0 0C10 4 18 -6 22 -18", { color: "red-top", sw: 2.6 });
  // Drops flying from the nozzle to the shelf.
  for (const [dx, dy, dz] of [[6, -22, 8], [9, -26, 13], [10, -30, 17]]) {
    out += sphere(ctx, { cx: hx + dx + 4, cy: hy + dy, cz: z + dz, r: 1.4, fill: "blue-top", shine: false });
  }
  out += roundedBox(ctx, { x: hx + 20, y: hy - 22, z, w: 5, d: 5, h: 5, r: 1.4, material: "metal" });
  // The hydrant.
  out += cylinder(ctx, { cx: hx, cy: hy, z, r: 7, h: 3, material: "red" });
  out += cylinder(ctx, { cx: hx, cy: hy, z: z + 3, r: 5, h: 16, material: "red" });
  out += cylinder(ctx, { cx: hx, cy: hy, z: z + 19, r: 6, h: 2, material: "red" });
  out += sphere(ctx, { cx: hx, cy: hy, cz: z + 23, r: 4.4, fill: "red-top" });
  out += roundedBox(ctx, { x: hx + 4, y: hy - 2, z: z + 9, w: 5, d: 4, h: 4, r: 1, material: "metal" });
  return out;
}

function flinkProp(ctx, c) {
  // A stream ribbon runs through a turning gear: processing a stream as it flows.
  const z = c.z;
  let out = streamRibbon(ctx, { x: c.x - 28, y: c.y - 6, z, len: 56, wid: 12, lanes: 1, material: "purple", blocks: ["orange", "orange", "teal", "teal", "teal"] });
  out += roundedBox(ctx, { x: c.x - 4, y: c.y - 14, z, w: 8, d: 6, h: 6, r: 1, material: "charcoal" });
  out += gear(ctx, { ox: c.x, y: c.y - 12, oz: z + 18, r: 14, teeth: 9, material: "orange" });
  return out;
}

function mskProp(ctx, c) {
  // A board of partition rows, each filled with messages in order: a Kafka topic.
  const z = c.z;
  let out = topicOnLegs(ctx, { x: c.x - 22, y: c.y - 4, z, w: 44, h: 30, fills: [6, 4, 5] });
  return out;
}

function mskServerlessProp(ctx, c) {
  // The topic board floats over a dashed ring: Kafka without servers.
  const z = c.z;
  let out = floatRing(ctx, c.x, c.y, z, 20);
  out += topicBoard(ctx, { x: c.x - 18, y: c.y - 1, z: z + 8, w: 36, h: 24, fills: [5, 3, 4] });
  return out;
}

function mskConnectProp(ctx, c) {
  // A topic board plugged by cables into a database and a shelf: Kafka Connect.
  const z = c.z;
  let out = drum(ctx, { cx: c.x - 18, cy: c.y + 16, z, r: 8, tiers: 2, th: 7 });
  out += topicOnLegs(ctx, { x: c.x - 10, y: c.y - 14, z, w: 30, h: 22, fills: [5, 3, 4] });
  out += groundLine(ctx, c.x - 12, c.y + 10, z, "M0 0C6 -6 10 -10 12 -20", { color: "orange-left", sw: 2 });
  out += roundedBox(ctx, { x: c.x - 2, y: c.y - 12, z, w: 4, d: 4, h: 3, r: 1, material: "orange" });
  out += miniShelf(ctx, { x: c.x + 14, y: c.y - 6, z, w: 12, d: 10, h: 18, cols: 1, rows: 3 });
  return out;
}

function glueProp(ctx, c) {
  // A glue bottle joins a blue block to an orange block: joining and moving data (ETL).
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 28, y: c.y + 4, z, w: 18, d: 18, h: 14, r: 2, material: "blue" });
  out += roundedBox(ctx, { x: c.x - 10, y: c.y + 4, z, w: 18, d: 18, h: 14, r: 2, material: "orange" });
  out += onFace(ctx, "top", c.x - 12, c.y + 4, z + 14, `<path d="M0 2C2 6 -1 10 2 16" ${ctx.paint({ stroke: "paperwhite-top", sw: 3 })}/><path d="M0 2C2 6 -1 10 2 16" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.6 })}/>`);
  // The bottle, behind and to the right.
  const bx = c.x + 12, by = c.y - 12;
  out += cylinder(ctx, { cx: bx, cy: by, z, r: 9, h: 22, material: "paperwhite" });
  out += onFace(ctx, "left", bx - 6.3, by + 6.3, z + 16, `<rect x="0" y="0" width="12.6" height="8" rx="1" ${ctx.paint({ fill: "teal-top", stroke: "ink", sw: 0.5 })}/>`);
  out += cylinder(ctx, { cx: bx, cy: by, z: z + 22, r: 5, h: 3, material: "orange" });
  out += cylinder(ctx, { cx: bx, cy: by, z: z + 25, r: 2.6, h: 6, material: "orange" });
  out += cylinder(ctx, { cx: bx, cy: by, z: z + 31, r: 1.2, h: 3, material: "orange" });
  return out;
}

function dataBrewProp(ctx, c) {
  // A pot of data brewing, stirred with a spoon, bubbles rising: preparing data by eye.
  const z = c.z, px = c.x - 4, py = c.y - 4;
  let out = cylinder(ctx, { cx: px, cy: py, z, r: 17, h: 3, material: "charcoal" });
  out += cylinder(ctx, { cx: px, cy: py, z: z + 3, r: 16, h: 18, material: "teal" });
  out += onFace(ctx, "top", px, py, z + 21, `<circle r="13.5" ${ctx.paint({ fill: "purple-top", stroke: "ink", sw: 0.6 })}/>`);
  for (const [dx, dy, dz, r, m] of [[-4, 2, 24, 2.4, "orange"], [3, -5, 27, 2, "yellow"], [-1, -2, 31, 1.6, "green"]]) {
    out += sphere(ctx, { cx: px + dx, cy: py + dy, cz: z + dz, r, fill: `${m}-top` });
  }
  out += rod(ctx, [px + 4, py + 4, z + 21], [px + 16, py + 14, z + 40], "yellow-top", 2.4);
  for (const k of [-1, 1]) {
    out += roundedBox(ctx, { x: px - 18 + (k + 1) * 15.5, y: py - 2, z: z + 15, w: 5, d: 4, h: 3, r: 1, material: "charcoal" });
  }
  return out;
}

function dataCatalogProp(ctx, c) {
  // A card-catalogue cabinet with one drawer pulled out: the list of every table.
  const z = c.z, x = c.x - 22, y = c.y - 22, w = 40, d = 24, h = 32;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "yellow" });
  const cols = 3, rows = 3, cw = (w - 4) / cols, rh = (h - 4) / rows;
  let f = "";
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      if (r === 1 && k === 1) continue;
      const u = 2 + k * cw, v = 2 + r * rh;
      f += `<rect x="${f2(u + 0.5)}" y="${f2(v + 0.5)}" width="${f2(cw - 1)}" height="${f2(rh - 1)}" rx="0.8" ${ctx.paint({ fill: "yellow-left", stroke: "ink", sw: 0.7 })}/>`;
      f += `<rect x="${f2(u + cw / 2 - 3)}" y="${f2(v + 2)}" width="6" height="3" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.4 })}/>`;
      f += `<rect x="${f2(u + cw / 2 - 2.5)}" y="${f2(v + rh - 4)}" width="5" height="1.6" rx="0.8" ${ctx.paint({ fill: "charcoal-left" })}/>`;
    }
  }
  f += `<rect x="${f2(2 + cw + 0.5)}" y="${f2(2 + rh + 0.5)}" width="${f2(cw - 1)}" height="${f2(rh - 1)}" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", x, y + d, z + h, f);
  // The pulled-out drawer with cards standing in it.
  const dx = x + 2 + cw + 1, dz = z + 2 + rh + 1.5, dw = cw - 2;
  out += roundedBox(ctx, { x: dx, y: y + d, z: dz, w: dw, d: 10, h: rh - 4, r: 0.8, material: "yellow" });
  for (let k = 0; k < 3; k++) out += panel(ctx, { x: dx + 1.5, y: y + d + 1.5 + k * 2.6, z: dz + rh - 4, w: dw - 3, h: 3 + (k === 1 ? 2 : 0), t: 0.8, material: k === 1 ? "blue" : "paperwhite" });
  out += onFace(ctx, "left", dx, y + d + 10, dz + rh - 4,
    `<rect x="${f2(dw / 2 - 2.5)}" y="${f2((rh - 4) / 2 - 0.8)}" width="5" height="1.6" rx="0.8" ${ctx.paint({ fill: "charcoal-left" })}/>`);
  return out;
}

function lakeFormationProp(ctx, c) {
  // A lake ringed by stones, with a flag and a padlock on its shore: building and governing a data lake.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x - 2, cy: c.y, z, r: 25, h: 3, material: "stone" });
  out += onFace(ctx, "top", c.x - 2, c.y, z + 3,
    `<ellipse rx="20" ry="20" ${ctx.paint({ fill: "blue-top", stroke: "ink", sw: 0.7 })}/>` +
    `<path d="M-12 -4q4 -3 8 0t8 0M-6 6q4 -3 8 0t8 0" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, opacity: 0.8 })}/>`);
  // Data blocks floating in the lake.
  for (const [dx, dy, m] of [[-10, -4, "orange"], [2, -10, "green"], [-4, 6, "yellow"]]) {
    out += roundedBox(ctx, { x: c.x + dx - 3, y: c.y + dy - 3, z: z + 3, w: 6, d: 6, h: 4, r: 1, material: m });
  }
  // A flag on the far shore.
  out += roundedBox(ctx, { x: c.x + 12, y: c.y - 22, z: z + 3, w: 2, d: 2, h: 28, r: 0.6, material: "metal" });
  out += slab(ctx, { y: c.y - 21.5, t: 1, material: "purple", pts: [[c.x + 14, z + 31], [c.x + 26, z + 26.5], [c.x + 14, z + 22]] });
  out += padlock(ctx, { x: c.x + 8, y: c.y + 15, z: z + 3, s: 0.8 });
  return out;
}

function dataExchangeProp(ctx, c) {
  // A data crate and a stack of coins swap places along two arrows: buying and sharing data.
  const z = c.z;
  let out = crate(ctx, { x: c.x + 4, y: c.y - 26, z, s: 20, material: "teal" });
  out += groundLine(ctx, c.x, c.y, z, "M-6 -16C-14 -14 -18 -8 -18 -2M-21 -6L-18 -1L-14 -5", { color: "green-left", sw: 2 });
  out += groundLine(ctx, c.x, c.y, z, "M6 14C14 12 18 6 18 0M21 4L18 -1L14 3", { color: "orange-left", sw: 2 });
  for (let k = 0; k < 4; k++) out += coin(ctx, { cx: c.x - 16, cy: c.y + 14, z: z + k * 2.2, r: 7, h: 2.2 });
  out += coin(ctx, { cx: c.x - 4, cy: c.y + 20, z, r: 5, h: 2 });
  return out;
}

function dataZoneProp(ctx, c) {
  // A data drum on a tiled zone, shared with two people by dashed lines: govern and share data.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 14, y: c.y - 26, z, w: 28, d: 28, h: 2, r: 2, material: "stone" });
  out += onFace(ctx, "top", c.x - 14, c.y - 26, z + 2,
    `<rect x="2" y="2" width="11" height="11" rx="1" ${ctx.paint({ fill: "teal-top", opacity: 0.8 })}/>` +
    `<rect x="15" y="2" width="11" height="11" rx="1" ${ctx.paint({ fill: "yellow-top", opacity: 0.8 })}/>` +
    `<rect x="2" y="15" width="11" height="11" rx="1" ${ctx.paint({ fill: "purple-top", opacity: 0.8 })}/>` +
    `<rect x="15" y="15" width="11" height="11" rx="1" ${ctx.paint({ fill: "green-top", opacity: 0.8 })}/>`);
  out += drum(ctx, { cx: c.x, cy: c.y - 12, z: z + 2, r: 9, tiers: 2, th: 8, material: "blue" });
  out += line3(ctx, [c.x - 6, c.y - 4, z + 10], [c.x - 18, c.y + 14, z + 12], { sw: 1.2, dash: "2.5 2", opacity: 0.8 });
  out += line3(ctx, [c.x + 6, c.y - 6, z + 10], [c.x + 18, c.y + 4, z + 12], { sw: 1.2, dash: "2.5 2", opacity: 0.8 });
  out += person(ctx, { cx: c.x + 20, cy: c.y + 6, z, s: 0.95, shirt: "orange" });
  out += person(ctx, { cx: c.x - 18, cy: c.y + 18, z, s: 0.95, shirt: "teal" });
  return out;
}

function dataPipelineProp(ctx, c) {
  // Two tanks joined by a pipe with a valve wheel: moving data on a schedule between stores.
  const z = c.z, pz = z + 8;
  let out = drum(ctx, { cx: c.x + 14, cy: c.y - 16, z, r: 10, tiers: 2, th: 9, material: "blue" });
  out += rod(ctx, [c.x + 6, c.y - 8, pz], [c.x - 6, c.y + 4, pz], "metal-top", 5);
  out += cylinder(ctx, { cx: c.x, cy: c.y - 2, z: pz, r: 2, h: 8, material: "metal" });
  out += onFace(ctx, "top", c.x, c.y - 2, pz + 8,
    `<circle r="6" ${ctx.paint({ stroke: "ink", sw: 3 })}/><circle r="6" ${ctx.paint({ stroke: "red-top", sw: 1.6 })}/>` +
    `<path d="M-6 0H6M0 -6V6" ${ctx.paint({ stroke: "red-left", sw: 1.2 })}/>`);
  out += drum(ctx, { cx: c.x - 14, cy: c.y + 14, z, r: 10, tiers: 2, th: 9, material: "green" });
  return out;
}

function cleanRoomsProp(ctx, c) {
  // A walled room where an orange and a blue block meet and leave only a summary sheet.
  const z = c.z;
  const R = room(ctx, { x: c.x - 26, y: c.y - 26, z, w: 52, d: 52, rim: 6 });
  let out = R.back;
  out += roundedBox(ctx, { x: c.x - 16, y: c.y - 16, z: z + 2, w: 12, d: 12, h: 12, r: 1.5, material: "orange" });
  out += roundedBox(ctx, { x: c.x + 2, y: c.y - 2, z: z + 2, w: 12, d: 12, h: 12, r: 1.5, material: "blue" });
  out += panel(ctx, {
    x: c.x - 18, y: c.y + 8, z: z + 2, w: 13, h: 16, t: 1.2, material: "paperwhite",
    draw: (W) => `<rect x="2" y="2" width="${W - 4}" height="3" rx="0.6" ${ctx.paint({ fill: "green-top" })}/>` + textLines(ctx, 2, 8, W - 4, 3, 2.6),
  });
  out += R.front();
  return out;
}

function cleanRoomsMlProp(ctx, c) {
  // The clean room with a small neural network inside: learning together without sharing raw data.
  const z = c.z;
  const R = room(ctx, { x: c.x - 26, y: c.y - 26, z, w: 52, d: 52, rim: 6 });
  let out = R.back;
  out += roundedBox(ctx, { x: c.x - 18, y: c.y - 18, z: z + 2, w: 10, d: 10, h: 10, r: 1.5, material: "orange" });
  out += roundedBox(ctx, { x: c.x + 6, y: c.y + 6, z: z + 2, w: 10, d: 10, h: 10, r: 1.5, material: "blue" });
  out += network(ctx, { cx: c.x - 2, y: c.y - 4, z: z + 12, layers: [2, 3, 2], dx: 8, dz: 6, r: 2.2 });
  out += R.front();
  return out;
}

function entityResolutionProp(ctx, c) {
  // Two ID cards of one person merge into a single card with a check: matching records.
  const z = c.z;
  let out = idCard(ctx, { x: c.x - 28, y: c.y + 4, z, w: 20, h: 15, shirt: "teal-top" });
  out += idCard(ctx, { x: c.x - 24, y: c.y + 14, z, w: 20, h: 15, shirt: "purple-top" });
  out += groundLine(ctx, c.x, c.y, z, "M-4 16C2 14 6 10 8 4M5 6L8 3L10 7", { color: "green-left", sw: 2 });
  out += idCard(ctx, { x: c.x + 2, y: c.y - 14, z, w: 26, h: 20, material: "yellow", shirt: "orange-top" });
  out += sphere(ctx, { cx: c.x + 26, cy: c.y - 12, cz: z + 20, r: 4.4, fill: "green-top", shine: false });
  const [sx, sy] = ctx.P(c.x + 26, c.y - 12, z + 20);
  out += `<path d="M${f2(sx - 2.6)} ${f2(sy)}L${f2(sx - 0.6)} ${f2(sy + 2)}L${f2(sx + 2.8)} ${f2(sy - 2)}" ${ctx.paint({ stroke: "#ffffff", sw: 1.4 })}/>`;
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsAthena = svc("athena", "Amazon Athena", "Truy vấn dữ liệu bằng SQL", athenaProp, 32);
export const awsEmr = svc("emr", "Amazon EMR", "Spark, Hadoop và Big Data", emrProp, 47);
export const awsEmrServerless = svc("emr-serverless", "Amazon EMR Serverless", "Big Data không quản lý máy chủ", emrServerlessProp, 39);
export const awsRedshift = svc("redshift", "Amazon Redshift", "Data warehouse", redshiftProp, 30);
export const awsRedshiftServerless = svc("redshift-serverless", "Amazon Redshift Serverless", "Data warehouse serverless", redshiftServerlessProp, 29);
export const awsQuickSight = svc("quicksight", "AWS Quick Sight (QuickSight)", "Business Intelligence và dashboard", quickSightProp, 38);
export const awsOpenSearch = svc("opensearch", "Amazon OpenSearch Service", "Tìm kiếm và phân tích dữ liệu", openSearchProp, 34);
export const awsOpenSearchServerless = svc("opensearch-serverless", "Amazon OpenSearch Serverless", "OpenSearch serverless", openSearchServerlessProp, 40);
export const awsCloudSearch = svc("cloudsearch", "Amazon CloudSearch", "Công cụ tìm kiếm được quản lý", cloudSearchProp, 31);
export const awsKinesisDataStreams = svc("kinesis-data-streams", "Amazon Kinesis Data Streams", "Streaming dữ liệu", kinesisStreamsProp, 24);
export const awsKinesisVideoStreams = svc("kinesis-video-streams", "Amazon Kinesis Video Streams", "Streaming video", kinesisVideoProp, 20);
export const awsDataFirehose = svc("data-firehose", "Amazon Data Firehose", "Truyền dữ liệu streaming", firehoseProp, 28);
export const awsManagedFlink = svc("managed-flink", "Amazon Managed Service for Apache Flink", "Xử lý streaming bằng Flink", flinkProp, 32);
export const awsMsk = svc("msk", "Amazon MSK", "Apache Kafka được quản lý", mskProp, 36);
export const awsMskServerless = svc("msk-serverless", "Amazon MSK Serverless", "Kafka serverless", mskServerlessProp, 32);
export const awsMskConnect = svc("msk-connect", "Amazon MSK Connect", "Quản lý Kafka Connect", mskConnectProp, 28);
export const awsGlue = svc("glue", "AWS Glue", "ETL và tích hợp dữ liệu", glueProp, 34);
export const awsGlueDataBrew = svc("glue-databrew", "AWS Glue DataBrew", "Chuẩn bị dữ liệu trực quan", dataBrewProp, 40);
export const awsGlueDataCatalog = svc("glue-data-catalog", "AWS Glue Data Catalog", "Danh mục metadata", dataCatalogProp, 32);
export const awsLakeFormation = svc("lake-formation", "AWS Lake Formation", "Xây dựng và quản trị data lake", lakeFormationProp, 31);
export const awsDataExchange = svc("data-exchange", "AWS Data Exchange", "Trao đổi và mua dữ liệu", dataExchangeProp, 20);
export const awsDataZone = svc("datazone", "Amazon DataZone", "Quản trị và chia sẻ dữ liệu", dataZoneProp, 22);
export const awsDataPipeline = svc("data-pipeline", "AWS Data Pipeline", "Điều phối pipeline dữ liệu", dataPipelineProp, drumH(2, 9));
export const awsCleanRooms = svc("clean-rooms", "AWS Clean Rooms", "Phân tích dữ liệu liên tổ chức", cleanRoomsProp, 18);
export const awsCleanRoomsMl = svc("clean-rooms-ml", "AWS Clean Rooms ML", "ML bảo vệ quyền riêng tư", cleanRoomsMlProp, 26);
export const awsEntityResolution = svc("entity-resolution", "AWS Entity Resolution", "Đối sánh và hợp nhất dữ liệu", entityResolutionProp, 26);

/** Group 8, catalog order. */
export const ANALYTICS_SERVICES = Object.freeze([
  awsAthena, awsEmr, awsEmrServerless, awsRedshift, awsRedshiftServerless, awsQuickSight, awsOpenSearch,
  awsOpenSearchServerless, awsCloudSearch, awsKinesisDataStreams, awsKinesisVideoStreams, awsDataFirehose,
  awsManagedFlink, awsMsk, awsMskServerless, awsMskConnect, awsGlue, awsGlueDataBrew, awsGlueDataCatalog,
  awsLakeFormation, awsDataExchange, awsDataZone, awsDataPipeline, awsCleanRooms, awsCleanRoomsMl,
  awsEntityResolution,
]);
