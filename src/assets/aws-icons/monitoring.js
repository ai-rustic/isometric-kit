/**
 * Icon set · Group 13 · Monitoring – Giám sát và quan sát hệ thống (6 items
 * with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, rod, ball, gear, cloudPts, arcPts } from "./parts.js";
import { polyhedron, shadeFor } from "../../core/shapes.js";
import { polyPath } from "../../core/context.js";
import { iconService } from "./define.js";

const group = "monitoring";
const M = "aws-monitoring";

/* ---------- local pieces ---------- */

/** A ring (or an open arc of it) standing in the x–z plane, `t` thick from y. */
function ringSlab(ctx, { cu, cv, y, t, ro, ri, a0 = 0, a1 = 360, material, n = 28 }) {
  const pts = [...arcPts(cu, cv, ro, a0, a1, n), ...arcPts(cu, cv, ri, a1, a0, n)];
  return slab(ctx, { y, t, material, smooth: true, pts });
}

/** Triangle head at the end angle `a` of an arc of radius r, pointing along the travel. */
function arcHead(cu, cv, r, a, dir, len = 5, half = 3.5) {
  const ar = (a * Math.PI) / 180, cs = Math.cos(ar), sn = Math.sin(ar);
  const at = (rr) => [cu + rr * cs, cv + rr * sn];
  const [mu, mv] = at(r);
  return [at(r + half), [mu - sn * dir * len, mv + cs * dir * len], at(r - half)];
}

/** An upright frustum (cone cut flat), radius r0 at z0 to r1 at z1, as a faceted solid. */
function frustum(ctx, { cx, cy, z0, z1, r0, r1, material, n = 20 }) {
  const ring = (r, z) => Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), z];
  });
  const lo = ring(r0, z0), hi = ring(r1, z1);
  const faces = [{ pts: hi.slice().reverse() }, { pts: lo }];
  for (let k = 0; k < n; k++) {
    const j = (k + 1) % n;
    faces.push({ pts: [lo[k], lo[j], hi[j], hi[k]] });
  }
  return polyhedron(ctx, { faces, material, sw: 0.6 });
}

/** A straight bar of width w from 2D point a to b. */
function barPts(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * (w / 2), ny = (dx / L) * (w / 2);
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
}

/**
 * A frame standing in the screen plane (the vertical plane along x = -y, so
 * it faces the viewer like the icon): the band between an outer and an inner
 * outline, `t` thick. `W(u, v, d)` maps plane units and depth to world. One
 * front face with a hole, so no seam crosses the band.
 */
function frameSlab(ctx, { W, t, material, outer, inner }) {
  const k = Math.SQRT1_2, walls = [];
  const add = (pts, out) => {
    let area = 0;
    for (let i = 0; i < pts.length; i++) area += pts[i][0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * pts[i][1];
    const sign = (area >= 0 ? 1 : -1) * (out ? 1 : -1);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const du = b[0] - a[0], dv = b[1] - a[1], len = Math.hypot(du, dv) || 1;
      const nu = (sign * dv) / len, nv = (-sign * du) / len;
      const n = [nu * k, -nu * k, nv];
      if (n[0] + n[1] + n[2] <= 1e-9) continue;
      walls.push({ quad: [W(a[0], a[1], 0), W(b[0], b[1], 0), W(b[0], b[1], t), W(a[0], a[1], t)], n, depth: -(a[1] + b[1]) });
    }
  };
  add(outer, true);
  add(inner, false);
  walls.sort((p, q) => p.depth - q.depth);
  let out = "";
  for (const wl of walls) out += `<path d="${polyPath(wl.quad.map((p) => ctx.P(...p)))}" ${ctx.paint({ fill: `${material}-${wl.n[2] > 0.55 ? "top" : "right"}`, stroke: "ink", sw: 0.9 })}/>`;
  const face = (pts) => polyPath(pts.map(([u, v]) => ctx.P(...W(u, v, t))));
  out += `<path d="${face(outer)}${face(inner)}" fill-rule="evenodd" ${ctx.paint({ fill: `${material}-left`, stroke: "ink" })}/>`;
  return out;
}

/** A box in the same screen plane: u0..u1 across, v0..v1 up, d0..d1 toward the viewer. */
function planeBox(ctx, W, [u0, u1], [v0, v1], [d0, d1], material) {
  const p = (u, v, d) => W(u, v, d);
  const faces = [
    { pts: [p(u0, v0, d1), p(u1, v0, d1), p(u1, v1, d1), p(u0, v1, d1)] },
    { pts: [p(u0, v0, d0), p(u0, v1, d0), p(u1, v1, d0), p(u1, v0, d0)] },
    { pts: [p(u0, v1, d0), p(u0, v1, d1), p(u1, v1, d1), p(u1, v1, d0)] },
    { pts: [p(u0, v0, d0), p(u1, v0, d0), p(u1, v0, d1), p(u0, v0, d1)] },
    { pts: [p(u1, v0, d0), p(u1, v1, d0), p(u1, v1, d1), p(u1, v0, d1)] },
    { pts: [p(u0, v0, d0), p(u0, v0, d1), p(u0, v1, d1), p(u0, v1, d0)] },
  ];
  return polyhedron(ctx, { faces, material, sw: 0.9 });
}

/** A check mark outline in a 2D plane, centred near (u, v), scale s. */
const checkPts = (u, v, s = 1) => [[-6, 1], [-3.2, 3.8], [-1, 1.6], [5, 7.6], [7.8, 4.8], [-1, -4]].map(([a, b]) => [u + a * s, v + b * s]);

/* ---------- props ---------- */

/** CloudWatch: a cloud with a large magnifying glass in front of its lower right. */
function cloudWatchProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 6, 15, 0.9) });
  const cu = c.x + 6, cv = 17, y = c.y - 3, ro = 13, ri = 9;
  const a = (-45 * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  out += slab(ctx, { y, t: 4, material: "paperwhite", pts: barPts([cu + ro * ca, cv + ro * sa], [cu + (ro + 12) * ca, cv + (ro + 12) * sa], 6) });
  out += onFace(ctx, "left", cu, y + 2, cv, `<circle r="${ri + 0.5}" ${ctx.paint({ fill: "blue-top", opacity: 0.45 })}/>`);
  out += ringSlab(ctx, { cu, cv, y, t: 4, ro, ri, material: "paperwhite" });
  return out;
}

/** X-Ray: a cloud with a large round dial in front, three rising bars on the dial. */
function xRayProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 18, 0.95) });
  const cu = c.x + 1, cv = 17, y = c.y - 4, t = 4;
  out += slab(ctx, { y, t, material: "paperwhite", smooth: true, pts: arcPts(cu, cv, 16, 0, 360, 36) });
  out += ringSlab(ctx, { cu, cv, y: y + t, t: 1, ro: 13.5, ri: 12, material: M, n: 36 });
  for (const [u, h] of [[-6, 6], [0, 11], [6, 16]]) {
    out += roundedBox(ctx, { x: cu + u - 2.2, y: y + t, z: cv - 8, w: 4.4, d: 3, h, r: 0.6, material: M });
  }
  return out;
}

/** Managed Grafana: the broken pentagon frame of the icon facing the viewer, a bar chart inside. */
function grafanaProp(ctx, c) {
  // Outline in icon units (x right, y down, 56 wide), mapped onto the screen plane.
  const icon = [[54, 46.2], [18.4, 53.9], [2.1, 31.8], [12.7, 2.1], [35, 3.9], [36, 21], [54, 20.1]];
  const s = 0.9, k = Math.SQRT1_2, UV = ([px, py]) => [(px - 28) * s * 1.05, (56 - py) * s];
  const su = 1 / (Math.SQRT2 * Math.cos(Math.PI / 6)); // one unit across = one unit up on screen
  const W = (u, v, d) => [c.x + (u * su + d - 3) * k, c.y + (d - 3 - u * su) * k, v];
  const outer = icon.map(UV);
  const inner = icon.map(([px, py]) => UV([28 + (px - 28) * 0.78 + 1, 28 + (py - 28) * 0.78]));
  let out = `<path d="${polyPath(inner.map(([u, v]) => ctx.P(...W(u, v, 0.5))))}" ${ctx.paint({ fill: "paperwhite-left", stroke: "ink" })}/>`;
  for (const [px, h] of [[17, 10], [24, 17], [31, 24], [38, 12]]) {
    const [u, v] = UV([px, 44]);
    out += planeBox(ctx, W, [u - 2.4, u + 2.4], [v, v + h], [0.5, 3.5], M);
  }
  out += frameSlab(ctx, { W, t: 6, material: M, outer, inner });
  return out;
}

/** Managed Service for Prometheus: a funnel with a four-node line graph above it. */
function prometheusProp(ctx, c) {
  let out = frustum(ctx, { cx: c.x, cy: c.y, z0: 0, z1: 20, r0: 6, r1: 14, material: M });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 20, r: 16, h: 3.5, material: M });
  out += onFace(ctx, "top", c.x, c.y, 23.5, `<circle r="12" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>`);
  // The graph lies in the screen plane (along x = -y), so it reads flat like the icon.
  const k = Math.SQRT1_2, P = (u, z) => [c.x + u * k, c.y - u * k, z];
  const nodes = [P(-17, 35), P(-6, 31), P(4, 44), P(16, 37)];
  for (let i = 1; i < nodes.length; i++) out += rod(ctx, nodes[i - 1], nodes[i], { material: M, w: 4 });
  for (const p of nodes) out += ball(ctx, p, 4.4, "paperwhite");
  return out;
}

/** DevOps Guru: a gear with two turning arrows and a check mark on its face. */
function devOpsGuruProp(ctx, c) {
  const cu = c.x, cv = 25, y = c.y - 4, t = 6;
  let out = gear(ctx, { cx: cu, y, cz: cv, r: 23, t, teeth: 10, material: M });
  const yy = y + t;
  out += ringSlab(ctx, { cu, cv, y: yy, t: 2.5, ro: 15, ri: 11.5, a0: 30, a1: 150, material: "paperwhite", n: 14 });
  out += ringSlab(ctx, { cu, cv, y: yy, t: 2.5, ro: 15, ri: 11.5, a0: 210, a1: 330, material: "paperwhite", n: 14 });
  out += slab(ctx, { y: yy, t: 2.5, material: "paperwhite", pts: arcHead(cu, cv, 13.25, 150, 1, 6, 4.5) });
  out += slab(ctx, { y: yy, t: 2.5, material: "paperwhite", pts: arcHead(cu, cv, 13.25, 330, 1, 6, 4.5) });
  out += slab(ctx, { y: yy, t: 2.5, material: "paperwhite", pts: checkPts(cu - 0.5, cv - 1, 0.95) });
  return out;
}

/** Fault Injection Service: a cloud with a large test tube in front, a bubble and a cross. */
function fisProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x + 3, 13, 0.92) });
  const h = 0.9, w = 2.8, X = (u, v, r) => [[u - r, v - r + w], [u - r + w, v - r], [u, v - w * h], [u + r - w, v - r], [u + r, v - r + w], [u + w * h, v], [u + r, v + r - w], [u + r - w, v + r], [u, v + w * h], [u - r + w, v + r], [u - r, v + r - w], [u - w * h, v]];
  out += slab(ctx, { y: c.y - 4, t: 2.5, material: "paperwhite", pts: X(c.x + 13, 28, 6) });
  const tx = c.x - 10, ty = c.y + 8;
  out += cylinder(ctx, { cx: tx, cy: ty, z: 0, r: 5.5, h: 13, material: M });
  out += cylinder(ctx, { cx: tx, cy: ty, z: 13, r: 5.5, h: 15, material: "paperwhite" });
  out += cylinder(ctx, { cx: tx, cy: ty, z: 28, r: 7, h: 2.5, material: "paperwhite" });
  out += ball(ctx, [tx + 1, ty, 38], 3.6, "paperwhite");
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconCloudWatch = svc("cloudwatch", "Amazon CloudWatch", "Giám sát tài nguyên", "Amazon-CloudWatch", cloudWatchProp, 46);
export const awsIconXRay = svc("x-ray", "AWS X-Ray", "Distributed tracing", "AWS-X-Ray", xRayProp, 50);
export const awsIconManagedGrafana = svc("managed-grafana", "Amazon Managed Grafana", "Dashboard giám sát", "Amazon-Managed-Grafana", grafanaProp, 49);
export const awsIconManagedPrometheus = svc("managed-prometheus", "Amazon Managed Service for Prometheus", "Prometheus được quản lý", "Amazon-Managed-Service-for-Prometheus", prometheusProp, 50);
export const awsIconDevOpsGuru = svc("devops-guru", "Amazon DevOps Guru", "Phát hiện bất thường vận hành", "Amazon-DevOps-Guru", devOpsGuruProp, 48);
export const awsIconFaultInjectionService = svc("fault-injection-service", "AWS Fault Injection Service", "Chaos engineering", "AWS-Fault-Injection-Service", fisProp, 44);

/** Group 13 in the icon set, catalog order. */
export const ICON_MONITORING_SERVICES = Object.freeze([
  awsIconCloudWatch, awsIconXRay, awsIconManagedGrafana, awsIconManagedPrometheus, awsIconDevOpsGuru, awsIconFaultInjectionService,
]);
