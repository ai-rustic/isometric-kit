/**
 * Icon set · Group 8 · Analytics – Phân tích dữ liệu (17 items with their
 * own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 *
 * Most icons here are line drawings. They stand upright in the x–z plane,
 * laid out from the icon's own 80 × 80 grid through `iconMap`, so the parts
 * keep the icon's arrangement and proportions.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, gear, cloudPts, arcPts, kPts } from "./parts.js";
import { polyPath, openPath } from "../../core/context.js";
import { iconService } from "./define.js";

const group = "analytics";
const M = "aws-analytics";

/* ---------- local helpers ---------- */

/**
 * Maps a point of the icon's 80 × 80 grid (x right, y down) to the upright
 * x–z plane through the footprint centre: `k` world units per icon unit,
 * icon column `mid` on the centre line, icon row `base` on the ground.
 */
const iconMap = (c, k = 0.95, base = 68, mid = 40) => (ix, iy) => [c.x + (ix - mid) * k, (base - iy) * k];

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
const ribbon = (ctx, pts, { y, t = 4, w = 3.6, material = M }) => slab(ctx, { y, t, material, smooth: true, pts: bandPts(pts, w) });

/** A full upright ring in the x–z plane, cut by a hairline slit at angle `a`. */
const ringPts = (cu, cv, R, r, a = -45) => [...arcPts(cu, cv, R, a, a + 360, 48), ...arcPts(cu, cv, r, a + 360, a, 40)];

/** A disc outline in a 2D plane. */
const discPts = (cu, cv, r, n = 36) => arcPts(cu, cv, r, 0, 360, n).slice(0, -1);

/** A plus sign outline centred on (cu, cv): arm length `l`, bar width `w`. */
const plusPts = (cu, cv, l, w) => {
  const a = l / 2, b = w / 2;
  return [[-b, a], [b, a], [b, b], [a, b], [a, -b], [b, -b], [b, -a], [-b, -a], [-b, -b], [-a, -b], [-a, b], [-b, b]].map(([u, v]) => [cu + u, cv + v]);
};

/**
 * A magnifying glass standing upright: a thick ring centred at (cu, cv) in
 * the x–z plane, a pale glass disc inside, the handle to the lower right.
 * `inner()` draws what sits on the glass.
 */
function magnifier(ctx, { cu, cv, y, R, w = 5, t = 6, handle = 16, material = M, glass = "paperwhite", inner }) {
  const a = (-45 * Math.PI) / 180, ux = Math.cos(a), uz = Math.sin(a), nx = -uz, nz = ux, hw = 4.2;
  const at = (s, d) => [cu + ux * s + nx * d, cv + uz * s + nz * d];
  let out = slab(ctx, { y, t, material, smooth: true, pts: ringPts(cu, cv, R, R - w) });
  out += slab(ctx, { y: y - 0.5, t: t + 1, material, pts: [at(R - 2, -hw), at(R + handle, -hw), at(R + handle, hw), at(R - 2, hw)] });
  // The glass sits near the front of the ring, so the ring's inner wall stays behind it.
  if (glass) out += slab(ctx, { y: y + t - 1.6, t: 0.8, material: glass, smooth: true, pts: discPts(cu, cv, R - w + 0.2) });
  out += inner ? inner(y + t - 0.8) : "";
  return out;
}

/**
 * The stream lines of the Kinesis icons, from the icon grid: two curves
 * come down from the top left and level out to the right, two come up from
 * the bottom left toward the lower right, where the service's symbol sits.
 */
function kinesisLines(ctx, I, y) {
  const curves = [
    [[25, 11], [25, 23], [30, 29], [68, 29]],
    [[12, 30], [24, 30], [33, 36], [68, 36]],
    [[12, 42], [24, 42], [36, 43], [52, 43]],
    [[12, 54], [22, 48], [30, 47], [44, 47]],
    [[25, 68], [25, 58], [31, 53], [42, 53]],
  ];
  let out = "";
  for (const [a, b, d, e] of curves) out += ribbon(ctx, bezier(I(...a), I(...b), I(...d), I(...e)), { y, t: 2.5, w: 3.8 });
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
    `<circle r="${r * 0.76}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** Wavy bands stacked upright in the x–z plane (the water of the stream icons). */
function waves(ctx, c, { y, vs = [5, 14, 23], w = 4, amp = 2.6, len = 52, t = 5 }) {
  let out = "";
  for (const v0 of vs) {
    const pts = [];
    for (let k = 0; k <= 48; k++) pts.push([c.x - len / 2 + (len * k) / 48, v0 + amp * Math.sin((k / 48) * Math.PI * 6)]);
    out += ribbon(ctx, pts, { y, t, w });
  }
  return out;
}

/** A small cube (data block). */
const block = (ctx, x, y, z, s, material = "paperwhite") => roundedBox(ctx, { x: x - s / 2, y: y - s / 2, z, w: s, d: s, h: s, r: 0.8, material });

/* ---------- props ---------- */

/** Athena: a magnifying glass with a bucket on its glass and speed lines on the left. */
function athenaProp(ctx, c) {
  const t = 6, y = c.y - t / 2, I = iconMap(c, 0.98, 70);
  const [cu, cv] = I(39, 35), R = 19.5, w = 5;
  let out = "";
  // Three speed lines running into the ring from the left.
  for (const [dv, u0] of [[7, -25], [0, -28], [-7, -25]]) {
    out += ribbon(ctx, [[c.x + u0, cv + dv], [cu - Math.sqrt(R * R - dv * dv) + 2, cv + dv]], { y: y + 1, t: 4, w: 3.6 });
  }
  out += magnifier(ctx, {
    cu, cv, y, R, w, t, handle: 13,
    inner: (yg) => {
      // The bucket: a tapered pail, its opening seen as a dark ellipse.
      const top = cv + 7, bot = cv - 7.5;
      const pail = [[cu - 8, top], [cu + 8, top], [cu + 6, bot + 1.5], ...arcPts(cu, bot + 1.5, 6, 0, -180, 8).map(([u, v]) => [u, bot + 1.5 + (v - bot - 1.5) * 0.35]).slice(1, -1), [cu - 6, bot + 1.5]];
      return slab(ctx, { y: yg, t: 3, material: M, pts: pail }) +
        onFace(ctx, "left", cu, yg + 3, top, `<ellipse rx="8" ry="2.6" ${ctx.paint({ fill: M + "-right", stroke: "paperwhite-top", sw: 1.4 })}/>`);
    },
  });
  return out;
}

/** EMR: a disc with a plus sign, wired to a network of four nodes on its right. */
function emrProp(ctx, c) {
  const t = 6, y = c.y - t / 2, I = iconMap(c, 0.98, 70, 43);
  const at = (ix, iy) => { const [u, v] = I(ix, iy); return [u, y + t / 2, v]; };
  const C = at(25, 43), T = at(43, 19), RT = at(62, 30), RB = at(62, 53), B = at(43, 64);
  let out = "";
  for (const [a, b] of [[C, T], [C, B], [C, RT], [C, RB], [T, RB], [B, RT]]) out += rod(ctx, a, b, { material: "stone", w: 3.2 });
  for (const p of [T, RT]) out += ball(ctx, p, 5.8, M);
  out += slab(ctx, { y, t, material: M, smooth: true, pts: discPts(C[0], C[2], 13) });
  out += slab(ctx, { y: y + t, t: 2, material: "paperwhite", pts: plusPts(C[0], C[2], 15, 4) });
  for (const p of [RB, B]) out += ball(ctx, p, 5.8, M);
  return out;
}

/** Redshift: a database cylinder with a rising line chart on its front. */
function redshiftProp(ctx, c) {
  const r = 18, cx = c.x, cy = c.y;
  let out = cylinder(ctx, { cx, cy, z: 0, r, h: 44, material: M });
  out += onFace(ctx, "top", cx, cy, 44, `<circle r="${r - 4}" ${ctx.paint({ stroke: M + "-left", sw: 1 })}/>`);
  const at = (a, v) => [cx + (r + 1) * Math.cos((a * Math.PI) / 180), cy + (r + 1) * Math.sin((a * Math.PI) / 180), v];
  const pts = [at(92, 11), at(64, 22), at(34, 18), at(6, 32)];
  for (let i = 0; i < pts.length - 1; i++) out += rod(ctx, pts[i], pts[i + 1], { material: "paperwhite", w: 3 });
  for (const p of pts) out += ball(ctx, p, 3.6, "paperwhite");
  return out;
}

/** OpenSearch Service: a row of five bars with a magnifying glass in front of the middle. */
function openSearchProp(ctx, c) {
  let out = "";
  for (const [u, h] of [[-27, 30], [-16, 42], [-5, 50], [6, 42], [17, 36]]) out += roundedBox(ctx, { x: c.x + u, y: c.y - 16, z: 0, w: 9, d: 9, h, r: 1.5, material: M });
  out += magnifier(ctx, { cu: c.x - 3, cv: 25, y: c.y - 1, R: 14, w: 4.5, t: 6, handle: 12, material: "paperwhite", glass: M });
  return out;
}

/** CloudSearch: a large magnifying glass with a cloud on its glass. */
function cloudSearchProp(ctx, c) {
  const t = 6, y = c.y - t / 2, I = iconMap(c, 0.98, 70);
  const [cu, cv] = I(37, 33);
  return magnifier(ctx, {
    cu, cv, y, R: 21, w: 5.5, t, handle: 13,
    inner: (yg) => slab(ctx, { y: yg, t: 3, material: M, smooth: true, pts: cloudPts(cu - 1, cv - 7.5, 0.6) }),
  });
}

/** Kinesis Data Streams: stream lines running into a disc with a data grid. */
function kinesisDataProp(ctx, c) {
  const t = 5, y = c.y - t / 2, I = iconMap(c, 0.92, 70);
  let out = kinesisLines(ctx, I, y - 2);
  const [cu, cv] = I(55, 54);
  out += slab(ctx, { y, t, material: M, smooth: true, pts: discPts(cu, cv, 12.5) });
  const sq = (u, v, w, h) => `<rect x="${u}" y="${v}" width="${w}" height="${h}" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "left", cu, y + t, cv, sq(-8, -8, 6, 4.5) + sq(1, -8, 7, 4.5) + sq(-8, -1.5, 4.5, 4) + sq(-1.5, -1.5, 9, 4) + sq(-6, 4.5, 6, 4) + sq(2, 4.5, 5, 4));
  return out;
}

/** Kinesis Video Streams: stream lines running into a screen with a play mark. */
function kinesisVideoProp(ctx, c) {
  const t = 6, y = c.y - t / 2, I = iconMap(c, 0.92, 70);
  let out = kinesisLines(ctx, I, y - 2);
  const [x0, z1] = I(40, 44), [x1, z0] = I(68, 66), w = x1 - x0, h = z1 - z0;
  out += roundedBox(ctx, { x: x0, y, z: z0, w, d: t, h, r: 2, material: "paperwhite" });
  out += onFace(ctx, "left", x0, y + t, z1, `<rect x="2.2" y="2.2" width="${w - 4.4}" height="${h - 4.4}" rx="1.5" ${ctx.paint({ stroke: M + "-left", sw: 1.6 })}/>` +
    `<path d="M${w / 2 - 4} ${h / 2 - 6}L${w / 2 + 6} ${h / 2}L${w / 2 - 4} ${h / 2 + 6}Z" ${ctx.paint({ fill: M + "-top", stroke: "ink", sw: 1 })}/>`);
  return out;
}

/** Data Firehose: stream lines gathered into a nozzle that sprays out on the right. */
function firehoseProp(ctx, c) {
  const t = 4, y = c.y - t / 2, I = iconMap(c, 1, 66, 40);
  let out = "";
  for (const [a, b, d, e] of [
    [[14, 12], [14, 28], [22, 33], [35, 33]],
    [[11, 39.5], [20, 39.5], [26, 39.5], [35, 39.5]],
    [[14, 67], [14, 51], [22, 46], [35, 46]],
  ]) out += ribbon(ctx, bezier(I(...a), I(...b), I(...d), I(...e)), { y, t, w: 3.8 });
  // Nozzle: a collar, then a cone narrowing to the right.
  out += slab(ctx, { y: y - 5, t: t + 10, material: "paperwhite", pts: [I(33, 29), I(38, 29), I(38, 50), I(33, 50)] });
  out += slab(ctx, { y: y - 4, t: t + 8, material: M, pts: [I(38, 30), I(56, 34.5), I(56, 44.5), I(38, 49)] });
  // Spray: three lines fanning out.
  for (const [a, b] of [[[57, 36.5], [70, 31]], [[57, 39.5], [71, 39.5]], [[57, 42.5], [70, 48]]]) out += ribbon(ctx, [I(...a), I(...b)], { y, t, w: 3.4 });
  return out;
}

/** Managed Service for Apache Flink: a gear standing over waves. */
function flinkProp(ctx, c) {
  const y = c.y - 3;
  let out = gear(ctx, { cx: c.x, y: y - 4, cz: 39, r: 15, t: 6, teeth: 9, material: M });
  out += onFace(ctx, "left", c.x, y + 2, 39, `<circle r="5.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  out += waves(ctx, c, { y });
  return out;
}

/** MSK: a solid triangle with a K, a node on each corner, standing over waves. */
function mskProp(ctx, c) {
  const y = c.y - 3, t = 5, A = [c.x, 51], B = [c.x - 18, 27], C = [c.x + 18, 27];
  let out = slab(ctx, { y: y - 5, t, material: M, pts: [B, C, A] });
  out += slab(ctx, { y: y, t: 1.6, material: "paperwhite", pts: kPts(c.x, 31, 11, 13) });
  for (const [u, v] of [A, B, C]) out += ball(ctx, [u, y - 2.5, v], 5, "paperwhite");
  out += waves(ctx, c, { y: y + 2, vs: [4, 11.5, 19], w: 3.6, amp: 2.2, t: 4 });
  return out;
}

/** Glue: blocks dropping into a funnel, an arrow pointing down out of it. */
function glueProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 2.5, t: 5, material: M, pts: arrowPts([c.x, 14], [c.x, 0], 6, 15, 9) });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 12, r: 3.6, h: 10, material: M });
  out += funnel(ctx, { cx: c.x, cy: c.y, z0: 19, z1: 40, r: 20 });
  out += block(ctx, c.x - 8, c.y - 7, 43, 7) + block(ctx, c.x + 6, c.y - 11, 46, 6.5) + block(ctx, c.x + 4, c.y + 3, 43, 6);
  return out;
}

/** Glue DataBrew: a framed tray holding a dot, a diamond, curves forking to two arrows, and two bars. */
function dataBrewProp(ctx, c) {
  const x = c.x - 27, y = c.y - 23, W = 54, D = 46, f = 4, hw = 7, z = 2.5;
  // Floor, then the back and left walls of the frame.
  let out = roundedBox(ctx, { x, y, z: 0, w: W, d: D, h: z, r: 3, material: "paperwhite" });
  out += roundedBox(ctx, { x, y, z: 0, w: W, d: f, h: hw, r: 1.5, material: M });
  out += roundedBox(ctx, { x, y: y + f, z: 0, w: f, d: D - 2 * f, h: hw, r: 1.5, material: M });
  for (const s of [-1, 1]) {
    const pts = bezier([-12, 0], [1, 0], [2, 13 * s], [14, 13 * s]).map(([u, v]) => [c.x + u, c.y + v]);
    out += plate(ctx, { z, h: 2.5, material: M, pts: bandPts(pts, 4) });
    out += plate(ctx, { z, h: 2.5, material: M, pts: [[c.x + 13, c.y + 13 * s - 5.5], [c.x + 22, c.y + 13 * s], [c.x + 13, c.y + 13 * s + 5.5]] });
  }
  out += ball(ctx, [c.x - 16, c.y - 9, z + 4], 4, M);
  out += plate(ctx, { z, h: 5, material: M, pts: [[c.x - 12, c.y + 3], [c.x - 7, c.y + 8], [c.x - 12, c.y + 13], [c.x - 17, c.y + 8]] });
  out += roundedBox(ctx, { x: c.x + 1, y: c.y - 4, z, w: 6, d: 7, h: 12, r: 1, material: M });
  out += roundedBox(ctx, { x: c.x + 10, y: c.y - 4, z, w: 6, d: 7, h: 19, r: 1, material: M });
  // Front and right walls.
  out += roundedBox(ctx, { x: x + W - f, y: y + f, z: 0, w: f, d: D - 2 * f, h: hw, r: 1.5, material: M });
  out += roundedBox(ctx, { x, y: y + D - f, z: 0, w: W, d: f, h: hw, r: 1.5, material: M });
  return out;
}

/** Lake Formation: a funnel pouring blocks into a round lake with waves. */
function lakeFormationProp(ctx, c) {
  const lx = c.x + 4, ly = c.y + 4, h = 6;
  let out = cylinder(ctx, { cx: lx, cy: ly, z: 0, r: 23, h, material: M });
  let w = "";
  for (const [v, u0, l] of [[-3, -4, 18], [5, -12, 26], [13, -6, 16]]) {
    let d = `M${u0} ${v}`;
    for (let k = 1; k <= 4; k++) d += `q${l / 8} ${k % 2 ? -2.8 : 2.8} ${l / 4} 0`;
    w += `<path d="${d}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3 })}/>`;
  }
  out += onFace(ctx, "top", lx, ly, h, w);
  const fx = c.x - 11, fy = c.y - 11;
  out += slab(ctx, { y: fy - 2, t: 4, material: "paperwhite", pts: arrowPts([fx, 19], [fx, h + 1], 4.5, 11, 6) });
  out += funnel(ctx, { cx: fx, cy: fy, z0: 20, z1: 35, r: 12 });
  out += block(ctx, fx - 4, fy - 2, 38, 5.5) + block(ctx, fx + 3, fy - 6, 42, 5) + block(ctx, fx + 3, fy + 3, 39, 4.5);
  return out;
}

/** Data Exchange: a disc with a right chevron behind a panel with a left chevron, dash lines at two corners. */
function dataExchangeProp(ctx, c) {
  const I = iconMap(c, 1, 68, 40), yb = c.y - 9, t = 5;
  const [du, dv] = I(53, 30);
  let out = ribbon(ctx, [I(12, 21), I(35, 21)], { y: yb, t });
  out += ribbon(ctx, [I(18, 28), I(31, 28)], { y: yb, t });
  out += slab(ctx, { y: yb, t, material: M, smooth: true, pts: discPts(du, dv, 13) });
  out += slab(ctx, { y: yb + t, t: 1.8, material: "paperwhite", pts: bandPts([[du - 3, dv + 7], [du + 4.5, dv], [du - 3, dv - 7]], 3.6) });
  const [x0, z1] = I(15, 39), [x1, z0] = I(42, 64), w = x1 - x0, h = z1 - z0, y = c.y, d = 6;
  out += roundedBox(ctx, { x: x0, y, z: z0, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x0, y + d, z1, `<path d="M${w / 2 + 3} ${h / 2 - 7}L${w / 2 - 5} ${h / 2}L${w / 2 + 3} ${h / 2 + 7}" ${ctx.paint({ stroke: M + "-left", sw: 3.6 })}/>`);
  out += ribbon(ctx, [I(46, 52), I(57, 52)], { y: y + 1, t });
  out += ribbon(ctx, [I(44, 59), I(68, 59)], { y: y + 1, t });
  return out;
}

/** DataZone: four nodes on a square, a chevron pointing out of each side. */
function dataZoneProp(ctx, c) {
  // Square laid out along the screen axes: a = screen right, b = toward the viewer.
  const W = (a, b) => [c.x + (a + b) / Math.SQRT2, c.y + (b - a) / Math.SQRT2];
  const s = 14, zr = 6.5;
  const chev = (da, db) => {
    const at = (f, n) => W(da * f - db * n, db * f + da * n);
    return plate(ctx, { z: 0, h: 5, material: M, pts: bandPts([at(20, -10), at(29, 0), at(20, 10)], 5) });
  };
  let out = chev(0, -1) + chev(-1, 0) + chev(1, 0);
  // The square: a thick raised frame along its four sides.
  const N = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => W(a, b));
  out += plate(ctx, { z: 0, h: 4, material: M, pts: [...N, N[0], ...[[-s + 3.5, -s + 3.5], [-s + 3.5, s - 3.5], [s - 3.5, s - 3.5], [s - 3.5, -s + 3.5], [-s + 3.5, -s + 3.5]].map(([a, b]) => W(a, b))] });
  for (const i of [0, 1, 3, 2]) out += ball(ctx, [...N[i], zr], 6.5, "paperwhite");
  out += chev(0, 1);
  return out;
}

/** Clean Rooms: a padlock with six nodes branching out from it. */
function cleanRoomsProp(ctx, c) {
  const I = iconMap(c, 0.95, 70, 41), y = c.y, at = (ix, iy) => { const [u, v] = I(ix, iy); return [u, y, v]; };
  let out = "";
  const arms = [[[19, 22], [29, 32]], [[63, 22], [53, 32]], [[19, 59], [29, 49]], [[63, 59], [53, 49]], [[41, 16], [41, 28]], [[41, 64], [41, 52]]];
  for (const [a, b] of arms) out += rod(ctx, at(...a), at(...b), { material: "stone", w: 3.2 });
  for (const [a] of arms.slice(0, 2).concat(arms.slice(4, 5))) out += ball(ctx, at(...a), 5.2, "paperwhite");
  // Shackle, then the body with a keyhole.
  const [su, sv] = I(41, 36);
  out += slab(ctx, { y: y - 2, t: 4, material: "metal", pts: bandPts([[su - 7.5, sv], ...arcPts(su, sv + 1, 7.5, 180, 0, 12), [su + 7.5, sv]], 3.8) });
  const [x0, z1] = I(29, 35), [x1, z0] = I(53, 53), w = x1 - x0, h = z1 - z0, by = y - 5, d = 10;
  out += roundedBox(ctx, { x: x0, y: by, z: z0, w, d, h, r: 2, material: M });
  out += onFace(ctx, "left", x0, by + d, z1, `<circle cx="${w / 2}" cy="${h / 2 - 2}" r="3" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>` +
    `<rect x="${w / 2 - 1.2}" y="${h / 2}" width="2.4" height="5.5" rx="0.8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`);
  for (const [a] of arms.slice(2, 4).concat(arms.slice(5))) out += ball(ctx, at(...a), 5.2, "paperwhite");
  return out;
}

/** Entity Resolution: five nodes joined by crossing links. */
function entityResolutionProp(ctx, c) {
  const I = iconMap(c, 0.95, 69, 41), y = c.y, at = (ix, iy) => { const [u, v] = I(ix, iy); return [u, y, v]; };
  const TL = at(28, 17), TR = at(63, 17), L = at(18, 37), R = at(63, 48), B = at(41, 63);
  let out = "";
  for (const [a, b] of [[TL, TR], [L, TR], [TL, R], [B, TR], [L, B], [B, R]]) out += rod(ctx, a, b, { material: M, w: 3.6 });
  for (const p of [TL, TR, L, R, B]) out += ball(ctx, p, 6.2, p === L || p === R ? "paperwhite" : M);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconAthena = svc("athena", "Amazon Athena", "Truy vấn dữ liệu bằng SQL", "Amazon-Athena", athenaProp, 54);
export const awsIconEmr = svc("emr", "Amazon EMR", "Spark, Hadoop và Big Data", "Amazon-EMR", emrProp, 56);
export const awsIconRedshift = svc("redshift", "Amazon Redshift", "Data warehouse", "Amazon-Redshift", redshiftProp, 44);
export const awsIconOpenSearch = svc("opensearch", "Amazon OpenSearch Service", "Tìm kiếm và phân tích dữ liệu", "Amazon-OpenSearch-Service", openSearchProp, 50);
export const awsIconCloudSearch = svc("cloudsearch", "Amazon CloudSearch", "Công cụ tìm kiếm được quản lý", "Amazon-CloudSearch", cloudSearchProp, 57);
export const awsIconKinesisDataStreams = svc("kinesis-data-streams", "Amazon Kinesis Data Streams", "Streaming dữ liệu", "Amazon-Kinesis-Data-Streams", kinesisDataProp, 56);
export const awsIconKinesisVideoStreams = svc("kinesis-video-streams", "Amazon Kinesis Video Streams", "Streaming video", "Amazon-Kinesis-Video-Streams", kinesisVideoProp, 56);
export const awsIconDataFirehose = svc("data-firehose", "Amazon Data Firehose", "Truyền dữ liệu streaming", "Amazon-Data-Firehose", firehoseProp, 56);
export const awsIconManagedFlink = svc("managed-flink", "Amazon Managed Service for Apache Flink", "Xử lý streaming bằng Flink", "Amazon-Managed-Service-for-Apache-Flink", flinkProp, 54);
export const awsIconMsk = svc("msk", "Amazon MSK", "Apache Kafka được quản lý", "Amazon-Managed-Streaming-for-Apache-Kafka", mskProp, 56);
export const awsIconGlue = svc("glue", "AWS Glue", "ETL và tích hợp dữ liệu", "AWS-Glue", glueProp, 53);
export const awsIconGlueDataBrew = svc("glue-databrew", "AWS Glue DataBrew", "Chuẩn bị dữ liệu trực quan", "AWS-Glue-DataBrew", dataBrewProp, 22);
export const awsIconLakeFormation = svc("lake-formation", "AWS Lake Formation", "Xây dựng và quản trị data lake", "AWS-Lake-Formation", lakeFormationProp, 47);
export const awsIconDataExchange = svc("data-exchange", "AWS Data Exchange", "Trao đổi và mua dữ liệu", "AWS-Data-Exchange", dataExchangeProp, 51);
export const awsIconDataZone = svc("datazone", "Amazon DataZone", "Quản trị và chia sẻ dữ liệu", "Amazon-DataZone", dataZoneProp, 13);
export const awsIconCleanRooms = svc("clean-rooms", "AWS Clean Rooms", "Phân tích dữ liệu liên tổ chức", "AWS-Clean-Rooms", cleanRoomsProp, 57);
export const awsIconEntityResolution = svc("entity-resolution", "AWS Entity Resolution", "Đối sánh và hợp nhất dữ liệu", "AWS-Entity-Resolution", entityResolutionProp, 56);

/** Group 8 in the icon set, catalog order. */
export const ICON_ANALYTICS_SERVICES = Object.freeze([
  awsIconAthena, awsIconEmr, awsIconRedshift, awsIconOpenSearch, awsIconCloudSearch, awsIconKinesisDataStreams,
  awsIconKinesisVideoStreams, awsIconDataFirehose, awsIconManagedFlink, awsIconMsk, awsIconGlue, awsIconGlueDataBrew,
  awsIconLakeFormation, awsIconDataExchange, awsIconDataZone, awsIconCleanRooms, awsIconEntityResolution,
]);
