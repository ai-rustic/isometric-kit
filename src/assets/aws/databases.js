/**
 * Group 4 · Databases – Cơ sở dữ liệu (18 items).
 *
 * Built after the Compute template (`compute.js`):
 *   1. one `service()` per catalog item, each with its own prop drawing
 *   2. `reference()` for a service drawn in an earlier group (none here: no
 *      Databases item is listed in Compute, Containers or Storage)
 *   3. the group list `DATABASES_SERVICES`, in catalog order
 * Motifs: a drum of stacked discs is a database (blue for RDS, purple with an
 * arch of light for Aurora), a key is DynamoDB, a memory stick is "kept in
 * memory" (shared with File Cache in Storage), a graph of balls and rods is
 * Neptune, a clock is Timestream.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { service } from "./service.js";
import { server, slab } from "./props.js";

const group = "databases";
const DEG = Math.PI / 180;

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

/** Height of a drum of `tiers` discs of height `th`. */
const drumH = (tiers, th) => tiers * th + (tiers - 1) * 1.6;

/**
 * A database drum: discs stacked with a dark groove between them, a small
 * light on the front of each disc.
 */
function drum(ctx, { cx, cy, z, r, tiers = 3, th = 9, material = "blue", light = "green-top" }) {
  let out = "", zz = z;
  for (let i = 0; i < tiers; i++) {
    out += cylinder(ctx, { cx, cy, z: zz, r, h: th, material });
    // A light on the front of the disc, where the wall faces the viewer.
    const [lx, ly] = ctx.P(cx + r * 0.62, cy + r * 0.78, zz + th / 2);
    out += `<circle cx="${lx.toFixed(2)}" cy="${ly.toFixed(2)}" r="1.3" ${ctx.paint({ fill: light, stroke: "ink", sw: 0.5 })}/>`;
    zz += th;
    if (i < tiers - 1) {
      out += cylinder(ctx, { cx, cy, z: zz, r: r - 1.4, h: 1.6, material: "charcoal" });
      zz += 1.6;
    }
  }
  return out;
}

/**
 * A key standing upright in the x–z plane: a round bow with a hole, a shaft
 * and teeth. (x, z) is the lower left of its bow; it stands from y to y + t.
 */
function key(ctx, { x, y, z, len = 32, r = 7, t = 2.5, material = "yellow" }) {
  const bx = x + r, bz = z + r, s = r * Math.sin(25 * DEG);
  const pts = ring(bx, bz, r, 25, 335, 20);
  const e = x + len;
  pts.push([e - 12, bz - s], [e - 12, bz - s - 4], [e - 8, bz - s - 4], [e - 8, bz - s], [e - 5, bz - s], [e - 5, bz - s - 5], [e, bz - s - 5], [e, bz + s]);
  let out = slab(ctx, { y, t, material, pts, smooth: true });
  out += onFace(ctx, "left", x, y + t, z + 2 * r, `<circle cx="${r}" cy="${r}" r="${(r * 0.42).toFixed(2)}" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 0.7 })}/>`);
  return out;
}

/** A memory stick standing on two feet: chips on its face, gold pins below. */
function ram(ctx, { x, y, z, w = 48, h = 15, material = "green", chips = 4 }) {
  let out = "";
  for (const u of [5, w - 13]) out += roundedBox(ctx, { x: x + u, y: y - 3, z, w: 8, d: 8, h: 3, r: 1.5, material: "charcoal" });
  out += slab(ctx, { y, t: 2, material, pts: [[x, z + 3], [x + w, z + 3], [x + w, z + 3 + h], [x, z + 3 + h]] });
  const step = (w - 6) / chips;
  let face = "";
  for (let k = 0; k < chips; k++) face += `<rect x="${(3 + k * step).toFixed(2)}" y="2.5" width="${(step - 3).toFixed(2)}" height="${h - 8}" rx="0.8" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.6 })}/>`;
  const pins = Math.floor((w - 5) / 3);
  for (let k = 0; k < pins; k++) face += `<rect x="${(2.5 + k * 3).toFixed(2)}" y="${h - 3}" width="1.8" height="2.6" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "left", x, y + 2, z + 3 + h, face);
  return out;
}

/** A lightning bolt standing in the x–z plane, (x, z) its lower left. */
function bolt(ctx, { x, y, z, s = 1, material = "yellow" }) {
  const P = [[2, 26], [11, 26], [7, 15], [13, 15], [3, 0], [6, 11], [0, 11]];
  return slab(ctx, { y, t: 2.5, material, pts: P.map(([u, v]) => [x + u * s, z + v * s]) });
}

/** A clock standing in the x–z plane: a round face with marks and hands. */
function clock(ctx, { ox, y, oz, r = 12, material = "orange", hour = -60, minute = 60 }) {
  let out = slab(ctx, { y, t: 3, material, pts: ring(ox, oz, r, 0, 360, 28).slice(0, -1), smooth: true });
  let face = `<circle cx="${r}" cy="${r}" r="${r - 2.2}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  for (let k = 0; k < 12; k++) {
    const a = k * 30 * DEG, i = k % 3 === 0 ? r - 6 : r - 4.6, o = r - 3.4;
    face += `<path d="M${(r + i * Math.sin(a)).toFixed(2)} ${(r - i * Math.cos(a)).toFixed(2)}L${(r + o * Math.sin(a)).toFixed(2)} ${(r - o * Math.cos(a)).toFixed(2)}" ${ctx.paint({ stroke: "ink", sw: k % 3 === 0 ? 1 : 0.6 })}/>`;
  }
  const hand = (deg, len, sw) => `<path d="M${r} ${r}L${(r + len * Math.sin(deg * DEG)).toFixed(2)} ${(r - len * Math.cos(deg * DEG)).toFixed(2)}" ${ctx.paint({ stroke: "ink", sw })}/>`;
  face += hand(hour, r * 0.42, 1.6) + hand(minute, r * 0.62, 1.1) + `<circle cx="${r}" cy="${r}" r="1.2" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.4 })}/>`;
  out += onFace(ctx, "left", ox - r, y + 3, oz + r, face);
  return out;
}

/**
 * A graph: balls joined by rods. `nodes` are world points [x, y, z]; rods go
 * first, then balls back to front.
 */
function graph(ctx, { nodes, edges, r = 3.6, colors = ["purple", "teal", "orange", "red", "blue", "green"] }) {
  let out = "";
  for (const [i, j] of edges) {
    const a = ctx.P(...nodes[i]), b = ctx.P(...nodes[j]);
    const d = `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`;
    out += `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 2.8 })}/><path d="${d}" ${ctx.paint({ stroke: "metal-top", sw: 1.4 })}/>`;
  }
  nodes.map((p, i) => ({ p, i }))
    .sort((u, v) => u.p[0] + u.p[1] - (v.p[0] + v.p[1]) || u.p[2] - v.p[2])
    .forEach(({ p, i }) => { out += sphere(ctx, { cx: p[0], cy: p[1], cz: p[2], r, fill: `${colors[i % colors.length]}-top` }); });
  return out;
}

/** Bars of a chart, left to right along x, standing from z. */
function bars(ctx, { x, y, z, heights, w = 6, gap = 2, material = "teal" }) {
  let out = "";
  heights.forEach((h, k) => { out += roundedBox(ctx, { x: x + k * (w + gap), y, z, w, d: w, h, r: 1.2, material }); });
  return out;
}

/** A line on the ground, in world points relative to (cx, cy). */
function groundLine(ctx, cx, cy, z, d, { color = "ink", sw = 1.4, dash, opacity } = {}) {
  return onFace(ctx, "top", cx, cy, z, `<path d="${d}" ${ctx.paint({ stroke: color, sw, dash, opacity })}/>`);
}

/** An arch of light standing in the x–z plane, centred on ox. */
function arch(ctx, { ox, y, z, r, band = 4, material = "teal" }) {
  const outer = ring(ox, z, r, 0, 180, 24), inner = ring(ox, z, r - band, 180, 0, 24);
  return slab(ctx, { y, t: 2, material, pts: outer.concat(inner), smooth: true });
}

/* ---------- props ---------- */

function rdsProp(ctx, c) {
  // A database drum of three discs.
  return drum(ctx, { cx: c.x, cy: c.y, z: c.z, r: 20, tiers: 3, th: 11 });
}

function rdsProxyProp(ctx, c) {
  const z = c.z;
  // Many cables meet in a small junction box; one cable runs on to the drum.
  let out = drum(ctx, { cx: c.x - 12, cy: c.y - 12, z, r: 14, tiers: 3, th: 8 });
  out += groundLine(ctx, c.x, c.y, z, "M6 6L-6 -6", { color: "ink", sw: 3.4 });
  out += groundLine(ctx, c.x, c.y, z, "M6 6L-6 -6", { color: "orange-top", sw: 1.8 });
  for (const [u, v] of [[27, 6], [24, 18], [16, 26], [6, 27]]) {
    const d = `M${u} ${v}Q${u * 0.55 + 4} ${v * 0.55 + 4} 10 10`;
    out += groundLine(ctx, c.x, c.y, z, d, { color: "ink", sw: 2.6 }) + groundLine(ctx, c.x, c.y, z, d, { color: "blue-left", sw: 1.2 });
  }
  out += roundedBox(ctx, { x: c.x + 2, y: c.y + 2, z, w: 14, d: 14, h: 10, r: 2, material: "charcoal" });
  out += onFace(ctx, "top", c.x + 2, c.y + 2, z + 10,
    [[4, 4], [10, 4], [4, 10], [10, 10]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="1.4" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.4 })}/>`).join(""));
  return out;
}

function rdsCustomProp(ctx, c) {
  const z = c.z;
  // The database drum with a wrench leaning on it: full admin access.
  let out = drum(ctx, { cx: c.x - 4, cy: c.y - 4, z, r: 18, tiers: 3, th: 10 });
  const x = c.x + 2, y = c.y + 17, h = 26;
  const P = [[0, 0], [5, 0], [5, h], [9, h + 4], [9, h + 10], [6, h + 10], [5.5, h + 6], [-0.5, h + 6], [-1, h + 10], [-4, h + 10], [-4, h + 4], [0, h]];
  out += slab(ctx, { y, t: 2.5, material: "metal", pts: P.map(([u, v]) => [x + u, z + v]) });
  return out;
}

function auroraProp(ctx, c) {
  const z = c.z;
  // An arch of light behind a purple database drum.
  let out = arch(ctx, { ox: c.x, y: c.y - 22, z, r: 27, material: "green" });
  out += arch(ctx, { ox: c.x, y: c.y - 18, z, r: 22, material: "teal" });
  out += drum(ctx, { cx: c.x + 4, cy: c.y + 6, z, r: 16, tiers: 3, th: 9, material: "purple" });
  return out;
}

function auroraServerlessProp(ctx, c) {
  const z = c.z, hover = 5;
  // The Aurora drum floats over a dashed ring; arrows up and down beside it.
  const up = [[0, 10], [3, 10], [3, 22], [7, 22], [1.5, 30], [-4, 22], [0, 22]];
  const down = [[0, 20], [3, 20], [3, 8], [7, 8], [1.5, 0], [-4, 8], [0, 8]];
  let out = groundLine(ctx, c.x - 9, c.y - 9, z, `M17 0A17 17 0 1 1 -17 0A17 17 0 1 1 17 0`, { sw: 1.4, dash: "3 2.5", opacity: 0.7 });
  out += slab(ctx, { y: c.y - 24, t: 2.5, material: "green", pts: up.map(([u, v]) => [c.x + 9 + u, z + v]) });
  out += slab(ctx, { y: c.y - 24, t: 2.5, material: "orange", pts: down.map(([u, v]) => [c.x + 19 + u, z + v]) });
  out += drum(ctx, { cx: c.x - 9, cy: c.y - 9, z: z + hover, r: 13, tiers: 2, th: 9, material: "purple" });
  return out;
}

function auroraDsqlProp(ctx, c) {
  const z = c.z;
  // Three Aurora drums in three places, joined by lines on the ground.
  const at = [[-14, -14], [16, -8], [-6, 16]];
  let out = groundLine(ctx, c.x, c.y, z, `M${at.map(([u, v]) => `${u} ${v}`).join("L")}Z`, { color: "purple-left", sw: 2.4 });
  for (const [u, v] of at.slice().sort((a, b) => a[0] + a[1] - (b[0] + b[1]))) {
    out += drum(ctx, { cx: c.x + u, cy: c.y + v, z, r: 9, tiers: 2, th: 7, material: "purple" });
  }
  return out;
}

function dynamoProp(ctx, c) {
  const z = c.z, H = drumH(2, 9);
  // A wide, low drum with a key standing on it: key-value.
  let out = drum(ctx, { cx: c.x, cy: c.y, z, r: 22, tiers: 2, th: 9, material: "blue" });
  out += key(ctx, { x: c.x - 16, y: c.y, z: z + H, len: 32, r: 7 });
  return out;
}

function daxProp(ctx, c) {
  const z = c.z, H = drumH(2, 7);
  // A small DynamoDB drum with its key, and a memory stick in front: a cache.
  let out = drum(ctx, { cx: c.x - 8, cy: c.y - 12, z, r: 16, tiers: 2, th: 7, material: "blue" });
  out += key(ctx, { x: c.x - 19, y: c.y - 12, z: z + H, len: 24, r: 5.5 });
  out += ram(ctx, { x: c.x - 26, y: c.y + 14, z, w: 50, h: 14 });
  out += bolt(ctx, { x: c.x + 15, y: c.y + 17, z: z + 6, s: 0.62 });
  return out;
}

function documentDbProp(ctx, c) {
  const z = c.z, H = drumH(2, 6);
  // Documents with curly braces standing on a low drum.
  let out = drum(ctx, { cx: c.x, cy: c.y, z, r: 24, tiers: 2, th: 6, material: "teal" });
  const sheet = (x, y, w, h, braces) => {
    const zb = z + H;
    let s = slab(ctx, { y, t: 1.5, material: "paperwhite", pts: [[x, zb], [x + w, zb], [x + w, zb + h - 6], [x + w - 6, zb + h], [x, zb + h]] });
    s += slab(ctx, { y: y + 1.5, t: 0.6, material: "stone", pts: [[x + w - 6, zb + h], [x + w - 6, zb + h - 6], [x + w, zb + h - 6]] });
    let f = "";
    if (braces) {
      f += `<path d="M7 6C4 6 5 10 4 11.5C5 13 4 17 7 17" ${ctx.paint({ stroke: "purple-left", sw: 1.4 })}/>`;
      f += `<path d="M${w - 7} 9C${w - 4} 9 ${w - 5} 13 ${w - 4} 14.5C${w - 5} 16 ${w - 4} 20 ${w - 7} 20" ${ctx.paint({ stroke: "purple-left", sw: 1.4 })}/>`;
    }
    for (let k = 0; k < 4; k++) f += `<path d="M${braces ? 10 : 4} ${8 + k * 4}h${w - (braces ? 20 : 12) - (k % 2) * 3}" ${ctx.paint({ stroke: "ink", sw: 0.8, opacity: 0.45 })}/>`;
    s += onFace(ctx, "left", x, y + 2.1, zb + h, f);
    return s;
  };
  out += sheet(c.x - 4, c.y - 10, 22, 30, false);
  out += sheet(c.x - 16, c.y + 2, 24, 30, true);
  return out;
}

function elastiCacheProp(ctx, c) {
  const z = c.z;
  // A memory stick with a lightning bolt: data kept in memory, fast.
  let out = ram(ctx, { x: c.x - 24, y: c.y - 8, z, w: 48, h: 18, chips: 4 });
  out += bolt(ctx, { x: c.x - 6, y: c.y + 12, z, s: 1.1 });
  return out;
}

function memoryDbProp(ctx, c) {
  const z = c.z, H = drumH(3, 8);
  // A memory stick standing on a database drum: in memory, and kept.
  let out = drum(ctx, { cx: c.x, cy: c.y, z, r: 18, tiers: 3, th: 8, material: "red" });
  out += ram(ctx, { x: c.x - 15, y: c.y - 1, z: z + H, w: 30, h: 12, chips: 3, material: "green" });
  return out;
}

function neptuneProp(ctx, c) {
  const z = c.z, Z = z + 4;
  // A graph of balls and rods on a round plate.
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 26, h: 4, material: "purple" });
  const N = [[-14, -12, Z + 30], [12, -14, Z + 22], [-16, 12, Z + 14], [14, 10, Z + 34], [0, 0, Z + 12], [2, 18, Z + 26]];
  const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 4], [2, 4], [3, 4], [3, 5], [2, 5]];
  out += graph(ctx, { nodes: N.map(([u, v, w]) => [c.x + u, c.y + v, w]), edges: E, r: 4 });
  return out;
}

function neptuneAnalyticsProp(ctx, c) {
  const z = c.z;
  // A small graph and a bar chart beside it: analysing the graph.
  let out = bars(ctx, { x: c.x - 26, y: c.y - 26, z, heights: [12, 20, 30, 24], w: 6, gap: 2 });
  const N = [[-6, 2, 14], [14, -2, 22], [8, 18, 10], [-14, 20, 24]];
  out += graph(ctx, { nodes: N.map(([u, v, w]) => [c.x + u, c.y + v, z + w]), edges: [[0, 1], [0, 2], [1, 2], [0, 3], [2, 3]], r: 3.6 });
  return out;
}

function keyspacesProp(ctx, c) {
  const z = c.z;
  // Small drums in a ring, joined round: each holds a slice of the data.
  const R = 19;
  let out = groundLine(ctx, c.x, c.y, z, `M${R} 0A${R} ${R} 0 1 1 -${R} 0A${R} ${R} 0 1 1 ${R} 0`, { color: "teal-left", sw: 2.4 });
  const at = [0, 60, 120, 180, 240, 300].map((a) => [R * Math.cos(a * DEG), R * Math.sin(a * DEG)]);
  for (const [u, v] of at.sort((a, b) => a[0] + a[1] - (b[0] + b[1]))) {
    out += drum(ctx, { cx: c.x + u, cy: c.y + v, z, r: 6.5, tiers: 2, th: 6, material: "teal" });
  }
  return out;
}

function timestreamProp(ctx, c) {
  const z = c.z;
  // A clock and bars along the time axis behind it: a time series.
  let out = bars(ctx, { x: c.x - 26, y: c.y - 24, z, heights: [8, 14, 11, 20, 26, 22], w: 6, gap: 2.4, material: "orange" });
  out += groundLine(ctx, c.x, c.y, z, "M-27 -10H27", { sw: 1.4, opacity: 0.6 });
  out += groundLine(ctx, c.x, c.y, z, "M22 -14L27 -10 22 -6", { sw: 1.4, opacity: 0.6 });
  out += clock(ctx, { ox: c.x - 2, y: c.y + 6, oz: z + 15, r: 15, material: "orange" });
  return out;
}

function influxProp(ctx, c) {
  const z = c.z, H = drumH(3, 8);
  // Data points flowing into a drum, a small clock on top.
  let out = "";
  for (const [u, v, m] of [[22, 24, "red"], [26, 10, "yellow"], [10, 26, "green"]]) {
    out += groundLine(ctx, c.x, c.y, z, `M${u} ${v}L${u * 0.45} ${v * 0.45}`, { sw: 1.4, dash: "3 2.5", opacity: 0.7 });
    out += sphere(ctx, { cx: c.x + u, cy: c.y + v, cz: z + 3, r: 2.6, fill: `${m}-top` });
  }
  out += drum(ctx, { cx: c.x - 6, cy: c.y - 6, z, r: 17, tiers: 3, th: 8, material: "blue" });
  out += clock(ctx, { ox: c.x - 6, y: c.y - 8, oz: z + H + 9, r: 9, material: "orange", hour: 90, minute: 0 });
  return out;
}

function simpleDbProp(ctx, c) {
  const z = c.z;
  // A plain one-disc drum and an old floppy disk: the older generation.
  let out = drum(ctx, { cx: c.x - 8, cy: c.y - 8, z, r: 16, tiers: 1, th: 14, material: "stone", light: "yellow-top" });
  const x = c.x - 4, y = c.y + 2, s = 24, h = 3;
  out += roundedBox(ctx, { x, y, z, w: s, d: s, h, r: 1.5, material: "charcoal" });
  out += onFace(ctx, "top", x, y, z + h,
    `<rect x="6" y="1" width="12" height="8" rx="0.6" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.6 })}/>` +
    `<rect x="13" y="2.5" width="3" height="5" ${ctx.paint({ fill: "charcoal-left", stroke: "ink", sw: 0.4 })}/>` +
    `<rect x="4" y="12" width="16" height="10" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.6 })}/>` +
    `<path d="M6 15.5h12M6 18.5h8" ${ctx.paint({ stroke: "ink", sw: 0.6, opacity: 0.45 })}/>`);
  return out;
}

function oracleAtAwsProp(ctx, c) {
  const z = c.z;
  // A red database drum set up next to a server rack in the same hall.
  let out = server(ctx, { x: c.x - 27, y: c.y - 27, z, w: 20, d: 18, h: 42, bays: 4 });
  out += server(ctx, { x: c.x - 5, y: c.y - 27, z, w: 20, d: 18, h: 34, bays: 3 });
  out += drum(ctx, { cx: c.x + 8, cy: c.y + 12, z, r: 15, tiers: 3, th: 8, material: "red" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, prop, propH) => service({ id, group, name, desc, prop, propH });

export const awsRds = svc("rds", "Amazon RDS", "Cơ sở dữ liệu quan hệ", rdsProp, drumH(3, 11));
export const awsRdsProxy = svc("rds-proxy", "Amazon RDS Proxy", "Proxy quản lý kết nối database", rdsProxyProp, drumH(3, 8));
export const awsRdsCustom = svc("rds-custom", "Amazon RDS Custom", "Database với quyền tùy chỉnh nâng cao", rdsCustomProp, 36);
export const awsAurora = svc("aurora", "Amazon Aurora", "Database quan hệ hiệu năng cao", auroraProp, 30);
export const awsAuroraServerless = svc("aurora-serverless", "Amazon Aurora Serverless", "Aurora tự động điều chỉnh công suất", auroraServerlessProp, 30);
export const awsAuroraDsql = svc("aurora-dsql", "Amazon Aurora DSQL", "Distributed SQL serverless", auroraDsqlProp, drumH(2, 7));
export const awsDynamoDb = svc("dynamodb", "Amazon DynamoDB", "NoSQL key-value và document", dynamoProp, drumH(2, 9) + 14);
export const awsDax = svc("dynamodb-accelerator", "Amazon DynamoDB Accelerator (DAX)", "Cache cho DynamoDB", daxProp, drumH(2, 7) + 11);
export const awsDocumentDb = svc("documentdb", "Amazon DocumentDB", "Document database tương thích MongoDB", documentDbProp, drumH(2, 6) + 30);
export const awsElastiCache = svc("elasticache", "Amazon ElastiCache", "In-memory database/cache", elastiCacheProp, 29);
export const awsMemoryDb = svc("memorydb", "Amazon MemoryDB", "In-memory database bền vững", memoryDbProp, drumH(3, 8) + 15);
export const awsNeptune = svc("neptune", "Amazon Neptune", "Graph database", neptuneProp, 42);
export const awsNeptuneAnalytics = svc("neptune-analytics", "Amazon Neptune Analytics", "Phân tích dữ liệu đồ thị", neptuneAnalyticsProp, 30);
export const awsKeyspaces = svc("keyspaces", "Amazon Keyspaces", "Database tương thích Cassandra", keyspacesProp, drumH(2, 6));
export const awsTimestreamLiveAnalytics = svc("timestream-liveanalytics", "Amazon Timestream for LiveAnalytics", "Time-series database", timestreamProp, 30);
export const awsTimestreamInfluxDb = svc("timestream-influxdb", "Amazon Timestream for InfluxDB", "InfluxDB được quản lý", influxProp, drumH(3, 8) + 18);
export const awsSimpleDb = svc("simpledb", "Amazon SimpleDB", "NoSQL database thế hệ cũ", simpleDbProp, 14);
export const awsOracleDatabaseAtAws = svc("oracle-database-at-aws", "Oracle Database@AWS", "Hạ tầng Oracle Database trên AWS", oracleAtAwsProp, 42);

/** Group 4, catalog order. */
export const DATABASES_SERVICES = Object.freeze([
  awsRds, awsRdsProxy, awsRdsCustom, awsAurora, awsAuroraServerless, awsAuroraDsql,
  awsDynamoDb, awsDax, awsDocumentDb, awsElastiCache, awsMemoryDb, awsNeptune,
  awsNeptuneAnalytics, awsKeyspaces, awsTimestreamLiveAnalytics, awsTimestreamInfluxDb, awsSimpleDb, awsOracleDatabaseAtAws,
]);
