/**
 * Icon set · Group 30 · Customer Enablement – Hỗ trợ khách hàng (7 items
 * with their own icon, COMP-939).
 *
 * Most icons here show a person: a head above rounded shoulders, standing
 * face-on like the icon. Each service adds what its icon adds: a broken
 * hexagon frame, a gear, a star, a speech bubble, a rising arrow.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { arcPts, arrowPts, gearPts } from "./parts.js";
import { iconService } from "./define.js";
import { polyPath, openPath } from "../../core/context.js";
import { shadeFor } from "../../core/shapes.js";

const group = "customer-enablement";
const M = "aws-customer-enablement";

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

/* ---------- shared pieces ---------- */

/** Turns a polyline into a closed band of width w (mitred joins). */
function bandPts(path, w) {
  const L = [], R = [], n = path.length;
  const nrm = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  for (let i = 0; i < n; i++) {
    const n1 = i > 0 ? nrm(path[i - 1], path[i]) : nrm(path[i], path[i + 1]);
    const n2 = i < n - 1 ? nrm(path[i], path[i + 1]) : n1;
    let m = [n1[0] + n2[0], n1[1] + n2[1]];
    const ml = Math.hypot(...m) || 1;
    m = [m[0] / ml, m[1] / ml];
    const k = w / 2 / Math.max(0.3, m[0] * n1[0] + m[1] * n1[1]);
    L.push([path[i][0] + m[0] * k, path[i][1] + m[1] * k]);
    R.push([path[i][0] - m[0] * k, path[i][1] - m[1] * k]);
  }
  return L.concat(R.reverse());
}

/**
 * A person face-on: a head disc above a half-round of shoulders. (cu, v0)
 * is the bottom centre, `s` the scale (1 = 16 wide, 23 high).
 */
function person(ctx, { cx, cy, k, cu, v0 = 0, s = 1, t = 5, material = M }) {
  let out = fslab(ctx, { cx, cy, k, t, material, pts: arcPts(cu, v0, 8 * s, 0, 180, 16) });
  out += fslab(ctx, { cx, cy, k, t, material, pts: arcPts(cu, v0 + 15 * s, 4.6 * s, 0, 360, 20).slice(0, -1) });
  return out;
}

/**
 * A pointy-top hexagon frame in the front plane, open between two points:
 * `from` and `to` are positions along the outline (0–6, one unit per side,
 * counted from the top corner going clockwise).
 */
function hexFrame(ctx, { cx, cy, k, cu, cv, R, w = 4.5, t = 4, from = 0, to = 6, material = M }) {
  const corner = (i) => {
    const a = ((90 - 60 * i) * Math.PI) / 180;
    return [cu + R * Math.cos(a), cv + R * Math.sin(a)];
  };
  const along = (q) => {
    const i = Math.floor(q), f = q - i, a = corner(i), b = corner(i + 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const path = [along(from)];
  for (let i = Math.floor(from) + 1; i < to; i++) path.push(corner(i));
  path.push(along(to));
  return fslab(ctx, { cx, cy, k, t, material, pts: bandPts(path, w) });
}

/** Outline of a speech bubble, its tail at the bottom left. */
function bubblePts(u0, v0, u1, v1, r = 5) {
  return [
    ...arcPts(u0 + r, v0 + r, r, 180, 270, 5),
    [u0 + r + 2, v0], [u0 + 2, v0 - 7], [u0 + r + 8, v0],
    ...arcPts(u1 - r, v0 + r, r, 270, 360, 5),
    ...arcPts(u1 - r, v1 - r, r, 0, 90, 5),
    ...arcPts(u0 + r, v1 - r, r, 90, 180, 5),
  ];
}

/** Outline of a five-point star. */
function starPts(cu, cv, R, r = R * 0.45) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = ((90 + i * 36) * Math.PI) / 180, rr = i % 2 ? r : R;
    pts.push([cu + rr * Math.cos(a), cv + rr * Math.sin(a)]);
  }
  return pts;
}

/* ---------- props ---------- */

/** Support: a person in a hexagon frame open at the lower right, a gear there. */
function supportProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = hexFrame(ctx, { cx, cy, k: -8, cu: -3, cv: 28, R: 27, from: 2.35, to: 7.55 });
  out += person(ctx, { cx, cy, k: -3, cu: -5, v0: 6, s: 1.6, material: "paperwhite" });
  out += fgear(ctx, { cx, cy, k: 4, t: 5, cu: 13, cv: 12, r: 12, teeth: 8, hub: "paperwhite-top" });
  return out;
}

/** Managed Services: a large gear inside a circling arrow, a small gear with an up arrow. */
function managedServicesProp(ctx, c) {
  const cx = c.x, cy = c.y, cu = -4, cv = 30, R = 25;
  let out = fslab(ctx, { cx, cy, k: -8, t: 4, pts: fArcPts(cu, cv, R, 55, 172, { w: 4.5, head: true, hw: 11, hl: 8 }) });
  out += fslab(ctx, { cx, cy, k: -8, t: 4, pts: fArcPts(cu, cv, R, 200, 292, { w: 4.5 }) });
  out += fgear(ctx, { cx, cy, k: -3, t: 5, cu, cv, r: 15, teeth: 9, hub: "paperwhite-top" });
  out += fgear(ctx, { cx, cy, k: 4, t: 4, cu: 15, cv: 10, r: 9.5, teeth: 7, material: "paperwhite" });
  out += fslab(ctx, { cx, cy, k: 4, t: 3, pts: arrowPts([15, 21], [15, 34], 3.5, 10, 7) });
  return out;
}

/** Professional Services: a large person with a star at the lower right. */
function professionalServicesProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = person(ctx, { cx, cy, k: -4, cu: -6, v0: 2, s: 2.1 });
  out += fslab(ctx, { cx, cy, k: 3, t: 5, material: "yellow", pts: starPts(14, 13, 13.5) });
  return out;
}

/** Training and Certification: a hexagon roof over a board with a person and a hexagon badge. */
function trainingProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = hexFrame(ctx, { cx, cy, k: -9, cu: -2, cv: 27, R: 28, from: 4.3, to: 7.7 });
  out += fslab(ctx, { cx, cy, k: -4, t: 4, material: "paperwhite", pts: [[-26, 4], [22, 4], [22, 32], [-26, 32]] });
  out += person(ctx, { cx, cy, k: 0, t: 3, cu: -14, v0: 7, s: 1.1 });
  out += hexFrame(ctx, { cx, cy, k: 0, t: 3, cu: 9, cv: 20, R: 8, w: 3.2, from: 0, to: 6.2 });
  out += fslab(ctx, { cx, cy, k: 0, t: 3, pts: bandPts([[4.5, 15], [-3, 7]], 3) });
  return out;
}

/** re:Post: a large speech bubble with a person and lines, a small one in front with a person beside it. */
function rePostProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = fslab(ctx, { cx, cy, k: -8, t: 5, pts: bubblePts(-27, 27, 13, 50, 6) });
  out += person(ctx, { cx, cy, k: -3, t: 1.5, cu: -18, v0: 30, s: 0.72, material: "paperwhite" });
  out += fline(ctx, cx, cy, -3, [[-9, 43], [6, 43]], 3) + fline(ctx, cx, cy, -3, [[-9, 36], [2, 36]], 3);
  out += fslab(ctx, { cx, cy, k: 0, t: 5, material: "paperwhite", pts: bubblePts(-9, 9, 18, 25, 5) });
  out += fline(ctx, cx, cy, 5, [[-3, 17], [12, 17]], 3, M + "-right");
  out += person(ctx, { cx, cy, k: 6, cu: 16, v0: 0, s: 0.75 });
  return out;
}

/** re:Post Private: a speech bubble in front of a hexagon frame, a person at the lower right. */
function rePostPrivateProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = hexFrame(ctx, { cx, cy, k: -9, cu: -2, cv: 28, R: 28, from: 2.55, to: 7.6 });
  out += fslab(ctx, { cx, cy, k: -3, t: 5, material: "paperwhite", pts: bubblePts(-22, 19, 15, 38, 7) });
  out += fline(ctx, cx, cy, 2, [[-13, 29], [6, 29]], 3, M + "-right");
  out += person(ctx, { cx, cy, k: 4, cu: 14, v0: 0, s: 0.95 });
  return out;
}

/** Partner Central: two people, one behind the other, and a rising zigzag arrow. */
function partnerCentralProp(ctx, c) {
  const cx = c.x, cy = c.y;
  let out = person(ctx, { cx, cy, k: -8, cu: 6, v0: 14, s: 1.2 });
  out += person(ctx, { cx, cy, k: -2, cu: -9, v0: 4, s: 1.4 });
  out += fslab(ctx, { cx, cy, k: 5, t: 4, material: "paperwhite", pts: bandPts([[-14, 0], [-1, 12], [6, 5], [9, 8]], 4) });
  out += fslab(ctx, { cx, cy, k: 5, t: 4, material: "paperwhite", pts: arrowPts([7, 6], [27, 26], 4, 12, 9) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconSupport = svc("support", "AWS Support", "Hỗ trợ kỹ thuật", "AWS-Support", supportProp, 56);
export const awsIconManagedServices = svc("managed-services", "AWS Managed Services (AMS)", "Vận hành hạ tầng được quản lý", "AWS-Managed-Services", managedServicesProp, 58);
export const awsIconProfessionalServices = svc("professional-services", "AWS Professional Services", "Tư vấn và triển khai doanh nghiệp", "AWS-Professional-Services", professionalServicesProp, 49);
export const awsIconTrainingCertification = svc("training-certification", "AWS Training and Certification", "Đào tạo và chứng chỉ", "AWS-Training-Certification", trainingProp, 56);
export const awsIconRePost = svc("repost", "AWS re:Post", "Cộng đồng hỗ trợ kỹ thuật", "AWS-rePost", rePostProp, 50);
export const awsIconRePostPrivate = svc("repost-private", "AWS re:Post Private", "Nền tảng tri thức nội bộ", "AWS-rePost-Private", rePostPrivateProp, 56);
export const awsIconPartnerCentral = svc("partner-central", "AWS Partner Central", "Quản lý đối tác AWS", "AWS-Partner-Central", partnerCentralProp, 42);

/** Group 30 in the icon set, catalog order. */
export const ICON_CUSTOMER_ENABLEMENT_SERVICES = Object.freeze([
  awsIconSupport, awsIconManagedServices, awsIconProfessionalServices, awsIconTrainingCertification,
  awsIconRePost, awsIconRePostPrivate, awsIconPartnerCentral,
]);
