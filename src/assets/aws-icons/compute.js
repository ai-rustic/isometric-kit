/**
 * Icon set · Group 1 · Compute – Điện toán đám mây (15 items with their own
 * icon, COMP-940).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, onFace, slab, plate, arrowPts, rod, ball, gear, cloudPts, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "compute";
const M = "aws-compute";

/* ---------- local helpers ---------- */

/** Rectangle outline in the x–z plane ([u, z] pairs). */
const rect = (u, z, w, h) => [[u, z], [u + w, z], [u + w, z + h], [u, z + h]];

/** An upright flat shape in the x–z plane. */
const up = (ctx, y, t, material, pts, smooth) => slab(ctx, { y, t, material, pts, smooth });

/**
 * A processor chip standing upright in the x–z plane, facing the viewer:
 * pins on all four edges, a paperwhite die on the front.
 */
function upChip(ctx, { cu, y, z0, s, t = 5, material = M, n = 4 }) {
  const u0 = cu - s / 2, pl = 3.6, pw = 2.6, step = (s - 9) / (n - 1), py = y + 1, pt = t - 2;
  const at = (i) => 4.5 + i * step - pw / 2;
  let out = "";
  for (let i = 0; i < n; i++) {
    out += up(ctx, py, pt, "metal", rect(u0 + at(i), z0 - pl, pw, pl));
    out += up(ctx, py, pt, "metal", rect(u0 - pl, z0 + at(i), pl, pw));
  }
  out += up(ctx, y, t, material, rect(u0, z0, s, s));
  for (let i = 0; i < n; i++) {
    out += up(ctx, py, pt, "metal", rect(u0 + at(i), z0 + s, pw, pl));
    out += up(ctx, py, pt, "metal", rect(u0 + s, z0 + at(i), pl, pw));
  }
  const d = s * 0.52;
  out += up(ctx, y + t, 1.6, "paperwhite", rect(cu - d / 2, z0 + (s - d) / 2, d, d));
  return out;
}

/**
 * The four scaling arrows of the Auto Scaling icons, standing upright around
 * a centre at height cz: the side arrows point in, the top and bottom arrows
 * point out. Returns `[back, front]` (the lower and left arrows are drawn
 * before the centre piece, the others after it).
 */
function upScaling(ctx, { cu, cz, y, near = 14, far = 28, material = M }) {
  const A = (a, b) => up(ctx, y, 4.5, material, arrowPts(a, b, 5, 13, 8.5));
  return [
    A([cu, cz - near], [cu, cz - far]) + A([cu - far, cz], [cu - near, cz]),
    A([cu + far, cz], [cu + near, cz]) + A([cu, cz + near], [cu, cz + far]),
  ];
}

/* ---------- props ---------- */

/** EC2: a chip standing in front of a square outline offset up and to the right. */
function ec2Prop(ctx, c) {
  const u = c.x - 5, y = c.y - 9, b = 4.5, s = 30, z = 23;
  // The back square: an outline made of four bars.
  let out = up(ctx, y, 4, M, rect(u, z, s, b));
  out += up(ctx, y, 4, M, rect(u, z + b, b, s - 2 * b));
  out += up(ctx, y, 4, M, rect(u + s - b, z + b, b, s - 2 * b));
  out += up(ctx, y, 4, M, rect(u, z + s - b, s, b));
  out += upChip(ctx, { cu: c.x - 10, y: c.y - 1, z0: 4, s: 30 });
  return out;
}

/** EC2 Auto Scaling: an upright chip, arrows in from the sides, out at the top and bottom. */
function ec2AutoScalingProp(ctx, c) {
  const cz = 28;
  const [back, front] = upScaling(ctx, { cu: c.x, cz, y: c.y - 2 });
  return back + upChip(ctx, { cu: c.x, y: c.y - 3, z0: cz - 11, s: 22, t: 5, n: 3 }) + front;
}

/** Image Builder: a gear behind a panel that carries the bracket mark. */
function imageBuilderProp(ctx, c) {
  let out = gear(ctx, { cx: c.x + 6, y: c.y - 8, cz: 24, r: 23, t: 6, teeth: 9, material: M });
  const x = c.x - 26, y = c.y - 1, w = 27, d = 5, h = 48;
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, h,
    `<path d="M${w - 3} 8A16 16 0 0 0 ${w - 3} 40" ${ctx.paint({ stroke: "ink", sw: 5.4 })}/>` +
    `<path d="M${w - 3} 8A16 16 0 0 0 ${w - 3} 40" ${ctx.paint({ stroke: M + "-top", sw: 3.4 })}/>` +
    `<path d="M${w - 8} 16L${w - 16} 24L${w - 8} 32" ${ctx.paint({ stroke: "ink", sw: 3.4 })}/>`);
  return out;
}

/** Lightsail: an upright disc with a crescent sail and two sparkles on its face, a dashed path in. */
function lightsailProp(ctx, c) {
  const cu = c.x + 4, cz = 26, R0 = 24, y = c.y - 3, t = 5;
  let out = up(ctx, y, t, M, arcPts(cu, cz, R0, 0, 360, 48).slice(0, -1), true);
  // The crescent sail, bulging to the right: a circle minus a circle shifted left.
  const R = 17, d = 8, r = 15, u0 = cu + 1;
  const ix = (R * R - r * r + d * d) / (2 * d), iz = Math.sqrt(R * R - ix * ix);
  const ao = (Math.atan2(iz, ix) * 180) / Math.PI, ai = (Math.atan2(iz, ix + d) * 180) / Math.PI;
  out += up(ctx, y + t, 1.8, "paperwhite", [...arcPts(u0, cz, R, -ao, ao, 18), ...arcPts(u0 - d, cz, r, ai, -ai, 14).slice(1, -1)], true);
  // Dashes coming in from the left, across the rim.
  for (const u of [-30, -22, -14]) out += up(ctx, y + t, 1.8, "paperwhite", rect(c.x + u, cz - 1.8, 5, 3.6));
  const star = (u, v, r) => [[u, v + r], [u + r * 0.3, v + r * 0.3], [u + r, v], [u + r * 0.3, v - r * 0.3], [u, v - r], [u - r * 0.3, v - r * 0.3], [u - r, v], [u - r * 0.3, v + r * 0.3]];
  out += up(ctx, y + t, 1.8, "paperwhite", star(cu - 5, cz + 10, 6));
  out += up(ctx, y + t, 1.8, "paperwhite", star(cu - 4, cz - 10, 5.5));
  return out;
}

/** Lambda: the lambda letter, thick and standing. */
function lambdaProp(ctx, c) {
  const pts = [[-15, 48], [0, 48], [16, 4], [22, 4], [22, 0], [9, 0], [1, 22], [-9, 0], [-19, 0], [-3, 34], [-6, 42], [-15, 42]];
  return slab(ctx, { y: c.y - 4, t: 8, material: M, pts: pts.map(([u, v]) => [c.x + u - 1.5, v]) });
}

/** Batch: one node, a bar with three nodes on it, three nodes below; balls and rods standing upright. */
function batchProp(ctx, c) {
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  const xs = [-22, 0, 22];
  let out = rod(ctx, P(0, 48), P(0, 30), { material: "stone", w: 4 });
  out += rod(ctx, P(-22, 30), P(22, 30), { material: "stone", w: 4 });
  for (const u of xs) out += rod(ctx, P(u, 30), P(u, 9), { material: "stone", w: 4 });
  for (const u of xs) out += ball(ctx, P(u, 30), 5, "paperwhite");
  out += ball(ctx, P(0, 48), 7, M);
  for (const u of xs) out += ball(ctx, P(u, 7), 6.5, M);
  return out;
}

/** Elastic Beanstalk: a cloud with a paperwhite sprout (stem and two round leaves) in front. */
function beanstalkProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 8, t: 7, material: M, smooth: true, pts: cloudPts(c.x + 1, 12, 1.08) });
  const y = c.y + 2, P = (u, z) => [c.x + u, y, z];
  out += rod(ctx, P(-1, 0), P(-1, 30), { material: "paperwhite", w: 4 });
  out += rod(ctx, P(-1, 30), P(-9, 37), { material: "paperwhite", w: 3.6 });
  out += rod(ctx, P(-1, 20), P(8, 27), { material: "paperwhite", w: 3.6 });
  out += ball(ctx, P(-1, 31), 3.4, "paperwhite");
  out += ball(ctx, P(-10, 38), 4.6, "paperwhite") + ball(ctx, P(9, 28), 4.6, "paperwhite");
  return out;
}

/**
 * App Runner: a 2 × 2 grid standing upright. Two cells are solid squares;
 * the other two are thin paperwhite tiles with an arrow leaving each through
 * its outer corner (one up and to the right, one down and to the left).
 */
function appRunnerProp(ctx, c) {
  const y = c.y - 2, t = 6, s = 21, g = 3.5, u0 = c.x - 22, z0 = 5;
  const U = (i) => u0 + i * (s + g), Z = (j) => z0 + j * (s + g);
  let out = up(ctx, y + 2, 2.5, "paperwhite", rect(U(0), Z(0), s, s));
  out += up(ctx, y, t, M, rect(U(1), Z(0), s, s));
  out += up(ctx, y, t, M, rect(U(0), Z(1), s, s));
  out += up(ctx, y + 2, 2.5, "paperwhite", rect(U(1), Z(1), s, s));
  // The two arrows, standing just in front of the tiles.
  out += up(ctx, y + 4.5, 4, M, arrowPts([U(1) + 5, Z(1) + 5], [U(1) + 27, Z(1) + 27], 5.5, 13, 9.5));
  out += up(ctx, y + 4.5, 4, M, arrowPts([U(0) + 16, Z(0) + 16], [U(0) - 4, Z(0) - 4], 5.5, 13, 9.5));
  return out;
}

/** Fargate: a cube hovering inside a ring, three small cubes underneath. */
function fargateProp(ctx, c) {
  const zr = 17, R = 23, w = 3.5, s = 20, zc = 11;
  const ring = (a0, a1) => plate(ctx, { z: zr, h: 1.6, material: "paperwhite",
    pts: [...arcPts(c.x, c.y, R, a0, a1, 18), ...arcPts(c.x, c.y, R - w, a1, a0, 18)] });
  let out = onFace(ctx, "top", c.x, c.y, 0, `<rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="3" ${ctx.paint({ fill: "shadow", opacity: 0.18 })}/>`);
  out += ring(135, 315);
  out += cube(ctx, { cx: c.x, cy: c.y, z: zc, s, material: M });
  for (const [u, v] of [[-3, 16], [16, -3], [10, 10]]) out += cube(ctx, { cx: c.x + u, cy: c.y + v, z: 0, s: 8, r: 1.2, material: M });
  out += ring(-45, 135);
  return out;
}

/** AWS Auto Scaling: a cube in the middle, arrows in from the sides, out at the top and bottom. */
function autoScalingProp(ctx, c) {
  const cz = 28;
  const [back, front] = upScaling(ctx, { cu: c.x, cz, y: c.y - 2 });
  return back + cube(ctx, { cx: c.x, cy: c.y, z: cz - 8, s: 16, material: M }) + front;
}

/** Application Auto Scaling: a puzzle piece with the same four arrows. */
function appAutoScalingProp(ctx, c) {
  const cz = 28;
  const [back, front] = upScaling(ctx, { cu: c.x, cz, y: c.y - 2, near: 14 });
  const k = 1.35, u0 = c.x - 1.5, v0 = cz - 12, P = (pts) => pts.map(([u, v]) => [u0 + u * k, v0 + v * k]);
  // A square piece: a round tab on top, a round notch cut into its right side.
  const piece = P([
    [-8, 0], [8, 0], [8, 4], ...arcPts(8, 8, 4, -90, -270, 10).slice(1, -1), [8, 12], [8, 16], [4, 16],
    ...arcPts(0, 19, 5, -37, 217, 14), [-4, 16], [-8, 16],
  ]);
  return back + slab(ctx, { y: c.y - 3, t: 6, material: "paperwhite", smooth: true, pts: piece }) + front;
}

/** Parallel Computing Service: two nodes, each wired to three below. */
function pcsProp(ctx, c) {
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  const top = [P(-11, 45), P(11, 45)], bottom = [P(-20, 8), P(0, 8), P(20, 8)];
  let out = "";
  for (const a of top) for (const b of bottom) out += rod(ctx, a, b, { material: "stone", w: 3.4 });
  for (const p of top) out += ball(ctx, p, 7.5, M);
  for (const p of bottom) out += ball(ctx, p, 7, M);
  for (const p of bottom) out += ball(ctx, [p[0] + 1.5, p[1] + 1.5, p[2]], 3, "paperwhite");
  return out;
}

/** ParallelCluster: a thick open infinity loop lying on the ground, a block at each end. */
function parallelClusterProp(ctx, c) {
  const a = 27;
  // Long axis along screen horizontal (x − y), short axis along x + y.
  const at = (t) => {
    const d = 1 + Math.sin(t) ** 2, e = (a * Math.cos(t)) / d, f = (1.25 * a * Math.sin(t) * Math.cos(t)) / d;
    return [c.x + (e + f) / Math.SQRT2, c.y + (f - e) / Math.SQRT2];
  };
  const pts = [];
  for (let k = 0; k <= 72; k++) pts.push(at(Math.PI / 2 + 0.6 + (k / 72) * (Math.PI * 2 - 1.2)));
  const path = (z) => "M" + pts.map(([x, y]) => ctx.P(x, y, z).map((v) => v.toFixed(2)).join(" ")).join("L");
  const line = (z, fill) => `<path d="${path(z)}" ${ctx.paint({ stroke: "ink", sw: 12 })} stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${path(z)}" ${ctx.paint({ stroke: fill, sw: 9.4 })} stroke-linecap="round" stroke-linejoin="round"/>`;
  const [xa, ya] = pts[0], [xb, yb] = pts[pts.length - 1];
  let out = cube(ctx, { cx: xa - 3, cy: ya - 7, z: 0, s: 10, r: 1.5, material: "paperwhite" });
  out += line(1.5, M + "-right") + line(4.5, M + "-top");
  out += cube(ctx, { cx: xb + 3, cy: yb + 7, z: 0, s: 10, r: 1.5, material: "paperwhite" });
  return out;
}

/** Serverless Application Repository: a cloud cut into puzzle pieces. */
function serverlessRepoProp(ctx, c) {
  const y = c.y - 4, t = 7;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: cloudPts(c.x, 6, 1.1) });
  // Seams on the front face: local u = x − c.x, local v = −z.
  const seam = `M2 -6V-16A4.5 4.5 0 0 1 2 -25V-44` + `M2 -21H8A4.5 4.5 0 0 0 17 -21H26`;
  out += onFace(ctx, "left", c.x, y + t, 0, `<path d="${seam}" ${ctx.paint({ stroke: "ink", sw: 5.2 })}/><path d="${seam}" ${ctx.paint({ stroke: "paperwhite-top", sw: 3.2 })}/>`);
  return out;
}

/** Nitro Enclaves: a tower with battlements and a lightning bolt on its face. */
function enclavesProp(ctx, c) {
  const w = 30, d = 26, h = 34, x = c.x - w / 2, y = c.y - d / 2, m = 5.5;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 2, material: M });
  const spots = [[0, 0], [w / 2 - m / 2, 0], [w - m, 0], [0, d / 2 - m / 2], [w - m, d / 2 - m / 2], [0, d - m], [w / 2 - m / 2, d - m], [w - m, d - m]];
  for (const [u, v] of spots) out += roundedBox(ctx, { x: x + u, y: y + v, z: h, w: m, d: m, h: 6, r: 1, material: M });
  const b = (u, v) => [c.x + u * 0.95, 5 + v * 0.62];
  out += slab(ctx, { y: y + d, t: 1.6, material: "yellow", pts: [b(2, 40), b(-10, 17), b(-1, 17), b(-6, 0), b(10, 24), b(1, 24), b(8, 40)] });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconEc2 = svc("ec2", "Amazon EC2", "Máy chủ ảo", "Amazon-EC2", ec2Prop, 53);
export const awsIconEc2AutoScaling = svc("ec2-auto-scaling", "Amazon EC2 Auto Scaling", "Tự động mở rộng máy chủ", "Amazon-EC2-Auto-Scaling", ec2AutoScalingProp, 56);
export const awsIconEc2ImageBuilder = svc("ec2-image-builder", "Amazon EC2 Image Builder", "Tự động xây dựng image máy chủ", "Amazon-EC2-Image-Builder", imageBuilderProp, 48);
export const awsIconLightsail = svc("lightsail", "Amazon Lightsail", "Máy chủ VPS đơn giản", "Amazon-Lightsail", lightsailProp, 51);
export const awsIconLambda = svc("lambda", "AWS Lambda", "Điện toán serverless", "AWS-Lambda", lambdaProp, 48);
export const awsIconBatch = svc("batch", "AWS Batch", "Xử lý tác vụ hàng loạt", "AWS-Batch", batchProp, 55);
export const awsIconElasticBeanstalk = svc("elastic-beanstalk", "AWS Elastic Beanstalk", "Triển khai ứng dụng tự động", "AWS-Elastic-Beanstalk", beanstalkProp, 47);
export const awsIconAppRunner = svc("app-runner", "AWS App Runner", "Triển khai ứng dụng web từ code hoặc container", "AWS-App-Runner", appRunnerProp, 54);
export const awsIconFargate = svc("fargate", "AWS Fargate", "Serverless compute cho container", "AWS-Fargate", fargateProp, 31);
export const awsIconAutoScaling = svc("auto-scaling", "AWS Auto Scaling", "Tự động điều chỉnh tài nguyên", "AWS-Auto-Scaling", autoScalingProp, 56);
export const awsIconApplicationAutoScaling = svc("application-auto-scaling", "AWS Application Auto Scaling", "Mở rộng tài nguyên ứng dụng", "AWS-Application-Auto-Scaling", appAutoScalingProp, 56);
export const awsIconParallelComputingService = svc("parallel-computing-service", "AWS Parallel Computing Service (PCS)", "Điện toán hiệu năng cao", "AWS-Parallel-Computing-Service", pcsProp, 53);
export const awsIconParallelCluster = svc("parallelcluster", "AWS ParallelCluster", "Quản lý cụm HPC", "AWS-Parallel-Cluster", parallelClusterProp, 13);
export const awsIconServerlessApplicationRepository = svc("serverless-application-repository", "AWS Serverless Application Repository", "Kho ứng dụng serverless", "AWS-Serverless-Application-Repository", serverlessRepoProp, 44);
export const awsIconNitroEnclaves = svc("nitro-enclaves", "AWS Nitro Enclaves", "Môi trường xử lý dữ liệu biệt lập", "AWS-Nitro-Enclaves", enclavesProp, 40);

/** Group 1 in the icon set, catalog order. */
export const ICON_COMPUTE_SERVICES = Object.freeze([
  awsIconEc2, awsIconEc2AutoScaling, awsIconEc2ImageBuilder, awsIconLightsail, awsIconLambda, awsIconBatch,
  awsIconElasticBeanstalk, awsIconAppRunner, awsIconFargate, awsIconAutoScaling, awsIconApplicationAutoScaling,
  awsIconParallelComputingService, awsIconParallelCluster, awsIconServerlessApplicationRepository, awsIconNitroEnclaves,
]);
