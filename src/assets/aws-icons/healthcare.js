/**
 * Icon set · Group 24 · Healthcare – Y tế (4 items with their own icon,
 * COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { rod, sphere, arcPts, gearPts, cloudPts } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath, openPath } from "../../core/context.js";
import { shadeFor } from "../../core/shapes.js";

const group = "healthcare";
const M = "aws-healthcare";

/* ---------- front-facing plane ---------- */

/*
 * The "front" plane is the vertical plane that faces the viewer: u runs to
 * the screen right (along x − y), v runs up (z), k comes toward the viewer
 * (along x + y). u is scaled so one unit of u is as long on screen as one
 * unit of v: a circle in this plane stays a circle on screen, so round icon
 * glyphs (rings, gears, bubbles) keep their shape.
 */
const S2 = Math.SQRT1_2, Q = Math.sqrt(2 / 3);
const fw = (cx, cy, u, v, k = 0) => [cx + (u * Q + k) * S2, cy + (k - u * Q) * S2, v];
/** Screen points of a 2D outline in the front plane at depth k. */
const fscr = (ctx, cx, cy, pts, k = 0) => pts.map(([u, v]) => ctx.P(...fw(cx, cy, u, v, k)));

/**
 * A flat shape standing in the front plane, `t` thick, its back face at
 * depth k. Only the edges that face up show their thickness.
 */
function fslab(ctx, { cx, cy, k = 0, t = 4, pts, material = M }) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area >= 0 ? 1 : -1;
  const walls = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const du = b[0] - a[0], dv = b[1] - a[1], len = Math.hypot(du, dv) || 1;
    const nu = (sign * dv) / len, nv = (-sign * du) / len;
    if (nv <= 1e-6) continue;
    const quad = [fw(cx, cy, a[0], a[1], k), fw(cx, cy, b[0], b[1], k), fw(cx, cy, b[0], b[1], k + t), fw(cx, cy, a[0], a[1], k + t)];
    walls.push({ quad, n: [nu * S2, -nu * S2, nv], depth: a[1] + b[1] });
  }
  walls.sort((p, q) => p.depth - q.depth);
  let out = `<path d="${polyPath(fscr(ctx, cx, cy, pts, k))}" ${ctx.paint({ fill: `${material}-right`, stroke: "ink" })}/>`;
  for (const wl of walls) {
    const fill = `${material}-${shadeFor(wl.n)}`;
    out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill, stroke: fill, sw: 0.6 })}/>`;
  }
  out += `<path d="${polyPath(fscr(ctx, cx, cy, pts, k + t))}" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>`;
  return out;
}

/** A band of width w along a circle arc in the front plane, with an optional arrow head at a1. */
function fArcPts(cu, cv, R, a0, a1, { w = 4, head = false, hw = 11, hl = 8, n = 24 } = {}) {
  const dir = Math.sign(a1 - a0) || 1, rad = (a) => (a * Math.PI) / 180;
  const at = (r, a) => [cu + r * Math.cos(rad(a)), cv + r * Math.sin(rad(a))];
  const pts = arcPts(cu, cv, R + w / 2, a0, a1, n);
  if (head) pts.push(at(R + hw / 2, a1), at(R, a1 + (dir * hl * 180) / (Math.PI * R)), at(R - hw / 2, a1));
  return pts.concat(arcPts(cu, cv, R - w / 2, a1, a0, n));
}

/** An open line through 2D points on the front face at depth k, drawn white with an ink edge. */
function fline(ctx, cx, cy, k, pts, sw = 2.4, color = "paperwhite-top") {
  const d = openPath(fscr(ctx, cx, cy, pts, k));
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: sw + 1.6 })}/><path d="${d}" ${ctx.paint({ stroke: color, sw })}/>`;
}

/** A flat disc in the front plane at depth k (no thickness). */
const fdisc = (ctx, cx, cy, k, cu, cv, r, fill) =>
  `<path d="${polyPath(fscr(ctx, cx, cy, arcPts(cu, cv, r, 0, 360, 24), k))}" ${ctx.paint({ fill, stroke: "ink", sw: 1 })}/>`;

/** A gear standing in the front plane with a hub hole. */
function fgear(ctx, { cx, cy, k = 0, t = 4, cu, cv, r, teeth = 8, material = M, hub = M + "-right" }) {
  return fslab(ctx, { cx, cy, k, t, material, pts: gearPts(cu, cv, r * 0.76, r, teeth) }) + fdisc(ctx, cx, cy, k + t, cu, cv, r * 0.34, hub);
}

/* ---------- local helpers ---------- */

/** Outline of a plus sign: centre (cu, cv), size s, arm width a. */
function plusPts(cu, cv, s, a) {
  const h = s / 2, k = a / 2;
  return [[-k, -h], [k, -h], [k, -k], [h, -k], [h, k], [k, k], [k, h], [-k, h], [-k, k], [-h, k], [-h, -k], [-k, -k]]
    .map(([u, v]) => [cu + u, cv + v]);
}

/** Outline of a rounded rectangle from (u0, v0) to (u1, v1). */
const rrectPts = (u0, v0, u1, v1, r) => [
  ...arcPts(u1 - r, v0 + r, r, -90, 0, 4), ...arcPts(u1 - r, v1 - r, r, 0, 90, 4),
  ...arcPts(u0 + r, v1 - r, r, 90, 180, 4), ...arcPts(u0 + r, v0 + r, r, 180, 270, 4),
];

/** A red plus sign standing in front of the glyph, as on the icons. */
const plusSign = (ctx, cx, cy, k, cu, cv, s = 17) => fslab(ctx, { cx, cy, k, t: 5, material: "red", pts: plusPts(cu, cv, s, s * 0.4) });

/* ---------- props ---------- */

/** HealthLake: a clipboard, a heartbeat line running across it, a plus sign at the lower right. */
function healthLakeProp(ctx, c) {
  const cx = c.x, cy = c.y, k = -2, t = 4, f = k + t;
  let out = fslab(ctx, { cx, cy, k, t, pts: rrectPts(-21, 0, 17, 44, 3) });
  out += fslab(ctx, { cx, cy, k: f, t: 1, material: "paperwhite", pts: rrectPts(-17, 4, 13, 38, 1.5) });
  // The clip at the top edge.
  out += fslab(ctx, { cx, cy, k: f, t: 3, material: M, pts: rrectPts(-9, 39, 5, 47, 1.5) });
  // The heartbeat runs past both edges of the board, as on the icon.
  out += fline(ctx, cx, cy, f + 1.5, [[-26, 26], [-9, 26], [-5, 33], [-1, 17], [3, 26], [22, 26]], 3, M + "-right");
  for (const [v, l] of [[17, 18], [11, 12]]) out += fline(ctx, cx, cy, f + 1, [[-13, v], [-13 + l, v]], 3, M + "-right");
  out += plusSign(ctx, cx, cy, f + 3, 14, 9, 19);
  return out;
}

/** HealthImaging: a scan frame with slice lines in front of a cloud, a plus sign at the lower right. */
function healthImagingProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = fslab(ctx, { cx, cy, k: -8, t: 6, pts: cloudPts(2, 14, 1.15) });
  const k = 0;
  out += fslab(ctx, { cx, cy, k, t: 3, material: "paperwhite", pts: rrectPts(-24, 0, 6, 30, 2) });
  // Corner brackets and the slice lines of the scan.
  const br = [[[-20, 10], [-20, 4], [-14, 4]], [[-4, 4], [2, 4], [2, 10]], [[2, 20], [2, 26], [-4, 26]], [[-14, 26], [-20, 26], [-20, 20]]];
  for (const b of br) out += fline(ctx, cx, cy, k + 3, b, 2.6, "ink");
  for (const [u, v0, v1] of [[-13, 8, 15], [-13, 18, 21], [-9, 12, 24], [-5, 7, 13], [-5, 16, 19]]) {
    out += fline(ctx, cx, cy, k + 3, [[u, v0], [u, v1]], 2.6, M + "-right");
  }
  out += plusSign(ctx, cx, cy, 5, 14, 8, 18);
  return out;
}

/** HealthOmics: a double helix with rungs, four data lines beside it. */
function healthOmicsProp(ctx, c) {
  const hx = c.x - 11, hy = c.y + 6, r = 10, z0 = 4, z1 = 48, turns = 1.5, N = 72;
  const at = (t, ph) => {
    const a = t * turns * Math.PI * 2 + ph;
    return [hx + r * Math.cos(a), hy + r * Math.sin(a), z0 + (z1 - z0) * t];
  };
  // Each strand is cut into runs on the far side and runs on the near side
  // of the axis (by x + y), so far runs go behind the rungs, near runs in front.
  const runs = { far: [], near: [] };
  for (const ph of [0, Math.PI]) {
    let cur = null, side = null;
    for (let k = 0; k <= N; k++) {
      const p = at(k / N, ph), s = p[0] + p[1] - hx - hy >= 0 ? "near" : "far";
      if (s !== side) {
        if (cur) cur.push(p);
        cur = cur && side ? [cur[cur.length - 1]] : [];
        runs[s].push(cur);
        side = s;
      }
      cur.push(p);
    }
  }
  const tube = (pts) => {
    const d = "M" + pts.map((p) => ctx.P(...p).map((v) => v.toFixed(2)).join(" ")).join("L");
    return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: 7.6 })}/><path d="${d}" ${ctx.paint({ stroke: M + "-top", sw: 5.4 })}/>`;
  };
  // The four lines stand behind the helix, on its right: long, long, short, long.
  let out = "";
  for (const [v, l] of [[40, 26], [31, 22], [22, 13], [13, 26]]) {
    out += fslab(ctx, { cx: c.x, cy: c.y, k: -6, t: 4, pts: rrectPts(1, v, 1 + l, v + 4.5, 1.5) });
  }
  out += runs.far.map(tube).join("");
  for (let k = 1; k < 10; k++) {
    const t = (k - 0.5) / 9.5;
    out += rod(ctx, at(t, 0), at(t, Math.PI), { material: "paperwhite", w: 2.4 });
  }
  out += runs.near.map(tube).join("");
  return out;
}

/** HealthScribe: a page with a folded corner and text, a winged staff in front of it. */
function healthScribeProp(ctx, c) {
  const cx = c.x, cy = c.y;
  const u0 = -4, u1 = 26, v0 = 10, v1 = 52, f = 9;
  let out = fslab(ctx, { cx, cy, k: -8, t: 4, pts: [[u0, v0], [u1, v0], [u1, v1 - f], [u1 - f, v1], [u0, v1]] });
  out += fslab(ctx, { cx, cy, k: -4, t: 1.5, material: "paperwhite", pts: [[u1 - f, v1 - f], [u1, v1 - f], [u1 - f, v1]] });
  for (const [v, l] of [[39, 14], [32, 20], [25, 20], [18, 12]]) out += fline(ctx, cx, cy, -4, [[u0 + 6, v], [u0 + 6 + l, v]], 3);
  // The staff: a knob, a rod, a wide bowl of wings and a coil, all in front of the page.
  const su = -16, k = 4, W = { cx, cy, k, t: 3.5, material: "paperwhite" };
  out += fslab(ctx, { ...W, pts: rrectPts(su - 2, 0, su + 2, 38, 1) });
  out += fslab(ctx, { ...W, k: k + 1, pts: [...arcPts(su, 42, 22, 206, 334, 16), ...arcPts(su, 46, 19, 332, 208, 16)] });
  out += fslab(ctx, { ...W, k: k + 1, material: M, pts: rrectPts(su - 7, 9, su + 7, 14, 2.5) });
  const p = fw(cx, cy, su, 43, k + 2);
  out += sphere(ctx, { cx: p[0], cy: p[1], cz: 43, r: 5.5, fill: "paperwhite-top" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconHealthLake = svc("healthlake", "AWS HealthLake", "Lưu trữ và phân tích dữ liệu y tế", "AWS-HealthLake", healthLakeProp, 47);
export const awsIconHealthImaging = svc("healthimaging", "AWS HealthImaging", "Quản lý hình ảnh y khoa", "AWS-HealthImaging", healthImagingProp, 50);
export const awsIconHealthOmics = svc("healthomics", "AWS HealthOmics", "Phân tích dữ liệu sinh học và gene", "AWS-HealthOmics", healthOmicsProp, 50);
export const awsIconHealthScribe = svc("healthscribe", "AWS HealthScribe", "Tạo ghi chú lâm sàng bằng AI", "AWS-HealthScribe", healthScribeProp, 52);

/** Group 24 in the icon set, catalog order. */
export const ICON_HEALTHCARE_SERVICES = Object.freeze([
  awsIconHealthLake, awsIconHealthImaging, awsIconHealthOmics, awsIconHealthScribe,
]);
