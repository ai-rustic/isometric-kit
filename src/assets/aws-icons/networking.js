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

import { openPath } from "../../core/context.js";
import { roundedBox, cylinder, sphere, onFace, slab, rod, ball, gear, cloudPts, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "networking";
const M = "aws-networking";

/* ---------- shared pieces ---------- */

/** A bent rod through several world points, drawn as one tube. */
function tube(ctx, pts, { material = "stone", w = 3 } = {}) {
  const d = openPath(pts.map((p) => ctx.P(...p)));
  return `<path d="${d}" ${ctx.paint({ stroke: "ink", sw: w + 2.2 })}/>` + `<path d="${d}" ${ctx.paint({ stroke: `${material}-left`, sw: w })}/>`;
}

/** Outline of a ring (or a ring arc) in a 2D plane, for `slab`. */
function ringPts(cu, cv, R, r, a0 = 0, a1 = 360, n = 32) {
  return [...arcPts(cu, cv, R, a0, a1, n), ...arcPts(cu, cv, r, a1, a0, n)];
}

/** Shield outline in the x–z plane: flat shoulders, a point at the bottom. */
function shieldPts(cu, v0, w, h) {
  const k = w / 2;
  return [
    [0, 0], [0.45, 0.1], [0.8, 0.28], [0.97, 0.52], [1, 0.9], [0.55, 0.95], [0, 1],
    [-0.55, 0.95], [-1, 0.9], [-0.97, 0.52], [-0.8, 0.28], [-0.45, 0.1],
  ].map(([u, v]) => [cu + u * k, v0 + v * h]);
}

/** A shield standing upright, with an inner shield and a centre stripe. */
function shield(ctx, { cu, y, v0, w, h, t = 5, material = "paperwhite", mark = M }) {
  let out = slab(ctx, { y, t, material, smooth: true, pts: shieldPts(cu, v0, w, h) });
  out += slab(ctx, { y: y + t, t: 1.2, material: mark, smooth: true, pts: shieldPts(cu, v0 + h * 0.16, w * 0.62, h * 0.7) });
  out += onFace(ctx, "left", cu, y + t + 1.2, 0, `<path d="M0 ${-(v0 + h * 0.22)}V${-(v0 + h * 0.8)}" ${ctx.paint({ stroke: material + "-top", sw: 2 })}/>`);
  return out;
}

/**
 * A padlock: shackle arc first, then the body with a keyhole on its front.
 * `cu` centre x, `y` back of the body, `w`/`d`/`h` body size.
 */
function padlock(ctx, { cu, y, z = 0, w, d, h, material = "paperwhite", mark = M, check = false }) {
  const R = w * 0.34, r = R - Math.max(2.4, w * 0.11), zt = z + h;
  const legs = [[cu + R, zt - 2], ...arcPts(cu, zt + R * 0.55, R, 0, 180, 14), [cu - R, zt - 2], [cu - r, zt - 2], ...arcPts(cu, zt + R * 0.55, r, 180, 0, 14), [cu + r, zt - 2]];
  let out = slab(ctx, { y: y + d / 2 - 2, t: 4, material: "metal", smooth: true, pts: legs });
  out += roundedBox(ctx, { x: cu - w / 2, y, z, w, d, h, r: 1.5, material });
  const face = check
    ? `<path d="M${-w * 0.24} ${h * 0.5}L${-w * 0.06} ${h * 0.7}L${w * 0.26} ${h * 0.28}" ${ctx.paint({ stroke: mark + "-right", sw: 2.6 })}/>`
    : `<circle cx="0" cy="${h * 0.38}" r="${Math.max(1.8, w * 0.09)}" ${ctx.paint({ fill: mark + "-right", stroke: "ink", sw: 0.8 })}/>` +
      `<path d="M0 ${h * 0.42}V${h * 0.75}" ${ctx.paint({ stroke: mark + "-right", sw: 2 })}/>`;
  out += onFace(ctx, "left", cu, y + d, z + h, face);
  return out;
}

/** A globe: a ball with meridians and parallels. */
function globe(ctx, cx, cy, cz, r) {
  let out = sphere(ctx, { cx, cy, cz, r, fill: M + "-top", shine: false });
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

/** A cloud standing upright, the backdrop of many icons in this group. */
const cloud = (ctx, c, { v0 = 12, s = 1, dy = -8, t = 6, du = 0, material = M } = {}) =>
  slab(ctx, { y: c.y + dy, t, material, smooth: true, pts: cloudPts(c.x + du, v0, s) });

/* ---------- props ---------- */

/** VPC: a cloud with a shield in front of its lower right. */
function vpcProp(ctx, c) {
  let out = cloud(ctx, c, { v0: 14, s: 1, du: -5 });
  out += shield(ctx, { cu: c.x + 10, y: c.y + 2, v0: 0, w: 22, h: 30 });
  return out;
}

/** CloudFront: a ring standing upright, three nodes joined by a curve inside. */
function cloudFrontProp(ctx, c) {
  const cz = 26, R = 24, y = c.y - 3, t = 6, yf = c.y + 3.5;
  let out = slab(ctx, { y: c.y - 1, t: 2, material: "paperwhite", smooth: true, pts: arcPts(c.x, cz, R - 3, 0, 360, 36) });
  out += slab(ctx, { y, t, material: M, smooth: true, pts: ringPts(c.x, cz, R, R - 4.5, 0, 360, 36) });
  const P = (u, v) => [c.x + u, yf, cz + v];
  out += tube(ctx, [P(-17, -6), P(-9, 3), P(4, 12), P(9, 17)], { material: "stone", w: 2.6 });
  out += tube(ctx, [P(-9, 3), P(2, 0), P(10, -8)], { material: "stone", w: 2.6 });
  for (const [u, v] of [[-9, 3], [10, -8], [4, 12]]) out += ball(ctx, P(u, v), 4.2, M);
  return out;
}

/** Route 53: a highway route shield with the number drawn in bars. */
function route53Prop(ctx, c) {
  const y = c.y - 3, t = 6;
  const badge = (k) => [
    [0, 0], [10, 3], [16, 9], [19, 18], [20, 28], [19, 36], [20, 41], [16, 46], [8, 44], [0, 42.5],
    [-8, 44], [-16, 46], [-20, 41], [-19, 36], [-20, 28], [-19, 18], [-16, 9], [-10, 3],
  ].map(([u, v]) => [c.x + u * k, 2 + v * k + (1 - k) * 22]);
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: badge(1) });
  out += slab(ctx, { y: y + t, t: 1.2, material: "paperwhite", smooth: true, pts: badge(0.84) });
  // The number, as strokes on the front (local u = x − c.x, v = −z).
  const five = "M-4 -33H-12V-26H-6.5A3.5 3.5 0 0 1 -3 -22.5V-19.5A3.5 3.5 0 0 1 -6.5 -16H-12";
  const three = "M3 -33H11L6 -26A4 4 0 0 1 11 -22V-19.5A3.5 3.5 0 0 1 7.5 -16H3";
  out += onFace(ctx, "left", c.x, y + t + 1.2, 0, `<path d="${five}${three}" ${ctx.paint({ stroke: M + "-right", sw: 2.6, cap: "butt" })}/>`);
  return out;
}

/** API Gateway: two gate posts with a code tile and dashed lanes between. */
function apiGatewayProp(ctx, c) {
  let out = roundedBox(ctx, { x: c.x - 25, y: c.y - 13, z: 0, w: 7, d: 26, h: 46, r: 1.5, material: M });
  const y = c.y - 1.5, t = 3, x0 = c.x - 13;
  out += slab(ctx, { y, t, material: "paperwhite", pts: [[x0, 12], [x0 + 26, 12], [x0 + 26, 34], [x0, 34]] });
  const code = "M-4 -19L-8 -23L-4 -27M4 -19L8 -23L4 -27M1.8 -29.5L-1.8 -16.5";
  const lanes = "M-11 -9H11M-11 -37H11";
  out += onFace(ctx, "left", c.x, y + t, 0,
    `<path d="${code}" ${ctx.paint({ stroke: M + "-right", sw: 2 })}/>` +
    `<path d="${lanes}" ${ctx.paint({ stroke: "ink", sw: 1.4, dash: "3 3" })}/>`);
  out += roundedBox(ctx, { x: c.x + 18, y: c.y - 13, z: 0, w: 7, d: 26, h: 46, r: 1.5, material: M });
  return out;
}

/** Elastic Load Balancing: a big ball fanned out to three small ones. */
function elbProp(ctx, c) {
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  let out = "";
  for (const z of [44, 25, 6]) out += rod(ctx, P(-4, 25), P(18, z), { material: "stone" });
  out += ball(ctx, P(-12, 25), 13, M);
  for (const z of [44, 25, 6]) out += ball(ctx, P(18, z), 5.5, M);
  return out;
}

/** Direct Connect: a cloud with three wires running down into a plug. */
function directConnectProp(ctx, c) {
  let out = cloud(ctx, c, { v0: 20, s: 1, dy: -10 });
  const y = c.y + 1, P = (u, z) => [c.x + u, y, z];
  for (const u of [-7, 0, 7]) out += rod(ctx, P(u, 38), P(u, 14), { material: "stone", w: 2.6 });
  for (const u of [-7, 0, 7]) out += ball(ctx, P(u, 39), 3.3, "paperwhite");
  for (const u of [-9, 6]) out += roundedBox(ctx, { x: c.x + u, y: c.y - 3, z: 0, w: 3, d: 6, h: 6, r: 0.6, material: "metal" });
  out += roundedBox(ctx, { x: c.x - 13, y: c.y - 6, z: 6, w: 26, d: 12, h: 10, r: 2, material: M });
  return out;
}

/** Site-to-Site VPN: a padlock with a two-headed arrow across its shackle. */
function siteToSiteVpnProp(ctx, c) {
  let out = padlock(ctx, { cu: c.x, y: c.y - 7, w: 30, d: 14, h: 26, material: M, mark: "paperwhite" });
  const z = 34, L = 27, w = 2.5, hw = 7, hl = 7;
  const arrow = [[-L, 0], [-L + hl, hw], [-L + hl, w], [L - hl, w], [L - hl, hw], [L, 0], [L - hl, -hw], [L - hl, -w], [-L + hl, -w], [-L + hl, -hw]]
    .map(([u, v]) => [c.x + u, z + v]);
  out += slab(ctx, { y: c.y + 3, t: 3, material: "paperwhite", pts: arrow });
  return out;
}

/** Client VPN: a cloud with a padlock in front. */
function clientVpnProp(ctx, c) {
  let out = cloud(ctx, c, { v0: 12, s: 1.05, dy: -10 });
  out += padlock(ctx, { cu: c.x + 3, y: c.y - 1, w: 20, d: 10, h: 17 });
  return out;
}

/** Transit Gateway: a ring on the ground, a hub in the centre wired to four nodes. */
function transitGatewayProp(ctx, c) {
  const R = 23, z = 2.5, rad = (a) => (a * Math.PI) / 180;
  const at = (a) => [c.x + R * Math.cos(rad(a)), c.y + R * Math.sin(rad(a))];
  const ring = (a0, a1) => tube(ctx, arcPts(c.x, c.y, R, a0, a1, 24).map(([x, y]) => [x, y, z]), { material: M, w: 5 });
  const node = (a) => cylinder(ctx, { cx: at(a)[0], cy: at(a)[1], z: 0, r: 5, h: 9, material: "paperwhite" });
  // Screen top is a = 225, left 135, right 315, bottom 45.
  let out = ring(135, 315);
  for (const a of [225, 135, 315, 45]) out += rod(ctx, [c.x, c.y, 5], [...at(a), 5], { material: "stone", w: 2.6 });
  out += node(225);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 0, r: 7, h: 11, material: M });
  out += ring(-45, 135);
  return out + node(135) + node(315) + node(45);
}

/** Interlocked stadium-shaped links, in the x–z plane. */
function linkPts(cu, cv, w, h, th) {
  const r = h / 2, a = w / 2 - r, ri = r - th;
  return [
    ...arcPts(cu + a, cv, r, -90, 90, 10), ...arcPts(cu - a, cv, r, 90, 270, 10),
    [cu - a, cv - r], [cu - a, cv - ri],
    ...arcPts(cu - a, cv, ri, 270, 90, 10), ...arcPts(cu + a, cv, ri, 90, -90, 10), [cu - a, cv - ri], [cu - a, cv - r],
  ];
}

/** PrivateLink: a cloud with two chain links in front. */
function privateLinkProp(ctx, c) {
  let out = cloud(ctx, c, { v0: 12, s: 1.08, dy: -10 });
  out += slab(ctx, { y: c.y, t: 3.5, material: "paperwhite", smooth: true, pts: linkPts(c.x - 9, 24, 25, 14, 4) });
  out += slab(ctx, { y: c.y + 3.5, t: 3.5, material: "paperwhite", smooth: true, pts: linkPts(c.x + 8, 24, 25, 14, 4) });
  return out;
}

/** Global Accelerator: a globe in an open ring, an up arrow, roots below. */
function globalAcceleratorProp(ctx, c) {
  const cz = 31, y = c.y;
  const P = (u, z) => [c.x + u, y, z];
  let out = slab(ctx, { y: y - 2, t: 4, material: M, smooth: true, pts: ringPts(c.x, cz, 22.5, 19, -55, 235, 30) });
  out += rod(ctx, P(0, 16), P(0, 9), { material: "stone", w: 2.6 });
  for (const u of [-12, 0, 12]) out += rod(ctx, P(0, 9), P(u, 3.5), { material: "stone", w: 2.6 });
  for (const u of [-12, 0, 12]) out += ball(ctx, P(u, 3.5), 3, M);
  out += globe(ctx, c.x, y, cz, 12.5);
  const arrow = [[-2.2, -9], [2.2, -9], [2.2, 2], [6.5, 2], [0, 10], [-6.5, 2], [-2.2, 2]].map(([u, v]) => [c.x + u, cz + v]);
  out += slab(ctx, { y: y + 16, t: 2.5, material: "paperwhite", pts: arrow });
  return out;
}

/** Cloud WAN: a globe inside a ring with four nodes around it. */
function cloudWanProp(ctx, c) {
  const cz = 26, R = 21, y = c.y;
  const P = (u, z) => [c.x + u, y, z];
  let out = slab(ctx, { y: y - 1.5, t: 3, material: M, smooth: true, pts: ringPts(c.x, cz, R + 1.5, R - 1.5, 0, 360, 40) });
  out += ball(ctx, P(0, cz + R), 4.8, "paperwhite");
  out += globe(ctx, c.x, y, cz, 11.5);
  for (const [u, v] of [[-R, 0], [R, 0], [0, -R]]) out += ball(ctx, P(u, cz + v), 4.8, "paperwhite");
  return out;
}

/** Cloud Map: a cloud with map blocks on its face and a pin at the top right. */
function cloudMapProp(ctx, c) {
  const dy = -10, t = 6;
  let out = cloud(ctx, c, { v0: 8, s: 1.05, dy, t, du: -3 });
  const roads = "M-21 -18H2M-9 -9V-34M-21 -27L-9 -18M-9 -26H6";
  out += onFace(ctx, "left", c.x, c.y + dy + t, 0, `<path d="${roads}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.2 })}/>`);
  const pu = c.x + 13, pv = 36, r = 7.5;
  const pin = [[pu, pv - 15], ...arcPts(pu, pv, r, -40, 220, 18)];
  out += slab(ctx, { y: c.y + 1, t: 4, material: "paperwhite", smooth: true, pts: pin });
  out += onFace(ctx, "left", pu, c.y + 5, pv, `<circle r="2.8" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** VPC Lattice: a shield in the centre wired to four blocks at the corners. */
function vpcLatticeProp(ctx, c) {
  const hub = [c.x, c.y, 17], s = 9;
  const corner = (dx, dy) => cube(ctx, { cx: c.x + dx, cy: c.y + dy, z: 0, s, r: 1.2, material: "paperwhite" });
  const wire = (dx, dy) => rod(ctx, hub, [c.x + dx, c.y + dy, s], { material: "stone", w: 2.6 });
  let out = corner(-22, 0) + corner(0, -22) + wire(-22, 0) + wire(0, -22);
  out += shield(ctx, { cu: c.x, y: c.y - 2.5, v0: 3, w: 20, h: 27, material: M, mark: "paperwhite" });
  out += wire(0, 22) + wire(22, 0) + corner(0, 22) + corner(22, 0);
  return out;
}

/** Application Recovery Controller: a cloud with two linked blocks and a node. */
function arcProp(ctx, c) {
  let out = cloud(ctx, c, { v0: 16, s: 1, dy: -10 });
  out += roundedBox(ctx, { x: c.x - 15, y: c.y - 4, z: 24, w: 18, d: 8, h: 9, r: 1.5, material: "paperwhite" });
  out += rod(ctx, [c.x - 1, c.y, 24], [c.x - 1, c.y, 14], { material: "stone", w: 2.6 });
  out += roundedBox(ctx, { x: c.x - 6, y: c.y - 3, z: 5, w: 17, d: 8, h: 9, r: 1.5, material: "paperwhite" });
  out += rod(ctx, [c.x + 11, c.y + 1, 10], [c.x + 19, c.y + 1, 10], { material: "stone", w: 2.6 });
  out += ball(ctx, [c.x + 21, c.y + 1, 10], 3.6, M);
  return out;
}

/** Verified Access: a padlock with a check mark inside a broken ring of four nodes. */
function verifiedAccessProp(ctx, c) {
  const R = 24, z = 2, rad = (a) => (a * Math.PI) / 180;
  const items = [];
  for (const a of [45, 135, 225, 315]) {
    const x = c.x + R * Math.cos(rad(a)), y = c.y + R * Math.sin(rad(a));
    items.push({ d: x + y, s: ball(ctx, [x, y, 4.5], 4.2, M) });
    const m = a + 45, xm = c.x + R * Math.cos(rad(m)), ym = c.y + R * Math.sin(rad(m));
    const arc = arcPts(c.x, c.y, R, a + 17, a + 73, 12).map(([u, v]) => [u, v, z]);
    items.push({ d: xm + ym - 0.1, s: tube(ctx, arc, { material: M, w: 3.4 }) });
  }
  items.push({ d: 2 * c.x + 2 * c.y, s: padlock(ctx, { cu: c.x, y: c.y - 5, w: 20, d: 10, h: 17, check: true }) });
  return items.sort((p, q) => p.d - q.d).map((i) => i.s).join("");
}

/** Interconnect: a cloud with a gear, wired down to two small clouds and a node. */
function interconnectProp(ctx, c) {
  let out = cloud(ctx, c, { v0: 20, s: 0.95, dy: -10 });
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  out += rod(ctx, P(0, 30), P(0, 6), { material: "stone", w: 2.6 });
  out += tube(ctx, [P(0, 15), P(-12, 15), P(-14, 9)], { material: "stone", w: 2.6 });
  out += tube(ctx, [P(0, 15), P(12, 15), P(14, 9)], { material: "stone", w: 2.6 });
  out += gear(ctx, { cx: c.x, y: y - 2, cz: 32, r: 8.5, t: 4, teeth: 7, material: "paperwhite" });
  out += ball(ctx, P(0, 5), 3.3, M);
  for (const u of [-16, 16]) out += slab(ctx, { y: y - 1, t: 4, material: M, smooth: true, pts: cloudPts(c.x + u, 0, 0.36) });
  return out;
}

/** RTB Fabric: a window panel with a dashed slot, three blocks and an arrow into the slot. */
function rtbFabricProp(ctx, c) {
  const x = c.x - 9, y = c.y - 10, w = 35, d = 4, h = 42;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1, material: M });
  out += onFace(ctx, "left", x, y + d, h,
    `<path d="M2 6H${w - 2}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2 })}/>` +
    `<rect x="12" y="14" width="${w - 16}" height="16" rx="1" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8, dash: "3 2.5" })}/>`);
  out += slab(ctx, { y: y + d, t: 3, material: "paperwhite", pts: [[c.x - 12, 21], [c.x + 13, 21], [c.x + 13, 17.5], [c.x + 19, 22.5], [c.x + 13, 27.5], [c.x + 13, 24], [c.x - 12, 24]] });
  for (const z of [30, 16, 2]) out += cube(ctx, { cx: c.x - 18, cy: c.y + 2, z, s: 10, r: 1.2, material: "paperwhite" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconVpc = svc("vpc", "Amazon VPC", "Mạng riêng ảo", "Amazon-Virtual-Private-Cloud", vpcProp, 49);
export const awsIconCloudFront = svc("cloudfront", "Amazon CloudFront", "CDN toàn cầu", "Amazon-CloudFront", cloudFrontProp, 50);
export const awsIconRoute53 = svc("route-53", "Amazon Route 53", "DNS và quản lý tên miền", "Amazon-Route-53", route53Prop, 48);
export const awsIconApiGateway = svc("api-gateway", "Amazon API Gateway", "Xây dựng và quản lý API", "Amazon-API-Gateway", apiGatewayProp, 46);
export const awsIconElasticLoadBalancing = svc("elastic-load-balancing", "Elastic Load Balancing (ELB)", "Cân bằng tải", "Elastic-Load-Balancing", elbProp, 50);
export const awsIconDirectConnect = svc("direct-connect", "AWS Direct Connect", "Kết nối mạng chuyên dụng", "AWS-Direct-Connect", directConnectProp, 55);
export const awsIconSiteToSiteVpn = svc("site-to-site-vpn", "AWS Site-to-Site VPN", "VPN giữa các hệ thống mạng", "AWS-Site-to-Site-VPN", siteToSiteVpnProp, 41);
export const awsIconClientVpn = svc("client-vpn", "AWS Client VPN", "VPN cho người dùng", "AWS-Client-VPN", clientVpnProp, 48);
export const awsIconTransitGateway = svc("transit-gateway", "AWS Transit Gateway", "Hub kết nối mạng", "AWS-Transit-Gateway", transitGatewayProp, 11);
export const awsIconPrivateLink = svc("privatelink", "AWS PrivateLink", "Kết nối riêng tới dịch vụ", "AWS-PrivateLink", privateLinkProp, 47);
export const awsIconGlobalAccelerator = svc("global-accelerator", "AWS Global Accelerator", "Tối ưu kết nối toàn cầu", "AWS-Global-Accelerator", globalAcceleratorProp, 54);
export const awsIconCloudWan = svc("cloud-wan", "AWS Cloud WAN", "Quản lý WAN toàn cầu", "AWS-Cloud-WAN", cloudWanProp, 51);
export const awsIconCloudMap = svc("cloud-map", "AWS Cloud Map", "Service discovery", "AWS-Cloud-Map", cloudMapProp, 44);
export const awsIconVpcLattice = svc("vpc-lattice", "Amazon VPC Lattice", "Kết nối giữa các ứng dụng", "Amazon-VPC-Lattice", vpcLatticeProp, 30);
export const awsIconApplicationRecoveryController = svc("application-recovery-controller", "Amazon Application Recovery Controller", "Điều phối phục hồi ứng dụng", "Amazon-Application-Recovery-Controller", arcProp, 50);
export const awsIconVerifiedAccess = svc("verified-access", "AWS Verified Access", "Truy cập ứng dụng theo Zero Trust", "AWS-Verified-Access", verifiedAccessProp, 26);
export const awsIconInterconnect = svc("interconnect", "AWS Interconnect", "Kết nối với nhà cung cấp cloud khác", "AWS-Interconnect", interconnectProp, 52);
export const awsIconRtbFabric = svc("rtb-fabric", "AWS RTB Fabric", "Mạng cho quảng cáo thời gian thực", "AWS-RTB-Fabric", rtbFabricProp, 42);

/** Group 5 in the icon set, catalog order. */
export const ICON_NETWORKING_SERVICES = Object.freeze([
  awsIconVpc, awsIconCloudFront, awsIconRoute53, awsIconApiGateway, awsIconElasticLoadBalancing, awsIconDirectConnect,
  awsIconSiteToSiteVpn, awsIconClientVpn, awsIconTransitGateway, awsIconPrivateLink, awsIconGlobalAccelerator,
  awsIconCloudWan, awsIconCloudMap, awsIconVpcLattice, awsIconApplicationRecoveryController, awsIconVerifiedAccess,
  awsIconInterconnect, awsIconRtbFabric,
]);
