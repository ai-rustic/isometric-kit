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

/** An upright band along a polyline in the x–z plane. */
const ribbon = (ctx, pts, { y, t = 5, w = 4, material = M }) => slab(ctx, { y, t, material, smooth: true, pts: bandPts(pts, w) });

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
 * The queue core shared by SQS and MQ, in the x–z plane: a big pinched
 * square, an arrow in from the left node and an arrow out to the right node.
 * The nodes sit on the ring, `R` from the centre.
 */
function queueCore(ctx, c, { y, t, cv, R }) {
  let out = slab(ctx, { y: y - 1.5, t: t + 3, material: "paperwhite", smooth: true, pts: pinchPts(c.x, cv, 9.5, 2.4) });
  for (const u of [-R, R]) out += ball(ctx, [c.x + u, y + t / 2, cv], 5, "paperwhite");
  // Arrows flush with the square's front so they stay in view.
  for (const [a, b] of [[-R + 4, -7], [8, R - 4]]) {
    out += slab(ctx, { y: y + t - 2.5, t: 4, material: M, pts: arrowPts([c.x + a, cv], [c.x + b, cv], 4, 10, 6) });
  }
  return out;
}

/* ---------- props ---------- */

/** SQS: a ring broken at both sides, the pinched queue square in it, arrows passing through. */
function sqsProp(ctx, c) {
  const t = 6, y = c.y - t / 2, cv = 27, R = 23;
  let out = "";
  for (const [a0, a1] of [[16, 164], [196, 344]]) out += slab(ctx, { y, t, material: M, smooth: true, pts: arcBand(c.x, cv, R + 2.2, R - 2.2, a0, a1) });
  out += queueCore(ctx, c, { y, t, cv, R });
  return out;
}

/** SNS: an open ring with a funnel in it, a bracket fanning out to three nodes. */
function snsProp(ctx, c) {
  const t = 6, y = c.y - t / 2, cu = c.x - 4, cv = 28, R = 19.5, P = (u, v) => [c.x + u, y + t / 2, v];
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: arcBand(cu, cv, R + 2.2, R - 2.2, 40, 320) });
  // Stem from the funnel through the ring's gap to a bracket, three branches to nodes.
  out += ribbon(ctx, [[cu + 3, cv], [c.x + 13, cv]], { y: y + 1, t: 4, w: 3.6 });
  out += ribbon(ctx, [[c.x + 13, 13], [c.x + 13, 43]], { y: y + 1, t: 4, w: 3.6 });
  for (const v of [43, 28, 13]) out += ribbon(ctx, [[c.x + 13, v], [c.x + 19, v]], { y: y + 1, t: 4, w: 3.6 });
  out += slab(ctx, { y: y - 1, t: t + 2, material: "paperwhite", pts: [[-10, 37], [10, 37], [2.6, 26], [2.6, 17], [-2.6, 17], [-2.6, 26]].map(([u, v]) => [cu + u, v]) });
  out += onFace(ctx, "left", cu, y + t + 1, 37, `<ellipse rx="9.6" ry="2" ${ctx.paint({ fill: "paperwhite-right", stroke: "ink", sw: 0.8 })}/>`);
  out += ball(ctx, P(-4 - R, cv), 4.8, "paperwhite");
  for (const v of [43, 28, 13]) out += ball(ctx, P(22, v), 4.8, M);
  return out;
}

/** EventBridge: a hexagonal block with four nodes on bent links, like a pinwheel. */
function eventBridgeProp(ctx, c) {
  const r = 14, hex = arcPts(c.x, c.y, r, 0, 360, 6).slice(0, -1), H = 13;
  const link = (pts, m) => {
    const W = pts.map(([u, v]) => [c.x + u, c.y + v]);
    const end = W[W.length - 1];
    return plate(ctx, { z: 0, h: 3, material: "stone", pts: bandPts(W, 4) }) + ball(ctx, [end[0], end[1], 6.5], 6.5, m);
  };
  const arms = {
    a: [[14, 0], [21, 0], [24, -10]],
    b: [[-7, 12.1], [-7, 19], [-15, 23]],
    cc: [[-14, 0], [-21, 0], [-24, 10]],
    d: [[7, -12.1], [7, -19], [15, -23]],
  };
  let out = link(arms.cc, M) + link(arms.d, "paperwhite");
  out += plate(ctx, { z: 0, h: H, material: M, pts: hex });
  out += onFace(ctx, "top", c.x, c.y, H, `<path d="${"M" + arcPts(0, 0, 8, 0, 360, 6).map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L")}Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>`);
  out += link(arms.b, M) + link(arms.a, "paperwhite");
  return out;
}

/** Step Functions: a flowchart, a node branching to two stacked steps and one side step, then joining. */
function stepFunctionsProp(ctx, c) {
  const I = iconMap(c, 0.95, 70, 40), t = 6, y = c.y - t / 2, P = (ix, iy) => { const [u, v] = I(ix, iy); return [u, y + t / 2, v]; };
  const lines = [
    [P(40, 17), P(40, 26)], [P(27, 26), P(55, 26)], [P(27, 26), P(27, 32)], [P(55, 26), P(55, 36)],
    [P(27, 49), P(27, 54)], [P(55, 45), P(55, 54)], [P(27, 54), P(55, 54)], [P(40, 54), P(40, 63)],
  ];
  let out = "";
  for (const [a, b] of lines) out += rod(ctx, a, b, { material: "stone", w: 3 });
  const box = (ix0, iy0, ix1, iy1) => {
    const [x0, z1] = I(ix0, iy0), [x1, z0] = I(ix1, iy1);
    return roundedBox(ctx, { x: x0, y: y - 1, z: z0, w: x1 - x0, d: t + 2, h: z1 - z0, r: 1.5, material: M });
  };
  out += box(13, 31, 35, 39) + box(13, 41.5, 35, 49.5) + box(44, 35.5, 67, 45.5);
  out += ball(ctx, P(40, 15), 5.6, "paperwhite") + ball(ctx, P(40, 64), 5.6, "paperwhite");
  return out;
}

/** MQ: the SQS shape with its ring broken by four more nodes. */
function mqProp(ctx, c) {
  const t = 6, y = c.y - t / 2, cv = 27, R = 23;
  let out = "";
  const nodes = [55, 125, 235, 305];
  for (const [a0, a1] of [[11, 44], [66, 114], [136, 169], [191, 224], [246, 294], [316, 349]]) {
    out += slab(ctx, { y, t, material: M, smooth: true, pts: arcBand(c.x, cv, R + 2.2, R - 2.2, a0, a1) });
  }
  for (const a of nodes) {
    const r = (a * Math.PI) / 180;
    out += ball(ctx, [c.x + R * Math.cos(r), y + t / 2, cv + R * Math.sin(r)], 4.8, M);
  }
  out += queueCore(ctx, c, { y, t, cv, R });
  return out;
}

/** AppFlow: a broken hexagon outline with two arrows crossing out of it. */
function appFlowProp(ctx, c) {
  const t = 6, y = c.y - t / 2, cv = 26, R = 24;
  const V = (k) => [c.x + R * Math.cos((k * Math.PI) / 3), cv + R * 0.92 * Math.sin((k * Math.PI) / 3)];
  const mix = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
  let out = ribbon(ctx, [mix(V(1), V(2), 0.6), V(2), V(3), V(4), mix(V(4), V(5), 0.3)], { y, t, w: 4.6 });
  out += ribbon(ctx, [mix(V(4), V(5), 0.65), V(5), V(0), V(1), mix(V(1), V(2), 0.25)], { y, t, w: 4.6 });
  const d = [Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)];
  const arrow = (from, to, dir) => ribbon(ctx, [from, to], { y: y + 1, t: t - 2, w: 4.2, material: "paperwhite" }) +
    slab(ctx, { y: y + 1, t: t - 2, material: "paperwhite", pts: headPts([to[0] + dir[0] * 7, to[1] + dir[1] * 7], dir, 9, 13) });
  const L = 34, t1 = [c.x + 3, 48], t2 = [c.x - 2, 4];
  out += arrow([t1[0] - d[0] * L, t1[1] - d[1] * L], [t1[0] - d[0] * 6, t1[1] - d[1] * 6], d);
  out += arrow([t2[0] + d[0] * L, t2[1] + d[1] * L], [t2[0] + d[0] * 6, t2[1] + d[1] * 6], [-d[0], -d[1]]);
  return out;
}

/** MWAA: a square, a triangle and a circle wired to a bracket that holds three discs. */
function mwaaProp(ctx, c) {
  const xl = c.x - 17;
  let out = roundedBox(ctx, { x: xl - 7.5, y: c.y - 26, z: 0, w: 15, d: 15, h: 15, r: 1.5, material: M });
  out += slab(ctx, { y: c.y - 4.5, t: 9, material: M, pts: [[xl - 8, 0], [xl - 8, 20], [xl + 9, 10]] });
  out += rod(ctx, [xl + 9, c.y, 10], [c.x + 2, c.y, 10], { material: "stone", w: 3 });
  out += cylinder(ctx, { cx: xl, cy: c.y + 19, z: 0, r: 7.5, h: 12, material: M });
  // The bracket: a long wall with two short arms toward +x.
  const bx = c.x + 2;
  out += roundedBox(ctx, { x: bx, y: c.y - 27, z: 0, w: 12, d: 3.5, h: 16, r: 1.2, material: "paperwhite" });
  out += roundedBox(ctx, { x: bx, y: c.y - 27, z: 0, w: 3.5, d: 54, h: 16, r: 1.2, material: "paperwhite" });
  for (const v of [-16, 0, 16]) out += cylinder(ctx, { cx: c.x + 17, cy: c.y + v, z: 0, r: 7, h: 11, material: M });
  out += roundedBox(ctx, { x: bx, y: c.y + 23.5, z: 0, w: 12, d: 3.5, h: 16, r: 1.2, material: "paperwhite" });
  return out;
}

/** B2B Data Interchange: a document with a folded corner and two swapping arrows. */
function b2bProp(ctx, c) {
  const y = c.y - 6, t = 6, P = (u, v) => [c.x + u, v];
  let out = slab(ctx, { y, t, material: "paperwhite", pts: [P(-20, 0), P(20, 0), P(20, 42), P(10, 52), P(-20, 52)] });
  out += slab(ctx, { y: y + t, t: 1.5, material: "metal", pts: [P(10, 52), P(10, 42), P(20, 42)] });
  const yf = y + t, curve = (cu, cv, a0, a1) => arcPts(cu, cv, 8, a0, a1, 8);
  // Up from the lower left, round to the right; down from the upper right, round to the left.
  out += ribbon(ctx, [P(-13, 5), ...curve(c.x - 5, 26, 180, 90), P(2, 34)], { y: yf, t: 3, w: 4.4 });
  out += slab(ctx, { y: yf, t: 3, material: M, pts: headPts(P(12, 34), [1, 0], 10, 12) });
  out += ribbon(ctx, [P(13, 47), ...curve(c.x + 5, 26, 0, -90), P(-2, 18)], { y: yf, t: 3, w: 4.4 });
  out += slab(ctx, { y: yf, t: 3, material: M, pts: headPts(P(-12, 18), [-1, 0], 10, 12) });
  return out;
}

/** AppSync: two arrows circling a triangle of three linked nodes. */
function appSyncProp(ctx, c) {
  const t = 6, y = c.y - t / 2, cv = 27, R = 22, P = (u, v) => [c.x + u, y + t / 2, v];
  const tan = (a, s) => [-Math.sin((a * Math.PI) / 180) * s, Math.cos((a * Math.PI) / 180) * s];
  const on = (a) => [c.x + R * Math.cos((a * Math.PI) / 180), cv + R * Math.sin((a * Math.PI) / 180)];
  let out = "";
  for (const [a0, a1] of [[100, 232], [280, 412]]) {
    out += slab(ctx, { y, t, material: M, smooth: true, pts: arcBand(c.x, cv, R + 2.4, R - 2.4, a0, a1) });
    const tip = on(a1 + 10), d = tan(a1 + 10, 1);
    out += slab(ctx, { y, t, material: M, pts: headPts([tip[0] + d[0] * 5, tip[1] + d[1] * 5], d, 11, 14) });
  }
  const A = P(0, 38), B = P(-10, 19), C = P(10, 19);
  for (const [a, b] of [[A, B], [B, C], [C, A]]) out += rod(ctx, a, b, { material: M, w: 3.2 });
  for (const p of [A, B, C]) out += ball(ctx, p, 5.2, "paperwhite");
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconSqs = svc("sqs", "Amazon SQS", "Message queue", "Amazon-Simple-Queue-Service", sqsProp, 52);
export const awsIconSns = svc("sns", "Amazon SNS", "Publish/subscribe messaging", "Amazon-Simple-Notification-Service", snsProp, 50);
export const awsIconEventBridge = svc("eventbridge", "Amazon EventBridge", "Event bus", "Amazon-EventBridge", eventBridgeProp, 13);
export const awsIconStepFunctions = svc("step-functions", "AWS Step Functions", "Điều phối workflow", "AWS-Step-Functions", stepFunctionsProp, 58);
export const awsIconMq = svc("mq", "Amazon MQ", "Message broker", "Amazon-MQ", mqProp, 52);
export const awsIconAppFlow = svc("appflow", "Amazon AppFlow", "Tích hợp SaaS và AWS", "Amazon-AppFlow", appFlowProp, 54);
export const awsIconMwaa = svc("mwaa", "Amazon MWAA", "Apache Airflow được quản lý", "Amazon-Managed-Workflows-for-Apache-Airflow", mwaaProp, 20);
export const awsIconB2bDataInterchange = svc("b2b-data-interchange", "AWS B2B Data Interchange", "Trao đổi dữ liệu EDI", "AWS-B2B-Data-Interchange", b2bProp, 53);
export const awsIconAppSync = svc("appsync", "AWS AppSync", "GraphQL và API thời gian thực", "AWS-AppSync", appSyncProp, 53);

/** Group 9 in the icon set, catalog order. */
export const ICON_INTEGRATION_SERVICES = Object.freeze([
  awsIconSqs, awsIconSns, awsIconEventBridge, awsIconStepFunctions, awsIconMq, awsIconAppFlow,
  awsIconMwaa, awsIconB2bDataInterchange, awsIconAppSync,
]);
