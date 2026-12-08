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

import { polyPath, openPath } from "../../core/context.js";
import { cylinder, plate, arrowPts, rod, ball, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "databases";
const M = "aws-databases";

/* ---------- shared pieces ---------- */

/**
 * Draws `prop` scaled by k about the footprint centre on the ground (the
 * same as scaling the world around that point; outlines keep their width),
 * so a drawing made in comfortable units fills the footprint.
 */
const grow = (k, prop) => (ctx, c) => {
  const [sx, sy] = ctx.P(c.x, c.y, 0);
  return `<g transform="translate(${f2(sx)} ${f2(sy)}) scale(${k}) translate(${f2(-sx)} ${f2(-sy)})">${prop(ctx, c)}</g>`;
};

// Screen half-axes of a ground circle of radius 1.
const KX = Math.sqrt(1.5), KY = Math.SQRT1_2;
const R2 = Math.SQRT1_2;
const f2 = (n) => n.toFixed(2);

/** A database drum: a cylinder with `bands` ring lines round its front. */
function drum(ctx, { cx, cy, z = 0, r, h, bands = 2, material = M }) {
  let out = cylinder(ctx, { cx, cy, z, r, h, material });
  const rx = r * KX, ry = r * KY;
  for (let k = 1; k <= bands; k++) {
    const [sx, sy] = ctx.P(cx, cy, z + (h * k) / (bands + 1));
    out += `<path d="M${f2(sx - rx)} ${f2(sy)}A${f2(rx)} ${f2(ry)} 0 0 0 ${f2(sx + rx)} ${f2(sy)}" ${ctx.paint({ stroke: "ink", sw: 1.7 })}/>`;
  }
  return out;
}

/**
 * A flat solid standing upright and turned to face the viewer, like a sign:
 * the outline `pts` ([s, z]) lies in the vertical plane through the ground
 * point (ax, ay) that runs along the screen's horizontal (world direction
 * (1, −1); s grows to the right on screen, in screen units). It is `t`
 * thick toward the
 * viewer. Only its front and its upward-facing rim show.
 */
// One unit of s is one unit on screen, like one unit of z (the plane runs
// at an angle to the screen, so world units along it look 1.22 times wider).
const SK = R2 / Math.sqrt(1.5);
const cardAt = (ax, ay, s, z, k = 0) => [ax + s * SK + k * R2, ay - s * SK + k * R2, z];
function card(ctx, { ax, ay, pts, t = 4, material = M, smooth = false }) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area >= 0 ? 1 : -1;
  const W = (p, k) => ctx.P(...cardAt(ax, ay, p[0], p[1], k));
  const walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ds = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(ds, dz) || 1;
    const ns = (sign * dz) / len, nz = (-sign * ds) / len;
    if (nz <= 1e-9) continue;
    // The rim is one shade darker than the front, so the thickness shows.
    walls.push({ q: [W(a, 0), W(b, 0), W(b, t), W(a, t)], shade: ns > 0.3 ? "right" : "left", depth: a[1] + b[1] });
  }
  walls.sort((p, q) => p.depth - q.depth);
  let out = smooth ? `<path d="${polyPath(pts.map((p) => W(p, 0)))}" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>` : "";
  for (const wl of walls) {
    const fill = `${material}-${wl.shade}`;
    out += `<path d="${polyPath(wl.q)}" ${ctx.paint({ fill, stroke: smooth ? fill : "ink", sw: smooth ? 0.6 : 0.9 })}/>`;
  }
  out += `<path d="${polyPath(pts.map((p) => W(p, t)))}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>`;
  return out;
}

/** Flat 2D content on the front of a card: local x = s, local y = −z. */
function cardFace(ctx, { ax, ay, t = 4 }, inner) {
  const o = ctx.P(...cardAt(ax, ay, 0, 0, t)), u = ctx.P(...cardAt(ax, ay, 1, 0, t)), v = ctx.P(...cardAt(ax, ay, 0, -1, t));
  const m = [u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1]].map(f2).join(" ");
  return `<g transform="matrix(${m})">${inner}</g>`;
}

/**
 * The common layout of the database icons: the drum at the back left, the
 * service symbol on a card at its lower right (screen), as in the icons.
 * `symbol(at)` draws the symbol; `at` is the card's ground point.
 */
const AT = { ax: 13, ay: 3 };
function dbLayout(ctx, c, symbol, o = {}) {
  let out = drum(ctx, { cx: c.x - 10, cy: c.y - 6, r: 16, h: 40, bands: 3, ...o });
  return out + symbol({ ax: c.x + AT.ax, ay: c.y + AT.ay });
}

/** A four-point sparkle with curved, pinched sides, in a 2D plane. */
function sparklePts(u, v, r, k = 0.16) {
  const tips = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = tips[i], b = tips[(i + 1) % 4], m = [(a[0] + b[0]) * k, (a[1] + b[1]) * k];
    for (let s = 0; s < 8; s++) {
      const t = s / 8, q = (p) => (1 - t) * (1 - t) * a[p] + 2 * t * (1 - t) * m[p] + t * t * b[p];
      pts.push([u + r * q(0), v + r * q(1)]);
    }
  }
  return pts;
}

/** A plus sign in a 2D plane: arm half-length L, arm half-width w. */
const plusPts = (u, v, L, w) =>
  [[w, L], [w, w], [L, w], [L, -w], [w, -w], [w, -L], [-w, -L], [-w, -w], [-L, -w], [-L, w], [-w, w], [-w, L]].map(([a, b]) => [u + a, v + b]);

/** Rectangle outline [s, z] from left s0, bottom z0, width w, height h. */
const rectPts = (s0, z0, w, h) => [[s0, z0], [s0 + w, z0], [s0 + w, z0 + h], [s0, z0 + h]];

/** A sheet of paper on a card, with a folded top-right corner. */
function paper(ctx, at, { s0, w, h, fold = 6 }) {
  const pts = [[s0, 0], [s0 + w, 0], [s0 + w, h - fold], [s0 + w - fold, h], [s0, h]];
  return card(ctx, { ...at, t: 3, material: "paperwhite", pts }) +
    cardFace(ctx, { ...at, t: 3 }, `<path d="M${s0 + w - fold} ${-h}V${-h + fold}H${s0 + w}" ${ctx.paint({ fill: "stone-right", stroke: "ink", sw: 1.1 })}/>`);
}

/* ---------- props ---------- */

/**
 * A flat ring lying level at height z, drawn for the angle range [a0, a1]
 * (degrees, world x–y plane): its top and the walls that face the viewer.
 */
function flatRing(ctx, { cx, cy, z, R, r, h, a0, a1, material }) {
  const arc = (rad, zz, from, to) => arcPts(cx, cy, rad, from, to, 24).map(([x, y]) => ctx.P(x, y, zz));
  let out = "";
  const wall = (rad, from, to) => {
    const lo = Math.max(a0, from), hi = Math.min(a1, to);
    if (hi <= lo) return;
    const q = [...arc(rad, z, lo, hi), ...arc(rad, z + h, hi, lo)];
    out += `<path d="${polyPath(q)}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink", sw: 1 })}/>`;
  };
  wall(r, 135, 315); // inner wall at the back faces the viewer
  wall(R, -45, 135); // outer wall at the front
  // The top: filled without outline, then only its two arcs are inked, so
  // the cut ends of a half ring leave no seam.
  out += `<path d="${polyPath([...arc(R, z + h, a0, a1), ...arc(r, z + h, a1, a0)])}" ${ctx.paint({ fill: `${material}-top` })}/>`;
  out += `<path d="${openPath(arc(R, z + h, a0, a1))}${openPath(arc(r, z + h, a0, a1))}" ${ctx.paint({ stroke: "ink" })}/>`;
  return out;
}

/** RDS: a drum inside an orbit ring, four arrows pointing out to the corners. */
function rdsProp(ctx, c) {
  const { x, y } = c, zr = 17;
  const ring = (a0, a1) => flatRing(ctx, { cx: x, cy: y, z: zr, R: 22, r: 17.5, h: 2.5, a0, a1, material: "paperwhite" });
  const arrows = (at, list) => list.map(([a, b]) => card(ctx, { ...at, t: 3, material: M, pts: arrowPts(a, b, 5.5, 13.5, 9) })).join("");
  const back = { ax: x - 5, ay: y - 5 }, front = { ax: x + 5, ay: y + 5 };
  let out = arrows(back, [[[-13, 37], [-27, 50]], [[13, 37], [27, 50]]]);
  out += ring(135, 315);
  out += drum(ctx, { cx: x, cy: y, r: 12.5, h: 36, bands: 3 });
  out += ring(-45, 135);
  out += arrows(front, [[[-15, 10], [-29, -2]], [[15, 10], [29, -2]]]);
  return out;
}

/** Aurora: the drum, a large pinched sparkle at its foot, two plus signs above. */
const auroraProp = (ctx, c) => dbLayout(ctx, c, (at) =>
  card(ctx, { ...at, t: 3, material: "paperwhite", pts: plusPts(-4, 46, 4.5, 1.6) }) +
  card(ctx, { ...at, t: 3, material: "paperwhite", pts: plusPts(6, 37, 4.5, 1.6) }) +
  card(ctx, { ...at, t: 4, material: "paperwhite", smooth: true, pts: sparklePts(2, 17, 17) }));

/** DynamoDB: the drum with a large lightning bolt over its right side. */
const dynamoProp = (ctx, c) => dbLayout(ctx, c, (at) => {
  const b = (u, v) => [-1 + u * 1.15, 2 + v * 1.15];
  return card(ctx, { ...at, t: 4, material: "yellow", pts: [b(4, 42), b(-10, 18), b(-1, 18), b(-7, 0), b(12, 25), b(3, 25), b(11, 42)] });
});

/** DocumentDB: the drum with a document carrying curly braces. */
const documentProp = (ctx, c) => dbLayout(ctx, c, (at) => {
  const br = `M-2 -25C-6 -25 -5 -21 -5 -19S-7 -16.5 -8 -16.5C-7 -16.5 -5 -16 -5 -14S-6 -8 -2 -8` +
    `M3 -25C7 -25 6 -21 6 -19S8 -16.5 9 -16.5C8 -16.5 6 -16 6 -14S7 -8 3 -8`;
  return paper(ctx, at, { s0: -12, w: 25, h: 33, fold: 7 }) + cardFace(ctx, { ...at, t: 3 }, `<path d="${br}" ${ctx.paint({ stroke: M + "-right", sw: 3 })}/>`);
});

/** ElastiCache: a memory module with contact pins, a white drum in front. */
function elastiCacheProp(ctx, c) {
  // The board: a wide card with notches on both ends and pins on top.
  const pts = [[-26, 10], [26, 10], [26, 18], [23, 18], [23, 24], [26, 24], [26, 34]];
  for (let k = 0; k < 6; k++) {
    const u = 19 - k * 7.6;
    pts.push([u + 2.4, 34], [u + 2.4, 40], [u - 2.4, 40], [u - 2.4, 34]);
  }
  pts.push([-26, 34], [-26, 24], [-23, 24], [-23, 18], [-26, 18]);
  const at = { ax: c.x - 5, ay: c.y - 5, t: 5 };
  let out = card(ctx, { ...at, material: M, pts });
  out += cardFace(ctx, at, `<rect x="-19" y="-31" width="38" height="17" rx="1.5" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2 })}/>`);
  out += drum(ctx, { cx: c.x + 6, cy: c.y + 6, r: 13, h: 28, bands: 2, material: "paperwhite" });
  return out;
}

/** MemoryDB: the drum with a large speed gauge at its foot. */
const memoryProp = (ctx, c) => dbLayout(ctx, c, (at) => {
  const R = 18;
  const p = (a, r) => [r * Math.cos((a * Math.PI) / 180), -r * Math.sin((a * Math.PI) / 180)].map(f2).join(" ");
  let ticks = "";
  for (let a = 15; a <= 165; a += 30) ticks += `M${p(a, R - 2)}L${p(a, R - 5.5)}`;
  return card(ctx, { ...at, t: 4, material: "paperwhite", smooth: true, pts: arcPts(0, 0, R, 0, 180, 28) }) +
    cardFace(ctx, at,
      `<path d="M${p(8, R - 8.5)}A${R - 8.5} ${R - 8.5} 0 0 0 ${p(172, R - 8.5)}" ${ctx.paint({ stroke: M + "-right", sw: 4, cap: "butt" })}/>` +
      `<path d="${ticks}" ${ctx.paint({ stroke: "charcoal-top", sw: 1.5 })}/>` +
      `<path d="M0 0L${p(45, R - 4)}" ${ctx.paint({ stroke: "charcoal-top", sw: 3 })}/>` +
      `<circle r="3.2" ${ctx.paint({ fill: "charcoal-top" })}/>`);
});

/** Neptune: the drum with a graph of linked nodes over its lower right. */
const neptuneProp = (ctx, c) => dbLayout(ctx, c, ({ ax, ay }) => {
  const P = (s, z) => cardAt(ax, ay, s, z, 2);
  const hub = P(0, 19), leaves = [P(-12, 10), P(-6, 34), P(12, 32), P(13, 6)];
  let out = "";
  for (const l of leaves) out += rod(ctx, hub, l, { material: "paperwhite", w: 3.2 });
  for (const l of leaves) out += ball(ctx, l, 4.8, "paperwhite");
  return out + ball(ctx, hub, 7.5, "paperwhite") + ball(ctx, hub, 3.8, M);
});

/** Keyspaces: the drum with a large C and an asterisk on its right. */
const keyspacesProp = (ctx, c) => dbLayout(ctx, c, (at) => {
  const u = 0, v = 17, R = 15, r = 9;
  let out = card(ctx, { ...at, t: 4, material: "paperwhite", smooth: true, pts: [...arcPts(u, v, R, 40, 320, 28), ...arcPts(u, v, r, 320, 40, 22)] });
  const arms = [], n = 6, hw = 2, inner = hw / Math.sin(Math.PI / n), A = 9, V = 41, L = 7.5;
  for (let k = 0; k < n; k++) {
    const a = ((90 + (k * 360) / n) * Math.PI) / 180, b = a + Math.PI / n, ux = Math.cos(a), uy = Math.sin(a);
    arms.push([A + ux * L + uy * hw, V + uy * L - ux * hw], [A + ux * L - uy * hw, V + uy * L + ux * hw], [A + Math.cos(b) * inner, V + Math.sin(b) * inner]);
  }
  return out + card(ctx, { ...at, t: 3, material: "paperwhite", pts: arms });
});

/** Timestream: the drum with a chart panel of two crossing trend lines. */
const timestreamProp = (ctx, c) => dbLayout(ctx, c, (at) =>
  card(ctx, { ...at, t: 3, material: "paperwhite", pts: rectPts(-14, 0, 30, 30) }) +
  cardFace(ctx, { ...at, t: 3 },
    `<path d="M-11 -27V-3H13" ${ctx.paint({ stroke: "charcoal-top", sw: 1.6 })}/>` +
    `<path d="M-7 -8L-1 -19L4 -12L11 -23" ${ctx.paint({ stroke: M + "-right", sw: 3.6 })}/>` +
    `<path d="M-7 -21L-1 -10L4 -17L11 -7" ${ctx.paint({ stroke: "teal-right", sw: 3.6 })}/>`));

/** Oracle Database@AWS: the drum with a tall document marked by lines and a large X. */
const oracleProp = (ctx, c) => dbLayout(ctx, c, (at) => {
  const X = [[0, 0], [4.2, 0], [7.5, 5.6], [10.8, 0], [15, 0], [9.6, 9], [15, 18], [10.8, 18], [7.5, 12.4], [4.2, 18], [0, 18], [5.4, 9]];
  return card(ctx, { ...at, t: 3, material: "paperwhite", pts: rectPts(-11, 0, 22, 36) }) +
    cardFace(ctx, { ...at, t: 3 }, `<path d="M-7 -31H1M-7 -27H7M-7 -23H7" ${ctx.paint({ stroke: M + "-right", sw: 2.2 })}/>`) +
    card(ctx, { ax: at.ax + 3 * R2, ay: at.ay + 3 * R2, t: 2, material: "red", pts: X.map(([u, v]) => [u - 7.5, 3 + v]) });
});

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconRds = svc("rds", "Amazon RDS", "Cơ sở dữ liệu quan hệ", "Amazon-RDS", grow(1.25, rdsProp), 62);
export const awsIconAurora = svc("aurora", "Amazon Aurora", "Database quan hệ hiệu năng cao", "Amazon-Aurora", grow(1.28, auroraProp), 65);
export const awsIconDynamoDb = svc("dynamodb", "Amazon DynamoDB", "NoSQL key-value và document", "Amazon-DynamoDB", grow(1.28, dynamoProp), 64);
export const awsIconDocumentDb = svc("documentdb", "Amazon DocumentDB", "Document database tương thích MongoDB", "Amazon-DocumentDB", grow(1.28, documentProp), 56);
export const awsIconElastiCache = svc("elasticache", "Amazon ElastiCache", "In-memory database/cache", "Amazon-ElastiCache", grow(1.45, elastiCacheProp), 58);
export const awsIconMemoryDb = svc("memorydb", "Amazon MemoryDB", "In-memory database bền vững", "Amazon-MemoryDB", grow(1.28, memoryProp), 56);
export const awsIconNeptune = svc("neptune", "Amazon Neptune", "Graph database", "Amazon-Neptune", grow(1.28, neptuneProp), 56);
export const awsIconKeyspaces = svc("keyspaces", "Amazon Keyspaces", "Database tương thích Cassandra", "Amazon-Keyspaces", grow(1.28, keyspacesProp), 63);
export const awsIconTimestream = svc("timestream", "Amazon Timestream for LiveAnalytics", "Time-series database", "Amazon-Timestream", grow(1.28, timestreamProp), 56);
export const awsIconOracleDatabase = svc("oracle-database", "Oracle Database@AWS", "Hạ tầng Oracle Database trên AWS", "Oracle-Database-at-AWS", grow(1.28, oracleProp), 56);

/** Group 4 in the icon set, catalog order. */
export const ICON_DATABASES_SERVICES = Object.freeze([
  awsIconRds, awsIconAurora, awsIconDynamoDb, awsIconDocumentDb, awsIconElastiCache, awsIconMemoryDb,
  awsIconNeptune, awsIconKeyspaces, awsIconTimestream, awsIconOracleDatabase,
]);
