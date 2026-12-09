/**
 * Icon set · Group 23 · Hybrid & Edge – Hybrid và Edge (4 items with their
 * own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace, slab, plate, cloudPts, arcPts, gearPts } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath, openPath } from "../../core/context.js";
import { shadeFor } from "../../core/shapes.js";

const group = "hybrid-edge";
const M = "aws-hybrid-edge";

/* ---------- local helpers ---------- */

/**
 * Outline of a curved arrow: a band of width `w` along a circle arc from a0
 * to a1 (degrees), with an arrow head at a1. 2D points in any plane.
 */
function arcArrowPts(cu, cv, R, a0, a1, { w = 4, hw = 10, hl = 8, head = true, n = 16 } = {}) {
  const dir = Math.sign(a1 - a0) || 1, rad = (a) => (a * Math.PI) / 180;
  const at = (r, a) => [cu + r * Math.cos(rad(a)), cv + r * Math.sin(rad(a))];
  const pts = arcPts(cu, cv, R + w / 2, a0, a1, n);
  if (head) {
    const tip = a1 + (dir * hl * 180) / (Math.PI * R);
    pts.push(at(R + hw / 2, a1), at(R, tip), at(R - hw / 2, a1));
  }
  return pts.concat(arcPts(cu, cv, R - w / 2, a1, a0, n));
}

/** A globe: a ball with two meridians and three parallels. */
function globe(ctx, cx, cy, cz, r, fill) {
  let out = sphere(ctx, { cx, cy, cz, r, fill, shine: false });
  const [sx, sy] = ctx.P(cx, cy, cz), R = r * Math.sqrt(1.5);
  const line = ctx.paint({ stroke: "ink", sw: 0.9 });
  out += `<ellipse cx="${sx}" cy="${sy}" rx="${R * 0.42}" ry="${R}" ${line}/>`;
  out += `<path d="M${sx} ${sy - R}V${sy + R}M${sx - R} ${sy}H${sx + R}" ${line}/>`;
  for (const k of [-0.55, 0.55]) {
    const yy = sy + k * R, half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${sx - half} ${yy}H${sx + half}" ${line}/>`;
  }
  return out;
}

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

/* ---------- props ---------- */

/** Outposts: an office building in front of a cloud, two curved arrows around it. */
function outpostsProp(ctx, c) {
  let out = plate(ctx, { z: 0, h: 2, material: "paperwhite", pts: [[c.x - 26, c.y - 6], [c.x + 24, c.y - 6], [c.x + 24, c.y + 12], [c.x - 26, c.y + 12]] });
  out += slab(ctx, { y: c.y - 14, t: 6, material: M, smooth: true, pts: cloudPts(c.x + 4, 17, 0.95) });
  // The two arrows circle the building: up on the left, down on the right.
  out += slab(ctx, { y: c.y - 6, t: 4, material: M, smooth: true, pts: arcArrowPts(c.x - 1, 26, 24, 215, 140, { w: 5, hw: 12, hl: 9 }) });
  out += slab(ctx, { y: c.y - 6, t: 4, material: M, smooth: true, pts: arcArrowPts(c.x - 1, 26, 24, 35, -30, { w: 5, hw: 12, hl: 9 }) });
  const x = c.x - 11, y = c.y - 3, w = 21, d = 14, h = 34;
  out += roundedBox(ctx, { x, y, z: 2, w, d, h, r: 1.5, material: M });
  let win = "";
  for (const r of [0, 1]) for (const k of [0, 1]) {
    win += `<rect x="${3.5 + k * 8.5}" y="${5 + r * 8}" width="5.5" height="5.5" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  }
  win += `<rect x="${w / 2 - 3.5}" y="${h - 11}" width="7" height="11" rx="0.6" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`;
  out += onFace(ctx, "left", x, y + d, h + 2, win);
  return out;
}

/** Local Zones: a large standing map pin with a radar sweep on its face. */
function localZonesProp(ctx, c) {
  const cz = 34, r = 22, t = 7, cx = c.x, cy = c.y;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 7, h: 1.5, material: "paperwhite" });
  out += fslab(ctx, { cx, cy, k: -4, t, pts: [[0, 1.5], ...arcPts(0, cz, r, -34, 214, 40)] });
  // Rings open toward the upper right, where the needle points.
  const k = -4 + t;
  for (const R of [8.5, 15]) out += fline(ctx, cx, cy, k, arcPts(0, cz, R, 30, -240, 24), 3);
  out += fline(ctx, cx, cy, k, [[0, cz], [14, cz + 14]], 3);
  out += fdisc(ctx, cx, cy, k, 0, cz, 3.4, "paperwhite-top");
  return out;
}

/** Wavelength: a globe with a transmission tower on it, a circling arrow around both. */
function wavelengthProp(ctx, c) {
  const cz = 33, R = 25, cx = c.x, cy = c.y;
  // The circling arrow, open at the upper right, its head at the top pointing right.
  let out = fslab(ctx, { cx, cy, k: -6, t: 4, pts: fArcPts(0, cz, R, -12, -262, { w: 5, head: true, hw: 12, hl: 9, n: 40 }) });
  out += globe(ctx, ...fw(cx, cy, 0, cz, 0), 16, M + "-top");
  // The tower: two splayed legs and a cross bar, in front of the globe and reaching the ground.
  const leg = (s) => [[s * 0.2, cz + 4], [s * 3.6, cz + 4], [s * 12, 0], [s * 8, 0]];
  for (const s of [-1, 1]) out += fslab(ctx, { cx, cy, k: 6, t: 3, material: "paperwhite", pts: leg(s) });
  out += fslab(ctx, { cx, cy, k: 6, t: 3, material: "paperwhite", pts: [[-8, 11], [8, 11], [7, 14], [-7, 14]] });
  return out;
}

/** Telco Network Builder: a cloud with a gear on its face and two signal arcs above. */
function telcoProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = fslab(ctx, { cx, cy, k: -6, t: 4, pts: fArcPts(-18, 20, 16, 100, 165, { w: 4.5 }) });
  out += fslab(ctx, { cx, cy, k: -6, t: 4, pts: fArcPts(2, 12, 38, 35, 100, { w: 4.5 }) });
  out += fslab(ctx, { cx, cy, k: -2, t: 7, pts: cloudPts(0, 2, 1.18) });
  out += fgear(ctx, { cx, cy, k: 5, t: 4, cu: 1, cv: 16, r: 14.5, teeth: 8, material: "paperwhite" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconOutposts = svc("outposts", "AWS Outposts", "Hạ tầng AWS tại doanh nghiệp", "AWS-Outposts-family", outpostsProp, 56);
export const awsIconLocalZones = svc("local-zones", "AWS Local Zones", "Hạ tầng cloud gần khu vực người dùng", "AWS-Local-Zones", localZonesProp, 56);
export const awsIconWavelength = svc("wavelength", "AWS Wavelength", "Edge computing trên mạng viễn thông", "AWS-Wavelength", wavelengthProp, 64);
export const awsIconTelcoNetworkBuilder = svc("telco-network-builder", "AWS Telco Network Builder", "Triển khai hạ tầng viễn thông", "AWS-Telco-Network-Builder", telcoProp, 53);

/** Group 23 in the icon set, catalog order. */
export const ICON_HYBRID_EDGE_SERVICES = Object.freeze([
  awsIconOutposts, awsIconLocalZones, awsIconWavelength, awsIconTelcoNetworkBuilder,
]);
