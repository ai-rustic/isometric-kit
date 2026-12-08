/**
 * Icon set · Group 4 · Databases – Cơ sở dữ liệu (10 items with their own
 * icon, COMP-939).
 *
 * Most database icons share one symbol: a database drum (a cylinder with
 * ring bands). Here the drum stands at the back left and each service adds
 * the symbol from its own icon at the front right: a sparkle, a bolt, a
 * document, a gauge, a graph, a chart.
 * Props draw around c = the centre of the footprint on the ground; keep
 * them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "databases";
const M = "aws-databases";

/* ---------- shared pieces ---------- */

// Screen half-axes of a ground circle of radius 1.
const KX = Math.sqrt(1.5), KY = Math.SQRT1_2;
const f2 = (n) => n.toFixed(2);

/** A database drum: a cylinder with `bands` ring lines round its front. */
function drum(ctx, { cx, cy, z = 0, r, h, bands = 2, material = M }) {
  let out = cylinder(ctx, { cx, cy, z, r, h, material });
  const rx = r * KX, ry = r * KY;
  for (let k = 1; k <= bands; k++) {
    const [sx, sy] = ctx.P(cx, cy, z + (h * k) / (bands + 1));
    out += `<path d="M${f2(sx - rx)} ${f2(sy)}A${f2(rx)} ${f2(ry)} 0 0 0 ${f2(sx + rx)} ${f2(sy)}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>`;
  }
  return out;
}

/** The drum in its usual place, back left of the footprint. */
const backDrum = (ctx, c, o = {}) => drum(ctx, { cx: c.x - 8, cy: c.y - 8, r: 15, h: 36, bands: 3, ...o });

/** A four-point sparkle in a 2D plane. */
const sparklePts = (u, v, r, k = 0.28) =>
  [[u, v + r], [u + r * k, v + r * k], [u + r, v], [u + r * k, v - r * k], [u, v - r], [u - r * k, v - r * k], [u - r, v], [u - r * k, v + r * k]];

/** A sheet of paper standing upright, facing the viewer's left. */
const sheet = (ctx, { x, y, w, h, z = 0 }) => roundedBox(ctx, { x, y, z, w, d: 2.5, h, r: 0.8, material: "paperwhite" });

/* ---------- props ---------- */

/** RDS: a drum inside an orbit ring, four arrows pointing out to the corners. */
function rdsProp(ctx, c) {
  const A = (a, b) => plate(ctx, { z: 0, h: 2.5, material: M, pts: arrowPts(a, b, 4.5, 11, 7) });
  const { x, y } = c, zr = 17, R = 16, w = 2.8;
  const ring = (a0, a1) => plate(ctx, { z: zr, h: 1.8, material: "paperwhite", pts: [...arcPts(x, y, R, a0, a1, 18), ...arcPts(x, y, R - w, a1, a0, 18)] });
  let out = A([x - 13, y], [x - 28, y]) + A([x, y - 13], [x, y - 28]);
  out += ring(135, 315);
  out += drum(ctx, { cx: x, cy: y, r: 9.5, h: 30, bands: 2 });
  out += ring(-45, 135);
  out += A([x + 13, y], [x + 28, y]) + A([x, y + 13], [x, y + 28]);
  return out;
}

/** Aurora: the drum with a large sparkle and two small ones beside it. */
function auroraProp(ctx, c) {
  let out = backDrum(ctx, c);
  out += slab(ctx, { y: c.y - 5, t: 2.5, material: "yellow", pts: sparklePts(c.x + 21, 42, 4.5) });
  out += slab(ctx, { y: c.y + 1, t: 2.5, material: "yellow", pts: sparklePts(c.x + 25, 31, 3.4) });
  out += slab(ctx, { y: c.y + 10, t: 4, material: "paperwhite", pts: sparklePts(c.x + 12, 14, 14, 0.24) });
  return out;
}

/** DynamoDB: the drum with a lightning bolt in front of its right side. */
function dynamoProp(ctx, c) {
  let out = backDrum(ctx, c);
  const b = (u, v) => [c.x + 13 + u * 0.95, 2 + v * 0.95];
  out += slab(ctx, { y: c.y + 9, t: 4, material: "yellow", pts: [b(3, 42), b(-10, 18), b(-1, 18), b(-7, 0), b(11, 25), b(2, 25), b(10, 42)] });
  return out;
}

/** DocumentDB: the drum with a document carrying curly braces. */
function documentProp(ctx, c) {
  let out = backDrum(ctx, c);
  const x = c.x + 5, y = c.y + 10, w = 19, h = 26;
  out += sheet(ctx, { x, y, w, h });
  // Braces and a folded corner on the sheet's face (local y runs down).
  const br = `M7 9C4.5 9 5 12 5 13.5S3.5 15.5 3 15.5C3.5 15.5 5 16 5 17.5S4.5 22 7 22` +
    `M12 9C14.5 9 14 12 14 13.5S15.5 15.5 16 15.5C15.5 15.5 14 16 14 17.5S14.5 22 12 22`;
  out += onFace(ctx, "left", x, y + 2.5, h,
    `<path d="M${w - 6} 0V6H${w}" ${ctx.paint({ fill: M + "-top", stroke: "ink", sw: 1 })}/>` +
    `<path d="${br}" ${ctx.paint({ stroke: M + "-right", sw: 1.8 })}/>`);
  return out;
}

/** ElastiCache: a memory module with contact pins, a white drum in front. */
function elastiCacheProp(ctx, c) {
  // The board: a wide plate standing up, a key notch and a row of pins on top.
  const y = c.y - 10, pts = [[-26, 6], [-3, 6], [-3, 9], [1, 9], [1, 6], [26, 6], [26, 30]];
  for (let k = 0; k < 7; k++) {
    const u = 21 - k * 7;
    pts.push([u + 2, 30], [u + 2, 34], [u - 2, 34], [u - 2, 30]);
  }
  pts.push([-26, 30]);
  let out = slab(ctx, { y, t: 4, material: M, pts: pts.map(([u, v]) => [c.x + u, v]) });
  out += onFace(ctx, "left", c.x - 26, y + 4, 30, `<rect x="3" y="4" width="46" height="16" rx="1" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.4 })}/>`);
  out += drum(ctx, { cx: c.x + 3, cy: c.y + 9, r: 10, h: 22, bands: 2, material: "paperwhite" });
  return out;
}

/** MemoryDB: the drum with a speed gauge in front of its foot. */
function memoryProp(ctx, c) {
  let out = backDrum(ctx, c);
  const u = c.x + 12, y = c.y + 11, t = 4, R = 14;
  out += slab(ctx, { y, t, material: "paperwhite", smooth: true, pts: arcPts(u, 0, R, 0, 180, 24) });
  const p = (a, r) => [r * Math.cos((a * Math.PI) / 180), -r * Math.sin((a * Math.PI) / 180)].map(f2).join(" ");
  let ticks = "";
  for (let a = 15; a <= 165; a += 30) ticks += `M${p(a, R - 1.5)}L${p(a, R - 4.5)}`;
  out += onFace(ctx, "left", u, y + t, 0,
    `<path d="M${p(10, R - 6)}A${R - 6} ${R - 6} 0 0 0 ${p(80, R - 6)}" ${ctx.paint({ stroke: M + "-right", sw: 3, cap: "butt" })}/>` +
    `<path d="${ticks}" ${ctx.paint({ stroke: "ink", sw: 1.1 })}/>` +
    `<path d="M0 0L${p(130, R - 4)}" ${ctx.paint({ stroke: "ink", sw: 2 })}/>` +
    `<circle r="2.2" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** Neptune: the drum with a small graph of linked nodes. */
function neptuneProp(ctx, c) {
  let out = backDrum(ctx, c);
  const y = c.y + 12, P = (u, v) => [c.x + 13 + u, y, v];
  const hub = P(0, 16), leaves = [P(-10, 9), P(-6, 27), P(9, 29), P(11, 6)];
  for (const l of leaves) out += rod(ctx, hub, l, { material: "stone", w: 2.4 });
  for (const l of leaves) out += ball(ctx, l, 3.6, "paperwhite");
  out += ball(ctx, hub, 5.5, M);
  return out;
}

/** Keyspaces: a plain drum with a C and an asterisk on its right. */
function keyspacesProp(ctx, c) {
  let out = cylinder(ctx, { cx: c.x - 8, cy: c.y - 8, r: 15, h: 36, material: M });
  // The C: an open ring standing in front.
  const u = c.x + 10, v = 14, R = 11, r = 6.5;
  out += slab(ctx, { y: c.y + 8, t: 4, material: "paperwhite", pts: [...arcPts(u, v, R, 40, 320, 24), ...arcPts(u, v, r, 320, 40, 20)] });
  // The asterisk: six thin arms.
  const arms = [], n = 6, hw = 1.3, inner = hw / Math.sin(Math.PI / n), A = c.x + 21, V = 33, L = 5.5;
  for (let k = 0; k < n; k++) {
    const a = ((90 + (k * 360) / n) * Math.PI) / 180, b = a + Math.PI / n, ux = Math.cos(a), uy = Math.sin(a);
    arms.push([A + ux * L + uy * hw, V + uy * L - ux * hw], [A + ux * L - uy * hw, V + uy * L + ux * hw], [A + Math.cos(b) * inner, V + Math.sin(b) * inner]);
  }
  out += slab(ctx, { y: c.y + 4, t: 3, material: "yellow", pts: arms });
  return out;
}

/** Timestream: the drum with a chart panel of two crossing trend lines. */
function timestreamProp(ctx, c) {
  let out = backDrum(ctx, c);
  const x = c.x + 4, y = c.y + 10, w = 22, h = 22;
  out += sheet(ctx, { x, y, w, h });
  out += onFace(ctx, "left", x, y + 2.5, h,
    `<path d="M3 3V19H19" ${ctx.paint({ stroke: "ink", sw: 1 })}/>` +
    `<path d="M4 16L8 9L12 13L18 5" ${ctx.paint({ stroke: M + "-right", sw: 1.8 })}/>` +
    `<path d="M4 7L8 14L12 8L18 15" ${ctx.paint({ stroke: "teal-right", sw: 1.8 })}/>` +
    `<path d="M15 5H18V8M15 15H18V12" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Oracle Database@AWS: the drum with a document marked by a large X. */
function oracleProp(ctx, c) {
  let out = backDrum(ctx, c);
  const x = c.x + 6, y = c.y + 10, w = 18, h = 28;
  out += sheet(ctx, { x, y, w, h });
  out += onFace(ctx, "left", x, y + 2.5, h, `<path d="M3 4H15M3 7.5H15" ${ctx.paint({ stroke: "ink", sw: 1.1 })}/>`);
  const X = [[0, 0], [3.4, 0], [6, 4.6], [8.6, 0], [12, 0], [7.8, 7.5], [12, 15], [8.6, 15], [6, 10.4], [3.4, 15], [0, 15], [4.2, 7.5]];
  out += slab(ctx, { y: y + 2.5, t: 1.6, material: "red", pts: X.map(([u, v]) => [x + 3 + u, 3 + v]) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconRds = svc("rds", "Amazon RDS", "Cơ sở dữ liệu quan hệ", "Amazon-RDS", rdsProp, 30);
export const awsIconAurora = svc("aurora", "Amazon Aurora", "Database quan hệ hiệu năng cao", "Amazon-Aurora", auroraProp, 48);
export const awsIconDynamoDb = svc("dynamodb", "Amazon DynamoDB", "NoSQL key-value và document", "Amazon-DynamoDB", dynamoProp, 42);
export const awsIconDocumentDb = svc("documentdb", "Amazon DocumentDB", "Document database tương thích MongoDB", "Amazon-DocumentDB", documentProp, 36);
export const awsIconElastiCache = svc("elasticache", "Amazon ElastiCache", "In-memory database/cache", "Amazon-ElastiCache", elastiCacheProp, 34);
export const awsIconMemoryDb = svc("memorydb", "Amazon MemoryDB", "In-memory database bền vững", "Amazon-MemoryDB", memoryProp, 36);
export const awsIconNeptune = svc("neptune", "Amazon Neptune", "Graph database", "Amazon-Neptune", neptuneProp, 36);
export const awsIconKeyspaces = svc("keyspaces", "Amazon Keyspaces", "Database tương thích Cassandra", "Amazon-Keyspaces", keyspacesProp, 39);
export const awsIconTimestream = svc("timestream", "Amazon Timestream for LiveAnalytics", "Time-series database", "Amazon-Timestream", timestreamProp, 36);
export const awsIconOracleDatabase = svc("oracle-database", "Oracle Database@AWS", "Hạ tầng Oracle Database trên AWS", "Oracle-Database-at-AWS", oracleProp, 36);

/** Group 4 in the icon set, catalog order. */
export const ICON_DATABASES_SERVICES = Object.freeze([
  awsIconRds, awsIconAurora, awsIconDynamoDb, awsIconDocumentDb, awsIconElastiCache, awsIconMemoryDb,
  awsIconNeptune, awsIconKeyspaces, awsIconTimestream, awsIconOracleDatabase,
]);
