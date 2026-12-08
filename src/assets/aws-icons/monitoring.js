/**
 * Icon set · Group 13 · Monitoring – Giám sát và quan sát hệ thống (6 items
 * with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, rod, ball, gear, cloudPts, arcPts } from "./parts.js";
import { polyhedron } from "../../core/shapes.js";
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

/* ---------- props ---------- */

/** CloudWatch: a cloud with a magnifying glass in front of its lower right. */
function cloudWatchProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 4, 14, 0.9) });
  const cu = c.x + 9, cv = 15, y = c.y - 2, ro = 10, ri = 7;
  const a = (-45 * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  out += rod(ctx, [cu + ro * ca, y + 2, cv + ro * sa], [cu + (ro + 11) * ca, y + 2, cv + (ro + 11) * sa], { material: "paperwhite", w: 5 });
  out += onFace(ctx, "left", cu, y + 2, cv, `<circle r="${ri}" ${ctx.paint({ fill: "blue-top", opacity: 0.4 })}/>`);
  out += ringSlab(ctx, { cu, cv, y, t: 4, ro, ri, material: "paperwhite" });
  return out;
}

/** X-Ray: a cloud with a round dial in front, three rising bars on the dial. */
function xRayProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x, 16, 0.95) });
  const cu = c.x + 1, cv = 17, y = c.y - 3, t = 4;
  out += slab(ctx, { y, t, material: "paperwhite", smooth: true, pts: arcPts(cu, cv, 13, 0, 360, 36) });
  out += onFace(ctx, "left", cu, y + t, cv, `<circle r="10.5" ${ctx.paint({ stroke: M + "-right", sw: 1.2 })}/>`);
  for (const [u, h] of [[-5, 5], [0, 9], [5, 13]]) {
    out += roundedBox(ctx, { x: cu + u - 1.6, y: y + t, z: cv - 7, w: 3.2, d: 3, h, r: 0.6, material: M });
  }
  return out;
}

/** Managed Grafana: the broken pentagon of the icon lying flat, a bar chart standing on it. */
function grafanaProp(ctx, c) {
  // Outline in icon units (x right, y down, centre 28,28), turned so the
  // icon's right runs to screen right and its down runs toward the viewer.
  const icon = [[54, 46.2], [18.4, 53.9], [2.1, 31.8], [12.7, 2.1], [35, 3.9], [36, 21], [54, 20.1]];
  const s = 0.8, toWorld = ([px, py]) => {
    const u = (px - 28) * s, w = (py - 28) * s;
    return [c.x + (u + w) / Math.SQRT2, c.y + (w - u) / Math.SQRT2];
  };
  let out = plate(ctx, { z: 0, h: 4, material: M, pts: icon.map(toWorld) });
  // Bars along the icon's base line, back to front in screen order.
  for (const [px, h] of [[15, 11], [22, 17], [29, 27], [36, 11]]) {
    const [x, y] = toWorld([px, 38]);
    out += roundedBox(ctx, { x: x - 2.2, y: y - 2.2, z: 4, w: 4.4, d: 4.4, h, r: 0.8, material: "paperwhite" });
  }
  return out;
}

/** Managed Service for Prometheus: a funnel with a three-link node graph above it. */
function prometheusProp(ctx, c) {
  let out = frustum(ctx, { cx: c.x, cy: c.y, z0: 0, z1: 17, r0: 5, r1: 12, material: M });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: 17, r: 13.5, h: 3, material: M });
  out += onFace(ctx, "top", c.x, c.y, 20, `<circle r="10" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>`);
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  const nodes = [P(-12, 38), P(-3, 31), P(6, 48), P(14, 39)];
  for (let i = 1; i < nodes.length; i++) out += rod(ctx, nodes[i - 1], nodes[i], { material: "stone", w: 2.6 });
  for (const p of nodes) out += ball(ctx, p, 3.8, M);
  return out;
}

/** DevOps Guru: a gear with two turning arrows and a check mark on its face. */
function devOpsGuruProp(ctx, c) {
  const cu = c.x, cv = 24, y = c.y - 4, t = 6;
  let out = gear(ctx, { cx: cu, y, cz: cv, r: 21, t, teeth: 10, material: M });
  const yy = y + t;
  out += ringSlab(ctx, { cu, cv, y: yy, t: 2, ro: 13.5, ri: 11, a0: 25, a1: 155, material: "paperwhite", n: 14 });
  out += ringSlab(ctx, { cu, cv, y: yy, t: 2, ro: 13.5, ri: 11, a0: 205, a1: 335, material: "paperwhite", n: 14 });
  out += slab(ctx, { y: yy, t: 2, material: "paperwhite", pts: arcHead(cu, cv, 12.25, 155, 1) });
  out += slab(ctx, { y: yy, t: 2, material: "paperwhite", pts: arcHead(cu, cv, 12.25, 335, 1) });
  out += slab(ctx, { y: yy, t: 2.5, material: "paperwhite", pts: [[cu - 6, cv + 1], [cu - 3.5, cv + 3.5], [cu - 1, cv + 1], [cu + 5, cv + 7], [cu + 7.5, cv + 4.5], [cu - 1, cv - 4]] });
  return out;
}

/** Fault Injection Service: a cloud with a test tube, a bubble above it and a red cross. */
function fisProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 10, t: 6, material: M, smooth: true, pts: cloudPts(c.x + 3, 13, 0.92) });
  const h = 0.9, w = 2.6, X = (u, v, r) => [[u - r, v - r + w], [u - r + w, v - r], [u, v - w * h], [u + r - w, v - r], [u + r, v - r + w], [u + w * h, v], [u + r, v + r - w], [u + r - w, v + r], [u, v + w * h], [u - r + w, v + r], [u - r, v + r - w], [u - w * h, v]];
  out += slab(ctx, { y: c.y - 3, t: 3, material: "red", pts: X(c.x + 10, 30, 5.5) });
  const tx = c.x - 9, ty = c.y + 6;
  out += cylinder(ctx, { cx: tx, cy: ty, z: 0, r: 4.5, h: 11, material: M });
  out += cylinder(ctx, { cx: tx, cy: ty, z: 11, r: 4.5, h: 13, material: "paperwhite" });
  out += cylinder(ctx, { cx: tx, cy: ty, z: 24, r: 5.8, h: 2.2, material: "paperwhite" });
  out += ball(ctx, [tx + 1, ty, 34], 3.2, "paperwhite");
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconCloudWatch = svc("cloudwatch", "Amazon CloudWatch", "Giám sát tài nguyên", "Amazon-CloudWatch", cloudWatchProp, 45);
export const awsIconXRay = svc("x-ray", "AWS X-Ray", "Distributed tracing", "AWS-X-Ray", xRayProp, 48);
export const awsIconManagedGrafana = svc("managed-grafana", "Amazon Managed Grafana", "Dashboard giám sát", "Amazon-Managed-Grafana", grafanaProp, 31);
export const awsIconManagedPrometheus = svc("managed-prometheus", "Amazon Managed Service for Prometheus", "Prometheus được quản lý", "Amazon-Managed-Service-for-Prometheus", prometheusProp, 52);
export const awsIconDevOpsGuru = svc("devops-guru", "Amazon DevOps Guru", "Phát hiện bất thường vận hành", "Amazon-DevOps-Guru", devOpsGuruProp, 45);
export const awsIconFaultInjectionService = svc("fault-injection-service", "AWS Fault Injection Service", "Chaos engineering", "AWS-Fault-Injection-Service", fisProp, 44);

/** Group 13 in the icon set, catalog order. */
export const ICON_MONITORING_SERVICES = Object.freeze([
  awsIconCloudWatch, awsIconXRay, awsIconManagedGrafana, awsIconManagedPrometheus, awsIconDevOpsGuru, awsIconFaultInjectionService,
]);
