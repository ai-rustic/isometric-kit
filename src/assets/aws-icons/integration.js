/**
 * Icon set · Group 9 · Application Integration – Tích hợp ứng dụng (9 items
 * with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, plate, arrowPts, rod, ball, arcPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "integration";
const M = "aws-integration";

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

/** An upright band along a polyline in the x–z plane. */
const ribbon = (ctx, pts, { y, t = 3, w = 3, material = M }) => slab(ctx, { y, t, material, smooth: true, pts: bandPts(pts, w) });

/** An upright ring arc (angles in degrees) in the x–z plane. */
const arcBand = (cu, cv, R, r, a0, a1) => [...arcPts(cu, cv, R, a0, a1, 24), ...arcPts(cu, cv, r, a1, a0, 24)];

/** A triangle arrow head at `tip`, pointing along the unit direction `d`. */
const headPts = (tip, d, len = 7, wid = 9) => {
  const [tx, tz] = tip, n = [-d[1], d[0]], b = [tx - d[0] * len, tz - d[1] * len];
  return [[b[0] + (n[0] * wid) / 2, b[1] + (n[1] * wid) / 2], tip, [b[0] - (n[0] * wid) / 2, b[1] - (n[1] * wid) / 2]];
};

/** A square whose four sides bow inward: the queue symbol of SQS and MQ. */
function pinchPts(cu, cv, h, k) {
  const C = [[-h, -h], [h, -h], [h, h], [-h, h]], out = [];
  for (let i = 0; i < 4; i++) {
    const a = C[i], b = C[(i + 1) % 4], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const l = Math.hypot(m[0], m[1]), q = [m[0] - (m[0] / l) * k * 2, m[1] - (m[1] / l) * k * 2];
    for (let s = 0; s < 8; s++) {
      const t = s / 8, u = 1 - t;
      out.push([cu + u * u * a[0] + 2 * u * t * q[0] + t * t * b[0], cv + u * u * a[1] + 2 * u * t * q[1] + t * t * b[1]]);
    }
  }
  return out;
}

/**
 * The queue core shared by SQS and MQ: the pinched square, an arrow in from
 * the left node and an arrow out to the right node, in the x–z plane.
 */
function queueCore(ctx, c, y, cv) {
  let out = slab(ctx, { y: y - 1.5, t: 8, material: M, smooth: true, pts: pinchPts(c.x, cv, 8.5, 2.6) });
  for (const [a, b] of [[-19, -10], [10, 19]]) {
    out += slab(ctx, { y: y + 1, t: 2.5, material: "paperwhite", pts: arrowPts([c.x + a, cv], [c.x + b, cv], 3, 8, 5) });
  }
  for (const u of [-24, 24]) out += ball(ctx, [c.x + u, y + 2.5, cv], 5, "paperwhite");
  return out;
}

/* ---------- props ---------- */

/** SQS: a ring around the pinched queue square, arrows passing through it. */
function sqsProp(ctx, c) {
  const y = c.y - 3, cv = 28;
  let out = slab(ctx, { y, t: 5, material: M, smooth: true, pts: [...arcPts(c.x, cv, 24, 180, 540, 48), ...arcPts(c.x, cv, 20, 540, 180, 40)] });
  out += queueCore(ctx, c, y, cv);
  return out;
}

/** SNS: an open ring with a funnel in it, fanning out to three nodes. */
function snsProp(ctx, c) {
  const y = c.y - 3, cu = c.x - 5, cv = 28, P = (u, v) => [c.x + u, y + 2.5, v];
  let out = rod(ctx, P(-24, cv), P(-9, cv), { material: "stone", w: 2.6 });
  out += rod(ctx, P(1, cv), P(12, cv), { material: "stone", w: 2.6 }) + rod(ctx, P(12, 13), P(12, 43), { material: "stone", w: 2.6 });
  for (const v of [43, 28, 13]) out += rod(ctx, P(12, v), P(21, v), { material: "stone", w: 2.6 });
  out += slab(ctx, { y, t: 5, material: M, smooth: true, pts: arcBand(cu, cv, 22, 18.5, 52, 308) });
  out += slab(ctx, { y: y + 0.5, t: 4, material: "paperwhite", pts: [[-8, 36], [8, 36], [2, 27], [2, 19], [-2, 19], [-2, 27]].map(([u, v]) => [cu + u, v]) });
  out += onFace(ctx, "left", cu, y + 4.5, 36, `<ellipse rx="8" ry="1.8" ${ctx.paint({ fill: "paperwhite-right", stroke: "ink", sw: 0.8 })}/>`);
  out += ball(ctx, P(-27, cv), 4.5, M);
  for (const v of [43, 28, 13]) out += ball(ctx, P(23, v), 4.5, M);
  return out;
}

/** EventBridge: a hexagonal block with four nodes on bent links, like a pinwheel. */
function eventBridgeProp(ctx, c) {
  const zr = 4.5, hex = arcPts(c.x, c.y, 12, 0, 360, 6).slice(0, -1);
  const link = (pts) => {
    const W = pts.map(([u, v]) => [c.x + u, c.y + v, zr]);
    let s = "";
    for (let i = 0; i < W.length - 1; i++) s += rod(ctx, W[i], W[i + 1], { material: "stone", w: 3 });
    return s + ball(ctx, W[W.length - 1], 5, i2m(pts));
  };
  const i2m = (pts) => (pts[0][0] > 0 ? "paperwhite" : M);
  const arms = {
    a: [[12, 0], [19, 0], [23, -8]],
    b: [[-6, 10.4], [-6, 18], [-14, 22]],
    cc: [[-12, 0], [-19, 0], [-23, 8]],
    d: [[6, -10.4], [6, -18], [14, -22]],
  };
  let out = link(arms.cc) + link(arms.d);
  out += plate(ctx, { z: 0, h: 12, material: M, pts: hex });
  out += onFace(ctx, "top", c.x, c.y, 12, `<path d="${"M" + arcPts(0, 0, 7, 0, 360, 6).map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L")}Z" ${ctx.paint({ fill: M + "-left", stroke: "ink", sw: 0.8 })}/>`);
  out += link(arms.b) + link(arms.a);
  return out;
}

/** Step Functions: a flowchart, one node branching to stacked steps and back. */
function stepFunctionsProp(ctx, c) {
  const y = c.y - 3, P = (u, v) => [c.x + u, y + 3, v];
  const lines = [
    [P(0, 46), P(0, 41)], [P(-13, 41), P(13, 41)], [P(-13, 41), P(-13, 13)], [P(13, 41), P(13, 13)],
    [P(-13, 13), P(13, 13)], [P(0, 13), P(0, 8)],
  ];
  let out = "";
  for (const [a, b] of lines) out += rod(ctx, a, b, { material: "stone", w: 2.6 });
  const box = (u, v, w, h) => roundedBox(ctx, { x: c.x + u - w / 2, y, z: v - h / 2, w, d: 6, h, r: 1.2, material: M });
  out += box(-13, 32, 18, 6.5) + box(-13, 22, 18, 6.5) + box(13, 27, 17, 9);
  out += ball(ctx, P(0, 49), 4.5, "paperwhite") + ball(ctx, P(0, 5), 4.5, "paperwhite");
  return out;
}

/** MQ: the SQS shape with its ring broken into a dashed loop of nodes. */
function mqProp(ctx, c) {
  const y = c.y - 3, cv = 28;
  let out = "";
  for (const a of [0, 90, 180, 270]) out += slab(ctx, { y, t: 5, material: M, smooth: true, pts: arcBand(c.x, cv, 24, 20, a + 13, a + 77) });
  for (const a of [45, 135, 225, 315]) {
    const r = (a * Math.PI) / 180;
    out += ball(ctx, [c.x + 22 * Math.cos(r), y + 2.5, cv + 22 * Math.sin(r)], 4.2, M);
  }
  out += queueCore(ctx, c, y, cv);
  return out;
}

/** AppFlow: a broken hexagon outline with two arrows crossing out of it. */
function appFlowProp(ctx, c) {
  const y = c.y - 2, cv = 26, R = 23;
  const V = (k) => [c.x + R * Math.cos((k * Math.PI) / 3), cv + R * Math.sin((k * Math.PI) / 3)];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let out = ribbon(ctx, [mix(V(1), V(2), 0.6), V(2), V(3), V(4), mix(V(4), V(5), 0.3)], { y, t: 5, w: 4 });
  out += ribbon(ctx, [mix(V(4), V(5), 0.65), V(5), V(0), V(1), mix(V(1), V(2), 0.25)], { y, t: 5, w: 4 });
  const d = [Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)];
  const arrow = (from, to, dir) => ribbon(ctx, [from, to], { y: y + 1, t: 3, w: 3.6, material: "paperwhite" }) +
    slab(ctx, { y: y + 1, t: 3, material: "paperwhite", pts: headPts([to[0] + dir[0] * 6, to[1] + dir[1] * 6], dir, 8, 11) });
  const L = 34, t1 = [c.x + 2, 48], t2 = [c.x - 1, 4];
  out += arrow([t1[0] - d[0] * L, t1[1] - d[1] * L], [t1[0] - d[0] * 6, t1[1] - d[1] * 6], d);
  out += arrow([t2[0] + d[0] * L, t2[1] + d[1] * L], [t2[0] + d[0] * 6, t2[1] + d[1] * 6], [-d[0], -d[1]]);
  return out;
}

/** MWAA: a square, a triangle and a circle wired to a bar, three discs behind the bar. */
function mwaaProp(ctx, c) {
  const xl = c.x - 18;
  let out = roundedBox(ctx, { x: xl - 6, y: c.y - 24, z: 0, w: 12, d: 12, h: 12, r: 1.5, material: M });
  out += slab(ctx, { y: c.y - 4, t: 8, material: M, pts: [[xl - 7, 0], [xl - 7, 18], [xl + 8, 9]] });
  out += rod(ctx, [xl + 8, c.y, 9], [c.x + 1, c.y, 9], { material: "stone", w: 2.6 });
  out += cylinder(ctx, { cx: xl, cy: c.y + 18, z: 0, r: 6.5, h: 10, material: M });
  out += roundedBox(ctx, { x: c.x + 1, y: c.y - 25, z: 0, w: 3.5, d: 50, h: 15, r: 1.2, material: "paperwhite" });
  for (const v of [-17, 0, 17]) {
    out += rod(ctx, [c.x + 5, c.y + v, 6], [c.x + 12, c.y + v, 6], { material: "stone", w: 2.4 });
    out += cylinder(ctx, { cx: c.x + 17, cy: c.y + v, z: 0, r: 6.5, h: 9, material: M });
  }
  return out;
}

/** B2B Data Interchange: a document with a folded corner and two swapping arrows. */
function b2bProp(ctx, c) {
  const y = c.y - 6, t = 4, P = (u, v) => [c.x + u, v];
  let out = slab(ctx, { y, t, material: "paperwhite", pts: [P(-19, 0), P(19, 0), P(19, 41), P(10, 50), P(-19, 50)] });
  out += slab(ctx, { y: y + t, t: 1.2, material: "metal", pts: [P(10, 50), P(10, 41), P(19, 41)] });
  const yf = y + t, curve = (cu, cv, a0, a1) => arcPts(cu, cv, 8, a0, a1, 8);
  // Up from the lower left, round to the right; down from the upper right, round to the left.
  out += ribbon(ctx, [P(-12, 5), ...curve(c.x - 4, 25, 180, 90), P(3, 33)], { y: yf, t: 3, w: 3.6 });
  out += slab(ctx, { y: yf, t: 3, material: M, pts: headPts(P(11, 33), [1, 0], 8, 10) });
  out += ribbon(ctx, [P(12, 45), ...curve(c.x + 4, 25, 0, -90), P(-3, 17)], { y: yf, t: 3, w: 3.6 });
  out += slab(ctx, { y: yf, t: 3, material: M, pts: headPts(P(-11, 17), [-1, 0], 8, 10) });
  return out;
}

/** AppSync: two arrows circling a triangle of three linked nodes. */
function appSyncProp(ctx, c) {
  const y = c.y - 3, cv = 27, R = 22, P = (u, v) => [c.x + u, y + 2.5, v];
  const tan = (a, s) => [-Math.sin((a * Math.PI) / 180) * s, Math.cos((a * Math.PI) / 180) * s];
  const on = (a) => [c.x + R * Math.cos((a * Math.PI) / 180), cv + R * Math.sin((a * Math.PI) / 180)];
  let out = "";
  const A = P(0, 36), B = P(-8, 21), C = P(8, 21);
  for (const [a, b] of [[A, B], [B, C], [C, A]]) out += rod(ctx, a, b, { material: "stone", w: 2.6 });
  for (const p of [A, B, C]) out += ball(ctx, p, 4.2, M);
  for (const [a0, a1] of [[100, 238], [280, 418]]) {
    out += slab(ctx, { y, t: 5, material: M, smooth: true, pts: arcBand(c.x, cv, R + 2, R - 2, a0, a1) });
    const tip = on(a1 + 10), d = tan(a1 + 10, 1);
    out += slab(ctx, { y, t: 5, material: M, pts: headPts([tip[0] + d[0] * 4, tip[1] + d[1] * 4], d, 9, 12) });
  }
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconSqs = svc("sqs", "Amazon SQS", "Message queue", "Amazon-Simple-Queue-Service", sqsProp, 52);
export const awsIconSns = svc("sns", "Amazon SNS", "Publish/subscribe messaging", "Amazon-Simple-Notification-Service", snsProp, 50);
export const awsIconEventBridge = svc("eventbridge", "Amazon EventBridge", "Event bus", "Amazon-EventBridge", eventBridgeProp, 12);
export const awsIconStepFunctions = svc("step-functions", "AWS Step Functions", "Điều phối workflow", "AWS-Step-Functions", stepFunctionsProp, 54);
export const awsIconMq = svc("mq", "Amazon MQ", "Message broker", "Amazon-MQ", mqProp, 52);
export const awsIconAppFlow = svc("appflow", "Amazon AppFlow", "Tích hợp SaaS và AWS", "Amazon-AppFlow", appFlowProp, 48);
export const awsIconMwaa = svc("mwaa", "Amazon MWAA", "Apache Airflow được quản lý", "Amazon-Managed-Workflows-for-Apache-Airflow", mwaaProp, 24);
export const awsIconB2bDataInterchange = svc("b2b-data-interchange", "AWS B2B Data Interchange", "Trao đổi dữ liệu EDI", "AWS-B2B-Data-Interchange", b2bProp, 50);
export const awsIconAppSync = svc("appsync", "AWS AppSync", "GraphQL và API thời gian thực", "AWS-AppSync", appSyncProp, 50);

/** Group 9 in the icon set, catalog order. */
export const ICON_INTEGRATION_SERVICES = Object.freeze([
  awsIconSqs, awsIconSns, awsIconEventBridge, awsIconStepFunctions, awsIconMq, awsIconAppFlow,
  awsIconMwaa, awsIconB2bDataInterchange, awsIconAppSync,
]);
