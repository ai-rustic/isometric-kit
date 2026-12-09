/**
 * Icon set · Group 5 · Networking & Content Delivery – Mạng và phân phối nội
 * dung (18 items with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Many icons in this group put a symbol in front of a
 * cloud; the symbol (shield, padlock, chain, map pin, blocks, gear) is what
 * tells them apart. Props draw around c = the centre of the footprint on the
 * ground; keep them inside ±28.
 */

import { openPath, polyPath } from "../../core/context.js";
import { sphere, rod, ball, cloudPts, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "networking";
const M = "aws-networking";
const R2 = Math.SQRT1_2;
const f2 = (n) => n.toFixed(2);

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

/** The card plane `d` units toward the viewer from the footprint centre. */
const plane = (c, d = 0) => ({ ax: c.x + d, ay: c.y + d });

/** A bent rod through several world points, drawn as one tube. */
function tube(ctx, pts, { material = "stone", w = 3 } = {}) {
  const d = openPath(pts.map((p) => ctx.P(...p)));
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 2.2 })}/>` + `<path d="${d}" ${ctx.paint({ stroke: `${material}-left`, sw: w })}/>`;
}

/** Outline of a ring (or a ring arc) in a 2D plane. */
function ringPts(cu, cv, R, r, a0 = 0, a1 = 360, n = 32) {
  return [...arcPts(cu, cv, R, a0, a1, n), ...arcPts(cu, cv, r, a1, a0, n)];
}

/** Shield outline in a 2D plane: flat shoulders, a point at the bottom. */
function shieldPts(cu, v0, w, h) {
  const k = w / 2;
  return [
    [0, 0], [0.45, 0.1], [0.8, 0.28], [0.97, 0.52], [1, 0.9], [0.55, 0.95], [0, 1],
    [-0.55, 0.95], [-1, 0.9], [-0.97, 0.52], [-0.8, 0.28], [-0.45, 0.1],
  ].map(([u, v]) => [cu + u * k, v0 + v * h]);
}

/** A shield card with an inner shield and a centre stripe. */
function shield(ctx, at, { cu, v0, w, h, t = 5, material = "paperwhite", mark = M }) {
  let out = card(ctx, { ...at, t, material, smooth: true, pts: shieldPts(cu, v0, w, h) });
  const inner = { ax: at.ax + t * R2, ay: at.ay + t * R2 };
  out += card(ctx, { ...inner, t: 1.5, material: mark, smooth: true, pts: shieldPts(cu, v0 + h * 0.15, w * 0.62, h * 0.72) });
  out += cardFace(ctx, { ...inner, t: 1.5 }, `<path d="M${cu} ${-(v0 + h * 0.24)}V${-(v0 + h * 0.8)}" ${ctx.paint({ stroke: material + "-top", sw: 3 })}/>`);
  return out;
}

/**
 * A padlock built from cards: a metal shackle behind, the body in front
 * with a keyhole (or a check mark). `cu` centre, `z` bottom, `w`/`h` body.
 */
function padlock(ctx, at, { cu, z = 0, w, h, t = 6, material = "paperwhite", mark = "charcoal", check = false }) {
  const R = w * 0.33, r = R - Math.max(2.8, w * 0.12), zt = z + h;
  const back = { ax: at.ax - 2 * R2, ay: at.ay - 2 * R2 };
  let out = card(ctx, { ...back, t: 3, material: "metal", smooth: true,
    pts: [[cu + R, zt - 3], ...arcPts(cu, zt + R * 0.5, R, 0, 180, 16), [cu - R, zt - 3], [cu - r, zt - 3], ...arcPts(cu, zt + R * 0.5, r, 180, 0, 16), [cu + r, zt - 3]] });
  out += card(ctx, { ...at, t, material, pts: [[cu - w / 2, z], [cu + w / 2, z], [cu + w / 2, zt], [cu - w / 2, zt]] });
  const face = check
    ? `<path d="M${cu - w * 0.26} ${-(z + h * 0.5)}L${cu - w * 0.06} ${-(z + h * 0.28)}L${cu + w * 0.28} ${-(z + h * 0.74)}" ${ctx.paint({ stroke: mark + "-right", sw: 3.4 })}/>`
    : `<circle cx="${cu}" cy="${-(z + h * 0.6)}" r="${Math.max(2.4, w * 0.11)}" ${ctx.paint({ fill: mark + "-right" })}/>` +
      `<path d="M${cu} ${-(z + h * 0.55)}V${-(z + h * 0.22)}" ${ctx.paint({ stroke: mark + "-right", sw: 3, cap: "butt" })}/>`;
  out += cardFace(ctx, { ...at, t }, face);
  return out;
}

/** A globe: a ball with meridians and parallels. */
function globe(ctx, [cx, cy, cz], r) {
  let out = sphere(ctx, { cx, cy, cz, r, fill: M + "-top", shine: false });
  const [sx, sy] = ctx.P(cx, cy, cz), R = r * Math.sqrt(1.5);
  const line = ctx.paint({ stroke: "ink", sw: 1.1 });
  out += `<ellipse cx="${sx}" cy="${sy}" rx="${R * 0.42}" ry="${R}" ${line}/>`;
  out += `<path d="M${sx} ${sy - R}V${sy + R}M${sx - R} ${sy}H${sx + R}" ${line}/>`;
  for (const k of [-0.55, 0.55]) {
    const yy = sy + k * R, half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${sx - half} ${yy}H${sx + half}" ${line}/>`;
  }
  return out;
}

/** The cloud card behind many icons of this group. */
const cloud = (ctx, c, { d = -6, cu = 0, v0 = 14, s = 1.05, t = 6, material = M } = {}) =>
  card(ctx, { ...plane(c, d), t, material, smooth: true, pts: cloudPts(cu, v0, s) });

/** Rectangle outline [s, z] from left s0, bottom z0, width w, height h. */
const rectPts = (s0, z0, w, h) => [[s0, z0], [s0 + w, z0], [s0 + w, z0 + h], [s0, z0 + h]];

/** Interlocked stadium-shaped link outline in a 2D plane. */
function linkPts(cu, cv, w, h, th) {
  const r = h / 2, a = w / 2 - r, ri = r - th;
  return [
    ...arcPts(cu + a, cv, r, -90, 90, 12), ...arcPts(cu - a, cv, r, 90, 270, 12),
    [cu - a, cv - r], [cu - a, cv - ri],
    ...arcPts(cu - a, cv, ri, 270, 90, 12), ...arcPts(cu + a, cv, ri, 90, -90, 12), [cu - a, cv - ri], [cu - a, cv - r],
  ];
}

/** Gear outline in a 2D plane: n teeth between radii ri and ro. */
function gearPts(cu, cv, ri, ro, n) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, s = Math.PI / n;
    for (const [da, r] of [[-s * 0.55, ri], [-s * 0.3, ro], [s * 0.3, ro], [s * 0.55, ri]]) pts.push([cu + r * Math.cos(a + da), cv + r * Math.sin(a + da)]);
  }
  return pts;
}

/** Arrow outline in a 2D plane from a to b. */
function arrowPts(a, b, w = 5, hw = 12, hl = 9) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (s, t) => [a[0] + ux * s + nx * t, a[1] + uy * s + ny * t];
  const sh = L - hl;
  return [at(0, -w / 2), at(sh, -w / 2), at(sh, -hw / 2), at(L, 0), at(sh, hw / 2), at(sh, w / 2), at(0, w / 2)];
}

/* ---------- props ---------- */

/** VPC: a cloud with a shield in front of its lower right. */
function vpcProp(ctx, c) {
  let out = cloud(ctx, c, { cu: -4, v0: 18, s: 1.05 });
  out += shield(ctx, plane(c, 6), { cu: 11, v0: 0, w: 24, h: 32 });
  return out;
}

/** CloudFront: a ring standing upright, three nodes joined by a curve inside. */
function cloudFrontProp(ctx, c) {
  const cz = 27, R = 26, back = plane(c, -3), at = plane(c, 0);
  let out = card(ctx, { ...back, t: 2, material: "paperwhite", smooth: true, pts: arcPts(0, cz, R - 3, 0, 360, 40) });
  out += card(ctx, { ...at, t: 5, material: M, smooth: true, pts: ringPts(0, cz, R, R - 5, 0, 360, 40) });
  const P = (s, v) => cardAt(at.ax, at.ay, s, cz + v, 2);
  out += tube(ctx, [P(-18, -8), P(-11, 3), P(1, 11), P(5, 17)], { material: M, w: 3 });
  out += tube(ctx, [P(-11, 3), P(1, 0), P(11, -10)], { material: M, w: 3 });
  out += tube(ctx, [P(1, 11), P(12, 8), P(18, 4)], { material: M, w: 3 });
  for (const [u, v] of [[-11, 3], [11, -10], [1, 11]]) out += ball(ctx, P(u, v), 5, M);
  return out;
}

/** Route 53: a highway route shield with the number drawn in bars. */
function route53Prop(ctx, c) {
  const at = plane(c, -2), t = 6;
  const badge = (k) => [
    [0, 0], [10, 3], [16, 9], [19, 18], [20, 28], [19, 36], [20, 41], [16, 46], [8, 44], [0, 42.5],
    [-8, 44], [-16, 46], [-20, 41], [-19, 36], [-20, 28], [-19, 18], [-16, 9], [-10, 3],
  ].map(([u, v]) => [u * k * 1.15, 2 + (v * k + (1 - k) * 22) * 1.1]);
  let out = card(ctx, { ...at, t, material: M, smooth: true, pts: badge(1) });
  const inner = { ax: at.ax + t * R2, ay: at.ay + t * R2 };
  out += card(ctx, { ...inner, t: 1.5, material: "paperwhite", smooth: true, pts: badge(0.84) });
  const five = "M-4 -37H-13V-29H-7A4 4 0 0 1 -3 -25V-22A4 4 0 0 1 -7 -18H-13";
  const three = "M3 -37H13L7.5 -29A4.5 4.5 0 0 1 13 -24.5V-22A4 4 0 0 1 9 -18H3";
  out += cardFace(ctx, { ...inner, t: 1.5 }, `<path d="${five}${three}" ${ctx.paint({ stroke: M + "-right", sw: 4, cap: "butt" })}/>`);
  return out;
}

/** API Gateway: two door panels leaning out, a code tile and dashed lanes between. */
function apiGatewayProp(ctx, c) {
  const back = plane(c, -4), at = plane(c, 0), t = 7;
  let out = card(ctx, { ...back, t, material: M, pts: [[-30, 0], [-19, 6], [-19, 42], [-30, 48]] });
  out += card(ctx, { ...back, t, material: M, pts: [[19, 6], [30, 0], [30, 48], [19, 42]] });
  out += card(ctx, { ...at, t: 3, material: "paperwhite", pts: rectPts(-12, 13, 24, 22) });
  out += cardFace(ctx, { ...at, t: 3 },
    `<path d="M-4 -19L-8.5 -24L-4 -29M4 -19L8.5 -24L4 -29M2 -31.5L-2 -16.5" ${ctx.paint({ stroke: M + "-right", sw: 2.8 })}/>`);
  for (const z of [7, 39]) for (const s0 of [-14, -4, 6]) out += card(ctx, { ...at, t: 2.5, material: M, pts: rectPts(s0, z, 7, 3) });
  return out;
}

/** Elastic Load Balancing: a big ball fanned out to three small ones. */
function elbProp(ctx, c) {
  const at = plane(c, 0), P = (s, z) => cardAt(at.ax, at.ay, s, z);
  let out = "";
  for (const z of [45, 26, 7]) out += rod(ctx, P(-8, 26), P(22, z), { material: "stone", w: 3.4 });
  out += ball(ctx, P(-14, 26), 15, M);
  for (const z of [45, 26, 7]) out += ball(ctx, P(22, z), 6.5, M);
  return out;
}

/** Direct Connect: a cloud with three wires running down into a plug. */
function directConnectProp(ctx, c) {
  let out = cloud(ctx, c, { cu: 0, v0: 22, s: 1.05 });
  const at = plane(c, 4), P = (s, z) => cardAt(at.ax, at.ay, s, z, 2);
  for (const s of [-8, 0, 8]) out += rod(ctx, P(s, 40), P(s, 14), { material: "paperwhite", w: 3 });
  for (const s of [-8, 0, 8]) out += ball(ctx, P(s, 41), 4, "paperwhite");
  out += card(ctx, { ...at, t: 5, material: "paperwhite", pts: rectPts(-15, 7, 30, 8) });
  out += card(ctx, { ...at, t: 5, material: "paperwhite", pts: [[-8, 0], [8, 0], [11, 7], [-11, 7]] });
  return out;
}

/** Site-to-Site VPN: a padlock with a two-headed arrow across its shackle. */
function siteToSiteVpnProp(ctx, c) {
  let out = padlock(ctx, plane(c, -2), { cu: 0, z: 0, w: 32, h: 27, t: 7, material: M });
  const z = 35, L = 29, w = 3, hw = 8, hl = 8;
  const arrow = [[-L, 0], [-L + hl, hw], [-L + hl, w], [L - hl, w], [L - hl, hw], [L, 0], [L - hl, -hw], [L - hl, -w], [-L + hl, -w], [-L + hl, -hw]]
    .map(([u, v]) => [u, z + v]);
  out += card(ctx, { ...plane(c, 6), t: 3, material: "paperwhite", pts: arrow });
  return out;
}

/** Client VPN: a cloud with a padlock in front. */
function clientVpnProp(ctx, c) {
  let out = cloud(ctx, c, { cu: -1, v0: 12, s: 1.1 });
  out += padlock(ctx, plane(c, 6), { cu: 2, z: 0, w: 22, h: 19 });
  return out;
}

/** Transit Gateway: an upright wheel: a hub wired to four nodes on the rim. */
function transitGatewayProp(ctx, c) {
  const cz = 26, R = 22, at = plane(c, 0), P = (s, v) => cardAt(at.ax, at.ay, s, cz + v, 3);
  let out = card(ctx, { ...at, t: 5, material: M, smooth: true, pts: ringPts(0, cz, R + 3, R - 3, 0, 360, 40) });
  const nodes = [[0, R], [-R, 0], [R, 0], [0, -R]];
  for (const [s, v] of nodes) out += rod(ctx, P(0, 0), P(s, v), { material: M, w: 3.4 });
  for (const [s, v] of nodes) out += ball(ctx, P(s, v), 6, "paperwhite");
  out += ball(ctx, P(0, 0), 7.5, "paperwhite");
  return out;
}

/** PrivateLink: a cloud with two chain links in front. */
function privateLinkProp(ctx, c) {
  let out = cloud(ctx, c, { cu: 0, v0: 12, s: 1.12 });
  out += card(ctx, { ...plane(c, 3), t: 3.5, material: "paperwhite", smooth: true, pts: linkPts(-8, 24, 28, 15, 4.5) });
  out += card(ctx, { ...plane(c, 7), t: 3.5, material: "paperwhite", smooth: true, pts: linkPts(9, 24, 28, 15, 4.5) });
  return out;
}

/** Global Accelerator: a globe in an open ring, an up arrow on it, roots below. */
function globalAcceleratorProp(ctx, c) {
  const cz = 32, at = plane(c, 0), P = (s, z, k = 0) => cardAt(at.ax, at.ay, s, z, k);
  let out = card(ctx, { ...plane(c, -3), t: 4, material: M, smooth: true, pts: ringPts(0, cz, 23, 19, -60, 240, 32) });
  out += rod(ctx, P(0, 16), P(0, 9), { material: M, w: 3 });
  for (const s of [-12, 0, 12]) out += rod(ctx, P(0, 9), P(s, 4), { material: M, w: 3 });
  for (const s of [-12, 0, 12]) out += ball(ctx, P(s, 4), 3.8, "paperwhite");
  out += globe(ctx, P(0, cz), 14);
  const arrow = [[-2.6, -7], [2.6, -7], [2.6, 3], [7.5, 3], [0, 11], [-7.5, 3], [-2.6, 3]].map(([u, v]) => [u, cz + v]);
  out += card(ctx, { ...plane(c, 15), t: 2.5, material: "paperwhite", pts: arrow });
  return out;
}

/** Cloud WAN: a globe inside a ring with four nodes on the ring. */
function cloudWanProp(ctx, c) {
  const cz = 27, R = 23, at = plane(c, 0), P = (s, v, k = 2) => cardAt(at.ax, at.ay, s, cz + v, k);
  let out = card(ctx, { ...plane(c, -2), t: 3, material: M, smooth: true, pts: ringPts(0, cz, R + 1.8, R - 1.8, 0, 360, 44) });
  out += ball(ctx, P(0, R), 5.5, "paperwhite");
  out += globe(ctx, P(0, 0, 0), 13);
  for (const [s, v] of [[-R, 0], [R, 0], [0, -R]]) out += ball(ctx, P(s, v), 5.5, "paperwhite");
  return out;
}

/** Cloud Map: a cloud with map blocks on its left and a pin on its right. */
function cloudMapProp(ctx, c) {
  const back = plane(c, -6);
  let out = cloud(ctx, c, { cu: -2, v0: 10, s: 1.08 });
  const roads = "M-24 -20H0M-12 -11V-36M-24 -29L-12 -20M-12 -27H4";
  out += cardFace(ctx, { ...back, t: 6 }, `<path d="${roads}" ${ctx.paint({ stroke: "ink", sw: 6 })}/><path d="${roads}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3.4 })}/>`);
  const at = plane(c, 5), pu = 13, pv = 30, r = 9;
  out += card(ctx, { ...at, t: 4, material: "paperwhite", smooth: true, pts: [[pu, pv - 18], ...arcPts(pu, pv, r, -35, 215, 22)] });
  out += cardFace(ctx, { ...at, t: 4 }, `<circle cx="${pu}" cy="${-pv}" r="3.6" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>`);
  return out;
}

/** VPC Lattice: a shield in the centre wired to four blocks at the corners. */
function vpcLatticeProp(ctx, c) {
  const at = plane(c, 0), P = (sv, z, k = 0) => cardAt(at.ax, at.ay, sv, z, k);
  const corners = [[-27, 40], [27, 40], [-27, 4], [27, 4]], s = 9;
  const block = ([u, z]) => { const [x, y] = P(u, 0, -2); return cube(ctx, { cx: x, cy: y, z: z - s / 2, s, r: 1.2, material: "paperwhite" }); };
  let out = "";
  for (const k of corners.slice(0, 2)) out += block(k);
  for (const [u, z] of corners) out += rod(ctx, P(u * 0.75, z + (22 - z) * 0.25, -2), P(u * 0.3, 22 + (z - 22) * 0.3, -2), { material: M, w: 3.2 });
  out += shield(ctx, plane(c, 0), { cu: 0, v0: 4, w: 28, h: 35, material: M, mark: "paperwhite" });
  for (const k of corners.slice(2)) out += block(k);
  return out;
}

/** Application Recovery Controller: a cloud with two linked blocks and a node. */
function arcProp(ctx, c) {
  let out = cloud(ctx, c, { cu: 0, v0: 16, s: 1.05 });
  const at = plane(c, 4), P = (s, z) => cardAt(at.ax, at.ay, s, z, 2);
  out += rod(ctx, P(-4, 26), P(-4, 14), { material: "paperwhite", w: 3 });
  out += rod(ctx, P(8, 10), P(19, 10), { material: "paperwhite", w: 3 });
  out += card(ctx, { ...at, t: 4, material: "paperwhite", pts: rectPts(-16, 25, 20, 11) });
  out += card(ctx, { ...at, t: 4, material: "paperwhite", pts: rectPts(-10, 4, 18, 11) });
  out += ball(ctx, P(21, 10), 4.5, "paperwhite");
  return out;
}

/** Verified Access: a padlock with a check mark inside a broken ring of four nodes. */
function verifiedAccessProp(ctx, c) {
  const R = 24, z = 2, rad = (a) => (a * Math.PI) / 180;
  const items = [];
  for (const a of [45, 135, 225, 315]) {
    const x = c.x + R * Math.cos(rad(a)), y = c.y + R * Math.sin(rad(a));
    items.push({ d: x + y, s: ball(ctx, [x, y, 5], 5, M) });
    const m = a + 45, xm = c.x + R * Math.cos(rad(m)), ym = c.y + R * Math.sin(rad(m));
    const arc = arcPts(c.x, c.y, R, a + 18, a + 72, 12).map(([u, v]) => [u, v, z]);
    items.push({ d: xm + ym - 0.1, s: tube(ctx, arc, { material: M, w: 4 }) });
  }
  items.push({ d: 2 * c.x + 2 * c.y, s: padlock(ctx, plane(c, 0), { cu: 0, z: 0, w: 29, h: 24, t: 6, check: true }) });
  return items.sort((p, q) => p.d - q.d).map((i) => i.s).join("");
}

/** Interconnect: a cloud with a gear, wired down to two small clouds and a node. */
function interconnectProp(ctx, c) {
  let out = cloud(ctx, c, { cu: 0, v0: 20, s: 0.98 });
  const at = plane(c, 3), P = (s, z) => cardAt(at.ax, at.ay, s, z, 2);
  out += rod(ctx, P(0, 28), P(0, 7), { material: "paperwhite", w: 3 });
  out += tube(ctx, [P(0, 17), P(-15, 17), P(-17, 11)], { material: "paperwhite", w: 3 });
  out += tube(ctx, [P(0, 17), P(15, 17), P(17, 11)], { material: "paperwhite", w: 3 });
  out += card(ctx, { ...at, t: 4, material: "paperwhite", smooth: true, pts: gearPts(0, 33, 7.5, 10.5, 8) });
  out += cardFace(ctx, { ...at, t: 4 }, `<circle cx="0" cy="-33" r="3.4" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>`);
  out += ball(ctx, P(0, 5), 4.2, "paperwhite");
  for (const s of [-18, 18]) out += card(ctx, { ...plane(c, 6), t: 4, material: M, smooth: true, pts: cloudPts(s, 0, 0.42) });
  return out;
}

/** RTB Fabric: three blocks, an arrow into the dashed slot of a window panel. */
function rtbFabricProp(ctx, c) {
  const back = plane(c, -4), at = plane(c, 2);
  let out = card(ctx, { ...back, t: 5, material: M, pts: rectPts(-6, 4, 32, 42) });
  out += cardFace(ctx, { ...back, t: 5 },
    `<path d="M-3 -38H23" ${ctx.paint({ stroke: "ink", sw: 5.6 })}/><path d="M-3 -38H23" ${ctx.paint({ stroke: "paperwhite-top", sw: 3 })}/>` +
    `<rect x="1" y="-31" width="21" height="18" rx="1" ${ctx.paint({ stroke: "ink", sw: 2.2, dash: "4 3" })}/>`);
  for (const z of [34, 19, 4]) out += card(ctx, { ...at, t: 5, material: "paperwhite", pts: rectPts(-28, z, 11, 11) });
  out += card(ctx, { ...plane(c, 6), t: 3, material: "paperwhite", pts: arrowPts([-13, 22], [16, 22], 4, 12, 8) });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconVpc = svc("vpc", "Amazon VPC", "Mạng riêng ảo", "Amazon-Virtual-Private-Cloud", grow(1.4, vpcProp), 76);
export const awsIconCloudFront = svc("cloudfront", "Amazon CloudFront", "CDN toàn cầu", "Amazon-CloudFront", grow(1.4, cloudFrontProp), 74);
export const awsIconRoute53 = svc("route-53", "Amazon Route 53", "DNS và quản lý tên miền", "Amazon-Route-53", grow(1.55, route53Prop), 82);
export const awsIconApiGateway = svc("api-gateway", "Amazon API Gateway", "Xây dựng và quản lý API", "Amazon-API-Gateway", grow(1.35, apiGatewayProp), 65);
export const awsIconElasticLoadBalancing = svc("elastic-load-balancing", "Elastic Load Balancing (ELB)", "Cân bằng tải", "Elastic-Load-Balancing", grow(1.3, elbProp), 68);
export const awsIconDirectConnect = svc("direct-connect", "AWS Direct Connect", "Kết nối mạng chuyên dụng", "AWS-Direct-Connect", grow(1.3, directConnectProp), 75);
export const awsIconSiteToSiteVpn = svc("site-to-site-vpn", "AWS Site-to-Site VPN", "VPN giữa các hệ thống mạng", "AWS-Site-to-Site-VPN", grow(1.4, siteToSiteVpnProp), 60);
export const awsIconClientVpn = svc("client-vpn", "AWS Client VPN", "VPN cho người dùng", "AWS-Client-VPN", grow(1.4, clientVpnProp), 70);
export const awsIconTransitGateway = svc("transit-gateway", "AWS Transit Gateway", "Hub kết nối mạng", "AWS-Transit-Gateway", grow(1.35, transitGatewayProp), 73);
export const awsIconPrivateLink = svc("privatelink", "AWS PrivateLink", "Kết nối riêng tới dịch vụ", "AWS-PrivateLink", grow(1.4, privateLinkProp), 70);
export const awsIconGlobalAccelerator = svc("global-accelerator", "AWS Global Accelerator", "Tối ưu kết nối toàn cầu", "AWS-Global-Accelerator", grow(1.55, globalAcceleratorProp), 85);
export const awsIconCloudWan = svc("cloud-wan", "AWS Cloud WAN", "Quản lý WAN toàn cầu", "AWS-Cloud-WAN", grow(1.35, cloudWanProp), 76);
export const awsIconCloudMap = svc("cloud-map", "AWS Cloud Map", "Service discovery", "AWS-Cloud-Map", grow(1.4, cloudMapProp), 66);
export const awsIconVpcLattice = svc("vpc-lattice", "Amazon VPC Lattice", "Kết nối giữa các ứng dụng", "Amazon-VPC-Lattice", grow(1.35, vpcLatticeProp), 61);
export const awsIconApplicationRecoveryController = svc("application-recovery-controller", "Amazon Application Recovery Controller", "Điều phối phục hồi ứng dụng", "Amazon-Application-Recovery-Controller", grow(1.4, arcProp), 73);
export const awsIconVerifiedAccess = svc("verified-access", "AWS Verified Access", "Truy cập ứng dụng theo Zero Trust", "AWS-Verified-Access", grow(1.15, verifiedAccessProp), 42);
export const awsIconInterconnect = svc("interconnect", "AWS Interconnect", "Kết nối với nhà cung cấp cloud khác", "AWS-Interconnect", grow(1.35, interconnectProp), 73);
export const awsIconRtbFabric = svc("rtb-fabric", "AWS RTB Fabric", "Mạng cho quảng cáo thời gian thực", "AWS-RTB-Fabric", grow(1.45, rtbFabricProp), 67);

/** Group 5 in the icon set, catalog order. */
export const ICON_NETWORKING_SERVICES = Object.freeze([
  awsIconVpc, awsIconCloudFront, awsIconRoute53, awsIconApiGateway, awsIconElasticLoadBalancing, awsIconDirectConnect,
  awsIconSiteToSiteVpn, awsIconClientVpn, awsIconTransitGateway, awsIconPrivateLink, awsIconGlobalAccelerator,
  awsIconCloudWan, awsIconCloudMap, awsIconVpcLattice, awsIconApplicationRecoveryController, awsIconVerifiedAccess,
  awsIconInterconnect, awsIconRtbFabric,
]);
