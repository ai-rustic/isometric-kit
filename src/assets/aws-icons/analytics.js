/**
 * Icon set · Group 8 · Analytics – Phân tích dữ liệu (17 items with their
 * own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, gear, cloudPts, arcPts, kPts } from "./parts.js";
import { polyPath, openPath } from "../../core/context.js";
import { iconService } from "./define.js";

const group = "analytics";
const M = "aws-analytics";

/* ---------- local helpers ---------- */

/**
 * Outline of a band of width `w` along a polyline (2D points), with mitred
 * joints. Use with `slab` (upright) or `plate` (lying).
 */
function bandPts(pts, w) {
  const L = [], R = [], h = w / 2;
  const nrm = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  for (let i = 0; i < pts.length; i++) {
    const n0 = i > 0 ? nrm(pts[i - 1], pts[i]) : null;
    const n1 = i < pts.length - 1 ? nrm(pts[i], pts[i + 1]) : null;
    let n = n0 && n1 ? [n0[0] + n1[0], n0[1] + n1[1]] : (n0 ?? n1);
    const l = Math.hypot(n[0], n[1]) || 1;
    n = [n[0] / l, n[1] / l];
    const k = n0 && n1 ? Math.min(3, 1 / Math.max(0.3, n[0] * n1[0] + n[1] * n1[1])) : 1;
    L.push([pts[i][0] + n[0] * h * k, pts[i][1] + n[1] * h * k]);
    R.push([pts[i][0] - n[0] * h * k, pts[i][1] - n[1] * h * k]);
  }
  return [...L, ...R.reverse()];
}

/** Points on a cubic Bézier curve. */
function bezier(p0, p1, p2, p3, n = 18) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, s = 1 - t;
    out.push([0, 1].map((i) => s * s * s * p0[i] + 3 * s * s * t * p1[i] + 3 * s * t * t * p2[i] + t * t * t * p3[i]));
  }
  return out;
}

/** An upright band along a polyline in the x–z plane. */
const ribbon = (ctx, pts, { y, t = 3, w = 3, material = M }) => slab(ctx, { y, t, material, smooth: true, pts: bandPts(pts, w) });

/** A full upright ring in the x–z plane, cut by a hairline slit at angle `a`. */
const ringPts = (cu, cv, R, r, a = -45) => [...arcPts(cu, cv, R, a, a + 360, 48), ...arcPts(cu, cv, r, a + 360, a, 40)];

/** A disc outline in a 2D plane. */
const discPts = (cu, cv, r, n = 36) => arcPts(cu, cv, r, 0, 360, n).slice(0, -1);

/**
 * A magnifying glass standing upright: ring centred at (cu, cv) in the x–z
 * plane, handle to the lower right. `inner()` draws what sits inside the lens.
 */
function magnifier(ctx, { cu, cv, y, R, w = 4.5, t = 5, handle = 18, material = M, inner }) {
  let out = inner ? inner() : "";
  const a = (-45 * Math.PI) / 180, ux = Math.cos(a), uz = Math.sin(a), nx = -uz, nz = ux, hw = 3.4;
  const at = (s, d) => [cu + ux * s + nx * d, cv + uz * s + nz * d];
  out += slab(ctx, { y: y - 0.5, t: t + 1, material, pts: [at(R - 2, -hw), at(R + handle, -hw), at(R + handle, hw), at(R - 2, hw)] });
  out += slab(ctx, { y, t, material, smooth: true, pts: ringPts(cu, cv, R, R - w) });
  return out;
}

/**
 * Stream lines of the Kinesis icons: nested curves that start upright on the
 * left and run out level to the right, drawn as upright bands.
 */
function streamLines(ctx, c, { y, end = 18, v0 = 30, spread = 10, close = 6, n = 5, w = 3, from = -24 }) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2, vs = v0 + k * spread, ve = v0 + k * close, us = from + (2 - Math.abs(k)) * 3;
    const pts = bezier([us, vs], [us, ve], [us + 8, ve], [end, ve]).map(([u, v]) => [c.x + u, v]);
    out += ribbon(ctx, pts, { y, t: 2, w, material: M });
  }
  return out;
}

/**
 * A funnel (an upside-down cone): tip at z0, open rim of radius r at z1.
 */
function funnel(ctx, { cx, cy, z0, z1, r, material = M }) {
  const rim = (a0, a1) => arcPts(cx, cy, r, a0, a1, 12).map(([x, y]) => ctx.P(x, y, z1));
  const tip = ctx.P(cx, cy, z0);
  let out = `<path d="${polyPath([tip, ...rim(135, 45)])}" ${ctx.paint({ fill: `${material}-left`, stroke: `${material}-left`, sw: 0.6 })}/>`;
  out += `<path d="${polyPath([tip, ...rim(45, -45)])}" ${ctx.paint({ fill: `${material}-right`, stroke: `${material}-right`, sw: 0.6 })}/>`;
  out += `<path d="${openPath([rim(135, 135)[0], tip, rim(-45, -45)[0]])}" ${ctx.paint({ stroke: "ink" })}/>`;
  out += onFace(ctx, "top", cx, cy, z1, `<circle r="${r}" ${ctx.paint({ fill: `${material}-top`, stroke: "ink" })}/>` +
    `<circle r="${r * 0.74}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** Wavy bands stacked upright in the x–z plane (the water of the stream icons). */
function waves(ctx, c, { y, vs = [5, 12.5, 20], w = 3.2, amp = 2.2, len = 46 }) {
  let out = "";
  for (const v0 of vs) {
    const pts = [];
    for (let k = 0; k <= 40; k++) pts.push([c.x - len / 2 + (len * k) / 40, v0 + amp * Math.sin((k / 40) * Math.PI * 5)]);
    out += ribbon(ctx, pts, { y, t: 3, w });
  }
  return out;
}

/** A small floating cube (data block). */
const block = (ctx, x, y, z, s, material = "paperwhite") => roundedBox(ctx, { x: x - s / 2, y: y - s / 2, z, w: s, d: s, h: s, r: 0.8, material });

/* ---------- props ---------- */

/** Athena: a magnifying glass with a bucket in the lens and speed lines behind. */
function athenaProp(ctx, c) {
  const y = c.y - 2, cu = c.x - 3, cv = 30;
  let out = "";
  for (const [v, l] of [[37, 9], [30, 11], [23, 9]]) out += ribbon(ctx, [[c.x - 28, v], [c.x - 28 + l, v]], { y: y + 1, w: 3 });
  out += magnifier(ctx, {
    cu, cv, y, R: 16, handle: 15,
    inner: () => {
      const b = [[cu - 6.5, cv + 6], [cu + 6.5, cv + 6], ...arcPts(cu, cv - 6, 4.5, 0, -180, 8).map(([u, v]) => [u, v - 0.5 * (4.5 - Math.abs(u - cu))])];
      return slab(ctx, { y: y + 1, t: 3, material: "yellow", pts: b }) +
        onFace(ctx, "left", cu, y + 4, cv + 6, `<ellipse rx="6.5" ry="2.2" ${ctx.paint({ fill: "yellow-right", stroke: "ink", sw: 0.9 })}/>` +
          `<path d="M-6.2 5.5Q0 8.5 6.2 5.5" ${ctx.paint({ stroke: "ink", sw: 0.9 })}/>`);
    },
  });
  return out;
}

/** EMR: a disc with a plus sign wired to four nodes on its right. */
function emrProp(ctx, c) {
  const y = c.y - 2, P = (u, v) => [c.x + u, y + 2.5, v];
  const C = P(-15, 27), T = P(0, 47), R1 = P(17, 38), R2 = P(17, 18), B = P(0, 7.5);
  let out = "";
  for (const [a, b] of [[C, T], [C, B], [T, R1], [T, R2], [B, R1], [B, R2]]) out += rod(ctx, a, b, { material: "stone", w: 2.4 });
  out += slab(ctx, { y, t: 5, material: M, smooth: true, pts: discPts(c.x - 15, 27, 11) });
  out += slab(ctx, { y: y + 5, t: 1.5, material: "paperwhite", pts: [[-1.5, 6], [1.5, 6], [1.5, 1.5], [6, 1.5], [6, -1.5], [1.5, -1.5], [1.5, -6], [-1.5, -6], [-1.5, -1.5], [-6, -1.5], [-6, 1.5], [-1.5, 1.5]].map(([u, v]) => [c.x - 15 + u, 27 + v]) });
  for (const p of [T, R1, R2, B]) out += ball(ctx, p, 5, "paperwhite");
  return out;
}

/** Redshift: a database cylinder with a rising line chart on its front. */
function redshiftProp(ctx, c) {
  const r = 18, cx = c.x, cy = c.y;
  let out = cylinder(ctx, { cx, cy, z: 0, r, h: 42, material: M });
  out += onFace(ctx, "top", cx, cy, 42, `<circle r="${r - 4}" ${ctx.paint({ stroke: M + "-left", sw: 1 })}/>`);
  const at = (a, v) => [cx + (r + 1) * Math.cos((a * Math.PI) / 180), cy + (r + 1) * Math.sin((a * Math.PI) / 180), v];
  const pts = [at(88, 11), at(62, 22), at(32, 18), at(4, 31)];
  for (let i = 0; i < pts.length - 1; i++) out += rod(ctx, pts[i], pts[i + 1], { material: "paperwhite", w: 2.4 });
  for (const p of pts) out += ball(ctx, p, 3, "paperwhite");
  return out;
}

/** OpenSearch Service: a row of bars with a magnifying glass in front. */
function openSearchProp(ctx, c) {
  let out = "";
  for (const [u, h] of [[-24, 24], [-13, 36], [-2, 44], [9, 30]]) out += roundedBox(ctx, { x: c.x + u, y: c.y - 18, z: 0, w: 9, d: 9, h, r: 1.5, material: M });
  out += magnifier(ctx, { cu: c.x - 2, cv: 22, y: c.y + 2, R: 13, w: 4, handle: 14, material: "paperwhite" });
  return out;
}

/** CloudSearch: a large magnifying glass with a cloud in the lens. */
function cloudSearchProp(ctx, c) {
  const y = c.y - 2, cu = c.x - 5, cv = 32;
  return magnifier(ctx, {
    cu, cv, y, R: 19, w: 5, handle: 14,
    inner: () => slab(ctx, { y: y + 1, t: 3, material: "paperwhite", smooth: true, pts: cloudPts(cu - 1.7, cv - 9, 0.56) }),
  });
}

/** Kinesis Data Streams: stream lines running into a disc with a data grid. */
function kinesisDataProp(ctx, c) {
  const y = c.y - 4;
  let out = streamLines(ctx, c, { y });
  const cu = c.x + 14, cv = 13, t = 5;
  out += slab(ctx, { y: y + 4, t, material: M, smooth: true, pts: discPts(cu, cv, 11) });
  const sq = (u, v, s) => `<rect x="${u}" y="${v}" width="${s}" height="${s}" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.7 })}/>`;
  out += onFace(ctx, "left", cu, y + 4 + t, cv, sq(-6, -6, 4.5) + sq(1, -7, 4) + sq(-2, 1, 5) + sq(4, 0, 3));
  return out;
}

/** Kinesis Video Streams: stream lines running into a screen with a play mark. */
function kinesisVideoProp(ctx, c) {
  const y = c.y - 4;
  let out = streamLines(ctx, c, { y, v0: 32 });
  const x = c.x + 2, w = 24, h = 17, z = 4, by = y + 4, d = 4;
  out += roundedBox(ctx, { x, y: by, z, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x, by + d, z + h, `<path d="M9 4.5L17 8.5L9 12.5Z" ${ctx.paint({ fill: M + "-top", stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** Data Firehose: stream lines gathered into a nozzle, spraying out on the right. */
function firehoseProp(ctx, c) {
  const y = c.y - 2;
  let out = streamLines(ctx, c, { y: y + 1.5, end: -4, v0: 28, spread: 10, close: 2.6, n: 4, from: -26 });
  out += slab(ctx, { y: y - 2, t: 9, material: "paperwhite", pts: [[-7, 21], [-3, 21], [-3, 35], [-7, 35]].map(([u, v]) => [c.x + u, v]) });
  out += slab(ctx, { y: y - 1, t: 7, material: M, pts: [[-3, 24], [11, 19], [11, 37], [-3, 32]].map(([u, v]) => [c.x + u, v]) });
  for (const k of [-1.5, -0.5, 0.5, 1.5]) out += ribbon(ctx, [[c.x + 15, 28 + k * 4], [c.x + 26, 28 + k * 8.5]], { y: y + 1.5, t: 2, w: 2.6 });
  return out;
}

/** Managed Service for Apache Flink: a gear standing over waves. */
function flinkProp(ctx, c) {
  let out = gear(ctx, { cx: c.x, y: c.y - 6, cz: 37, r: 13, t: 5, teeth: 9, material: M });
  out += waves(ctx, c, { y: c.y - 1 });
  return out;
}

/** MSK: a triangle of three nodes around a K, standing over waves. */
function mskProp(ctx, c) {
  const y = c.y - 6, P = (u, v) => [c.x + u, y + 2.5, v];
  const A = P(0, 49), B = P(-13, 29), C = P(13, 29);
  let out = rod(ctx, A, B, { material: M, w: 3 }) + rod(ctx, B, C, { material: M, w: 3 }) + rod(ctx, C, A, { material: M, w: 3 });
  for (const p of [A, B, C]) out += ball(ctx, p, 4.5, "paperwhite");
  out += slab(ctx, { y: y + 2, t: 3, material: M, pts: kPts(c.x, 30, 10, 12.5) });
  out += waves(ctx, c, { y: c.y - 1 });
  return out;
}

/** Glue: blocks dropping into a funnel, an arrow pointing down out of it. */
function glueProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 2, t: 4, material: M, pts: arrowPts([c.x, 14], [c.x, 0], 5, 12, 7) });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 14, r: 3, h: 8, material: M });
  out += funnel(ctx, { cx: c.x, cy: c.y, z0: 20, z1: 38, r: 16 });
  out += block(ctx, c.x - 7, c.y - 5, 42, 5.5) + block(ctx, c.x + 4, c.y - 9, 47, 5) + block(ctx, c.x + 3, c.y + 2, 43, 4.5);
  return out;
}

/** Glue DataBrew: a tray holding forked curves, two bars, a dot and a diamond. */
function dataBrewProp(ctx, c) {
  const z = 3;
  let out = roundedBox(ctx, { x: c.x - 26, y: c.y - 20, z: 0, w: 52, d: 40, h: z, r: 3, material: "paperwhite" });
  for (const s of [-1, 1]) {
    const pts = bezier([-14, 0], [0, 0], [2, 13 * s], [15, 13 * s]).map(([u, v]) => [c.x + u, c.y + v]);
    out += plate(ctx, { z, h: 2, material: M, pts: bandPts(pts, 3) });
    out += plate(ctx, { z, h: 2, material: M, pts: [[c.x + 15, c.y + 13 * s - 4.5], [c.x + 23, c.y + 13 * s], [c.x + 15, c.y + 13 * s + 4.5]] });
  }
  out += ball(ctx, [c.x - 18, c.y - 9, z + 3.5], 3.5, M);
  out += plate(ctx, { z, h: 5, material: "yellow", pts: [[c.x - 10, c.y + 4], [c.x - 6, c.y + 8], [c.x - 10, c.y + 12], [c.x - 14, c.y + 8]] });
  out += ball(ctx, [c.x - 23, c.y + 1, z + 2.5], 2.5, M);
  out += roundedBox(ctx, { x: c.x + 1, y: c.y - 3, z, w: 5, d: 6, h: 10, r: 1, material: M });
  out += roundedBox(ctx, { x: c.x + 9, y: c.y - 3, z, w: 5, d: 6, h: 17, r: 1, material: M });
  return out;
}

/** Lake Formation: a funnel pouring blocks into a round lake with waves. */
function lakeFormationProp(ctx, c) {
  const lx = c.x + 4, ly = c.y + 4, h = 5;
  let out = cylinder(ctx, { cx: lx, cy: ly, z: 0, r: 22, h, material: M });
  let w = "";
  for (const [v, u0, l] of [[-4, -6, 16], [4, -12, 22], [12, -8, 14]]) {
    let d = `M${u0} ${v}`;
    for (let k = 1; k <= 4; k++) d += `q${l / 8} ${k % 2 ? -2.4 : 2.4} ${l / 4} 0`;
    w += `<path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2 })}/>`;
  }
  out += onFace(ctx, "top", lx, ly, h, w);
  const fx = c.x - 9, fy = c.y - 9;
  out += slab(ctx, { y: fy - 1.5, t: 3, material: "paperwhite", pts: arrowPts([fx, 15], [fx, h + 1], 3.5, 9, 5) });
  out += funnel(ctx, { cx: fx, cy: fy, z0: 17, z1: 30, r: 9 });
  out += block(ctx, fx - 3, fy - 2, 33, 4.5) + block(ctx, fx + 3, fy - 4, 37, 4) + block(ctx, fx + 2, fy + 3, 34, 3.5);
  return out;
}

/** Data Exchange: a disc with a right chevron behind a panel with a left chevron. */
function dataExchangeProp(ctx, c) {
  const yb = c.y - 12;
  let out = slab(ctx, { y: yb, t: 4, material: M, smooth: true, pts: discPts(c.x + 9, 34, 14) });
  out += slab(ctx, { y: yb + 4, t: 1.6, material: "paperwhite", pts: bandPts([[c.x + 6, 41], [c.x + 13, 34], [c.x + 6, 27]], 3) });
  out += ribbon(ctx, [[c.x - 26, 45], [c.x - 9, 45]], { y: yb, w: 3 });
  out += ribbon(ctx, [[c.x - 22, 38], [c.x - 9, 38]], { y: yb, w: 3 });
  const x = c.x - 22, y = c.y + 2, w = 25, d = 5, h = 25;
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, h, `<path d="M15 6L7 12.5L15 19" ${ctx.paint({ stroke: M + "-left", sw: 3.2 })}/>`);
  out += ribbon(ctx, [[c.x + 6, 4], [c.x + 26, 4]], { y: c.y + 4, w: 3 });
  return out;
}

/** DataZone: four nodes on a square, a chevron pointing out of each side. */
function dataZoneProp(ctx, c) {
  // Square laid out along the screen axes: a = screen right, b = toward the viewer.
  const W = (a, b) => [c.x + (a + b) / Math.SQRT2, c.y + (b - a) / Math.SQRT2];
  const s = 15, zr = 5;
  const chev = (da, db) => {
    const at = (f, n) => W(da * f - db * n, db * f + da * n);
    return plate(ctx, { z: 0, h: 4, material: M, pts: bandPts([at(20, -9), at(28, 0), at(20, 9)], 4) });
  };
  let out = chev(0, -1) + chev(-1, 0) + chev(1, 0);
  const N = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => [...W(a, b), zr]);
  for (const [a, b] of [[0, 1], [0, 3], [1, 2], [3, 2]]) out += rod(ctx, N[a], N[b], { material: "stone", w: 3 });
  for (const i of [0, 1, 3, 2]) out += ball(ctx, N[i], 5, i % 2 ? M : "paperwhite");
  out += chev(0, 1);
  return out;
}

/** Clean Rooms: a padlock wired to six nodes around it. */
function cleanRoomsProp(ctx, c) {
  const y = c.y, P = (u, v) => [c.x + u, y, v];
  let out = "";
  for (const [a, b] of [[P(-10, 23), P(-20, 34)], [P(10, 23), P(20, 34)], [P(-10, 10), P(-20, 6)], [P(10, 10), P(20, 6)], [P(0, 8), P(0, 5)]]) out += rod(ctx, a, b, { material: "stone", w: 2.4 });
  for (const p of [P(-21, 36), P(21, 36), P(-21, 5), P(21, 5)]) out += ball(ctx, p, 4, "paperwhite");
  out += ball(ctx, P(0, 4.5), 4.5, M);
  const sh = [[-7, 24], [-7, 31], ...arcPts(0, 31, 7, 180, 0, 12).slice(1, -1), [7, 31], [7, 24]].map(([u, v]) => [c.x + u, v]);
  out += rod(ctx, P(0, 40), P(0, 45), { material: "stone", w: 2.4 });
  out += slab(ctx, { y: y - 2, t: 4, material: "metal", pts: bandPts(sh, 3.6) });
  out += ball(ctx, P(0, 48), 4.5, M);
  const x = c.x - 11, by = y - 5, w = 22, d = 10, h = 17, z = 8;
  out += roundedBox(ctx, { x, y: by, z, w, d, h, r: 2, material: M });
  out += onFace(ctx, "left", x, by + d, z + h, `<circle cx="11" cy="7" r="2.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>` +
    `<rect x="10" y="8.5" width="2" height="5.5" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** Entity Resolution: five nodes joined by crossing links. */
function entityResolutionProp(ctx, c) {
  const y = c.y, P = (ix, iy) => [c.x + (ix - 28) * 0.9, y, (54 - iy) * 0.9 + 4];
  const TL = P(17, 6), TR = P(48, 6), L = P(6, 25), R = P(50, 37), B = P(29, 50);
  let out = "";
  for (const [a, b] of [[TL, TR], [L, TR], [TL, R], [B, TR], [L, B], [B, R]]) out += rod(ctx, a, b, { material: M, w: 2.6 });
  for (const p of [TL, TR, L, R, B]) out += ball(ctx, p, 5, p === L || p === R ? "paperwhite" : M);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconAthena = svc("athena", "Amazon Athena", "Truy vấn dữ liệu bằng SQL", "Amazon-Athena", athenaProp, 51);
export const awsIconEmr = svc("emr", "Amazon EMR", "Spark, Hadoop và Big Data", "Amazon-EMR", emrProp, 52);
export const awsIconRedshift = svc("redshift", "Amazon Redshift", "Data warehouse", "Amazon-Redshift", redshiftProp, 42);
export const awsIconOpenSearch = svc("opensearch", "Amazon OpenSearch Service", "Tìm kiếm và phân tích dữ liệu", "Amazon-OpenSearch-Service", openSearchProp, 44);
export const awsIconCloudSearch = svc("cloudsearch", "Amazon CloudSearch", "Công cụ tìm kiếm được quản lý", "Amazon-CloudSearch", cloudSearchProp, 51);
export const awsIconKinesisDataStreams = svc("kinesis-data-streams", "Amazon Kinesis Data Streams", "Streaming dữ liệu", "Amazon-Kinesis-Data-Streams", kinesisDataProp, 54);
export const awsIconKinesisVideoStreams = svc("kinesis-video-streams", "Amazon Kinesis Video Streams", "Streaming video", "Amazon-Kinesis-Video-Streams", kinesisVideoProp, 56);
export const awsIconDataFirehose = svc("data-firehose", "Amazon Data Firehose", "Truyền dữ liệu streaming", "Amazon-Data-Firehose", firehoseProp, 50);
export const awsIconManagedFlink = svc("managed-flink", "Amazon Managed Service for Apache Flink", "Xử lý streaming bằng Flink", "Amazon-Managed-Service-for-Apache-Flink", flinkProp, 42);
export const awsIconMsk = svc("msk", "Amazon MSK", "Apache Kafka được quản lý", "Amazon-Managed-Streaming-for-Apache-Kafka", mskProp, 49);
export const awsIconGlue = svc("glue", "AWS Glue", "ETL và tích hợp dữ liệu", "AWS-Glue", glueProp, 52);
export const awsIconGlueDataBrew = svc("glue-databrew", "AWS Glue DataBrew", "Chuẩn bị dữ liệu trực quan", "AWS-Glue-DataBrew", dataBrewProp, 20);
export const awsIconLakeFormation = svc("lake-formation", "AWS Lake Formation", "Xây dựng và quản trị data lake", "AWS-Lake-Formation", lakeFormationProp, 41);
export const awsIconDataExchange = svc("data-exchange", "AWS Data Exchange", "Trao đổi và mua dữ liệu", "AWS-Data-Exchange", dataExchangeProp, 48);
export const awsIconDataZone = svc("datazone", "Amazon DataZone", "Quản trị và chia sẻ dữ liệu", "Amazon-DataZone", dataZoneProp, 10);
export const awsIconCleanRooms = svc("clean-rooms", "AWS Clean Rooms", "Phân tích dữ liệu liên tổ chức", "AWS-Clean-Rooms", cleanRoomsProp, 53);
export const awsIconEntityResolution = svc("entity-resolution", "AWS Entity Resolution", "Đối sánh và hợp nhất dữ liệu", "AWS-Entity-Resolution", entityResolutionProp, 52);

/** Group 8 in the icon set, catalog order. */
export const ICON_ANALYTICS_SERVICES = Object.freeze([
  awsIconAthena, awsIconEmr, awsIconRedshift, awsIconOpenSearch, awsIconCloudSearch, awsIconKinesisDataStreams,
  awsIconKinesisVideoStreams, awsIconDataFirehose, awsIconManagedFlink, awsIconMsk, awsIconGlue, awsIconGlueDataBrew,
  awsIconLakeFormation, awsIconDataExchange, awsIconDataZone, awsIconCleanRooms, awsIconEntityResolution,
]);
